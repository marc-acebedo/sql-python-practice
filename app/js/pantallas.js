// Pantallas de Repaso (repaso espaciado) y Estadísticas (con ajustes y copia del progreso). SPEC 4 y 5.

import { TEMAS, ITINERARIOS, ETAPAS } from '../contenido/temas.js';
import { cargarTema } from './app.js';
import * as progreso from './progreso.js';
import { pintarEjercicio, pintarPanelEsquema, prepararMotor, barajar, nombreNivel } from './tema.js';
import { esc } from './util.js';
import { tr, pct, fechaLarga, tituloDe, nombreDe } from './idioma.js';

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
      <h2>🤔 ${tr('Marcados con "No lo entiendo"', 'Marked "I don\'t get it"')}</h2>
      <p class="sub">${tr('Para revisarlos con calma, cuando quieras.', 'To go over calmly, whenever you like.')}</p>
      <ul class="lista-enlaces">${marcados.map(({ tema, e }) => `<li><a href="#/tema/${tema.id}/practica/${tema.ejercicios.indexOf(e) + 1}">
        ${esc(tema.titulo)} · ${tr('ejercicio', 'exercise')} ${tema.ejercicios.indexOf(e) + 1}</a></li>`).join('')}</ul>
    </section>` : '';

  let i = lista.findIndex((x) => !colaRepaso.hechos.includes(x.clave));
  if (i < 0) {
    const proximos = Object.values(p.ejercicios).map((e) => e.repaso?.proximo).filter(Boolean).sort();
    app.innerHTML = `
      <header class="tema-cabecera"><a class="volver" href="#/">← ${tr('Inicio', 'Home')}</a><h1>${tr('Repaso', 'Review')}</h1></header>
      <section class="tarjeta bloque marcador aprobado">
        <div class="nota">🎉</div>
        <p><b>${colaRepaso.hechos.length ? tr('¡Repaso de hoy terminado!', "Today's review is done!") : tr('Hoy no tienes nada que repasar.', 'Nothing to review today.')}</b></p>
        <p class="sub">${proximos.length ? `${tr('El próximo repaso es el', 'Your next review is on')} ${fechaLarga(proximos[0] + 'T12:00', { weekday: 'long', day: 'numeric', month: 'long' })}.`
          : tr('Los ejercicios que falles volverán aquí al cabo de 1, 3, 7 y 14 días.', 'Exercises you get wrong will come back here after 1, 3, 7 and 14 days.')}</p>
        <div class="acciones" style="justify-content:center"><a class="boton primario" href="#/">${tr('Seguir aprendiendo', 'Keep learning')}</a></div>
      </section>
      ${htmlMarcados}`;
    colaRepaso = null;
    return;
  }

  const { clave, tema, e } = lista[i];
  const hechos = colaRepaso.hechos.length;
  app.innerHTML = `
    <header class="tema-cabecera"><a class="volver" href="#/">← ${tr('Inicio', 'Home')}</a><h1>${tr('Repaso de hoy', "Today's review")}</h1>
      <p class="sub">${tr('Ejercicios que fallaste o resolviste con la solución. Si lo aciertas, vuelve más tarde (1 → 3 → 7 → 14 días); si no, mañana otra vez.',
        'Exercises you got wrong or solved by looking at the solution. Get it right and it comes back later (1 → 3 → 7 → 14 days); otherwise, again tomorrow.')}</p></header>
    <div class="progreso-test" aria-hidden="true"><span style="width:${(100 * hechos) / lista.length}%"></span></div>
    <p class="peq">${tr('Ejercicio', 'Exercise')} ${hechos + 1} ${tr('de', 'of')} ${lista.length}</p>
    <div data-motor aria-live="polite"></div>
    <div id="ejercicio"></div>
    <div class="navegacion"><span></span><button class="boton" id="siguiente">${tr('Saltar', 'Skip')} →</button></div>`;
  const siguiente = app.querySelector('#siguiente');
  prepararMotor(tema, app.querySelector('[data-motor]'), e.base || tema.base);
  await pintarEjercicio(app.querySelector('#ejercicio'), tema, e, {
    etiqueta: `<a class="chip etiqueta-tema it-${tema.itinerario}" href="#/tema/${tema.id}">${esc(tema.titulo)}</a>`,
    alResolver: () => { siguiente.textContent = `${tr('Siguiente', 'Next')} →`; siguiente.classList.add('primario'); },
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
  const fecha = (d) => fechaLarga(d + 'T12:00', { day: 'numeric', month: 'short' });

  const barras = (grupo, nombres) => {
    const filas = Object.entries(grupo);
    if (!filas.length) return '<p class="peq">' + tr('Todavía no hay intentos.', 'No attempts yet.') + '</p>';
    return `<ul class="barras-h">${filas.map(([k, x]) => `
      <li><span class="bh-nombre">${esc(nombres(k))}</span>
        <span class="bh-pista"><span class="bh-barra" style="width:${x.pct}%"></span></span>
        <span class="bh-valor"><b>${pct(x.pct)}</b> <span class="peq">${tr('de', 'of')} ${x.intentos}</span></span></li>`).join('')}</ul>`;
  };

  app.innerHTML = `
    <header class="tema-cabecera"><a class="volver" href="#/">← ${tr('Inicio', 'Home')}</a><h1>${tr('Tu progreso', 'Your progress')}</h1></header>

    <div class="tiles">
      <div class="tile"><span class="tile-num">${progreso.rachaActual(p)}</span><span class="tile-txt">${tr('días de racha', 'day streak')} 🔥</span></div>
      <div class="tile"><span class="tile-num">${resueltos}</span><span class="tile-txt">${tr('ejercicios resueltos', 'exercises solved')}</span></div>
      <div class="tile"><span class="tile-num">${intentos ? pct(Math.round((100 * aciertos) / intentos)) : '–'}</span><span class="tile-txt">${tr('de aciertos', 'correct')}</span></div>
      <div class="tile"><span class="tile-num">${dominados}</span><span class="tile-txt">${tr('temas dominados', 'topics mastered')} 🏆</span></div>
    </div>

    <section class="tarjeta bloque">
      <h2>📅 ${tr('Últimas 8 semanas', 'Last 8 weeks')}</h2>
      <p class="sub">${tr('Ejercicios hechos cada semana y, debajo, el % de intentos acertados.', 'Exercises done each week and, below, the % of correct attempts.')}</p>
      <div class="grafico-semanas" role="img" aria-label="${tr('Ejercicios hechos por semana en las últimas 8 semanas', 'Exercises done per week over the last 8 weeks')}">
        ${s.semanas.map((x, i) => `
          <div class="g-col" tabindex="0">
            <span class="g-tip">${tr('Semana del', 'Week of')} ${fecha(x.desde)}<br><b>${x.hechos}</b> ${tr('ejercicios', 'exercises')}${x.pct !== null ? ` · ${pct(x.pct)} ${tr('de aciertos', 'correct')}` : ''}</span>
            <span class="g-area"><span class="g-valor">${x.hechos || ''}</span>
              <span class="g-barra ${i === 7 ? 'actual' : ''}" style="height:${(100 * x.hechos) / max}%"></span></span>
            <span class="g-pct">${x.pct !== null ? pct(x.pct) : '–'}</span>
            <span class="g-eje">${fecha(x.desde)}</span>
          </div>`).join('')}
      </div>
      <details class="peq"><summary>${tr('Ver como tabla', 'View as a table')}</summary>
        <div class="tabla-envoltorio"><table class="tabla"><thead><tr><th>${tr('Semana del', 'Week of')}</th><th>${tr('Ejercicios', 'Exercises')}</th><th>${tr('Intentos', 'Attempts')}</th><th>${tr('% aciertos', '% correct')}</th></tr></thead>
        <tbody>${s.semanas.map((x) => `<tr><td>${fecha(x.desde)}</td><td class="num">${x.hechos}</td><td class="num">${x.intentos}</td><td class="num">${x.pct ?? '–'}</td></tr>`).join('')}</tbody></table></div>
      </details>
    </section>

    <section class="tarjeta bloque">
      <h2>🎯 ${tr('% de aciertos', '% correct')}</h2>
      <h3>${tr('Por itinerario', 'By track')}</h3>${barras(s.itinerario, (k) => ITINERARIOS.find((x) => x.id === k)?.nombre ?? k)}
      <h3>${tr('Por etapa', 'By stage')}</h3>${barras(s.etapa, (k) => `${k} · ${nombreDe(ETAPAS[k])}`)}
      <h3>${tr('Por nivel', 'By level')}</h3>${barras(s.nivel, (k) => `${k} · ${nombreNivel(k)}`)}
      <p class="peq">${tr('Así ves si fallas más escribiendo desde cero que completando.', 'This shows whether you slip up more when writing from scratch than when filling in blanks.')}</p>
    </section>

    <section class="tarjeta bloque">
      <h2>💪 ${tr('Temas más débiles', 'Weakest topics')}</h2>
      ${s.debiles.length ? `<ul class="lista-enlaces">${s.debiles.map((d) => `<li>
        <span>${esc(tituloDe(TEMAS.find((t) => t.id === d.id)))} <span class="peq">· ${d.fallos} ${d.fallos === 1 ? tr('fallo', 'mistake') : tr('fallos', 'mistakes')}</span></span>
        <a class="boton peq" href="#/tema/${d.id}/practica">${tr('Practicar', 'Practise')}</a></li>`).join('')}</ul>`
        : `<p class="peq">${tr('Aún no hay fallos registrados. ¡Bien!', 'No mistakes recorded yet. Nice!')}</p>`}
    </section>

    <section class="tarjeta bloque">
      <h2>⚙️ ${tr('Ajustes', 'Settings')}</h2>
      <label class="ajuste">${tr('Objetivo diario:', 'Daily goal:')} <input type="number" min="1" max="100" value="${p.objetivo}" id="objetivo"> ${tr('ejercicios', 'exercises')}</label>
      <h3 style="margin-top:18px">${tr('Copia de tu progreso', 'Back up your progress')}</h3>
      <p class="sub">${tr('El progreso se guarda solo en este navegador. Se borra si limpias sus datos, si usas una ventana de incógnito o, en Safari, si pasas una semana sin entrar. Para no perderlo o para pasarlo a otro dispositivo, expórtalo aquí e impórtalo allí.',
        "Your progress is saved only in this browser. It's deleted if you clear its data, if you use a private window or, in Safari, if you don't visit for a week. To keep it safe or move it to another device, export it here and import it there.")}</p>
      <div class="acciones">
        <button class="boton" id="exportar">⬇️ ${tr('Exportar progreso', 'Export progress')}</button>
        <label class="boton">⬆️ ${tr('Importar progreso', 'Import progress')}<input type="file" accept=".json,application/json" id="importar" hidden></label>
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
    a.download = `${tr('progreso-practica', 'practice-progress')}-${progreso.diaDe()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  app.querySelector('#importar').addEventListener('change', async (ev) => {
    const archivo = ev.target.files[0];
    if (!archivo) return;
    const aviso = app.querySelector('#aviso-copia');
    try {
      const texto = await archivo.text();
      if (!confirm(tr('Se va a sustituir el progreso de este navegador por el del archivo. ¿Seguir?', 'The progress in this browser will be replaced with the one in the file. Continue?'))) return;
      progreso.importar(texto);
      window.dispatchEvent(new Event('progreso'));
      pintarEstadisticas(app);
      app.querySelector('#aviso-copia').innerHTML = `<div class="feedback ok"><div class="feedback-titulo">${tr('Progreso importado', 'Progress imported')} ✅</div></div>`;
    } catch (err) {
      aviso.innerHTML = `<div class="feedback mal"><div class="feedback-titulo">${tr('No se ha podido importar', "Couldn't import it")}</div><p>${esc(err.message)}</p></div>`;
    }
  });
}
