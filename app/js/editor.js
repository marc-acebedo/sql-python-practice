// Editor de código con colores (CodeMirror 5, cargado desde internet sin paso de compilación).
// Si CodeMirror no carga (sin conexión), se usa un cuadro de texto normal: la app sigue funcionando.

import { cargarScript, cargarCSS, esc } from './util.js';
import { tr } from './idioma.js';

const CM = 'https://cdn.jsdelivr.net/npm/codemirror@5.65.21';
const MODOS = { sql: 'text/x-pgsql', python: 'python' };
let listo;

function cargarCodeMirror() {
  listo ??= (async () => {
    cargarCSS(`${CM}/lib/codemirror.min.css`);
    await cargarScript(`${CM}/lib/codemirror.min.js`);
    await Promise.all([
      cargarScript(`${CM}/mode/sql/sql.min.js`),
      cargarScript(`${CM}/mode/python/python.min.js`),
      cargarScript(`${CM}/addon/display/placeholder.min.js`),
      cargarScript(`${CM}/addon/runmode/runmode.min.js`),
    ]);
    return window.CodeMirror;
  })().catch(() => null);
  return listo;
}

// Crea un editor dentro de `contenedor`. Devuelve { valor(), poner(texto), foco() }.
export async function crearEditor(contenedor, { valor = '', lenguaje = 'sql', alEjecutar, placeholder = '' } = {}) {
  contenedor.classList.add('editor');
  const ta = document.createElement('textarea');
  ta.value = valor;
  ta.placeholder = placeholder;
  ta.spellcheck = false;
  ta.setAttribute('autocapitalize', 'off');
  ta.setAttribute('aria-label', tr('Editor de código', 'Code editor'));
  contenedor.replaceChildren(ta);

  const CodeMirror = await cargarCodeMirror();
  if (!CodeMirror) {
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); alEjecutar?.(); }
    });
    return { valor: () => ta.value, poner: (v) => { ta.value = v; }, foco: () => ta.focus() };
  }
  const ejecutar = () => alEjecutar?.();
  const cm = CodeMirror.fromTextArea(ta, {
    mode: MODOS[lenguaje],
    indentUnit: 4,
    tabSize: 4,
    lineWrapping: true,
    viewportMargin: Infinity,
    placeholder,
    extraKeys: {
      'Ctrl-Enter': ejecutar,
      'Cmd-Enter': ejecutar,
      Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection('    ')),
    },
  });
  cm.getInputField().setAttribute('aria-label', tr('Editor de código', 'Code editor'));
  return { valor: () => cm.getValue(), poner: (v) => cm.setValue(v), foco: () => cm.focus() };
}

// Pinta código de solo lectura con colores. Primero sale el texto tal cual; los colores llegan al cargar CodeMirror.
export function colorear(el, codigo, lenguaje = 'sql') {
  el.innerHTML = esc(codigo);
  cargarCodeMirror().then((CodeMirror) => {
    if (CodeMirror?.runMode) CodeMirror.runMode(codigo, MODOS[lenguaje], el);
  });
}
