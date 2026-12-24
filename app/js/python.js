// Motor de Python: ejecuta el código en un hilo aparte (python-worker.js, con Pyodide),
// traduce los errores al español y compara tu salida con la esperada.

import { distancia } from './sql.js';
import { tr, idioma } from './idioma.js';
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
    for (const p of pendientes.values()) p.resolver({ fallo: ev.message || tr('No se ha podido cargar Python', "Couldn't load Python") });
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
    hilo.postMessage({ id, idioma: idioma(), ...mensaje });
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
  if (motivo === 'descarga') return { deTiempo: true, titulo: tr('La descarga ha tardado demasiado', 'The download took too long'),
    texto: tr('Python necesita descargar unas librerías y no han llegado a tiempo. **Tu código no tiene nada que ver.** Mira si tienes buena conexión a internet y vuelve a intentarlo.', "Python needs to download some libraries and they didn't arrive in time. **Your code has nothing to do with it.** Check that you have a good internet connection and try again.") };
  const bucle = /^\s*while\b/m.test(codigo)
    ? tr(' Si vuelve a pasar, mira tu `while`: puede que no acabe nunca. Comprueba que la condición llega a ser falsa (por ejemplo, que el contador se actualiza dentro del bucle, y que ningún `continue` se lo salta).', ' If it happens again, look at your `while`: it may never end. Check that the condition does become false (for example, that the counter is updated inside the loop, and that no `continue` skips it).')
    : '';
  return { deTiempo: true, titulo: tr('Ha tardado demasiado', 'It took too long'),
    texto: tr(`Llevaba más de ${limite / 1000} segundos y la app lo ha parado. **No quiere decir que tu código esté mal**: a veces el móvil o el ordenador va lento. Vuelve a intentarlo.${bucle}`, `It had been running for more than ${limite / 1000} seconds, so the app stopped it. **It doesn't mean your code is wrong**: sometimes the phone or the computer is slow. Try again.${bucle}`) };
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
const TIPOS_EN = {
  int: 'a whole number (int)', float: 'a decimal number (float)', str: 'text (str)', list: 'a list',
  dict: 'a dictionary (dict)', tuple: 'a tuple', bool: 'a boolean (bool)', NoneType: 'None', set: 'a set',
  complex: 'a complex number', type: 'a type (what `type()` gives)',
  builtin_function_or_method: 'a method without brackets', method: 'a method without brackets',
};
const tipo = (t) => tr(TIPOS[t] ?? `un ${t}`, TIPOS_EN[t] ?? `a ${t}`);
const mayuscula = (s) => s[0].toUpperCase() + s.slice(1);
const NUMEROS = ['int', 'float', 'complex', 'bool'];
// Funciones de Python que a veces se "pisan" sin querer al usarlas como nombre de variable (print = edad).
// None que sale de guardar el resultado de un método que cambia la lista (PY-3).
const NONE_DE_METODO = () => tr('Seguramente viene de guardar el resultado de un método que **cambia la lista**, como `lista = lista.sort()` o `lista = lista.append(x)`. Esos métodos cambian la lista y **no devuelven nada** (`None`). Escribe solo `lista.sort()`, sin `lista =`, o usa `sorted(lista)`, que sí devuelve la lista ordenada.', 'It probably comes from saving the result of a method that **changes the list**, such as `lista = lista.sort()` or `lista = lista.append(x)`. Those methods change the list and **return nothing** (`None`). Write just `lista.sort()`, without `lista =`, or use `sorted(lista)`, which does return the sorted list.');
// …o de guardar lo que da un método de pandas con inplace=True (PY-12).
const NONE_DE_INPLACE = () => tr('Con `inplace=True`, pandas cambia **la propia tabla** y no devuelve nada (`None`). Si además pones `df =` delante, guardas ese nada y te quedas sin tabla. Elige una de las dos formas: `df = df.dropna()` o `df.dropna(inplace=True)`, nunca las dos juntas.', 'With `inplace=True`, pandas changes **the table itself** and returns nothing (`None`). If you also put `df =` in front, you save that nothing and lose your table. Choose one of the two ways: `df = df.dropna()` or `df.dropna(inplace=True)`, never both together.');
const porQueNone = (codigo = '') => (/^[^=#\n]*[^=!<>\s#]\s*=(?!=).*\binplace\s*=\s*True/m.test(codigo) ? NONE_DE_INPLACE() : NONE_DE_METODO());
// None que sale de llamar a una función propia sin `return` (PY-8).
const sinReturn = (f) => tr(`Tu función \`${f}\` no tiene ningún \`return\`, así que al llamarla da \`None\` (nada). \`print\` solo **enseña** el resultado; para poder guardarlo y usarlo después, termina la función con \`return\` y lo que quieras devolver.`, `Your function \`${f}\` has no \`return\`, so calling it gives \`None\` (nothing). \`print\` only **shows** the result; to be able to save it and use it later, end the function with \`return\` and whatever you want to give back.`);
// Dos variables en el `for` sin enumerate, zip ni items (PY-7).
const VARIOS_POR_VUELTA = () => tr('¿Falta algo alrededor de la lista? `enumerate(lista)` da la posición y el elemento; `zip(lista_a, lista_b)`, un elemento de cada lista; y `diccionario.items()`, la clave y el valor.', 'Is something missing around the list? `enumerate(lista)` gives the position and the item; `zip(lista_a, lista_b)`, one item from each list; and `diccionario.items()`, the key and the value.');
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
const SIN_PARENTESIS = () => [tr('Cada condición va entre paréntesis', 'Each condition goes in brackets'), tr(`Python calcula \`&\` y \`|\` **antes** que \`==\` o \`>\`, así que sin paréntesis mezcla las dos condiciones. Encierra cada una: ${DOS_CONDICIONES}`, `Python works out \`&\` and \`|\` **before** \`==\` or \`>\`, so without brackets it mixes the two conditions. Put brackets around each one: ${DOS_CONDICIONES}`)];
// La línea sin los textos entre comillas ni el comentario: para buscar símbolos sueltos.
const sinTextos = (t) => t.replace(/(["'])(?:\\.|(?!\1).)*\1/g, '""').replace(/#.*/, '');

// texto: la línea donde salta el error (sirve para dar pistas más concretas en los errores de sintaxis).
// funciones: las que crea el código, con lo que devuelven y sus variables de dentro (PY-8).
export function traducirError({ tipo: clase, mensaje = '', linea, columna, texto = '', codigo = '' }, nombres = [], funciones = []) {
  const donde = linea ? tr(` (línea ${linea})`, ` (line ${linea})`) : '';
  const original = `${clase}: ${mensaje}`;
  const r = (titulo, texto) => ({ titulo: titulo + donde, texto, original, linea, fuente: 'Python' });
  let m;

  // Combinar tablas (PY-13): concat sin la lista, y una clave que no está en las dos o que es de otro tipo.
  if (clase === 'TypeError' && (/^concat\(\) takes/.test(mensaje) || /first argument must be an iterable of pandas objects/.test(mensaje)))
    return r(tr('Las tablas de `concat` van en una lista', 'The tables in `concat` go in a list'), tr('`pd.concat` recibe **un solo dato**: una lista con todas las tablas que quieres juntar. Faltan los corchetes: `pd.concat([enero, febrero], ignore_index=True)`.', '`pd.concat` takes **a single value**: a list with all the tables you want to put together. The square brackets are missing: `pd.concat([enero, febrero], ignore_index=True)`.'));
  if (clase === 'MergeError' || (clase === 'KeyError' && /^'[^']*'$/.test(mensaje) && /\bmerge\s*\(/.test(texto)))
    return r(tr('Falta una columna común para unir', "There's no shared column to join on"), tr(`${clase === 'KeyError' ? `La columna ${mensaje} no está en alguna de las dos tablas.` : 'Pandas no sabe con qué columna emparejar las filas.'} Con \`on="cliente"\`, la columna tiene que llamarse **igual en las dos**. Si se llama distinto en cada una, dilo con las dos partes: \`left_on="cliente", right_on="id_cliente"\` (primero la tabla de la izquierda). Mira los nombres con \`list(df.columns)\`.`, `${clase === 'KeyError' ? `The column ${mensaje} isn't in one of the two tables.` : "Pandas doesn't know which column to match the rows with."} With \`on="cliente"\`, the column has to have **the same name in both**. If it has a different name in each, give both: \`left_on="cliente", right_on="id_cliente"\` (the left table first). See the names with \`list(df.columns)\`.`));
  if (clase === 'InvalidIndexError' && /uniquely valued Index/.test(mensaje))
    return r(tr('Hay filas con el mismo número', 'Some rows have the same number'), tr('Para poner tablas una al lado de la otra (`axis=1`), pandas empareja los números de fila, y en una de ellas están **repetidos** (0, 1, 2, 0, 1, 2). Suele pasar después de apilar: añade `ignore_index=True` a ese `concat`.', 'To put tables side by side (`axis=1`), pandas matches the row numbers, and in one of them they are **repeated** (0, 1, 2, 0, 1, 2). It usually happens after stacking: add `ignore_index=True` to that `concat`.'));
  if (clase === 'ValueError' && (m = mensaje.match(/trying to merge on (\w+) and (\w+) columns/)))
    return r(tr('Las dos claves son de tipos distintos', 'The two keys are of different types'), tr(`En una tabla la clave es \`${m[1]}\` y en la otra, \`${m[2]}\`: para pandas, el número \`7\` y el texto \`"7"\` no son iguales. Pásalas al mismo tipo antes de unir: \`df["cliente"] = df["cliente"].astype(str)\`.`, `In one table the key is \`${m[1]}\` and in the other, \`${m[2]}\`: for pandas, the number \`7\` and the text \`"7"\` aren't equal. Convert them to the same type before joining: \`df["cliente"] = df["cliente"].astype(str)\`.`));

  // Arrays de NumPy (PY-14): crearlos, operar con dos de distinto tamaño, redondear y filtrar con dos condiciones.
  if (clase === 'TypeError' && (/^array\(\) takes/.test(mensaje) || /^Cannot interpret '.*' as a data type/.test(mensaje)))
    return /\b(zeros|ones|empty)\s*\(/.test(texto)
      ? r(tr('Las filas y las columnas van en su propio paréntesis', 'Rows and columns go in their own brackets'), tr('El tamaño es **un solo dato** con dos números, así que lleva sus paréntesis: `np.zeros((3, 6))`, con dos al abrir y dos al cerrar. Primero las filas y después las columnas.', 'The size is **a single value** with two numbers, so it has its own brackets: `np.zeros((3, 6))`, two to open and two to close. Rows first, then columns.'))
      : r(tr('Los números del array van en una lista', 'The numbers in the array go in a list'), tr('`np.array` recibe **un solo dato**: la lista con todos los números. Faltan los corchetes: `np.array([10, 20, 30])`. Y si es una tabla, una lista de filas: `np.array([[1, 2], [3, 4]])`.', "`np.array` takes **a single value**: the list with all the numbers. The square brackets are missing: `np.array([10, 20, 30])`. And if it's a table, a list of rows: `np.array([[1, 2], [3, 4]])`."));
  if (clase === 'TypeError' && /numpy\.ndarray doesn't define __round__/.test(mensaje))
    return r(tr('Un array se redondea con `np.round`', 'You round an array with `np.round`'), tr('`round()` es para **un** número suelto. Para redondear todos los de un array a la vez, `np.round(precios, 2)`.', '`round()` is for **one** loose number. To round all the numbers in an array at once, `np.round(precios, 2)`.'));
  if (clase === 'ValueError' && (m = mensaje.match(/broadcast together with shapes (\([\d,]*\)) (\([\d,]*\))/))) {
    const [a, b] = [m[1], m[2]].map((x) => x.replace(/,(?=\d)/g, ', '));
    return r(tr('Los dos arrays no tienen el mismo tamaño', "The two arrays aren't the same size"), tr(`Uno es \`${a}\` y el otro, \`${b}\`. NumPy opera el primero con el primero, el segundo con el segundo…, y aquí hay números que se quedan **sin pareja**. Mira el tamaño de cada uno con \`.shape\`. Si alguno sale de un \`np.sum\` o un \`np.mean\`, revisa el \`axis\`.`, `One is \`${a}\` and the other is \`${b}\`. NumPy works the first with the first, the second with the second…, and here some numbers are left **without a partner**. Check the size of each one with \`.shape\`. If one comes from \`np.sum\` or \`np.mean\`, check the \`axis\`.`));
  }
  if (clase === 'ValueError' && /truth value of an array/.test(mensaje)) {
    const limpia = sinTextos(texto), ejemplo = '`ventas[(ventas >= 20) & (ventas <= 100)]`.';
    if ((m = limpia.match(/\b(and|or)\b/)))
      return r(tr(`Con arrays, \`${m[1]}\` se escribe \`${m[1] === 'and' ? '&' : '|'}\``, `With arrays, \`${m[1]}\` is written \`${m[1] === 'and' ? '&' : '|'}\``), tr(`\`${m[1]}\` sirve para una sola condición, y un array da **una por cada número**. Para juntarlas se usa \`&\` (se cumplen las dos) o \`|\` (al menos una), con cada condición **entre paréntesis**: ${ejemplo}`, `\`${m[1]}\` works for a single condition, and an array gives **one per number**. To join them use \`&\` (both are met) or \`|\` (at least one), with each condition **in brackets**: ${ejemplo}`));
    if (/[&|]/.test(limpia)) return r(SIN_PARENTESIS()[0], tr(`Python calcula \`&\` y \`|\` **antes** que \`>=\` o \`<\`, así que sin paréntesis mezcla las dos condiciones. Encierra cada una: ${ejemplo}`, `Python works out \`&\` and \`|\` **before** \`>=\` or \`<\`, so without brackets it mixes the two conditions. Put brackets around each one: ${ejemplo}`));
    return r(tr('Un array entero no es verdadero ni falso', 'A whole array is neither true nor false'), tr('Al comparar un array no sale un solo `True` o `False`, sino **uno por cada número**, y el `if` no sabe con cuál quedarse. Resúmelo antes: `if np.sum(ventas > 100) > 0:` pregunta si hay alguno.', "Comparing an array doesn't give a single `True` or `False`, but **one per number**, and the `if` doesn't know which to use. Sum it up first: `if np.sum(ventas > 100) > 0:` asks whether there is any."));
  }

  // Gráficos (PY-15): importar bien, el nombre de cada función, listas de distinto tamaño y columnas para Seaborn.
  if (clase === 'AttributeError' && (m = mensaje.match(/module '(matplotlib(?:\.pyplot)?|seaborn)' has no attribute '(\w+)'/))) {
    const [, de, que] = m;
    if (de === 'matplotlib')
      return r(tr('Falta `.pyplot` al importar', '`.pyplot` is missing from the import'), tr('Los gráficos están en una parte de Matplotlib que se llama `pyplot`. La línea completa es `import matplotlib.pyplot as plt`.', 'The charts are in a part of Matplotlib called `pyplot`. The full line is `import matplotlib.pyplot as plt`.'));
    const alias = de === 'seaborn' ? 'sns' : 'plt';
    if (alias === 'sns' && ['title', 'xlabel', 'ylabel', 'show', 'figure', 'legend', 'xticks', 'pie'].includes(que))
      return r(tr(`\`${que}\` es de Matplotlib`, `\`${que}\` belongs to Matplotlib`), tr(`Seaborn solo dibuja los datos. Lo demás se sigue haciendo con \`plt\`: \`plt.${que}(…)\`.`, `Seaborn only draws the data. Everything else is still done with \`plt\`: \`plt.${que}(…)\`.`));
    if (alias === 'plt' && ['heatmap', 'countplot', 'regplot'].includes(que)) // PY-17
      return r(tr(`\`${que}\` es de Seaborn`, `\`${que}\` belongs to Seaborn`), tr(`Matplotlib no lo tiene. Impórtalo con \`import seaborn as sns\` y escribe \`sns.${que}(…)\`.`, `Matplotlib doesn't have it. Import it with \`import seaborn as sns\` and write \`sns.${que}(…)\`.`));
    const bueno = (alias === 'sns' ? EN_SNS : EN_PLT)[que] ?? mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(tr(`\`${alias}.${que}\` no existe`, `\`${alias}.${que}\` doesn't exist`), (bueno ? tr(`La función se llama \`${alias}.${bueno}(…)\`. `, `The function is called \`${alias}.${bueno}(…)\`. `) : tr('Revisa cómo está escrita. ', "Check how it's written. "))
      + (/^set_/.test(que) ? tr('Los nombres con `set_` son para un hueco concreto de la figura: `ax.set_title(…)`.', 'Names with `set_` are for one particular slot in the figure: `ax.set_title(…)`.') : tr('Cada librería tiene sus nombres: en Matplotlib es `plt.bar`, y en Seaborn, `sns.barplot`.', "Each library has its own names: in Matplotlib it's `plt.bar`, and in Seaborn, `sns.barplot`.")));
  }
  if (clase === 'AttributeError' && (m = mensaje.match(/'Axes' object has no attribute '(title|xlabel|ylabel|xlim|ylim|show)'/)))
    return r(tr(`Con \`ax\` se escribe \`set_${m[1]}\``, `With \`ax\` you write \`set_${m[1]}\``), m[1] === 'show' ? tr('`show` es de `plt`: `plt.show()`, una sola vez, al final.', '`show` belongs to `plt`: `plt.show()`, only once, at the end.') : tr(`Es lo mismo que \`plt.${m[1]}\`, con otro nombre: \`ax.set_${m[1]}(…)\`.`, `It's the same as \`plt.${m[1]}\`, with another name: \`ax.set_${m[1]}(…)\`.`));
  if (clase === 'TypeError' && /'Text' object is not callable/.test(mensaje))
    return r(tr('Con `ax` se escribe `set_title`', 'With `ax` you write `set_title`'), tr('Es lo mismo que `plt.title`, con otro nombre: `ax.set_title("Ventas")`.', 'It\'s the same as `plt.title`, with another name: `ax.set_title("Ventas")`.'));
  if (clase === 'AttributeError' && /'numpy\.ndarray' object has no attribute '(plot|bar|barh|hist|scatter|boxplot|pie|set_\w+)'/.test(mensaje))
    return r(tr('Falta decir en qué hueco', "You haven't said which slot"), tr('`plt.subplots(1, 2)` da **varios** huecos, todos dentro de `axes`. Elige uno con su posición: `axes[0].bar(…)`. Si hay filas y columnas, `axes[0, 1].bar(…)`.', '`plt.subplots(1, 2)` gives **several** slots, all inside `axes`. Choose one by its position: `axes[0].bar(…)`. If there are rows and columns, `axes[0, 1].bar(…)`.'));
  if (clase === 'ValueError' && (/x and y must (have same first dimension|be the same size)/.test(mensaje) || (/shape mismatch: objects cannot be broadcast/.test(mensaje) && /\b(bar|barh)\s*\(/.test(texto)) || /All arrays must be of the same length/.test(mensaje) && /\bsns\./.test(texto))) {
    const [a, b] = [...mensaje.matchAll(/\((\d+),\)/g)].map((x) => x[1]);
    return r(tr('No hay un valor por cada nombre', "There isn't one value per name"), tr(`Lo que va abajo y lo que va a la izquierda se emparejan **uno a uno**, así que tiene que haber los mismos${a && b ? `, y aquí hay ${a} y ${b}` : ''}. Cuéntalos con \`len()\`: suele faltar un dato, o sobrar un filtro en uno de los dos.`, `What goes along the bottom and what goes up the side are matched **one to one**, so there have to be the same number of each${a && b ? `, and here there are ${a} and ${b}` : ''}. Count them with \`len()\`: usually a value is missing, or one of the two has an extra filter.`));
  }
  if (clase === 'ValueError' && /valid (color|value for color)|Invalid RGBA/.test(mensaje))
    return r(tr('Ese color no existe', "That colour doesn't exist"), tr('Los colores van **en inglés** y entre comillas (`"red"`, `"gray"`, `"steelblue"`), o con su código: `"#1f77b4"`. Si das una lista, tiene que haber uno por cada barra.', 'Colours go **in English** and in quotes (`"red"`, `"gray"`, `"steelblue"`), or with their code: `"#1f77b4"`. If you give a list, there has to be one per bar.'));
  if ((clase === 'ValueError' && /num must be an integer with 1 <= num/.test(mensaje)) || (clase === 'IndexError' && /too many indices for array/.test(mensaje) && /\bax\w*\s*\[/.test(texto)))
    return r(tr('Ese hueco no existe en la figura', "That slot doesn't exist in the figure"), tr('En `plt.subplot(1, 2, 1)`, los dos primeros números son las filas y las columnas, y el tercero, el hueco, que se cuenta **desde 1**. Con `fig, axes = plt.subplots(1, 2)` se cuenta desde 0: `axes[0]` y `axes[1]`. Solo hay dos números, `axes[0, 1]`, si hay varias filas **y** varias columnas.', 'In `plt.subplot(1, 2, 1)`, the first two numbers are the rows and the columns, and the third is the slot, counted **from 1**. With `fig, axes = plt.subplots(1, 2)` you count from 0: `axes[0]` and `axes[1]`. There are only two numbers, `axes[0, 1]`, if there are several rows **and** several columns.'));
  if (clase === 'AttributeError' && (m = mensaje.match(/\.set\(\) got an unexpected keyword argument '(\w+)'/)))
    return r(tr(`\`${m[1]}\` no es una opción de este gráfico`, `\`${m[1]}\` isn't an option for this chart`), tr('Revisa cómo se escribe. Las más usadas son `color`, `label`, `linewidth` y `linestyle` (líneas), `bins` (histogramas) y `alpha` (transparencia). El tamaño, `figsize`, va en `plt.figure(…)`.', "Check how it's written. The most common ones are `color`, `label`, `linewidth` and `linestyle` (lines), `bins` (histograms) and `alpha` (transparency). The size, `figsize`, goes in `plt.figure(…)`."));
  if (clase === 'ValueError' && (m = mensaje.match(/Could not interpret value `(.+?)` for `(\w+)`/)))
    return /was not passed/.test(mensaje)
      ? r(tr('Falta decir de qué tabla', "You haven't said which table"), tr(`\`${m[1]}\` es el nombre de una columna, pero Seaborn no sabe de qué tabla. Añade \`data=\`: \`sns.boxplot(data=df, x="${m[1]}", …)\`.`, `\`${m[1]}\` is the name of a column, but Seaborn doesn't know which table it's from. Add \`data=\`: \`sns.boxplot(data=df, x="${m[1]}", …)\`.`))
      : r(tr(`La tabla no tiene la columna \`${m[1]}\``, `The table doesn't have the column \`${m[1]}\``), tr(`Es lo que has puesto en \`${m[2]}\`. Mira cómo se llaman con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`, `That's what you put in \`${m[2]}\`. See what they're called with \`list(df.columns)\`: capitals and spaces count.`));

  // Correlaciones (PY-21): columnas de texto, corr con un nombre en vez de una columna, y True/False en el VIF.
  if (clase === 'ValueError' && /\.corr\s*\(/.test(texto) && (m = mensaje.match(/could not convert string to float: (.+)/)))
    return r(tr('La correlación solo funciona con números', 'Correlation only works with numbers'), tr(`En alguna columna hay textos, como ${m[1]}. Para la tabla entera, \`df.corr(numeric_only=True)\` se salta las columnas de texto. Si necesitas esa columna, pásala antes a números.`, `Some column contains text, such as ${m[1]}. For the whole table, \`df.corr(numeric_only=True)\` skips the text columns. If you need that column, turn it into numbers first.`));
  if (clase === 'TypeError' && /\.corr\s*\(/.test(texto) && /unsupported type: <class 'str'>|corr\(\) missing 1 required/.test(mensaje))
    return r(tr('`corr` compara dos columnas', '`corr` compares two columns'), tr('Delante del punto va una columna y dentro del paréntesis, **la otra entera**, no solo su nombre: `df["precio"].corr(df["ventas"])`. Para todas las parejas a la vez, `df.corr()`.', 'One column goes before the dot and, inside the brackets, **the whole of the other one**, not just its name: `df["precio"].corr(df["ventas"])`. For every pair at once, `df.corr()`.'));
  if (clase === 'TypeError' && /ufunc 'isfinite' not supported/.test(mensaje))
    return r(tr('En la tabla del VIF hay algo que no es un número', "There's something in the VIF table that isn't a number"), tr('Puede ser una columna de texto, o una de `True` y `False`, como las que crea `get_dummies`. Míralo con `X.dtypes`. En `get_dummies`, añade `dtype=int` para que salgan 0 y 1.', "It may be a text column, or one with `True` and `False`, like the ones `get_dummies` creates. Look with `X.dtypes`. In `get_dummies`, add `dtype=int` to get 0 and 1."));

  // El primer modelo (PY-26): repartir mal los cuatro trozos, entrenar con textos o sin la `y`, usarlo sin entrenar o con otras columnas.
  if (/DecisionTreeClassifier/.test(mensaje) && clase === 'NotFittedError')
    return r(tr('El modelo todavía no ha aprendido nada', "The model hasn't learnt anything yet"), tr('Crearlo no lo entrena. Antes de usarlo, enséñale los ejemplos: `modelo.fit(X_train, y_train)`.', "Creating it doesn't train it. Before using it, show it the examples: `modelo.fit(X_train, y_train)`."));
  if (/\btrain_test_split\s*\(/.test(texto) && /values to unpack/.test(mensaje))
    return r(tr('`train_test_split` da cuatro trozos', '`train_test_split` gives four pieces'), tr('Dale la `X` y la `y`, y recoge los cuatro **en este orden**: `X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)`.', 'Give it `X` and `y`, and collect the four pieces **in this order**: `X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)`.'));
  if (clase === 'ValueError' && /(train|test)_size=.* should be/.test(mensaje))
    return r(tr('El reparto va en tanto por uno', 'The split is a number between 0 and 1'), tr('Para el 80 % se escribe `train_size=0.8`. Con un número entero, como 80, entiende que quieres **80 filas**.', 'For 80% you write `train_size=0.8`. With a whole number, such as 80, it thinks you want **80 rows**.'));
  if (clase === 'ValueError' && (m = mensaje.match(/Number of labels=(\d+) does not match number of samples=(\d+)/)))
    return r(tr('No hay una respuesta por cada fila', "There isn't one answer per row"), tr(`Le das ${m[2]} filas y ${m[1]} respuestas. \`X_train\` va con \`y_train\`. Si ya lo has escrito así, mira el orden al repartir: \`X_train, X_test, y_train, y_test = train_test_split(X, y, …)\`. Primero las dos \`X\` y después las dos \`y\`.`, `You give it ${m[2]} rows and ${m[1]} answers. \`X_train\` goes with \`y_train\`. If that's what you wrote, check the order when splitting: \`X_train, X_test, y_train, y_test = train_test_split(X, y, …)\`. First the two \`X\`s and then the two \`y\`s.`));
  if (/\bDecisionTreeClassifier\b/.test(codigo)) {
    const usa = /\.\s*(fit|predict)\s*\(/.test(texto);
    if (/no attribute '_validate_params'/.test(mensaje) || (clase === 'TypeError' && /missing 1 required positional argument/.test(mensaje) && /=\s*(tree\.)?DecisionTreeClassifier\s*(\n|#|$)/.test(codigo)))
      return r(tr('Faltan los paréntesis de `DecisionTreeClassifier`', 'The brackets are missing from `DecisionTreeClassifier`'), tr('Primero se crea el modelo, **con sus paréntesis**, y después se entrena: `modelo = DecisionTreeClassifier(random_state=42)` y `modelo.fit(X_train, y_train)`.', 'First you create the model, **with its brackets**, and then you train it: `modelo = DecisionTreeClassifier(random_state=42)` and `modelo.fit(X_train, y_train)`.'));
    if (clase === 'TypeError' && /fit\(\) missing 1 required positional argument: 'y'/.test(mensaje))
      return r(tr('A `fit` le faltan las respuestas', '`fit` is missing the answers'), tr('Para aprender necesita las preguntas **y** las respuestas: `modelo.fit(X_train, y_train)`. Las respuestas solo sobran en `predict`.', "To learn it needs the questions **and** the answers: `modelo.fit(X_train, y_train)`. You only leave the answers out in `predict`."));
    if (usa && (m = mensaje.match(/could not convert string to float: (.+)/)))
      return r(tr('En la `X` hay textos, y el modelo solo entiende números', "There's text in `X`, and the model only understands numbers"), tr(`Por ejemplo, ${m[1]}. Si la columna es una **categoría**, conviértela: \`X = pd.get_dummies(X, dtype=int)\`. Si es un código o un nombre, quítala. La \`y\` sí puede ser texto.`, `For example, ${m[1]}. If the column is a **category**, convert it: \`X = pd.get_dummies(X, dtype=int)\`. If it's a code or a name, remove it. The \`y\` can be text.`));
    if (usa && /Expected (a 2-dimensional container|2D array)/.test(mensaje))
      return r(tr('La `X` tiene que ser una tabla', '`X` has to be a table'), tr('Aunque tenga una sola columna o una sola fila. Con una columna, doble corchete: `X = df[["meses"]]`. Con un caso nuevo, una tabla de una fila: `pd.DataFrame({"meses": [3], "visitas": [2]})`.', 'Even if it has a single column or a single row. With one column, double square brackets: `X = df[["meses"]]`. With a new case, a table with one row: `pd.DataFrame({"meses": [3], "visitas": [2]})`.'));
    if (/feature names should match those that were passed during fit|X has \d+ features?, but/.test(mensaje))
      return r(tr('No son las mismas columnas que al entrenar', "These aren't the columns it was trained with"), tr('Para predecir, el modelo necesita **las mismas columnas y en el mismo orden** que en el `fit`, sin la que quieres adivinar. Compara `list(X_train.columns)` con las de la tabla nueva. Si has usado `get_dummies` en una, hazlo también en la otra.', "To predict, the model needs **the same columns in the same order** as in the `fit`, without the one you want to guess. Compare `list(X_train.columns)` with the new table's. If you used `get_dummies` on one, do it on the other too."));
  }
  if (clase === 'KeyError' && (m = mensaje.match(/\[(.*)\] not found in axis/)))
    return /\baxis\s*=\s*1|\bcolumns\s*=/.test(texto)
      ? r(tr(`La tabla no tiene ${/,/.test(m[1]) ? 'esas columnas' : 'esa columna'}`, `The table doesn't have ${/,/.test(m[1]) ? 'those columns' : 'that column'}`), tr(`No se puede quitar ${m[1]}. ¿Ya la habías quitado antes? Mira las que hay con \`list(df.columns)\`.`, `${m[1]} can't be removed. Had you already removed it? See which ones there are with \`list(df.columns)\`.`))
      : r(tr('Falta decir que es una columna', "You haven't said it's a column"), tr(`Sin más, \`drop\` busca una **fila** que se llame ${m[1]}. Para quitar una columna: \`df.drop("baja", axis=1)\`, o \`df.drop(columns=["baja"])\`.`, `On its own, \`drop\` looks for a **row** called ${m[1]}. To remove a column: \`df.drop("baja", axis=1)\`, or \`df.drop(columns=["baja"])\`.`));

  // Escalar (PY-22): una columna suelta, textos, usarlo sin `fit` o sin paréntesis, otras columnas, y el array que devuelve.
  const deEscalar = /\b(fit|transform|fit_transform|fit_predict)\s*\(/;
  if (clase === 'ValueError' && /Expected (a 2-dimensional container|2D array)/.test(mensaje))
    return r(tr('Aquí va una tabla, no una columna suelta', 'This needs a table, not a loose column'), tr('El escalador espera una **tabla**, aunque tenga una sola columna. Usa el doble corchete: `scaler.fit_transform(df[["precio"]])`. Si son varias, con una lista: `df[var_num]`.', 'The scaler expects a **table**, even if it has a single column. Use double square brackets: `scaler.fit_transform(df[["precio"]])`. If there are several, use a list: `df[var_num]`.'));
  if (clase === 'ValueError' && deEscalar.test(texto) && (m = mensaje.match(/could not convert string to float: (.+)/)))
    return r(tr('Solo se pueden escalar números', 'Only numbers can be scaled'), tr(`En alguna columna hay textos, como ${m[1]}. Haz una lista con las columnas de números, \`var_num = ["precio", "metros"]\`, y pasa solo esas: \`scaler.fit_transform(df[var_num])\`.`, `Some column contains text, such as ${m[1]}. Make a list with the number columns, \`var_num = ["precio", "metros"]\`, and pass only those: \`scaler.fit_transform(df[var_num])\`.`));
  if (clase === 'NotFittedError')
    return r(tr('Falta el `fit`', 'The `fit` is missing'), tr('`transform` usa lo que se ha aprendido antes (el mínimo y el máximo, o la media y la desviación), y todavía no se ha aprendido nada. Primero `scaler.fit(df[var_num])` y después `scaler.transform(…)`. Las dos cosas a la vez: `scaler.fit_transform(df[var_num])`.', "`transform` uses what was learnt before (the minimum and maximum, or the mean and standard deviation), and nothing has been learnt yet. First `scaler.fit(df[var_num])` and then `scaler.transform(…)`. Both at once: `scaler.fit_transform(df[var_num])`."));
  if (clase === 'TypeError' && (m = mensaje.match(/(fit_transform|fit_predict|fit|transform)\(\) missing 1 required positional argument: 'X'/))) {
    const cual = codigo.match(/=\s*(StandardScaler|MinMaxScaler)\s*(?:\n|#|$)/)?.[1] ?? codigo.match(/\b(StandardScaler|MinMaxScaler)\s*\./)?.[1];
    return cual
      ? r(tr(`Faltan los paréntesis de \`${cual}\``, `The brackets are missing from \`${cual}\``), tr(`Primero se crea el escalador, **con sus paréntesis**, y después se usa: \`scaler = ${cual}()\` y \`scaler.fit_transform(df[var_num])\`.`, `First you create the scaler, **with its brackets**, and then you use it: \`scaler = ${cual}()\` and \`scaler.fit_transform(df[var_num])\`.`))
      : r(tr(`Faltan los datos en \`${m[1]}\``, `The data is missing in \`${m[1]}\``), tr(`Dentro del paréntesis va la tabla con las columnas de números: \`${m[1]}(df[var_num])\`.`, `The table with the number columns goes inside the brackets: \`${m[1]}(df[var_num])\`.`));
  }
  if (clase === 'ValueError' && /feature names should match those that were passed during fit/.test(mensaje))
    return r(tr('No son las mismas columnas que en el `fit`', "These aren't the columns used in the `fit`"), tr('El escalador ha aprendido con unas columnas, y `transform` necesita **las mismas y en el mismo orden**. Usa la misma lista en los dos sitios: `scaler.fit(antes[var_num])` y `scaler.transform(nuevos[var_num])`.', 'The scaler learnt with certain columns, and `transform` needs **the same ones in the same order**. Use the same list in both places: `scaler.fit(antes[var_num])` and `scaler.transform(nuevos[var_num])`.'));
  if (clase === 'ValueError' && /Input X contains NaN/.test(mensaje))
    return r(tr('Hay huecos en la tabla', 'There are gaps in the table'), tr('Con un hueco no se puede medir una distancia. Míralos con `df[var_num].isna().sum()` y decide: quitar esas filas, `df.dropna(subset=var_num)`, o rellenarlas. Hazlo **antes** de escalar.', "You can't measure a distance with a gap. See them with `df[var_num].isna().sum()` and decide: remove those rows, `df.dropna(subset=var_num)`, or fill them in. Do it **before** scaling."));
  if (/\b(fit_)?transform\s*\(/.test(codigo) && ((clase === 'AttributeError' && (m = mensaje.match(/'numpy\.ndarray' object has no attribute '(describe|head|columns|loc|iloc|index|sort_values|to_csv|drop|abs|idxmax|idxmin)'/)))
    || (clase === 'IndexError' && /only integers, slices/.test(mensaje))))
    return r(tr('El escalador no devuelve una tabla', "The scaler doesn't return a table"), tr('Lo que sale es un **array** de NumPy: solo los números, sin los nombres de las columnas. Conviértelo en tabla: `norm = pd.DataFrame(data=X, columns=var_num)`.', 'What comes out is a NumPy **array**: just the numbers, without the column names. Turn it into a table: `norm = pd.DataFrame(data=X, columns=var_num)`.'));
  if (clase === 'ValueError' && (m = mensaje.match(/Shape of passed values is \((\d+), (\d+)\), indices imply \((\d+), (\d+)\)/)))
    return r(tr('Los datos y los nombres no cuadran', "The data and the names don't match up"), m[1] !== m[3]
      ? tr(`Hay ${m[1]} filas de datos y en \`index\` has puesto ${m[3]}. El índice tiene que ser el de la **misma** tabla que has escalado.`, `There are ${m[1]} rows of data and you put ${m[3]} in \`index\`. The index has to be the one from the **same** table you scaled.`)
      : tr(`Hay ${m[2]} ${m[2] === '1' ? 'columna' : 'columnas'} de datos y ${m[4]} ${m[4] === '1' ? 'nombre' : 'nombres'} en \`columns\`. Usa la misma lista al escalar y al crear la tabla: \`columns=var_num\`.`, `There ${m[2] === '1' ? 'is 1 column' : `are ${m[2]} columns`} of data and ${m[4]} ${m[4] === '1' ? 'name' : 'names'} in \`columns\`. Use the same list when scaling and when creating the table: \`columns=var_num\`.`));

  // Métricas y muestreo (PY-23): textos en vez de 0 y 1, dos listas de distinto largo, una nota en vez de un aviso, y pedir más filas de las que hay.
  if (clase === 'ValueError' && (m = mensaje.match(/pos_label=\S+ is not a valid label[^[]*\[(.*?)\]|y_true takes value in \{(.*?)\}/)))
    return r(tr('Falta decir cuál es el caso raro', "You haven't said which one is the rare case"), tr(`Las métricas buscan un **1**, y en tus datos hay ${(m[1] ?? m[2]).replace(/np\.str_\(('[^']*')\)/g, '$1')}. Díselo con \`pos_label="Sí"\` (el valor que quieres detectar, escrito igual que en tus datos), o convierte antes la columna: \`df["real"].map({"No": 0, "Sí": 1})\`.`, `The metrics look for a **1**, and your data has ${(m[1] ?? m[2]).replace(/np\.str_\(('[^']*')\)/g, '$1')}. Tell them with \`pos_label="Sí"\` (the value you want to detect, written the same as in your data), or convert the column first: \`df["real"].map({"No": 0, "Sí": 1})\`.`));
  if (/y_true and y_pred should be of the same type|Mix of label input types/.test(mensaje))
    return r(tr('Una columna tiene textos y la otra, números', 'One column has text and the other has numbers'), tr('Para compararlas, las dos tienen que decirlo igual, con 0 y 1. Convierte la de textos: `real = df["real"].map({"No": 0, "Sí": 1})`. El **1** es lo que quieres detectar.', 'To compare them, both have to say it the same way, with 0 and 1. Convert the text one: `real = df["real"].map({"No": 0, "Sí": 1})`. The **1** is what you want to detect.'));
  if (clase === 'ValueError' && (m = mensaje.match(/inconsistent numbers of samples: \[(.*?), (.*?)\]/)))
    return r(tr('No hay una predicción por cada caso', "There isn't one prediction per case"), tr(`Lo real y lo predicho se comparan **uno a uno**, y aquí hay ${m[1].replace(/\D/g, '')} y ${m[2].replace(/\D/g, '')}. Las dos columnas tienen que salir de la **misma tabla**: suele pasar al filtrar solo una de las dos.`, `The real and the predicted values are compared **one to one**, and here there are ${m[1].replace(/\D/g, '')} and ${m[2].replace(/\D/g, '')}. Both columns have to come from the **same table**: it usually happens when you filter only one of them.`));
  if (clase === 'ValueError' && /Classification metrics can't handle a mix of|Target is multiclass but average='binary'/.test(mensaje))
    return r(tr('La predicción tiene que ser 0 o 1', 'The prediction has to be 0 or 1'), tr('En una de las dos columnas hay otros números, como una **nota de riesgo**. Conviértela antes en aviso o no aviso con un umbral: `aviso = (df["riesgo"] >= 50).astype(int)`. La única métrica que usa la nota tal cual es `roc_auc_score`.', 'One of the two columns has other numbers, such as a **risk score**. Turn it into alert or no alert first, with a threshold: `aviso = (df["riesgo"] >= 50).astype(int)`. The only metric that uses the score as it is, is `roc_auc_score`.'));
  if (clase === 'ValueError' && /Cannot take a larger sample than population/.test(mensaje))
    return r(tr('Pides más filas de las que hay', 'You are asking for more rows than there are'), tr('`sample` no repite ninguna fila si no se lo dices. Para sacar **copias** (oversampling), añade `replace=True`: `raros.sample(n=500, replace=True, random_state=0)`. Si querías quitar filas (undersampling), estás cogiendo la muestra del grupo pequeño: es del **grande**.', "`sample` doesn't repeat any row unless you tell it to. To take **copies** (oversampling), add `replace=True`: `raros.sample(n=500, replace=True, random_state=0)`. If you wanted to remove rows (undersampling), you are sampling the small group: it should be the **large** one."));

  // Un mapa de calor con textos dentro (PY-17)
  if (/\bheatmap\s*\(/.test(texto) && (/could not convert string to float|Inconsistent shape/.test(mensaje) || /ufunc 'isnan'|dtype (object|str)/.test(mensaje)))
    return r(tr('Un mapa de calor solo pinta números', 'A heatmap only paints numbers'), tr('Cada casilla recibe un color según su número, así que en la tabla no puede haber **columnas de texto**. Si los nombres de las filas están en una columna, pásalos al índice: `sns.heatmap(tabla.set_index("dia"))`.', "Each cell gets a colour from its number, so the table can't have **text columns**. If the row names are in a column, move them to the index: `sns.heatmap(tabla.set_index(\"dia\"))`."));

  // Tipos, fechas y percentiles (PY-18)
  if (clase === 'ValueError' && /does not match format|unconverted data remains/.test(mensaje)) {
    m = mensaje.match(/time data (['"].*['"]) does not match format (['"].*['"])/);
    return r(tr('La fecha no está escrita como dice el formato', "The date isn't written the way the format says"), tr(`${m ? `El texto es \`${m[1]}\` y el formato, \`${m[2]}\`.` : 'Después de leer la fecha, todavía queda texto: suele ser `%y` (año con dos cifras) en vez de `%Y` (con cuatro).'} Tienen que ir **en el mismo orden** y con los mismos separadores: \`"25/03/2026"\` es \`"%d/%m/%Y"\`, y \`"March 2, 2026"\`, \`"%B %d, %Y"\`.`, `${m ? `The text is \`${m[1]}\` and the format is \`${m[2]}\`.` : "After reading the date there's still text left: it's usually `%y` (two-digit year) instead of `%Y` (four digits)."} They have to go **in the same order** and with the same separators: \`"25/03/2026"\` is \`"%d/%m/%Y"\`, and \`"March 2, 2026"\`, \`"%B %d, %Y"\`.`));
  }
  if (clase === 'TypeError' && /strptime\(\) argument 1 must be str, not/.test(mensaje))
    return r(tr('`strptime` lee un solo texto', '`strptime` reads a single text'), /not Series/.test(mensaje)
      ? tr('Le has dado la columna entera. Recórrela con una list comprehension: `df["fecha"] = [datetime.strptime(t, "%d/%m/%Y") for t in df["fecha"]]`.', 'You gave it the whole column. Go through it with a list comprehension: `df["fecha"] = [datetime.strptime(t, "%d/%m/%Y") for t in df["fecha"]]`.')
      : tr('Lo que le has dado no es un texto. ¿Esa columna **ya** está convertida en fecha? Mira los tipos con `df.dtypes`.', "What you gave it isn't text. Is that column **already** converted to dates? Look at the types with `df.dtypes`."));
  if (/strptime/.test(texto) && ((clase === 'NameError' && /'datetime'/.test(mensaje)) || /module 'datetime' has no attribute 'strptime'/.test(mensaje)))
    return r(tr('Falta importar `datetime`', '`datetime` has to be imported'), tr('`strptime` es de `datetime`, que está **dentro** del módulo que se llama igual. La línea es `from datetime import datetime`.', '`strptime` belongs to `datetime`, which is **inside** the module of the same name. The line is `from datetime import datetime`.'));
  if (clase === 'ValueError' && /percentiles should all be in the interval/.test(mensaje))
    return r(tr('Los percentiles van entre 0 y 1', 'Percentiles go between 0 and 1'), tr('El percentil 90 se escribe `quantile(0.90)`, y el primer cuartil, `quantile(0.25)`.', 'The 90th percentile is written `quantile(0.90)`, and the first quartile, `quantile(0.25)`.'));
  if (clase === 'TypeError' && (m = mensaje.match(/Cannot perform reduction '(\w+)' with string dtype/)))
    return r(tr('Esa columna es texto, no números', 'That column is text, not numbers'), tr(`No se puede calcular \`${m[1]}\` con textos, aunque dentro haya cifras. Mira los tipos con \`df.dtypes\` y conviértela antes: \`df["x"].astype(float)\`. Si lleva letras o símbolos, quítalos primero con \`.str.replace("k", "")\`.`, `You can't work out \`${m[1]}\` with text, even if there are digits inside. Look at the types with \`df.dtypes\` and convert it first: \`df["x"].astype(float)\`. If it has letters or symbols, remove them first with \`.str.replace("k", "")\`.`));
  if (clase === 'AttributeError' && /Can only use \.str accessor/.test(mensaje))
    return r(tr('`.str` es solo para columnas de texto', '`.str` is only for text columns'), tr('Esta columna ya no es texto: seguramente la has convertido en número más arriba. Haz primero los cambios con `.str` y, al final, el `.astype(float)`.', 'This column is no longer text: you probably turned it into a number further up. Make the changes with `.str` first and, at the end, the `.astype(float)`.'));
  if (clase === 'AttributeError' && /'Series' object has no attribute 'days'/.test(mensaje))
    return r(tr('En una columna es `.dt.days`', "For a column it's `.dt.days`"), tr('`.days` sirve para **una** duración suelta. Para la columna entera: `(df["fin"] - df["inicio"]).dt.days`.', '`.days` works for **one** loose duration. For the whole column: `(df["fin"] - df["inicio"]).dt.days`.'));

  // Series temporales (PY-24): columnas de fechas, rellenar huecos, pasar de ancho a largo y calcular la tendencia.
  if (clase === 'ValueError' && (m = mensaje.match(/time data "(.*?)" doesn't match format "(.*?)"/)))
    return /\d/.test(m[1])
      ? r(tr('La fecha no está escrita como dice el formato', "The date isn't written the way the format says"), tr(`Hay una fecha \`"${m[1]}"\` y ${/format\s*=/.test(texto) ? 'el formato es' : 'pandas ha supuesto el formato'} \`"${m[2]}"\`. Tienen que ir **en el mismo orden** y con los mismos separadores. En España, primero el día: \`pd.to_datetime(df["fecha"], format="%d/%m/%Y")\`.`, `There's a date \`"${m[1]}"\` and ${/format\s*=/.test(texto) ? 'the format is' : 'pandas has assumed the format'} \`"${m[2]}"\`. They have to go **in the same order** and with the same separators. In Spain, the day goes first: \`pd.to_datetime(df["fecha"], format="%d/%m/%Y")\`.`))
      : r(tr('En la columna hay un texto que no es una fecha', "There's some text in the column that isn't a date"), tr(`Es \`"${m[1]}"\`. Cámbialo antes por un hueco: \`df["fecha"] = df["fecha"].replace("${m[1]}", np.nan)\`. Los huecos no molestan a \`to_datetime\`: los deja como \`NaT\`, que es "sin fecha".`, `It's \`"${m[1]}"\`. Change it to a gap first: \`df["fecha"] = df["fecha"].replace("${m[1]}", np.nan)\`. Gaps don't bother \`to_datetime\`: it leaves them as \`NaT\`, which means "no date".`));
  if (clase === 'AttributeError' && /Can only use \.dt accessor/.test(mensaje))
    return r(tr('Esa columna todavía no es una fecha', "That column isn't a date yet"), tr('`.dt` solo funciona con fechas, y esta columna es de texto o de números. Conviértela antes, y **guárdala**: `df["fecha"] = pd.to_datetime(df["fecha"], format="%d/%m/%Y")`.', '`.dt` only works with dates, and this column has text or numbers. Convert it first, and **save it**: `df["fecha"] = pd.to_datetime(df["fecha"], format="%d/%m/%Y")`.'));
  if (clase === 'AttributeError' && (m = mensaje.match(/'Series' object has no attribute '(year|month|day|dayofweek|weekday|day_name|quarter|strftime)'/)))
    return r(tr(`En una columna es \`.dt.${m[1]}\``, `For a column it's \`.dt.${m[1]}\``), tr(`Con **una** fecha suelta es \`fecha.${m[1]}\`. Para la columna entera se pone \`.dt\` delante: \`df["fecha"].dt.${m[1]}\`.`, `With **one** loose date it's \`fecha.${m[1]}\`. For the whole column you put \`.dt\` in front: \`df["fecha"].dt.${m[1]}\`.`));
  if (clase === 'TypeError' && /fillna\(\) got an unexpected keyword argument 'method'/.test(mensaje))
    return r(tr('`fillna(method=…)` ya no existe', '`fillna(method=…)` no longer exists'), tr('Es la forma antigua, la que verás en muchos apuntes. En las versiones nuevas de pandas son dos métodos: `df["x"].ffill()` copia el **último** dato conocido hacia adelante, y `df["x"].bfill()`, el **siguiente** hacia atrás.', "It's the old way, the one you'll see in many notes. In newer versions of pandas there are two methods: `df[\"x\"].ffill()` copies the **last** known value forwards, and `df[\"x\"].bfill()`, the **next** one backwards."));
  if (clase === 'TypeError' && /Cannot interpolate with \w+ dtype/.test(mensaje))
    return r(tr('Solo se puede interpolar con números', 'You can only interpolate numbers'), tr('La columna es de texto, y entre dos textos no hay ningún punto medio. Conviértela antes: `df["x"].astype(float).interpolate()`.', 'The column is text, and there is no midpoint between two texts. Convert it first: `df["x"].astype(float).interpolate()`.'));
  if (clase === 'ValueError' && /'interpolate' is not a valid function name for transform/.test(mensaje))
    return r(tr('`transform` no conoce `interpolate`', "`transform` doesn't know `interpolate`"), tr('Hazlo grupo a grupo, con un `for`: `filas = df["pais"] == pais` y `df.loc[filas, "x"] = df.loc[filas, "x"].interpolate()`.', 'Do it group by group, with a `for`: `filas = df["pais"] == pais` and `df.loc[filas, "x"] = df.loc[filas, "x"].interpolate()`.'));
  if (clase === 'KeyError' && (m = mensaje.match(/id_vars or value_vars are not present in the DataFrame: \[(.*)\]/)))
    return r(tr('`melt` no encuentra esas columnas', "`melt` can't find those columns"), tr(`En la tabla no hay ninguna columna ${m[1].split(', ').slice(0, 3).join(', ').replace(/'/g, '`')}${m[1].split(', ').length > 3 ? '…' : '.'}${/^\d+(, \d+)*$/.test(m[1]) ? ' Los años que son **nombre de columna** suelen ser textos: van entre comillas, `"2020"`.' : ''} Mira cómo se llaman con \`list(df.columns)\`. En \`id_vars\` van las que se quedan y en \`value_vars\`, las que se apilan.`, `The table has no column ${m[1].split(', ').slice(0, 3).join(', ').replace(/'/g, '`')}${m[1].split(', ').length > 3 ? '…' : '.'}${/^\d+(, \d+)*$/.test(m[1]) ? ' Years used as **column names** are usually text: they go in quotes, `"2020"`.' : ''} See what they're called with \`list(df.columns)\`. The ones that stay go in \`id_vars\` and the ones that get stacked go in \`value_vars\`.`));
  if (/\bpolyfit\s*\(/.test(texto)) {
    if (/missing 1 required positional argument: 'deg'/.test(mensaje))
      return r(tr('A `polyfit` le falta el grado', '`polyfit` is missing the degree'), tr('Son tres datos: el tiempo, los valores y un **1**, que quiere decir "una línea recta": `np.polyfit(tiempo, valores, 1)`.', 'It takes three values: the time, the values and a **1**, which means "a straight line": `np.polyfit(tiempo, valores, 1)`.'));
    if (/expected x and y to have same length/.test(mensaje))
      return r(tr('El tiempo y los valores no tienen el mismo tamaño', "The time and the values aren't the same size"), tr('Hace falta un momento por cada valor. Lo más cómodo es contarlos: `tiempo = np.arange(len(valores))`.', 'You need one moment per value. The easiest way is to count them: `tiempo = np.arange(len(valores))`.'));
    if (/datetime|<M8|Timestamp/.test(mensaje))
      return r(tr('`polyfit` necesita números, no fechas', '`polyfit` needs numbers, not dates'), tr('Numera los momentos: 0, 1, 2, 3… `tiempo = np.arange(len(valores))`. La pendiente sale entonces **por cada paso** (al día, si hay una fila por día).', "Number the moments: 0, 1, 2, 3… `tiempo = np.arange(len(valores))`. The slope then comes out **per step** (per day, if there's one row per day)."));
    if (/dtype\('<U|can only concatenate str|not supported for the input types/.test(mensaje))
      return r(tr('`polyfit` necesita números', '`polyfit` needs numbers'), tr('Uno de los dos datos es texto. Si son los años, como `"2020"`, conviértelos: `tiempo = df["anio"].astype(int)`.', 'One of the two values is text. If it\'s the years, such as `"2020"`, convert them: `tiempo = df["anio"].astype(int)`.'));
  }
  if (clase === 'TypeError' && /rolling\(\) missing 1 required positional argument: 'window'/.test(mensaje))
    return r(tr('A `rolling` le falta el tamaño de la ventana', '`rolling` is missing the window size'), tr('Dile cuántas filas seguidas junta: `df["x"].rolling(7).mean()` hace la media de cada 7.', 'Tell it how many rows in a row to put together: `df["x"].rolling(7).mean()` averages every 7.'));

  // Tramos con pd.cut, agg con nombres y crosstab con una cuenta (caso real PY-A)
  if (clase === 'ValueError' && /Bin labels must be one fewer/.test(mensaje))
    return r(tr('En `pd.cut` no cuadran los cortes y los nombres', "In `pd.cut` the cuts and the names don't match up"), tr('Siempre hay **un nombre menos** que cortes: `bins=[-1, 12, 24]` son tres cortes y hacen dos tramos, `labels=["0-12", "13-24"]`. ¿Te falta el primer corte o el último?', 'There is always **one name fewer** than cuts: `bins=[-1, 12, 24]` is three cuts and makes two ranges, `labels=["0-12", "13-24"]`. Is the first cut missing, or the last one?'));
  if (clase === 'ValueError' && /bins must increase monotonically/.test(mensaje))
    return r(tr('Los cortes van de menor a mayor', 'The cuts go from lowest to highest'), tr('En `pd.cut`, la lista de `bins` tiene que estar ordenada y sin repetir ninguno: `bins=[-1, 12, 24, 48]`.', 'In `pd.cut`, the `bins` list has to be sorted and without repeats: `bins=[-1, 12, 24, 48]`.'));
  if (clase === 'ValueError' && /(values|aggfunc) cannot be used without/.test(mensaje))
    return r(tr('En `crosstab`, `values` y `aggfunc` van juntos', 'In `crosstab`, `values` and `aggfunc` go together'), tr('`values` dice **qué columna** de números usas, y `aggfunc`, **qué cuenta** haces con ella: `pd.crosstab(df["zona"], df["mes"], values=df["ventas"], aggfunc="mean")`. Sin ninguno de los dos, cuenta filas.', '`values` says **which column** of numbers you use, and `aggfunc`, **which calculation** you do with it: `pd.crosstab(df["zona"], df["mes"], values=df["ventas"], aggfunc="mean")`. Without either, it counts rows.'));
  if (clase === 'KeyError' && (m = mensaje.match(/Label\(s\) \[(.*)\] do not exist/)))
    return r(tr('Esa columna no está en la tabla', "That column isn't in the table"), tr(`Dentro de \`agg\` has pedido ${m[1].replace(/'/g, '`')}, y no existe. Cada línea es \`nombre_nuevo=("columna", "cuenta")\`: la columna tiene que estar escrita **igual** que en la tabla, con sus mayúsculas. Míralas con \`list(df.columns)\`.`, `Inside \`agg\` you asked for ${m[1].replace(/'/g, '`')}, and it doesn't exist. Each line is \`new_name=("column", "calculation")\`: the column has to be written **the same** as in the table, capitals included. See them with \`list(df.columns)\`.`));

  // Quitar de una lista, apply con tu función, un filtro al revés y columnas de `subset` (caso real PY-B)
  if (clase === 'ValueError' && /list\.remove\(x\): x not in list/.test(mensaje))
    return r(tr('Ese valor no está en la lista', "That value isn't in the list"), tr('`lista.remove(valor)` quita un valor **escrito igual**, letra a letra: las mayúsculas y los espacios cuentan. Mira qué hay dentro con `print(lista)`. Y si ejecutas la línea dos veces, la segunda ya no lo encuentra.', "`lista.remove(valor)` removes a value **written the same way**, letter by letter: capitals and spaces count. See what's inside with `print(lista)`. And if you run the line twice, the second time it's no longer there."));
  if (clase === 'TypeError' && (m = mensaje.match(/missing \d+ required positional argument/)) && (m = texto.match(/\.apply\(\s*(\w+)\(\s*\)\s*\)/)))
    return r(tr('En `apply`, la función va sin paréntesis', 'In `apply`, the function goes without brackets'), tr(`Escribe \`.apply(${m[1]})\`. Con los paréntesis la estás usando **tú**, y sin darle ningún dato. Sin ellos se la das a pandas, que la usa en cada casilla.`, `Write \`.apply(${m[1]})\`. With the brackets, **you** are using it, without giving it any data. Without them you hand it to pandas, which uses it on every cell.`));
  if (clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje) && /\[\s*not\s/.test(texto))
    return r(tr('En un filtro no se puede usar `not`', "You can't use `not` in a filter"), tr('`not` sirve para **un** `True` o `False`, y aquí hay uno por cada fila. Compara la condición con `False`: `df[df["puesto"].str.contains("Jefe") == False]`.', '`not` works for **one** `True` or `False`, and here there is one per row. Compare the condition with `False`: `df[df["puesto"].str.contains("Jefe") == False]`.'));
  if (clase === 'KeyError' && (m = mensaje.match(/^Index\(\[(.*?)\]/)))
    return r(tr('Alguna de esas columnas no existe', "One of those columns doesn't exist"), tr(`En la tabla no hay ninguna columna ${m[1].replace(/'/g, '`')}. Mira cómo se llaman de verdad con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`, `The table has no column ${m[1].replace(/'/g, '`')}. See what they're really called with \`list(df.columns)\`: capitals and spaces count.`));

  // `in` con una columna entera, filas que no coinciden y append con varios datos (caso real PY-C)
  if (((clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje)) || (clase === 'TypeError' && /unhashable type: 'Series'/.test(mensaje))) && /\]\s+(not\s+)?in\s/.test(texto) && !/\bfor\b/.test(texto))
    return r(tr('Con una columna entera se usa `isin`', 'With a whole column you use `isin`'), tr('`in` pregunta por **un** solo valor, y aquí hay uno por cada fila. Para saber cuáles están en una lista (o en otra columna): `df[df["pais"].isin(["Spain", "Mexico"])]`. Y para contarlos, `df["pais"].isin(lista).sum()`.', '`in` asks about **one** single value, and here there is one per row. To know which ones are in a list (or in another column): `df[df["pais"].isin(["Spain", "Mexico"])]`. And to count them, `df["pais"].isin(lista).sum()`.'));
  if ((clase === 'ValueError' && /Can only compare identically-labeled/.test(mensaje)) || (clase === 'IndexingError' && /Unalignable boolean Series/.test(mensaje)))
    return r(tr('Las filas de una y otra no coinciden', "The rows in the two don't match"), tr('Pandas empareja las filas por su **etiqueta** (el número de la izquierda), y aquí no son las mismas o van en otro orden. Un filtro tiene que salir de la **misma tabla** que filtras: `df[df["x"] > 0]`. Y para saber qué valores están en las dos columnas, `a["x"].isin(b["x"])`.', 'Pandas matches rows by their **label** (the number on the left), and here they aren\'t the same or they\'re in a different order. A filter has to come from the **same table** you are filtering: `df[df["x"] > 0]`. And to know which values are in both columns, `a["x"].isin(b["x"])`.'));
  if (clase === 'TypeError' && /list\.append\(\) takes exactly one argument/.test(mensaje))
    return r(tr('`append` añade una sola cosa', '`append` adds a single thing'), tr('Si quieres guardar varios datos juntos, mételos en una lista, con sus propios corchetes: `filas.append([nombre, precio])`. Si no, elige cuál de ellos necesitas.', 'If you want to save several values together, put them in a list, with its own square brackets: `filas.append([nombre, precio])`. If not, choose which one you need.'));

  // Las dos columnas de predict_proba, ordenar por varias columnas y una columna con otro número de filas (caso real PY-E)
  if (/predict_proba\s*\(/.test(texto) && /Expected a 1D array|must each be 1-dimensional|only integers, slices/.test(mensaje))
    return r(tr('`predict_proba` da una columna por cada respuesta', '`predict_proba` gives one column per answer'), tr('Quédate con una, por su **posición**: `modelo.predict_proba(X)[:, 1]` son todas las filas de la columna 1. Van en el orden de `modelo.classes_` y se cuenta desde 0: con `B` y `M`, la 1 es la de `M`.', "Keep one, by its **position**: `modelo.predict_proba(X)[:, 1]` is every row of column 1. They follow the order of `modelo.classes_`, counting from 0: with `B` and `M`, column 1 is the one for `M`."));
  if (clase === 'ValueError' && (m = mensaje.match(/Length of ascending \((\d+)\) != length of by \((\d+)\)/)))
    return r(tr('Falta decir el orden de cada columna', "You haven't given the order for each column"), tr(`Ordenas por ${m[2]} ${m[2] === '1' ? 'columna' : 'columnas'} y en \`ascending\` hay ${m[1]} ${m[1] === '1' ? 'valor' : 'valores'}. Pon uno por cada una: \`df.sort_values(["nota", "llegada"], ascending=[False, True])\` ordena la nota de más a menos y, si empatan, la llegada de menos a más.`, `You sort by ${m[2]} ${m[2] === '1' ? 'column' : 'columns'} and there ${m[1] === '1' ? 'is 1 value' : `are ${m[1]} values`} in \`ascending\`. Put one for each: \`df.sort_values(["nota", "llegada"], ascending=[False, True])\` sorts the mark from high to low and, if they tie, the arrival from low to high.`));
  if (clase === 'ValueError' && (m = mensaje.match(/Length of values \((\d+)\) does not match length of index \((\d+)\)/)))
    return r(tr('La columna no tiene tantos datos como filas', "The column doesn't have as many values as there are rows"), tr(`Hay ${m[1]} ${m[1] === '1' ? 'dato' : 'datos'} y la tabla tiene ${m[2]} ${m[2] === '1' ? 'fila' : 'filas'}: hace falta uno por fila. Si las numeras, cuenta desde 1 hasta el final: \`range(1, len(df) + 1)\`. Y si los datos salen de otra tabla, mira si una de las dos está filtrada.`, `There ${m[1] === '1' ? 'is 1 value' : `are ${m[1]} values`} and the table has ${m[2]} ${m[2] === '1' ? 'row' : 'rows'}: you need one per row. If you are numbering them, count from 1 to the end: \`range(1, len(df) + 1)\`. And if the data comes from another table, check whether one of the two is filtered.`));

  // Expresiones regulares (PY-19)
  if (clase === 'TypeError' && (m = mensaje.match(/expected string or bytes-like object, got '(\w+)'/)))
    return r(tr('`re` solo busca dentro de un texto', '`re` only searches inside text'), m[1] === 'Series'
      ? tr('Le has dado la columna entera. Recórrela con una list comprehension: `df["x"] = [re.sub(r"[^0-9]", "", t) for t in df["x"]]`.', 'You gave it the whole column. Go through it with a list comprehension: `df["x"] = [re.sub(r"[^0-9]", "", t) for t in df["x"]]`.')
      : m[1] === 'float' ? tr('En alguna fila no hay un texto, sino un número o, casi siempre, un **hueco** (`nan`). Sáltate los huecos dentro de la list comprehension: `[np.nan if pd.isna(t) else re.sub(r"[^0-9]", "", t) for t in df["x"]]`.', 'Some row doesn\'t have text but a number or, almost always, a **gap** (`nan`). Skip the gaps inside the list comprehension: `[np.nan if pd.isna(t) else re.sub(r"[^0-9]", "", t) for t in df["x"]]`.')
        : tr(`Le has dado ${tipo(m[1])}. Conviértelo antes en texto con \`str()\`.`, `You gave it ${tipo(m[1])}. Turn it into text first with \`str()\`.`));
  if (clase === 'PatternError')
    return r(tr('El patrón está mal escrito', "The pattern isn't written correctly"), /unterminated character set/.test(mensaje) ? tr('Falta cerrar un corchete. Todo lo que buscas va dentro de `[ ]`: `r"[^0-9]"`.', 'A square bracket needs closing. Everything you search for goes inside `[ ]`: `r"[^0-9]"`.')
      : /nothing to repeat/.test(mensaje) ? tr('El `+` significa "uno o más de lo que hay **justo antes**", y antes no hay nada. Por ejemplo, `r"[0-9]+"`. Para buscar el propio símbolo, ponlo entre corchetes: `r"[+]"`.', '`+` means "one or more of what is **just before**", and there is nothing before it. For example, `r"[0-9]+"`. To search for the symbol itself, put it in square brackets: `r"[+]"`.')
        : tr('Revisa los corchetes, los paréntesis y los símbolos especiales (`+`, `*`, `?`, `.`). Para buscar uno de ellos tal cual, ponlo entre corchetes: `r"[?]"`.', 'Check the square brackets, the round brackets and the special symbols (`+`, `*`, `?`, `.`). To search for one of them as it is, put it in square brackets: `r"[?]"`.'));
  if (clase === 'TypeError' && /\bre\./.test(texto) && (m = mensaje.match(/^(sub|findall|search|match|split)\(\) missing/)))
    return r(tr(`Faltan datos en \`re.${m[1]}\``, `Some values are missing in \`re.${m[1]}\``), m[1] === 'sub' ? tr('Son tres, en este orden: qué buscas, por qué lo cambias y en qué texto. Para borrar, el segundo es `""`: `re.sub(r"[^0-9]", "", texto)`.', 'It takes three, in this order: what you search for, what you replace it with and in which text. To delete, the second one is `""`: `re.sub(r"[^0-9]", "", texto)`.') : tr(`Son dos, en este orden: qué buscas y en qué texto. \`re.${m[1]}(r"[0-9]+", texto)\`.`, `It takes two, in this order: what you search for and in which text. \`re.${m[1]}(r"[0-9]+", texto)\`.`));
  if (clase === 'AttributeError' && /'NoneType' object has no attribute 'group'/.test(mensaje))
    return r(tr('El patrón no aparece en el texto', "The pattern isn't in the text"), tr('Cuando `re.search` no encuentra nada, da `None`, y `None` no tiene `.group()`. Pregunta antes: `if coincidencia:`.', "When `re.search` finds nothing it gives `None`, and `None` has no `.group()`. Ask first: `if coincidencia:`."));

  // Categorías a números (PY-20): un map que deja huecos, get_dummies sin lista y una columna que get_dummies ha sustituido.
  if (clase === 'IntCastingNaNError')
    return r(tr('Hay huecos, y un hueco no puede ser un entero', "There are gaps, and a gap can't be a whole number"), tr(`\`astype(int)\` solo funciona si **todas** las filas tienen un número.${/\.map\s*\(/.test(codigo) ? ' Si los huecos vienen de un `map`, hay valores que no están en tu diccionario: búscalos con `unique()` en la columna original y añádelos.' : ' Cuéntalos con `df["x"].isna().sum()` y decide qué haces con ellos. Con `astype(float)` sí se pueden quedar.'}`, `\`astype(int)\` only works if **every** row has a number.${/\.map\s*\(/.test(codigo) ? " If the gaps come from a `map`, some values aren't in your dictionary: find them with `unique()` on the original column and add them." : ' Count them with `df["x"].isna().sum()` and decide what to do with them. With `astype(float)` they can stay.'}`));
  if (clase === 'TypeError' && /Input must be a list-like for parameter `columns`/.test(mensaje))
    return r(tr('`columns` va con corchetes', '`columns` goes in square brackets'), tr('En `get_dummies` se da una **lista** de columnas, aunque sea una sola: `pd.get_dummies(df, columns=["canal"])`.', '`get_dummies` takes a **list** of columns, even if there is only one: `pd.get_dummies(df, columns=["canal"])`.'));
  if (clase === 'KeyError' && /get_dummies/.test(codigo) && (m = mensaje.match(/^'([^']+)'$/) ?? mensaje.match(/None of \[Index\(\['([^']+)'\]/)))
    return r(tr(`La columna \`${m[1]}\` no está en esa tabla`, `The column \`${m[1]}\` isn't in that table`), tr(`\`get_dummies\` **quita** la columna que codifica y pone una por cada categoría, con nombres como \`${m[1]}_…\`. Si \`${m[1]}\` era esa, usa las nuevas o búscala en la tabla de antes. Si no, revisa cómo está escrita. Lo ves con \`list(df.columns)\`.`, `\`get_dummies\` **removes** the column it encodes and adds one per category, with names like \`${m[1]}_…\`. If \`${m[1]}\` was that one, use the new ones or look for it in the earlier table. If not, check how it's written. You can see it with \`list(df.columns)\`.`));

  if (clase === 'TypeError' && /(fit_transform|fit|transform)\(\) missing 1 required positional argument: 'y'/.test(mensaje) && /=\s*LabelEncoder\s*(\n|$)|LabelEncoder\./.test(codigo))
    return r(tr('Faltan los paréntesis de `LabelEncoder`', 'The brackets are missing from `LabelEncoder`'), tr('Primero se crea el codificador, **con sus paréntesis**, y después se usa: `le = LabelEncoder()` y `le.fit_transform(df["talla"])`.', 'First you create the encoder, **with its brackets**, and then you use it: `le = LabelEncoder()` and `le.fit_transform(df["talla"])`.'));
  if (clase === 'ValueError' && /list\.index\(x\): x not in list|is not in list/.test(mensaje))
    return r(tr('Ese valor no está en la lista', "That value isn't in the list"), tr('`lista.index(valor)` busca un valor **escrito igual**, letra a letra: con otra mayúscula o sin una tilde, ya no lo encuentra. Compara tu lista con lo que hay de verdad en la columna: `df["x"].unique()`.', "`lista.index(valor)` looks for a value **written the same way**, letter by letter: with a different capital or a missing accent, it can't find it. Compare your list with what's really in the column: `df[\"x\"].unique()`."));
  if (clase === 'ValueError' && /truth value of a Series is ambiguous/.test(mensaje) && /\.index\s*\(/.test(texto))
    return r(tr('`index` busca un solo valor', '`index` looks for a single value'), tr('Le has dado la columna entera. Recórrela y busca los valores uno a uno: `[orden.index(valor) for valor in columna]`.', 'You gave it the whole column. Go through it and look for the values one by one: `[orden.index(valor) for valor in columna]`.'));

  // Un error lanzado a propósito con raise (PY-9): se enseña el mensaje que ha escrito el alumno.
  if (sinTextos(texto).match(/\braise\s+(\w+)/)?.[1] === clase)
    return r(tr('Tu `raise` ha detenido el programa', 'Your `raise` stopped the program'), tr(`Ha lanzado un \`${clase}\`${mensaje ? ` con este mensaje: "${mensaje}"` : ' sin ningún mensaje'}. No es un fallo de escritura: es el aviso que has preparado tú. Si el programa tiene que seguir, llama a la función **dentro de un \`try\`** y recoge el error con \`except Exception as e:\`.`, `It raised \`${clase}\`${mensaje ? ` with this message: "${mensaje}"` : ' with no message'}. It isn't a typing mistake: it's the warning you prepared yourself. If the program has to carry on, call the function **inside a \`try\`** and catch the error with \`except Exception as e:\`.`));
  if (clase === 'TypeError' && /exceptions must derive from BaseException/.test(mensaje))
    return r(tr('`raise` necesita un tipo de error', '`raise` needs a type of error'), tr('Después de `raise` no va un texto suelto, sino un tipo de error con el mensaje entre paréntesis: `raise Exception("El precio no puede ser negativo")`.', "After `raise` you don't put loose text, but a type of error with the message in brackets: `raise Exception(\"El precio no puede ser negativo\")`."));

  if (clase === 'NameError' && (m = mensaje.match(/name '(\w+)' is not defined/))) {
    const x = m[1];
    if (IMPORTAR[x] && new RegExp(`\\b${x}\\s*[.(]`).test(sinTextos(texto)))
      return r(tr(`Falta importar \`${x}\``, `\`${x}\` has to be imported`), x === 'date' && nombres.includes('datetime')
        ? tr('Con `import datetime` traes el módulo entero, y hay que nombrarlo: `datetime.date`. Para escribir solo `date`, impórtalo así: `from datetime import date`.', 'With `import datetime` you bring in the whole module, and you have to name it: `datetime.date`. To write just `date`, import it like this: `from datetime import date`.')
        : tr(`\`${x}\` no viene cargado en Python: hay que traerlo antes de usarlo, normalmente en la primera línea. Escribe \`${IMPORTAR[x]}\`.`, `\`${x}\` isn't loaded in Python: you have to bring it in before using it, usually on the first line. Write \`${IMPORTAR[x]}\`.`));
    if (['DataFrame', 'Series', 'read_csv', 'read_excel', 'get_dummies'].includes(x))
      return r(tr(`Falta \`pd.\` delante de \`${x}\``, `\`pd.\` is missing before \`${x}\``), tr(`\`${x}\` está **dentro** de pandas, así que hay que decir de dónde sale: \`pd.${x}(…)\`. Y arriba del todo, \`import pandas as pd\`.`, `\`${x}\` is **inside** pandas, so you have to say where it comes from: \`pd.${x}(…)\`. And right at the top, \`import pandas as pd\`.`));
    if (['array', 'arange', 'zeros', 'ones', 'eye', 'mean', 'std', 'sqrt'].includes(x) && nombres.includes('np'))
      return r(tr(`Falta \`np.\` delante de \`${x}\``, `\`np.\` is missing before \`${x}\``), tr(`\`${x}\` está **dentro** de NumPy, así que hay que decir de dónde sale: \`np.${x}(…)\`.`, `\`${x}\` is **inside** NumPy, so you have to say where it comes from: \`np.${x}(…)\`.`));
    if (METODOS_TEXTO.includes(x) && !nombres.includes(x))
      return r(tr(`\`${x}\` es un método de los textos`, `\`${x}\` is a text method`), tr(`Los métodos no se usan solos: van **detrás del texto, con un punto**. Por ejemplo, \`a.${x}(${x === 'split' ? '"@"' : ''})\` en lugar de \`${x}(a${x === 'split' ? ', "@"' : ''})\`.`, `Methods aren't used on their own: they go **after the text, with a dot**. For example, \`a.${x}(${x === 'split' ? '"@"' : ''})\` instead of \`${x}(a${x === 'split' ? ', "@"' : ''})\`.`));
    const dentro = funciones.find((f) => f.locales.includes(x));
    if (dentro)
      return r(tr(`\`${x}\` solo existe dentro de \`${dentro.nombre}\``, `\`${x}\` only exists inside \`${dentro.nombre}\``), tr(`Las variables que creas dentro de una función (y sus parámetros) desaparecen cuando termina. Para usar ese valor fuera, la función lo devuelve con \`return\` y tú lo guardas al llamarla: \`resultado = ${dentro.nombre}(…)\`.`, `The variables you create inside a function (and its parameters) disappear when it ends. To use that value outside, the function gives it back with \`return\` and you save it when you call it: \`resultado = ${dentro.nombre}(…)\`.`));
    const parecido = nombres.map((n) => [n, distancia(n.toLowerCase(), x.toLowerCase())])
      .filter(([n, d]) => d <= 2 && n !== x).sort((a, b) => a[1] - b[1])[0]?.[0]
      ?? mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(tr(`\`${x}\` no existe`, `\`${x}\` doesn't exist`), parecido
      ? tr(`Python no conoce ningún nombre \`${x}\`. ¿Querías decir \`${parecido}\`?${parecido.toLowerCase() === x.toLowerCase() ? ' Las mayúsculas cuentan.' : ''}`, `Python doesn't know any name \`${x}\`. Did you mean \`${parecido}\`?${parecido.toLowerCase() === x.toLowerCase() ? ' Capitals count.' : ''}`)
      : tr(`Python no conoce ningún nombre \`${x}\`. ¿Está bien escrito? ¿Lo has creado antes de usarlo? Si es un texto, tiene que ir entre comillas: \`'${x}'\`.`, `Python doesn't know any name \`${x}\`. Is it spelt correctly? Did you create it before using it? If it's text, it has to go in quotes: \`'${x}'\`.`));
  }

  if (clase === 'IndentationError' || clase === 'TabError') {
    if ((m = mensaje.match(/expected an indented block after '?(\w+)'? .*?line (\d+)/)))
      return r(tr('Falta la sangría', 'The indentation is missing'), tr(`Después de la línea ${m[2]} (\`${m[1] === 'function' ? 'def' : m[1]} …:\`) el bloque tiene que ir **con sangría**: 4 espacios al principio de la línea.`, `After line ${m[2]} (\`${m[1] === 'function' ? 'def' : m[1]} …:\`) the block has to be **indented**: 4 spaces at the start of the line.`));
    if (/expected an indented block/.test(mensaje))
      return r(tr('Falta la sangría', 'The indentation is missing'), tr('Después de una línea que acaba en `:` el bloque tiene que ir con sangría (4 espacios).', 'After a line ending in `:` the block has to be indented (4 spaces).'));
    if (/unexpected indent/.test(mensaje))
      return r(tr('Sangría que sobra', 'Unneeded indentation'), tr('Esta línea empieza con espacios y no debería: solo llevan sangría las líneas que van dentro de un `if`, `for`, `while` o `def`.', "This line starts with spaces and it shouldn't: only the lines inside an `if`, `for`, `while` or `def` are indented."));
    if (/unindent does not match/.test(mensaje))
      return r(tr('La sangría no cuadra', "The indentation doesn't match"), tr('Esta línea tiene un número de espacios distinto a las de su bloque. Usa siempre 4 espacios por nivel.', 'This line has a different number of spaces from the rest of its block. Always use 4 spaces per level.'));
    return r(tr('Problema con la sangría', 'Indentation problem'), tr('Revisa los espacios al principio de las líneas: cada nivel son 4 espacios.', 'Check the spaces at the start of the lines: each level is 4 spaces.'));
  }

  if (clase === 'SyntaxError') {
    if ((m = texto.match(RESERVADAS)))
      return r(tr(`\`${m[1]}\` es una palabra reservada`, `\`${m[1]}\` is a reserved word`), tr(`\`${m[1]}\` ya tiene un uso propio en Python, así que no puede ser el nombre de una variable. Elige otro nombre (por ejemplo, más descriptivo). La lista completa sale con \`help('keywords')\`.`, `\`${m[1]}\` already has its own use in Python, so it can't be the name of a variable. Choose another name (for example, a more descriptive one). You get the full list with \`help('keywords')\`.`));
    // Operadores mal escritos (PY-4). Se buscan fuera de los textos y los comentarios.
    const limpio = sinTextos(texto);
    if ((m = limpio.match(/=>|=<|=!(?!=)|<>/))) {
      const bien = { '=>': '>=', '=<': '<=', '=!': '!=', '<>': '!=' }[m[0]];
      return r(tr(`\`${m[0]}\` se escribe \`${bien}\``, `\`${m[0]}\` is written \`${bien}\``), m[0] === '<>'
        ? tr('`<>` es el "distinto" de SQL. En Python, "distinto" se escribe `!=`: `pais != \'España\'`.', '`<>` is the "not equal" from SQL. In Python, "not equal" is written `!=`: `pais != \'España\'`.')
        : tr(`En las comparaciones con dos símbolos, el \`=\` va siempre **el segundo**: \`>=\` (mayor o igual), \`<=\` (menor o igual) y \`!=\` (distinto).`, `In comparisons with two symbols, the \`=\` always goes **second**: \`>=\` (greater than or equal), \`<=\` (less than or equal) and \`!=\` (not equal).`));
    }
    if ((m = limpio.match(/&&|\|\||\b(?:AND|OR|NOT)\b/) ?? limpio.match(/(?:^|[=(,]|\band|\bor|\bif)\s*(!)(?=\s*[\w(])/))) {
      const escrito = m[1] ?? m[0];
      const bien = { '&&': 'and', '||': 'or', '!': 'not' }[escrito] ?? escrito.toLowerCase();
      return r(tr(`\`${escrito}\` se escribe \`${bien}\``, `\`${escrito}\` is written \`${bien}\``), tr('En Python, las condiciones se combinan con palabras **en minúscula**: `and` (se cumplen las dos), `or` (al menos una) y `not` (lo contrario). Por ejemplo: `edad > 18 and premium`.', 'In Python, conditions are combined with words **in lower case**: `and` (both are met), `or` (at least one) and `not` (the opposite). For example: `edad > 18 and premium`.'));
    }
    if ((m = limpio.match(/\b(and|or)\s+(?:not\s+)?(<=|>=|==|!=|<|>)/)))
      return r(tr(`Falta la variable después del \`${m[1]}\``, `The variable is missing after \`${m[1]}\``), tr(`A cada lado del \`${m[1]}\` va una condición **completa**, con su variable, aunque sea la misma: \`edad >= 18 ${m[1]} edad <= 65\`.`, `On each side of \`${m[1]}\` goes a **complete** condition, with its variable, even if it's the same one: \`edad >= 18 ${m[1]} edad <= 65\`.`));
    // Condicionales (PY-5): `else if`, `else` con condición, mayúsculas y un elif/else que no sigue a su if.
    if ((m = limpio.match(/^\s*(else\s+if|elseif|elsif)\b/i)))
      return r(tr(`\`${m[1]}\` se escribe \`elif\``, `\`${m[1]}\` is written \`elif\``), tr('En Python, "si no, y además se cumple esto otro" es una sola palabra: `elif`, con su condición y los dos puntos. Por ejemplo: `elif nota >= 5:`.', 'In Python, "otherwise, if this other thing is met" is a single word: `elif`, with its condition and the colon. For example: `elif nota >= 5:`.'));
    if (/^\s*else\s+[^\s:]/.test(limpio))
      return r(tr('El `else` no lleva condición', '`else` takes no condition'), tr('`else` recoge **todo lo que no ha cumplido** lo anterior, así que va solo: `else:`. Si necesitas otra condición, usa `elif`: `elif nota >= 5:`.', "`else` collects **everything that didn't meet** what came before, so it goes on its own: `else:`. If you need another condition, use `elif`: `elif nota >= 5:`."));
    if ((m = limpio.match(/^\s*(If|IF|Elif|ELIF|Else|ELSE|For|FOR|While|WHILE|Def|DEF|Return|RETURN|Try|TRY|Except|EXCEPT|Finally|FINALLY|Raise|RAISE|Assert|ASSERT|Import|IMPORT|From|FROM)\b/)))
      return r(tr(`\`${m[1]}\` se escribe en minúscula`, `\`${m[1]}\` is written in lower case`), tr(`Python distingue mayúsculas y minúsculas: es \`${m[1].toLowerCase()}\`.`, `Python tells capitals and lower case apart: it's \`${m[1].toLowerCase()}\`.`));
    // Gestión de errores (PY-9): un except sin su try, o el general antes que los concretos.
    if (/^\s*(except|finally)\b/.test(limpio) && /^invalid syntax/.test(mensaje))
      return r(tr('Este bloque se ha quedado sin su `try`', 'This block has lost its `try`'), tr('`except` y `finally` van justo después del bloque de su `try` y **con la misma sangría que el `try`**. Mira si hay una línea sin sangría en medio: corta el `try`.', "`except` and `finally` go right after the block of their `try` and **with the same indentation as the `try`**. Check whether there's an unindented line in between: it cuts the `try`."));
    if (/default 'except:' must be last/.test(mensaje))
      return r(tr('El `except:` general va el último', 'The general `except:` goes last'), tr('Un `except:` sin tipo recoge **cualquier** error, así que los de debajo no se usarían nunca. Pon primero los concretos (`except ValueError:`) y el general, al final.', 'An `except:` with no type catches **any** error, so the ones below would never be used. Put the specific ones first (`except ValueError:`) and the general one at the end.'));
    // Funciones y f-strings (PY-8)
    if (/^\s*def\b/.test(limpio) && /expected '\('/.test(mensaje))
      return r(tr('Faltan los paréntesis del `def`', 'The brackets are missing from the `def`'), tr('Después del nombre de la función van **siempre** los paréntesis, aunque no reciba ningún dato: `def saludar():`. Y el nombre no puede llevar espacios: `def calcular_total(precio):`.', "After the function's name you **always** put brackets, even if it takes no data: `def saludar():`. And the name can't have spaces: `def calcular_total(precio):`."));
    if (/parameter without a default follows/.test(mensaje))
      return r(tr('Los valores por defecto van al final', 'Default values go at the end'), tr('En el `def`, primero van los parámetros **obligatorios** y después los que tienen un valor por defecto: `def precio_final(precio, descuento=10):`. Al revés, Python no sabría a cuál le estás dando el dato.', "In the `def`, the **required** parameters go first and then the ones with a default value: `def precio_final(precio, descuento=10):`. The other way round, Python wouldn't know which one you are giving the value to."));
    if (/f-string: (expecting|valid expression)/.test(mensaje))
      return r(tr('Una llave mal puesta en el f-string', 'A misplaced curly bracket in the f-string'), tr('Dentro de un f-string, cada variable va entre **dos** llaves, una que abre y otra que cierra: `f"Hola, {nombre}!"`. Y entre ellas tiene que haber algo.', 'Inside an f-string, each variable goes between **two** curly brackets, one to open and one to close: `f"Hola, {nombre}!"`. And there has to be something between them.'));
    if (/'elif' block follows an 'else' block/.test(mensaje))
      return r(tr('Un `elif` después del `else`', 'An `elif` after the `else`'), tr('El `else` va siempre **el último**: recoge lo que queda después de todas las condiciones. Pon el `elif` antes del `else`.', "`else` always goes **last**: it collects what's left after all the conditions. Put the `elif` before the `else`."));
    if ((m = limpio.match(/^(\s*)(elif|else)\b/)) && columna === m[1].length + 1)
      return r(tr(`Este \`${m[2]}\` se ha quedado sin su \`if\``, `This \`${m[2]}\` has lost its \`if\``), tr(`Un \`${m[2]}\` va justo después del bloque de su \`if\` y **con la misma sangría que el \`if\`**. Mira si hay una línea sin sangría en medio (corta el \`if\`) o si el \`${m[2]}\` tiene más espacios de la cuenta.`, `An \`${m[2]}\` goes right after the block of its \`if\` and **with the same indentation as the \`if\`**. Check whether there's an unindented line in between (it cuts the \`if\`) or whether the \`${m[2]}\` has too many spaces.`));
    // Bucles (PY-6): `for` sin `in`, `i++` y break/continue fuera del bucle.
    if (/^\s*for\b(?!.*\bin\b)/.test(limpio))
      return r(tr('Falta el `in` del `for`', 'The `in` is missing from the `for`'), tr('La forma es `for elemento in lista:`. Primero un **nombre nuevo**, que en cada vuelta guarda un elemento; después `in`, y después lo que quieres recorrer: `for venta in ventas:`.', 'The form is `for elemento in lista:`. First a **new name**, which holds one item on each pass; then `in`, and then what you want to go through: `for venta in ventas:`.'));
    if ((m = limpio.match(/(\w+)\s*(\+\+|--)\s*;?\s*$/)))
      return r(tr(`\`${m[2]}\` no existe en Python`, `\`${m[2]}\` doesn't exist in Python`), tr(`Para ${m[2] === '++' ? 'sumar' : 'restar'} 1 se escribe \`${m[1]} ${m[2][0]}= 1\`.`, `To ${m[2] === '++' ? 'add' : 'subtract'} 1 you write \`${m[1]} ${m[2][0]}= 1\`.`));
    if ((m = mensaje.match(/'(break|continue)' (?:outside|not properly in) loop/)))
      return r(tr(`Este \`${m[1]}\` está fuera del bucle`, `This \`${m[1]}\` is outside the loop`), tr(`\`${m[1]}\` solo funciona **dentro** de un \`for\` o un \`while\`. Mira la sangría: tiene que ir con más espacios que la línea del bucle (normalmente, dentro de un \`if\` que está dentro del bucle).`, `\`${m[1]}\` only works **inside** a \`for\` or a \`while\`. Check the indentation: it needs more spaces than the line of the loop (normally, inside an \`if\` that is inside the loop).`));
    // List comprehensions (PY-7): el sitio del `if` cambia según lleve `else` o no.
    if (/\[.*\bfor\b.*\bin\b.*\bif\b.*\belse\b/.test(limpio))
      return r(tr('Con `else`, la condición va delante del `for`', 'With `else`, the condition goes before the `for`'), tr('Si la list comprehension lleva `else`, el orden es: `[valor if condición else otro_valor for x in lista]`. Al final, después de la lista, solo cabe un `if` **sin** `else`, que sirve para filtrar.', 'If the list comprehension has an `else`, the order is: `[value if condition else other_value for x in lista]`. At the end, after the list, you can only have an `if` **without** an `else`, which filters.'));
    if (/expected 'else' after 'if' expression/.test(mensaje) && /\bif\b.*\bfor\b/.test(limpio))
      return r(tr('Un `if` sin `else` va al final', 'An `if` without `else` goes at the end'), tr('Para **filtrar** (quedarte solo con algunos), el `if` va **después** de la lista: `[x for x in lista if x > 10]`. Delante del `for` solo va cuando lleva `else`: `[x if x > 10 else 0 for x in lista]`.', 'To **filter** (keep only some), the `if` goes **after** the list: `[x for x in lista if x > 10]`. It only goes before the `for` when it has an `else`: `[x if x > 10 else 0 for x in lista]`.'));
    if (/expected ':'/.test(mensaje)) return r(tr('Faltan los dos puntos `:`', 'The colon `:` is missing'), tr('Las líneas de `if`, `elif`, `else`, `for`, `while`, `def`, `try` y `except` terminan con dos puntos `:`.', 'Lines with `if`, `elif`, `else`, `for`, `while`, `def`, `try` and `except` end with a colon `:`.'));
    if (/unterminated triple-quoted string/.test(mensaje)) return r(tr('Un comentario `"""` sin cerrar', 'An unclosed `"""` comment'), tr('Un comentario de varias líneas empieza con `"""` y **termina** con otras `"""`. Falta el cierre.', 'A comment over several lines starts with `"""` and **ends** with another `"""`. The closing one is missing.'));
    if (/unterminated (triple-quoted )?string/.test(mensaje)) return r(tr('Un texto sin cerrar', 'Unclosed text'), tr('Falta la comilla del final en un texto. Abre y cierra con la misma comilla: `\'hola\'` o `"hola"`.', 'The closing quote is missing from some text. Open and close with the same kind of quote: `\'hola\'` or `"hola"`.'));
    if ((m = mensaje.match(/'(.)' was never closed/))) return r(tr(`Un \`${m[1]}\` sin cerrar`, `An unclosed \`${m[1]}\``), tr(`Has abierto \`${m[1]}\` y no lo cierras. Cuenta los paréntesis y corchetes de la línea.`, `You opened \`${m[1]}\` and never closed it. Count the round and square brackets on the line.`));
    if ((m = mensaje.match(/unmatched '(.)'/))) return r(tr(`Sobra un \`${m[1]}\``, `One \`${m[1]}\` too many`), tr(`Hay un \`${m[1]}\` que cierra algo que no se ha abierto.`, `There's a \`${m[1]}\` closing something that was never opened.`));
    if ((m = mensaje.match(/closing parenthesis '(.)' does not match opening parenthesis '(.)'/))) return r(tr('Paréntesis cruzados', 'Mismatched brackets'), tr(`Abres con \`${m[2]}\` y cierras con \`${m[1]}\`: tienen que ser del mismo tipo.`, `You open with \`${m[2]}\` and close with \`${m[1]}\`: they have to be the same kind.`));
    if (/^\s*[A-Za-z_]\w*(\s*-\s*[A-Za-z_]\w*)+\s*=(?!=)/.test(texto))
      return r(tr('Un nombre de variable no puede llevar `-`', "A variable name can't contain `-`"), tr('Python lee el `-` como una **resta**. Une las palabras con un guion bajo: `precio_total = 100`.', 'Python reads the `-` as a **subtraction**. Join the words with an underscore: `precio_total = 100`.'));
    if (/cannot assign to (literal|function call|expression)/.test(mensaje))
      return r(tr('El nombre de la variable va a la izquierda', 'The variable name goes on the left'), tr('Para guardar un valor se escribe **primero el nombre** y después el valor: `saludo = \'hola\'`. A la izquierda del `=` solo puede ir un nombre de variable.', 'To save a value you write **the name first** and then the value: `saludo = \'hola\'`. Only a variable name can go to the left of the `=`.'));
    if (/Maybe you meant '==' or ':=' instead of '='|cannot assign to/.test(mensaje)) return r(tr('`=` en lugar de `==`', '`=` instead of `==`'), tr('Para **comparar** se usa `==`. Un solo `=` sirve para **guardar** un valor en una variable.', 'To **compare** you use `==`. A single `=` **saves** a value in a variable.'));
    if (/Perhaps you forgot a comma/.test(mensaje)) {
      if (/\(/.test(texto) && !/['"]/.test(texto))
        return r(tr('¿Falta poner el texto entre comillas?', 'Does the text need quotes?'), tr('Un texto va **entre comillas**: `print(\'Hola Mundo\')`. Sin comillas, Python cree que son nombres de variables. Si son variables, sepáralas con comas: `print(nombre, edad)`.', "Text goes **in quotes**: `print('Hola Mundo')`. Without quotes, Python thinks they are variable names. If they are variables, separate them with commas: `print(nombre, edad)`."));
      return r(tr('¿Falta una coma?', 'Is a comma missing?'), tr('Cada cosa que pasas a `print()` (o a otra función) va separada por una coma: `print(\'Edad:\', edad)`.', "Each thing you pass to `print()` (or to another function) is separated by a comma: `print('Edad:', edad)`."));
    }
    if (/Missing parentheses in call to 'print'/.test(mensaje)) return r(tr('`print` necesita paréntesis', '`print` needs brackets'), tr('Se escribe `print(\'hola\')`, con paréntesis.', "You write `print('hola')`, with brackets."));
    if (/invalid (decimal|imaginary) literal/.test(mensaje) && /\d(\.\d+)?i\b/.test(sinTextos(texto)))
      return r(tr('Los complejos se escriben con `j`', 'Complex numbers are written with `j`'), tr('En Python, la parte imaginaria de un número complejo lleva una `j`, no una `i`: `3+5j`.', 'In Python, the imaginary part of a complex number has a `j`, not an `i`: `3+5j`.'));
    if (/invalid decimal literal/.test(mensaje)) return r(tr('Nombre o número mal escrito', 'A name or number is written incorrectly'), tr('Un nombre de variable no puede empezar por un número, y los decimales se escriben con punto: `3.5`.', "A variable name can't start with a number, and decimals are written with a point: `3.5`."));
    if (/'return' outside function/.test(mensaje)) return r(tr('`return` fuera de una función', '`return` outside a function'), tr('`return` solo puede ir dentro de un `def` (con sangría).', '`return` can only go inside a `def` (indented).'));
    if (/expected 'except' or 'finally'/.test(mensaje)) return r(tr('Falta el `except`', 'The `except` is missing'), tr('Un `try:` siempre va seguido de un `except …:` (con la misma sangría que el `try`).', 'A `try:` is always followed by an `except …:` (with the same indentation as the `try`).'));
    if (/invalid character/.test(mensaje)) return r(tr('Carácter raro', 'Strange character'), tr('Hay un símbolo que Python no entiende (a veces unas comillas “curvas” copiadas de un documento). Usa las comillas normales del teclado.', "There's a symbol Python doesn't understand (sometimes “curly” quotes copied from a document). Use the normal quotes on your keyboard."));
    if (/^\s*[A-Za-z_À-ÿ][\wÀ-ÿ]*(\s+[\wÀ-ÿ]+)+\s*=(?!=)/.test(texto))
      return r(tr('Un nombre de variable no puede llevar espacios', "A variable name can't have spaces"), tr('Une las palabras con un guion bajo: `mi_nombre = \'Ana\'` en lugar de `mi nombre = …`.', "Join the words with an underscore: `mi_nombre = 'Ana'` instead of `mi nombre = …`."));
    if (/^\s*[A-Za-zÀ-ÿ¿¡][\wÀ-ÿ\s,.;:¿?¡!]*$/.test(texto) && /\S\s+\S/.test(texto))
      return r(tr('¿Es un comentario o un texto?', 'Is it a comment or some text?'), tr('Esta línea parece una frase, y Python la intenta leer como código. Si es una **explicación**, empieza la línea con `#`. Si quieres **mostrarla**, ponla entre comillas dentro de un `print(\'…\')`.', "This line looks like a sentence, and Python tries to read it as code. If it's an **explanation**, start the line with `#`. If you want to **show** it, put it in quotes inside a `print('…')`."));
    if ((m = sinTextos(texto).match(/[$?@]|!(?!=)/)))
      return r(tr(`Un \`${m[0]}\` fuera de las comillas`, `A \`${m[0]}\` outside the quotes`), tr(`Un símbolo como \`${m[0]}\` solo puede ir **dentro de un texto**, entre comillas.${/split\s*\(/.test(texto) ? ` Si es el separador de un \`split\`, se escribe así: \`a.split("${m[0]}")\`.` : ''}`, `A symbol such as \`${m[0]}\` can only go **inside text**, in quotes.${/split\s*\(/.test(texto) ? ` If it's the separator for a \`split\`, you write it like this: \`a.split("${m[0]}")\`.` : ''}`));
    if (/\bprint\s*\(/.test(texto))
      return r(tr('Error de sintaxis en el `print`', 'Syntax error in the `print`'), tr('Revisa esta línea: los textos van **entre comillas** y cada cosa que muestras va separada por una **coma**: `print(\'Tengo\', edad, \'años\')`.', "Check this line: text goes **in quotes** and each thing you show is separated by a **comma**: `print('Tengo', edad, 'años')`."));
    return r(tr('Error de sintaxis', 'Syntax error'), tr('Python no entiende cómo está escrita esta línea. Revisa comillas, paréntesis, comas y los `:` del final.', "Python doesn't understand how this line is written. Check the quotes, brackets, commas and the `:` at the end."));
  }

  if (clase === 'UnboundLocalError' && (m = mensaje.match(/local variable '(\w+)'/)))
    return r(tr(`\`${m[1]}\` todavía no tiene valor`, `\`${m[1]}\` has no value yet`), tr(`Dentro de la función usas \`${m[1]}\` antes de darle un valor. Si es un contador o una suma, créalo **dentro** de la función y antes del bucle: \`${m[1]} = 0\`. Y si se crea en un \`if\`, comprueba que siempre se cumple alguna de las ramas.`, `Inside the function you use \`${m[1]}\` before giving it a value. If it's a counter or a sum, create it **inside** the function and before the loop: \`${m[1]} = 0\`. And if it's created in an \`if\`, check that one of the branches is always met.`));

  if (['TypeError', 'AttributeError'].includes(clase)) {
    // Una función sin return, o usada sin paréntesis (PY-8)
    const muda = funciones.find((f) => !f.devuelve);
    if (muda && /NoneType/.test(mensaje)) return r(tr(`\`${muda.nombre}\` no devuelve nada`, `\`${muda.nombre}\` returns nothing`), sinReturn(muda.nombre));
    if (/['"]function['"]/.test(mensaje))
      return r(tr('Faltan los paréntesis de la función', 'The function is missing its brackets'), tr('Has escrito el nombre de una función sin paréntesis: así la nombras, pero no la ejecutas. Para usar su resultado: `nombre_funcion(…)`, con sus datos dentro.', "You wrote a function's name without brackets: that names it but doesn't run it. To use its result: `function_name(…)`, with its data inside."));
  }

  if (clase === 'TypeError') {
    // Textos con huecos: %s, %d (PY-8)
    if (/%d format/.test(mensaje))
      return r(tr('`%d` es para números', '`%d` is for numbers'), tr('En ese hueco has puesto un texto. `%d` espera un número y `%s`, un texto. Con un f-string no tienes que indicar el tipo: `f"Tengo {edad} años"`.', 'You put text in that slot. `%d` expects a number and `%s`, text. With an f-string you don\'t have to give the type: `f"Tengo {edad} años"`.'));
    if (/(not enough|not all) arguments (for|converted during)/.test(mensaje))
      return r(tr('No cuadran los huecos y los datos', "The slots and the values don't match up"), tr('Tiene que haber un dato por cada `%s` o `%d`, en el mismo orden y entre paréntesis: `"Soy %s y tengo %d años" % (nombre, edad)`.', 'There has to be one value per `%s` or `%d`, in the same order and in brackets: `"Soy %s y tengo %d años" % (nombre, edad)`.'));
    if ((m = mensaje.match(/can only concatenate str \(not "(\w+)"\) to str/))) {
      if (m[1] === 'type') return r(tr('Texto + `type()`', 'Text + `type()`'), tr('Lo que da `type()` no es un texto, así que no se puede juntar con `+`. Sepáralo con una coma en el `print`: `print(\'El tipo es:\', type(a))`.', "What `type()` gives isn't text, so it can't be joined with `+`. Separate it with a comma in the `print`: `print('El tipo es:', type(a))`."));
      if (/method/.test(m[1])) return r(tr('Faltan los paréntesis del método', 'The method is missing its brackets'), tr('Has escrito un método sin paréntesis (por ejemplo `texto.lower`), y así no se ejecuta. Añade `()`: `texto.lower()`.', "You wrote a method without brackets (for example `texto.lower`), so it doesn't run. Add `()`: `texto.lower()`."));
      if (NUMEROS.includes(m[1]))
        return r(tr('Texto + número', 'Text + number'), tr(`No se puede juntar un texto con ${tipo(m[1])} usando \`+\`. Para juntarlos como texto, convierte el número con \`str()\`: \`'Total: ' + str(total)\`, o sepáralos con una coma en el \`print\`. Si el texto es un número (como lo que da \`input()\`) y quieres **sumar**, conviértelo con \`int()\` o \`float()\`.`, `Text can't be joined to ${tipo(m[1])} using \`+\`. To join them as text, convert the number with \`str()\`: \`'Total: ' + str(total)\`, or separate them with a comma in the \`print\`. If the text is a number (like what \`input()\` gives) and you want to **add**, convert it with \`int()\` or \`float()\`.`));
      return r(tr(`Texto + ${tipo(m[1])}`, `Text + ${tipo(m[1])}`), tr(`Con \`+\` solo se juntan textos con textos, y aquí hay ${tipo(m[1])}. Sepáralos con una coma en el \`print\`.`, `\`+\` only joins text with text, and here there is ${tipo(m[1])}. Separate them with a comma in the \`print\`.`));
    }
    if ((m = mensaje.match(/unsupported operand type\(s\) for (.+?): '(\w+)' and '(\w+)'/))) {
      // Dos filtros de texto sin paréntesis: 'x' | t['d'] junta un texto con una columna entera (PY-11)
      if (/^r?[&|]$/.test(m[1]) && [m[2], m[3]].some((t) => /Array$|^Series$/.test(t))) return r(...SIN_PARENTESIS());
      if ([m[2], m[3]].includes('str') && [m[2], m[3]].some((t) => NUMEROS.includes(t)))
        return r(tr(`\`${m[1]}\` entre un número y un texto`, `\`${m[1]}\` between a number and text`), tr(`Uno de los dos datos es un **texto**, aunque dentro haya un número (como \`"1994"\`, o lo que da \`input()\`). Conviértelo antes con \`int()\` o \`float()\`: \`2026 - int(anio)\`.${m[1] === '+' ? ' Si lo que quieres es juntar textos, convierte el número con `str()`.' : ''}`, `One of the two values is **text**, even if there's a number inside (like \`"1994"\`, or what \`input()\` gives). Convert it first with \`int()\` or \`float()\`: \`2026 - int(anio)\`.${m[1] === '+' ? ' If what you want is to join text, convert the number with `str()`.' : ''}`));
      // Dos listas, o una lista y un número, como si fueran arrays (PY-14)
      if ([m[2], m[3]].includes('list') && [m[2], m[3]].every((t) => t === 'list' || NUMEROS.includes(t)))
        return r(tr('Una lista no hace cuentas con sus números', "A list doesn't do sums with its numbers"), tr(`\`${m[1]}\` no funciona con listas. Conviértela antes en un array de NumPy, que calcula con todos los números a la vez: \`np.array(lista)\`. Sin NumPy, hay que recorrerla con un \`for\`.`, `\`${m[1]}\` doesn't work with lists. Convert it first into a NumPy array, which works with all the numbers at once: \`np.array(lista)\`. Without NumPy, you have to go through it with a \`for\`.`));
      return r(tr(`No se puede hacer \`${m[1]}\` con esos tipos`, `You can't do \`${m[1]}\` with those types`), tr(`Estás operando ${tipo(m[2])} con ${tipo(m[3])}. ${m[1] === '-' && m[2] === 'str' && m[3] === 'str' ? 'Si son números, conviértelos antes con `float()`. Si son **fechas**, con `datetime.strptime(texto, "%d/%m/%Y")`.' : 'Convierte antes el dato: `int()`, `float()` o `str()`.'}`, `You are combining ${tipo(m[2])} with ${tipo(m[3])}. ${m[1] === '-' && m[2] === 'str' && m[3] === 'str' ? 'If they are numbers, convert them first with `float()`. If they are **dates**, with `datetime.strptime(texto, "%d/%m/%Y")`.' : 'Convert the value first: `int()`, `float()` or `str()`.'}`));
    }
    if ((m = mensaje.match(/can't multiply sequence by non-int of type '(\w+)'/)))
      return r(tr('Un texto multiplicado', 'Text being multiplied'), tr(`\`*\` con un texto lo **repite** (\`"ab" * 2\` da \`"abab"\`), así que solo acepta un número entero, y aquí hay ${tipo(m[1])}. ¿El número está guardado como texto (entre comillas, o venía de \`input()\`)? Conviértelo antes con \`int()\` o \`float()\`.`, `\`*\` with text **repeats** it (\`"ab" * 2\` gives \`"abab"\`), so it only accepts a whole number, and here there is ${tipo(m[1])}. Is the number saved as text (in quotes, or from \`input()\`)? Convert it first with \`int()\` or \`float()\`.`));
    if (/type\(\) takes 1 or 3 arguments/.test(mensaje))
      return r(tr('`type()` recibe un solo dato', '`type()` takes a single value'), tr('Se escribe con **un** dato dentro de los paréntesis: `print(type(edad))`. Para preguntar si es de un tipo concreto, usa `isinstance(edad, int)`.', "You write it with **one** value inside the brackets: `print(type(edad))`. To ask whether it's a particular type, use `isinstance(edad, int)`."));
    if (/isinstance\(\) arg 2 must be a type/.test(mensaje))
      return r(tr('El tipo va sin comillas', 'The type goes without quotes'), tr('El segundo dato de `isinstance` es el tipo tal cual, **sin comillas**: `isinstance(edad, int)`, no `isinstance(edad, \'int\')`.', "The second value in `isinstance` is the type as it is, **without quotes**: `isinstance(edad, int)`, not `isinstance(edad, 'int')`."));
    if (/isinstance expected 2 arguments/.test(mensaje))
      return r(tr('`isinstance()` necesita dos datos', '`isinstance()` needs two values'), tr('El dato y el tipo, separados por una coma: `isinstance(edad, int)`. Si solo quieres saber el tipo, usa `type(edad)`.', 'The value and the type, separated by a comma: `isinstance(edad, int)`. If you just want to know the type, use `type(edad)`.'));
    if (/'float' object is not callable/.test(mensaje) && /\.(real|imag)\s*\(/.test(texto))
      return r(tr('`.real` y `.imag` van sin paréntesis', '`.real` and `.imag` go without brackets'), tr('Son datos del número complejo, no métodos: se escriben `z.real` y `z.imag`, sin `()`.', 'They are values of the complex number, not methods: you write `z.real` and `z.imag`, without `()`.'));
    if (/'NoneType' object|type 'NoneType'|and 'NoneType'|'NoneType' and/.test(mensaje))
      return r(tr('Esa variable vale `None` (nada)', 'That variable is `None` (nothing)'), (/not supported between/.test(mensaje) ? tr('Un `None` no se puede comparar con un número. Si es un **hueco de tus datos**, pregunta antes: `if x != None and x > 10:`. Y si no esperabas ningún hueco: ', "`None` can't be compared with a number. If it's a **gap in your data**, ask first: `if x != None and x > 10:`. And if you weren't expecting any gap: ") : '') + porQueNone(codigo));
    if ((m = mensaje.match(/argument of type '(\w+)' is not (?:a container or )?iterable/)))
      return r(tr('`in` busca dentro de varios datos', '`in` looks inside several values'), tr(`A la derecha de \`in\` va algo con varios elementos (una lista, una tupla, un diccionario o un texto), y aquí hay ${tipo(m[1])}. Para comparar dos valores sueltos se usa \`==\`.`, `To the right of \`in\` goes something with several items (a list, a tuple, a dictionary or text), and here there is ${tipo(m[1])}. To compare two single values you use \`==\`.`));
    if ((m = mensaje.match(/'in <string>' requires string as left operand, not (\w+)/)))
      return r(tr('Dentro de un texto solo se buscan textos', 'You can only look for text inside text'), tr(`A la izquierda de \`in\` hay ${tipo(m[1])} y a la derecha, un texto. Pon el dato entre comillas o conviértelo con \`str()\`: \`str(5) in '125'\`.`, `To the left of \`in\` there is ${tipo(m[1])} and to the right, text. Put the value in quotes or convert it with \`str()\`: \`str(5) in '125'\`.`));
    if ((m = mensaje.match(/print\(\) got an unexpected keyword argument '(\w+)'/)))
      return r(tr('`=` en lugar de `==`', '`=` instead of `==`'), tr(`Dentro del \`print\` has escrito \`${m[1]} = …\`. Para **comparar** se usa \`==\`: \`print(${m[1]} == …)\`. Si querías guardar un valor, hazlo antes, en su propia línea.`, `Inside the \`print\` you wrote \`${m[1]} = …\`. To **compare** you use \`==\`: \`print(${m[1]} == …)\`. If you wanted to save a value, do it before, on its own line.`));
    if ((m = mensaje.match(/'(builtin_function_or_method|method)' object is not subscriptable/)))
      return r(tr('Faltan los paréntesis del método', 'The method is missing its brackets'), tr('Has guardado el método sin ejecutarlo (por ejemplo `frase.split`, sin paréntesis), y no tiene posiciones. Escríbelo con paréntesis: `palabras = frase.split()`.', 'You saved the method without running it (for example `frase.split`, without brackets), and it has no positions. Write it with brackets: `palabras = frase.split()`.'));
    const pisada = (texto.match(/(\w+)\s*\(/g) ?? []).map((x) => x.replace(/\s*\($/, '')).find((n) => nombres.includes(n) && INTEGRADAS.includes(n));
    if (/object is not callable/.test(mensaje) && pisada)
      return r(tr(`\`${pisada}\` ya no es una función`, `\`${pisada}\` is no longer a function`), tr(`Más arriba has guardado un valor en \`${pisada}\` (con \`${pisada} = …\`), y ahora \`${pisada}\` es una variable, no la función. Borra esa línea (o usa otro nombre de variable) y llama a la función con paréntesis: \`${pisada}(…)\`.`, `Further up you saved a value in \`${pisada}\` (with \`${pisada} = …\`), and now \`${pisada}\` is a variable, not the function. Delete that line (or use another variable name) and call the function with brackets: \`${pisada}(…)\`.`));
    if (/object is not callable/.test(mensaje) && (m = texto.match(/\.(shape|columns|index|values|dtypes?)\s*\(/)))
      return r(tr(`\`.${m[1]}\` va sin paréntesis`, `\`.${m[1]}\` goes without brackets`), tr(`\`${m[1]}\` es un **dato** de la tabla, no una acción: se escribe \`df.${m[1]}\`. Los paréntesis son para lo que hace algo, como \`df.head()\`.`, `\`${m[1]}\` is a **property** of the table, not an action: you write \`df.${m[1]}\`. Brackets are for things that do something, such as \`df.head()\`.`));
    if (/'str' object is not callable/.test(mensaje))
      return r(tr('Para leer una posición se usan corchetes', 'To read a position you use square brackets'), tr('Has puesto paréntesis detrás de un texto, como si fuera una función. Para leer una letra o un trozo se usan **corchetes**: `frase[0]`, `frase[0:4]`.', 'You put round brackets after some text, as if it were a function. To read one letter or a piece you use **square brackets**: `frase[0]`, `frase[0:4]`.'));
    if (/'module' object is not callable/.test(mensaje))
      return r(tr('Un módulo no se llama con paréntesis', "You can't call a module with brackets"), tr('Un módulo es una caja con funciones dentro: hay que decir **cuál** quieres, con un punto. Con `import datetime`, una fecha se crea así: `datetime.date(2026, 5, 29)`.', 'A module is a box with functions inside: you have to say **which one** you want, with a dot. With `import datetime`, a date is created like this: `datetime.date(2026, 5, 29)`.'));
    if ((m = mensaje.match(/'(\w+)' object is not callable/)))
      return r(tr('Eso no es una función', "That isn't a function"), tr(`Estás usando ${tipo(m[1])} con paréntesis, como si fuera una función. ¿Has llamado a una variable igual que una función (por ejemplo \`sum = 5\`)?`, `You are using ${tipo(m[1])} with brackets, as if it were a function. Did you give a variable the same name as a function (for example \`sum = 5\`)?`));
    if ((m = mensaje.match(/(\w+)\(\) missing (\d+) required positional arguments?: (.+)/)))
      return r(tr('Faltan datos al llamar a la función', 'Values are missing when calling the function'), tr(`A \`${m[1]}()\` le falta${m[2] === '1' ? '' : 'n'} ${m[3].replace(/'/g, '`')}. Pásale todos los datos que pide su \`def\`.`, `\`${m[1]}()\` is missing ${m[3].replace(/'/g, '`')}. Pass it all the values its \`def\` asks for.`));
    if ((m = mensaje.match(/(\w+)\(\) takes (\d+) positional arguments? but (\d+) (?:was|were) given/)))
      return r(tr('Demasiados datos para la función', 'Too many values for the function'), tr(`\`${m[1]}()\` recibe ${m[2]} y le has pasado ${m[3]}. Revisa su \`def\`.`, `\`${m[1]}()\` takes ${m[2]} and you passed it ${m[3]}. Check its \`def\`.`));
    if ((m = mensaje.match(/'(\w+)' object does not support item assignment/)))
      return r(tr('No se puede modificar', "It can't be changed"), m[1] === 'str' ? tr('Un texto no se puede cambiar letra a letra: crea un texto nuevo.', "Text can't be changed letter by letter: create a new text.") : m[1] === 'tuple' ? tr('Las tuplas no se pueden modificar (son inmutables). Si necesitas cambiarla, usa una lista.', "Tuples can't be changed (they are immutable). If you need to change it, use a list.") : tr(`${tipo(m[1])} no se puede modificar así.`, `${tipo(m[1])} can't be changed like this.`));
    if ((m = mensaje.match(/object of type '(\w+)' has no len\(\)/)))
      return r(tr('`len()` no funciona con eso', "`len()` doesn't work with that"), tr(`\`len()\` cuenta elementos de textos, listas o diccionarios, pero le has pasado ${tipo(m[1])}.`, `\`len()\` counts the items in text, lists or dictionaries, but you gave it ${tipo(m[1])}.`));
    if (/not supported between instances of .*timedelta/.test(mensaje))
      return r(tr('Falta el `.days`', 'The `.days` is missing'), tr('Al restar dos fechas sale una **duración**, no un número, y no se puede comparar con uno. Quédate con los días: `(fin - inicio).days`.', "Subtracting two dates gives a **duration**, not a number, and it can't be compared with one. Keep just the days: `(fin - inicio).days`."));
    // Una lista comparada con un número, como si fuera un array (PY-14)
    if ((m = mensaje.match(/'(.+?)' not supported between instances of '(\w+)' and '(\w+)'/)) && [m[2], m[3]].includes('list') && [m[2], m[3]].some((t) => NUMEROS.includes(t)))
      return r(tr('Una lista no se compara de golpe', "A list can't be compared all at once"), tr(`\`${m[1]}\` compara dos números, y aquí hay una lista entera. Puedes recorrerla con un \`for\` y comparar cada elemento, o convertirla en un array de NumPy, que sí los compara todos a la vez: \`np.array(lista) ${m[1]} 10\`.`, `\`${m[1]}\` compares two numbers, and here there is a whole list. You can go through it with a \`for\` and compare each item, or turn it into a NumPy array, which does compare them all at once: \`np.array(lista) ${m[1]} 10\`.`));
    if ((m = mensaje.match(/'(.+?)' not supported between instances of '(\w+)' and '(\w+)'/)))
      return r(tr('No se pueden comparar', "They can't be compared"), tr(`No se puede usar \`${m[1]}\` entre ${tipo(m[2])} y ${tipo(m[3])}. ¿Hay que convertir un texto a número con \`int()\`?`, `You can't use \`${m[1]}\` between ${tipo(m[2])} and ${tipo(m[3])}. Do you need to turn text into a number with \`int()\`?`));
    if (/string indices must be integers/.test(mensaje))
      return r(tr('La posición tiene que ser un número entero', 'The position has to be a whole number'), tr('Para leer una letra de un texto se pone su posición con un número entero: `texto[0]`, `texto[0:4]`. Si la tienes en un texto o en un decimal, conviértela con `int()`.', "To read one letter of a text you give its position as a whole number: `texto[0]`, `texto[0:4]`. If you have it as text or as a decimal, convert it with `int()`."));
    if ((m = mensaje.match(/(list|tuple) indices must be integers/)))
      return r(tr('La posición tiene que ser un número', 'The position has to be a number'), tr('Para leer de una lista se usa la posición: `lista[0]`. Si quieres buscar por nombre, necesitas un diccionario.', 'To read from a list you use the position: `lista[0]`. If you want to look things up by name, you need a dictionary.'));
    // range() con una lista, un texto o un decimal, y dos variables para un solo dato (PY-7)
    if (/\brange\s*\(/.test(texto) && (m = mensaje.match(/'(\w+)' object cannot be interpreted as an integer/)))
      return r(tr('`range()` necesita números enteros', '`range()` needs whole numbers'), tr(`Le has dado ${tipo(m[1])}. ${m[1] === 'float' ? 'Una división con `/` siempre da un decimal: usa `//` o convierte con `int()`.' : m[1] === 'str' ? 'Si dentro hay un número, conviértelo antes con `int()`.' : 'Para tener las **posiciones** de una lista: `range(len(lista))`. Si solo quieres sus elementos, no hace falta `range`: `for x in lista:`.'}`, `You gave it ${tipo(m[1])}. ${m[1] === 'float' ? 'Dividing with `/` always gives a decimal: use `//` or convert with `int()`.' : m[1] === 'str' ? "If there's a number inside, convert it first with `int()`." : "To get the **positions** of a list: `range(len(lista))`. If you just want its items, you don't need `range`: `for x in lista:`."}`));
    if ((m = mensaje.match(/cannot unpack non-iterable (\w+) object/)) && /\bfor\b/.test(texto))
      return r(tr('En cada vuelta hay un solo dato', 'Each pass gives a single value'), tr(`Entre \`for\` e \`in\` has puesto varias variables, pero en cada vuelta sale un solo dato (${tipo(m[1])}). ${VARIOS_POR_VUELTA()}`, `Between \`for\` and \`in\` you put several variables, but each pass gives a single value (${tipo(m[1])}). ${VARIOS_POR_VUELTA()}`));
    // Dos variables para una función que solo devuelve un dato (PY-8)
    if ((m = mensaje.match(/cannot unpack non-iterable (\w+) object/)))
      return r(tr('Solo llega un dato', 'Only one value arrives'), tr(`A la izquierda del \`=\` hay varias variables, pero a la derecha solo hay ${tipo(m[1])}. Si viene de una función, tiene que devolver todo en **el mismo** \`return\`, separado por comas: \`return total, media\`. Con dos \`return\` seguidos, solo se ejecuta el primero.`, `There are several variables to the left of the \`=\`, but on the right there is only ${tipo(m[1])}. If it comes from a function, it has to return everything in **the same** \`return\`, separated by commas: \`return total, media\`. With two \`return\`s in a row, only the first one runs.`));
    if ((m = mensaje.match(/'(\w+)' object is not iterable/)))
      return r(tr('No se puede recorrer', "It can't be looped over"), tr(`\`for\` necesita algo con varios elementos (lista, texto, \`range()\`…), pero le has dado ${tipo(m[1])}.`, `\`for\` needs something with several items (a list, text, \`range()\`…), but you gave it ${tipo(m[1])}.`));
    if ((m = mensaje.match(/'(\w+)' object is not subscriptable/)))
      return r(tr('No se puede usar `[ ]` aquí', "You can't use `[ ]` here"), tr(`${tipo(m[1])[0].toUpperCase() + tipo(m[1]).slice(1)} no tiene posiciones: \`[ ]\` sirve para textos, listas y diccionarios.`, `${mayuscula(tipo(m[1]))} has no positions: \`[ ]\` works with text, lists and dictionaries.`));
    // Ordenar una Serie como si fuera una tabla (PY-12)
    if (/Series\.sort_values\(\) got an unexpected keyword argument 'by'/.test(mensaje))
      return r(tr('Una Serie se ordena sin `by`', 'A Series is sorted without `by`'), tr('`by` dice **por qué columna** ordenar, y eso solo hace falta en una tabla. Al agrupar y calcular una sola cosa, lo que sale es una **Serie**, que tiene una única columna de datos: `serie.sort_values(ascending=False)`.', '`by` says **which column** to sort by, and that is only needed in a table. When you group and work out a single thing, what comes out is a **Series**, which has a single column of data: `serie.sort_values(ascending=False)`.'));
    // Dos condiciones unidas con & o | sin paréntesis (PY-11)
    if (/Cannot perform 'r?(and|or)_'|unsupported operation|operation '?r?(and|or)_/.test(mensaje) && /[&|]/.test(sinTextos(texto))) return r(...SIN_PARENTESIS());
    // isin con un solo texto (PY-15)
    if (/only list-like objects are allowed to be passed to isin/.test(mensaje))
      return r(tr('`isin` necesita una lista', '`isin` needs a list'), tr('Pregunta si cada valor está **en una lista**, así que lleva corchetes aunque solo busques uno: `df[df["tipo"].isin(["Games", "Tech"])]`.', 'It asks whether each value is **in a list**, so it needs square brackets even if you are only looking for one: `df[df["tipo"].isin(["Games", "Tech"])]`.'));
    return r(tr('Tipos que no encajan (TypeError)', "Types that don't fit together (TypeError)"), tr('Estás usando un dato de un tipo que esta operación no acepta. Comprueba los tipos con `type()`.', "You are using a value of a type this operation doesn't accept. Check the types with `type()`."));
  }

  if (clase === 'ValueError') {
    if ((m = mensaje.match(/invalid literal for int\(\) with base 10: (.+)/))) {
      const dentro = m[1].slice(1, -1).trim();
      if (!dentro) return r(tr('No es un número entero', "It isn't a whole number"), tr('El texto está vacío (`\'\'`): no hay ningún número que convertir.', "The text is empty (`''`): there's no number to convert."));
      if (/^-?\d*[.,]\d+$/.test(dentro))
        return r(tr('No es un número entero', "It isn't a whole number"), tr(`\`int()\` solo convierte textos que son un número **entero**, y ${m[1]} lleva decimales. Para eso está \`float()\`${dentro.includes(',') ? ', y los decimales se escriben con punto: `"8.5"`' : `: \`float(${m[1]})\``}.`, `\`int()\` only converts text that is a **whole** number, and ${m[1]} has decimals. That's what \`float()\` is for${dentro.includes(',') ? ', and decimals are written with a point: `"8.5"`' : `: \`float(${m[1]})\``}.`));
      return r(tr('No es un número entero', "It isn't a whole number"), tr(`\`int()\` solo convierte textos que son un número entero, como \`"23"\`, y ${m[1]} no lo es. ¿Es el dato que tocaba?`, `\`int()\` only converts text that is a whole number, such as \`"23"\`, and ${m[1]} isn't one. Is it the value you meant to use?`));
    }
    if (/could not convert string to float: ''/.test(mensaje))
      return r(tr('No es un número', "It isn't a number"), tr('El texto está **vacío** (`""`). Si vienes de un `re.sub` o un `replace`, en esa fila no había ninguna cifra (un `"?"`, por ejemplo): ahí toca un hueco, `np.nan`.', 'The text is **empty** (`""`). If it comes from a `re.sub` or a `replace`, that row had no digits (a `"?"`, for example): it should be a gap, `np.nan`.'));
    if ((m = mensaje.match(/could not convert string to float: ('[^\d']*')/)))
      return r(tr('No es un número', "It isn't a number"), tr(`En ${m[1]} no hay ninguna cifra. Si es una forma de decir "no lo sé", cámbialo antes por un hueco: \`df["x"].replace(${m[1].replace(/'/g, '"')}, np.nan)\`. Si sale de un patrón con el punto dentro, como \`[0-9.]+\`, ha cogido un punto suelto.`, `There are no digits in ${m[1]}. If it's a way of saying "I don't know", change it to a gap first: \`df["x"].replace(${m[1].replace(/'/g, '"')}, np.nan)\`. If it comes from a pattern with the point inside, such as \`[0-9.]+\`, it has picked up a loose point.`));
    if ((m = mensaje.match(/could not convert string to float: (.+)/)))
      return r(tr('No es un número', "It isn't a number"), tr(`\`float()\` no puede convertir ${m[1]} en un número. ${/[^\d.,\s'"-]/.test(m[1]) ? 'Dentro hay algo que no es una cifra: quítalo antes, por ejemplo con `.replace("k", "")`. En una columna entera, `.str.replace("k", "")`.' : '¿Lleva coma en lugar de punto?'}`, `\`float()\` can't turn ${m[1]} into a number. ${/[^\d.,\s'"-]/.test(m[1]) ? "There's something inside that isn't a digit: remove it first, for example with `.replace(\"k\", \"\")`. For a whole column, `.str.replace(\"k\", \"\")`." : 'Does it have a comma instead of a point?'}`));
    if ((m = mensaje.match(/(not enough|too many) values to unpack \(expected (\d+), got (\d+)\)/)) && /split\s*\(/.test(texto)) {
      if (m[3] === '1')
        return r(tr('El separador no está en el texto', "The separator isn't in the text"), tr(`\`split\` no encuentra el separador, así que da **un solo trozo** (el texto entero) y no llega para las ${m[2]} variables de la izquierda. Comprueba que el separador está escrito igual que en el texto: \`"Yann@Lecun".split("@")\` da dos trozos.`, `\`split\` can't find the separator, so it gives **a single piece** (the whole text), which isn't enough for the ${m[2]} variables on the left. Check that the separator is written the same as in the text: \`"Yann@Lecun".split("@")\` gives two pieces.`));
      return r(tr('No cuadran los trozos con las variables', "The pieces and the variables don't match up"), tr(`\`split\` da ${m[3]} trozos y a la izquierda del \`=\` hay ${m[2]} variables: tiene que haber una variable por trozo.`, `\`split\` gives ${m[3]} pieces and there are ${m[2]} variables to the left of the \`=\`: there has to be one variable per piece.`));
    }
    if (/values to unpack/.test(mensaje) && /\bfor\b.*,.*\bin\b/.test(sinTextos(texto))) {
      if (/\benumerate\s*\(\s*zip\s*\(/.test(texto))
        return r(tr('Con `enumerate` y `zip` juntos hacen falta paréntesis', 'With `enumerate` and `zip` together you need brackets'), tr('`enumerate` da dos cosas en cada vuelta: la posición y lo que venga de `zip`, todo junto. Por eso lo de `zip` va **entre paréntesis**: `for i, (a, b) in enumerate(zip(lista_a, lista_b)):`.', '`enumerate` gives two things on each pass: the position and whatever comes from `zip`, all together. That\'s why the `zip` part goes **in brackets**: `for i, (a, b) in enumerate(zip(lista_a, lista_b)):`.'));
      if (/\b(enumerate|zip|items)\s*\(/.test(texto))
        return r(tr('No cuadran las variables del `for`', "The variables in the `for` don't match up"), tr('Entre `for` e `in` va una variable por cada dato de la vuelta: `enumerate` y `.items()` dan **2**, y `zip` da **uno por cada lista** que le pasas.', 'Between `for` and `in` goes one variable per value in each pass: `enumerate` and `.items()` give **2**, and `zip` gives **one per list** you pass it.'));
      return r(tr('En cada vuelta hay un solo dato', 'Each pass gives a single value'), tr(`Entre \`for\` e \`in\` has puesto varias variables, y Python ha intentado repartir entre ellas un solo elemento. ${VARIOS_POR_VUELTA()}`, `Between \`for\` and \`in\` you put several variables, and Python tried to share a single item between them. ${VARIOS_POR_VUELTA()}`));
    }
    if (/too many values to unpack|not enough values to unpack/.test(mensaje))
      return r(tr('No cuadra el número de variables', "The number of variables doesn't match"), tr('A la izquierda del `=` hay un número de variables distinto al de valores de la derecha.', "The number of variables to the left of the `=` isn't the same as the number of values on the right."));
    // Crear y usar un DataFrame (PY-10)
    if (/All arrays must be of the same length/.test(mensaje))
      return r(tr('Las columnas no tienen el mismo número de datos', "The columns don't have the same number of values"), tr('En una tabla, todas las columnas tienen las **mismas filas**, y aquí hay alguna lista más corta que otra. Cuéntalas con `len()`. Si falta un dato, pon `None` **en su sitio**: si lo pones al final, los demás cambian de fila.', 'In a table every column has the **same rows**, and here one list is shorter than another. Count them with `len()`. If a value is missing, put `None` **in its place**: if you put it at the end, the others move to a different row.'));
    if ((m = mensaje.match(/(\d+) columns passed, passed data had (\d+) columns/)))
      return r(tr('No cuadran los nombres y las columnas', "The names and the columns don't match up"), tr(`En \`columns\` hay ${m[1]} ${m[1] === '1' ? 'nombre' : 'nombres'}, pero cada fila trae ${m[2]} ${m[2] === '1' ? 'dato' : 'datos'}. Tiene que haber un nombre por cada dato de la fila, en el mismo orden.`, `There ${m[1] === '1' ? 'is 1 name' : `are ${m[1]} names`} in \`columns\`, but each row has ${m[2]} ${m[2] === '1' ? 'value' : 'values'}. There has to be one name per value in the row, in the same order.`));
    // Filtrar con dos condiciones y seleccionar por posición (PY-11)
    if (/truth value of a Series is ambiguous/.test(mensaje) && (m = sinTextos(texto).match(/\b(and|or)\b/)))
      return r(tr(`En un filtro, \`${m[1]}\` se escribe \`${m[1] === 'and' ? '&' : '|'}\``, `In a filter, \`${m[1]}\` is written \`${m[1] === 'and' ? '&' : '|'}\``), tr(`\`${m[1]}\` sirve para una sola condición, y aquí hay una **por cada fila**. Para juntarlas se usa \`&\` (se cumplen las dos) o \`|\` (al menos una), con cada condición **entre paréntesis**: ${DOS_CONDICIONES}`, `\`${m[1]}\` works for a single condition, and here there is **one per row**. To join them use \`&\` (both are met) or \`|\` (at least one), with each condition **in brackets**: ${DOS_CONDICIONES}`));
    if (/truth value of a Series is ambiguous/.test(mensaje) && /[&|]/.test(sinTextos(texto))) return r(...SIN_PARENTESIS());
    if (/Location based indexing can only have/.test(mensaje))
      return r(tr('`iloc` solo entiende posiciones', '`iloc` only understands positions'), tr('`iloc` cuenta filas y columnas con **números**: `df.iloc[0, 1]`. Para usar el **nombre** de una columna, es `loc`: `df.loc[0, "ventas"]`.', '`iloc` counts rows and columns with **numbers**: `df.iloc[0, 1]`. To use the **name** of a column, it\'s `loc`: `df.loc[0, "ventas"]`.'));
    if ((m = mensaje.match(/truth value of a (DataFrame|Series) is ambiguous/)))
      return r(tr('Una tabla entera no es verdadera ni falsa', 'A whole table is neither true nor false'), tr(`Has usado ${m[1] === 'Series' ? 'una Serie' : 'un DataFrame'} como condición, y pandas compara **dato a dato**: no sale un solo \`True\` o \`False\`. Para saber si hay tabla, \`if df is not None:\`. Para saber si tiene filas, \`if df.shape[0] > 0:\`.`, `You used ${m[1] === 'Series' ? 'a Series' : 'a DataFrame'} as a condition, and pandas compares **value by value**: there isn't a single \`True\` or \`False\`. To know whether there is a table, \`if df is not None:\`. To know whether it has rows, \`if df.shape[0] > 0:\`.`));
    // Una columna == una lista (PY-15)
    if (/Lengths must match to compare/.test(mensaje))
      return r(tr('Una columna no se compara con una lista', "A column can't be compared with a list"), tr('`==` compara con **un** valor. Para saber si cada fila es uno de varios, se usa `isin`: `df[df["tipo"].isin(["Games", "Tech"])]`.', '`==` compares with **one** value. To know whether each row is one of several, use `isin`: `df[df["tipo"].isin(["Games", "Tech"])]`.'));
    return r(tr('Valor no válido (ValueError)', 'Invalid value (ValueError)'), mensaje);
  }

  if (clase === 'IndexError' && /Replacement index/.test(mensaje))
    return r(tr('No cuadran los huecos y los datos', "The slots and the values don't match up"), tr('En un `format()` tiene que haber un dato por cada `{}`, en el mismo orden: `"Soy {} y tengo {} años".format(nombre, edad)`.', 'A `format()` needs one value per `{}`, in the same order: `"Soy {} y tengo {} años".format(nombre, edad)`.'));
  if (clase === 'IndexError' && /string index/.test(mensaje))
    return r(tr('Esa posición no existe en el texto', "That position doesn't exist in the text"), tr('El texto no tiene tantas letras. Se cuenta desde **0**: en `"Hola"` las posiciones van de la 0 a la 3, y la 4 ya no existe.', "The text doesn't have that many letters. You count from **0**: in `\"Hola\"` the positions go from 0 to 3, and 4 doesn't exist."));
  if (clase === 'IndexError' && /list assignment index/.test(mensaje))
    return r(tr('Esa posición todavía no existe', "That position doesn't exist yet"), tr('Con `lista[5] = …` solo se **cambia** un elemento que ya está. Para **añadir** uno nuevo al final, usa `lista.append(…)`.', "`lista[5] = …` only **changes** an item that's already there. To **add** a new one at the end, use `lista.append(…)`."));
  // La primera fila de una tabla vacía (PY-11)
  if (clase === 'IndexError' && /positional indexer is out-of-bounds|out of bounds for axis 0 with size 0/.test(mensaje))
    return r(tr('Esa fila no existe', "That row doesn't exist"), tr('La tabla tiene menos filas de las que crees. Si viene de un **filtro**, puede que no haya dejado **ninguna**: míralo con `df.shape`. Suele ser el valor que buscas, escrito de otra forma (`"madrid"` y `"Madrid"` son distintos).', 'The table has fewer rows than you think. If it comes from a **filter**, it may have left **none**: check with `df.shape`. It\'s usually the value you are looking for, written another way (`"madrid"` and `"Madrid"` are different).'));
  // Un filtro de NumPy con más o menos True/False que números (PY-14)
  if (clase === 'IndexError' && (m = mensaje.match(/boolean index did not match.*size of axis is (\d+) but size of corresponding boolean axis is (\d+)/)))
    return r(tr('La condición y el array no tienen el mismo tamaño', "The condition and the array aren't the same size"), tr(`La condición tiene ${m[2]} respuestas (\`True\` o \`False\`) y lo que filtras, ${m[1]} datos: hace falta **una por dato**. Mira de qué array sale la condición. Si viene de un \`np.sum\` o un \`np.mean\`, revisa el \`axis\`.`, `The condition has ${m[2]} answers (\`True\` or \`False\`) and what you are filtering has ${m[1]} values: you need **one per value**. Check which array the condition comes from. If it comes from \`np.sum\` or \`np.mean\`, check the \`axis\`.`));
  if (clase === 'IndexError') return r(tr('Esa posición no existe', "That position doesn't exist"), tr('Intentas leer una posición que no está. Se empieza a contar en **0**, así que la última es `len(lista) - 1`.', "You are trying to read a position that isn't there. You start counting at **0**, so the last one is `len(lista) - 1`."));
  // Seleccionar columnas y filas de una tabla (PY-11)
  if (clase === 'KeyError' && (m = mensaje.match(/^\((['"].+)\)$/)) && /\[\s*['"\w]/.test(texto))
    return r(tr('Varias columnas van con doble corchete', 'Several columns need double square brackets'), tr(`Pandas ha buscado **una sola** columna que se llame \`${mensaje}\`. Para elegir varias se le da una **lista**, y la lista lleva sus propios corchetes: \`df[[${m[1].replace(/'/g, '"')}]]\`.`, `Pandas looked for **a single** column called \`${mensaje}\`. To choose several you give it a **list**, and the list has its own square brackets: \`df[[${m[1].replace(/'/g, '"')}]]\`.`));
  if (clase === 'KeyError' && (m = mensaje.match(/(\[[^[\]]*\]) not in index|None of \[Index\((\[[^[\]]*\])/)))
    return r(tr('Alguna de esas columnas no existe', "One of those columns doesn't exist"), tr(`En la tabla no hay ninguna columna ${(m[1] ?? m[2]).slice(1, -1).replace(/'/g, '`')}. Mira cómo se llaman de verdad con \`list(df.columns)\`: las mayúsculas y los espacios cuentan.`, `The table has no column ${(m[1] ?? m[2]).slice(1, -1).replace(/'/g, '`')}. See what they're really called with \`list(df.columns)\`: capitals and spaces count.`));
  if (clase === 'KeyError' && /^\d+$/.test(mensaje) && /\.loc\s*\[/.test(texto))
    return r(tr(`No hay ninguna fila con la etiqueta ${mensaje}`, `There's no row with the label ${mensaje}`), tr(`\`loc\` busca por **etiqueta**, y al filtrar cada fila conserva la suya: la ${mensaje} se ha quedado fuera. Para la primera fila **que ves**, usa la posición: \`df.iloc[0]\`.`, `\`loc\` looks up by **label**, and when you filter, each row keeps its own: ${mensaje} was left out. For the first row **you see**, use the position: \`df.iloc[0]\`.`));
  if (clase === 'KeyError' && (m = mensaje.match(/Column not found: ([^'"]+)/))) mensaje = `'${m[1]}'`; // la columna que se calcula tras un groupby (PY-12)
  if (clase === 'KeyError') return r(tr(`La clave ${mensaje} no existe`, `The key ${mensaje} doesn't exist`), tr(`No hay ninguna clave (o columna) ${mensaje}. Revisa cómo está escrita: las mayúsculas y los espacios cuentan.`, `There's no key (or column) ${mensaje}. Check how it's written: capitals and spaces count.`));
  // Leer archivos (PY-10)
  if (clase === 'FileNotFoundError')
    return r(tr('Ese archivo no existe', "That file doesn't exist"), tr(`Python no encuentra ${mensaje.match(/'[^']*'/)?.[0] ?? 'el archivo'}. Revisa el nombre, letra a letra, y que lleve la extensión (\`.csv\`). En Colab, además, el archivo tiene que estar en la carpeta en la que trabajas.`, `Python can't find ${mensaje.match(/'[^']*'/)?.[0] ?? 'the file'}. Check the name, letter by letter, and that it has the extension (\`.csv\`). In Colab, the file also has to be in the folder you are working in.`));
  if (clase === 'UnicodeDecodeError')
    return r(tr('El archivo está guardado con otra codificación', 'The file is saved with another encoding'), tr('La codificación es la forma de guardar las letras, y pandas espera la más habitual, `utf-8`. Los archivos de programas antiguos o de Excel en español suelen usar otra, y fallan en la primera tilde o eñe. Prueba con `encoding="latin-1"` dentro del `read_csv`.', 'The encoding is the way letters are saved, and pandas expects the most common one, `utf-8`. Files from old programs or from Excel in Spanish often use another, and fail at the first accent or ñ. Try `encoding="latin-1"` inside the `read_csv`.'));
  if (clase === 'ParserError')
    return r(tr('Las líneas del archivo no cuadran', "The lines in the file don't match up"), tr('Unas líneas tienen más trozos que otras. Casi siempre es el **separador**: abre el archivo y mira qué hay entre dato y dato. Si es un punto y coma, `pd.read_csv("archivo.csv", sep=";")`.', 'Some lines have more pieces than others. It\'s almost always the **separator**: open the file and see what is between one value and the next. If it\'s a semicolon, `pd.read_csv("archivo.csv", sep=";")`.'));
  if (clase === 'ZeroDivisionError') return r(tr('División entre cero', 'Division by zero'), tr('No se puede dividir entre 0. Comprueba el divisor antes de dividir (por ejemplo, con un `if`).', "You can't divide by 0. Check the divisor before dividing (for example, with an `if`)."));
  if (clase === 'AttributeError' && (m = mensaje.match(/'(\w+)' object has no attribute '(\w+)'/))) {
    const sug = mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    if (m[1] === 'NoneType') return r(tr('Esa variable vale `None` (nada)', 'That variable is `None` (nothing)'), porQueNone(codigo));
    if (['append', 'remove', 'extend', 'sort'].includes(m[2]) && m[1] !== 'list') {
      const como = m[1] === 'tuple' ? tr('Las tuplas **no se pueden cambiar** (son inmutables): ni añadir ni quitar elementos. Si necesitas cambiarla, crea una **lista**, con corchetes: `[1, 2, 3]`.', "Tuples **can't be changed** (they are immutable): you can't add or remove items. If you need to change it, create a **list**, with square brackets: `[1, 2, 3]`.")
        : m[1] === 'dict' ? tr(`En un diccionario no hay \`.${m[2]}()\`. Para añadir o cambiar un elemento se escribe \`diccionario['clave'] = valor\`, y para quitarlo, \`del diccionario['clave']\`.`, `A dictionary has no \`.${m[2]}()\`. To add or change an item you write \`diccionario['clave'] = valor\`, and to remove it, \`del diccionario['clave']\`.`)
        : m[1] === 'str' ? tr('Un texto no se puede cambiar. Para juntar textos se usa `+` (`saludo = saludo + "!"`); si quieres una lista de palabras, primero `split()`.', 'Text can\'t be changed. To join text you use `+` (`saludo = saludo + "!"`); if you want a list of words, use `split()` first.')
        : tr(`Este dato es ${tipo(m[1])}, no una lista.`, `This value is ${tipo(m[1])}, not a list.`);
      return r(tr(`\`.${m[2]}()\` es de las listas`, `\`.${m[2]}()\` belongs to lists`), como);
    }
    if (INTEGRADAS.includes(m[2]))
      return r(tr(`\`${m[2]}\` es una función, no un método`, `\`${m[2]}\` is a function, not a method`), tr(`Se escribe con el dato **dentro** de los paréntesis: \`${m[2]}(x)\`, no \`x.${m[2]}()\`.`, `You write it with the value **inside** the brackets: \`${m[2]}(x)\`, not \`x.${m[2]}()\`.`));
    if (METODOS_TEXTO.includes(m[2]) && m[1] === 'Series') // PY-20
      return r(tr(`En una columna es \`.str.${m[2]}\``, `For a column it's \`.str.${m[2]}\``), tr(`\`${m[2]}\` es un método de **un** texto. Para usarlo en todos los de una columna, se pone \`.str\` delante: \`df["x"].str.${m[2]}(…)\`.`, `\`${m[2]}\` is a method for **one** text. To use it on every text in a column, put \`.str\` in front: \`df["x"].str.${m[2]}(…)\`.`));
    if (METODOS_TEXTO.includes(m[2]) && m[1] !== 'str')
      return r(tr(`\`.${m[2]}()\` solo funciona con textos`, `\`.${m[2]}()\` only works with text`), tr(`\`${m[2]}\` es un método de los **textos** (str), y este dato es ${tipo(m[1])}. Si de verdad quieres tratarlo como texto, conviértelo antes con \`str()\`.`, `\`${m[2]}\` is a **text** (str) method, and this value is ${tipo(m[1])}. If you really want to treat it as text, convert it first with \`str()\`.`));
    return r(tr(`\`.${m[2]}\` no existe`, `\`.${m[2]}\` doesn't exist`), tr(`${mayuscula(tipo(m[1]))} no tiene ningún método \`${m[2]}\`.${sug ? ` ¿Querías decir \`${sug}\`?` : ''}`, `${mayuscula(tipo(m[1]))} has no method \`${m[2]}\`.${sug ? ` Did you mean \`${sug}\`?` : ''}`));
  }
  // Una pieza de scikit-learn importada de donde no es (PY-26)
  if (clase === 'ImportError' && (m = mensaje.match(/cannot import name '(\w+)' from '(sklearn[\w.]*)'/)))
    return r(tr(`\`${m[1]}\` no está en \`${m[2]}\``, `\`${m[1]}\` isn't in \`${m[2]}\``), IMPORTAR[m[1]] ? tr(`La línea es \`${IMPORTAR[m[1]]}\`.`, `The line is \`${IMPORTAR[m[1]]}\`.`) : tr('Revisa cómo está escrito, con sus mayúsculas: `from sklearn.tree import DecisionTreeClassifier`, `from sklearn.model_selection import train_test_split`.', "Check how it's written, capitals included: `from sklearn.tree import DecisionTreeClassifier`, `from sklearn.model_selection import train_test_split`."));
  // Algo que no está en el módulo (PY-9): datetime.today() o from datetime import fecha
  if ((m = mensaje.match(/module '(\w+)' has no attribute '(\w+)'/) ?? mensaje.match(/cannot import name '(?<que>\w+)' from '(?<de>\w+)'/))) {
    const [de, que] = m.groups ? [m.groups.de, m.groups.que] : [m[1], m[2]];
    const sug = mensaje.match(/Did you mean: '(\w+)'/)?.[1];
    return r(tr(`\`${que}\` no está en el módulo \`${de}\``, `\`${que}\` isn't in the \`${de}\` module`), de === 'datetime' && que === 'today'
      ? tr('`today` es de `date`, que está dentro del módulo. Con `import datetime` se escribe el camino entero: `datetime.date.today()`.', "`today` belongs to `date`, which is inside the module. With `import datetime` you write the whole path: `datetime.date.today()`.")
      : tr(`El módulo \`${de}\` existe, pero dentro no hay nada que se llame \`${que}\`.${sug ? ` ¿Querías decir \`${sug}\`?` : ''} Revisa cómo está escrito: las mayúsculas cuentan.`, `The \`${de}\` module exists, but there's nothing inside called \`${que}\`.${sug ? ` Did you mean \`${sug}\`?` : ''} Check how it's written: capitals count.`));
  }
  if (clase === 'ModuleNotFoundError' && /profiling/.test(mensaje))
    return r(tr('Esa librería solo funciona en Colab', 'That library only works in Colab'), tr('`ydata-profiling` necesita piezas que el navegador no tiene, así que en la app no se puede usar. En Colab, instálala antes con `!pip install ydata-profiling`.', "`ydata-profiling` needs parts the browser doesn't have, so it can't be used in the app. In Colab, install it first with `!pip install ydata-profiling`."));
  if (clase === 'ModuleNotFoundError' && /imblearn/.test(mensaje)) // PY-23
    return r(tr('`imblearn` solo funciona en Colab', '`imblearn` only works in Colab'), tr('El navegador no la tiene. Aquí se hace lo mismo con pandas: `normales.sample(n=len(raros), random_state=0)` para quitar, `raros.sample(n=len(normales), replace=True, random_state=0)` para copiar, y `pd.concat([…])` para juntar. SMOTE, en Colab.', "The browser doesn't have it. Here you do the same with pandas: `normales.sample(n=len(raros), random_state=0)` to remove, `raros.sample(n=len(normales), replace=True, random_state=0)` to copy, and `pd.concat([…])` to put them together. SMOTE, in Colab."));
  if (clase === 'ModuleNotFoundError') return r(tr('Librería no disponible', 'Library not available'), tr(`${mensaje.replace('No module named', 'No existe la librería')}. ¿Está bien escrito el nombre?`, `${mensaje.replace('No module named', "There's no library")}. Is the name spelt correctly?`));
  if (clase === 'RuntimeError' && /input\(\)/.test(mensaje)) return r(tr('`input()` no funciona aquí', "`input()` doesn't work here"), tr('En la app no se pueden pedir datos por teclado: pon el dato directamente en una variable, por ejemplo `edad = 25`.', "The app can't ask for data from the keyboard: put the value straight into a variable, for example `edad = 25`."));
  if (clase === 'AssertionError') return r(tr('Un `assert` ha fallado', 'An `assert` failed'), tr(`La condición del \`assert\` no se cumple${mensaje ? `, y este es su mensaje: "${mensaje}"` : ''}. Mira qué dato la incumple. Si el programa tiene que seguir, recoge el error con \`except AssertionError as e:\`.`, `The condition of the \`assert\` isn't met${mensaje ? `, and this is its message: "${mensaje}"` : ''}. Check which value breaks it. If the program has to carry on, catch the error with \`except AssertionError as e:\`.`));
  if (clase === 'RecursionError') return r(tr('La función se llama a sí misma sin parar', 'The function calls itself without stopping'), tr('Revisa que la función tenga un caso en el que deja de llamarse.', 'Check that the function has a case where it stops calling itself.'));
  return r(tr(`Error de Python: ${clase}`, `Python error: ${clase}`), mensaje || tr('Ha ocurrido un error al ejecutar el código.', 'Something went wrong when running the code.'));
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
      return { ok: false, mensaje: lista[i][1], detalle: tr(`Con esos otros datos, tu código no llega a crear \`${sinCrear}\`: solo se guarda dentro de un \`if\` o de un bucle que no se ejecuta. ¿Falta un \`else\`, o darle un valor antes?`, `With that other data, your code never creates \`${sinCrear}\`: it's only saved inside an \`if\` or a loop that doesn't run. Is an \`else\` missing, or giving it a value beforehand?`) };
    const falta = res?.error?.tipo === 'NameError' && res.error.mensaje.match(/'(\w+)'/)?.[1];
    // La comprobación llama a una función tuya que no devuelve nada (PY-8).
    const muda = !falta && usuario.funciones?.find((f) => !f.devuelve && lista[i][0].includes(`${f.nombre}(`));
    if (muda) return { ok: false, mensaje: tr(`\`${muda.nombre}\` no devuelve nada`, `\`${muda.nombre}\` returns nothing`), detalle: sinReturn(muda.nombre) };
    return {
      ok: false,
      conGrafico: !!e.grafico && deGrafico(i),
      mensaje: falta ? tr(`No encuentro \`${falta}\``, `I can't find \`${falta}\``) : lista[i][1],
      detalle: falta ? tr(`El enunciado pide que se llame \`${falta}\`. Comprueba el nombre (las mayúsculas cuentan).`, `The task asks for it to be called \`${falta}\`. Check the name (capitals count).`)
        : res?.error ? tr(`Al comprobarlo ha saltado un error: ${traducirError(res.error, [], usuario.funciones).titulo}.`, `Checking it raised an error: ${traducirError(res.error, [], usuario.funciones).titulo}.`) : '',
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
  let detalle = tr('Compara tu salida con la esperada: en rojo lo que sobra y en naranja lo que falta.', "Compare your output with the expected one: in red, what's extra, and in orange, what's missing.");
  let mensaje = tr('Tu código no muestra lo que se pedía', "Your code doesn't show what was asked for");
  if (!usuario.salida.trim()) {
    mensaje = tr('Tu código no muestra nada', "Your code doesn't show anything");
    detalle = usuario.valor !== null
      ? tr('Se pide mostrarlo con `print()`. En la app, como en Colab, solo se ve sin `print` el valor de la última línea, pero el ejercicio pide imprimirlo.', 'You are asked to show it with `print()`. In the app, as in Colab, only the value of the last line shows without `print`, but the exercise asks you to print it.')
      : pisada ? tr(`Has guardado un valor en \`${pisada}\` (\`${pisada} = …\`), y así \`${pisada}\` deja de ser la función. Para mostrar algo, se escribe \`print(…)\`, con paréntesis.`, `You saved a value in \`${pisada}\` (\`${pisada} = …\`), so \`${pisada}\` is no longer the function. To show something, you write \`print(…)\`, with brackets.`)
      : usuario.funciones?.length ? tr(`Crear una función no la ejecuta: solo la deja preparada. Llámala con sus datos, \`${usuario.funciones[0].nombre}(…)\`, y muestra lo que devuelve con \`print()\`.`, `Creating a function doesn't run it: it only gets it ready. Call it with its data, \`${usuario.funciones[0].nombre}(…)\`, and show what it returns with \`print()\`.`)
      : tr('¿Te falta un `print()`?', 'Is a `print()` missing?');
  } else if ((metodo = usuario.salida.match(/<function (\S+)/)?.[1])) {
    mensaje = tr('Faltan los paréntesis de la función', 'The function is missing its brackets');
    detalle = tr(`Sale \`<function ${metodo} …>\` porque has escrito \`${metodo}\` sin paréntesis: así solo la nombras, no la ejecutas. Escribe \`${metodo}(…)\`, con sus datos dentro. `, `You get \`<function ${metodo} …>\` because you wrote \`${metodo}\` without brackets: that only names it, it doesn't run it. Write \`${metodo}(…)\`, with its data inside. `) + detalle;
  } else if ((metodo = a.join('\n').match(/\{([A-Za-zÀ-ÿ_][^{}:'"]*)\}/)?.[1]) && !b.join('\n').includes(`{${metodo}}`)) {
    mensaje = tr('Falta la `f` delante del texto', 'The `f` is missing before the text');
    detalle = tr(`Sale \`{${metodo}}\` tal cual, con las llaves. Para que Python ponga ahí el **valor**, el texto tiene que empezar por \`f\`, justo antes de las comillas: \`f"… {${metodo}} …"\`. `, `\`{${metodo}}\` comes out as it is, with the curly brackets. For Python to put the **value** there, the text has to start with \`f\`, right before the quotes: \`f"… {${metodo}} …"\`. `) + detalle;
  } else if (/<pandas\.\S*GroupBy object/.test(usuario.salida)) {
    mensaje = tr('Falta decir qué calcular en cada grupo', "You haven't said what to work out for each group");
    detalle = tr('Sale `<pandas… GroupBy object …>` porque `groupby` solo **reparte** las filas en grupos y se queda esperando. Dile qué columna y qué cuenta: `df.groupby("zona")["ventas"].sum()`. También vale `count()`, `mean()`, `max()`… ', 'You get `<pandas… GroupBy object …>` because `groupby` only **sorts** the rows into groups and then waits. Tell it which column and which calculation: `df.groupby("zona")["ventas"].sum()`. `count()`, `mean()`, `max()`… also work. ') + detalle;
  } else if (/Rolling \[window=/.test(usuario.salida)) { // PY-24
    mensaje = tr('Falta decir qué calcular en cada ventana', "You haven't said what to work out for each window");
    detalle = tr('Sale `Rolling [window=…]` porque `rolling` solo **prepara** las ventanas y se queda esperando. Dile qué cuenta: `df["x"].rolling(7).mean()`. También vale `median()`, `quantile(0.25)`… ', 'You get `Rolling [window=…]` because `rolling` only **prepares** the windows and then waits. Tell it which calculation: `df["x"].rolling(7).mean()`. `median()`, `quantile(0.25)`… also work. ') + detalle;
  } else if ((metodo = usuario.salida.match(/<(?:built-in|bound) method (?:\w+\.)*(\w+)/)?.[1])) {
    mensaje = tr('Faltan los paréntesis del método', 'The method is missing its brackets');
    detalle = tr(`Sale \`<… method … ${metodo} …>\` porque has escrito \`.${metodo}\` sin paréntesis: así solo nombras el método, no lo ejecutas. Escribe \`.${metodo}()\`. `, `You get \`<… method … ${metodo} …>\` because you wrote \`.${metodo}\` without brackets: that only names the method, it doesn't run it. Write \`.${metodo}()\`. `) + detalle;
  } else if (a.some((l) => /(^|[\s:])None$/.test(l)) && !b.some((l) => /None/.test(l))) {
    mensaje = tr('Sale `None` (nada)', 'You get `None` (nothing)');
    const muda = usuario.funciones?.find((f) => !f.devuelve);
    detalle = (muda ? sinReturn(muda.nombre) : porQueNone(usuario.codigo)) + ' ' + detalle;
  } else if (norm(a) === norm(b)) {
    mensaje = tr('¡Casi! Solo cambia alguna mayúscula', 'So close! Only a capital letter is different');
  } else if ([...a].sort().join('\n') === [...b].sort().join('\n')) {
    mensaje = tr('Salen las líneas correctas, pero en otro orden', 'The right lines come out, but in a different order');
  } else if ((entreComillas = (usuario.nombres ?? []).find((n) => n.length > 1 && conPalabra(a, n) && !conPalabra(b, n)))) {
    mensaje = tr(`Sale la palabra \`${entreComillas}\` en lugar de su valor`, `You get the word \`${entreComillas}\` instead of its value`);
    detalle = tr(`¿Has puesto la variable entre comillas? \`print('${entreComillas}')\` muestra la palabra tal cual; \`print(${entreComillas})\`, sin comillas, muestra lo que tiene guardado. `, `Did you put the variable in quotes? \`print('${entreComillas}')\` shows the word itself; \`print(${entreComillas})\`, without quotes, shows what it holds. `) + detalle;
  } else if (repetido(a, b)) {
    mensaje = tr('El último `print` sale más de una vez', 'The last `print` comes out more than once');
    detalle = tr('Lo que se muestra **al final** está dentro del bucle, así que sale en cada vuelta. Quítale la sangría a ese `print`, para que quede debajo del bucle y se ejecute una sola vez. ', "What is shown **at the end** is inside the loop, so it comes out on every pass. Remove the indentation from that `print`, so it sits below the loop and runs just once. ") + detalle;
  } else if (a.length !== b.length) {
    detalle = tr(`Tu código muestra ${a.length} ${a.length === 1 ? 'línea' : 'líneas'} y deberían ser ${b.length}. `, `Your code shows ${a.length} ${a.length === 1 ? 'line' : 'lines'} and there should be ${b.length}. `) + detalle;
  } else if (a.some((l, i) => /\d\.0\b/.test(l) && l.replace(/\.0\b/g, '') === b[i])) {
    mensaje = tr('Sale un decimal (`.0`) que no debería', "There's a decimal (`.0`) that shouldn't be there");
    detalle = tr('La división `/` siempre da un decimal. Si quieres un entero, usa `//` o convierte con `int()`.', 'Dividing with `/` always gives a decimal. If you want a whole number, use `//` or convert with `int()`.');
  }
  return { ok: false, mensaje, detalle, marcas: diferencias(a, b), a, b };
}
