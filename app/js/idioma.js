// El idioma de la app: español ('es') o inglés ('en'). Se elige con el botón de la barra y se guarda en el navegador.
//
// - Los textos de las pantallas van en pareja, en su sitio: tr('Siguiente', 'Next') da el que toca.
// - Los temas en inglés están en contenido/en/: solo los textos. El código, las soluciones y los datos salen siempre
//   del tema en español (traducirTema los junta). Así solo hay una versión de cada ejercicio.

import { leer, escribir } from './util.js';

let actual = leer('idioma') === 'en' ? 'en' : 'es';
document.documentElement.lang = actual;

export const idioma = () => actual;
export const tr = (es, en) => (actual === 'en' ? en : es);
export const pct = (n) => tr(`${n} %`, `${n}%`);
export const fechaLarga = (fecha, opciones) => new Date(fecha).toLocaleDateString(tr('es', 'en-GB'), opciones);

export function ponerIdioma(nuevo) {
  actual = nuevo === 'en' ? 'en' : 'es';
  escribir('idioma', actual);
  document.documentElement.lang = actual;
}

// El nombre de un tema, una etapa, una base de datos…: { titulo, tituloEn } o { nombre, nombreEn }.
export const tituloDe = (x) => tr(x.titulo, x.tituloEn ?? x.titulo);
export const nombreDe = (x) => tr(x.nombre, x.nombreEn ?? x.nombre);

// ---------- Juntar un tema con sus textos en inglés ----------
// En las listas de objetos, el inglés trae solo los textos. Este es el campo (o los campos, en orden) al que va cada uno.
const CAMPOS = {
  sintaxis: ['nota'], operadores: ['significa', 'ejemplo', 'op'], opciones: ['texto', 'porque'],
};

// es: lo que hay en el tema en español. en: lo mismo en inglés, con huecos (null) donde no hay nada que traducir.
function juntar(es, en, campo) {
  if (en === undefined || en === null) return es;
  if (Array.isArray(es) && Array.isArray(en)) return es.map((x, i) => juntarElemento(x, en[i], campo));
  if (es && typeof es === 'object' && !Array.isArray(es)) {
    const r = { ...es };
    for (const k of Object.keys(en)) r[k] = k === 'ejercicios' ? es[k].map((e) => juntar(e, en[k][e.id])) : juntar(es[k], en[k], k);
    return r;
  }
  return en;
}
function juntarElemento(es, en, campo) {
  if (en === undefined || en === null) return es;
  if (Array.isArray(es) && typeof en === 'string') return [es[0], en]; // explicacion: [código, texto]
  if (es && typeof es === 'object' && !Array.isArray(es) && (typeof en === 'string' || Array.isArray(en))) {
    const r = { ...es };
    [en].flat().forEach((texto, i) => { if (texto !== null) r[CAMPOS[campo][i]] = texto; });
    return r;
  }
  return juntar(es, en, campo);
}
export const traducirTema = (tema, en) => juntar(tema, en);
