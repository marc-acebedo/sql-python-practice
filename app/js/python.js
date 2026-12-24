// Motor de Python: ejecuta el código en un hilo aparte (python-worker.js, con Pyodide),
// traduce los errores al español y compara tu salida con la esperada.

import { distancia } from './sql.js';
import { compararGraficos } from './graficos.js';

const PESADAS = ['scipy', 'sklearn', 'statsmodels', 'seaborn']; // traen piezas que se cargan la primera vez que se usan, y en un ordenador lento eso tarda
// Límites de tiempo. Son generosos a propósito: un móvil puede ir muchas veces más lento que un ordenador.
// El reloj de tu código empieza cuando se pone a correr: lo que tarden en descargarse las librerías va aparte.
export const LIMITES = { // en milisegundos
  codigo: 30000, // un ejercicio tarda milisegundos: más de 30 s es casi seguro un bucle infinito
  pesadas: 60000, // con las librerías de PESADAS
  estreno: 120000, // la 1.ª vez que se usa una librería (pandas, por ejemplo) hay que ponerla en marcha
  descarga: 240000, // solo para no esperar para siempre si la conexión se queda colgada
};
let hilo, cargando, listo = false, siguienteId = 0;
const librerias = new Set(); // las que este hilo ya tiene cargadas
const pendientes = new Map();

function crearHilo() {
  hilo = new Worker(new URL('./python-worker.js', import.meta.url), { type: 'module' });
  hilo.onmessage = ({ data }) => {
    const p = pendientes.get(data.id);
    if (!p) return;
    if (data.empieza) { p.alEmpezar(); return; } // ya está todo descargado: ahora corre el código
    pendientes.delete(data.id);
    clearTimeout(p.reloj);
    p.resolver(data);
  };
  hilo.onerror = (ev) => {
    for (const p of pendientes.values()) p.resolver({ fallo: ev.message || 'No se ha podido cargar Python' });
    pendientes.clear();
  };
  cargando = null;
  listo = false;
  librerias.clear();
}

function enviar(mensaje, limite) {
  if (!hilo) crearHilo();
  const id = ++siguienteId;
  return new Promise((resolver) => {
    const p = { resolver };
    const cortarEn = (ms, motivo) => {
      clearTimeout(p.reloj);
      p.reloj = setTimeout(() => {
        pendientes.delete(id);
        hilo.terminate(); // el bucle infinito se queda en el hilo viejo: se tira y se crea otro
        hilo = null;
        // Si había algo más esperando en ese hilo, tampoco va a contestar.
        for (const otro of pendientes.values()) { clearTimeout(otro.reloj); otro.resolver({ tiempoAgotado: 'codigo' }); }
        pendientes.clear();
        resolver({ tiempoAgotado: motivo });
      }, ms);
    };
    p.alEmpezar = () => { if (limite) cortarEn(limite, 'codigo'); };
    if (limite) cortarEn(LIMITES.descarga, 'descarga');
    pendientes.set(id, p);
    hilo.postMessage({ id, ...mensaje });
  });
}

// Carga Pyodide (la 1.ª vez tarda unos segundos). Se puede llamar las veces que haga falta.
export function preparar() {
  if (!hilo) crearHilo();
  cargando ??= enviar({ solo_cargar: true }).then((r) => {
    if (r.fallo) { cargando = null; throw new Error(r.fallo); }
    listo = true;
  });
  return cargando;
}

export const estaListo = () => listo;

// Descarga las librerías de un tema mientras lees, para que el primer "Ejecutar" no tarde tanto.
// De statsmodels se carga ya la parte del VIF, que es la que tarda (PY-21).
export const precargar = (lista) => ejecutar(lista.map((l) => `import ${l === 'statsmodels' ? 'statsmodels.stats.outliers_influence' : l}`).join('\n'));
export const faltaLibreria = (lista = []) => lista.find((l) => !librerias.has(l));

// Pasarse de tiempo no es un error del código: `deTiempo` sirve para no contarlo como fallo (tema.js).
export function errorDeTiempo(motivo, codigo, limite) {
  if (motivo === 'descarga') return { deTiempo: true, titulo: 'La descarga ha tardado demasiado',
    texto: 'Python necesita descargar unas librerías y no han llegado a tiempo. **Tu código no tiene nada que ver.** Mira si tienes buena conexión a internet y vuelve a intentarlo.' };
  const bucle = /^\s*while\b/m.test(codigo)
    ? ' Si vuelve a pasar, mira tu `while`: puede que no acabe nunca. Comprueba que la condición llega a ser falsa (por ejemplo, que el contador se actualiza dentro del bucle, y que ningún `continue` se lo salta).'
    : '';
  return { deTiempo: true, titulo: 'Ha tardado demasiado',
    texto: `Llevaba más de ${limite / 1000} segundos y la app lo ha parado. **No quiere decir que tu código esté mal**: a veces el móvil o el ordenador va lento. Vuelve a intentarlo.${bucle}` };
}

// pruebas: lista de expresiones de Python que deben dar True (por ejemplo "suma(2, 3) == 5").
export async function ejecutar(codigo, { pruebas = [], archivos = [] } = {}) {
  await preparar();
  const usadas = [...codigo.matchAll(/\b(?:import|from)\s+(pandas|numpy|matplotlib|seaborn|scipy|sklearn|statsmodels)\b/g)].map((x) => x[1]);
  if (/['"](spearman|kendall)['"]/.test(codigo)) usadas.push('scipy'); // lo usa pandas por dentro (PY-21)
  const limite = usadas.some((l) => !librerias.has(l)) ? LIMITES.estreno
    : usadas.some((l) => PESADAS.includes(l)) ? LIMITES.pesadas : LIMITES.codigo;
  const r = await enviar({ codigo, pruebas, archivos }, limite);
  if (r.tiempoAgotado) {
    return { salida: '', error: errorDeTiempo(r.tiempoAgotado, codigo, limite) };
  }
  if (r.fallo) throw new Error(r.fallo);
  if (!r.error) usadas.forEach((l) => librerias.add(l));
  const salida = r.salida ?? '';
  const funciones = r.funciones ?? []; // las que crea tu código: { nombre, devuelve, locales }
  const error = r.error ? traducirError({ ...r.error, codigo }, r.nombres ?? [], funciones) : null;
  return { salida, valor: r.valor ?? null, valorHtml: r.valor_html ?? null, error, pruebas: r.pruebas ?? [], nombres: r.nombres ?? [], funciones, codigo,
    graficos: r.graficos ?? [], ejes: r.ejes ?? [] };
}

// ---------- Errores en español ----------
const TIPOS = {
  int: 'un número entero (int)', float: 'un número decimal (float)', str: 'un texto (str)', list: 'una lista (list)',
  dict: 'un diccionario (dict)', tuple: 'una tupla (tuple)', bool: 'un booleano (bool)', NoneType: 'None', set: 'un conjunto (set)',
  complex: 'un número complejo (complex)', type: 'un tipo (lo que da `type()`)',
  builtin_function_or_method: 'un método sin paréntesis', method: 'un método sin paréntesis',
};
const tipo = (t) => TIPOS[t] ?? `un ${t}`;
const mayuscula = (s) => s[0].toUpperCase() + s.slice(1);
const NUMEROS = ['int', 'float', 'complex', 'bool'];
// Funciones de Python que a veces se "pisan" sin querer al usarlas como nombre de variable (print = edad).
// None que sale de guardar el resultado de un método que cambia la lista (PY-3).
const NONE_DE_METODO = 'Seguramente viene de guardar el resultado de un método que **cambia la lista**, como `lista = lista.sort()` o `lista = lista.append(x)`. Esos métodos cambian la lista y **no devuelven nada** (`None`). Escribe solo `lista.sort()`, sin `lista =`, o usa `sorted(lista)`, que sí devuelve la lista ordenada.';
// …o de guardar lo que da un método de pandas con inplace=True (PY-12).
const NONE_DE_INPLACE = 'Con `inplace=True`, pandas cambia **la propia tabla** y no devuelve nada (`None`). Si además pones `df =` delante, guardas ese nada y te quedas sin tabla. Elige una de las dos formas: `df = df.dropna()` o `df.dropna(inplace=True)`, nunca las dos juntas.';
const porQueNone = (codigo = '') => (/^[^=#\n]*[^=!<>\s#]\s*=(?!=).*\binplace\s*=\s*True/m.test(codigo) ? NONE_DE_INPLACE : NONE_DE_METODO);
// None que sale de llamar a una función propia sin `return` (PY-8).
const sinReturn = (f) => `Tu función \`${f}\` no tiene ningún \`return\`, así que al llamarla da \`None\` (nada). \`print\` solo **enseña** el resultado; para poder guardarlo y usarlo después, termina la función con \`return\` y lo que quieras devolver.`;
// Dos variables en el `for` sin enumerate, zip ni items (PY-7).
const VARIOS_POR_VUELTA = '¿Falta algo alrededor de la lista? `enumerate(lista)` da la posición y el elemento; `zip(lista_a, lista_b)`, un elemento de cada lista; y `diccionario.items()`, la clave y el valor.';
const INTEGRADAS = ['print', 'input', 'help', 'type', 'len', 'sum', 'max', 'min', 'str', 'int', 'float', 'list', 'dict', 'tuple', 'round', 'sorted', 'range', 'abs', 'isinstance'];
// Métodos de los textos (tema 2): se escriben detrás del texto, con un punto (`a.split('@')`).
const METODOS_TEXTO = ['split', 'lower', 'upper', 'capitalize', 'title', 'strip', 'replace', 'startswith', 'endswith', 'join', 'find', 'count'];
// Palabras reservadas de Python (help('keywords')): no pueden ser nombres de variable.
const RESERVADAS = /^\s*(False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield)\s*=(?!=)/;
// Lo que hay que importar antes de usarlo, y cómo (PY-9).
const IMPORTAR = {
  date: 'from datetime import date', datetime: 'import datetime', math: 'import math', random: 'import random',
  pd: 'import pandas as pd', np: 'import numpy as np', plt: 'import matplotlib.pyplot as plt', sns: 'import seaborn as sns',
  skew: 'from scipy.stats import skew', kurtosis: 'from scipy.stats import kurtosis', re: 'import re',
  LabelEncoder: 'from sklearn.preprocessing import LabelEncoder',
  StandardScaler: 'from sklearn.preprocessing import StandardScaler', MinMaxScaler: 'from sklearn.preprocessing import MinMaxScaler',
  KMeans: 'from sklearn.cluster import KMeans',
  ...Object.fromEntries(['accuracy_score', 'precision_score', 'recall_score', 'f1_score', 'confusion_matrix', 'roc_auc_score', 'classification_report'].map((x) => [x, `from sklearn.metrics import ${x}`])),
  train_test_split: 'from sklearn.model_selection import train_test_split',
  DecisionTreeClassifier: 'from sklearn.tree import DecisionTreeClassifier', tree: 'from sklearn import tree', plot_tree: 'from sklearn.tree import plot_tree',
  add_constant: 'from statsmodels.tools.tools import add_constant',
  variance_inflation_factor: 'from statsmodels.stats.outliers_influence import variance_inflation_factor',
};
// Nombres de Matplotlib que se confunden: los de Seaborn, los de `ax` y los que uno se inventa (PY-15).
const EN_PLT = {
  barplot: 'bar', histplot: 'hist', scatterplot: 'scatter', lineplot: 'plot', piechart: 'pie', line: 'plot', bars: 'bar', histogram: 'hist', box: 'boxplot',
  set_title: 'title', set_xlabel: 'xlabel', set_ylabel: 'ylabel', set_xlim: 'xlim', set_ylim: 'ylim', titulo: 'title', label: 'xlabel', labels: 'legend',
};
const EN_SNS = { bar: 'barplot', hist: 'histplot', scatter: 'scatterplot', plot: 'lineplot', line: 'lineplot', box: 'boxplot', violin: 'violinplot', heat: 'heatmap', heatplot: 'heatmap' };
// Un filtro de pandas con dos condiciones (PY-11).
const DOS_CONDICIONES = '`df[(df["pais"] == "ES") & (df["ventas"] > 100)]`.';
const SIN_PARENTESIS = ['Cada condición va entre paréntesis', `Python calcula \`&\` y \`|\` **antes** que \`==\` o \`>\`, así que sin paréntesis mezcla las dos condiciones. Encierra cada una: ${DOS_CONDICIONES}`];
// La línea sin los textos entre comillas ni el comentario: para buscar símbolos sueltos.
const sinTextos = (t) => t.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*/, '');

// texto: la línea donde salta el error (sirve para dar pistas más concretas en los errores de sintaxis).
// funciones: las que crea el código, con lo que devuelven y sus variables de dentro (PY-8).
export function traducirError({ tipo: clase, mensaje = '', linea, columna, texto = '', codigo = '' }, nombres = [], funciones = []) {
  const donde = linea ? ` (línea ${linea})` : '';
  const original = `${clase}: ${mensaje}`;
  const r = (titulo, texto) => ({ titulo: titulo + donde, texto, original, linea, fuente: 'Python' });
  let m;

  // Combinar tablas (PY-13): concat sin la lista, y una clave que no está en las dos o que es de otro tipo.
  if (clase === 'TypeError' && (/^concat\(\) takes/.test(mensaje) || /first argument must be an iterable of pandas objects/.test(mensaje)))
    return r('Las tablas de `concat` van en una lista', '`pd.concat` recibe **un solo dato**: una lista con todas las tablas que quieres juntar. Faltan los corchetes: `pd.concat([enero, febrero], ignore_index=True)`.');
  if (clase === 'MergeError' || (clase === 'KeyError' && /^'[^']*'$/.test(mensaje) && /\bmerge\s*\(/.test(texto)))
    return r('Falta una columna común para unir', `${clase === 'KeyError' ? `La columna ${mensaje} no está en alguna de las dos tablas.` : 'Pandas no sabe con qué columna emparejar las filas.'} Con \`on="cliente"\`, la columna tiene que llamarse **igual en las dos**. Si se llama distinto en cada una, dilo con las dos partes: \`left_on="cliente", right_on="id_cliente"\` (primero la tabla de la izquierda). Mira los nombres con \`list(df.columns)\`.`);
  if (clase === 'InvalidIndexError' && /uniquely valued Index/.test(mensaje))
    return r('Hay filas con el mismo número', 'Para poner tablas una al lado de la otra (`axis=1`), pandas empareja los números de fila, y en una de ellas están **repetidos** (0, 1, 2, 0, 1, 2). Suele pasar después de apilar: añade `ignore_index=True` a ese `concat`.');
  if (clase === 'ValueError' && (m = mensaje.match(/trying to merge on (\w+) and (\w+) columns/)))
    return r('Las dos claves son de tipos distintos', `En una tabla la clave es \`${m[1]}\` y en la otra, \`${m[2]}\`: para pandas, el número \`7\` y el texto \`"7"\` no son iguales. Pásalas al mismo tipo antes de unir: \`df["cliente"] = df["cliente"].astype(str)\`.`);

  // Arrays de NumPy (PY-14): crearlos, operar con dos de distinto tamaño, redondear y filtrar con dos condiciones.
  if (clase === 'TypeError' && (/^array\(\) takes/.test(mensaje) || /^Cannot interpret '.*' as a data type/.test(mensaje)))
    return /\b(zeros|ones|empty)\s*\(/.test(texto)
      ? r('Las filas y las columnas van en su propio paréntesis', 'El tamaño es **un solo dato** con dos números, así que lleva sus paréntesis: `np.zeros((3, 6))`, con dos al abrir y dos al cerrar. Primero las filas y después las columnas.')
      : r('Los números del array van en una lista', '`np.array` recibe **un solo dato**: la lista con todos los números. Faltan los corchetes: `np.array([10, 20, 30])`. Y si es una tabla, una lista de filas: `np.array([[1, 2], [3, 4]])`.');
  if (clase === 'TypeError' && /numpy\.ndarray doesn't define __round__/.test(mensaje))
    return r('Un array se redondea con `np.round`', '`round()` es para **un** número suelto. Para redondear todos los de un array a la vez, `np.round(precios, 2)`.');
  if (clase === 'ValueError' && (m = mensaje.match(/broadcast together with shapes (\([\d,]*\)) (\([\d,]*\))/))) {
    const [a, b] = [m[1], m[2]].map((x) => x.replace(/,(?=\d)/g, ', '));
    return r('Los dos arrays no tienen el mismo tamaño', `Uno es \`${a}\` y el otro, \`${b}\`. NumPy opera el primero con el primero, el segundo con el segundo…, y aquí hay números que se quedan **sin pareja**. Mira el tamaño de cada uno con \`.shape\`. Si alguno sale de un \`np.sum\` o un \`np.mean\`, revisa el \`axis\`.`);
  }
  if (clase === 'ValueError' && /truth value of an array/.test(mensaje)) {
    const limpia = sinTextos(texto), ejemplo = '`ventas[(ventas >= 20) & (ventas <= 100)]`.';
    if ((m = limpia.match(/\b(and|or)\b/)))
      return r(`Con arrays, \`${m[1]}\` se escribe \`${m[1] === 'and' ? '&' : '|'}\``, `\`${m[1]}\` sirve para una sola condición, y un array da **una por cada número**. Para juntarlas se usa \`&\` (se cumplen las dos) o \`|\` (al menos una), con cada condición **entre paréntesis**: ${ejemplo}`);
    if (/[&|]/.test(limpia)) return r(SIN_PARENTESIS[0], `Python calcula \`&\` y \`|\` **antes** que \`>=\` o \`<\`, así que sin paréntesis mezcla las dos condiciones. Encierra cada una: ${ejemplo}`);
    return r('Un array entero no es verdadero ni falso', 'Al comparar un array no sale un solo `True` o `False`, sino **uno por cada número**, y el `if` no sabe con cuál quedarse. Resúmelo antes: `if np.sum(ventas > 100) > 0:` pregunta si hay alguno.');
  }

  // Gráficos (PY-15): importar bien, el nombre de cada función, listas de distinto tamaño y columnas para Seaborn.
  if (clase === 'AttributeError' && (m = mensaje.match(/module '(matplotlib(?:\.pyplot)?|seaborn)' has no attribute '(\w+)'/))) {
    const [, de, que] = m;
    if (de === 'matplotlib')
      return r('Falta `.pyplot` al importar', 'Los gráficos están en una parte de Matplotlib que se llama `pyplot`. La línea completa es `import matplotlib.pyplot as plt`.');
    const alias = de === 'seaborn' ? 'sns' : 'plt';
    if (alias === 'sns' && ['title', 'xlabel', 'ylabel', 'show', 'figure', 'legend', 'xticks', 'pie'].includes(que))
      return r(`\`${que}\` es de Matplotlib`, `Seaborn solo dibuja los datos. Lo demás se sigue haciendo con \`plt\`: \`plt.${que}(…)\`.`);
    if (alias === 'plt' && ['heatmap', 'countplot', 'regplot'].includes(que)) // PY-17
      return r(`\`${que}\` es de Seaborn`, `Matplotlib no lo tiene. Impórtalo con \`import seaborn as sns\` y escribe \`sns.${que}(…)\`.`);
    const bueno = (alias === 'sns' ? EN_SNS : EN_PLT)[que] ?? mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(`\`${alias}.${que}\` no existe`, (bueno ? `La función se llama \`${alias}.${bueno}(…)\`. ` : 'Revisa cómo está escrita. ')
      + (/^set_/.test(que) ? 'Los nombres con `set_` son para un hueco concreto de la figura: `ax.set_title(…)`.' : 'Cada librería tiene sus nombres: en Matplotlib es `plt.bar`, y en Seaborn, `sns.barplot`.'));
  }
  if (clase === 'AttributeError' && (m = mensaje.match(/'Axes' object has no attribute '(title|xlabel|ylabel|xlim|ylim|show)'/)))
    return r(`Con \`ax\` se escribe \`set_${m[1]}\``, m[1] === 'show' ? '`show` es de `plt`: `plt.show()`, una sola vez, al final.' : `Es lo mismo que \`plt.${m[1]}\`, con otro nombre: \`ax.set_${m[1]}(…)\`.`);
  if (clase === 'TypeError' && /'Text' object is not callable/.test(mensaje))
    return r('Con `ax` se escribe `set_title`', 'Es lo mismo que `plt.title`, con otro nombre: `ax.set_title("Ventas")`.');
  if (clase === 'AttributeError' && /'numpy\.ndarray' object has no attribute '(plot|bar|barh|hist|scatter|boxplot|pie|set_\w+)'/.test(mensaje))
    return r('Falta decir en qué hueco', '`plt.subplots(1, 2)` da **varios** huecos, todos dentro de `axes`. Elige uno con su posición: `axes[0].bar(…)`. Si hay filas y columnas, `axes[0, 1].bar(…)`.');
  if (clase === 'ValueError' && (/x and y must (have same first dimension|be the same size)/.test(mensaje) || (/shape mismatch: objects cannot be broadcast/.test(mensaje) && /\b(bar|barh)\s*\(/.test(texto)) || /All arrays must be of the same length/.test(mensaje) && /\bsns\./.test(texto))) {
    const [a, b] = [...mensaje.matchAll(/\((\d+),\)/g)].map((x) => x[1]);
    return r('No hay un valor por cada nombre', `Lo que va abajo y lo que va a la izquierda se emparejan **uno a uno**, así que tiene que haber los mismos${a && b ? `, y aquí hay ${a} y ${b}` : ''}. Cuéntalos con \`len()\`: suele faltar un dato, o sobrar un filtro en uno de los dos.`);
  }
  if (clase === 'ValueError' && /valid (color|value for color)|Invalid RGBA/.test(mensaje))
    return r('Ese color no existe', 'Los colores van **en inglés** y entre comillas (`"red"`, `"gray"`, `"steelblue"`), o con su código: `"#1f77b4"`. Si das una lista, tiene que haber uno por cada barra.');
  if ((clase === 'ValueError' && /num must be an integer with 1 <= num/.test(mensaje)) || (clase === 'IndexError' && /too many indices for array/.test(mensaje) && /\bax\w*\s*\[/.test(texto)))
    return r('Ese hueco no existe en la figura', 'En `plt.subplot(1, 2, 1)`, los dos primeros números son las filas y las columnas, y el tercero, el hueco, que se cuenta **desde 1**. Con `fig, axes = plt.subplots(1, 2)` se cuenta desde 0: `axes[0]` y `axes[1]`. Solo hay dos números, `axes[0, 1]`, si hay varias filas **y** varias columnas.');
  if (clase === 'AttributeError' && (m = mensaje.match(/\.set\(\) got an unexpected keyword argument '(\w+)'/)))
    return r(`\`${m[1]}\` no es una opción de este gráfico`, 'Revisa cómo se escribe. Las más usadas son `color`, `label`, `linewidth` y `linestyle` (líneas), `bins` (histogramas) y `alpha` (transparencia). El tamaño, `figsize`, va en `plt.figure(…)`.');
  if (clase === 'ValueError' && (m = mensaje.match(/Could not interpret value `(.+?)` for `(\w+)`/)))
    return /was not passed/.test(mensaje)
      ? r('Falta decir de qué tabla', `\`${m[1]}\` es el nombre de una columna, pero Seaborn no sabe de qué tabla. Añade \`data=\`: \`sns.boxplot(data=df, x="${m[1]}", …)\`.`)
      : r(`La tabla no tiene la columna \`${m[1]}\``, `Es lo que has puesto en \`${m[2]}\`. Mira cómo se llaman con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`);

  // Correlaciones (PY-21): columnas de texto, corr con un nombre en vez de una columna, y True/False en el VIF.
  if (clase === 'ValueError' && /\.corr\s*\(/.test(texto) && (m = mensaje.match(/could not convert string to float: (.+)/)))
    return r('La correlación solo funciona con números', `En alguna columna hay textos, como ${m[1]}. Para la tabla entera, \`df.corr(numeric_only=True)\` se salta las columnas de texto. Si necesitas esa columna, pásala antes a números.`);
  if (clase === 'TypeError' && /\.corr\s*\(/.test(texto) && /unsupported type: <class 'str'>|corr\(\) missing 1 required/.test(mensaje))
    return r('`corr` compara dos columnas', 'Delante del punto va una columna y dentro del paréntesis, **la otra entera**, no solo su nombre: `df["precio"].corr(df["ventas"])`. Para todas las parejas a la vez, `df.corr()`.');
  if (clase === 'TypeError' && /ufunc 'isfinite' not supported/.test(mensaje))
    return r('En la tabla del VIF hay algo que no es un número', 'Puede ser una columna de texto, o una de `True` y `False`, como las que crea `get_dummies`. Míralo con `X.dtypes`. En `get_dummies`, añade `dtype=int` para que salgan 0 y 1.');

  // El primer modelo (PY-26): repartir mal los cuatro trozos, entrenar con textos o sin la `y`, usarlo sin entrenar o con otras columnas.
  if (/DecisionTreeClassifier/.test(mensaje) && clase === 'NotFittedError')
    return r('El modelo todavía no ha aprendido nada', 'Crearlo no lo entrena. Antes de usarlo, enséñale los ejemplos: `modelo.fit(X_train, y_train)`.');
  if (/\btrain_test_split\s*\(/.test(texto) && /values to unpack/.test(mensaje))
    return r('`train_test_split` da cuatro trozos', 'Dale la `X` y la `y`, y recoge los cuatro **en este orden**: `X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)`.');
  if (clase === 'ValueError' && /(train|test)_size=.* should be/.test(mensaje))
    return r('El reparto va en tanto por uno', 'Para el 80 % se escribe `train_size=0.8`. Con un número entero, como 80, entiende que quieres **80 filas**.');
  if (clase === 'ValueError' && (m = mensaje.match(/Number of labels=(\d+) does not match number of samples=(\d+)/)))
    return r('No hay una respuesta por cada fila', `Le das ${m[2]} filas y ${m[1]} respuestas. \`X_train\` va con \`y_train\`. Si ya lo has escrito así, mira el orden al repartir: \`X_train, X_test, y_train, y_test = train_test_split(X, y, …)\`. Primero las dos \`X\` y después las dos \`y\`.`);
  if (/\bDecisionTreeClassifier\b/.test(codigo)) {
    const usa = /\.\s*(fit|predict)\s*\(/.test(texto);
    if (/no attribute '_validate_params'/.test(mensaje) || (clase === 'TypeError' && /missing 1 required positional argument/.test(mensaje) && /=\s*(tree\.)?DecisionTreeClassifier\s*(\n|#|$)/.test(codigo)))
      return r('Faltan los paréntesis de `DecisionTreeClassifier`', 'Primero se crea el modelo, **con sus paréntesis**, y después se entrena: `modelo = DecisionTreeClassifier(random_state=42)` y `modelo.fit(X_train, y_train)`.');
    if (clase === 'TypeError' && /fit\(\) missing 1 required positional argument: 'y'/.test(mensaje))
      return r('A `fit` le faltan las respuestas', 'Para aprender necesita las preguntas **y** las respuestas: `modelo.fit(X_train, y_train)`. Las respuestas solo sobran en `predict`.');
    if (usa && (m = mensaje.match(/could not convert string to float: (.+)/)))
      return r('En la `X` hay textos, y el modelo solo entiende números', `Por ejemplo, ${m[1]}. Si la columna es una **categoría**, conviértela: \`X = pd.get_dummies(X, dtype=int)\`. Si es un código o un nombre, quítala. La \`y\` sí puede ser texto.`);
    if (usa && /Expected (a 2-dimensional container|2D array)/.test(mensaje))
      return r('La `X` tiene que ser una tabla', 'Aunque tenga una sola columna o una sola fila. Con una columna, doble corchete: `X = df[["meses"]]`. Con un caso nuevo, una tabla de una fila: `pd.DataFrame({"meses": [3], "visitas": [2]})`.');
    if (/feature names should match those that were passed during fit|X has \d+ features?, but/.test(mensaje))
      return r('No son las mismas columnas que al entrenar', 'Para predecir, el modelo necesita **las mismas columnas y en el mismo orden** que en el `fit`, sin la que quieres adivinar. Compara `list(X_train.columns)` con las de la tabla nueva. Si has usado `get_dummies` en una, hazlo también en la otra.');
  }
  if (clase === 'KeyError' && (m = mensaje.match(/\[(.*)\] not found in axis/)))
    return /\baxis\s*=\s*1|\bcolumns\s*=/.test(texto)
      ? r(`La tabla no tiene ${/,/.test(m[1]) ? 'esas columnas' : 'esa columna'}`, `No se puede quitar ${m[1]}. ¿Ya la habías quitado antes? Mira las que hay con \`list(df.columns)\`.`)
      : r('Falta decir que es una columna', `Sin más, \`drop\` busca una **fila** que se llame ${m[1]}. Para quitar una columna: \`df.drop("baja", axis=1)\`, o \`df.drop(columns=["baja"])\`.`);

  // Escalar (PY-22): una columna suelta, textos, usarlo sin `fit` o sin paréntesis, otras columnas, y el array que devuelve.
  const deEscalar = /\b(fit|transform|fit_transform|fit_predict)\s*\(/;
  if (clase === 'ValueError' && /Expected (a 2-dimensional container|2D array)/.test(mensaje))
    return r('Aquí va una tabla, no una columna suelta', 'El escalador espera una **tabla**, aunque tenga una sola columna. Usa el doble corchete: `scaler.fit_transform(df[["precio"]])`. Si son varias, con una lista: `df[var_num]`.');
  if (clase === 'ValueError' && deEscalar.test(texto) && (m = mensaje.match(/could not convert string to float: (.+)/)))
    return r('Solo se pueden escalar números', `En alguna columna hay textos, como ${m[1]}. Haz una lista con las columnas de números, \`var_num = ["precio", "metros"]\`, y pasa solo esas: \`scaler.fit_transform(df[var_num])\`.`);
  if (clase === 'NotFittedError')
    return r('Falta el `fit`', '`transform` usa lo que se ha aprendido antes (el mínimo y el máximo, o la media y la desviación), y todavía no se ha aprendido nada. Primero `scaler.fit(df[var_num])` y después `scaler.transform(…)`. Las dos cosas a la vez: `scaler.fit_transform(df[var_num])`.');
  if (clase === 'TypeError' && (m = mensaje.match(/(fit_transform|fit_predict|fit|transform)\(\) missing 1 required positional argument: 'X'/))) {
    const cual = codigo.match(/=\s*(StandardScaler|MinMaxScaler)\s*(?:\n|#|$)/)?.[1] ?? codigo.match(/\b(StandardScaler|MinMaxScaler)\s*\./)?.[1];
    return cual
      ? r(`Faltan los paréntesis de \`${cual}\``, `Primero se crea el escalador, **con sus paréntesis**, y después se usa: \`scaler = ${cual}()\` y \`scaler.fit_transform(df[var_num])\`.`)
      : r(`Faltan los datos en \`${m[1]}\``, `Dentro del paréntesis va la tabla con las columnas de números: \`${m[1]}(df[var_num])\`.`);
  }
  if (clase === 'ValueError' && /feature names should match those that were passed during fit/.test(mensaje))
    return r('No son las mismas columnas que en el `fit`', 'El escalador ha aprendido con unas columnas, y `transform` necesita **las mismas y en el mismo orden**. Usa la misma lista en los dos sitios: `scaler.fit(antes[var_num])` y `scaler.transform(nuevos[var_num])`.');
  if (clase === 'ValueError' && /Input X contains NaN/.test(mensaje))
    return r('Hay huecos en la tabla', 'Con un hueco no se puede medir una distancia. Míralos con `df[var_num].isna().sum()` y decide: quitar esas filas, `df.dropna(subset=var_num)`, o rellenarlas. Hazlo **antes** de escalar.');
  if (/\b(fit_)?transform\s*\(/.test(codigo) && ((clase === 'AttributeError' && (m = mensaje.match(/'numpy\.ndarray' object has no attribute '(describe|head|columns|loc|iloc|index|sort_values|to_csv|drop|abs|idxmax|idxmin)'/)))
    || (clase === 'IndexError' && /only integers, slices/.test(mensaje))))
    return r('El escalador no devuelve una tabla', 'Lo que sale es un **array** de NumPy: solo los números, sin los nombres de las columnas. Conviértelo en tabla: `norm = pd.DataFrame(data=X, columns=var_num)`.');
  if (clase === 'ValueError' && (m = mensaje.match(/Shape of passed values is \((\d+), (\d+)\), indices imply \((\d+), (\d+)\)/)))
    return r('Los datos y los nombres no cuadran', m[1] !== m[3]
      ? `Hay ${m[1]} filas de datos y en \`index\` has puesto ${m[3]}. El índice tiene que ser el de la **misma** tabla que has escalado.`
      : `Hay ${m[2]} ${m[2] === '1' ? 'columna' : 'columnas'} de datos y ${m[4]} ${m[4] === '1' ? 'nombre' : 'nombres'} en \`columns\`. Usa la misma lista al escalar y al crear la tabla: \`columns=var_num\`.`);

  // Métricas y muestreo (PY-23): textos en vez de 0 y 1, dos listas de distinto largo, una nota en vez de un aviso, y pedir más filas de las que hay.
  if (clase === 'ValueError' && (m = mensaje.match(/pos_label=\S+ is not a valid label[^[]*\[(.*?)\]|y_true takes value in \{(.*?)\}/)))
    return r('Falta decir cuál es el caso raro', `Las métricas buscan un **1**, y en tus datos hay ${(m[1] ?? m[2]).replace(/np\.str_\(('[^']*')\)/g, '$1')}. Díselo con \`pos_label="Sí"\` (el valor que quieres detectar, escrito igual que en tus datos), o convierte antes la columna: \`df["real"].map({"No": 0, "Sí": 1})\`.`);
  if (/y_true and y_pred should be of the same type|Mix of label input types/.test(mensaje))
    return r('Una columna tiene textos y la otra, números', 'Para compararlas, las dos tienen que decirlo igual, con 0 y 1. Convierte la de textos: `real = df["real"].map({"No": 0, "Sí": 1})`. El **1** es lo que quieres detectar.');
  if (clase === 'ValueError' && (m = mensaje.match(/inconsistent numbers of samples: \[(.*?), (.*?)\]/)))
    return r('No hay una predicción por cada caso', `Lo real y lo predicho se comparan **uno a uno**, y aquí hay ${m[1].replace(/\D/g, '')} y ${m[2].replace(/\D/g, '')}. Las dos columnas tienen que salir de la **misma tabla**: suele pasar al filtrar solo una de las dos.`);
  if (clase === 'ValueError' && /Classification metrics can't handle a mix of|Target is multiclass but average='binary'/.test(mensaje))
    return r('La predicción tiene que ser 0 o 1', 'En una de las dos columnas hay otros números, como una **nota de riesgo**. Conviértela antes en aviso o no aviso con un umbral: `aviso = (df["riesgo"] >= 50).astype(int)`. La única métrica que usa la nota tal cual es `roc_auc_score`.');
  if (clase === 'ValueError' && /Cannot take a larger sample than population/.test(mensaje))
    return r('Pides más filas de las que hay', '`sample` no repite ninguna fila si no se lo dices. Para sacar **copias** (oversampling), añade `replace=True`: `raros.sample(n=500, replace=True, random_state=0)`. Si querías quitar filas (undersampling), estás cogiendo la muestra del grupo pequeño: es del **grande**.');

  // Un mapa de calor con textos dentro (PY-17)
  if (/\bheatmap\s*\(/.test(texto) && (/could not convert string to float|Inconsistent shape/.test(mensaje) || /ufunc 'isnan'|dtype (object|str)/.test(mensaje)))
    return r('Un mapa de calor solo pinta números', 'Cada casilla recibe un color según su número, así que en la tabla no puede haber **columnas de texto**. Si los nombres de las filas están en una columna, pásalos al índice: `sns.heatmap(tabla.set_index("dia"))`.');

  // Tipos, fechas y percentiles (PY-18)
  if (clase === 'ValueError' && /does not match format|unconverted data remains/.test(mensaje)) {
    m = mensaje.match(/time data (['"].*['"]) does not match format (['"].*['"])/);
    return r('La fecha no está escrita como dice el formato', `${m ? `El texto es \`${m[1]}\` y el formato, \`${m[2]}\`.` : 'Después de leer la fecha, todavía queda texto: suele ser `%y` (año con dos cifras) en vez de `%Y` (con cuatro).'} Tienen que ir **en el mismo orden** y con los mismos separadores: \`"25/03/2026"\` es \`"%d/%m/%Y"\`, y \`"March 2, 2026"\`, \`"%B %d, %Y"\`.`);
  }
  if (clase === 'TypeError' && /strptime\(\) argument 1 must be str, not/.test(mensaje))
    return r('`strptime` lee un solo texto', /not Series/.test(mensaje)
      ? 'Le has dado la columna entera. Recórrela con una list comprehension: `df["fecha"] = [datetime.strptime(t, "%d/%m/%Y") for t in df["fecha"]]`.'
      : 'Lo que le has dado no es un texto. ¿Esa columna **ya** está convertida en fecha? Mira los tipos con `df.dtypes`.');
  if (/strptime/.test(texto) && ((clase === 'NameError' && /'datetime'/.test(mensaje)) || /module 'datetime' has no attribute 'strptime'/.test(mensaje)))
    return r('Falta importar `datetime`', '`strptime` es de `datetime`, que está **dentro** del módulo que se llama igual. La línea es `from datetime import datetime`.');
  if (clase === 'ValueError' && /percentiles should all be in the interval/.test(mensaje))
    return r('Los percentiles van entre 0 y 1', 'El percentil 90 se escribe `quantile(0.90)`, y el primer cuartil, `quantile(0.25)`.');
  if (clase === 'TypeError' && (m = mensaje.match(/Cannot perform reduction '(\w+)' with string dtype/)))
    return r('Esa columna es texto, no números', `No se puede calcular \`${m[1]}\` con textos, aunque dentro haya cifras. Mira los tipos con \`df.dtypes\` y conviértela antes: \`df["x"].astype(float)\`. Si lleva letras o símbolos, quítalos primero con \`.str.replace("k", "")\`.`);
  if (clase === 'AttributeError' && /Can only use \.str accessor/.test(mensaje))
    return r('`.str` es solo para columnas de texto', 'Esta columna ya no es texto: seguramente la has convertido en número más arriba. Haz primero los cambios con `.str` y, al final, el `.astype(float)`.');
  if (clase === 'AttributeError' && /'Series' object has no attribute 'days'/.test(mensaje))
    return r('En una columna es `.dt.days`', '`.days` sirve para **una** duración suelta. Para la columna entera: `(df["fin"] - df["inicio"]).dt.days`.');

  // Series temporales (PY-24): columnas de fechas, rellenar huecos, pasar de ancho a largo y calcular la tendencia.
  if (clase === 'ValueError' && (m = mensaje.match(/time data "(.*?)" doesn't match format "(.*?)"/)))
    return /\d/.test(m[1])
      ? r('La fecha no está escrita como dice el formato', `Hay una fecha \`"${m[1]}"\` y ${/format\s*=/.test(texto) ? 'el formato es' : 'pandas ha supuesto el formato'} \`"${m[2]}"\`. Tienen que ir **en el mismo orden** y con los mismos separadores. En España, primero el día: \`pd.to_datetime(df["fecha"], format="%d/%m/%Y")\`.`)
      : r('En la columna hay un texto que no es una fecha', `Es \`"${m[1]}"\`. Cámbialo antes por un hueco: \`df["fecha"] = df["fecha"].replace("${m[1]}", np.nan)\`. Los huecos no molestan a \`to_datetime\`: los deja como \`NaT\`, que es "sin fecha".`);
  if (clase === 'AttributeError' && /Can only use \.dt accessor/.test(mensaje))
    return r('Esa columna todavía no es una fecha', '`.dt` solo funciona con fechas, y esta columna es de texto o de números. Conviértela antes, y **guárdala**: `df["fecha"] = pd.to_datetime(df["fecha"], format="%d/%m/%Y")`.');
  if (clase === 'AttributeError' && (m = mensaje.match(/'Series' object has no attribute '(year|month|day|dayofweek|weekday|day_name|quarter|strftime)'/)))
    return r(`En una columna es \`.dt.${m[1]}\``, `Con **una** fecha suelta es \`fecha.${m[1]}\`. Para la columna entera se pone \`.dt\` delante: \`df["fecha"].dt.${m[1]}\`.`);
  if (clase === 'TypeError' && /fillna\(\) got an unexpected keyword argument 'method'/.test(mensaje))
    return r('`fillna(method=…)` ya no existe', 'Es la forma antigua, la que verás en muchos apuntes. En las versiones nuevas de pandas son dos métodos: `df["x"].ffill()` copia el **último** dato conocido hacia adelante, y `df["x"].bfill()`, el **siguiente** hacia atrás.');
  if (clase === 'TypeError' && /Cannot interpolate with \w+ dtype/.test(mensaje))
    return r('Solo se puede interpolar con números', 'La columna es de texto, y entre dos textos no hay ningún punto medio. Conviértela antes: `df["x"].astype(float).interpolate()`.');
  if (clase === 'ValueError' && /'interpolate' is not a valid function name for transform/.test(mensaje))
    return r('`transform` no conoce `interpolate`', 'Hazlo grupo a grupo, con un `for`: `filas = df["pais"] == pais` y `df.loc[filas, "x"] = df.loc[filas, "x"].interpolate()`.');
  if (clase === 'KeyError' && (m = mensaje.match(/id_vars or value_vars are not present in the DataFrame: \[(.*)\]/)))
    return r('`melt` no encuentra esas columnas', `En la tabla no hay ninguna columna ${m[1].split(', ').slice(0, 3).join(', ').replace(/'/g, '`')}${m[1].split(', ').length > 3 ? '…' : '.'}${/^\d+(, \d+)*$/.test(m[1]) ? ' Los años que son **nombre de columna** suelen ser textos: van entre comillas, `"2020"`.' : ''} Mira cómo se llaman con \`list(df.columns)\`. En \`id_vars\` van las que se quedan y en \`value_vars\`, las que se apilan.`);
  if (/\bpolyfit\s*\(/.test(texto)) {
    if (/missing 1 required positional argument: 'deg'/.test(mensaje))
      return r('A `polyfit` le falta el grado', 'Son tres datos: el tiempo, los valores y un **1**, que quiere decir "una línea recta": `np.polyfit(tiempo, valores, 1)`.');
    if (/expected x and y to have same length/.test(mensaje))
      return r('El tiempo y los valores no tienen el mismo tamaño', 'Hace falta un momento por cada valor. Lo más cómodo es contarlos: `tiempo = np.arange(len(valores))`.');
    if (/datetime|<M8|Timestamp/.test(mensaje))
      return r('`polyfit` necesita números, no fechas', 'Numera los momentos: 0, 1, 2, 3… `tiempo = np.arange(len(valores))`. La pendiente sale entonces **por cada paso** (al día, si hay una fila por día).');
    if (/dtype\('<U|can only concatenate str|not supported for the input types/.test(mensaje))
      return r('`polyfit` necesita números', 'Uno de los dos datos es texto. Si son los años, como `"2020"`, conviértelos: `tiempo = df["anio"].astype(int)`.');
  }
  if (clase === 'TypeError' && /rolling\(\) missing 1 required positional argument: 'window'/.test(mensaje))
    return r('A `rolling` le falta el tamaño de la ventana', 'Dile cuántas filas seguidas junta: `df["x"].rolling(7).mean()` hace la media de cada 7.');

  // Tramos con pd.cut, agg con nombres y crosstab con una cuenta (caso real PY-A)
  if (clase === 'ValueError' && /Bin labels must be one fewer/.test(mensaje))
    return r('En `pd.cut` no cuadran los cortes y los nombres', 'Siempre hay **un nombre menos** que cortes: `bins=[-1, 12, 24]` son tres cortes y hacen dos tramos, `labels=["0-12", "13-24"]`. ¿Te falta el primer corte o el último?');
  if (clase === 'ValueError' && /bins must increase monotonically/.test(mensaje))
    return r('Los cortes van de menor a mayor', 'En `pd.cut`, la lista de `bins` tiene que estar ordenada y sin repetir ninguno: `bins=[-1, 12, 24, 48]`.');
  if (clase === 'ValueError' && /(values|aggfunc) cannot be used without/.test(mensaje))
    return r('En `crosstab`, `values` y `aggfunc` van juntos', '`values` dice **qué columna** de números usas, y `aggfunc`, **qué cuenta** haces con ella: `pd.crosstab(df["zona"], df["mes"], values=df["ventas"], aggfunc="mean")`. Sin ninguno de los dos, cuenta filas.');
  if (clase === 'KeyError' && (m = mensaje.match(/Label\(s\) \[(.*)\] do not exist/)))
    return r('Esa columna no está en la tabla', `Dentro de \`agg\` has pedido ${m[1].replace(/'/g, '`')}, y no existe. Cada línea es \`nombre_nuevo=("columna", "cuenta")\`: la columna tiene que estar escrita **igual** que en la tabla, con sus mayúsculas. Míralas con \`list(df.columns)\`.`);

  // Quitar de una lista, apply con tu función, un filtro al revés y columnas de `subset` (caso real PY-B)
  if (clase === 'ValueError' && /list\.remove\(x\): x not in list/.test(mensaje))
    return r('Ese valor no está en la lista', '`lista.remove(valor)` quita un valor **escrito igual**, letra a letra: las mayúsculas y los espacios cuentan. Mira qué hay dentro con `print(lista)`. Y si ejecutas la línea dos veces, la segunda ya no lo encuentra.');
  if (clase === 'TypeError' && (m = mensaje.match(/missing \d+ required positional argument/)) && (m = texto.match(/\.apply\(\s*(\w+)\(\s*\)\s*\)/)))
    return r('En `apply`, la función va sin paréntesis', `Escribe \`.apply(${m[1]})\`. Con los paréntesis la estás usando **tú**, y sin darle ningún dato. Sin ellos se la das a pandas, que la usa en cada casilla.`);
  if (clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje) && /\[\s*not\s/.test(texto))
    return r('En un filtro no se puede usar `not`', '`not` sirve para **un** `True` o `False`, y aquí hay uno por cada fila. Compara la condición con `False`: `df[df["puesto"].str.contains("Jefe") == False]`.');
  if (clase === 'KeyError' && (m = mensaje.match(/^Index\(\[(.*?)\]/)))
    return r('Alguna de esas columnas no existe', `En la tabla no hay ninguna columna ${m[1].replace(/'/g, '`')}. Mira cómo se llaman de verdad con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`);

  // `in` con una columna entera, filas que no coinciden y append con varios datos (caso real PY-C)
  if (((clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje)) || (clase === 'TypeError' && /unhashable type: 'Series'/.test(mensaje))) && /\]\s+(not\s+)?in\s/.test(texto) && !/\bfor\b/.test(texto))
    return r('Con una columna entera se usa `isin`', '`in` pregunta por **un** solo valor, y aquí hay uno por cada fila. Para saber cuáles están en una lista (o en otra columna): `df[df["pais"].isin(["Spain", "Mexico"])]`. Y para contarlos, `df["pais"].isin(lista).sum()`.');
  if ((clase === 'ValueError' && /Can only compare identically-labeled/.test(mensaje)) || (clase === 'IndexingError' && /Unalignable boolean Series/.test(mensaje)))
    return r('Las filas de una y otra no coinciden', 'Pandas empareja las filas por su **etiqueta** (el número de la izquierda), y aquí no son las mismas o van en otro orden. Un filtro tiene que salir de la **misma tabla** que filtras: `df[df["x"] > 0]`. Y para saber qué valores están en las dos columnas, `a["x"].isin(b["x"])`.');
  if (clase === 'TypeError' && /list\.append\(\) takes exactly one argument/.test(mensaje))
    return r('`append` añade una sola cosa', 'Si quieres guardar varios datos juntos, mételos en una lista, con sus propios corchetes: `filas.append([nombre, precio])`. Si no, elige cuál de ellos necesitas.');

  // Las dos columnas de predict_proba, ordenar por varias columnas y una columna con otro número de filas (caso real PY-E)
  if (/predict_proba\s*\(/.test(texto) && /Expected a 1D array|must each be 1-dimensional|only integers, slices/.test(mensaje))
    return r('`predict_proba` da una columna por cada respuesta', 'Quédate con una, por su **posición**: `modelo.predict_proba(X)[:, 1]` son todas las filas de la columna 1. Van en el orden de `modelo.classes_` y se cuenta desde 0: con `B` y `M`, la 1 es la de `M`.');
  if (clase === 'ValueError' && (m = mensaje.match(/Length of ascending \((\d+)\) != length of by \((\d+)\)/)))
    return r('Falta decir el orden de cada columna', `Ordenas por ${m[2]} ${m[2] === '1' ? 'columna' : 'columnas'} y en \`ascending\` hay ${m[1]} ${m[1] === '1' ? 'valor' : 'valores'}. Pon uno por cada una: \`df.sort_values(["nota", "llegada"], ascending=[False, True])\` ordena la nota de más a menos y, si empatan, la llegada de menos a más.`);
  if (clase === 'ValueError' && (m = mensaje.match(/Length of values \((\d+)\) does not match length of index \((\d+)\)/)))
    return r('La columna no tiene tantos datos como filas', `Hay ${m[1]} ${m[1] === '1' ? 'dato' : 'datos'} y la tabla tiene ${m[2]} ${m[2] === '1' ? 'fila' : 'filas'}: hace falta uno por fila. Si las numeras, cuenta desde 1 hasta el final: \`range(1, len(df) + 1)\`. Y si los datos salen de otra tabla, mira si una de las dos está filtrada.`);

  // Expresiones regulares (PY-19)
  if (clase === 'TypeError' && (m = mensaje.match(/expected string or bytes-like object, got '(\w+)'/)))
    return r('`re` solo busca dentro de un texto', m[1] === 'Series'
      ? 'Le has dado la columna entera. Recórrela con una list comprehension: `df["x"] = [re.sub(r"[^0-9]", "", t) for t in df["x"]]`.'
      : m[1] === 'float' ? 'En alguna fila no hay un texto, sino un número o, casi siempre, un **hueco** (`nan`). Sáltate los huecos dentro de la list comprehension: `[np.nan if pd.isna(t) else re.sub(r"[^0-9]", "", t) for t in df["x"]]`.'
        : `Le has dado ${tipo(m[1])}. Conviértelo antes en texto con \`str()\`.`);
  if (clase === 'PatternError')
    return r('El patrón está mal escrito', /unterminated character set/.test(mensaje) ? 'Falta cerrar un corchete. Todo lo que buscas va dentro de `[ ]`: `r"[^0-9]"`.'
      : /nothing to repeat/.test(mensaje) ? 'El `+` significa "uno o más de lo que hay **justo antes**", y antes no hay nada. Por ejemplo, `r"[0-9]+"`. Para buscar el propio símbolo, ponlo entre corchetes: `r"[+]"`.'
        : 'Revisa los corchetes, los paréntesis y los símbolos especiales (`+`, `*`, `?`, `.`). Para buscar uno de ellos tal cual, ponlo entre corchetes: `r"[?]"`.');
  if (clase === 'TypeError' && /\bre\./.test(texto) && (m = mensaje.match(/^(sub|findall|search|match|split)\(\) missing/)))
    return r(`Faltan datos en \`re.${m[1]}\``, m[1] === 'sub' ? 'Son tres, en este orden: qué buscas, por qué lo cambias y en qué texto. Para borrar, el segundo es `""`: `re.sub(r"[^0-9]", "", texto)`.' : `Son dos, en este orden: qué buscas y en qué texto. \`re.${m[1]}(r"[0-9]+", texto)\`.`);
  if (clase === 'AttributeError' && /'NoneType' object has no attribute 'group'/.test(mensaje))
    return r('El patrón no aparece en el texto', 'Cuando `re.search` no encuentra nada, da `None`, y `None` no tiene `.group()`. Pregunta antes: `if coincidencia:`.');

  // Categorías a números (PY-20): un map que deja huecos, get_dummies sin lista y una columna que get_dummies ha sustituido.
  if (clase === 'IntCastingNaNError')
    return r('Hay huecos, y un hueco no puede ser un entero', `\`astype(int)\` solo funciona si **todas** las filas tienen un número.${/\.map\s*\(/.test(codigo) ? ' Si los huecos vienen de un `map`, hay valores que no están en tu diccionario: búscalos con `unique()` en la columna original y añádelos.' : ' Cuéntalos con `df["x"].isna().sum()` y decide qué haces con ellos. Con `astype(float)` sí se pueden quedar.'}`);
  if (clase === 'TypeError' && /Input must be a list-like for parameter `columns`/.test(mensaje))
    return r('`columns` va con corchetes', 'En `get_dummies` se da una **lista** de columnas, aunque sea una sola: `pd.get_dummies(df, columns=["canal"])`.');
  if (clase === 'KeyError' && /get_dummies/.test(codigo) && (m = mensaje.match(/^'([^']+)'$/) ?? mensaje.match(/None of \[Index\(\['([^']+)'\]/)))
    return r(`La columna \`${m[1]}\` no está en esa tabla`, `\`get_dummies\` **quita** la columna que codifica y pone una por cada categoría, con nombres como \`${m[1]}_…\`. Si \`${m[1]}\` era esa, usa las nuevas o búscala en la tabla de antes. Si no, revisa cómo está escrita. Lo ves con \`list(df.columns)\`.`);

  if (clase === 'TypeError' && /(fit_transform|fit|transform)\(\) missing 1 required positional argument: 'y'/.test(mensaje) && /=\s*LabelEncoder\s*(\n|$)|LabelEncoder\./.test(codigo))
    return r('Faltan los paréntesis de `LabelEncoder`', 'Primero se crea el codificador, **con sus paréntesis**, y después se usa: `le = LabelEncoder()` y `le.fit_transform(df["talla"])`.');
  if (clase === 'ValueError' && /list\.index\(x\): x not in list|is not in list/.test(mensaje))
    return r('Ese valor no está en la lista', '`lista.index(valor)` busca un valor **escrito igual**, letra a letra: con otra mayúscula o sin una tilde, ya no lo encuentra. Compara tu lista con lo que hay de verdad en la columna: `df["x"].unique()`.');
  if (clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje) && /\.index\s*\(/.test(texto))
    return r('`index` busca un solo valor', 'Le has dado la columna entera. Recórrela y busca los valores uno a uno: `[orden.index(valor) for valor in columna]`.');

  // Un error lanzado a propósito con raise (PY-9): se enseña el mensaje que ha escrito el alumno.
  if (sinTextos(texto).match(/\braise\s+(\w+)/)?.[1] === clase)
    return r('Tu `raise` ha detenido el programa', `Ha lanzado un \`${clase}\`${mensaje ? ` con este mensaje: "${mensaje}"` : ' sin ningún mensaje'}. No es un fallo de escritura: es el aviso que has preparado tú. Si el programa tiene que seguir, llama a la función **dentro de un \`try\`** y recoge el error con \`except Exception as e:\`.`);
  if (clase === 'TypeError' && /exceptions must derive from BaseException/.test(mensaje))
    return r('`raise` necesita un tipo de error', 'Después de `raise` no va un texto suelto, sino un tipo de error con el mensaje entre paréntesis: `raise Exception("El precio no puede ser negativo")`.');

  if (clase === 'NameError' && (m = mensaje.match(/name '(\w+)' is not defined/))) {
    const x = m[1];
    if (IMPORTAR[x] && new RegExp(`\\b${x}\\s*[.(]`).test(sinTextos(texto)))
      return r(`Falta importar \`${x}\``, x === 'date' && nombres.includes('datetime')
        ? 'Con `import datetime` traes el módulo entero, y hay que nombrarlo: `datetime.date`. Para escribir solo `date`, impórtalo así: `from datetime import date`.'
        : `\`${x}\` no viene cargado en Python: hay que traerlo antes de usarlo, normalmente en la primera línea. Escribe \`${IMPORTAR[x]}\`.`);
    if (['DataFrame', 'Series', 'read_csv', 'read_excel', 'get_dummies'].includes(x))
      return r(`Falta \`pd.\` delante de \`${x}\``, `\`${x}\` está **dentro** de pandas, así que hay que decir de dónde sale: \`pd.${x}(…)\`. Y arriba del todo, \`import pandas as pd\`.`);
    if (['array', 'arange', 'zeros', 'ones', 'eye', 'mean', 'std', 'sqrt'].includes(x) && nombres.includes('np'))
      return r(`Falta \`np.\` delante de \`${x}\``, `\`${x}\` está **dentro** de NumPy, así que hay que decir de dónde sale: \`np.${x}(…)\`.`);
    if (METODOS_TEXTO.includes(x) && !nombres.includes(x))
      return r(`\`${x}\` es un método de los textos`, `Los métodos no se usan solos: van **detrás del texto, con un punto**. Por ejemplo, \`a.${x}(${x === 'split' ? '"@"' : ''})\` en lugar de \`${x}(a${x === 'split' ? ', "@"' : ''})\`.`);
    const dentro = funciones.find((f) => f.locales.includes(x));
    if (dentro)
      return r(`\`${x}\` solo existe dentro de \`${dentro.nombre}\``, `Las variables que creas dentro de una función (y sus parámetros) desaparecen cuando termina. Para usar ese valor fuera, la función lo devuelve con \`return\` y tú lo guardas al llamarla: \`resultado = ${dentro.nombre}(…)\`.`);
    const parecido = nombres.map((n) => [n, distancia(n.toLowerCase(), x.toLowerCase())])
      .filter(([n, d]) => d <= 2 && n !== x).sort((a, b) => a[1] - b[1])[0]?.[0]
      ?? mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(`\`${x}\` no existe`, parecido
      ? `Python no conoce ningún nombre \`${x}\`. ¿Querías decir \`${parecido}\`?${parecido.toLowerCase() === x.toLowerCase() ? ' Las mayúsculas cuentan.' : ''}`
      : `Python no conoce ningún nombre \`${x}\`. ¿Está bien escrito? ¿Lo has creado antes de usarlo? Si es un texto, tiene que ir entre comillas: \`'${x}'\`.`);
  }

  if (clase === 'IndentationError' || clase === 'TabError') {
    if ((m = mensaje.match(/expected an indented block after '?(\w+)'? .*?line (\d+)/)))
      return r('Falta la sangría', `Después de la línea ${m[2]} (\`${m[1] === 'function' ? 'def' : m[1]} …:\`) el bloque tiene que ir **con sangría**: 4 espacios al principio de la línea.`);
    if (/expected an indented block/.test(mensaje))
      return r('Falta la sangría', 'Después de una línea que acaba en `:` el bloque tiene que ir con sangría (4 espacios).');
    if (/unexpected indent/.test(mensaje))
      return r('Sangría que sobra', 'Esta línea empieza con espacios y no debería: solo llevan sangría las líneas que van dentro de un `if`, `for`, `while` o `def`.');
    if (/unindent does not match/.test(mensaje))
      return r('La sangría no cuadra', 'Esta línea tiene un número de espacios distinto a las de su bloque. Usa siempre 4 espacios por nivel.');
    return r('Problema con la sangría', 'Revisa los espacios al principio de las líneas: cada nivel son 4 espacios.');
  }

  if (clase === 'SyntaxError') {
    if ((m = texto.match(RESERVADAS)))
      return r(`\`${m[1]}\` es una palabra reservada`, `\`${m[1]}\` ya tiene un uso propio en Python, así que no puede ser el nombre de una variable. Elige otro nombre (por ejemplo, más descriptivo). La lista completa sale con \`help('keywords')\`.`);
    // Operadores mal escritos (PY-4). Se buscan fuera de los textos y los comentarios.
    const limpio = sinTextos(texto);
    if ((m = limpio.match(/=>|=<|=!(?!=)|<>/))) {
      const bien = { '=>': '>=', '=<': '<=', '=!': '!=', '<>': '!=' }[m[0]];
      return r(`\`${m[0]}\` se escribe \`${bien}\``, m[0] === '<>'
        ? '`<>` es el "distinto" de SQL. En Python, "distinto" se escribe `!=`: `pais != \'España\'`.'
        : `En las comparaciones con dos símbolos, el \`=\` va siempre **el segundo**: \`>=\` (mayor o igual), \`<=\` (menor o igual) y \`!=\` (distinto).`);
    }
    if ((m = limpio.match(/&&|\|\||\b(?:AND|OR|NOT)\b/) ?? limpio.match(/(?:^|[=(,]|\band|\bor|\bif)\s*(!)(?=\s*[\w(])/))) {
      const escrito = m[1] ?? m[0];
      const bien = { '&&': 'and', '||': 'or', '!': 'not' }[escrito] ?? escrito.toLowerCase();
      return r(`\`${escrito}\` se escribe \`${bien}\``, 'En Python, las condiciones se combinan con palabras **en minúscula**: `and` (se cumplen las dos), `or` (al menos una) y `not` (lo contrario). Por ejemplo: `edad > 18 and premium`.');
    }
    if ((m = limpio.match(/\b(and|or)\s+(?:not\s+)?(<=|>=|==|!=|<|>)/)))
      return r(`Falta la variable después del \`${m[1]}\``, `A cada lado del \`${m[1]}\` va una condición **completa**, con su variable, aunque sea la misma: \`edad >= 18 ${m[1]} edad <= 65\`.`);
    // Condicionales (PY-5): `else if`, `else` con condición, mayúsculas y un elif/else que no sigue a su if.
    if ((m = limpio.match(/^\s*(else\s+if|elseif|elsif)\b/i)))
      return r(`\`${m[1]}\` se escribe \`elif\``, 'En Python, "si no, y además se cumple esto otro" es una sola palabra: `elif`, con su condición y los dos puntos. Por ejemplo: `elif nota >= 5:`.');
    if (/^\s*else\s+[^\s:]/.test(limpio))
      return r('El `else` no lleva condición', '`else` recoge **todo lo que no ha cumplido** lo anterior, así que va solo: `else:`. Si necesitas otra condición, usa `elif`: `elif nota >= 5:`.');
    if ((m = limpio.match(/^\s*(If|IF|Elif|ELIF|Else|ELSE|For|FOR|While|WHILE|Def|DEF|Return|RETURN|Try|TRY|Except|EXCEPT|Finally|FINALLY|Raise|RAISE|Assert|ASSERT|Import|IMPORT|From|FROM)\b/)))
      return r(`\`${m[1]}\` se escribe en minúscula`, `Python distingue mayúsculas y minúsculas: es \`${m[1].toLowerCase()}\`.`);
    // Gestión de errores (PY-9): un except sin su try, o el general antes que los concretos.
    if (/^\s*(except|finally)\b/.test(limpio) && /^invalid syntax/.test(mensaje))
      return r('Este bloque se ha quedado sin su `try`', '`except` y `finally` van justo después del bloque de su `try` y **con la misma sangría que el `try`**. Mira si hay una línea sin sangría en medio: corta el `try`.');
    if (/default 'except:' must be last/.test(mensaje))
      return r('El `except:` general va el último', 'Un `except:` sin tipo recoge **cualquier** error, así que los de debajo no se usarían nunca. Pon primero los concretos (`except ValueError:`) y el general, al final.');
    // Funciones y f-strings (PY-8)
    if (/^\s*def\b/.test(limpio) && /expected '\('/.test(mensaje))
      return r('Faltan los paréntesis del `def`', 'Después del nombre de la función van **siempre** los paréntesis, aunque no reciba ningún dato: `def saludar():`. Y el nombre no puede llevar espacios: `def calcular_total(precio):`.');
    if (/parameter without a default follows/.test(mensaje))
      return r('Los valores por defecto van al final', 'En el `def`, primero van los parámetros **obligatorios** y después los que tienen un valor por defecto: `def precio_final(precio, descuento=10):`. Al revés, Python no sabría a cuál le estás dando el dato.');
    if (/f-string: (expecting|valid expression)/.test(mensaje))
      return r('Una llave mal puesta en el f-string', 'Dentro de un f-string, cada variable va entre **dos** llaves, una que abre y otra que cierra: `f"Hola, {nombre}!"`. Y entre ellas tiene que haber algo.');
    if (/'elif' block follows an 'else' block/.test(mensaje))
      return r('Un `elif` después del `else`', 'El `else` va siempre **el último**: recoge lo que queda después de todas las condiciones. Pon el `elif` antes del `else`.');
    if ((m = limpio.match(/^(\s*)(elif|else)\b/)) && columna === m[1].length + 1)
      return r(`Este \`${m[2]}\` se ha quedado sin su \`if\``, `Un \`${m[2]}\` va justo después del bloque de su \`if\` y **con la misma sangría que el \`if\`**. Mira si hay una línea sin sangría en medio (corta el \`if\`) o si el \`${m[2]}\` tiene más espacios de la cuenta.`);
    // Bucles (PY-6): `for` sin `in`, `i++` y break/continue fuera del bucle.
    if (/^\s*for\b(?!.*\bin\b)/.test(limpio))
      return r('Falta el `in` del `for`', 'La forma es `for elemento in lista:`. Primero un **nombre nuevo**, que en cada vuelta guarda un elemento; después `in`, y después lo que quieres recorrer: `for venta in ventas:`.');
    if ((m = limpio.match(/(\w+)\s*(\+\+|--)\s*;?\s*$/)))
      return r(`\`${m[2]}\` no existe en Python`, `Para ${m[2] === '++' ? 'sumar' : 'restar'} 1 se escribe \`${m[1]} ${m[2][0]}= 1\`.`);
    if ((m = mensaje.match(/'(break|continue)' (?:outside|not properly in) loop/)))
      return r(`Este \`${m[1]}\` está fuera del bucle`, `\`${m[1]}\` solo funciona **dentro** de un \`for\` o un \`while\`. Mira la sangría: tiene que ir con más espacios que la línea del bucle (normalmente, dentro de un \`if\` que está dentro del bucle).`);
    // List comprehensions (PY-7): el sitio del `if` cambia según lleve `else` o no.
    if (/\[.*\bfor\b.*\bin\b.*\bif\b.*\belse\b/.test(limpio))
      return r('Con `else`, la condición va delante del `for`', 'Si la list comprehension lleva `else`, el orden es: `[valor if condición else otro_valor for x in lista]`. Al final, después de la lista, solo cabe un `if` **sin** `else`, que sirve para filtrar.');
    if (/expected 'else' after 'if' expression/.test(mensaje) && /\bif\b.*\bfor\b/.test(limpio))
      return r('Un `if` sin `else` va al final', 'Para **filtrar** (quedarte solo con algunos), el `if` va **después** de la lista: `[x for x in lista if x > 10]`. Delante del `for` solo va cuando lleva `else`: `[x if x > 10 else 0 for x in lista]`.');
    if (/expected ':'/.test(mensaje)) return r('Faltan los dos puntos `:`', 'Las líneas de `if`, `elif`, `else`, `for`, `while`, `def`, `try` y `except` terminan con dos puntos `:`.');
    if (/unterminated triple-quoted string/.test(mensaje)) return r('Un comentario `"""` sin cerrar', 'Un comentario de varias líneas empieza con `"""` y **termina** con otras `"""`. Falta el cierre.');
    if (/unterminated (triple-quoted )?string/.test(mensaje)) return r('Un texto sin cerrar', 'Falta la comilla del final en un texto. Abre y cierra con la misma comilla: `\'hola\'` o `"hola"`.');
    if ((m = mensaje.match(/'(.)' was never closed/))) return r(`Un \`${m[1]}\` sin cerrar`, `Has abierto \`${m[1]}\` y no lo cierras. Cuenta los paréntesis y corchetes de la línea.`);
    if ((m = mensaje.match(/unmatched '(.)'/))) return r(`Sobra un \`${m[1]}\``, `Hay un \`${m[1]}\` que cierra algo que no se ha abierto.`);
    if ((m = mensaje.match(/closing parenthesis '(.)' does not match opening parenthesis '(.)'/))) return r('Paréntesis cruzados', `Abres con \`${m[2]}\` y cierras con \`${m[1]}\`: tienen que ser del mismo tipo.`);
    if (/^\s*[A-Za-z_]\w*(\s*-\s*[A-Za-z_]\w*)+\s*=(?!=)/.test(texto))
      return r('Un nombre de variable no puede llevar `-`', 'Python lee el `-` como una **resta**. Une las palabras con un guion bajo: `precio_total = 100`.');
    if (/cannot assign to (literal|function call|expression)/.test(mensaje))
      return r('El nombre de la variable va a la izquierda', 'Para guardar un valor se escribe **primero el nombre** y después el valor: `saludo = \'hola\'`. A la izquierda del `=` solo puede ir un nombre de variable.');
    if (/Maybe you meant '==' or ':=' instead of '='|cannot assign to/.test(mensaje)) return r('`=` en lugar de `==`', 'Para **comparar** se usa `==`. Un solo `=` sirve para **guardar** un valor en una variable.');
    if (/Perhaps you forgot a comma/.test(mensaje)) {
      if (/\(/.test(texto) && !/['"]/.test(texto))
        return r('¿Falta poner el texto entre comillas?', 'Un texto va **entre comillas**: `print(\'Hola Mundo\')`. Sin comillas, Python cree que son nombres de variables. Si son variables, sepáralas con comas: `print(nombre, edad)`.');
      return r('¿Falta una coma?', 'Cada cosa que pasas a `print()` (o a otra función) va separada por una coma: `print(\'Edad:\', edad)`.');
    }
    if (/Missing parentheses in call to 'print'/.test(mensaje)) return r('`print` necesita paréntesis', 'Se escribe `print(\'hola\')`, con paréntesis.');
    if (/invalid (decimal|imaginary) literal/.test(mensaje) && /\d(\.\d+)?i\b/.test(sinTextos(texto)))
      return r('Los complejos se escriben con `j`', 'En Python, la parte imaginaria de un número complejo lleva una `j`, no una `i`: `3+5j`.');
    if (/invalid decimal literal/.test(mensaje)) return r('Nombre o número mal escrito', 'Un nombre de variable no puede empezar por un número, y los decimales se escriben con punto: `3.5`.');
    if (/'return' outside function/.test(mensaje)) return r('`return` fuera de una función', '`return` solo puede ir dentro de un `def` (con sangría).');
    if (/expected 'except' or 'finally'/.test(mensaje)) return r('Falta el `except`', 'Un `try:` siempre va seguido de un `except …:` (con la misma sangría que el `try`).');
    if (/invalid character/.test(mensaje)) return r('Carácter raro', 'Hay un símbolo que Python no entiende (a veces unas comillas “curvas” copiadas de un documento). Usa las comillas normales del teclado.');
    if (/^\s*[A-Za-z_À-ÿ][\wÀ-ÿ]*(\s+[\wÀ-ÿ]+)+\s*=(?!=)/.test(texto))
      return r('Un nombre de variable no puede llevar espacios', 'Une las palabras con un guion bajo: `mi_nombre = \'Ana\'` en lugar de `mi nombre = …`.');
    if (/^\s*[A-Za-zÀ-ÿ¿¡][\wÀ-ÿ\s,.;:¿?¡!]*$/.test(texto) && /\S\s+\S/.test(texto))
      return r('¿Es un comentario o un texto?', 'Esta línea parece una frase, y Python la intenta leer como código. Si es una **explicación**, empieza la línea con `#`. Si quieres **mostrarla**, ponla entre comillas dentro de un `print(\'…\')`.');
    if ((m = sinTextos(texto).match(/[$?@]|!(?!=)/)))
      return r(`Un \`${m[0]}\` fuera de las comillas`, `Un símbolo como \`${m[0]}\` solo puede ir **dentro de un texto**, entre comillas.${/split\s*\(/.test(texto) ? ` Si es el separador de un \`split\`, se escribe así: \`a.split("${m[0]}")\`.` : ''}`);
    if (/\bprint\s*\(/.test(texto))
      return r('Error de sintaxis en el `print`', 'Revisa esta línea: los textos van **entre comillas** y cada cosa que muestras va separada por una **coma**: `print(\'Tengo\', edad, \'años\')`.');
    return r('Error de sintaxis', 'Python no entiende cómo está escrita esta línea. Revisa comillas, paréntesis, comas y los `:` del final.');
  }

  if (clase === 'UnboundLocalError' && (m = mensaje.match(/local variable '(\w+)'/)))
    return r(`\`${m[1]}\` todavía no tiene valor`, `Dentro de la función usas \`${m[1]}\` antes de darle un valor. Si es un contador o una suma, créalo **dentro** de la función y antes del bucle: \`${m[1]} = 0\`. Y si se crea en un \`if\`, comprueba que siempre se cumple alguna de las ramas.`);

  if (['TypeError', 'AttributeError'].includes(clase)) {
    // Una función sin return, o usada sin paréntesis (PY-8)
    const muda = funciones.find((f) => !f.devuelve);
    if (muda && /NoneType/.test(mensaje)) return r(`\`${muda.nombre}\` no devuelve nada`, sinReturn(muda.nombre));
    if (/['"]function['"]/.test(mensaje))
      return r('Faltan los paréntesis de la función', 'Has escrito el nombre de una función sin paréntesis: así la nombras, pero no la ejecutas. Para usar su resultado: `nombre_funcion(…)`, con sus datos dentro.');
  }

  if (clase === 'TypeError') {
    // Textos con huecos: %s, %d (PY-8)
    if (/%d format/.test(mensaje))
      return r('`%d` es para números', 'En ese hueco has puesto un texto. `%d` espera un número y `%s`, un texto. Con un f-string no tienes que indicar el tipo: `f"Tengo {edad} años"`.');
    if (/(not enough|not all) arguments (for|converted during)/.test(mensaje))
      return r('No cuadran los huecos y los datos', 'Tiene que haber un dato por cada `%s` o `%d`, en el mismo orden y entre paréntesis: `"Soy %s y tengo %d años" % (nombre, edad)`.');
    if ((m = mensaje.match(/can only concatenate str \(not "(\w+)"\) to str/))) {
      if (m[1] === 'type') return r('Texto + `type()`', 'Lo que da `type()` no es un texto, así que no se puede juntar con `+`. Sepáralo con una coma en el `print`: `print(\'El tipo es:\', type(a))`.');
      if (/method/.test(m[1])) return r('Faltan los paréntesis del método', 'Has escrito un método sin paréntesis (por ejemplo `texto.lower`), y así no se ejecuta. Añade `()`: `texto.lower()`.');
      if (NUMEROS.includes(m[1]))
        return r('Texto + número', `No se puede juntar un texto con ${tipo(m[1])} usando \`+\`. Para juntarlos como texto, convierte el número con \`str()\`: \`'Total: ' + str(total)\`, o sepáralos con una coma en el \`print\`. Si el texto es un número (como lo que da \`input()\`) y quieres **sumar**, conviértelo con \`int()\` o \`float()\`.`);
      return r(`Texto + ${tipo(m[1])}`, `Con \`+\` solo se juntan textos con textos, y aquí hay ${tipo(m[1])}. Sepáralos con una coma en el \`print\`.`);
    }
    if ((m = mensaje.match(/unsupported operand type\(s\) for (.+?): '(\w+)' and '(\w+)'/))) {
      // Dos filtros de texto sin paréntesis: 'x' | t['d'] junta un texto con una columna entera (PY-11)
      if (/^r?[&|]$/.test(m[1]) && [m[2], m[3]].some((t) => /Array$|^Series$/.test(t))) return r(...SIN_PARENTESIS);
      if ([m[2], m[3]].includes('str') && [m[2], m[3]].some((t) => NUMEROS.includes(t)))
        return r(`\`${m[1]}\` entre un número y un texto`, `Uno de los dos datos es un **texto**, aunque dentro haya un número (como \`"1994"\`, o lo que da \`input()\`). Conviértelo antes con \`int()\` o \`float()\`: \`2026 - int(anio)\`.${m[1] === '+' ? ' Si lo que quieres es juntar textos, convierte el número con `str()`.' : ''}`);
      // Dos listas, o una lista y un número, como si fueran arrays (PY-14)
      if ([m[2], m[3]].includes('list') && [m[2], m[3]].every((t) => t === 'list' || NUMEROS.includes(t)))
        return r('Una lista no hace cuentas con sus números', `\`${m[1]}\` no funciona con listas. Conviértela antes en un array de NumPy, que calcula con todos los números a la vez: \`np.array(lista)\`. Sin NumPy, hay que recorrerla con un \`for\`.`);
      return r(`No se puede hacer \`${m[1]}\` con esos tipos`, `Estás operando ${tipo(m[2])} con ${tipo(m[3])}. ${m[1] === '-' && m[2] === 'str' && m[3] === 'str' ? 'Si son números, conviértelos antes con `float()`. Si son **fechas**, con `datetime.strptime(texto, "%d/%m/%Y")`.' : 'Convierte antes el dato: `int()`, `float()` o `str()`.'}`);
    }
    if ((m = mensaje.match(/can't multiply sequence by non-int of type '(\w+)'/)))
      return r('Un texto multiplicado', `\`*\` con un texto lo **repite** (\`"ab" * 2\` da \`"abab"\`), así que solo acepta un número entero, y aquí hay ${tipo(m[1])}. ¿El número está guardado como texto (entre comillas, o venía de \`input()\`)? Conviértelo antes con \`int()\` o \`float()\`.`);
    if (/type\(\) takes 1 or 3 arguments/.test(mensaje))
      return r('`type()` recibe un solo dato', 'Se escribe con **un** dato dentro de los paréntesis: `print(type(edad))`. Para preguntar si es de un tipo concreto, usa `isinstance(edad, int)`.');
    if (/isinstance\(\) arg 2 must be a type/.test(mensaje))
      return r('El tipo va sin comillas', 'El segundo dato de `isinstance` es el tipo tal cual, **sin comillas**: `isinstance(edad, int)`, no `isinstance(edad, \'int\')`.');
    if (/isinstance expected 2 arguments/.test(mensaje))
      return r('`isinstance()` necesita dos datos', 'El dato y el tipo, separados por una coma: `isinstance(edad, int)`. Si solo quieres saber el tipo, usa `type(edad)`.');
    if (/'float' object is not callable/.test(mensaje) && /\.(real|imag)\s*\(/.test(texto))
      return r('`.real` y `.imag` van sin paréntesis', 'Son datos del número complejo, no métodos: se escriben `z.real` y `z.imag`, sin `()`.');
    if (/'NoneType' object|type 'NoneType'|and 'NoneType'|'NoneType' and/.test(mensaje))
      return r('Esa variable vale `None` (nada)', (/not supported between/.test(mensaje) ? 'Un `None` no se puede comparar con un número. Si es un **hueco de tus datos**, pregunta antes: `if x != None and x > 10:`. Y si no esperabas ningún hueco: ' : '') + porQueNone(codigo));
    if ((m = mensaje.match(/argument of type '(\w+)' is not (?:a container or )?iterable/)))
      return r('`in` busca dentro de varios datos', `A la derecha de \`in\` va algo con varios elementos (una lista, una tupla, un diccionario o un texto), y aquí hay ${tipo(m[1])}. Para comparar dos valores sueltos se usa \`==\`.`);
    if ((m = mensaje.match(/'in <string>' requires string as left operand, not (\w+)/)))
      return r('Dentro de un texto solo se buscan textos', `A la izquierda de \`in\` hay ${tipo(m[1])} y a la derecha, un texto. Pon el dato entre comillas o conviértelo con \`str()\`: \`str(5) in '125'\`.`);
    if ((m = mensaje.match(/print\(\) got an unexpected keyword argument '(\w+)'/)))
      return r('`=` en lugar de `==`', `Dentro del \`print\` has escrito \`${m[1]} = …\`. Para **comparar** se usa \`==\`: \`print(${m[1]} == …)\`. Si querías guardar un valor, hazlo antes, en su propia línea.`);
    if ((m = mensaje.match(/'(builtin_function_or_method|method)' object is not subscriptable/)))
      return r('Faltan los paréntesis del método', 'Has guardado el método sin ejecutarlo (por ejemplo `frase.split`, sin paréntesis), y no tiene posiciones. Escríbelo con paréntesis: `palabras = frase.split()`.');
    const pisada = (texto.match(/(\w+)\s*\(/g) ?? []).map((x) => x.replace(/\s*\($/, '')).find((n) => nombres.includes(n) && INTEGRADAS.includes(n));
    if (/object is not callable/.test(mensaje) && pisada)
      return r(`\`${pisada}\` ya no es una función`, `Más arriba has guardado un valor en \`${pisada}\` (con \`${pisada} = …\`), y ahora \`${pisada}\` es una variable, no la función. Borra esa línea (o usa otro nombre de variable) y llama a la función con paréntesis: \`${pisada}(…)\`.`);
    if (/object is not callable/.test(mensaje) && (m = texto.match(/\.(shape|columns|index|values|dtypes?)\s*\(/)))
      return r(`\`.${m[1]}\` va sin paréntesis`, `\`${m[1]}\` es un **dato** de la tabla, no una acción: se escribe \`df.${m[1]}\`. Los paréntesis son para lo que hace algo, como \`df.head()\`.`);
    if (/'str' object is not callable/.test(mensaje))
      return r('Para leer una posición se usan corchetes', 'Has puesto paréntesis detrás de un texto, como si fuera una función. Para leer una letra o un trozo se usan **corchetes**: `frase[0]`, `frase[0:4]`.');
    if (/'module' object is not callable/.test(mensaje))
      return r('Un módulo no se llama con paréntesis', 'Un módulo es una caja con funciones dentro: hay que decir **cuál** quieres, con un punto. Con `import datetime`, una fecha se crea así: `datetime.date(2026, 5, 29)`.');
    if ((m = mensaje.match(/'(\w+)' object is not callable/)))
      return r('Eso no es una función', `Estás usando ${tipo(m[1])} con paréntesis, como si fuera una función. ¿Has llamado a una variable igual que una función (por ejemplo \`sum = 5\`)?`);
    if ((m = mensaje.match(/(\w+)\(\) missing (\d+) required positional arguments?: (.+)/)))
      return r('Faltan datos al llamar a la función', `A \`${m[1]}()\` le falta${m[2] === '1' ? '' : 'n'} ${m[3].replace(/'/g, '`')}. Pásale todos los datos que pide su \`def\`.`);
    if ((m = mensaje.match(/(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/)))
      return r('Demasiados datos para la función', `\`${m[1]}()\` recibe ${m[2]} y le has pasado ${m[3]}. Revisa su \`def\`.`);
    if ((m = mensaje.match(/'(\w+)' object does not support item assignment/)))
      return r('No se puede modificar', m[1] === 'str' ? 'Un texto no se puede cambiar letra a letra: crea un texto nuevo.' : m[1] === 'tuple' ? 'Las tuplas no se pueden modificar (son inmutables). Si necesitas cambiarla, usa una lista.' : `${tipo(m[1])} no se puede modificar así.`);
    if ((m = mensaje.match(/object of type '(\w+)' has no len\(\)/)))
      return r('`len()` no funciona con eso', `\`len()\` cuenta elementos de textos, listas o diccionarios, pero le has pasado ${tipo(m[1])}.`);
    if (/not supported between instances of .*timedelta/.test(mensaje))
      return r('Falta el `.days`', 'Al restar dos fechas sale una **duración**, no un número, y no se puede comparar con uno. Quédate con los días: `(fin - inicio).days`.');
    // Una lista comparada con un número, como si fuera un array (PY-14)
    if ((m = mensaje.match(/'(.+?)' not supported between instances of '(\w+)' and '(\w+)'/)) && [m[2], m[3]].includes('list') && [m[2], m[3]].some((t) => NUMEROS.includes(t)))
      return r('Una lista no se compara de golpe', `\`${m[1]}\` compara dos números, y aquí hay una lista entera. Puedes recorrerla con un \`for\` y comparar cada elemento, o convertirla en un array de NumPy, que sí los compara todos a la vez: \`np.array(lista) ${m[1]} 10\`.`);
    if ((m = mensaje.match(/'(.+?)' not supported between instances of '(\w+)' and '(\w+)'/)))
      return r('No se pueden comparar', `No se puede usar \`${m[1]}\` entre ${tipo(m[2])} y ${tipo(m[3])}. ¿Hay que convertir un texto a número con \`int()\`?`);
    if (/string indices must be integers/.test(mensaje))
      return r('La posición tiene que ser un número entero', 'Para leer una letra de un texto se pone su posición con un número entero: `texto[0]`, `texto[0:4]`. Si la tienes en un texto o en un decimal, conviértela con `int()`.');
    if ((m = mensaje.match(/(list|tuple) indices must be integers/)))
      return r('La posición tiene que ser un número', 'Para leer de una lista se usa la posición: `lista[0]`. Si quieres buscar por nombre, necesitas un diccionario.');
    // range() con una lista, un texto o un decimal, y dos variables para un solo dato (PY-7)
    if (/\brange\s*\(/.test(texto) && (m = mensaje.match(/'(\w+)' object cannot be interpreted as an integer/)))
      return r('`range()` necesita números enteros', `Le has dado ${tipo(m[1])}. ${m[1] === 'float' ? 'Una división con `/` siempre da un decimal: usa `//` o convierte con `int()`.' : m[1] === 'str' ? 'Si dentro hay un número, conviértelo antes con `int()`.' : 'Para tener las **posiciones** de una lista: `range(len(lista))`. Si solo quieres sus elementos, no hace falta `range`: `for x in lista:`.'}`);
    if ((m = mensaje.match(/cannot unpack non-iterable (\w+) object/)) && /\bfor\b/.test(texto))
      return r('En cada vuelta hay un solo dato', `Entre \`for\` e \`in\` has puesto varias variables, pero en cada vuelta sale un solo dato (${tipo(m[1])}). ${VARIOS_POR_VUELTA}`);
    // Dos variables para una función que solo devuelve un dato (PY-8)
    if ((m = mensaje.match(/cannot unpack non-iterable (\w+) object/)))
      return r('Solo llega un dato', `A la izquierda del \`=\` hay varias variables, pero a la derecha solo hay ${tipo(m[1])}. Si viene de una función, tiene que devolver todo en **el mismo** \`return\`, separado por comas: \`return total, media\`. Con dos \`return\` seguidos, solo se ejecuta el primero.`);
    if ((m = mensaje.match(/'(\w+)' object is not iterable/)))
      return r('No se puede recorrer', `\`for\` necesita algo con varios elementos (lista, texto, \`range()\`…), pero le has dado ${tipo(m[1])}.`);
    if ((m = mensaje.match(/'(\w+)' object is not subscriptable/)))
      return r('No se puede usar `[ ]` aquí', `${tipo(m[1])[0].toUpperCase() + tipo(m[1]).slice(1)} no tiene posiciones: \`[ ]\` sirve para textos, listas y diccionarios.`);
    // Ordenar una Serie como si fuera una tabla (PY-12)
    if (/Series\.sort_values\(\) got an unexpected keyword argument 'by'/.test(mensaje))
      return r('Una Serie se ordena sin `by`', '`by` dice **por qué columna** ordenar, y eso solo hace falta en una tabla. Al agrupar y calcular una sola cosa, lo que sale es una **Serie**, que tiene una única columna de datos: `serie.sort_values(ascending=False)`.');
    // Dos condiciones unidas con & o | sin paréntesis (PY-11)
    if (/Cannot perform 'r?(and|or)_'|unsupported operation|operation '?r?(and|or)_/.test(mensaje) && /[&|]/.test(sinTextos(texto))) return r(...SIN_PARENTESIS);
    // isin con un solo texto (PY-15)
    if (/only list-like objects are allowed to be passed to isin/.test(mensaje))
      return r('`isin` necesita una lista', 'Pregunta si cada valor está **en una lista**, así que lleva corchetes aunque solo busques uno: `df[df["tipo"].isin(["Games", "Tech"])]`.');
    return r('Tipos que no encajan (TypeError)', 'Estás usando un dato de un tipo que esta operación no acepta. Comprueba los tipos con `type()`.');
  }

  if (clase === 'ValueError') {
    if ((m = mensaje.match(/invalid literal for int\(\) with base 10: (.+)/))) {
      const dentro = m[1].slice(1, -1).trim();
      if (!dentro) return r('No es un número entero', 'El texto está vacío (`\'\'`): no hay ningún número que convertir.');
      if (/^-?\d*[.,]\d+$/.test(dentro))
        return r('No es un número entero', `\`int()\` solo convierte textos que son un número **entero**, y ${m[1]} lleva decimales. Para eso está \`float()\`${dentro.includes(',') ? ', y los decimales se escriben con punto: `"8.5"`' : `: \`float(${m[1]})\``}.`);
      return r('No es un número entero', `\`int()\` solo convierte textos que son un número entero, como \`"23"\`, y ${m[1]} no lo es. ¿Es el dato que tocaba?`);
    }
    if (/could not convert string to float: ''/.test(mensaje))
      return r('No es un número', 'El texto está **vacío** (`""`). Si vienes de un `re.sub` o un `replace`, en esa fila no había ninguna cifra (un `"?"`, por ejemplo): ahí toca un hueco, `np.nan`.');
    if ((m = mensaje.match(/could not convert string to float: ('[^\d']*')/)))
      return r('No es un número', `En ${m[1]} no hay ninguna cifra. Si es una forma de decir "no lo sé", cámbialo antes por un hueco: \`df["x"].replace(${m[1].replace(/'/g, '"')}, np.nan)\`. Si sale de un patrón con el punto dentro, como \`[0-9.]+\`, ha cogido un punto suelto.`);
    if ((m = mensaje.match(/could not convert string to float: (.+)/)))
      return r('No es un número', `\`float()\` no puede convertir ${m[1]} en un número. ${/[^\d.,\s'"-]/.test(m[1]) ? 'Dentro hay algo que no es una cifra: quítalo antes, por ejemplo con `.replace("k", "")`. En una columna entera, `.str.replace("k", "")`.' : '¿Lleva coma en lugar de punto?'}`);
    if ((m = mensaje.match(/(not enough|too many) values to unpack \(expected (\d+), got (\d+)\)/)) && /split\s*\(/.test(texto)) {
      if (m[3] === '1')
        return r('El separador no está en el texto', `\`split\` no encuentra el separador, así que da **un solo trozo** (el texto entero) y no llega para las ${m[2]} variables de la izquierda. Comprueba que el separador está escrito igual que en el texto: \`"Yann@Lecun".split("@")\` da dos trozos.`);
      return r('No cuadran los trozos con las variables', `\`split\` da ${m[3]} trozos y a la izquierda del \`=\` hay ${m[2]} variables: tiene que haber una variable por trozo.`);
    }
    if (/values to unpack/.test(mensaje) && /\bfor\b.*,.*\bin\b/.test(sinTextos(texto))) {
      if (/\benumerate\s*\(\s*zip\s*\(/.test(texto))
        return r('Con `enumerate` y `zip` juntos hacen falta paréntesis', '`enumerate` da dos cosas en cada vuelta: la posición y lo que venga de `zip`, todo junto. Por eso lo de `zip` va **entre paréntesis**: `for i, (a, b) in enumerate(zip(lista_a, lista_b)):`.');
      if (/\b(enumerate|zip|items)\s*\(/.test(texto))
        return r('No cuadran las variables del `for`', 'Entre `for` e `in` va una variable por cada dato de la vuelta: `enumerate` y `.items()` dan **2**, y `zip` da **uno por cada lista** que le pasas.');
      return r('En cada vuelta hay un solo dato', `Entre \`for\` e \`in\` has puesto varias variables, y Python ha intentado repartir entre ellas un solo elemento. ${VARIOS_POR_VUELTA}`);
    }
    if (/too many values to unpack|not enough values to unpack/.test(mensaje))
      return r('No cuadra el número de variables', 'A la izquierda del `=` hay un número de variables distinto al de valores de la derecha.');
    // Crear y usar un DataFrame (PY-10)
    if (/All arrays must be of the same length/.test(mensaje))
      return r('Las columnas no tienen el mismo número de datos', 'En una tabla, todas las columnas tienen las **mismas filas**, y aquí hay alguna lista más corta que otra. Cuéntalas con `len()`. Si falta un dato, pon `None` **en su sitio**: si lo pones al final, los demás cambian de fila.');
    if ((m = mensaje.match(/(\d+) columns passed, passed data had (\d+) columns/)))
      return r('No cuadran los nombres y las columnas', `En \`columns\` hay ${m[1]} ${m[1] === '1' ? 'nombre' : 'nombres'}, pero cada fila trae ${m[2]} ${m[2] === '1' ? 'dato' : 'datos'}. Tiene que haber un nombre por cada dato de la fila, en el mismo orden.`);
    // Filtrar con dos condiciones y seleccionar por posición (PY-11)
    if (/truth value of a Series is ambiguous/.test(mensaje) && (m = sinTextos(texto).match(/\b(and|or)\b/)))
      return r(`En un filtro, \`${m[1]}\` se escribe \`${m[1] === 'and' ? '&' : '|'}\``, `\`${m[1]}\` sirve para una sola condición, y aquí hay una **por cada fila**. Para juntarlas se usa \`&\` (se cumplen las dos) o \`|\` (al menos una), con cada condición **entre paréntesis**: ${DOS_CONDICIONES}`);
    if (/truth value of a Series is ambiguous/.test(mensaje) && /[&|]/.test(sinTextos(texto))) return r(...SIN_PARENTESIS);
    if (/Location based indexing can only have/.test(mensaje))
      return r('`iloc` solo entiende posiciones', '`iloc` cuenta filas y columnas con **números**: `df.iloc[0, 1]`. Para usar el **nombre** de una columna, es `loc`: `df.loc[0, "ventas"]`.');
    if ((m = mensaje.match(/truth value of a (DataFrame|Series) is ambiguous/)))
      return r('Una tabla entera no es verdadera ni falsa', `Has usado ${m[1] === 'Series' ? 'una Serie' : 'un DataFrame'} como condición, y pandas compara **dato a dato**: no sale un solo \`True\` o \`False\`. Para saber si hay tabla, \`if df is not None:\`. Para saber si tiene filas, \`if df.shape[0] > 0:\`.`);
    // Una columna == una lista (PY-15)
    if (/Lengths must match to compare/.test(mensaje))
      return r('Una columna no se compara con una lista', '`==` compara con **un** valor. Para saber si cada fila es uno de varios, se usa `isin`: `df[df["tipo"].isin(["Games", "Tech"])]`.');
    return r('Valor no válido (ValueError)', mensaje);
  }

  if (clase === 'IndexError' && /Replacement index/.test(mensaje))
    return r('No cuadran los huecos y los datos', 'En un `format()` tiene que haber un dato por cada `{}`, en el mismo orden: `"Soy {} y tengo {} años".format(nombre, edad)`.');
  if (clase === 'IndexError' && /string index/.test(mensaje))
    return r('Esa posición no existe en el texto', 'El texto no tiene tantas letras. Se cuenta desde **0**: en `"Hola"` las posiciones van de la 0 a la 3, y la 4 ya no existe.');
  if (clase === 'IndexError' && /list assignment index/.test(mensaje))
    return r('Esa posición todavía no existe', 'Con `lista[5] = …` solo se **cambia** un elemento que ya está. Para **añadir** uno nuevo al final, usa `lista.append(…)`.');
  // La primera fila de una tabla vacía (PY-11)
  if (clase === 'IndexError' && /positional indexer is out-of-bounds|out of bounds for axis 0 with size 0/.test(mensaje))
    return r('Esa fila no existe', 'La tabla tiene menos filas de las que crees. Si viene de un **filtro**, puede que no haya dejado **ninguna**: míralo con `df.shape`. Suele ser el valor que buscas, escrito de otra forma (`"madrid"` y `"Madrid"` son distintos).');
  // Un filtro de NumPy con más o menos True/False que números (PY-14)
  if (clase === 'IndexError' && (m = mensaje.match(/boolean index did not match.*size of axis is (\d+) but size of corresponding boolean axis is (\d+)/)))
    return r('La condición y el array no tienen el mismo tamaño', `La condición tiene ${m[2]} respuestas (\`True\` o \`False\`) y lo que filtras, ${m[1]} datos: hace falta **una por dato**. Mira de qué array sale la condición. Si viene de un \`np.sum\` o un \`np.mean\`, revisa el \`axis\`.`);
  if (clase === 'IndexError') return r('Esa posición no existe', 'Intentas leer una posición que no está. Se empieza a contar en **0**, así que la última es `len(lista) - 1`.');
  // Seleccionar columnas y filas de una tabla (PY-11)
  if (clase === 'KeyError' && (m = mensaje.match(/^\((['"].+)\)$/)) && /\[\s*['"\w]/.test(texto))
    return r('Varias columnas van con doble corchete', `Pandas ha buscado **una sola** columna que se llame \`${mensaje}\`. Para elegir varias se le da una **lista**, y la lista lleva sus propios corchetes: \`df[[${m[1].replace(/'/g, '"')}]]\`.`);
  if (clase === 'KeyError' && (m = mensaje.match(/(\[[^[\]]*\]) not in index|None of \[Index\((\[[^[\]]*\])/)))
    return r('Alguna de esas columnas no existe', `En la tabla no hay ninguna columna ${(m[1] ?? m[2]).slice(1, -1).replace(/'/g, '`')}. Mira cómo se llaman de verdad con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`);
  if (clase === 'KeyError' && /^\d+$/.test(mensaje) && /\.loc\s*\[/.test(texto))
    return r(`No hay ninguna fila con la etiqueta ${mensaje}`, `\`loc\` busca por **etiqueta**, y al filtrar cada fila conserva la suya: la ${mensaje} se ha quedado fuera. Para la primera fila **que ves**, usa la posición: \`df.iloc[0]\`.`);
  if (clase === 'KeyError' && (m = mensaje.match(/Column not found: ([^'"]+)/))) mensaje = `'${m[1]}'`; // la columna que se calcula tras un groupby (PY-12)
  if (clase === 'KeyError') return r(`La clave ${mensaje} no existe`, `No hay ninguna clave (o columna) ${mensaje}. Revisa cómo está escrita: las mayúsculas y los espacios cuentan.`);
  // Leer archivos (PY-10)
  if (clase === 'FileNotFoundError')
    return r('Ese archivo no existe', `Python no encuentra ${mensaje.match(/'[^']*'/)?.[0] ?? 'el archivo'}. Revisa el nombre, letra a letra, y que lleve la extensión (\`.csv\`). En Colab, además, el archivo tiene que estar en la carpeta en la que trabajas.`);
  if (clase === 'UnicodeDecodeError')
    return r('El archivo está guardado con otra codificación', 'La codificación es la forma de guardar las letras, y pandas espera la más habitual, `utf-8`. Los archivos de programas antiguos o de Excel en español suelen usar otra, y fallan en la primera tilde o eñe. Prueba con `encoding="latin-1"` dentro del `read_csv`.');
  if (clase === 'ParserError')
    return r('Las líneas del archivo no cuadran', 'Unas líneas tienen más trozos que otras. Casi siempre es el **separador**: abre el archivo y mira qué hay entre dato y dato. Si es un punto y coma, `pd.read_csv("archivo.csv", sep=";")`.');
  if (clase === 'ZeroDivisionError') return r('División entre cero', 'No se puede dividir entre 0. Comprueba el divisor antes de dividir (por ejemplo, con un `if`).');
  if (clase === 'AttributeError' && (m = mensaje.match(/'(\w+)' object has no attribute '(\w+)'/))) {
    const sug = mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    if (m[1] === 'NoneType') return r('Esa variable vale `None` (nada)', porQueNone(codigo));
    if (['append', 'remove', 'extend', 'sort'].includes(m[2]) && m[1] !== 'list') {
      const como = m[1] === 'tuple' ? 'Las tuplas **no se pueden cambiar** (son inmutables): ni añadir ni quitar elementos. Si necesitas cambiarla, crea una **lista**, con corchetes: `[1, 2, 3]`.'
        : m[1] === 'dict' ? `En un diccionario no hay \`.${m[2]}()\`. Para añadir o cambiar un elemento se escribe \`diccionario['clave'] = valor\`, y para quitarlo, \`del diccionario['clave']\`.`
        : m[1] === 'str' ? 'Un texto no se puede cambiar. Para juntar textos se usa `+` (`saludo = saludo + "!"`); si quieres una lista de palabras, primero `split()`.'
        : `Este dato es ${tipo(m[1])}, no una lista.`;
      return r(`\`.${m[2]}()\` es de las listas`, como);
    }
    if (INTEGRADAS.includes(m[2]))
      return r(`\`${m[2]}\` es una función, no un método`, `Se escribe con el dato **dentro** de los paréntesis: \`${m[2]}(x)\`, no \`x.${m[2]}()\`.`);
    if (METODOS_TEXTO.includes(m[2]) && m[1] === 'Series') // PY-20
      return r(`En una columna es \`.str.${m[2]}\``, `\`${m[2]}\` es un método de **un** texto. Para usarlo en todos los de una columna, se pone \`.str\` delante: \`df["x"].str.${m[2]}(…)\`.`);
    if (METODOS_TEXTO.includes(m[2]) && m[1] !== 'str')
      return r(`\`.${m[2]}()\` solo funciona con textos`, `\`${m[2]}\` es un método de los **textos** (str), y este dato es ${tipo(m[1])}. Si de verdad quieres tratarlo como texto, conviértelo antes con \`str()\`.`);
    return r(`\`.${m[2]}\` no existe`, `${mayuscula(tipo(m[1]))} no tiene ningún método \`${m[2]}\`.${sug ? ` ¿Querías decir \`${sug}\`?` : ''}`);
  }
  // Una pieza de scikit-learn importada de donde no es (PY-26)
  if (clase === 'ImportError' && (m = mensaje.match(/cannot import name '(\w+)' from '(sklearn[\w.]*)'/)))
    return r(`\`${m[1]}\` no está en \`${m[2]}\``, IMPORTAR[m[1]] ? `La línea es \`${IMPORTAR[m[1]]}\`.` : 'Revisa cómo está escrito, con sus mayúsculas: `from sklearn.tree import DecisionTreeClassifier`, `from sklearn.model_selection import train_test_split`.');
  // Algo que no está en el módulo (PY-9): datetime.today() o from datetime import fecha
  if ((m = mensaje.match(/module '(\w+)' has no attribute '(\w+)'/) ?? mensaje.match(/cannot import name '(?<que>\w+)' from '(?<de>\w+)'/))) {
    const [de, que] = m.groups ? [m.groups.de, m.groups.que] : [m[1], m[2]];
    const sug = mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(`\`${que}\` no está en el módulo \`${de}\``, de === 'datetime' && que === 'today'
      ? '`today` es de `date`, que está dentro del módulo. Con `import datetime` se escribe el camino entero: `datetime.date.today()`.'
      : `El módulo \`${de}\` existe, pero dentro no hay nada que se llame \`${que}\`.${sug ? ` ¿Querías decir \`${sug}\`?` : ''} Revisa cómo está escrito: las mayúsculas cuentan.`);
  }
  if (clase === 'ModuleNotFoundError' && /profiling/.test(mensaje))
    return r('Esa librería solo funciona en Colab', '`ydata-profiling` necesita piezas que el navegador no tiene, así que en la app no se puede usar. En Colab, instálala antes con `!pip install ydata-profiling`.');
  if (clase === 'ModuleNotFoundError' && /imblearn/.test(mensaje)) // PY-23
    return r('`imblearn` solo funciona en Colab', 'El navegador no la tiene. Aquí se hace lo mismo con pandas: `normales.sample(n=len(raros), random_state=0)` para quitar, `raros.sample(n=len(normales), replace=True, random_state=0)` para copiar, y `pd.concat([…])` para juntar. SMOTE, en Colab.');
  if (clase === 'ModuleNotFoundError') return r('Librería no disponible', `${mensaje.replace('No module named', 'No existe la librería')}. ¿Está bien escrito el nombre?`);
  if (clase === 'RuntimeError' && /input\(\)/.test(mensaje)) return r('`input()` no funciona aquí', 'En la app no se pueden pedir datos por teclado: pon el dato directamente en una variable, por ejemplo `edad = 25`.');
  if (clase === 'AssertionError') return r('Un `assert` ha fallado', `La condición del \`assert\` no se cumple${mensaje ? `, y este es su mensaje: "${mensaje}"` : ''}. Mira qué dato la incumple. Si el programa tiene que seguir, recoge el error con \`except AssertionError as e:\`.`);
  if (clase === 'RecursionError') return r('La función se llama a sí misma sin parar', 'Revisa que la función tenga un caso en el que deja de llamarse.');
  return r(`Error de Python: ${clase}`, mensaje || 'Ha ocurrido un error al ejecutar el código.');
}

// ---------- Comparar con lo esperado ----------
const lineas = (t) => t.replace(/\s+$/, '').split('\n').map((l) => l.replace(/\s+$/, ''));

// Marca qué líneas sobran y cuáles faltan (subsecuencia común más larga, como un "diff").
export function diferencias(a, b) {
  const n = a.length, m = b.length;
  const t = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const ma = new Array(n).fill('sobra'), mb = new Array(m).fill('falta');
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[i] === b[j]) { ma[i] = ''; mb[j] = ''; i++; j++; }
    else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  }
  return { usuario: ma, esperado: mb };
}

// ¿Un print que tocaba al final se ha quedado dentro del bucle? (PY-6). La última línea es la buena, pero antes salen
// otras que empiezan igual ("Total: 5", "Total: 9", "Total: 12") más veces de las que tocan.
function repetido(a, b) {
  const etiqueta = (l) => l.match(/^[^\d:]*:/)?.[0];
  const ultima = etiqueta(b.at(-1));
  const veces = (x) => x.filter((l) => etiqueta(l) === ultima).length;
  return !!ultima && a.length > b.length && etiqueta(a.at(-1)) === ultima && veces(a) > veces(b);
}

// e: el ejercicio. pruebas: [[expresión, mensaje si falla], …]. Por defecto también se compara lo que se imprime.
export function comparar(usuario, esperado, e) {
  if (usuario.error) return { ok: false, error: usuario.error };
  const lista = e.pruebas ?? [];
  // Con gráficos (PY-15): primero tus variables, después el gráfico entero y, al final, los detalles que se miran con _g(…).
  const deGrafico = (i) => /\b_g\(/.test(lista[i][0]);
  const orden = lista.map((_, i) => i).sort((a, b) => deGrafico(a) - deGrafico(b));
  let mirado = !e.grafico;
  for (const i of [...orden, -1]) {
    if (!mirado && (i < 0 || deGrafico(i))) {
      mirado = true;
      const c = compararGraficos(usuario, esperado, e.grafico);
      if (c) return { ...c, conGrafico: true };
    }
    if (i < 0) break;
    const res = usuario.pruebas[i];
    if (res?.ok) continue;
    // Una variable que existe con los datos del enunciado, pero no al repetir el código con otros (_con): falta una rama del if.
    const sinCrear = /_con\(/.test(lista[i][0]) && ['KeyError', 'NameError'].includes(res?.error?.tipo) && res.error.mensaje.match(/'(\w+)'/)?.[1];
    if (sinCrear && usuario.nombres?.includes(sinCrear))
      return { ok: false, mensaje: lista[i][1], detalle: `Con esos otros datos, tu código no llega a crear \`${sinCrear}\`: solo se guarda dentro de un \`if\` o de un bucle que no se ejecuta. ¿Falta un \`else\`, o darle un valor antes?` };
    const falta = res?.error?.tipo === 'NameError' && res.error.mensaje.match(/'(\w+)'/)?.[1];
    // La comprobación llama a una función tuya que no devuelve nada (PY-8).
    const muda = !falta && usuario.funciones?.find((f) => !f.devuelve && lista[i][0].includes(`${f.nombre}(`));
    if (muda) return { ok: false, mensaje: `\`${muda.nombre}\` no devuelve nada`, detalle: sinReturn(muda.nombre) };
    return {
      ok: false,
      conGrafico: !!e.grafico && deGrafico(i),
      mensaje: falta ? `No encuentro \`${falta}\`` : lista[i][1],
      detalle: falta ? `El enunciado pide que se llame \`${falta}\`. Comprueba el nombre (las mayúsculas cuentan).`
        : res?.error ? `Al comprobarlo ha saltado un error: ${traducirError(res.error, [], usuario.funciones).titulo}.` : '',
    };
  }
  if (e.compararSalida === false) return { ok: true };
  const a = lineas(usuario.salida), b = lineas(esperado.salida);
  if (a.join('\n') === b.join('\n')) return { ok: true };
  // Los espacios de más no cuentan: print('Total: ', x) deja dos espacios y está bien.
  const sinEspacios = (x) => x.map((l) => l.replace(/\s+/g, ' ').trim()).join('\n');
  if (sinEspacios(a) === sinEspacios(b)) return { ok: true };
  const pisada = (usuario.nombres ?? []).find((n) => INTEGRADAS.includes(n));
  const conPalabra = (x, n) => new RegExp(`(^|[^\\wÀ-ÿ])${n}([^\\wÀ-ÿ]|$)`).test(x.join('\n'));
  let entreComillas, metodo;
  const norm = (x) => x.join('\n').toLowerCase().replace(/\s+/g, ' ').trim();
  let detalle = 'Compara tu salida con la esperada: en rojo lo que sobra y en naranja lo que falta.';
  let mensaje = 'Tu código no muestra lo que se pedía';
  if (!usuario.salida.trim()) {
    mensaje = 'Tu código no muestra nada';
    detalle = usuario.valor !== null
      ? 'Se pide mostrarlo con `print()`. En la app, como en Colab, solo se ve sin `print` el valor de la última línea, pero el ejercicio pide imprimirlo.'
      : pisada ? `Has guardado un valor en \`${pisada}\` (\`${pisada} = …\`), y así \`${pisada}\` deja de ser la función. Para mostrar algo, se escribe \`print(…)\`, con paréntesis.`
      : usuario.funciones?.length ? `Crear una función no la ejecuta: solo la deja preparada. Llámala con sus datos, \`${usuario.funciones[0].nombre}(…)\`, y muestra lo que devuelve con \`print()\`.`
      : '¿Te falta un `print()`?';
  } else if ((metodo = usuario.salida.match(/<function (\S+)/)?.[1])) {
    mensaje = 'Faltan los paréntesis de la función';
    detalle = `Sale \`<function ${metodo} …>\` porque has escrito \`${metodo}\` sin paréntesis: así solo la nombras, no la ejecutas. Escribe \`${metodo}(…)\`, con sus datos dentro. ` + detalle;
  } else if ((metodo = a.join('\n').match(/\{([A-Za-zÀ-ÿ_][^{}:'"]*)\}/)?.[1]) && !b.join('\n').includes(`{${metodo}}`)) {
    mensaje = 'Falta la `f` delante del texto';
    detalle = `Sale \`{${metodo}}\` tal cual, con las llaves. Para que Python ponga ahí el **valor**, el texto tiene que empezar por \`f\`, justo antes de las comillas: \`f"… {${metodo}} …"\`. ` + detalle;
  } else if (/<pandas\.\S*GroupBy object/.test(usuario.salida)) {
    mensaje = 'Falta decir qué calcular en cada grupo';
    detalle = 'Sale `<pandas… GroupBy object …>` porque `groupby` solo **reparte** las filas en grupos y se queda esperando. Dile qué columna y qué cuenta: `df.groupby("zona")["ventas"].sum()`. También vale `count()`, `mean()`, `max()`… ' + detalle;
  } else if (/Rolling \[window=/.test(usuario.salida)) { // PY-24
    mensaje = 'Falta decir qué calcular en cada ventana';
    detalle = 'Sale `Rolling [window=…]` porque `rolling` solo **prepara** las ventanas y se queda esperando. Dile qué cuenta: `df["x"].rolling(7).mean()`. También vale `median()`, `quantile(0.25)`… ' + detalle;
  } else if ((metodo = usuario.salida.match(/<(?:built-in|bound) method (?:\w+\.)*(\w+)/)?.[1])) {
    mensaje = 'Faltan los paréntesis del método';
    detalle = `Sale \`<… method … ${metodo} …>\` porque has escrito \`.${metodo}\` sin paréntesis: así solo nombras el método, no lo ejecutas. Escribe \`.${metodo}()\`. ` + detalle;
  } else if (a.some((l) => /(^|[\s:])None$/.test(l)) && !b.some((l) => /None/.test(l))) {
    mensaje = 'Sale `None` (nada)';
    const muda = usuario.funciones?.find((f) => !f.devuelve);
    detalle = (muda ? sinReturn(muda.nombre) : porQueNone(usuario.codigo)) + ' ' + detalle;
  } else if (norm(a) === norm(b)) {
    mensaje = '¡Casi! Solo cambia alguna mayúscula';
  } else if ([...a].sort().join('\n') === [...b].sort().join('\n')) {
    mensaje = 'Salen las líneas correctas, pero en otro orden';
  } else if ((entreComillas = (usuario.nombres ?? []).find((n) => n.length > 1 && conPalabra(a, n) && !conPalabra(b, n)))) {
    mensaje = `Sale la palabra \`${entreComillas}\` en lugar de su valor`;
    detalle = `¿Has puesto la variable entre comillas? \`print('${entreComillas}')\` muestra la palabra tal cual; \`print(${entreComillas})\`, sin comillas, muestra lo que tiene guardado. ` + detalle;
  } else if (repetido(a, b)) {
    mensaje = 'El último `print` sale más de una vez';
    detalle = 'Lo que se muestra **al final** está dentro del bucle, así que sale en cada vuelta. Quítale la sangría a ese `print`, para que quede debajo del bucle y se ejecute una sola vez. ' + detalle;
  } else if (a.length !== b.length) {
    detalle = `Tu código muestra ${a.length} ${a.length === 1 ? 'línea' : 'líneas'} y deberían ser ${b.length}. ` + detalle;
  } else if (a.some((l, i) => /\d\.0\b/.test(l) && l.replace(/\.0\b/g, '') === b[i])) {
    mensaje = 'Sale un decimal (`.0`) que no debería';
    detalle = 'La división `/` siempre da un decimal. Si quieres un entero, usa `//` o convierte con `int()`.';
  }
  return { ok: false, mensaje, detalle, marcas: diferencias(a, b), a, b };
}
