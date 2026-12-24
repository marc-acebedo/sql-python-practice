// Pequeñas ayudas que usan varias pantallas.

// Escapa texto para meterlo en HTML sin que se interprete como etiquetas.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Formato mínimo para el contenido: `código` y **negrita**. El texto se escapa primero.
export const md = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

// Guardar y leer en el navegador (localStorage). Si no deja (cookies bloqueadas, memoria llena), los datos se quedan
// en la memoria de esta pestaña: la app sigue funcionando, pero se pierden al cerrarla. app.js enseña el aviso.
const memoria = new Map();
export function leer(clave) {
  if (memoria.has(clave)) return memoria.get(clave);
  try { return localStorage.getItem(clave); } catch { return null; }
}
export function escribir(clave, valor) {
  try { localStorage.setItem(clave, valor); memoria.delete(clave); }
  catch { memoria.set(clave, valor); window.dispatchEvent(new Event('sin-guardar')); }
}
export function sePuedeGuardar() {
  try { localStorage.setItem('prueba', '1'); localStorage.removeItem('prueba'); return true; } catch { return false; }
}

// Carga un script clásico (no módulo) una sola vez.
const cargados = {};
export function cargarScript(url) {
  // util.js no puede usar idioma.js (idioma.js ya lo usa a él): este mensaje va en los dos idiomas.
  return (cargados[url] ??= new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = url; s.onload = ok; s.onerror = () => mal(new Error(`No se ha podido cargar ${url}. ¿Hay conexión a internet? / Couldn't load it. Are you online?`));
    document.head.append(s);
  }));
}

export function cargarCSS(url) {
  if (document.querySelector(`link[href="${url}"]`)) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = url;
  document.head.append(l);
}
