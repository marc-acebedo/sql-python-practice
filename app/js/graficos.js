// Corrige gráficos (PY-15 y los temas de EDA): compara lo que hay en tu gráfico con lo que hay en el de la solución.
// No se comparan las imágenes, sino el resumen que prepara python-worker.js de cada uno: tipo, datos, título, ejes y leyenda.
// Así da igual el color, el tamaño o si lo has hecho con Matplotlib o con Seaborn.

const TIPOS = {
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

const esNumero = (v) => typeof v === 'number' || (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)));
// Para comparar textos no cuentan las mayúsculas, las tildes, los espacios de más ni el punto final.
const limpio = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').replace(/\.$/, '').trim();
const nombre = (v) => (esNumero(v) ? String(Number(v)) : limpio(v));
// Dos enteros tienen que ser idénticos; con decimales se admite un redondeo pequeño.
const igual = (a, b) => a === b || (esNumero(a) && esNumero(b)
  ? !(Number.isInteger(Number(a)) && Number.isInteger(Number(b))) && Math.abs(a - b) <= 0.005 * Math.max(Math.abs(a), Math.abs(b))
  : nombre(a) === nombre(b));
const iguales = (a, b) => a.length === b.length && a.every((v, i) => igual(v, b[i]));
const ver = (v) => (esNumero(v) ? String(Math.round(Number(v) * 100) / 100).replace('.', ',') : String(v));
const lista = (l, max = 4) => l.slice(0, max).map((v) => `\`${ver(v)}\``).join(', ') + (l.length > max ? '…' : '');
const mal = (mensaje, detalle) => ({ ok: false, mensaje, detalle });

// Una descripción corta, para quien no puede ver la imagen.
export function describir(ejes = []) {
  return ejes.length ? `Gráfico: ${ejes.map((g) => `${TIPOS[g.tipo][0]}${g.titulo ? `, "${g.titulo}"` : ''}`).join('; ')}` : 'Gráfico';
}

// Fallos que no dan error y se ven en cualquier gráfico, aunque solo le des a Ejecutar.
export function avisos({ ejes = [], codigo = '' }) {
  const lineas = [];
  const pisada = codigo.match(/\bplt\.(title|xlabel|ylabel|legend|xlim|ylim|show|figure)\s*=(?!=)/)?.[1];
  if (pisada) lineas.push(`Has escrito \`plt.${pisada} = …\`, y así no cambia nada en el gráfico: \`${pisada}\` es una función. Se escribe con **paréntesis**: \`plt.${pisada}("…")\`.`);
  if (ejes.some((g) => g.leyenda && !g.leyenda.length)) lineas.push('La leyenda está **vacía**. Cada línea o grupo tiene que llevar su nombre al dibujarlo: `plt.plot(x, y, label="Madrid")`. Y `plt.legend()` va después.');
  if (/\bplt\.show\b(?!\s*[(=])/.test(codigo)) lineas.push('A `plt.show` le faltan los paréntesis: `plt.show()`.');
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
    return mal('Tu código no dibuja ningún gráfico', '`plt.figure()` solo abre una hoja en blanco, y `plt.title()` le pone el título. Falta la función que **dibuja los datos**: `plt.bar(…)`, `plt.plot(…)`…');
  if (u.length !== b.length)
    return u.length < b.length
      ? mal(`Se piden ${b.length} gráficos y ${u.length === 1 ? 'sale 1' : `salen ${u.length}`}`, 'Si no enseñas el primero con `plt.show()` antes de empezar el segundo, los dos se dibujan **uno encima del otro**. Si van en la misma figura, cada uno necesita su hueco: `plt.subplot(…)` o `axes[0]`, `axes[1]`…')
      : mal(`${b.length === 1 ? 'Se pide 1 gráfico' : `Se piden ${b.length} gráficos`} y salen ${u.length}`, 'Todo lo que dibujas va al mismo gráfico **hasta** que escribes `plt.show()` o `plt.figure()`. ¿Hay alguno de más en medio, o dentro de un bucle?');
  for (let i = 0; i < b.length; i++) {
    const c = compararUno(u[i], b[i], op, avisado);
    if (c) return b.length > 1 ? { ...c, mensaje: `Gráfico ${i + 1}: ${c.mensaje[0].toLowerCase()}${c.mensaje.slice(1)}` } : c;
  }
  return null;
}

function compararUno(u, b, op, avisado) {
  if (u.tipo !== b.tipo)
    return mal(`Has dibujado ${TIPOS[u.tipo][0]} y se pide ${TIPOS[b.tipo][0]}`, op.porQueTipo ?? `La función es ${TIPOS[b.tipo][1]}.`);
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
    return mal(`${cuales} no son ${cuales === 'Las cajas' ? 'las' : 'los'} que se piden`, `Tienes ${lista(u.map((c) => c.nombre), 6)}, y deberían ser ${lista(b.map((c) => c.nombre), 6)}. Abajo (\`x\`) va la columna con los **grupos**, y a la izquierda (\`y\`), la de los números.`);
  for (const [n, c] of mb) if (!igual(mu.get(n).mediana, c.mediana) || !igual(mu.get(n).q3, c.q3))
    return mal(`${cual} \`${ver(c.nombre)}\` no está ${cual === 'La caja' ? 'hecha' : 'hecho'} con los datos que tocan`, `Su mediana es ${ver(mu.get(n).mediana)} y debería ser ${ver(c.mediana)}. Revisa la columna y los filtros.`);
  return null;
}

const COMPARAR = {
  barras(u, b, op) {
    const [nu, nb] = [u.barras.map((x) => x[0]), b.barras.map((x) => x[0])];
    if (nu.length && nu.every(esNumero) && !nb.every(esNumero) && u.barras.length !== b.barras.length)
      return mal('Los nombres y los valores están al revés', 'Primero van los **nombres** (una barra por cada uno) y después los **valores** (lo que mide cada barra): `plt.bar(nombres, valores)`.');
    if (nu.length !== nb.length)
      return mal(`Hay ${nu.length} ${nu.length === 1 ? 'barra' : 'barras'} y deberían ser ${nb.length}`, nu.length > nb.length ? '¿Falta filtrar los datos antes de dibujar?' : '¿Has filtrado de más, o se repite algún nombre? Dos barras con el mismo nombre se dibujan una encima de la otra.');
    const falta = nb.find((n) => !nu.some((x) => nombre(x) === nombre(n)));
    if (falta !== undefined) return mal(`Falta la barra \`${ver(falta)}\``, `Tus barras son ${lista(nu, 6)}.`);
    for (const [n, valor] of b.barras) {
      const tuyo = u.barras.find((x) => nombre(x[0]) === nombre(n))[1];
      if (!igual(tuyo, valor)) return mal(`La barra \`${ver(n)}\` no mide lo que toca`, `Mide ${ver(tuyo)} y debería medir ${ver(valor)}. Revisa el cálculo de antes, o si los nombres y los valores van en el mismo orden.`);
    }
    // Tumbadas, la primera barra queda abajo: vale en los dos sentidos.
    const mismo = iguales(nu.map(nombre), nb.map(nombre)) || (u.horizontal && iguales([...nu].reverse().map(nombre), nb.map(nombre)));
    if (op.orden && !mismo) return mal('Las barras están en otro orden', `Las tuyas van así: ${lista(nu)} Deberían ir así: ${lista(nb)} Ordena los datos **antes** de dibujar.`);
    return null;
  },
  lineas(u, b) {
    if (u.lineas.length !== b.lineas.length)
      return mal(`Hay ${u.lineas.length} ${u.lineas.length === 1 ? 'línea' : 'líneas'} y deberían ser ${b.lineas.length}`, u.lineas.length < b.lineas.length ? 'Hace falta un `plt.plot(…)` por cada línea, todos **antes** del `plt.show()`.' : '¿Hay algún `plt.plot(…)` repetido?');
    for (const l of b.lineas) {
      const misma = (x) => iguales(x.x.map(nombre), l.x.map(nombre)) && iguales(x.y, l.y);
      if (u.lineas.some(misma)) continue;
      if (u.lineas.some((x) => iguales(x.y.map(nombre), l.x.map(nombre)))) return mal('Los ejes están cambiados', 'Primero va lo del eje de abajo (`x`), casi siempre el **tiempo**, y después lo que mides (`y`): `plt.plot(meses, ventas)`.');
      const pares = (x) => x.x.map((v, i) => `${nombre(v)}=${ver(x.y[i])}`);
      if (u.lineas.some((x) => iguales(pares(x).sort(), pares(l).sort())))
        return mal('Los puntos de la línea están en otro orden', `Los datos están bien, pero abajo se lee ${lista(u.lineas[0].x)} y debería leerse ${lista(l.x)} Una línea en desorden cuenta una historia **falsa**.`);
      const parecida = u.lineas.find((x) => x.nombre === l.nombre) ?? u.lineas[b.lineas.indexOf(l)];
      if (parecida.x.length !== l.x.length) return mal(`Una línea tiene ${parecida.x.length} puntos y debería tener ${l.x.length}`, 'Revisa los datos que le pasas: puede sobrar o faltar un filtro.');
      const i = l.y.findIndex((v, k) => !igual(v, parecida.y[k]));
      return mal(`Los datos de ${b.lineas.length > 1 ? 'una línea' : 'la línea'} no son los que tocan`, i >= 0 ? `En \`${ver(l.x[i])}\` tu línea vale ${ver(parecida.y[i])} y debería valer ${ver(l.y[i])}.` : `Abajo se lee ${lista(parecida.x)} y debería leerse ${lista(l.x)}`);
    }
    return null;
  },
  puntos(u, b) {
    const orden = (p, i, j) => p.map((x) => [x[i], x[j]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const mismos = (x, y) => x.length === y.length && x.every((p, i) => iguales(p, y[i]));
    const bien = orden(b.puntos, 0, 1);
    if (mismos(orden(u.puntos, 0, 1), bien)) return null;
    if (mismos(orden(u.puntos, 1, 0), bien)) return mal('Los ejes están cambiados', 'Los puntos son los buenos, pero lo de abajo está a la izquierda y al revés. En `plt.scatter(x, y)`, primero va lo que crees que **influye** (abajo) y después el **resultado** (a la izquierda).');
    return mal(u.puntos.length === b.puntos.length ? 'Los puntos no son los que tocan' : `Hay ${u.puntos.length} puntos y deberían ser ${b.puntos.length}`, 'Revisa qué dos columnas has puesto y si hacía falta filtrar antes.');
  },
  histograma(u, b) {
    const suma = (g) => g.histograma.reduce((t, x) => t + x[2], 0);
    const [desdeU, desdeB, hastaU, hastaB] = [u.histograma[0][0], b.histograma[0][0], u.histograma.at(-1)[1], b.histograma.at(-1)[1]];
    if (suma(b) > 1.5 && suma(u) <= 1.5) return mal('La altura no es una cantidad', 'Con `density` las barras miden proporciones. Quítalo, para que cada barra diga **cuántos** hay.');
    if (Math.round(suma(u)) !== Math.round(suma(b)) || !igual(desdeU, desdeB) || !igual(hastaU, hastaB))
      return mal('El histograma no está hecho con los datos que tocan', `El tuyo cuenta ${Math.round(suma(u))} datos, de ${ver(desdeU)} a ${ver(hastaU)}. Debería contar ${Math.round(suma(b))}, de ${ver(desdeB)} a ${ver(hastaB)}. Revisa la columna y los filtros.`);
    if (u.histograma.length !== b.histograma.length)
      return mal(`Tu histograma tiene ${u.histograma.length} barras y se piden ${b.histograma.length}`, `Los datos están bien. El número de barras se elige con \`bins\`: \`bins=${b.histograma.length}\`.`);
    return null;
  },
  cajas(u, b) {
    const c = compararGrupos(u.cajas, b.cajas, 'Las cajas', 'La caja');
    if (c) return c;
    if (u.atipicos && !b.atipicos) return mal('Se ven los valores atípicos', 'Son los puntos sueltos de fuera de las cajas. Se pide no enseñarlos: añade `showfliers=False`.');
    return null;
  },
  violines: (u, b) => compararGrupos(u.violines, b.violines, 'Los violines', 'El violín'),
  mapa({ mapa: u }, { mapa: b }) {
    const tamano = (m) => `${m.valores.length} filas y ${m.valores[0].length} columnas`;
    const girado = u.valores[0].map((_, i) => u.valores.map((f) => f[i]));
    if (tamano(u) !== tamano(b) || !u.valores.every((f, i) => iguales(f, b.valores[i]))) {
      if (girado.length === b.valores.length && girado.every((f, i) => iguales(f, b.valores[i])))
        return mal('Las filas y las columnas del mapa están cambiadas', 'Los números son los buenos, pero lo de abajo tendría que estar a la izquierda. Revisa cuál de las dos cosas va en las **filas** de la tabla.');
      if (tamano(u) !== tamano(b)) return mal(`Tu mapa tiene ${tamano(u)}`, `Debería tener ${tamano(b)}. Revisa la tabla que le pasas a \`sns.heatmap\`.`);
      const f = u.valores.findIndex((x, i) => !iguales(x, b.valores[i]));
      const c = u.valores[f].findIndex((x, i) => !igual(x, b.valores[f][i]));
      return mal('Las casillas del mapa no tienen los números que tocan', `En \`${b.filas[f]}\` y \`${b.columnas[c]}\` hay ${ver(u.valores[f][c])} y debería haber ${ver(b.valores[f][c])}.`);
    }
    for (const [lado, texto] of [['filas', 'las filas'], ['columnas', 'las columnas']])
      if (u[lado].every(Boolean) && b[lado].every(Boolean) && !iguales(u[lado].map(nombre), b[lado].map(nombre)))
        return mal(`Los nombres de ${texto} no son los que tocan`, `Los tuyos son ${lista(u[lado], 6)}, y deberían ser ${lista(b[lado], 6)}.`);
    if (b.anotado && !u.anotado) return mal('Faltan los números dentro de las casillas', 'Con el color se ve dónde mirar, pero no **cuánto** hay. Añade `annot=True`.');
    return null;
  },
  // Un árbol (PY-26): las mismas casillas, con la misma pregunta y la misma respuesta. Los nombres se miran al final.
  arbol({ arbol: u }, { arbol: b }) {
    const dato = (c, que) => c.find((l) => l.includes(que)) ?? '';
    const filas = (c) => dato(c, 'samples = ');
    if (u.length !== b.length || !iguales(u.map(filas), b.map(filas)))
      return mal(u.length === b.length ? 'El árbol no hace las preguntas que tocan' : `Tu árbol tiene ${u.length} casillas y debería tener ${b.length}`, 'Revisa con qué columnas y con qué filas lo entrenas (`X_train`, `y_train`), y si se pide un `max_depth`.');
    if (u.some((c) => /^x\[\d+\]/.test(c[0]))) return mal('En el árbol no se ve qué columna es cada una', 'Sale `x[0]`, `x[1]`… Dale los nombres: `feature_names=X.columns`.');
    if (b.some((c) => dato(c, 'class = ')) && !u.some((c) => dato(c, 'class = '))) return mal('En el árbol no se ve qué contesta cada casilla', 'Falta decirle las respuestas posibles: `class_names=modelo.classes_`.');
    if (!iguales(u.map((c) => dato(c, 'class = ')), b.map((c) => dato(c, 'class = ')))) return mal('Las respuestas del árbol están cambiadas', 'El orden de `class_names` tiene que ser el del modelo. Lo más seguro es `class_names=modelo.classes_`.');
    if (!iguales(u.map((c) => dato(c, '<=')), b.map((c) => dato(c, '<=')))) return mal('Los nombres de las columnas no son los que tocan', 'Tienen que ser las mismas columnas con las que has entrenado, y en el mismo orden: `feature_names=X.columns`.');
    return null;
  },
  tarta(u, b) {
    const de = (g) => new Map(g.tarta.map(([n, v]) => [nombre(n), v]));
    const [mu, mb] = [de(u), de(b)];
    if (u.tarta.length !== b.tarta.length) return mal(`Hay ${u.tarta.length} porciones y deberían ser ${b.tarta.length}`, 'Revisa los datos que le pasas a `plt.pie`.');
    if (u.tarta.every(([n]) => !n)) return mal('Las porciones no tienen nombre', 'Pásale los nombres, en el mismo orden que los valores: `plt.pie(valores, labels=nombres)`.');
    for (const [n, v] of b.tarta) if (!igual(mu.get(nombre(n)) ?? -1, mb.get(nombre(n)))) return mal(`La porción \`${ver(n)}\` no es la que toca`, `Debería ser el ${ver(v * 100)} %. Revisa si los nombres y los valores van en el mismo orden.`);
    return null;
  },
};

// ---------- Título, ejes y leyenda ----------
function compararTextos(u, b, op, avisado) {
  if (b.titulo && !limpio(u.titulo)) return mal('Al gráfico le falta el título', avisado ?? 'Los datos están bien. Añade `plt.title("…")` antes de `plt.show()`. Con `ax`, es `ax.set_title("…")`.');
  if (b.titulo && !op.tituloLibre && limpio(u.titulo) !== limpio(b.titulo)) return mal('El título no es el que se pide', `El tuyo es "${u.titulo}" y se pide "${b.titulo}".`);
  for (const [eje, funcion] of [['x', 'xlabel'], ['y', 'ylabel']]) {
    if (!b[eje]) continue;
    const cual = eje === 'x' ? 'de abajo (`x`)' : 'de la izquierda (`y`)';
    if (!limpio(u[eje])) return mal(`Falta el nombre del eje ${cual}`, avisado ?? `Los datos están bien. Añade \`plt.${funcion}("…")\` antes de \`plt.show()\`: sin él, nadie sabe qué se mide. Con \`ax\`, es \`ax.set_${funcion}("…")\`.`);
    if (op.ejesLibres || limpio(u[eje]) === limpio(b[eje])) continue;
    if (limpio(u.x) === limpio(b.y)) return mal('Los nombres de los ejes están cambiados', '`plt.xlabel` es el de **abajo** y `plt.ylabel`, el de la **izquierda**.');
    return mal(`El nombre del eje ${cual} no es el que se pide`, `El tuyo es "${u[eje]}" y se pide "${b[eje]}".`);
  }
  if (b.leyenda?.length) {
    if (!u.leyenda) return mal('Falta la leyenda', 'Con varias líneas o grupos hay que decir **cuál es cuál**. Pon `label="…"` al dibujar cada uno y, después, `plt.legend()`.');
    if (!u.leyenda.length) return mal('La leyenda está vacía', avisado);
    const falta = b.leyenda.find((t) => !u.leyenda.some((x) => nombre(x) === nombre(t)));
    if (falta) return mal(`En la leyenda falta \`${falta}\``, `La tuya dice ${lista(u.leyenda, 6)}. El nombre sale del \`label\` de cada uno.`);
    // Los nombres están, pero ¿cada uno en su línea?
    const cruzada = b.lineas.find((l) => u.lineas.some((x) => nombre(x.nombre) === nombre(l.nombre) && !iguales(x.y, l.y)));
    if (cruzada && b.tipo === 'lineas') return mal(`En la leyenda, \`${cruzada.nombre}\` señala otra línea`, 'Los nombres están cambiados: cada `label` tiene que ir con sus datos.');
  }
  return null;
}
