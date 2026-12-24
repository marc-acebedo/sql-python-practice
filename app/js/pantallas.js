// Pantallas de Repaso (repaso espaciado) y Estadísticas (con ajustes y copia del progreso). SPEC 4 y 5.

import { TEMAS, ITINERARIOS, ETAPAS } from '../contenido/temas.js';
import { cargarTema } from './app.js';
import * as progreso from './progreso.js';
import { pintarEjercicio, pintarPanelEsquema, prepararMotor, barajar } from './tema.js';
import { esc } from './util.js';

const NIVELES = { 1: 'Calentamiento', 2: 'Completar', 3: 'Escribir', 4: 'Corregir', 5: 'Reto' };
const tituloDe = (id) => TEMAS.find((t) => t.id === id)?.titulo ?? id;

// Busca el ejercicio de cada clave 'tema/ejercicio'. Si un ejercicio ya no existe (contenido cambiado), se salta.
async function resolver(claves) {
  const lista = [];
  for (const clave of claves) {
    const [temaId, ejId] = clave.split('/');
    const tema = await cargarTema(temaId).catch(() => null);
    const e = tema?.ejercicios.find((x) => x.id === ejId);
    if (e) lista.push({ clave, tema, e });
  }
  return lista;
}

// ==========================================================================
// Repaso: los ejercicios que tocan hoy, mezclando temas, uno a uno.
// ==========================================================================
let colaRepaso = null; // se baraja una vez al entrar y se mantiene mientras repasas

export async function pintarRepaso(app) {
  const p = progreso.cargar();
  const pendientes = progreso.pendientesRepaso(p);
  if (!colaRepaso || !colaRepaso.every((c) => pendientes.includes(c) || colaRepaso.hechos?.includes(c))) {
    colaRepaso = barajar(pendientes);
    colaRepaso.hechos = [];
  }
  const lista = await resolver(colaRepaso);
  const marcados = await resolver(progreso.marcadosNoLoEntiendo(p));
  const htmlMarcados = marcados.length ? `
    <section class="tarjeta bloque">
      <h2>🤔 Marcados con "No lo entiendo"</h2>
      <p class="sub">Para revisarlos con calma, cuando quieras.</p>
      <ul class="lista-enlaces">${marcados.map(({ tema, e }) => `<li><a href="#/tema/${tema.id}/practica/${tema.ejercicios.indexOf(e) + 1}">
        ${esc(tema.titulo)} · ejercicio ${tema.ejercicios.indexOf(e) + 1}</a></li>`).join('')}</ul>
    </section>` : '';

  let i = lista.findIndex((x) => !colaRepaso.hechos.includes(x.clave));
  if (i < 0) {
    const proximos = Object.values(p.ejercicios).map((e) => e.repaso?.proximo).filter(Boolean).sort();
    app.innerHTML = `
      <header class="tema-cabecera"><a class="volver" href="#/">← Inicio</a><h1>Repaso</h1></header>
      <section class="tarjeta bloque marcador aprobado">
        <div class="nota">🎉</div>
        <p><b>${colaRepaso.hechos.length ? '¡Repaso de hoy terminado!' : 'Hoy no tienes nada que repasar.'}</b></p>
        <p class="sub">${proximos.length ? `El próximo repaso es el ${new Date(proximos[0] + 'T12:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}.`
          : 'Los ejercicios que falles volverán aquí al cabo de 1, 3, 7 y 14 días.'}</p>
        <div class="acciones" style="justify-content:center"><a class="boton primario" href="#/">Seguir aprendiendo</a></div>
      </section>
      ${htmlMarcados}`;
    colaRepaso = null;
    return;
  }

  const { clave, tema, e } = lista[i];
  const hechos = colaRepaso.hechos.length;
  app.innerHTML = `
    <header class="tema-cabecera"><a class="volver" href="#/">← Inicio</a><h1>Repaso de hoy</h1>
      <p class="sub">Ejercicios que fallaste o resolviste con la solución. Si lo aciertas, vuelve más tarde (1 → 3 → 7 → 14 días); si no, mañana otra vez.</p></header>
    <div class="progreso-test" aria-hidden="true"><span style="width:${(100 * hechos) / lista.length}%"></span></div>
    <p class="peq">Ejercicio ${hechos + 1} de ${lista.length}</p>
    <div data-motor aria-live="polite"></div>
    <div id="ejercicio"></div>
    <div class="navegacion"><span></span><button class="boton" id="siguiente">Saltar →</button></div>`;
  const siguiente = app.querySelector('#siguiente');
  prepararMotor(tema, app.querySelector('[data-motor]'), e.base || tema.base);
  await pintarEjercicio(app.querySelector('#ejercicio'), tema, e, {
    etiqueta: `<a class="chip etiqueta-tema it-${tema.itinerario}" href="#/tema/${tema.id}">${esc(tema.titulo)}</a>`,
    alResolver: () => { siguiente.textContent = 'Siguiente →'; siguiente.classList.add('primario'); },
  });
  siguiente.addEventListener('click', () => { colaRepaso.hechos.push(clave); pintarRepaso(app); window.scrollTo(0, 0); });
  if (tema.itinerario === 'sql') pintarPanelEsquema(app, tema, e.base || tema.base);
}

// ==========================================================================
// Estadísticas, ajustes y copia del progreso
// ==========================================================================
export function pintarEstadisticas(app) {
  const p = progreso.cargar();
  const s = progreso.estadisticas(p, TEMAS);
  const resueltos = Object.values(p.ejercicios).filter((e) => e.ok).length;
  const intentos = Object.values(p.ejercicios).reduce((a, e) => a + e.intentos, 0);
  const aciertos = Object.values(p.ejercicios).reduce((a, e) => a + e.intentos - e.fallos, 0);
  const dominados = TEMAS.filter((t) => progreso.estadoTema(p, t.id) === 'dominado').length;
  const max = Math.max(1, ...s.semanas.map((x) => x.hechos));
  const fecha = (d) => new Date(d + 'T12:00').toLocaleDateString('es', { day: 'numeric', month: 'short' });

  const barras = (grupo, nombres) => {
    const filas = Object.entries(grupo);
    if (!filas.length) return '<p class="peq">Todavía no hay intentos.</p>';
    return `<ul class="barras-h">${filas.map(([k, x]) => `
      <li><span class="bh-nombre">${esc(nombres(k))}</span>
        <span class="bh-pista"><span class="bh-barra" style="width:${x.pct}%"></span></span>
        <span class="bh-valor"><b>${x.pct} %</b> <span class="peq">de ${x.intentos}</span></span></li>`).join('')}</ul>`;
  };

  app.innerHTML = `
    <header class="tema-cabecera"><a class="volver" href="#/">← Inicio</a><h1>Tu progreso</h1></header>

    <div class="tiles">
      <div class="tile"><span class="tile-num">${progreso.rachaActual(p)}</span><span class="tile-txt">días de racha 🔥</span></div>
      <div class="tile"><span class="tile-num">${resueltos}</span><span class="tile-txt">ejercicios resueltos</span></div>
      <div class="tile"><span class="tile-num">${intentos ? Math.round((100 * aciertos) / intentos) + ' %' : '–'}</span><span class="tile-txt">de aciertos</span></div>
      <div class="tile"><span class="tile-num">${dominados}</span><span class="tile-txt">temas dominados 🏆</span></div>
    </div>

    <section class="tarjeta bloque">
      <h2>📅 Últimas 8 semanas</h2>
      <p class="sub">Ejercicios hechos cada semana y, debajo, el % de intentos acertados.</p>
      <div class="grafico-semanas" role="img" aria-label="Ejercicios hechos por semana en las últimas 8 semanas">
        ${s.semanas.map((x, i) => `
          <div class="g-col" tabindex="0">
            <span class="g-tip">Semana del ${fecha(x.desde)}<br><b>${x.hechos}</b> ejercicios${x.pct !== null ? ` · ${x.pct} % de aciertos` : ''}</span>
            <span class="g-area"><span class="g-valor">${x.hechos || ''}</span>
              <span class="g-barra ${i === 7 ? 'actual' : ''}" style="height:${(100 * x.hechos) / max}%"></span></span>
            <span class="g-pct">${x.pct !== null ? x.pct + ' %' : '–'}</span>
            <span class="g-eje">${fecha(x.desde)}</span>
          </div>`).join('')}
      </div>
      <details class="peq"><summary>Ver como tabla</summary>
        <div class="tabla-envoltorio"><table class="tabla"><thead><tr><th>Semana del</th><th>Ejercicios</th><th>Intentos</th><th>% aciertos</th></tr></thead>
        <tbody>${s.semanas.map((x) => `<tr><td>${fecha(x.desde)}</td><td class="num">${x.hechos}</td><td class="num">${x.intentos}</td><td class="num">${x.pct ?? '–'}</td></tr>`).join('')}</tbody></table></div>
      </details>
    </section>

    <section class="tarjeta bloque">
      <h2>🎯 % de aciertos</h2>
      <h3>Por itinerario</h3>${barras(s.itinerario, (k) => ITINERARIOS.find((x) => x.id === k)?.nombre ?? k)}
      <h3>Por etapa</h3>${barras(s.etapa, (k) => `${k} · ${ETAPAS[k]}`)}
      <h3>Por nivel</h3>${barras(s.nivel, (k) => `${k} · ${NIVELES[k]}`)}
      <p class="peq">Así ves si fallas más escribiendo desde cero que completando.</p>
    </section>

    <section class="tarjeta bloque">
      <h2>💪 Temas más débiles</h2>
      ${s.debiles.length ? `<ul class="lista-enlaces">${s.debiles.map((d) => `<li>
        <span>${esc(d.titulo)} <span class="peq">· ${d.fallos} ${d.fallos === 1 ? 'fallo' : 'fallos'}</span></span>
        <a class="boton peq" href="#/tema/${d.id}/practica">Practicar</a></li>`).join('')}</ul>`
        : '<p class="peq">Aún no hay fallos registrados. ¡Bien!</p>'}
    </section>

    <section class="tarjeta bloque">
      <h2>⚙️ Ajustes</h2>
      <label class="ajuste">Objetivo diario: <input type="number" min="1" max="100" value="${p.objetivo}" id="objetivo"> ejercicios</label>
      <h3 style="margin-top:18px">Copia de tu progreso</h3>
      <p class="sub">El progreso se guarda solo en este navegador. Se borra si limpias sus datos, si usas una ventana de incógnito o, en Safari, si pasas una semana sin entrar. Para no perderlo o para pasarlo a otro dispositivo, expórtalo aquí e impórtalo allí.</p>
      <div class="acciones">
        <button class="boton" id="exportar">⬇️ Exportar progreso</button>
        <label class="boton">⬆️ Importar progreso<input type="file" accept=".json,application/json" id="importar" hidden></label>
      </div>
      <div id="aviso-copia" aria-live="polite"></div>
    </section>`;

  app.querySelector('#objetivo').addEventListener('change', (ev) => {
    progreso.ponerObjetivo(ev.target.value);
    ev.target.value = progreso.cargar().objetivo;
    window.dispatchEvent(new Event('progreso'));
  });
  app.querySelector('#exportar').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([progreso.exportar()], { type: 'application/json' }));
    a.download = `progreso-practica-${progreso.diaDe()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  app.querySelector('#importar').addEventListener('change', async (ev) => {
    const archivo = ev.target.files[0];
    if (!archivo) return;
    const aviso = app.querySelector('#aviso-copia');
    try {
      const texto = await archivo.text();
      if (!confirm('Se va a sustituir el progreso de este navegador por el del archivo. ¿Seguir?')) return;
      progreso.importar(texto);
      window.dispatchEvent(new Event('progreso'));
      pintarEstadisticas(app);
      app.querySelector('#aviso-copia').innerHTML = '<div class="feedback ok"><div class="feedback-titulo">Progreso importado ✅</div></div>';
    } catch (err) {
      aviso.innerHTML = `<div class="feedback mal"><div class="feedback-titulo">No se ha podido importar</div><p>${esc(err.message)}</p></div>`;
    }
  });
}
