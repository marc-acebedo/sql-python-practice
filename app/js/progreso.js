// Progreso del alumno, guardado en el navegador (localStorage).
// Los estados de los temas no se guardan: se calculan a partir de los ejercicios y del mini-test.

import { leer, escribir } from './util.js';
import { tr } from './idioma.js';

const CLAVE = 'progreso-v1';
export const INTERVALOS = [1, 3, 7, 14]; // repaso espaciado (SPEC 4): días hasta el siguiente repaso

const vacio = () => ({
  racha: { dias: 0, ultimo: null },      // días seguidos practicando y último día
  hoy: { fecha: null, hechos: [] },      // ejercicios terminados hoy
  objetivo: 10,                          // objetivo diario (SPEC 4)
  ejercicios: {},                        // 'sql-02/e3' → { intentos, fallos, ok, vioSolucion, noLoEntiendo, fecha, nivel, repaso }
  temas: {},                             // 'sql-02' → { test: mejor nota del mini-test (0-100) }
  dias: {},                              // 'AAAA-MM-DD' → { hechos, intentos, aciertos } (para las estadísticas)
});

export function cargar() {
  try { return { ...vacio(), ...JSON.parse(leer(CLAVE)) }; }
  catch { return vacio(); }
}

const guardar = (p) => escribir(CLAVE, JSON.stringify(p));

// 'AAAA-MM-DD' en la hora local del alumno.
export const diaDe = (fecha = new Date()) => fecha.toLocaleDateString('sv');
export const diasEntre = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
export const sumarDias = (dia, n) => { const d = new Date(dia + 'T12:00:00'); d.setDate(d.getDate() + n); return diaDe(d); };

const nuevo = () => ({ intentos: 0, fallos: 0, ok: false, vioSolucion: false });

// resultado: 'bien' | 'mal' | 'solucion'. Un ejercicio cuenta como hecho hoy al acertarlo o al ver la solución.
// Repaso espaciado: fallar o ver la solución lo mete en la cola (vuelve mañana). Acertarlo cuando le toca
// lo pasa al siguiente intervalo (1 → 3 → 7 → 14 días); tras acertar el de 14 días sale de la cola.
export function registrar(id, resultado, { nivel, hoy = diaDe() } = {}) {
  const p = cargar();
  const e = (p.ejercicios[id] ??= nuevo());
  if (nivel) e.nivel = nivel;
  const d = (p.dias[hoy] ??= { hechos: 0, intentos: 0, aciertos: 0 });
  if (resultado === 'solucion') e.vioSolucion = true;
  else {
    e.intentos++;
    d.intentos++;
    if (resultado === 'bien') { e.ok = true; d.aciertos++; } else e.fallos++;
  }
  if (resultado === 'bien') {
    if (e.repaso && e.repaso.proximo <= hoy) {
      const paso = e.repaso.paso + 1;
      if (paso >= INTERVALOS.length) delete e.repaso;
      else e.repaso = { paso, proximo: sumarDias(hoy, INTERVALOS[paso]) };
    }
  } else {
    e.repaso = { paso: 0, proximo: sumarDias(hoy, INTERVALOS[0]) };
  }
  e.fecha = hoy;
  if (resultado !== 'mal') marcarHecho(p, id, hoy);
  guardar(p);
  return p;
}

function marcarHecho(p, id, hoy) {
  if (p.hoy.fecha !== hoy) p.hoy = { fecha: hoy, hechos: [] };
  if (!p.hoy.hechos.includes(id)) {
    p.hoy.hechos.push(id);
    p.dias[hoy].hechos++;
  }
  const r = p.racha;
  if (r.ultimo !== hoy) {
    r.dias = r.ultimo && diasEntre(r.ultimo, hoy) === 1 ? r.dias + 1 : 1;
    r.ultimo = hoy;
  }
}

export function marcarNoLoEntiendo(id, valor) {
  const p = cargar();
  (p.ejercicios[id] ??= nuevo()).noLoEntiendo = valor;
  guardar(p);
}

export function guardarTest(temaId, nota) {
  const p = cargar();
  const t = (p.temas[temaId] ??= {});
  t.test = Math.max(t.test ?? 0, nota);
  guardar(p);
  return p;
}

export function ponerObjetivo(n) {
  const p = cargar();
  p.objetivo = Math.max(1, Math.min(100, Math.round(Number(n)) || 10));
  guardar(p);
}

// La racha se pierde si ayer no practicaste.
export const rachaActual = (p, hoy = diaDe()) =>
  p.racha.ultimo && diasEntre(p.racha.ultimo, hoy) <= 1 ? p.racha.dias : 0;

export const hechosHoy = (p, hoy = diaDe()) => (p.hoy.fecha === hoy ? p.hoy.hechos.length : 0);

// Ejercicios que tocan repasar hoy (o que se han quedado atrasados): ['sql-02/e4', …]
export const pendientesRepaso = (p, hoy = diaDe()) =>
  Object.entries(p.ejercicios).filter(([, e]) => e.repaso && e.repaso.proximo <= hoy).map(([id]) => id);

export const marcadosNoLoEntiendo = (p) => Object.entries(p.ejercicios).filter(([, e]) => e.noLoEntiendo).map(([id]) => id);

export function estadoTema(p, temaId) {
  const test = p.temas[temaId]?.test;
  if (test >= 80) return 'dominado';
  const empezado = test !== undefined || Object.keys(p.ejercicios).some((k) => k.startsWith(temaId + '/'));
  return empezado ? 'en-curso' : 'no-empezado';
}

// % de ejercicios del tema resueltos bien. tema: el objeto completo (con sus ejercicios).
export function dominio(p, tema) {
  const bien = tema.ejercicios.filter((e) => p.ejercicios[`${tema.id}/${e.id}`]?.ok).length;
  return Math.round((100 * bien) / tema.ejercicios.length);
}

// ---------- Estadísticas (SPEC 4) ----------
// temas: la lista TEMAS (para saber el itinerario y la etapa de cada ejercicio).
export function estadisticas(p, temas, hoy = diaDe()) {
  // Últimas 8 semanas, de lunes a domingo; la última es la actual.
  const lunes = sumarDias(hoy, -((new Date(hoy + 'T12:00:00').getDay() + 6) % 7));
  const semanas = Array.from({ length: 8 }, (_, i) => {
    const desde = sumarDias(lunes, -7 * (7 - i));
    let hechos = 0, intentos = 0, aciertos = 0;
    for (let k = 0; k < 7; k++) {
      const d = p.dias[sumarDias(desde, k)];
      if (d) { hechos += d.hechos; intentos += d.intentos; aciertos += d.aciertos; }
    }
    return { desde, hechos, intentos, pct: intentos ? Math.round((100 * aciertos) / intentos) : null };
  });

  const meta = Object.fromEntries(temas.map((t) => [t.id, t]));
  const grupos = { itinerario: {}, etapa: {}, nivel: {} };
  const porTema = {};
  for (const [id, e] of Object.entries(p.ejercicios)) {
    const t = meta[id.split('/')[0]];
    if (!t || !e.intentos) continue;
    const suma = (g, k) => { const x = (g[k] ??= { intentos: 0, aciertos: 0 }); x.intentos += e.intentos; x.aciertos += e.intentos - e.fallos; };
    suma(grupos.itinerario, t.itinerario);
    suma(grupos.etapa, t.etapa);
    if (e.nivel) suma(grupos.nivel, e.nivel);
    porTema[t.id] = (porTema[t.id] ?? 0) + e.fallos;
  }
  const pct = (g) => Object.fromEntries(Object.entries(g).map(([k, x]) => [k, { ...x, pct: Math.round((100 * x.aciertos) / x.intentos) }]));
  const debiles = Object.entries(porTema).filter(([, f]) => f > 0).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([id, fallos]) => ({ id, titulo: meta[id].titulo, fallos }));
  return { semanas, itinerario: pct(grupos.itinerario), etapa: pct(grupos.etapa), nivel: pct(grupos.nivel), debiles };
}

// ---------- Exportar e importar (SPEC 5: el progreso no se sincroniza entre dispositivos) ----------
export const exportar = () => JSON.stringify({ app: 'practica-sql-python', version: 1, fecha: new Date().toISOString(), progreso: cargar() }, null, 1);

// Devuelve el progreso importado. Lanza un error con un mensaje claro si el archivo no es válido.
export function importar(texto) {
  let datos;
  try { datos = JSON.parse(texto); } catch { throw new Error(tr('El archivo no es un progreso válido (no es JSON).', "The file isn't a valid progress backup (it isn't JSON).")); }
  const p = datos?.progreso;
  if (datos?.app !== 'practica-sql-python' || !p || typeof p.ejercicios !== 'object' || typeof p.racha !== 'object') {
    throw new Error(tr('El archivo no es un progreso de esta app.', "The file isn't a progress backup from this app."));
  }
  const limpio = { ...vacio(), ...p };
  guardar(limpio);
  return limpio;
}
