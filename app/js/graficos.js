// Corrige gráficos (PY-15 y los temas de EDA): compara lo que hay en tu gráfico con lo que hay en el de la solución.
// No se comparan las imágenes, sino el resumen que prepara python-worker.js de cada uno: tipo, datos, título, ejes y leyenda.
// Así da igual el color, el tamaño o si lo has hecho con Matplotlib o con Seaborn.

import { tr } from './idioma.js';

const TIPOS_ES = {
  barras: ['un gráfico de barras', '`plt.bar(nombres, valores)`'],
  lineas: ['un gráfico de líneas', '`plt.plot(x, y)`'],
  puntos: ['un gráfico de dispersión (puntos)', '`plt.scatter(x, y)`'],
  histograma: ['un histograma', '`plt.hist(datos)`'],
  cajas: ['un diagrama de caja', '`sns.boxplot(data=df, x=…, y=…)`'],
  violines: ['un diagrama de violín', '`sns.violinplot(data=df, x=…, y=…)`'],
  mapa: ['un mapa de calor', '`sns.heatmap(tabla, annot=True)`'],
  tarta: ['un gráfico circular', '`plt.pie(valores, labels=nombres)`'],
  arbol: ['un árbol de decisión', '`tree.plot_tree(modelo, feature_names=X.columns, class_names=modelo.classes_)`'],
};
const TIPOS_EN = {
  barras: 'a bar chart', lineas: 'a line chart', puntos: 'a scatter plot (points)', histograma: 'a histogram', cajas: 'a box plot',
  violines: 'a violin plot', mapa: 'a heatmap', tarta: 'a pie chart', arbol: 'a decision tree',
};
// Cada tipo: cómo se llama (en el idioma de la app) y con qué función se dibuja.
const TIPOS = () => tr(TIPOS_ES, Object.fromEntries(Object.entries(TIPOS_ES).map(([t, [, funcion]]) => [t, [TIPOS_EN[t], funcion]])));

const esNumero = (v) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)));
// Para comparar textos no cuentan las mayúsculas, las tildes, los espacios de más ni el punto final.
const limpio = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '').trim();
const nombre = (v) => (esNumero(v) ? String(Number(v)) : limpio(v));
// Dos enteros tienen que ser idénticos; con decimales se admite un redondeo pequeño.
const igual = (a, b) => a === b || (esNumero(a) && esNumero(b)
  ? !(Number.isInteger(Number(a)) && Number.isInteger(Number(b))) && Math.abs(a - b) <= 0.005 * Math.max(Math.abs(a), Math.abs(b))
  : nombre(a) === nombre(b));
const iguales = (a, b) => a.length === b.length && a.every((v, i) => igual(v, b[i]));
const ver = (v) => (esNumero(v) ? String(Math.round(Number(v) * 100) / 100).replace('.', tr(',', '.')) : String(v));
const lista = (l, max = 4) => l.slice(0, max).map((v) => `\`${ver(v)}\``).join(', ') + (l.length > max ? '…' : '');
const mal = (mensaje, detalle) => ({ ok: false, mensaje, detalle });

// Una descripción corta, para quien no puede ver la imagen.
export function describir(ejes = []) {
  return ejes.length ? tr(`Gráfico: ${ejes.map((g) => `${TIPOS()[g.tipo][0]}${g.titulo ? `, "${g.titulo}"` : ''}`).join('; ')}`, `Chart: ${ejes.map((g) => `${TIPOS()[g.tipo][0]}${g.titulo ? `, "${g.titulo}"` : ''}`).join('; ')}`) : tr('Gráfico', 'Chart');
}

// Fallos que no dan error y se ven en cualquier gráfico, aunque solo le des a Ejecutar.
export function avisos({ ejes = [], codigo = '' }) {
  const lineas = [];
  const pisada = codigo.match(/\bplt\.(title|xlabel|ylabel|legend|xlim|ylim|show|figure)\s*=(?!=)/)?.[1];
  if (pisada) lineas.push(tr(`Has escrito \`plt.${pisada} = …\`, y así no cambia nada en el gráfico: \`${pisada}\` es una función. Se escribe con **paréntesis**: \`plt.${pisada}("…")\`.`, `You wrote \`plt.${pisada} = …\`, and that changes nothing in the chart: \`${pisada}\` is a function. You write it with **brackets**: \`plt.${pisada}("…")\`.`));
  if (ejes.some((g) => g.leyenda && !g.leyenda.length)) lineas.push(tr('La leyenda está **vacía**. Cada línea o grupo tiene que llevar su nombre al dibujarlo: `plt.plot(x, y, label="Madrid")`. Y `plt.legend()` va después.', 'The legend is **empty**. Each line or group needs its name when you draw it: `plt.plot(x, y, label="Madrid")`. And `plt.legend()` goes afterwards.'));
  if (/\bplt\.show\b(?!\s*[(=])/.test(codigo)) lineas.push(tr('A `plt.show` le faltan los paréntesis: `plt.show()`.', '`plt.show` is missing its brackets: `plt.show()`.'));
  return lineas;
}

// opciones (campo `grafico` del ejercicio): tituloLibre y ejesLibres, si vale cualquier texto; orden, si cuenta el orden de las barras;
// porQueTipo, la explicación si el tipo lo tiene que elegir el alumno.
// Devuelve null si está bien, o { ok: false, mensaje, detalle }.
export function compararGraficos(usuario, esperado, opciones = {}) {
  const op = opciones === true ? {} : opciones;
  const u = usuario.ejes ?? [], b = esperado.ejes ?? [];
  const avisado = avisos(usuario)[0];
  if (!u.length)
    return mal(tr('Tu código no dibuja ningún gráfico', "Your code doesn't draw any chart"), tr('`plt.figure()` solo abre una hoja en blanco, y `plt.title()` le pone el título. Falta la función que **dibuja los datos**: `plt.bar(…)`, `plt.plot(…)`…', "`plt.figure()` only opens a blank page, and `plt.title()` gives it a title. The function that **draws the data** is missing: `plt.bar(…)`, `plt.plot(…)`…"));
  if (u.length !== b.length)
    return u.length < b.length
      ? mal(tr(`Se piden ${b.length} gráficos y ${u.length === 1 ? 'sale 1' : `salen ${u.length}`}`, `${b.length} charts are asked for and ${u.length === 1 ? '1 comes out' : `${u.length} come out`}`), tr('Si no enseñas el primero con `plt.show()` antes de empezar el segundo, los dos se dibujan **uno encima del otro**. Si van en la misma figura, cada uno necesita su hueco: `plt.subplot(…)` o `axes[0]`, `axes[1]`…', "If you don't show the first one with `plt.show()` before starting the second, both are drawn **on top of each other**. If they go in the same figure, each needs its own slot: `plt.subplot(…)` or `axes[0]`, `axes[1]`…"))
      : mal(tr(`${b.length === 1 ? 'Se pide 1 gráfico' : `Se piden ${b.length} gráficos`} y salen ${u.length}`, `${b.length === 1 ? '1 chart is' : `${b.length} charts are`} asked for and ${u.length} come out`), tr('Todo lo que dibujas va al mismo gráfico **hasta** que escribes `plt.show()` o `plt.figure()`. ¿Hay alguno de más en medio, o dentro de un bucle?', 'Everything you draw goes into the same chart **until** you write `plt.show()` or `plt.figure()`. Is there an extra one in between, or inside a loop?'));
  for (let i = 0; i < b.length; i++) {
    const c = compararUno(u[i], b[i], op, avisado);
    if (c) return b.length > 1 ? { ...c, mensaje: tr(`Gráfico ${i + 1}: ${c.mensaje[0].toLowerCase()}${c.mensaje.slice(1)}`, `Chart ${i + 1}: ${c.mensaje[0].toLowerCase()}${c.mensaje.slice(1)}`) } : c;
  }
  return null;
}

function compararUno(u, b, op, avisado) {
  if (u.tipo !== b.tipo)
    return mal(tr(`Has dibujado ${TIPOS()[u.tipo][0]} y se pide ${TIPOS()[b.tipo][0]}`, `You drew ${TIPOS()[u.tipo][0]} and ${TIPOS()[b.tipo][0]} is asked for`), op.porQueTipo ?? tr(`La función es ${TIPOS()[b.tipo][1]}.`, `The function is ${TIPOS()[b.tipo][1]}.`));
  const datos = COMPARAR[b.tipo](u, b, op);
  if (datos) return datos;
  return compararTextos(u, b, op, avisado);
}

// ---------- Los datos, según el tipo de gráfico ----------
// Cajas y violines: los mismos grupos, cada uno con su mediana y su cuartil de arriba.
function compararGrupos(u, b, cuales, cual) {
  // Una sola caja, sin grupos: Matplotlib la llama "1" y Seaborn la deja sin nombre. Es lo mismo (PY-19).
  const suelta = (l) => l.length === 1 && ['', '1'].includes(nombre(l[0].nombre));
  const de = (l) => new Map(l.map((c) => [suelta(l) ? '' : nombre(c.nombre), c]));
  const [mu, mb] = [de(u), de(b)];
  if (u.length !== b.length || [...mb.keys()].some((n) => !mu.has(n)))
    return mal(tr(`${cuales} no son ${cuales === 'Las cajas' ? 'las' : 'los'} que se piden`, `The ${cuales === 'Las cajas' ? 'boxes' : 'violins'} aren't the ones asked for`), tr(`Tienes ${lista(u.map((c) => c.nombre), 6)}, y deberían ser ${lista(b.map((c) => c.nombre), 6)}. Abajo (\`x\`) va la columna con los **grupos**, y a la izquierda (\`y\`), la de los números.`, `You have ${lista(u.map((c) => c.nombre), 6)}, and they should be ${lista(b.map((c) => c.nombre), 6)}. The column with the **groups** goes along the bottom (\`x\`), and the one with the numbers goes on the left (\`y\`).`));
  for (const [n, c] of mb) if (!igual(mu.get(n).mediana, c.mediana) || !igual(mu.get(n).q3, c.q3))
    return mal(tr(`${cual} \`${ver(c.nombre)}\` no está ${cual === 'La caja' ? 'hecha' : 'hecho'} con los datos que tocan`, `The \`${ver(c.nombre)}\` ${cual === 'La caja' ? 'box' : 'violin'} isn't made with the right data`), tr(`Su mediana es ${ver(mu.get(n).mediana)} y debería ser ${ver(c.mediana)}. Revisa la columna y los filtros.`, `Its median is ${ver(mu.get(n).mediana)} and it should be ${ver(c.mediana)}. Check the column and the filters.`));
  return null;
}

const COMPARAR = {
  barras(u, b, op) {
    const [nu, nb] = [u.barras.map((x) => x[0]), b.barras.map((x) => x[0])];
    if (nu.length && nu.every(esNumero) && !nb.every(esNumero) && u.barras.length !== b.barras.length)
      return mal(tr('Los nombres y los valores están al revés', 'The names and the values are the wrong way round'), tr('Primero van los **nombres** (una barra por cada uno) y después los **valores** (lo que mide cada barra): `plt.bar(nombres, valores)`.', 'First the **names** (one bar each) and then the **values** (how tall each bar is): `plt.bar(nombres, valores)`.'));
    if (nu.length !== nb.length)
      return mal(tr(`Hay ${nu.length} ${nu.length === 1 ? 'barra' : 'barras'} y deberían ser ${nb.length}`, `There ${nu.length === 1 ? 'is 1 bar' : `are ${nu.length} bars`} and there should be ${nb.length}`), nu.length > nb.length ? tr('¿Falta filtrar los datos antes de dibujar?', 'Do you need to filter the data before drawing?') : tr('¿Has filtrado de más, o se repite algún nombre? Dos barras con el mismo nombre se dibujan una encima de la otra.', 'Did you filter too much, or is a name repeated? Two bars with the same name are drawn on top of each other.'));
    const falta = nb.find((n) => !nu.some((x) => nombre(x) === nombre(n)));
    if (falta !== undefined) return mal(tr(`Falta la barra \`${ver(falta)}\``, `The \`${ver(falta)}\` bar is missing`), tr(`Tus barras son ${lista(nu, 6)}.`, `Your bars are ${lista(nu, 6)}.`));
    for (const [n, valor] of b.barras) {
      const tuyo = u.barras.find((x) => nombre(x[0]) === nombre(n))[1];
      if (!igual(tuyo, valor)) return mal(tr(`La barra \`${ver(n)}\` no mide lo que toca`, `The \`${ver(n)}\` bar isn't the right height`), tr(`Mide ${ver(tuyo)} y debería medir ${ver(valor)}. Revisa el cálculo de antes, o si los nombres y los valores van en el mismo orden.`, `It measures ${ver(tuyo)} and it should measure ${ver(valor)}. Check the calculation before it, or whether the names and the values are in the same order.`));
    }
    // Tumbadas, la primera barra queda abajo: vale en los dos sentidos.
    const mismo = iguales(nu.map(nombre), nb.map(nombre)) || (u.horizontal && iguales([...nu].reverse().map(nombre), nb.map(nombre)));
    if (op.orden && !mismo) return mal(tr('Las barras están en otro orden', 'The bars are in a different order'), tr(`Las tuyas van así: ${lista(nu)} Deberían ir así: ${lista(nb)} Ordena los datos **antes** de dibujar.`, `Yours go like this: ${lista(nu)} They should go like this: ${lista(nb)} Sort the data **before** drawing.`));
    return null;
  },
  lineas(u, b) {
    if (u.lineas.length !== b.lineas.length)
      return mal(tr(`Hay ${u.lineas.length} ${u.lineas.length === 1 ? 'línea' : 'líneas'} y deberían ser ${b.lineas.length}`, `There ${u.lineas.length === 1 ? 'is 1 line' : `are ${u.lineas.length} lines`} and there should be ${b.lineas.length}`), u.lineas.length < b.lineas.length ? tr('Hace falta un `plt.plot(…)` por cada línea, todos **antes** del `plt.show()`.', 'You need one `plt.plot(…)` per line, all of them **before** the `plt.show()`.') : tr('¿Hay algún `plt.plot(…)` repetido?', 'Is a `plt.plot(…)` repeated?'));
    for (const l of b.lineas) {
      const misma = (x) => iguales(x.x.map(nombre), l.x.map(nombre)) && iguales(x.y, l.y);
      if (u.lineas.some(misma)) continue;
      if (u.lineas.some((x) => iguales(x.y.map(nombre), l.x.map(nombre)))) return mal(tr('Los ejes están cambiados', 'The axes are swapped'), tr('Primero va lo del eje de abajo (`x`), casi siempre el **tiempo**, y después lo que mides (`y`): `plt.plot(meses, ventas)`.', 'First what goes along the bottom (`x`), almost always **time**, and then what you measure (`y`): `plt.plot(meses, ventas)`.'));
      const pares = (x) => x.x.map((v, i) => `${nombre(v)}=${ver(x.y[i])}`);
      if (u.lineas.some((x) => iguales(pares(x).sort(), pares(l).sort())))
        return mal(tr('Los puntos de la línea están en otro orden', 'The points of the line are in a different order'), tr(`Los datos están bien, pero abajo se lee ${lista(u.lineas[0].x)} y debería leerse ${lista(l.x)} Una línea en desorden cuenta una historia **falsa**.`, `The data is right, but along the bottom it reads ${lista(u.lineas[0].x)} and it should read ${lista(l.x)} A line out of order tells a **false** story.`));
      const parecida = u.lineas.find((x) => x.nombre === l.nombre) ?? u.lineas[b.lineas.indexOf(l)];
      if (parecida.x.length !== l.x.length) return mal(tr(`Una línea tiene ${parecida.x.length} puntos y debería tener ${l.x.length}`, `A line has ${parecida.x.length} points and it should have ${l.x.length}`), tr('Revisa los datos que le pasas: puede sobrar o faltar un filtro.', 'Check the data you pass it: there may be a filter missing or one too many.'));
      const i = l.y.findIndex((v, k) => !igual(v, parecida.y[k]));
      return mal(tr(`Los datos de ${b.lineas.length > 1 ? 'una línea' : 'la línea'} no son los que tocan`, `The data of ${b.lineas.length > 1 ? 'a line' : 'the line'} isn't right`), i >= 0 ? tr(`En \`${ver(l.x[i])}\` tu línea vale ${ver(parecida.y[i])} y debería valer ${ver(l.y[i])}.`, `At \`${ver(l.x[i])}\` your line is ${ver(parecida.y[i])} and it should be ${ver(l.y[i])}.`) : tr(`Abajo se lee ${lista(parecida.x)} y debería leerse ${lista(l.x)}`, `Along the bottom it reads ${lista(parecida.x)} and it should read ${lista(l.x)}`));
    }
    return null;
  },
  puntos(u, b) {
    const orden = (p, i, j) => p.map((x) => [x[i], x[j]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const mismos = (x, y) => x.length === y.length && x.every((p, i) => iguales(p, y[i]));
    const bien = orden(b.puntos, 0, 1);
    if (mismos(orden(u.puntos, 0, 1), bien)) return null;
    if (mismos(orden(u.puntos, 1, 0), bien)) return mal(tr('Los ejes están cambiados', 'The axes are swapped'), tr('Los puntos son los buenos, pero lo de abajo está a la izquierda y al revés. En `plt.scatter(x, y)`, primero va lo que crees que **influye** (abajo) y después el **resultado** (a la izquierda).', 'The points are right, but what goes along the bottom is on the left and vice versa. In `plt.scatter(x, y)`, first goes what you think has an **influence** (bottom) and then the **result** (left).'));
    return mal(u.puntos.length === b.puntos.length ? tr('Los puntos no son los que tocan', "The points aren't the right ones") : tr(`Hay ${u.puntos.length} puntos y deberían ser ${b.puntos.length}`, `There are ${u.puntos.length} points and there should be ${b.puntos.length}`), tr('Revisa qué dos columnas has puesto y si hacía falta filtrar antes.', 'Check which two columns you used and whether you had to filter first.'));
  },
  histograma(u, b) {
    const suma = (g) => g.histograma.reduce((t, x) => t + x[2], 0);
    const [desdeU, desdeB, hastaU, hastaB] = [u.histograma[0][0], b.histograma[0][0], u.histograma.at(-1)[1], b.histograma.at(-1)[1]];
    if (suma(b) > 1.5 && suma(u) <= 1.5) return mal(tr('La altura no es una cantidad', "The height isn't a count"), tr('Con `density` las barras miden proporciones. Quítalo, para que cada barra diga **cuántos** hay.', 'With `density` the bars measure proportions. Remove it, so each bar says **how many** there are.'));
    if (Math.round(suma(u)) !== Math.round(suma(b)) || !igual(desdeU, desdeB) || !igual(hastaU, hastaB))
      return mal(tr('El histograma no está hecho con los datos que tocan', "The histogram isn't made with the right data"), tr(`El tuyo cuenta ${Math.round(suma(u))} datos, de ${ver(desdeU)} a ${ver(hastaU)}. Debería contar ${Math.round(suma(b))}, de ${ver(desdeB)} a ${ver(hastaB)}. Revisa la columna y los filtros.`, `Yours counts ${Math.round(suma(u))} values, from ${ver(desdeU)} to ${ver(hastaU)}. It should count ${Math.round(suma(b))}, from ${ver(desdeB)} to ${ver(hastaB)}. Check the column and the filters.`));
    if (u.histograma.length !== b.histograma.length)
      return mal(tr(`Tu histograma tiene ${u.histograma.length} barras y se piden ${b.histograma.length}`, `Your histogram has ${u.histograma.length} bars and ${b.histograma.length} are asked for`), tr(`Los datos están bien. El número de barras se elige con \`bins\`: \`bins=${b.histograma.length}\`.`, `The data is right. You choose the number of bars with \`bins\`: \`bins=${b.histograma.length}\`.`));
    return null;
  },
  cajas(u, b) {
    const c = compararGrupos(u.cajas, b.cajas, 'Las cajas', 'La caja');
    if (c) return c;
    if (u.atipicos && !b.atipicos) return mal(tr('Se ven los valores atípicos', 'The outliers are showing'), tr('Son los puntos sueltos de fuera de las cajas. Se pide no enseñarlos: añade `showfliers=False`.', "They are the loose points outside the boxes. You are asked not to show them: add `showfliers=False`."));
    return null;
  },
  violines: (u, b) => compararGrupos(u.violines, b.violines, 'Los violines', 'El violín'),
  mapa({ mapa: u }, { mapa: b }) {
    const tamano = (m) => tr(`${m.valores.length} filas y ${m.valores[0].length} columnas`, `${m.valores.length} rows and ${m.valores[0].length} columns`);
    const girado = u.valores[0].map((_, i) => u.valores.map((f) => f[i]));
    if (tamano(u) !== tamano(b) || !u.valores.every((f, i) => iguales(f, b.valores[i]))) {
      if (girado.length === b.valores.length && girado.every((f, i) => iguales(f, b.valores[i])))
        return mal(tr('Las filas y las columnas del mapa están cambiadas', 'The rows and columns of the heatmap are swapped'), tr('Los números son los buenos, pero lo de abajo tendría que estar a la izquierda. Revisa cuál de las dos cosas va en las **filas** de la tabla.', 'The numbers are right, but what goes along the bottom should be on the left. Check which of the two things goes in the **rows** of the table.'));
      if (tamano(u) !== tamano(b)) return mal(tr(`Tu mapa tiene ${tamano(u)}`, `Your heatmap has ${tamano(u)}`), tr(`Debería tener ${tamano(b)}. Revisa la tabla que le pasas a \`sns.heatmap\`.`, `It should have ${tamano(b)}. Check the table you pass to \`sns.heatmap\`.`));
      const f = u.valores.findIndex((x, i) => !iguales(x, b.valores[i]));
      const c = u.valores[f].findIndex((x, i) => !igual(x, b.valores[f][i]));
      return mal(tr('Las casillas del mapa no tienen los números que tocan', "The cells of the heatmap don't have the right numbers"), tr(`En \`${b.filas[f]}\` y \`${b.columnas[c]}\` hay ${ver(u.valores[f][c])} y debería haber ${ver(b.valores[f][c])}.`, `At \`${b.filas[f]}\` and \`${b.columnas[c]}\` there is ${ver(u.valores[f][c])} and there should be ${ver(b.valores[f][c])}.`));
    }
    for (const [lado, texto] of [['filas', tr('las filas', 'row')], ['columnas', tr('las columnas', 'column')]])
      if (u[lado].every(Boolean) && b[lado].every(Boolean) && !iguales(u[lado].map(nombre), b[lado].map(nombre)))
        return mal(tr(`Los nombres de ${texto} no son los que tocan`, `The ${texto} names aren't the right ones`), tr(`Los tuyos son ${lista(u[lado], 6)}, y deberían ser ${lista(b[lado], 6)}.`, `Yours are ${lista(u[lado], 6)}, and they should be ${lista(b[lado], 6)}.`));
    if (b.anotado && !u.anotado) return mal(tr('Faltan los números dentro de las casillas', 'The numbers inside the cells are missing'), tr('Con el color se ve dónde mirar, pero no **cuánto** hay. Añade `annot=True`.', "The colour shows where to look, but not **how much** there is. Add `annot=True`."));
    return null;
  },
  // Un árbol (PY-26): las mismas casillas, con la misma pregunta y la misma respuesta. Los nombres se miran al final.
  arbol({ arbol: u }, { arbol: b }) {
    const dato = (c, que) => c.find((l) => l.includes(que)) ?? '';
    const filas = (c) => dato(c, 'samples = ');
    if (u.length !== b.length || !iguales(u.map(filas), b.map(filas)))
      return mal(u.length === b.length ? tr('El árbol no hace las preguntas que tocan', "The tree doesn't ask the right questions") : tr(`Tu árbol tiene ${u.length} casillas y debería tener ${b.length}`, `Your tree has ${u.length} boxes and it should have ${b.length}`), tr('Revisa con qué columnas y con qué filas lo entrenas (`X_train`, `y_train`), y si se pide un `max_depth`.', 'Check which columns and rows you train it with (`X_train`, `y_train`), and whether a `max_depth` is asked for.'));
    if (u.some((c) => /^x\[\d+\]/.test(c[0]))) return mal(tr('En el árbol no se ve qué columna es cada una', "The tree doesn't show which column is which"), tr('Sale `x[0]`, `x[1]`… Dale los nombres: `feature_names=X.columns`.', 'You get `x[0]`, `x[1]`… Give it the names: `feature_names=X.columns`.'));
    if (b.some((c) => dato(c, 'class = ')) && !u.some((c) => dato(c, 'class = '))) return mal(tr('En el árbol no se ve qué contesta cada casilla', "The tree doesn't show what each box answers"), tr('Falta decirle las respuestas posibles: `class_names=modelo.classes_`.', "You haven't given it the possible answers: `class_names=modelo.classes_`."));
    if (!iguales(u.map((c) => dato(c, 'class = ')), b.map((c) => dato(c, 'class = ')))) return mal(tr('Las respuestas del árbol están cambiadas', "The tree's answers are swapped"), tr('El orden de `class_names` tiene que ser el del modelo. Lo más seguro es `class_names=modelo.classes_`.', "The order of `class_names` has to be the model's. The safest is `class_names=modelo.classes_`."));
    if (!iguales(u.map((c) => dato(c, '<=')), b.map((c) => dato(c, '<=')))) return mal(tr('Los nombres de las columnas no son los que tocan', "The column names aren't the right ones"), tr('Tienen que ser las mismas columnas con las que has entrenado, y en el mismo orden: `feature_names=X.columns`.', 'They have to be the same columns you trained with, in the same order: `feature_names=X.columns`.'));
    return null;
  },
  tarta(u, b) {
    const de = (g) => new Map(g.tarta.map(([n, v]) => [nombre(n), v]));
    const [mu, mb] = [de(u), de(b)];
    if (u.tarta.length !== b.tarta.length) return mal(tr(`Hay ${u.tarta.length} porciones y deberían ser ${b.tarta.length}`, `There are ${u.tarta.length} slices and there should be ${b.tarta.length}`), tr('Revisa los datos que le pasas a `plt.pie`.', 'Check the data you pass to `plt.pie`.'));
    if (u.tarta.every(([n]) => !n)) return mal(tr('Las porciones no tienen nombre', 'The slices have no names'), tr('Pásale los nombres, en el mismo orden que los valores: `plt.pie(valores, labels=nombres)`.', 'Give it the names, in the same order as the values: `plt.pie(valores, labels=nombres)`.'));
    for (const [n, v] of b.tarta) if (!igual(mu.get(nombre(n)) ?? -1, mb.get(nombre(n)))) return mal(tr(`La porción \`${ver(n)}\` no es la que toca`, `The \`${ver(n)}\` slice isn't right`), tr(`Debería ser el ${ver(v * 100)} %. Revisa si los nombres y los valores van en el mismo orden.`, `It should be ${ver(v * 100)}%. Check whether the names and the values are in the same order.`));
    return null;
  },
};

// ---------- Título, ejes y leyenda ----------
function compararTextos(u, b, op, avisado) {
  if (b.titulo && !limpio(u.titulo)) return mal(tr('Al gráfico le falta el título', 'The chart is missing its title'), avisado ?? tr('Los datos están bien. Añade `plt.title("…")` antes de `plt.show()`. Con `ax`, es `ax.set_title("…")`.', 'The data is right. Add `plt.title("…")` before `plt.show()`. With `ax`, it\'s `ax.set_title("…")`.'));
  if (b.titulo && !op.tituloLibre && limpio(u.titulo) !== limpio(b.titulo)) return mal(tr('El título no es el que se pide', "The title isn't the one asked for"), tr(`El tuyo es "${u.titulo}" y se pide "${b.titulo}".`, `Yours is "${u.titulo}" and "${b.titulo}" is asked for.`));
  for (const [eje, funcion] of [['x', 'xlabel'], ['y', 'ylabel']]) {
    if (!b[eje]) continue;
    const cual = eje === 'x' ? tr('de abajo (`x`)', 'bottom (`x`)') : tr('de la izquierda (`y`)', 'left (`y`)');
    if (!limpio(u[eje])) return mal(tr(`Falta el nombre del eje ${cual}`, `The ${cual} axis has no name`), avisado ?? tr(`Los datos están bien. Añade \`plt.${funcion}("…")\` antes de \`plt.show()\`: sin él, nadie sabe qué se mide. Con \`ax\`, es \`ax.set_${funcion}("…")\`.`, `The data is right. Add \`plt.${funcion}("…")\` before \`plt.show()\`: without it, nobody knows what is being measured. With \`ax\`, it's \`ax.set_${funcion}("…")\`.`));
    if (op.ejesLibres || limpio(u[eje]) === limpio(b[eje])) continue;
    if (limpio(u.x) === limpio(b.y)) return mal(tr('Los nombres de los ejes están cambiados', 'The names of the axes are swapped'), tr('`plt.xlabel` es el de **abajo** y `plt.ylabel`, el de la **izquierda**.', '`plt.xlabel` is the **bottom** one and `plt.ylabel`, the one on the **left**.'));
    return mal(tr(`El nombre del eje ${cual} no es el que se pide`, `The name of the ${cual} axis isn't the one asked for`), tr(`El tuyo es "${u[eje]}" y se pide "${b[eje]}".`, `Yours is "${u[eje]}" and "${b[eje]}" is asked for.`));
  }
  if (b.leyenda?.length) {
    if (!u.leyenda) return mal(tr('Falta la leyenda', 'The legend is missing'), tr('Con varias líneas o grupos hay que decir **cuál es cuál**. Pon `label="…"` al dibujar cada uno y, después, `plt.legend()`.', 'With several lines or groups you have to say **which is which**. Put `label="…"` when drawing each one and, afterwards, `plt.legend()`.'));
    if (!u.leyenda.length) return mal(tr('La leyenda está vacía', 'The legend is empty'), avisado);
    const falta = b.leyenda.find((t) => !u.leyenda.some((x) => nombre(x) === nombre(t)));
    if (falta) return mal(tr(`En la leyenda falta \`${falta}\``, `\`${falta}\` is missing from the legend`), tr(`La tuya dice ${lista(u.leyenda, 6)}. El nombre sale del \`label\` de cada uno.`, `Yours says ${lista(u.leyenda, 6)}. The name comes from the \`label\` of each one.`));
    // Los nombres están, pero ¿cada uno en su línea?
    const cruzada = b.lineas.find((l) => u.lineas.some((x) => nombre(x.nombre) === nombre(l.nombre) && !iguales(x.y, l.y)));
    if (cruzada && b.tipo === 'lineas') return mal(tr(`En la leyenda, \`${cruzada.nombre}\` señala otra línea`, `In the legend, \`${cruzada.nombre}\` points to another line`), tr('Los nombres están cambiados: cada `label` tiene que ir con sus datos.', 'The names are swapped: each `label` has to go with its data.'));
  }
  return null;
}
