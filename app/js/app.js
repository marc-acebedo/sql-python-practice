// Punto de entrada: decide qué pantalla enseñar según la dirección (#/...) y pinta la pantalla de inicio.
// Direcciones: #/ (inicio) · #/tema/sql-02 · #/tema/sql-02/practica · #/tema/sql-02/practica/3 · #/repaso · #/estadisticas

import { ITINERARIOS, ETAPAS, TEMAS } from '../contenido/temas.js';
import * as progreso from './progreso.js';
import { esc, leer, escribir, sePuedeGuardar } from './util.js';
import { idioma, ponerIdioma, tr, pct as porCiento, tituloDe, nombreDe, traducirTema } from './idioma.js';

const app = document.getElementById('app');

// Carga el contenido completo de un tema (el archivo de contenido/). El navegador lo guarda tras la 1.ª vez.
export async function cargarTema(id) {
  const meta = TEMAS.find((t) => t.id === id);
  if (!meta?.archivo) return null;
  const { default: tema } = await import(`../contenido/${meta.archivo}`);
  const completo = { ...meta, ...tema, titulo: tituloDe(meta) };
  if (idioma() === 'es') return completo;
  completo.origen = ['Designed for data analysis students'];
  if (!meta.enIngles) return { ...completo, soloEspanol: true }; // todavía sin traducir: tema.js lo avisa
  const { default: textos } = await import(`../contenido/en/${meta.archivo}`);
  return traducirTema(completo, textos);
}

// ---------- Indicadores de la barra superior (racha y objetivo de hoy) ----------
export function pintarIndicadores() {
  const p = progreso.cargar();
  const racha = progreso.rachaActual(p);
  const hoy = progreso.hechosHoy(p);
  const pct = Math.min(100, Math.round((100 * hoy) / p.objetivo));
  const repaso = progreso.pendientesRepaso(p).length;
  const ajustes = tr('Estadísticas y ajustes', 'Statistics and settings');
  document.getElementById('indicadores').innerHTML = `
    ${repaso ? `<a class="indicador repaso" href="#/repaso" title="${tr('Ejercicios para repasar hoy', 'Exercises to review today')}"><span aria-hidden="true">🔁</span> <b>${repaso}</b><span class="solo-ancho">&nbsp;${tr('repaso', 'to review')}</span></a>` : ''}
    <a class="indicador racha ${racha ? 'activa' : ''}" href="#/estadisticas" title="${tr('Días seguidos practicando (ver estadísticas)', 'Days in a row practising (see statistics)')}">
      <span aria-hidden="true">🔥</span> <b>${racha}</b><span class="solo-ancho">&nbsp;${racha === 1 ? tr('día', 'day') : tr('días', 'days')}</span>
    </a>
    <a class="indicador hoy" href="#/estadisticas" title="${tr('Ejercicios de hoy / objetivo diario (ver estadísticas)', "Today's exercises / daily goal (see statistics)")}">
      <span class="anillo" style="--pct:${pct}"></span> <b>${hoy}</b>/${p.objetivo}<span class="solo-ancho">&nbsp;${tr('hoy', 'today')}</span>
    </a>
    <a class="indicador ajustes" href="#/estadisticas" title="${ajustes}" aria-label="${ajustes}">📊</a>
    <button class="indicador" id="boton-idioma" type="button" lang="${tr('en', 'es')}" title="${tr('View the app in English', 'Ver la app en español')}">${tr('EN', 'ES')}</button>
    <button class="indicador" id="boton-modo" type="button"></button>`;
  pintarBotonModo();
}

// ---------- Modo claro u oscuro ----------
// El modo se guarda en <html data-modo="..."> y estilos.css cambia los colores. Al abrir la página lo pone index.html.
const raiz = document.documentElement;
function pintarBotonModo() {
  const boton = document.getElementById('boton-modo');
  const oscuro = raiz.dataset.modo === 'oscuro';
  boton.textContent = oscuro ? '☀️' : '🌙';
  boton.title = oscuro ? tr('Cambiar a modo claro', 'Switch to light mode') : tr('Cambiar a modo oscuro', 'Switch to dark mode');
  boton.setAttribute('aria-label', boton.title);
}
document.getElementById('indicadores').addEventListener('click', (e) => {
  if (!e.target.closest('#boton-modo')) return;
  raiz.dataset.modo = raiz.dataset.modo === 'oscuro' ? 'claro' : 'oscuro';
  escribir('modo', raiz.dataset.modo);
  pintarBotonModo();
});
// Si el dispositivo cambia de modo (por ejemplo, al anochecer) y no has elegido uno, la app lo sigue.
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (leer('modo')) return;
  raiz.dataset.modo = e.matches ? 'oscuro' : 'claro';
  pintarBotonModo();
});

// ---------- Idioma ----------
// Lo que está escrito en index.html, fuera de las pantallas.
function pintarFijos() {
  document.title = tr('Práctica SQL y Python', 'SQL and Python practice');
  document.getElementById('marca').setAttribute('aria-label', tr('Inicio', 'Home'));
  document.getElementById('marca-nombre').textContent = tr('Práctica', 'Practice');
  document.getElementById('avisar-error').textContent = tr('¿Has encontrado un error?', 'Found a mistake?');
  document.getElementById('aviso-guardado').textContent = tr(
    '⚠️ Tu navegador no deja guardar el progreso (suele pasar en modo incógnito o con las cookies bloqueadas). Puedes practicar igual, pero se perderá al cerrar la pestaña.',
    "⚠️ Your browser won't let the app save your progress (this often happens in private windows or with cookies blocked). You can still practise, but it will be lost when you close the tab.");
}
document.getElementById('indicadores').addEventListener('click', async (e) => {
  if (!e.target.closest('#boton-idioma')) return;
  (await import('./tema.js')).guardarBorrador();
  ponerIdioma(idioma() === 'es' ? 'en' : 'es');
  pintarFijos();
  await enrutar(); // vuelve a pintar la pantalla en la que estás (lo que tengas en el editor se conserva: tema.js)
  document.getElementById('boton-idioma').focus({ preventScroll: true });
});

// ---------- Pantalla de inicio ----------
async function pintarInicio() {
  const p = progreso.cargar();
  const itinerario = leer('itinerario') || 'sql';
  const temas = TEMAS.filter((t) => t.itinerario === itinerario);
  const completos = Object.fromEntries(
    await Promise.all(temas.filter((t) => t.archivo).map(async (t) => [t.id, await cargarTema(t.id)])),
  );

  // Un tema disponible se desbloquea cuando el anterior disponible está al menos "En curso" (SPEC 1).
  // Si ya lo has empezado no se vuelve a bloquear, aunque después se añada un tema nuevo delante.
  let anteriorEmpezado = true;
  const filas = temas.map((t, i) => {
    const disponible = !!t.archivo;
    const estado = progreso.estadoTema(p, t.id);
    const bloqueado = disponible && !anteriorEmpezado && estado === 'no-empezado';
    if (disponible) anteriorEmpezado = estado !== 'no-empezado';
    return { ...t, num: i + 1, disponible, estado, bloqueado };
  });
  const siguiente = filas.find((t) => t.disponible && !t.bloqueado && t.estado !== 'dominado');

  const hoy = progreso.hechosHoy(p);
  const racha = progreso.rachaActual(p);
  const quedan = p.objetivo - hoy;
  const saludo = hoy >= p.objetivo ? tr('¡Objetivo de hoy cumplido! 🎉', "Today's goal reached! 🎉")
    : hoy > 0 ? tr(quedan === 1 ? 'Te queda 1 ejercicio para el objetivo de hoy.' : `Te quedan ${quedan} ejercicios para el objetivo de hoy.`,
      `${quedan} more ${quedan === 1 ? 'exercise' : 'exercises'} to reach today's goal.`)
    : racha > 0 ? tr(racha === 1 ? 'Llevas 1 día. ¡No rompas la racha!' : `Llevas ${racha} días seguidos. ¡No rompas la racha!`,
      `You're on a ${racha}-day streak. Don't break it!`)
    : tr(`Haz ${p.objetivo} ejercicios al día y no olvidarás lo aprendido.`, `Do ${p.objetivo} exercises a day and you won't forget what you learn.`);
  const repaso = progreso.pendientesRepaso(p).length;

  app.innerHTML = `
    <section class="inicio-cabecera">
      <h1>${tr('¡Hola!', 'Hi!')}</h1>
      <p class="sub">${saludo}</p>
    </section>

    <div class="segmentado" role="tablist" aria-label="${tr('Itinerario', 'Track')}">
      ${ITINERARIOS.map((it) => `
        <button role="tab" aria-selected="${it.id === itinerario}" data-itinerario="${it.id}"
          class="seg-${it.id}">${it.nombre}</button>`).join('')}
    </div>

    ${repaso ? `
      <a class="tarjeta continuar repaso-hoy" href="#/repaso">
        <span class="continuar-etiqueta">${tr('Empieza por el repaso de hoy', "Start with today's review")}</span>
        <span class="continuar-titulo">🔁 ${repaso} ${tr(`${repaso === 1 ? 'ejercicio' : 'ejercicios'} para repasar`, `${repaso === 1 ? 'exercise' : 'exercises'} to review`)}</span>
        <span class="continuar-flecha" aria-hidden="true">→</span>
      </a>` : ''}

    ${siguiente ? `
      <a class="tarjeta continuar it-${itinerario}" href="#/tema/${siguiente.id}">
        <span class="continuar-etiqueta">${siguiente.estado === 'no-empezado' ? tr('Empieza por aquí', 'Start here') : tr('Continúa', 'Continue')}</span>
        <span class="continuar-titulo">${esc(tituloDe(siguiente))}</span>
        <span class="continuar-flecha" aria-hidden="true">→</span>
      </a>` : `
      <div class="tarjeta aviso">${tr('¡Has dominado todos los temas! Repásalos cuando quieras.', "You've mastered every topic! Come back and review them any time.")}</div>`}

    ${Object.entries(ETAPAS).map(([n, etapa]) => {
      const deEtapa = filas.filter((t) => t.etapa === Number(n));
      if (!deEtapa.length) return '';
      return `
        <section class="etapa">
          <h2><span class="etapa-num">${tr('Etapa', 'Stage')} ${n}</span> ${nombreDe(etapa)}</h2>
          <ol class="ruta">${deEtapa.map((t) => filaTema(t, completos[t.id], p)).join('')}</ol>
        </section>`;
    }).join('')}`;

  app.querySelectorAll('[data-itinerario]').forEach((b) =>
    b.addEventListener('click', () => { escribir('itinerario', b.dataset.itinerario); pintarInicio(); }));
}

const etiquetaEstado = (estado) => ({ 'no-empezado': tr('No empezado', 'Not started'), 'en-curso': tr('En curso', 'In progress'), dominado: tr('Dominado', 'Mastered') })[estado];
const ICONO_TIPO = { teoria: '📖', caso: '💼', practica: '' };

function filaTema(t, completo, p) {
  const icono = ICONO_TIPO[t.tipo] ? `<span class="tipo" title="${t.tipo === 'teoria' ? tr('Teoría', 'Theory') : tr('Caso real', 'Real case')}">${ICONO_TIPO[t.tipo]}</span>` : '';
  const titulo = `${esc(tituloDe(t))} ${icono}${t.disponible && idioma() === 'en' && !t.enIngles ? ' <span class="chip chip-idioma" title="This topic is still in Spanish">ES</span>' : ''}`;
  if (!t.disponible) {
    return `<li class="tema proximamente"><span class="tema-num">${t.num}</span>
      <span class="tema-titulo">${titulo}</span><span class="chip">${tr('Próximamente', 'Coming soon')}</span></li>`;
  }
  if (t.bloqueado) {
    return `<li class="tema bloqueado"><span class="tema-num">🔒</span>
      <span class="tema-titulo">${titulo}</span><span class="chip">${tr('Empieza el anterior', 'Start the previous one')}</span></li>`;
  }
  const pct = completo ? progreso.dominio(p, completo) : 0;
  return `<li class="tema estado-${t.estado}">
    <a href="#/tema/${t.id}">
      <span class="tema-num">${t.estado === 'dominado' ? '✓' : t.num}</span>
      <span class="tema-titulo">${titulo}
        <span class="barra-progreso" style="--pct:${pct}" title="${porCiento(pct)} ${tr('de ejercicios resueltos', 'of exercises solved')}"></span></span>
      <span class="chip chip-${t.estado}">${etiquetaEstado(t.estado)}${t.estado !== 'no-empezado' ? ` · ${porCiento(pct)}` : ''}</span>
    </a></li>`;
}

// ---------- Avisos ----------
// Enlace del pie: abre en GitHub un aviso (issue) con la pantalla ya escrita. Lo envía quien avisa, no la app.
const REPOSITORIO = 'https://github.com/marc-acebedo/sql-python-practice';
function ponerEnlaceError() {
  const donde = location.hash.replace(/^#\/?/, '') || tr('inicio', 'home');
  const datos = new URLSearchParams({
    title: tr(`Error en ${donde}`, `Mistake in ${donde}`),
    body: tr(`**Pantalla:** ${donde}\n\n**Qué ha pasado:**\n\n**Qué esperabas:**\n\n**Tu código, si es un ejercicio:**\n`,
      `**Screen:** ${donde} (English)\n\n**What happened:**\n\n**What you expected:**\n\n**Your code, if it's an exercise:**\n`),
  });
  document.getElementById('avisar-error').href = `${REPOSITORIO}/issues/new?${datos}`;
}

// Franja de arriba: el navegador no deja guardar el progreso (ver util.js).
const avisarSinGuardar = () => { document.getElementById('aviso-guardado').hidden = false; };
window.addEventListener('sin-guardar', avisarSinGuardar);
if (!sePuedeGuardar()) avisarSinGuardar();

// ---------- Router ----------
async function enrutar() {
  const [, pantalla, id, seccion, num] = location.hash.split('/');
  pintarIndicadores();
  ponerEnlaceError();
  try {
    if (pantalla === 'tema' && id) {
      const tema = await cargarTema(id);
      if (!tema) { location.hash = '#/'; return; }
      const { pintarTema } = await import('./tema.js');
      await pintarTema(app, tema, seccion, num);
    } else if (pantalla === 'repaso' || pantalla === 'estadisticas') {
      const pantallas = await import('./pantallas.js');
      await (pantalla === 'repaso' ? pantallas.pintarRepaso(app) : pantallas.pintarEstadisticas(app));
    } else {
      await pintarInicio();
    }
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="tarjeta error-grave"><h2>${tr('Algo ha fallado', 'Something went wrong')}</h2>
      <p>${esc(e.message)}</p><p><a href="#/">${tr('Volver al inicio', 'Back to home')}</a></p></div>`;
  }
}

window.addEventListener('hashchange', () => { enrutar(); window.scrollTo(0, 0); });
window.addEventListener('progreso', pintarIndicadores); // lo lanza tema.js al registrar un ejercicio
pintarFijos();
enrutar();
