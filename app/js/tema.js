// Pantalla de un tema: pestañas Aprende · Practica · Chuleta · Mini-test, y el panel de tablas.
// Sirve para los dos itinerarios: los temas de SQL usan sql.js (PGlite) y los de Python, python.js (Pyodide).
// Y para los tres tipos de tema: 'practica'; 'teoria', que puede no tener código, y 'caso', que empieza con un encargo y va por pasos.

import * as sql from './sql.js';
import * as python from './python.js';
import * as progreso from './progreso.js';
import { crearEditor, colorear } from './editor.js';
import { avisos, describir } from './graficos.js';
import { esc, md } from './util.js';
import { tr, pct, fechaLarga, nombreDe } from './idioma.js';

export const nombreNivel = (n) => [tr('Calentamiento', 'Warm-up'), tr('Completar', 'Fill in'), tr('Escribir', 'Write'), tr('Corregir', 'Fix'), tr('Reto', 'Challenge')][n - 1];
const SECCIONES = ['aprende', 'practica', 'chuleta', 'test'];
const palabraFilas = (n) => (n === 1 ? tr('fila', 'row') : tr('filas', 'rows'));

const avisarProgreso = () => window.dispatchEvent(new Event('progreso'));
const baseDe = (tema, x) => x?.base || tema.base;
const esPython = (tema) => tema.itinerario === 'python';
const lenguaje = (tema) => (esPython(tema) ? 'python' : 'sql');
const esCaso = (tema) => tema.tipo === 'caso';
const nombreSeccion = (tema, id) => (esCaso(tema) && { aprende: tr('El caso', 'The case'), practica: tr('Pasos', 'Steps') }[id])
  || { aprende: tr('Aprende', 'Learn'), practica: tr('Practica', 'Practise'), chuleta: tr('Chuleta', 'Cheat sheet'), test: tr('Mini-test', 'Mini-quiz') }[id];
// Lo que pone encima de un ejercicio: su nivel o, en un caso real, qué paso es.
const etiquetaDe = (tema, e) => (esCaso(tema)
  ? `${tr('Paso', 'Step')} ${tema.ejercicios.indexOf(e) + 1} ${tr('de', 'of')} ${tema.ejercicios.length} · ${e.titulo}`
  : `${tr('Nivel', 'Level')} ${e.nivel} · ${nombreNivel(e.nivel)}`);

export async function pintarTema(app, tema, seccion = 'aprende', num = '1') {
  if (!SECCIONES.includes(seccion)) seccion = 'aprende';
  const p = progreso.cargar();
  const hechos = tema.ejercicios.filter((e) => p.ejercicios[`${tema.id}/${e.id}`]?.ok).length;
  app.innerHTML = `
    <header class="tema-cabecera">
      <a class="volver" href="#/">← ${tr('Todos los temas', 'All topics')}</a>
      <h1>${esc(tema.titulo)}</h1>
      <p class="origen">${tema.origen.map(esc).join(' · ')}</p>
      ${tema.soloEspanol ? '<p class="aviso-datos">🌍 This topic is still only in Spanish. We are translating them little by little.</p>' : ''}
      ${tema.aviso ? `<p class="aviso-datos">${md(tema.aviso)}</p>` : ''}
    </header>
    <nav class="pestanas" aria-label="${tr('Partes del tema', 'Parts of the topic')}">
      ${SECCIONES.map((id) => `<a href="#/tema/${tema.id}/${id}" ${id === seccion ? 'aria-current="page"' : ''}>
        ${nombreSeccion(tema, id)}${id === 'practica' ? ` <span class="peq" data-hechos>${hechos}/${tema.ejercicios.length}</span>` : ''}</a>`).join('')}
    </nav>
    <div data-motor aria-live="polite"></div>
    <div id="seccion"${tema.soloEspanol ? ' lang="es"' : ''}></div>`;
  prepararMotor(tema, app.querySelector('[data-motor]'));
  const cont = app.querySelector('#seccion');
  const n = Math.max(1, Math.min(tema.ejercicios.length, Number(num) || 1));

  if (seccion === 'aprende') await pintarAprende(cont, tema);
  if (seccion === 'practica') await pintarPractica(cont, tema, n);
  if (seccion === 'chuleta') pintarChuleta(cont, tema);
  if (seccion === 'test') pintarTest(cont, tema);

  if (!esPython(tema)) pintarPanelEsquema(app, tema, seccion === 'practica' ? baseDe(tema, tema.ejercicios[n - 1]) : tema.base);
}

// El motor se va cargando mientras lees. Si tarda, `caja` lo dice; si no se puede descargar, ofrece volver a intentarlo.
// La usan los temas y el Repaso.
export function prepararMotor(tema, caja, base = tema.base) {
  const py = esPython(tema);
  if (tema.tipo === 'teoria' || !(py || base)) return; // sin código: no hace falta ningún motor
  if (py ? python.estaListo() && !python.faltaLibreria(tema.librerias) : sql.estaLista(base)) return;
  const nombre = py ? 'Python' : 'SQL';
  const reloj = setTimeout(() => {
    caja.innerHTML = `<p class="aviso-motor"><span class="spinner"></span>
      <span>${tr(`<b>Preparando ${nombre}…</b> La primera vez tarda un poco, porque se descarga en tu navegador. Mientras, puedes ir leyendo.`,
        `<b>Getting ${nombre} ready…</b> The first time takes a moment, because it downloads into your browser. You can start reading meanwhile.`)}</span></p>`;
  }, 500);
  (py ? (tema.librerias ? python.precargar(tema.librerias) : python.preparar()) : sql.prepararBase(base)).then(
    () => { clearTimeout(reloj); caja.innerHTML = ''; },
    (err) => {
      clearTimeout(reloj);
      console.warn(err);
      caja.innerHTML = `<p class="aviso-motor mal"><span>${tr(`<b>No se ha podido preparar ${nombre}.</b> Mira si tienes conexión a internet. Puedes leer el tema, pero no ejecutar código.`,
        `<b>Couldn't get ${nombre} ready.</b> Check your internet connection. You can read the topic, but not run code.`)}</span>
        <button class="boton peq">${tr('Volver a intentarlo', 'Try again')}</button></p>`;
      caja.querySelector('button').addEventListener('click', () => location.reload());
    });
}

// Ejecuta código con el motor del tema y devuelve el HTML del resultado (tabla, salida o error).
async function ejecutarYPintar(tema, codigo, base, archivos) {
  if (esPython(tema)) {
    const r = await python.ejecutar(codigo, { archivos });
    return r.error ? htmlSalidaPython(r, true) + htmlError(r.error) : htmlSalidaPython(r);
  }
  const r = await sql.ejecutar(codigo, base);
  return r.error ? htmlError(r.error) : htmlResultado(r);
}
function textoEjecutando(tema, base = tema.base) {
  if (!esPython(tema)) return sql.estaLista(base) ? tr('Ejecutando…', 'Running…') : tr('Preparando SQL…', 'Getting SQL ready…');
  if (!python.estaListo()) return tr('Preparando Python…', 'Getting Python ready…');
  const falta = python.faltaLibreria(tema.librerias);
  return falta ? tr(`Cargando ${falta}… (solo la primera vez)`, `Loading ${falta}… (first time only)`) : tr('Ejecutando…', 'Running…');
}

// ==========================================================================
// Aprende
// ==========================================================================
async function pintarAprende(cont, tema) {
  const ex = tema.explicacion;
  const colores = ['#4f46e5', '#0d9488', '#d97706', '#db2777'];
  cont.classList.toggle('con-tablas', !!tema.librerias); // lo que imprime pandas no se parte en varias líneas
  cont.innerHTML = `
    <section class="tarjeta bloque para-que">
      <h2>${esCaso(tema) ? tr('💼 El encargo', '💼 The brief') : tr('🎯 Para qué sirve', "🎯 What it's for")}</h2>
      <p>${md(tema.paraQue)}</p>
      ${tema.encargo ? `<ul class="bullets encargo">
        <li><b>${tr('Quién lo pide:', "Who's asking:")}</b> ${md(tema.encargo.quien)}</li>
        <li><b>${tr('Qué necesita:', 'What they need:')}</b> ${md(tema.encargo.pide)}</li>
        <li><b>${tr('Qué decisión depende de ti:', 'What decision depends on you:')}</b> ${md(tema.encargo.decision)}</li></ul>` : ''}
    </section>

    <section class="tarjeta bloque">
      <h2>${esCaso(tema) ? tr('🗺️ El plan', '🗺️ The plan') : tr('💡 La idea', '💡 The idea')}</h2>
      <ul class="bullets">${ex.bullets.map((b) => `<li>${md(b)}</li>`).join('')}</ul>
      ${ex.diagrama ? htmlDiagrama(ex.diagrama) : ''}
    </section>

    ${ex.sintaxis || ex.operadores ? `<section class="tarjeta bloque">
      ${ex.sintaxis ? `<h2>🧩 ${tr('La estructura', 'The structure')}</h2>
      <div class="sintaxis">${ex.sintaxis.map((s, i) =>
        `<span class="parte" style="--c:${colores[i % colores.length]}">${esc(s.codigo)}<sup>${i + 1}</sup></span>`).join('\n')}</div>
      <ol class="leyenda">${ex.sintaxis.map((s, i) =>
        `<li style="--c:${colores[i % colores.length]}"><span class="marca-num">${i + 1}</span><span>${md(s.nota)}</span></li>`).join('')}</ol>` : ''}
      ${ex.operadores ? `
        <h3 ${ex.sintaxis ? 'style="margin-top:20px"' : ''}>${esc(ex.operadoresTitulo ?? tr('Operadores para el WHERE', 'Operators for WHERE'))}</h3>
        <div class="tabla-envoltorio" style="max-height:none">
          <table class="tabla"><thead><tr><th>${esc(ex.operadoresColumnas?.[0] ?? tr('Operador', 'Operator'))}</th><th>${esc(ex.operadoresColumnas?.[1] ?? tr('Significa', 'Meaning'))}</th><th>${esc(ex.operadoresColumnas?.[2] ?? tr('Ejemplo', 'Example'))}</th></tr></thead>
          <tbody>${ex.operadores.map((o) => `<tr><td>${tema.tipo === 'teoria' ? `<b>${esc(o.op)}</b>` : `<code>${esc(o.op)}</code>`}</td><td style="white-space:normal">${md(o.significa)}</td>
            <td${tema.tipo === 'teoria' ? ` style="white-space:normal">${md(o.ejemplo)}` : `><code>${esc(o.ejemplo)}</code>`}</td></tr>`).join('')}</tbody></table>
        </div>` : ''}
    </section>` : ''}

    ${ex.ejemplos?.length ? `<section class="tarjeta bloque">
      <h2>▶️ ${tr('Pruébalo', 'Try it')}</h2>
      <p class="sub">${tr('Edita el código y pulsa <b>Ejecutar</b> (o', 'Edit the code and press <b>Run</b> (or')} <kbd>Ctrl</kbd> + <kbd>Enter</kbd>). ${esPython(tema)
        ? tr('Cada vez empieza de cero.', 'It starts from scratch every time.') : tr('Los datos nunca se estropean.', "You can't break the data.")}</p>
      ${ex.ejemplos.map((e, i) => `
        <div class="ejemplo" data-ejemplo="${i}">
          <div class="ejemplo-titulo">${esc(e.titulo)}</div>
          ${e.archivos ? '<div data-archivos></div>' : ''}
          <div data-editor></div>
          <div class="acciones">
            <button class="boton primario peq" data-ejecutar>▶ ${tr('Ejecutar', 'Run')}</button>
            <button class="boton texto peq" data-restaurar>↺ ${tr('Volver al original', 'Back to the original')}</button>
            ${esPython(tema) ? '' : `<span class="peq">${tr('Base de datos:', 'Database:')} ${esc(nombreDe(sql.BASES[baseDe(tema, e)]))}</span>`}
          </div>
          <div class="salida" aria-live="polite"></div>
          <ul class="comentarios">${e.comentarios.map((c) => `<li>${md(c)}</li>`).join('')}</ul>
          ${e.minireto ? `
            <div class="minireto"><b>${tr('Mini-reto:', 'Mini-challenge:')}</b> ${md(e.minireto.pregunta)}
              <details class="minireto-respuesta"><summary>${tr('Ver la respuesta', 'See the answer')}</summary><p>${md(e.minireto.respuesta)}</p></details>
            </div>` : ''}
        </div>`).join('')}
    </section>` : ''}

    <section class="tarjeta bloque">
      <h2>⚠️ ${tr('Errores típicos', 'Common mistakes')}</h2>
      <ul class="errores-tipicos">${ex.erroresTipicos.map((e) => `<li>${md(e)}</li>`).join('')}</ul>
    </section>

    ${(tema.videos ?? [tema.video]).map(htmlVideo).join('')}

    <div class="siguiente-paso"><a class="boton primario" href="#/tema/${tema.id}/practica">${esCaso(tema) ? tr('Empezar el caso', 'Start the case') : tr('Empezar a practicar', 'Start practising')} →</a></div>`;

  vigilarVideos(cont);
  for (const bloque of cont.querySelectorAll('[data-ejemplo]')) {
    const e = ex.ejemplos[bloque.dataset.ejemplo];
    const codigo = e.codigo ?? e.sql;
    if (e.archivos) pintarArchivos(bloque.querySelector('[data-archivos]'), e.archivos);
    const salida = bloque.querySelector('.salida');
    const boton = bloque.querySelector('[data-ejecutar]');
    let editor;
    const correr = () => conEspera(boton, textoEjecutando(tema, baseDe(tema, e)), async () => {
      salida.innerHTML = await ejecutarYPintar(tema, editor.valor(), baseDe(tema, e), e.archivos);
    });
    editor = await crearEditor(bloque.querySelector('[data-editor]'), { valor: codigo, lenguaje: lenguaje(tema), alEjecutar: correr });
    boton.addEventListener('click', correr);
    bloque.querySelector('[data-restaurar]').addEventListener('click', () => { editor.poner(codigo); salida.innerHTML = ''; });
  }
}

// Dibujo de varias tablas y cómo se relacionan: una caja por tabla y, entre caja y caja, la cardinalidad (1 — N).
const htmlDiagrama = (d) => `
  <h3 style="margin-top:20px">${esc(d.titulo)}</h3>
  <div class="diagrama">${d.tablas.map((t, i) => `${i ? `<div class="union">${esc(d.uniones[i - 1])}</div>` : ''}
    <div class="caja"><b>${esc(t.nombre)}</b>${t.columnas.map(([nombre, ...claves]) => `<span>${esc(nombre)}${claves.map((k) => `<span class="clave ${k.toLowerCase()}">${k}</span>`).join('')}</span>`).join('')}</div>`).join('')}
  </div>
  ${d.pie ? `<p class="peq">${md(d.pie)}</p>` : ''}`;

// Si el vídeo se ha borrado o es privado, YouTube no da su miniatura (320 px): da una gris de 120 px. Así se sabe sin abrirlo.
const idVideo = (url) => /[?&]v=([\w-]+)/.exec(url)?.[1];
function vigilarVideos(cont) {
  for (const img of cont.querySelectorAll('[data-miniatura]')) {
    const enlace = img.closest('.video');
    const revisar = () => {
      if (img.naturalWidth > 120) return enlace.classList.add('con-miniatura');
      if (img.naturalWidth) enlace.parentElement.hidden = true; // ya no está: fuera el recuadro entero
    };
    if (img.complete) revisar();
    img.addEventListener('load', revisar); // sin conexión no salta: se queda el icono, y el enlace sigue ahí
  }
}

function htmlVideo(v) {
  if (!v || v.pendiente) return ''; // sin vídeo no se enseña nada
  return `
    <section class="tarjeta bloque">
      <a class="video" href="${esc(v.url)}" target="_blank" rel="noopener">
        <span class="video-icono" aria-hidden="true">▶${idVideo(v.url) ? `<img data-miniatura src="https://i.ytimg.com/vi/${idVideo(v.url)}/mqdefault.jpg" alt="">` : ''}</span>
        <span>
          <span class="video-titulo">${esc(v.titulo)}</span><br>
          <span class="peq">${esc(v.canal)} · ${esc(v.duracion)} · ${tr(esc(v.idioma), /ingl/i.test(v.idioma) ? 'In English' : 'In Spanish')} · ${tr('comprobado el', 'checked on')} ${fechaLarga(v.comprobado)}</span>
        </span>
      </a>
      ${v.nota ? `<p class="peq" style="margin:10px 0 0">${md(v.nota)}</p>` : ''}
    </section>`;
}

// ==========================================================================
// Practica
// ==========================================================================
async function pintarPractica(cont, tema, n) {
  const p = progreso.cargar();
  const estadoPunto = (ej) => {
    const r = p.ejercicios[`${tema.id}/${ej.id}`];
    return !r ? '' : r.ok ? 'ok' : r.vioSolucion ? 'solucion' : r.fallos ? 'fallado' : '';
  };
  cont.innerHTML = `
    <nav class="puntos" aria-label="${tr('Ejercicios del tema', 'Exercises in this topic')}">
      ${tema.ejercicios.map((ej, i) => `<a class="punto ${estadoPunto(ej)}" href="#/tema/${tema.id}/practica/${i + 1}"
        ${i + 1 === n ? 'aria-current="step"' : ''} title="${esc(esCaso(tema) ? etiquetaDe(tema, ej) : `${tr('Ejercicio', 'Exercise')} ${i + 1} · ${nombreNivel(ej.nivel)}`)}">${i + 1}</a>`).join('')}
    </nav>
    <div id="ejercicio"></div>
    <div class="navegacion">
      ${n > 1 ? `<a class="boton" href="#/tema/${tema.id}/practica/${n - 1}">← ${tr('Anterior', 'Previous')}</a>` : '<span></span>'}
      ${n < tema.ejercicios.length
        ? `<a class="boton" id="siguiente" href="#/tema/${tema.id}/practica/${n + 1}">${tr('Siguiente', 'Next')} →</a>`
        : `<a class="boton" id="siguiente" href="#/tema/${tema.id}/test">${tr('Ir al mini-test', 'Go to the mini-quiz')} →</a>`}
    </div>`;
  await pintarEjercicio(cont.querySelector('#ejercicio'), tema, tema.ejercicios[n - 1], {
    alCambiar: () => actualizarPuntos(cont, tema),
    alResolver: () => cont.querySelector('#siguiente')?.classList.add('primario'),
  });
}

// Pinta un ejercicio dentro de `caja`. La usan Practica y el Repaso.
// opciones.alResolver: se llama al acertar o al ver la solución. opciones.alCambiar: tras registrar un intento.
export async function pintarEjercicio(caja, tema, e, { alResolver, alCambiar, etiqueta = '' } = {}) {
  const clave = `${tema.id}/${e.id}`;
  const base = baseDe(tema, e);
  const noLoEntiendo = !!progreso.cargar().ejercicios[clave]?.noLoEntiendo;

  caja.classList.toggle('con-tablas', !!tema.librerias);
  caja.innerHTML = `
    <article class="tarjeta ejercicio">
      ${etiqueta}
      <span class="nivel nivel-${e.nivel}">${esc(etiquetaDe(tema, e))}</span>
      ${e.contexto ? `<div class="contexto">${md(e.contexto)}</div>` : ''}
      <p class="enunciado">${md(e.enunciado)}</p>
      ${e.datos ? '<div class="datos" data-datos></div>' : ''}
      ${e.archivos ? '<div data-archivos></div>' : ''}
      ${e.dibujo ? '<div class="datos" data-dibujo></div>' : ''}
      ${e.salida ? `<div class="datos"><p class="datos-titulo">🖥️ ${tr('Lo que tiene que salir', 'What should come out')}</p><pre class="consola">${esc(e.salida)}</pre></div>` : ''}
      ${e.grafico && !e.grafico.oculto ? `<details class="datos" data-meta><summary class="datos-titulo">🖼️ ${tr('Ver el gráfico que tiene que salir', 'See the chart you need to draw')}</summary><div></div></details>` : ''}
      <div id="cuerpo"></div>
      <div class="pistas" id="pistas"></div>
      <div id="resultado" aria-live="polite"></div>
      <div id="solucion"></div>
      <div class="acciones" id="ayudas">
        ${e.pistas ? `<button class="boton texto peq" data-pista>💡 ${tr('Pista', 'Hint')}</button>` : ''}
        ${e.solucion ? `<button class="boton texto peq" data-ver-solucion>👀 ${tr('Ver solución', 'See solution')}</button>` : ''}
        <button class="boton texto peq ${noLoEntiendo ? 'marcado' : ''}" data-no-entiendo aria-pressed="${noLoEntiendo}">🤔 ${tr('No lo entiendo', "I don't get it")}</button>
      </div>
      <details class="peq" style="margin-top:10px"><summary>📇 ${tr('Ver la chuleta del tema', 'See the cheat sheet for this topic')}</summary>
        <ul class="bullets" style="margin-top:8px">${tema.chuleta.bullets.map((b) => `<li>${md(b)}</li>`).join('')}</ul>
      </details>
    </article>`;

  const cuerpo = caja.querySelector('#cuerpo');
  const resultado = caja.querySelector('#resultado');
  const ctx = {
    tema, e, base, cuerpo, resultado,
    registrar: (r) => { progreso.registrar(clave, r, { nivel: e.nivel }); avisarProgreso(); alCambiar?.(); },
    alAcertar: () => { mostrarSolucion(caja, e, true, tema); alResolver?.(); },
  };

  let pistasVistas = 0;
  caja.querySelector('[data-pista]')?.addEventListener('click', (ev) => {
    const pista = e.pistas[pistasVistas++];
    caja.querySelector('#pistas').insertAdjacentHTML('beforeend', `<div class="pista"><b>${tr('Pista', 'Hint')} ${pistasVistas}:</b> ${md(pista)}</div>`);
    if (pistasVistas >= e.pistas.length) ev.currentTarget.disabled = true;
  });
  caja.querySelector('[data-ver-solucion]')?.addEventListener('click', () => {
    if (!progreso.cargar().ejercicios[clave]?.ok) ctx.registrar('solucion');
    mostrarSolucion(caja, e, false, tema);
    alResolver?.();
  });
  caja.querySelector('[data-no-entiendo]').addEventListener('click', (ev) => {
    const b = ev.currentTarget;
    const valor = b.getAttribute('aria-pressed') !== 'true';
    progreso.marcarNoLoEntiendo(clave, valor);
    b.setAttribute('aria-pressed', valor);
    b.classList.toggle('marcado', valor);
  });

  if (e.datos) pintarDatos(caja.querySelector('[data-datos]'), e.datos, base);
  if (e.archivos) pintarArchivos(caja.querySelector('[data-archivos]'), e.archivos);
  if (e.dibujo) pintarDibujo(caja.querySelector('[data-dibujo]'), e.dibujo, e.archivos);
  // El gráfico que se pide se dibuja con la solución, y solo si lo abres (así no se retrasa la pantalla).
  caja.querySelector('[data-meta]')?.addEventListener('toggle', (ev) => pintarDibujo(ev.target.querySelector('div'), e.solucion, e.archivos), { once: true });
  if (e.tipo === 'test') pintarOpciones(ctx);
  else if (e.tipo === 'huecos') pintarHuecos(ctx);
  else await pintarEditorEjercicio(ctx);
}

function actualizarPuntos(cont, tema) {
  const p = progreso.cargar();
  cont.querySelectorAll('.punto').forEach((a, i) => {
    const r = p.ejercicios[`${tema.id}/${tema.ejercicios[i].id}`];
    a.classList.toggle('ok', !!r?.ok);
    a.classList.toggle('solucion', !!r && !r.ok && r.vioSolucion);
    a.classList.toggle('fallado', !!r && !r.ok && !r.vioSolucion && r.fallos > 0);
  });
  const hechos = tema.ejercicios.filter((e) => p.ejercicios[`${tema.id}/${e.id}`]?.ok).length;
  const contador = document.querySelector('[data-hechos]');
  if (contador) contador.textContent = `${hechos}/${tema.ejercicios.length}`;
}

function mostrarSolucion(caja, e, acertado, tema) {
  const destino = caja.querySelector('#solucion');
  if (!e.solucion && !e.explicacion) return;
  destino.innerHTML = `
    <div class="solucion">
      <h3>${acertado ? tr('✅ Así se resuelve, paso a paso', "✅ How it's solved, step by step") : tr('👀 Solución', '👀 Solution')}</h3>
      ${e.explicacion ? `<ul class="solucion-lineas">${e.explicacion.map(([codigo, texto]) =>
        `<li><code>${esc(codigo)}</code><span>${md(texto)}</span></li>`).join('')}</ul>`
        : `<pre class="codigo" data-sol></pre>`}
      ${e.errores?.length ? `<h3 style="margin-top:14px">${tr('Errores frecuentes', 'Frequent mistakes')}</h3>
        <ul class="bullets">${e.errores.map((x) => `<li>${md(x)}</li>`).join('')}</ul>` : ''}
    </div>`;
  const pre = destino.querySelector('[data-sol]');
  if (pre) colorear(pre, e.solucion, lenguaje(tema));
  caja.querySelector('[data-ver-solucion]')?.remove();
}

// ---------- Nivel 1: tipo test ----------
function pintarOpciones({ tema, e, cuerpo, resultado, registrar, alAcertar }) {
  const orden = barajar(e.opciones.map((_, i) => i));
  cuerpo.innerHTML = `
    ${e.codigo ? '<pre class="codigo" data-codigo></pre>' : ''}
    <div class="opciones">${orden.map((i, k) => `
      <button class="opcion" data-i="${i}"><span class="opcion-letra">${'ABCD'[k]}</span><span>${md(e.opciones[i].texto)}</span></button>`).join('')}
    </div>`;
  // En teoría, `codigo` es una tabla dibujada como texto: con los colores de SQL se pintaría "Log" de "Logística".
  if (e.codigo && tema.tipo === 'teoria') cuerpo.querySelector('[data-codigo]').textContent = e.codigo;
  else if (e.codigo) colorear(cuerpo.querySelector('[data-codigo]'), e.codigo, lenguaje(tema));
  let fallado = false;
  cuerpo.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.i);
    const bien = i === e.correcta;
    b.classList.add('elegida', bien ? 'correcta' : 'incorrecta');
    b.disabled = true;
    resultado.innerHTML = feedback(bien ? 'ok' : 'mal', bien ? tr('¡Correcto!', 'Correct!') : tr('No es esa', 'Not that one'), e.opciones[i].porque
      + (bien ? '' : tr(' Prueba con otra opción.', ' Try another option.')));
    if (bien) {
      cuerpo.querySelectorAll('.opcion').forEach((o) => { o.disabled = true; });
      registrar('bien');
      alAcertar();
    } else if (!fallado) {
      fallado = true;
      registrar('mal');
    }
  }));
}

// ---------- Nivel 2: completar huecos ----------
function pintarHuecos(ctx) {
  const { e, cuerpo, resultado } = ctx;
  const trozos = e.plantilla.split(/\[\[(.*?)\]\]/); // pares = texto, impares = hueco
  cuerpo.innerHTML = `
    <pre class="codigo huecos">${trozos.map((t, i) => (i % 2
      ? `<input class="hueco" data-h="${(i - 1) / 2}" aria-label="${tr('Hueco', 'Blank')} ${(i + 1) / 2}" autocomplete="off" autocapitalize="off" spellcheck="false">`
      : esc(t))).join('')}</pre>
    <div class="acciones">
      <button class="boton primario" data-comprobar>${tr('Comprobar', 'Check')}</button>
      <span class="atajo">${tr('Pulsa <kbd>Enter</kbd> para comprobar', 'Press <kbd>Enter</kbd> to check')}</span>
    </div>`;
  const huecos = [...cuerpo.querySelectorAll('.hueco')];
  const respuestas = trozos.filter((_, i) => i % 2);
  huecos.forEach((h) => h.addEventListener('input', () => { h.style.width = Math.max(7, h.value.length + 2) + 'ch'; h.className = 'hueco'; }));
  const boton = cuerpo.querySelector('[data-comprobar]');
  const comprobar = () => conEspera(boton, tr('Comprobando…', 'Checking…'), async () => {
    if (huecos.some((h) => !h.value.trim())) {
      resultado.innerHTML = feedback('info', tr('Faltan huecos por rellenar', 'Some blanks are still empty'), tr('Escribe algo en cada hueco antes de comprobar.', 'Write something in every blank before checking.'));
      return;
    }
    let i = 0;
    const codigo = trozos.map((t, k) => (k % 2 ? huecos[i++].value.trim() : t)).join('');
    const ok = await corregir(ctx, codigo);
    if (ok === null) return; // se ha acabado el tiempo: no se sabe si está bien
    // Marca cada hueco: verde si coincide con la solución, rojo si no (solo como ayuda: manda el resultado).
    huecos.forEach((h, k) => h.classList.add(ok || h.value.trim().toLowerCase() === respuestas[k].toLowerCase() ? 'ok' : 'mal'));
    if (ok) { huecos.forEach((h) => { h.readOnly = true; }); }
  });
  boton.addEventListener('click', comprobar);
  huecos.forEach((h) => h.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') comprobar(); }));
  huecos[0]?.focus({ preventScroll: true });
}

// ---------- Niveles 3, 4 y 5: escribir en el editor ----------
// Al cambiar de idioma se vuelve a pintar la pantalla: lo que hubiera escrito en el editor se guarda antes, para no perderlo.
const borradores = new Map();
let editorAbierto = null;
export function guardarBorrador() {
  if (editorAbierto?.cuerpo.isConnected && editorAbierto.editor.valor() !== editorAbierto.inicial) {
    borradores.set(editorAbierto.clave, editorAbierto.editor.valor());
  }
  editorAbierto = null;
}

async function pintarEditorEjercicio(ctx) {
  const { tema, e, base, cuerpo, resultado } = ctx;
  const inicial = e.codigoConError ?? e.codigoInicial ?? '';
  cuerpo.innerHTML = `
    ${e.codigoConError ? `<p class="peq">${tr('Código con el error (ya está en el editor):', 'Code with the mistake (already in the editor):')}</p>` : ''}
    ${e.codigoInicial ? `<p class="peq">${tr('Ya tienes los datos en el editor: escribe tu código debajo.', 'The data is already in the editor: write your code below it.')}</p>` : ''}
    <div data-editor></div>
    <div class="acciones">
      <button class="boton" data-ejecutar>▶ ${tr('Ejecutar', 'Run')}</button>
      <button class="boton primario" data-comprobar>${tr('Comprobar', 'Check')}</button>
      ${esPython(tema) ? '' : `<span class="peq">${tr('Base:', 'Database:')} <a href="#" data-abrir-esquema>${esc(nombreDe(sql.BASES[base]))}</a></span>`}
      <span class="atajo"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> ${tr('ejecuta', 'to run')}</span>
    </div>`;
  const bEjecutar = cuerpo.querySelector('[data-ejecutar]');
  const bComprobar = cuerpo.querySelector('[data-comprobar]');
  const ejecutar = () => conEspera(bEjecutar, textoEjecutando(tema, baseDe(tema, e)), async () => {
    resultado.innerHTML = await ejecutarYPintar(tema, editor.valor(), base, e.archivos);
  });
  const editor = await crearEditor(cuerpo.querySelector('[data-editor]'), {
    valor: borradores.get(`${tema.id}/${e.id}`) ?? inicial,
    lenguaje: lenguaje(tema),
    alEjecutar: ejecutar,
    placeholder: esPython(tema) ? tr('Escribe aquí tu código…', 'Write your code here…') : tr('Escribe aquí tu consulta…', 'Write your query here…'),
  });
  borradores.delete(`${tema.id}/${e.id}`);
  editorAbierto = { clave: `${tema.id}/${e.id}`, editor, inicial, cuerpo };
  bEjecutar.addEventListener('click', ejecutar);
  bComprobar.addEventListener('click', () => conEspera(bComprobar, tr('Comprobando…', 'Checking…'), () => corregir(ctx, editor.valor())));
  cuerpo.querySelector('[data-abrir-esquema]')?.addEventListener('click', (ev) => { ev.preventDefault(); abrirEsquema(); });
}

const corregir = (ctx, codigo) => {
  if (!codigo.trim() || codigo.trim() === (ctx.e.codigoInicial ?? '').trim()) {
    ctx.resultado.innerHTML = feedback('info', tr('Todavía no has escrito nada', "You haven't written anything yet"), tr('Escribe tu código en el editor y pulsa Comprobar.', 'Write your code in the editor and press Check.'));
    return false;
  }
  return esPython(ctx.tema) ? corregirPython(ctx, codigo) : corregirSQL(ctx, codigo);
};

// Corrige una consulta: la ejecuta, la compara con la solución y enseña el mensaje. Devuelve true si está bien.
const esperados = new Map();
async function corregirSQL({ tema, e, base, resultado, registrar, alAcertar }, consulta) {
  const r = await sql.ejecutar(consulta, base, { tablas: e.tablas });
  if (r.error) {
    registrar('mal');
    resultado.innerHTML = htmlError(r.error);
    return false;
  }
  const clave = `${tema.id}/${e.id}`;
  if (!esperados.has(clave)) esperados.set(clave, await sql.ejecutar(e.solucion, base, { tablas: e.tablas }));
  const esperado = esperados.get(clave);
  const c = sql.corregirEjercicio(r, esperado, e, consulta);
  // Ejercicios de alias: además del contenido, las columnas tienen que llamarse como pide el enunciado.
  const norm = (x) => String(x).toLowerCase().trim();
  if (c.ok && e.columnas && r.columnas.map(norm).join('|') !== e.columnas.map(norm).join('|')) {
    c.ok = false;
    c.mensaje = tr('Los datos están bien, pero las columnas no se llaman como se pide', "The data is right, but the columns don't have the names you were asked for");
    const nombres = (l) => l.map((x) => `\`${x}\``).join(', ');
    c.detalle = tr(`Tienen que llamarse ${nombres(e.columnas)} (en ese orden) y las tuyas se llaman ${nombres(r.columnas)}. Pon un alias con \`AS\` a cada columna.`,
      `They should be called ${nombres(e.columnas)} (in that order) and yours are called ${nombres(r.columnas)}. Give each column an alias with \`AS\`.`);
  }
  if (c.ok) {
    registrar('bien');
    resultado.innerHTML = feedback('ok', tr('¡Correcto! 🎉', 'Correct! 🎉'), e.tablas ? tr('La base de datos queda exactamente como se pedía.', 'The database ends up exactly as requested.')
      : `${tr('Tu consulta devuelve exactamente lo que se pedía', 'Your query returns exactly what was asked for')} (${r.filas.length} ${palabraFilas(r.filas.length)}).`)
      + htmlResultado(r);
    alAcertar();
    return true;
  }
  registrar('mal');
  if (c.tabla) { // ejercicios que cambian la base (tema 15): se enseña cómo queda la tabla
    const dos = (tuya, buena) => `<div class="comparacion"><div><h4>${tr('Tu tabla', 'Your table')}</h4>${tuya}</div><div><h4>${tr('La tabla que se pide', 'The table you were asked for')}</h4>${buena}</div></div>`;
    resultado.innerHTML = feedback('mal', c.mensaje, c.detalle ?? '')
      + (c.estructuraE ? dos(htmlEstructura(c.estructuraU), htmlEstructura(c.estructuraE)) : '')
      + (c.usuario ? dos(htmlTabla(c.usuario, c.marcas.usuario), htmlTabla(c.esperado, c.marcas.esperado)) + leyendaDiff() : '')
      + (c.soloDiferencias ? `<p class="peq">${tr('La tabla es grande: solo se enseñan las filas que no coinciden.', "It's a big table: only the rows that don't match are shown.")}</p>` : '');
    return false;
  }
  const hayMarcas = c.marcas && (c.marcas.usuario.some(Boolean) || c.marcas.esperado.some(Boolean));
  resultado.innerHTML = feedback('mal', c.mensaje, c.detalle ?? '') + `
    <div class="comparacion">
      <div><h4>${tr('Tu resultado', 'Your result')}</h4>${htmlTabla(r, c.marcas?.usuario)}</div>
      <div><h4>${tr('Resultado esperado', 'Expected result')}</h4>${htmlTabla(esperado, c.marcas?.esperado)}</div>
    </div>
    ${hayMarcas ? leyendaDiff() : ''}`;
  return false;
}

// Python: se ejecuta tu código con las pruebas del ejercicio y se compara lo que imprime con lo de la solución.
async function corregirPython({ tema, e, resultado, registrar, alAcertar }, codigo) {
  const pruebas = (e.pruebas ?? []).map(([expr]) => expr);
  const r = await python.ejecutar(codigo, { pruebas, archivos: e.archivos });
  const clave = `${tema.id}/${e.id}`;
  if (r.error?.deTiempo) { resultado.innerHTML = htmlError(r.error); return null; } // ni bien ni mal: no cuenta como fallo
  if (!esperados.has(clave)) {
    const esperado = await python.ejecutar(e.solucion, { archivos: e.archivos });
    if (esperado.error?.deTiempo) { resultado.innerHTML = htmlError(esperado.error); return null; }
    esperados.set(clave, esperado);
  }
  const c = python.comparar(r, esperados.get(clave), e);
  if (c.ok) {
    registrar('bien');
    resultado.innerHTML = feedback('ok', tr('¡Correcto! 🎉', 'Correct! 🎉'), e.pruebas?.length ? tr('Tu código pasa todas las comprobaciones.', 'Your code passes every check.') : tr('Tu código muestra exactamente lo que se pedía.', 'Your code shows exactly what was asked for.'))
      + htmlSalidaPython(r);
    alAcertar();
    return true;
  }
  registrar('mal');
  if (c.error) { resultado.innerHTML = htmlSalidaPython(r, true) + htmlError(c.error); return false; }
  if (c.conGrafico && r.graficos.length) { // tu gráfico, al lado del bueno
    resultado.innerHTML = feedback('mal', c.mensaje, c.detalle ?? '') + `
      <div class="comparacion">
        <div><h4>${tr('Tu gráfico', 'Your chart')}</h4>${htmlGraficos(r)}</div>
        <div><h4>${tr('El gráfico que se pide', 'The chart you were asked for')}</h4>${htmlGraficos(esperados.get(clave))}</div>
      </div>`;
    return false;
  }
  resultado.innerHTML = feedback('mal', c.mensaje, c.detalle ?? '') + (c.marcas ? `
    <div class="comparacion">
      <div><h4>${tr('Tu salida', 'Your output')}</h4>${htmlConsola(c.a, c.marcas.usuario)}</div>
      <div><h4>${tr('Salida esperada', 'Expected output')}</h4>${htmlConsola(c.b, c.marcas.esperado)}</div>
    </div>${c.marcas.usuario.some(Boolean) || c.marcas.esperado.some(Boolean) ? leyendaDiff() : ''}` : htmlSalidaPython(r));
  return false;
}

const leyendaDiff = () => `<div class="leyenda-diff"><span class="l-sobra">${tr('Sobra en tu resultado', 'Extra in your result')}</span><span class="l-falta">${tr('Falta en tu resultado', 'Missing from your result')}</span></div>`;

// ==========================================================================
// Chuleta
// ==========================================================================
function pintarChuleta(cont, tema) {
  cont.innerHTML = `
    <article class="flashcard">
      <span class="flashcard-etiqueta">${tr('Chuleta', 'Cheat sheet')}</span>
      <h2>${esc(tema.titulo)}</h2>
      <ul>${tema.chuleta.bullets.map((b) => `<li>${md(b)}</li>`).join('')}</ul>
      ${tema.chuleta.codigo ? '<pre class="codigo" data-codigo></pre>' : ''}
    </article>
    <div class="siguiente-paso"><a class="boton primario" href="#/tema/${tema.id}/test">${tr('Hacer el mini-test', 'Take the mini-quiz')} →</a></div>`;
  if (tema.chuleta.codigo) colorear(cont.querySelector('[data-codigo]'), tema.chuleta.codigo, lenguaje(tema));
}

// ==========================================================================
// Mini-test: 5 preguntas, una a una. Con un 80 % o más, el tema pasa a Dominado.
// ==========================================================================
function pintarTest(cont, tema) {
  const preguntas = tema.test;
  let actual = 0, aciertos = 0;

  const pintarPregunta = () => {
    const q = preguntas[actual];
    const orden = barajar(q.opciones.map((_, i) => i));
    cont.innerHTML = `
      <div class="progreso-test" aria-hidden="true"><span style="width:${(100 * actual) / preguntas.length}%"></span></div>
      <article class="tarjeta">
        <p class="peq">${tr('Pregunta', 'Question')} ${actual + 1} ${tr('de', 'of')} ${preguntas.length}</p>
        <p class="enunciado">${md(q.pregunta)}</p>
        ${q.datos ? '<div class="datos" data-datos></div>' : ''}
        ${q.dibujo ? '<div class="datos" data-dibujo></div>' : ''}
        ${q.codigoPregunta ? '<pre class="codigo" data-codigo></pre>' : ''}
        <div class="opciones">${orden.map((i, k) => `
          <button class="opcion" data-i="${i}"><span class="opcion-letra">${'ABCD'[k]}</span>
          <span class="${q.codigo ? 'codigo-linea' : ''}">${q.codigo ? esc(q.opciones[i]) : md(q.opciones[i])}</span></button>`).join('')}
        </div>
        <div id="resultado" aria-live="polite"></div>
        <div class="navegacion"><span></span><button class="boton primario" id="seguir" hidden>
          ${actual + 1 < preguntas.length ? tr('Siguiente pregunta →', 'Next question →') : tr('Ver mi nota', 'See my score')}</button></div>
      </article>`;
    if (q.datos) pintarDatos(cont.querySelector('[data-datos]'), q.datos, q.base || tema.base);
    if (q.dibujo) pintarDibujo(cont.querySelector('[data-dibujo]'), q.dibujo, q.archivos);
    if (q.codigoPregunta) colorear(cont.querySelector('[data-codigo]'), q.codigoPregunta, lenguaje(tema));
    cont.querySelectorAll('.opcion').forEach((b) => b.addEventListener('click', () => {
      const bien = Number(b.dataset.i) === q.correcta;
      if (bien) aciertos++;
      cont.querySelectorAll('.opcion').forEach((o) => {
        o.disabled = true;
        if (Number(o.dataset.i) === q.correcta) o.classList.add('correcta', 'revelada');
      });
      b.classList.add('elegida', bien ? 'correcta' : 'incorrecta');
      cont.querySelector('#resultado').innerHTML = feedback(bien ? 'ok' : 'mal', bien ? tr('¡Correcto!', 'Correct!') : tr('No es correcto', 'Not correct'), q.explicacion);
      const seguir = cont.querySelector('#seguir');
      seguir.hidden = false;
      seguir.focus({ preventScroll: true });
      seguir.addEventListener('click', () => { actual++; actual < preguntas.length ? pintarPregunta() : pintarNota(); });
    }));
  };

  const pintarNota = () => {
    const nota = Math.round((100 * aciertos) / preguntas.length);
    const antes = progreso.estadoTema(progreso.cargar(), tema.id);
    progreso.guardarTest(tema.id, nota);
    avisarProgreso();
    const aprobado = nota >= 80;
    cont.innerHTML = `
      <article class="tarjeta marcador ${aprobado ? 'aprobado' : 'suspenso'}">
        <p class="peq">${tr('Tu nota', 'Your score')}</p>
        <div class="nota">${pct(nota)}</div>
        <p>${tr(`${aciertos} de ${preguntas.length} preguntas correctas.`, `${aciertos} of ${preguntas.length} questions correct.`)}</p>
        <p><b>${aprobado
          ? (antes === 'dominado' ? tr('Sigues dominando este tema. 💪', "You've still got this one mastered. 💪") : tr('¡Tema dominado! 🏆', 'Topic mastered! 🏆'))
          : tr('Necesitas un 80 % para dominar el tema. Repasa la chuleta y vuelve a intentarlo.', 'You need 80% to master the topic. Go over the cheat sheet and try again.')}</b></p>
        <div class="acciones" style="justify-content:center">
          <button class="boton" id="repetir">↺ ${tr('Repetir el test', 'Retake the quiz')}</button>
          ${aprobado ? `<a class="boton primario" href="#/">${tr('Volver a los temas', 'Back to the topics')}</a>`
            : `<a class="boton primario" href="#/tema/${tema.id}/chuleta">${tr('Repasar la chuleta', 'Go over the cheat sheet')}</a>`}
        </div>
      </article>`;
    cont.querySelector('#repetir').addEventListener('click', () => { actual = 0; aciertos = 0; pintarPregunta(); });
  };

  pintarPregunta();
}

// ==========================================================================
// Panel de tablas (esquema de la base de datos)
// ==========================================================================
let abrirEsquema = () => {};

export function pintarPanelEsquema(app, tema, baseInicial) {
  app.querySelectorAll('.boton-esquema, .esquema, .velo').forEach((el) => el.remove());
  const bases = [...new Set([tema.base, ...(tema.explicacion.ejemplos ?? []).map((e) => baseDe(tema, e)), ...tema.ejercicios.map((e) => baseDe(tema, e))])].filter(Boolean);
  if (!bases.length) return; // un tema de teoría no tiene tablas que enseñar
  app.insertAdjacentHTML('beforeend', `
    <button class="boton primario boton-esquema" aria-expanded="false" aria-controls="esquema">🗂️ ${tr('Tablas', 'Tables')}</button>
    <div class="velo" hidden></div>
    <aside class="esquema" id="esquema" aria-label="${tr('Tablas de la base de datos', 'Database tables')}" aria-hidden="true">
      <div class="esquema-cabecera"><h2 style="margin:0">${tr('Tablas', 'Tables')}</h2><button class="boton texto peq" data-cerrar aria-label="${tr('Cerrar', 'Close')}">✕</button></div>
      <div class="segmentado" style="margin:10px 0 4px">${bases.map((b) =>
        `<button data-base="${b}" aria-selected="${b === baseInicial}">${esc(nombreDe(sql.BASES[b]))}</button>`).join('')}</div>
      <p class="peq" data-origen></p>
      <div data-tablas><p class="estado-motor"><span class="spinner"></span> ${tr('Preparando la base de datos…', 'Getting the database ready…')}</p></div>
    </aside>`);
  const panel = app.querySelector('.esquema');
  const velo = app.querySelector('.velo');
  const boton = app.querySelector('.boton-esquema');
  let base = baseInicial, pintada = null;

  const pintarBase = async () => {
    if (pintada === base) return;
    pintada = base;
    panel.querySelectorAll('[data-base]').forEach((b) => b.setAttribute('aria-selected', b.dataset.base === base));
    panel.querySelector('[data-origen]').textContent = tr(`Sale de: ${sql.BASES[base].origen}`, `Source: ${sql.BASES[base].origenEn}`);
    const caja = panel.querySelector('[data-tablas]');
    caja.innerHTML = `<p class="estado-motor"><span class="spinner"></span> ${tr('Preparando la base de datos…', 'Getting the database ready…')}</p>`;
    try {
      const tablas = await sql.esquema(base);
      if (pintada !== base) return;
      caja.innerHTML = Object.entries(tablas).map(([nombre, t]) => `
        <details data-tabla="${esc(nombre)}">
          <summary>${esc(nombre)} <span class="peq">· ${t.filas} ${palabraFilas(t.filas)}</span></summary>
          <ul class="columnas">${t.columnas.map((c) => `
            <li><span class="col-nombre">${esc(c.nombre)}${c.pk ? '<span class="clave pk" title="' + tr('Clave primaria', 'Primary key') + '">PK</span>' : ''}${c.fk
              ? `<span class="clave fk" title="${tr('Clave foránea: apunta a', 'Foreign key: points to')} ${esc(c.fk)}">FK → ${esc(c.fk)}</span>` : ''}</span>
            <span class="col-tipo">${esc(c.tipo)}</span></li>`).join('')}
          </ul>
        </details>`).join('');
      caja.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', async () => {
        if (!d.open || d.dataset.cargada) return;
        d.dataset.cargada = '1';
        const ej = await sql.ejemplos(base, d.dataset.tabla);
        d.insertAdjacentHTML('beforeend', `<p class="peq" style="margin:0 12px 4px">${tr('Primeras filas:', 'First rows:')}</p>${htmlTabla(ej)}`);
      }));
      if (Object.keys(tablas).length <= 3) caja.querySelectorAll('details').forEach((d) => { d.open = true; });
    } catch (err) {
      caja.innerHTML = feedback('mal', tr('No se ha podido cargar la base de datos', "Couldn't load the database"), err.message);
      pintada = null;
    }
  };
  const abrir = (abierto = true) => {
    panel.classList.toggle('abierto', abierto);
    panel.setAttribute('aria-hidden', !abierto);
    boton.setAttribute('aria-expanded', abierto);
    velo.hidden = !abierto;
    if (abierto) { pintarBase(); panel.querySelector('[data-cerrar]').focus({ preventScroll: true }); }
  };
  abrirEsquema = abrir;
  boton.addEventListener('click', () => abrir(!panel.classList.contains('abierto')));
  velo.addEventListener('click', () => abrir(false));
  panel.querySelector('[data-cerrar]').addEventListener('click', () => { abrir(false); boton.focus(); });
  panel.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { abrir(false); boton.focus(); } });
  panel.querySelectorAll('[data-base]').forEach((b) => b.addEventListener('click', () => { base = b.dataset.base; pintarBase(); }));
}

// ==========================================================================
// Piezas comunes
// ==========================================================================
const feedback = (tipo, titulo, texto) => `
  <div class="feedback ${tipo}" role="status"><div class="feedback-titulo">${md(titulo)}</div>${texto ? `<p>${md(texto)}</p>` : ''}</div>`;

function htmlError(err) {
  return `<div class="feedback ${err.deTiempo ? 'info' : 'mal'}" role="status">
    <div class="feedback-titulo">${err.deTiempo ? '⏱️ ' : ''}${md(err.titulo)}</div>
    <p>${md(err.texto)}</p>
    ${err.original ? `<p class="peq">${err.fuente ?? 'PostgreSQL'} ${tr('dice', 'says')}: <code>${esc(err.original)}</code></p>` : ''}
  </div>`;
}

// Enseña en el enunciado los datos de los que sale la respuesta (SPEC 2.4: "con la tabla o los datos visibles").
// datos: lista de consultas; el título sale de la tabla del FROM.
async function pintarDatos(caja, datos, base) {
  caja.innerHTML = `<p class="estado-motor"><span class="spinner"></span> ${tr('Cargando los datos…', 'Loading the data…')}</p>`;
  const partes = await Promise.all(datos.map(async (consulta) => {
    const tabla = consulta.match(/\bFROM\s+(\w+)/i)?.[1] ?? '';
    const r = await sql.ejecutar(consulta, base);
    return `<p class="datos-titulo">📋 ${tr('Datos de la tabla', 'Data from the table')} <code>${esc(tabla)}</code></p>${r.error ? htmlError(r.error) : htmlTabla(r)}`;
  }));
  caja.innerHTML = partes.join('');
}

// Las primeras líneas de un CSV tal como están en el archivo: así se ve con qué están separados los datos.
export async function leerArchivo(nombre, maximo = 5) {
  const r = await fetch(new URL(`../datos/${nombre}`, import.meta.url));
  if (!r.ok) throw new Error(tr(`No se ha podido cargar el archivo ${nombre}`, `Couldn't load the file ${nombre}`));
  const bytes = await r.arrayBuffer();
  let texto;
  try { texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { texto = new TextDecoder('windows-1252').decode(bytes); } // guardado con la codificación antigua (latin-1)
  const lineas = texto.trimEnd().split(/\r?\n/);
  return { lineas: lineas.slice(0, maximo), total: lineas.length };
}

// Un desplegable por archivo (abierto si solo hay uno).
async function pintarArchivos(caja, nombres) {
  const partes = await Promise.all(nombres.map(async (nombre) => {
    try {
      const { lineas, total } = await leerArchivo(nombre);
      const resto = total - lineas.length;
      return `<details class="datos archivo" ${nombres.length === 1 ? 'open' : ''}>
        <summary class="datos-titulo">📄 <code>${esc(nombre)}</code> ${tr('por dentro', '– what is inside')}</summary>
        <pre class="consola">${lineas.map(esc).join('\n')}</pre>
        ${resto > 0 ? `<p class="peq">${tr(`… y ${resto} ${resto === 1 ? 'línea' : 'líneas'} más`, `… and ${resto} more ${resto === 1 ? 'line' : 'lines'}`)}</p>` : ''}
      </details>`;
    } catch (err) { return feedback('mal', tr('No se ha podido enseñar el archivo', "Couldn't show the file"), err.message); }
  }));
  caja.innerHTML = partes.join('');
}

// Lo que ha hecho una consulta: los cambios en la base (tema 15) y la última tabla que devuelve.
const htmlResultado = (r) => {
  if (r.cambios?.length) return htmlCambios(r.cambios) + (r.sinTabla ? '' : `<p class="datos-titulo">📋 ${tr('Resultado de tu', 'Result of your')} <code>SELECT</code></p>${htmlTabla(r)}`);
  if (!r.sinTabla) return htmlTabla(r);
  return r.cambios
    ? feedback('info', tr('Ejecutado, pero no ha cambiado nada', 'It ran, but nothing changed'), tr('Tu código no tiene errores, pero todas las tablas quedan igual. Si hay un `WHERE`, ninguna fila lo cumple.', 'Your code has no errors, but every table stays the same. If there is a `WHERE`, no row meets it.'))
    : feedback('info', tr('Ejecutado', 'Done'), tr('La consulta no devuelve ninguna tabla.', "The query doesn't return a table."));
};

// Las columnas de una tabla, con su tipo, sus claves y si son obligatorias.
const htmlEstructura = (columnas) => `<ul class="columnas estructura">${columnas.map((c) => `
  <li><span class="col-nombre">${esc(c.nombre)}${c.pk ? '<span class="clave pk" title="' + tr('Clave primaria', 'Primary key') + '">PK</span>' : ''}${c.fk
    ? `<span class="clave fk" title="${tr('Clave foránea: apunta a', 'Foreign key: points to')} ${esc(c.fk)}">FK → ${esc(c.fk)}</span>` : ''}</span>
  <span class="col-tipo">${esc(c.tipo)}${c.obligatoria && !c.pk ? ' · NOT NULL' : ''}</span></li>`).join('')}</ul>`;

function htmlCambios(cambios) {
  const filas = (n, que, queEn) => tr(`${n} ${n === 1 ? 'fila' : 'filas'} ${n === 1 ? que : `${que}s`}`, `${n} ${queEn} ${n === 1 ? 'row' : 'rows'}`);
  return cambios.map((c) => {
    if (c.tipo === 'borrada') return `<div class="datos"><p class="datos-titulo">🗑️ ${tr('Tabla borrada', 'Table dropped')}: <code>${esc(c.tabla)}</code></p></div>`;
    const nuevas = c.nuevas.length, quitadas = c.quitadas.length;
    const resumen = c.tipo === 'creada' ? `${c.total} ${palabraFilas(c.total)}`
      : [c.estructura && tr('columnas cambiadas', 'columns changed'),
        !c.estructura && Math.min(nuevas, quitadas) && filas(Math.min(nuevas, quitadas), 'cambiada', 'changed'),
        nuevas > quitadas && filas(nuevas - quitadas, 'nueva', 'new'), quitadas > nuevas && filas(quitadas - nuevas, 'borrada', 'deleted'),
        tr(`ahora tiene ${c.total}`, `now has ${c.total}`)].filter(Boolean).join(' · ');
    const tabla = c.tipo === 'creada' && !c.total ? '' : nuevas ? htmlTabla({ columnas: c.columnas, filas: c.nuevas })
      : quitadas && !c.estructura ? `<p class="peq">${tr('Filas borradas:', 'Deleted rows:')}</p>${htmlTabla({ columnas: c.columnas, filas: c.quitadas })}` : '';
    return `<div class="datos"><p class="datos-titulo">${c.tipo === 'creada' ? tr('🆕 Tabla creada', '🆕 Table created') : tr('✏️ Tabla cambiada', '✏️ Table changed')}: <code>${esc(c.tabla)}</code> · ${resumen}</p>
      ${c.estructura ? htmlEstructura(c.estructura) : ''}${tabla}</div>`;
  }).join('') + `<p class="peq">↺ ${tr('Al terminar se deshace: la próxima vez empiezas otra vez con la base limpia.', "It's undone at the end: next time you start again with a clean database.")}</p>`;
}

// Los gráficos que ha dibujado un código (PY-15). Se guardan a más resolución de la que ocupan, para que se vean nítidos.
const htmlGraficos = (r) => r.graficos.map((g) => `<img class="grafico" src="${g.src}" width="${g.ancho}" alt="${esc(describir(r.ejes))}">`).join('');

// Un gráfico dentro del enunciado: se ejecuta un código y se enseña solo lo que dibuja.
async function pintarDibujo(caja, codigo, archivos) {
  caja.innerHTML = `<p class="estado-motor"><span class="spinner"></span> ${python.estaListo() ? tr('Dibujando…', 'Drawing…') : tr('Cargando Python… (solo la primera vez)', 'Loading Python… (first time only)')}</p>`;
  try {
    const r = await python.ejecutar(codigo, { archivos });
    caja.innerHTML = r.error ? htmlError(r.error) : htmlGraficos(r);
  } catch (err) { caja.innerHTML = feedback('mal', tr('No se ha podido dibujar el gráfico', "Couldn't draw the chart"), err.message); }
}

// Lo que muestra un código de Python: lo impreso con print() y, como en Colab, el valor de la última línea.
function htmlSalidaPython(r, conError = false) {
  const partes = [];
  if (r.salida) partes.push(`<pre class="consola">${esc(r.salida.replace(/\n$/, ''))}</pre>`);
  if (r.valorHtml) partes.push(`<div class="tabla-envoltorio df">${r.valorHtml}</div>`);
  else if (r.valor !== null && r.valor !== undefined) partes.push(`<pre class="consola valor"><span class="peq">${tr('Valor de la última línea:', 'Value of the last line:')}</span>\n${esc(r.valor)}</pre>`);
  if (r.graficos?.length) partes.push(htmlGraficos(r));
  for (const a of avisos(r)) partes.push(feedback('info', tr('Ojo con el gráfico', 'Watch out with the chart'), a));
  if (!partes.length && !conError) return feedback('info', tr('Ejecutado sin mostrar nada', 'It ran without showing anything'), tr('Tu código funciona, pero no imprime nada. Usa `print()` para ver un resultado.', "Your code works, but it doesn't print anything. Use `print()` to see a result."));
  return partes.join('');
}

function htmlConsola(lineas, marcas = []) {
  if (!lineas.length || (lineas.length === 1 && !lineas[0])) return `<pre class="consola vacia">${tr('(no se muestra nada)', '(nothing is shown)')}</pre>`;
  return `<pre class="consola">${lineas.map((l, i) => `<span class="linea ${marcas[i] || ''}">${esc(l) || ' '}</span>`).join('\n')}</pre>`;
}

const MAX_FILAS = 200;
function htmlTabla({ columnas, filas }, marcas = []) {
  const celda = (v) => (v === null || v === undefined ? '<td class="nulo">NULL</td>'
    : typeof v === 'number' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)) ? `<td class="num">${esc(v)}</td>`
    : `<td>${esc(typeof v === 'object' ? JSON.stringify(v) : v)}</td>`);
  const visibles = filas.slice(0, MAX_FILAS);
  return `<div class="tabla-envoltorio"><table class="tabla">
      <thead><tr>${columnas.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${visibles.map((f, i) => `<tr class="${marcas[i] || ''}">${f.map(celda).join('')}</tr>`).join('')
        || `<tr><td colspan="${columnas.length || 1}" class="nulo">${tr('Sin filas', 'No rows')}</td></tr>`}</tbody>
    </table></div>
    <div class="tabla-pie">${filas.length} ${palabraFilas(filas.length)}${filas.length > MAX_FILAS ? tr(` (se muestran las ${MAX_FILAS} primeras)`, ` (showing the first ${MAX_FILAS})`) : ''}</div>`;
}

// Desactiva un botón mientras dura una tarea y enseña que está trabajando (la 1.ª vez, el motor tarda unos segundos).
async function conEspera(boton, texto, tarea) {
  if (boton.disabled) return;
  const original = boton.innerHTML;
  boton.disabled = true;
  boton.innerHTML = `<span class="spinner"></span> ${texto}`;
  try { return await tarea(); }
  catch (err) {
    console.error(err);
    boton.closest('.ejercicio, .ejemplo')?.querySelector('#resultado, .salida')
      ?.insertAdjacentHTML('beforeend', feedback('mal', tr('Algo ha fallado', 'Something went wrong'), err.message));
  } finally {
    boton.disabled = false;
    boton.innerHTML = original;
  }
}

export function barajar(lista) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
