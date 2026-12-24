// Ejecuta Python (Pyodide) en un hilo aparte, para que un bucle infinito no congele la página:
// si tarda demasiado, python.js para este hilo y crea otro.
// Mensajes: { id, codigo, pruebas, archivos } → { id, empieza } (ya está todo descargado) y, al acabar, { id, salida, valor, error, pruebas, nombres, graficos, ejes }
// graficos: las imágenes, para enseñarlas. ejes: qué hay en cada gráfico (tipo, datos, título…), para corregirlo en graficos.js.

// Es un "module worker": carga Pyodide con import (importScripts falla con algunos navegadores y CDN).
const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';


// Código Python que ejecuta el del alumno con su propio espacio de variables y devuelve un resumen.
const AYUDANTE = `
import ast, base64, contextlib, functools, io, math, re, sys, traceback, types, warnings

_en_ingles = False  # el idioma de la app, para los pocos avisos que se escriben aquí

def _ejecutar(codigo, pruebas, en_ingles=False):
    global _en_ingles
    _en_ingles = en_ingles
    # _codigo: tu código como texto, para comprobaciones como "_codigo.count('#') >= 3" (comentarios).
    ns = {'__name__': '__main__', '_codigo': codigo}
    res = {'error': None, 'valor': None, 'valor_html': None, 'pruebas': [], 'nombres': [], 'funciones': [], 'graficos': [], 'ejes': []}
    with warnings.catch_warnings():
        # Un patrón con barras y sin la r delante funciona igual: el aviso en inglés se mezclaría con tu salida (PY-19).
        warnings.filterwarnings('ignore', message='.*invalid escape sequence', category=SyntaxWarning)
        # K-Means avisa, en inglés, de una pieza interna de Pyodide que cambiará de nombre: no tiene que ver con tu código (PY-22).
        warnings.filterwarnings('ignore', message='JsProxy.as_object_map', category=RuntimeWarning)
        # Un modelo que nunca avisa no tiene precisión (0 entre 0): scikit-learn pone un 0 y lo cuenta en inglés (PY-23).
        warnings.filterwarnings('ignore', message='.*ill-defined')
        # Un modelo entrenado con una tabla y usado con una lista de números funciona igual: solo avisa de que faltan los nombres (PY-26).
        warnings.filterwarnings('ignore', message='X does not have valid feature names')
        original = warnings.showwarning
        warnings.showwarning = lambda *a, **k: _avisar(original, *a, **k)
        _preparar_graficos(codigo)
        _ejecutar_en(ns, codigo, pruebas, res)
    return res

def _avisar(original, mensaje, categoria, archivo, linea, *a, **k):
    # df["x"].fillna(0, inplace=True) ya no cambia la tabla con pandas 3: se avisa en español (PY-19).
    if categoria.__name__ != 'ChainedAssignmentError':
        return original(mensaje, categoria, archivo, linea, *a, **k)
    if _en_ingles:
        print(f'Warning (line {linea}): with this version of pandas, this does NOT change the table. Save the result in the column: df["x"] = df["x"].fillna(value), without inplace=True.', file=sys.stderr)
        return
    print(f'Aviso (línea {linea}): con esta versión de pandas, así la tabla NO cambia. Guarda el resultado en la columna: df["x"] = df["x"].fillna(valor), sin inplace=True.', file=sys.stderr)

def _ejecutar_en(ns, codigo, pruebas, res):
    try:
        arbol = ast.parse(codigo, '<tu código>')
        res['funciones'] = _funciones(arbol)
        ultima = None
        # Como en Colab: si la última línea es una expresión (p. ej. df.head()), se enseña su valor.
        if arbol.body and isinstance(arbol.body[-1], ast.Expr):
            ultima = ast.Expression(arbol.body.pop().value)
        exec(compile(arbol, '<tu código>', 'exec'), ns)
        if ultima is not None:
            v = eval(compile(ultima, '<tu código>', 'eval'), ns)
            # Lo que devuelve plt.plot(…) o sns.boxplot(…) no le dice nada a quien lo lee: ya se ve el gráfico.
            # Tampoco la lista de casillas que devuelve plot_tree (PY-26).
            casillas = isinstance(v, list) and v and type(v[0]).__name__ == 'Annotation'
            if v is not None and not casillas and not re.match('(plt|sns|ax|fig)', _raiz(ultima.body)):
                html = getattr(v, '_repr_html_', None)
                res['valor_html'] = html() if callable(html) and type(v).__name__ in ('DataFrame', 'Styler') else None
                res['valor'] = repr(v)
    except BaseException as e:
        res['error'] = _resumir(e, codigo)
    sys.stdout.flush()
    res['nombres'] = [k for k in ns if not k.startswith('_')]
    if res['error'] is None:
        _show()  # como en Colab: lo que se queda sin plt.show() también se enseña
    resumenes = _resumir_graficos()
    res['graficos'] = [_imagen(fig) for fig in _figuras[:10]]
    res['ejes'] = [vars(g) for g in resumenes]
    if res['error'] is None:
        # _g(0): el primer gráfico (tipo, titulo, barras, colores…). _dibuja(f, datos): los que hace una función tuya.
        ns['_g'] = lambda n=0: resumenes[n]
        ns['_dibuja'] = lambda f, *datos: _aparte(lambda: f(*datos))
        ns['_con'] = _hacer_con(codigo)
        ns['_muestra'] = _muestra
        ns['_error'] = _error
        # Al comprobar una función se la llama con otros datos: lo que muestre entonces no es parte de tu salida.
        with contextlib.redirect_stdout(io.StringIO()):
            for expr in pruebas:
                try:
                    res['pruebas'].append({'ok': bool(eval(expr, ns))})
                except BaseException as e:
                    res['pruebas'].append({'ok': False, 'error': _resumir(e)})
    sys.stdout.flush()

def _raiz(nodo):
    # El primer nombre de una expresión: en plt.gca().plot(x), es plt.
    while isinstance(nodo, ast.AST) and not isinstance(nodo, ast.Name):
        nodo = getattr(nodo, 'func', None) or getattr(nodo, 'value', None)
    return nodo.id if isinstance(nodo, ast.Name) else ''

def _funciones(arbol):
    # Las funciones que creas: si devuelven algo (tienen un return con valor) y qué variables viven solo dentro.
    # Sirve para explicar de dónde sale un None o por qué una variable no existe fuera.
    lista = []
    for f in ast.walk(arbol):
        if isinstance(f, ast.FunctionDef):
            dentro = list(ast.walk(f))
            lista.append({
                'nombre': f.name,
                'devuelve': any(isinstance(n, ast.Return) and n.value is not None for n in dentro),
                'locales': [n.arg for n in dentro if isinstance(n, ast.arg)]
                    + [n.id for n in dentro if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Store)],
            })
    return lista

def _muestra(funcion, *datos):
    # _muestra(saludar, 'Ana'): lo que enseña una función por pantalla con esos datos (los espacios de más no cuentan).
    texto = io.StringIO()
    with contextlib.redirect_stdout(texto):
        funcion(*datos)
    return ' '.join(texto.getvalue().split())

def _error(funcion, *datos):
    # _error(validar, 'Ana', 15): el error que lanza una función con esos datos, como 'Exception: es menor'.
    # Si no lanza ninguno, None. Sirve para comprobar los raise y los assert.
    try:
        funcion(*datos)
    except Exception as e:
        return f'{type(e).__name__}: {e}'
    return None

def _hacer_con(codigo):
    # _con(edad=18): vuelve a ejecutar tu código con otros datos (sin mostrar nada) y devuelve sus variables.
    # Sirve para comprobar que una condición está bien pensada, y no solo que acierta con los datos del enunciado.
    # Cada dato se cambia justo después de la primera línea que lo crea.
    # En '_salida' queda lo que se habría mostrado con esos datos: _con(edad=18)['_salida'].
    def _con(**cambios):
        texto = io.StringIO()
        ns = {'__name__': '__main__', 'print': lambda *a, **k: print(*a, **{**k, 'file': texto})}
        def repetir():
            for nodo in ast.parse(codigo).body:
                exec(compile(ast.Module([nodo], []), '<tu código>', 'exec'), ns)
                for k in [k for k in cambios if k in ns]:
                    ns[k] = cambios.pop(k)
        ns['_graficos'] = _aparte(repetir)  # los gráficos que saldrían con esos datos
        ns['_salida'] = texto.getvalue()
        return ns
    return _con

# ---------- Gráficos (PY-15) ----------
# Matplotlib dibuja en memoria. plt.show() no abre ninguna ventana: guarda la figura para enseñarla debajo y la cierra, como en Colab.
_figuras = []
_plt_original = {}

def _preparar_graficos(codigo):
    # Deja Matplotlib como recién abierto: sin las figuras ni los estilos de la vez anterior.
    _figuras.clear()
    if not re.search('matplotlib|seaborn', codigo):
        return
    try:
        import matplotlib
        matplotlib.use('AGG')
        import matplotlib.pyplot as plt
        from matplotlib.axes import Axes
    except ImportError:
        return
    # Un "plt.title = 'Ventas'" se carga la función para siempre: se vuelven a poner todas en su sitio.
    if not _plt_original:
        _plt_original.update({k: v for k, v in vars(plt).items() if callable(v) and not k.startswith('_')})
    vars(plt).update(_plt_original)
    plt.show = _show
    plt.close('all')
    matplotlib.rcdefaults()
    # Avisos en inglés sobre versiones futuras, letras raras o leyendas vacías: no son errores, y se mezclarían con tu salida.
    for tipo in (FutureWarning, DeprecationWarning, PendingDeprecationWarning, matplotlib.MatplotlibDeprecationWarning):
        warnings.simplefilter('ignore', tipo)
    for texto in ('No artists with labels', 'Glyph', 'More than 20 figures', 'Tight layout', 'FigureCanvasAgg'):
        warnings.filterwarnings('ignore', message=texto)
    # Una caja, una vez dibujada, son solo líneas sueltas: se apuntan sus datos (mediana, cuartiles…) antes de dibujarla.
    if not hasattr(Axes.bxp, '_apunta'):
        original = Axes.bxp
        @functools.wraps(original)
        def bxp(self, bxpstats, *a, **k):
            sitios = k.get('positions')
            sitios = range(1, len(bxpstats) + 1) if sitios is None else sitios
            tumbada = k.get('orientation') == 'horizontal' or k.get('vert') is False
            self._cajas = getattr(self, '_cajas', []) + [(float(p), tumbada, s, k.get('showfliers') is not False) for p, s in zip(sitios, bxpstats)]
            return original(self, bxpstats, *a, **k)
        bxp._apunta = True
        Axes.bxp = bxp
    if 'seaborn' in codigo:
        _apuntar_violines()

def _apuntar_violines():
    # Un violín, una vez dibujado, es solo una silueta: se apuntan antes los datos de cada grupo, como con las cajas (PY-17).
    try:
        from seaborn.categorical import _CategoricalPlotter
    except ImportError:
        return
    original = _CategoricalPlotter.plot_violins
    if hasattr(original, '_apunta'):
        return
    @functools.wraps(original)
    def plot_violins(self, *a, **k):
        grupo, valor = self.orient, 'y' if self.orient == 'x' else 'x'
        color = 'hue' if 'hue' in self.variables else grupo
        lista = []
        for (n, c), d in self.plot_data.dropna(subset=[valor]).groupby([grupo, color], sort=False, observed=True)[valor]:
            lista.append({'nombre': str(n) if str(n) == str(c) else f'{n} · {c}', 'mediana': _numero(d.median()), 'q1': _numero(d.quantile(0.25)), 'q3': _numero(d.quantile(0.75))})
        self.ax._violines = getattr(self.ax, '_violines', []) + lista
        return original(self, *a, **k)
    plot_violins._apunta = True
    _CategoricalPlotter.plot_violins = plot_violins

def _show(*a, **k):
    if 'matplotlib.pyplot' not in sys.modules:
        return
    import matplotlib.pyplot as plt
    for n in plt.get_fignums():
        fig = plt.figure(n)
        if fig.axes:  # un plt.figure() sin nada dentro no se enseña
            _figuras.append(fig)
    plt.close('all')

def _aparte(hacer):
    # Los gráficos que salen al ejecutar algo, sin mezclarlos con los tuyos.
    antes = _figuras[:]
    _figuras.clear()
    try:
        hacer()
        _show()
        return _resumir_graficos()
    finally:
        _figuras[:] = antes

def _imagen(fig):
    # bbox_inches='tight' es lo que hace Colab: así no se cortan los nombres largos.
    datos = io.BytesIO()
    fig.savefig(datos, format='png', dpi=150, bbox_inches='tight')
    ancho = int.from_bytes(datos.getvalue()[16:20], 'big')
    return {'src': 'data:image/png;base64,' + base64.b64encode(datos.getvalue()).decode(), 'ancho': round(ancho / 1.5)}

def _resumir_graficos():
    # Un resumen por gráfico. Una figura con subplots tiene varios; los huecos sin dibujar no cuentan.
    lista = []
    for fig in _figuras:
        fig.canvas.draw()  # los nombres de los ejes no existen hasta que se dibuja
        # La barra de colores de un mapa de calor es un hueco más de la figura, pero no es un gráfico.
        lista += [g for g in (_resumir_ejes(ax) for ax in fig.axes if ax.get_label() != '<colorbar>') if g.tipo]
    return lista

def _numero(v):
    v = float(v)
    return round(v, 6) if math.isfinite(v) else None

def _nombrar(eje):
    # Devuelve una función que da el nombre de un sitio del eje: 'Lunes' si es un texto, o el propio número.
    textos = {i: str(t) for t, i in (getattr(eje.get_units(), '_mapping', None) or {}).items()}
    # Un eje de fechas: el sitio es un número de días, y se lee como fecha, da igual cada cuánto haya una marca (PY-24).
    if not textos and 'Date' in type(eje.get_converter()).__name__:
        from matplotlib.dates import num2date
        def fecha(v):
            d = num2date(round(float(v), 4))
            return d.strftime('%d/%m/%Y' if d.hour + d.minute == 0 else '%d/%m/%Y %H:%M')
        return fecha
    if not textos:
        marcas = {round(float(p), 2): t.get_text() for p, t in zip(eje.get_ticklocs(), eje.get_ticklabels())}
        textos = {p: t for p, t in marcas.items() if re.search('[^0-9.,\\u2212-]', t)}
    return lambda v: textos.get(round(float(v), 2), _numero(v))

def _resumir_ejes(ax):
    from matplotlib import colors
    from matplotlib.collections import PathCollection, QuadMesh
    from matplotlib.container import BarContainer
    from matplotlib.patches import Wedge
    en_x, en_y = _nombrar(ax.xaxis), _nombrar(ax.yaxis)
    color = lambda c: colors.to_hex(c)
    g = types.SimpleNamespace(
        tipo=None, titulo=ax.get_title() or ax.get_title('left') or ax.get_title('right'), x=ax.get_xlabel(), y=ax.get_ylabel(),
        barras=[], horizontal=False, histograma=[], lineas=[], puntos=[], cajas=[], atipicos=False, violines=getattr(ax, '_violines', []), mapa=None, arbol=[], tarta=[], referencias=[], colores=[],
        leyenda=None, lim_x=[_numero(v) for v in ax.get_xlim()], lim_y=[_numero(v) for v in ax.get_ylim()])

    barras = []
    for grupo in ax.containers:
        if not isinstance(grupo, BarContainer):
            continue
        g.horizontal = grupo.orientation == 'horizontal'
        medidas = [(b.get_y(), b.get_height(), b.get_width(), b) if g.horizontal else (b.get_x(), b.get_width(), b.get_height(), b) for b in grupo.patches]
        medidas = [m for m in medidas if math.isfinite(m[2])]
        # Un histograma son barras pegadas: donde acaba una empieza la siguiente.
        pegadas = len(medidas) > 1 and all(abs(a[0] + a[1] - b[0]) < 1e-6 * max(1, abs(b[0])) for a, b in zip(medidas, medidas[1:]))
        if pegadas:
            g.histograma += [[_numero(ini), _numero(ini + ancho), _numero(alto)] for ini, ancho, alto, _ in medidas]
        else:
            barras += medidas
    barras.sort(key=lambda m: m[0])
    en = en_y if g.horizontal else en_x
    g.barras = [[en(ini + ancho / 2), _numero(alto)] for ini, ancho, alto, _ in barras]
    g.colores = [color(b.get_facecolor()) for *_, b in barras]

    for sitio, tumbada, s, con_atipicos in getattr(ax, '_cajas', []):
        g.cajas.append({'nombre': (en_y if tumbada else en_x)(sitio), 'mediana': _numero(s['med']), 'q1': _numero(s['q1']), 'q3': _numero(s['q3'])})
        g.atipicos = g.atipicos or (con_atipicos and len(s.get('fliers', [])) > 0)

    for linea in ax.lines:
        en_datos = linea.get_transform().contains_branch_seperately(ax.transData)
        xs, ys = linea.get_xdata(orig=False), linea.get_ydata(orig=False)
        if en_datos != (True, True):  # plt.axhline y plt.axvline: una línea de referencia de lado a lado
            g.referencias.append(['y', _numero(ys[0])] if en_datos[1] else ['x', _numero(xs[0])])
            continue
        pares = sorted(((float(a), float(b)) for a, b in zip(xs, ys) if math.isfinite(a) and math.isfinite(b)), key=lambda p: p[0])
        if not pares or g.cajas or g.violines:
            continue
        if linea.get_linestyle() == 'None':  # plt.plot(x, y, 'o') dibuja solo los puntos
            g.puntos += [[_numero(a), _numero(b)] for a, b in pares]
            continue
        g.lineas.append({'nombre': linea.get_label(), 'x': [en_x(a) for a, _ in pares], 'y': [en_y(b) for _, b in pares],
                         'color': color(linea.get_color()), 'estilo': linea.get_linestyle(), 'marca': str(linea.get_marker()),
                         'seguida': all(a <= b for a, b in zip(xs, xs[1:]))})
    for nube in ax.collections:
        if isinstance(nube, PathCollection):
            g.puntos += [[_numero(a), _numero(b)] for a, b in nube.get_offsets().filled(math.nan) if math.isfinite(a) and math.isfinite(b)]
        elif isinstance(nube, QuadMesh):  # sns.heatmap: una tabla de casillas de colores (PY-17)
            alto, ancho = (n - 1 for n in nube.get_coordinates().shape[:2])
            casillas = nube.get_array().reshape(alto, ancho).filled(math.nan)
            nombres = lambda eje, n: [{round(float(p), 2): t.get_text() for p, t in zip(eje.get_ticklocs(), eje.get_ticklabels())}.get(i + 0.5, '') for i in range(n)]
            g.mapa = {'filas': nombres(ax.yaxis, alto), 'columnas': nombres(ax.xaxis, ancho),
                      'valores': [[_numero(v) for v in fila] for fila in casillas], 'anotado': len(ax.texts) > 0}

    # plot_tree solo escribe textos: cada casilla es uno, con su pregunta, cuántas filas le llegan y lo que contesta (PY-26).
    g.arbol = [t.get_text().split('\\n') for t in ax.texts if 'samples = ' in t.get_text()]

    porciones = [p for p in ax.patches if isinstance(p, Wedge)]
    g.tarta = [[p.get_label(), _numero((p.theta2 - p.theta1) / 360)] for p in porciones]
    if porciones:
        g.colores = [color(p.get_facecolor()) for p in porciones]
    if ax.get_legend():
        g.leyenda = [t.get_text() for t in ax.get_legend().get_texts()]
    g.tipo = next((t for t in ('arbol', 'tarta','violines', 'cajas', 'mapa', 'histograma', 'barras', 'puntos', 'lineas') if getattr(g, t)), None)
    return g

def _resumir(e, codigo=''):
    # Devuelve el tipo de error, el mensaje, la línea y el texto de esa línea (para dar pistas más concretas).
    if isinstance(e, SyntaxError):
        return {'tipo': type(e).__name__, 'mensaje': e.msg, 'linea': e.lineno, 'columna': e.offset, 'texto': (e.text or '').rstrip()}
    linea = None
    for f in traceback.extract_tb(e.__traceback__):
        if f.filename == '<tu código>':
            linea = f.lineno
    mensaje = str(e)
    # Python 3.14 calcula el "Did you mean: 'print'?" al pintar el error, no en str(e): se pide aquí.
    try:
        completo = ''.join(traceback.TracebackException.from_exception(e).format_exception_only())
        m = re.search(r"Did you mean: '(\\w+)'", completo)
        if m and 'Did you mean' not in mensaje:
            mensaje += f". Did you mean: '{m.group(1)}'?"
    except Exception:
        pass
    lineas = codigo.splitlines()
    texto = lineas[linea - 1].rstrip() if linea and 0 < linea <= len(lineas) else ''
    return {'tipo': type(e).__name__, 'mensaje': mensaje, 'linea': linea, 'texto': texto}
`;

let py, enIngles = false;
const listo = (async () => {
  const { loadPyodide } = await import(PYODIDE + 'pyodide.mjs');
  py = await loadPyodide({ indexURL: PYODIDE });
  py.runPython("import os\nos.environ['MPLBACKEND'] = 'AGG'"); // Matplotlib dibuja en memoria, sin abrir ventanas
  py.runPython(AYUDANTE);
  // input() no puede pedir datos dentro de la app: avisa con un mensaje claro (decisión del índice).
  py.runPython(`
import builtins
def _input(*a):
    raise RuntimeError("input() no funciona en la app: pon el dato directamente en una variable, por ejemplo edad = 25")
builtins.input = _input
`);
})();

const descargados = new Map(); // los CSV de app/datos/ ya bajados: nombre → contenido

// Seaborn no viene con Pyodide: se instala la primera vez que un código lo importa (PY-15).
let seaborn;
const cargarSeaborn = () => (seaborn ??= (async () => {
  await py.loadPackage(['micropip', 'matplotlib', 'pandas'], { messageCallback: () => {} });
  await py.runPythonAsync("import micropip\nawait micropip.install('seaborn==0.13.2')");
})().catch(() => {
  seaborn = null; // para volver a intentarlo la próxima vez
  throw new Error(enIngles ? "Couldn't download Seaborn. Check your internet connection and run it again." : 'No se ha podido descargar Seaborn. Comprueba tu conexión a internet y vuelve a ejecutar.');
}));

// Las librerías que importa el código. Si una no baja (un corte de internet), Pyodide no avisa y Python diría que no existe:
// se intenta otra vez y, si tampoco, el mensaje dice que ha sido la descarga y no el código.
const PAQUETES = { numpy: 'numpy', pandas: 'pandas', matplotlib: 'matplotlib', scipy: 'scipy', sklearn: 'scikit-learn', statsmodels: 'statsmodels' };
async function cargarLibrerias(codigo) {
  const usa = Object.keys(PAQUETES).filter((l) => new RegExp(`^\\s*(import|from)\\b[^#\\n]*\\b${l}\\b`, 'm').test(codigo));
  // Cada librería necesita otras (scikit-learn, por ejemplo, joblib): se miran todas.
  const piezas = new Set();
  const apuntar = (p) => { if (!piezas.has(p)) { piezas.add(p); (py.lockfile?.packages?.[p]?.depends ?? []).forEach(apuntar); } };
  usa.forEach((l) => apuntar(PAQUETES[l]));
  // Pyodide apunta las cargadas con su nombre propio, que puede llevar mayúsculas (pillow → Pillow).
  const faltan = () => [...piezas].filter((p) => !py.loadedPackages[py.lockfile?.packages?.[p]?.name ?? p]);
  const callado = { messageCallback: () => {}, errorCallback: () => {} };
  try { await py.loadPackagesFromImports(codigo, callado); } catch { /* se intenta otra vez aquí debajo */ }
  if (faltan().length) try { await py.loadPackage(faltan(), callado); } catch { /* se avisa aquí debajo */ }
  const cual = faltan()[0];
  if (cual) throw new Error(enIngles ? `Couldn't download ${cual}. Your code has nothing to do with it: check your internet connection and run it again.`
    : `No se ha podido descargar ${cual}. Tu código no tiene nada que ver: comprueba tu conexión a internet y vuelve a ejecutar.`);
}

// Cada ejecución empieza con la carpeta limpia y solo los archivos del ejercicio, recién puestos (PY-13).
// Así, un to_csv() no estropea los datos para la próxima vez, ni un archivo guardado antes da por bueno un ejercicio.
async function prepararCarpeta(archivos) {
  for (const a of archivos) {
    if (descargados.has(a)) continue;
    const r = await fetch(new URL(`../datos/${a}`, self.location));
    if (!r.ok) throw new Error(enIngles ? `Couldn't load the file ${a}` : `No se ha podido cargar el archivo ${a}`);
    descargados.set(a, new Uint8Array(await r.arrayBuffer()));
  }
  for (const a of py.FS.readdir('.'))
    if (py.FS.isFile(py.FS.stat(a).mode)) py.FS.unlink(a);
  for (const a of archivos) py.FS.writeFile(a, descargados.get(a));
}

self.onmessage = async ({ data }) => {
  const { id, codigo, pruebas = [], archivos = [] } = data;
  enIngles = data.idioma === 'en';
  try {
    await listo;
    if (data.solo_cargar) { self.postMessage({ id, listo: true }); return; }
    await prepararCarpeta(archivos);
    await cargarLibrerias(codigo);
    // corr(method="spearman") usa SciPy por dentro, aunque el código no lo importe (PY-21).
    if (/['"](spearman|kendall)['"]/.test(codigo)) await py.loadPackage('scipy', { messageCallback: () => {} });
    if (/^\s*(import|from)\b[^#\n]*\bseaborn\b/m.test(codigo)) await cargarSeaborn();
    self.postMessage({ id, empieza: true }); // todo descargado: python.js pone en marcha el reloj
    let salida = '';
    const escribir = (t) => { if (salida.length < 100000) salida += t + '\n'; }; // un bucle con print no llena la memoria
    py.setStdout({ batched: escribir });
    py.setStderr({ batched: escribir });
    const res = py.globals.get('_ejecutar')(codigo, py.toPy(pruebas), enIngles).toJs({ dict_converter: Object.fromEntries });
    self.postMessage({ id, salida, ...res });
  } catch (err) {
    self.postMessage({ id, fallo: String(err?.message || err) });
  }
};
