// Revisa los temas en inglés (contenido/en/). Solo lo usan las pruebas (pruebas.html): la app no lo carga.
//
// soloTextos(tema) devuelve la "plantilla" de un tema: la forma que tiene que tener su archivo en inglés, con los textos
// en español donde hay que traducir y null donde no hay nada que traducir (código, datos…).

import { md } from './util.js';

const conTexto = (s) => (typeof s === 'string' && /\p{L}{2,}/u.test(s.replace(/`[^`]*`/g, '')) ? s : null);
const limpiar = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== null
  && !(Array.isArray(v) && v.every((x) => x === null))));
const textos = (lista) => lista?.map(conTexto);
const segundos = (lista) => lista?.map((par) => (Array.isArray(par) ? conTexto(par[1]) : null)); // [código, texto]

export function soloTextos(tema) {
  const ex = tema.explicacion, tablaDeTexto = tema.tipo === 'teoria' || ex.operadoresTexto;
  const video = (v) => (!v || v.pendiente ? null : limpiar({ duracion: conTexto(v.duracion?.replace(/\bmin\b/, '')) && v.duracion, nota: conTexto(v.nota) }));
  return limpiar({
    aviso: conTexto(tema.aviso),
    paraQue: conTexto(tema.paraQue),
    encargo: tema.encargo && limpiar({ quien: conTexto(tema.encargo.quien), pide: conTexto(tema.encargo.pide), decision: conTexto(tema.encargo.decision) }),
    explicacion: limpiar({
      bullets: textos(ex.bullets),
      diagrama: ex.diagrama && limpiar({ titulo: conTexto(ex.diagrama.titulo), pie: conTexto(ex.diagrama.pie) }),
      sintaxis: ex.sintaxis?.map((s) => conTexto(s.nota)),
      operadoresTitulo: conTexto(ex.operadoresTitulo),
      operadoresColumnas: textos(ex.operadoresColumnas),
      operadores: ex.operadores?.map((o) => (tablaDeTexto ? [conTexto(o.significa), conTexto(o.ejemplo), conTexto(o.op)] : conTexto(o.significa))),
      ejemplos: ex.ejemplos?.map((e) => limpiar({ titulo: conTexto(e.titulo), comentarios: textos(e.comentarios),
        minireto: e.minireto && limpiar({ pregunta: conTexto(e.minireto.pregunta), respuesta: conTexto(e.minireto.respuesta) }) })),
      erroresTipicos: textos(ex.erroresTipicos),
    }),
    video: video(tema.video),
    videos: tema.videos?.map(video),
    ejercicios: Object.fromEntries(tema.ejercicios.map((e) => [e.id, limpiar({
      titulo: tema.tipo === 'caso' ? conTexto(e.titulo) : undefined, // solo se enseña en los casos
      contexto: conTexto(e.contexto), enunciado: conTexto(e.enunciado),
      opciones: e.opciones?.map((o) => [conTexto(o.texto), conTexto(o.porque)]),
      pistas: textos(e.pistas), pruebas: segundos(e.pruebas), explicacion: segundos(e.explicacion), errores: textos(e.errores),
      grafico: conTexto(e.grafico?.porQueTipo) ? { porQueTipo: e.grafico.porQueTipo } : undefined,
    })])),
    chuleta: { bullets: textos(tema.chuleta.bullets) },
    test: tema.test.map((q) => limpiar({ pregunta: conTexto(q.pregunta), opciones: q.codigo ? undefined : textos(q.opciones), explicacion: conTexto(q.explicacion) })),
  });
}

// ---------- Comparar cada texto con el suyo en español ----------
const codigos = (s) => [...new Set([...s.matchAll(/`([^`]+)`/g)].map((m) => m[1].trim()))].sort();
const sinCodigo = (s) => s.replace(/`[^`]*`/g, ' ');
// 1.234,5 y 1,234.5 son el mismo número: se comparan solo las cifras.
const cifras = (s) => [...new Set((sinCodigo(s).match(/\d+(?:[.,\s]\d+)*/g) ?? []).map((n) => n.replace(/\D/g, '')))].sort();
const ESPANOL = /[¿¡]|(^|[\s(*])(que|los|las|una|para|con|pero|cuando|porque|tabla|filas|columna|también|más)(?=[\s,.;:)*]|$)/i;
const distintos = (a, b) => [...a.filter((x) => !b.includes(x)).map((x) => `falta ${x}`), ...b.filter((x) => !a.includes(x)).map((x) => `sobra ${x}`)];

// El trozo en español que queda en un texto en inglés, sin contar el código ni lo que va entre comillas.
export const quedaEspanol = (x) => sinCodigo(x).replace(/["“«][^"”»]*["”»]/g, ' ').match(ESPANOL)?.[0].trim();

// Devuelve la lista de problemas (vacía si la traducción está completa y dice lo mismo).
export function revisar(tema, en) {
  const problemas = [];
  const mirar = (es, x, donde) => {
    if (es === null || es === undefined) {
      if (x !== null && x !== undefined) problemas.push(`${donde}: aquí no hay nada que traducir`);
    } else if (typeof es === 'string') {
      if (typeof x !== 'string' || !x.trim()) { problemas.push(`${donde}: falta la traducción`); return; }
      // Un enunciado en inglés puede nombrar además las columnas: "the salary (`sueldo`)".
      const c = distintos(codigos(es), codigos(x)).filter((d) => !(donde.endsWith('.enunciado') && d.startsWith('sobra')));
      if (c.length) problemas.push(`${donde}: código distinto (${c.join(' · ')})`);
      const n = distintos(cifras(es), cifras(x));
      if (n.length) problemas.push(`${donde}: cifras distintas (${n.join(' · ')})`);
      const resto = quedaEspanol(x);
      if (resto) problemas.push(`${donde}: parece que queda español ("${resto}")`);
      if (md(x).replace(/<code>.*?<\/code>/gs, '').includes('**')) problemas.push(`${donde}: hay una negrita sin cerrar`);
    } else if (Array.isArray(es)) {
      if (!Array.isArray(x) || x.length !== es.length) { problemas.push(`${donde}: tiene ${x?.length ?? 0} elementos y tendría que tener ${es.length}`); return; }
      es.forEach((e, i) => mirar(e, x[i], `${donde}[${i}]`));
    } else {
      for (const k of new Set([...Object.keys(es), ...Object.keys(x ?? {})])) mirar(es[k], x?.[k], donde ? `${donde}.${k}` : k);
    }
  };
  mirar(soloTextos(tema), en, '');
  // La nota avisa de que el vídeo está en español, y solo cuando lo está.
  tema.videos?.forEach((v, i) => {
    const avisa = /^In Spanish\b/.test(en?.videos?.[i]?.nota ?? '');
    if (avisa && v.idioma === 'Inglés') problemas.push(`videos[${i}].nota: dice que el vídeo está en español, y está en inglés`);
    if (!avisa && v.idioma === 'Español' && v.nota) problemas.push(`videos[${i}].nota: falta avisar de que el vídeo está en español`);
  });
  return problemas;
}
