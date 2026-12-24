// Punto de entrada: decide qué pantalla enseñar según la dirección (#/...) y pinta la pantalla de inicio.
// Direcciones: #/ (inicio) · #/tema/sql-02 · #/tema/sql-02/practica · #/tema/sql-02/practica/3 · #/repaso · #/estadisticas

import { ITINERARIOS, ETAPAS, TEMAS } from '../contenido/temas.js';
import * as progreso from './progreso.js';
import { esc, leer, escribir, sePuedeGuardar } from './util.js';

const app = document.getElementById('app');

// Carga el contenido completo de un tema (el archivo de contenido/). El navegador lo guarda tras la 1.ª vez.
export async function cargarTema(id) {
  const meta = TEMAS.find((t) => t.id === id);
  if (!meta?.archivo) return null;
  const { default: tema } = await import(`../contenido/${meta.archivo}`);
  return { ...meta, ...tema };
}

// ---------- Indicadores de la barra superior (racha y objetivo de hoy) ----------
export function pintarIndicadores() {
  const p = progreso.cargar();
  const racha = progreso.rachaActual(p);
  const hoy = progreso.hechosHoy(p);
  const pct = Math.min(100, Math.round((100 * hoy) / p.objetivo));
  const repaso = progreso.pendientesRepaso(p).length;
  document.getElementById('indicadores').innerHTML = `
    ${repaso ? `<a class="indicador repaso" href="#/repaso" title="Ejercicios para repasar hoy"><span aria-hidden="true">🔁</span> <b>${repaso}</b><span class="solo-ancho">&nbsp;repaso</span></a>` : ''}
    <a class="indicador racha ${racha ? 'activa' : ''}" href="#/estadisticas" title="Días seguidos practicando (ver estadísticas)">
      <span aria-hidden="true">🔥</span> <b>${racha}</b><span class="solo-ancho">&nbsp;${racha === 1 ? 'día' : 'días'}</span>
    </a>
    <a class="indicador hoy" href="#/estadisticas" title="Ejercicios de hoy / objetivo diario (ver estadísticas)">
      <span class="anillo" style="--pct:${pct}"></span> <b>${hoy}</b>/${p.objetivo}<span class="solo-ancho">&nbsp;hoy</span>
    </a>
    <a class="indicador ajustes" href="#/estadisticas" title="Estadísticas y ajustes" aria-label="Estadísticas y ajustes">📊</a>
    <button class="indicador" id="boton-modo" type="button"></button>`;
  pintarBotonModo();
}

// ---------- Modo claro u oscuro ----------
// El modo se guarda en <html data-modo="..."> y estilos.css cambia los colores. Al abrir la página lo pone index.html.
const raiz = document.documentElement;
function pintarBotonModo() {
  const boton = document.getElementById('boton-modo');
  const otro = raiz.dataset.modo === 'oscuro' ? 'claro' : 'oscuro';
  boton.textContent = otro === 'claro' ? '☀️' : '🌙';
  boton.title = `Cambiar a modo ${otro}`;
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
  const saludo = hoy >= p.objetivo ? '¡Objetivo de hoy cumplido! 🎉'
    : hoy > 0 ? `Te quedan ${p.objetivo - hoy} ejercicios para el objetivo de hoy.`
    : racha > 0 ? `Llevas ${racha} ${racha === 1 ? 'día' : 'días'} seguidos. ¡No rompas la racha!`
    : `Haz ${p.objetivo} ejercicios al día y no olvidarás lo aprendido.`;
  const repaso = progreso.pendientesRepaso(p).length;

  app.innerHTML = `
    <section class="inicio-cabecera">
      <h1>¡Hola!</h1>
      <p class="sub">${saludo}</p>
    </section>

    <div class="segmentado" role="tablist" aria-label="Itinerario">
      ${ITINERARIOS.map((it) => `
        <button role="tab" aria-selected="${it.id === itinerario}" data-itinerario="${it.id}"
          class="seg-${it.id}">${it.nombre}</button>`).join('')}
    </div>

    ${repaso ? `
      <a class="tarjeta continuar repaso-hoy" href="#/repaso">
        <span class="continuar-etiqueta">Empieza por el repaso de hoy</span>
        <span class="continuar-titulo">🔁 ${repaso} ${repaso === 1 ? 'ejercicio' : 'ejercicios'} para repasar</span>
        <span class="continuar-flecha" aria-hidden="true">→</span>
      </a>` : ''}

    ${siguiente ? `
      <a class="tarjeta continuar it-${itinerario}" href="#/tema/${siguiente.id}">
        <span class="continuar-etiqueta">${siguiente.estado === 'no-empezado' ? 'Empieza por aquí' : 'Continúa'}</span>
        <span class="continuar-titulo">${esc(siguiente.titulo)}</span>
        <span class="continuar-flecha" aria-hidden="true">→</span>
      </a>` : `
      <div class="tarjeta aviso">Los temas de ${itinerario === 'sql' ? 'SQL' : 'Python'} se irán añadiendo poco a poco.</div>`}

    ${Object.entries(ETAPAS).map(([n, nombre]) => {
      const deEtapa = filas.filter((t) => t.etapa === Number(n));
      if (!deEtapa.length) return '';
      return `
        <section class="etapa">
          <h2><span class="etapa-num">Etapa ${n}</span> ${nombre}</h2>
          <ol class="ruta">${deEtapa.map((t) => filaTema(t, completos[t.id], p)).join('')}</ol>
        </section>`;
    }).join('')}`;

  app.querySelectorAll('[data-itinerario]').forEach((b) =>
    b.addEventListener('click', () => { escribir('itinerario', b.dataset.itinerario); pintarInicio(); }));
}

const ETIQUETA_ESTADO = { 'no-empezado': 'No empezado', 'en-curso': 'En curso', dominado: 'Dominado' };
const ICONO_TIPO = { teoria: '📖', caso: '💼', practica: '' };

function filaTema(t, completo, p) {
  const icono = ICONO_TIPO[t.tipo] ? `<span class="tipo" title="${t.tipo === 'teoria' ? 'Teoría' : 'Caso real'}">${ICONO_TIPO[t.tipo]}</span>` : '';
  if (!t.disponible) {
    return `<li class="tema proximamente"><span class="tema-num">${t.num}</span>
      <span class="tema-titulo">${esc(t.titulo)} ${icono}</span><span class="chip">Próximamente</span></li>`;
  }
  if (t.bloqueado) {
    return `<li class="tema bloqueado"><span class="tema-num">🔒</span>
      <span class="tema-titulo">${esc(t.titulo)} ${icono}</span><span class="chip">Empieza el anterior</span></li>`;
  }
  const pct = completo ? progreso.dominio(p, completo) : 0;
  return `<li class="tema estado-${t.estado}">
    <a href="#/tema/${t.id}">
      <span class="tema-num">${t.estado === 'dominado' ? '✓' : t.num}</span>
      <span class="tema-titulo">${esc(t.titulo)} ${icono}
        <span class="barra-progreso" style="--pct:${pct}" title="${pct} % de ejercicios resueltos"></span></span>
      <span class="chip chip-${t.estado}">${ETIQUETA_ESTADO[t.estado]}${t.estado !== 'no-empezado' ? ` · ${pct} %` : ''}</span>
    </a></li>`;
}

// ---------- Avisos ----------
// Enlace del pie: abre en GitHub un aviso (issue) con la pantalla ya escrita. Lo envía quien avisa, no la app.
const REPOSITORIO = 'https://github.com/marc-acebedo/sql-python-practice';
function ponerEnlaceError() {
  const donde = location.hash.replace(/^#\/?/, '') || 'inicio';
  const datos = new URLSearchParams({
    title: `Error en ${donde}`,
    body: `**Pantalla:** ${donde}\n\n**Qué ha pasado:**\n\n**Qué esperabas:**\n\n**Tu código, si es un ejercicio:**\n`,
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
    app.innerHTML = `<div class="tarjeta error-grave"><h2>Algo ha fallado</h2>
      <p>${esc(e.message)}</p><p><a href="#/">Volver al inicio</a></p></div>`;
  }
}

window.addEventListener('hashchange', () => { enrutar(); window.scrollTo(0, 0); });
window.addEventListener('progreso', pintarIndicadores); // lo lanza tema.js al registrar un ejercicio
enrutar();
