// Motor SQL: PostgreSQL en el navegador (PGlite), corrección de ejercicios y errores en español.
//
// - Cada base de datos de práctica vive en su propio "schema" (una carpeta de tablas) dentro de un solo PGlite.
// - Todo lo que escribe el alumno se ejecuta en una transacción que se deshace al final:
//   un DELETE o un DROP nunca estropean los datos para el siguiente ejercicio.

const PGLITE_URL = 'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.3/dist/index.js';

export const BASES = {
  empleados: {
    nombre: 'Empleados',
    nombreEn: 'Employees',
    scripts: ['datos/empleados.sql'],
    origen: 'una tienda de muebles inventada, con ocho empleados',
    origenEn: 'a made-up furniture shop with eight employees',
  },
  peliculas: {
    nombre: 'Películas',
    nombreEn: 'Films',
    scripts: ['datos/peliculas.sql'],
    origen: 'películas, actores y sueldos inventados',
    origenEn: 'made-up films, actors and salaries',
  },
  ordenes: {
    nombre: 'Ordenes',
    nombreEn: 'Orders',
    scripts: ['datos/ordenes.sql'],
    origen: 'los pedidos de una tienda inventada con dos locales',
    origenEn: 'the orders of a made-up shop with two premises',
  },
  liga: {
    nombre: 'Liga de debate',
    nombreEn: 'Debating league',
    scripts: ['datos/liga.sql'],
    origen: 'una liga de debate inventada, con pocas filas para crear y cambiar tablas',
    origenEn: 'a made-up debating league, with just a few rows for creating and changing tables',
  },
  debate: {
    nombre: 'Campeonato universitario de debate',
    nombreEn: 'University debating championship',
    scripts: ['datos/debate.sql'],
    origen: 'un campeonato universitario de debate inventado, con cinco ediciones',
    origenEn: 'a made-up university debating championship, with five editions',
  },
  northwind: {
    nombre: 'Northwind',
    nombreEn: 'Northwind',
    scripts: ['datos/northwind_ddl_full.sql', 'datos/northwind_data.sql'],
    origen: 'Northwind, la base de datos de ejemplo clásica (versión para PostgreSQL)',
    origenEn: 'Northwind, the classic sample database (PostgreSQL version)',
  },
};

// Las fechas se dejan como texto ('1997-07-04'), igual que las enseña DBeaver, sin líos de zonas horarias.
const COMO_TEXTO = { 1082: (v) => v, 1114: (v) => v, 1184: (v) => v, 1083: (v) => v };

let motor;           // promesa del PGlite (se crea una sola vez)
const bases = {};    // promesa de cada base ya cargada
const esquemas = {}; // tablas y columnas de cada base (para el panel y para los errores)

function pglite() {
  motor ??= import(PGLITE_URL)
    .then(({ PGlite }) => PGlite.create({ parsers: COMO_TEXTO }))
    .catch((e) => { motor = null; throw new Error('No se ha podido cargar PostgreSQL. ¿Hay conexión a internet? (' + e.message + ')'); });
  return motor;
}

export const estaLista = (base) => !!esquemas[base];

export function prepararBase(base) {
  if (!BASES[base]) throw new Error(`No existe la base de datos "${base}"`);
  bases[base] ??= (async () => {
    const pg = await pglite();
    const scripts = await Promise.all(BASES[base].scripts.map(async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`No se ha podido leer ${url}`);
      // northwind_data.sql escribe "INSERT INTO public.tabla": se quita "public." para que vaya a su schema.
      return (await r.text()).replaceAll('INSERT INTO public.', 'INSERT INTO ');
    }));
    await pg.exec(`CREATE SCHEMA ${base}; SET search_path TO ${base};\n${scripts.join('\n;\n')}\n;RESET search_path;`);
    esquemas[base] = await leerEsquema(pg, base);
    return pg;
  })().catch((e) => { delete bases[base]; throw e; });
  return bases[base];
}

// Tablas, columnas, claves y número de filas de una base.
async function leerEsquema(pg, base) {
  const cols = await pg.query(`
    SELECT table_name, column_name, data_type FROM information_schema.columns
    WHERE table_schema = $1 ORDER BY table_name, ordinal_position`, [base]);
  const claves = await pg.query(`
    SELECT kcu.table_name, kcu.column_name, tc.constraint_type, ccu.table_name AS ref
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
    LEFT JOIN information_schema.constraint_column_usage ccu
      ON tc.constraint_type = 'FOREIGN KEY' AND ccu.constraint_name = tc.constraint_name AND ccu.table_schema = tc.table_schema
    WHERE tc.table_schema = $1 AND tc.constraint_type IN ('PRIMARY KEY', 'FOREIGN KEY')`, [base]);
  const tablas = {};
  for (const c of cols.rows) {
    (tablas[c.table_name] ??= { columnas: [] }).columnas.push({ nombre: c.column_name, tipo: c.data_type });
  }
  for (const k of claves.rows) {
    const col = tablas[k.table_name]?.columnas.find((c) => c.nombre === k.column_name);
    if (!col) continue;
    if (k.constraint_type === 'PRIMARY KEY') col.pk = true;
    else col.fk = k.ref;
  }
  for (const t of Object.keys(tablas)) {
    tablas[t].filas = (await pg.query(`SELECT count(*)::int AS n FROM ${base}.${t}`)).rows[0].n;
  }
  return tablas;
}

export async function esquema(base) {
  await prepararBase(base);
  return esquemas[base];
}

export async function ejemplos(base, tabla, n = 3) {
  const pg = await prepararBase(base);
  const r = await pg.query(`SELECT * FROM ${base}."${tabla}" LIMIT ${n}`, [], { rowMode: 'array' });
  return { columnas: r.fields.map((f) => f.name), filas: r.rows };
}

// Ejecuta el SQL del alumno. Devuelve { columnas, filas } (la última tabla que salga), o { error }.
const CONTROL_TRANSACCION = /(^|;)\s*(begin|commit|rollback|end|start\s+transaction|savepoint|release)\b/i;

// Si el código cambia la base (CREATE, INSERT, UPDATE…), devuelve también `cambios`: qué tablas han cambiado y cómo.
// Con `tablas` (una lista de nombres), devuelve además `estado`: cómo han quedado esas tablas. Sirve para corregir (tema 15).
export async function ejecutar(sql, base, { tablas = [] } = {}) {
  if (!sql.trim()) return { error: { titulo: 'No hay nada que ejecutar', texto: 'Escribe una consulta primero.' } };
  if (CONTROL_TRANSACCION.test(quitarTextos(sql))) {
    return { error: { titulo: 'Aquí no hace falta BEGIN ni COMMIT',
      texto: 'La app ya protege los datos por ti: cada consulta se ejecuta y luego se deshace. Quita BEGIN, COMMIT o ROLLBACK.' } };
  }
  const pg = await prepararBase(base);
  let resultados, extra = {};
  // Solo se miran las tablas que aparecen en el código: así no hay que leer la base entera.
  const palabras = new Set(quitarTextos(sql).toLowerCase().match(/[\wÀ-ÿ]+/g));
  const interesa = (tabla) => palabras.has(tabla) || tablas.includes(tabla);
  const cambiaLaBase = tablas.length > 0 || CAMBIA_LA_BASE.test(quitarTextos(sql));
  try {
    await pg.transaction(async (tx) => {
      await tx.exec(`SET LOCAL search_path TO ${base}`);
      const antes = cambiaLaBase ? await leerTablas(tx, base, interesa) : null;
      resultados = await tx.exec(sql, { rowMode: 'array' });
      if (cambiaLaBase) {
        const despues = await leerTablas(tx, base, interesa);
        extra = {
          cambios: buscarCambios(antes, despues),
          estado: Object.fromEntries(tablas.map((t) => [t, despues[t] ?? null])),
        };
      }
      await tx.rollback();
    });
  } catch (e) {
    return { error: traducirError(e, sql, esquemas[base]) };
  }
  const ultima = [...resultados].reverse().find((r) => r.fields.length);
  if (!ultima) return { columnas: [], filas: [], sinTabla: true, ...extra };
  return {
    ...extra,
    columnas: ultima.fields.map((f) => f.name),
    tipos: ultima.fields.map((f) => f.dataTypeID),
    filas: ultima.rows,
  };
}

// Quita los textos entre comillas y los comentarios, para buscar palabras clave sin falsos positivos.
const quitarTextos = (sql) => sql.replace(/'(?:[^']|'')*'/g, "''").replace(/--[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');

// ==========================================================================
// Código que cambia la base: CREATE, INSERT, UPDATE, DELETE, ALTER… (tema 15)
// ==========================================================================
const CAMBIA_LA_BASE = /\b(create|insert|update|delete|alter|drop|truncate)\b/i;

// El tipo de una columna, escrito como en un CREATE TABLE: VARCHAR(100), DECIMAL(10,2)…
function escribirTipo(c) {
  const conLargo = (t) => (c.largo ? `${t}(${c.largo})` : t);
  if (c.data_type === 'character varying') return conLargo('VARCHAR');
  if (c.data_type === 'character') return conLargo('CHAR');
  if (c.data_type === 'numeric') return c.cifras ? `DECIMAL(${c.cifras},${c.escala})` : 'DECIMAL';
  if (c.data_type === 'integer') return 'INT';
  if (c.data_type.startsWith('timestamp')) return 'TIMESTAMP';
  return c.data_type.toUpperCase();
}
// SMALLINT, INT y BIGINT se dan por iguales al corregir: los tres guardan números enteros.
const familiaTipo = (tipo) => (/^(SMALLINT|INT|BIGINT)$/.test(tipo) ? 'INT' : tipo);

// Lee, dentro de la transacción, las tablas que interesan: { nombre: { columnas, pk, fks, filas } }.
async function leerTablas(tx, base, interesa) {
  const cols = await tx.query(`
    SELECT table_name, column_name, data_type, character_maximum_length AS largo,
      numeric_precision AS cifras, numeric_scale AS escala, is_nullable
    FROM information_schema.columns WHERE table_schema = $1 ORDER BY table_name, ordinal_position`, [base]);
  const claves = await tx.query(`
    SELECT c.relname AS tabla, k.contype::text AS clase, f.relname AS destino,
      (SELECT string_agg(a.attname, ',' ORDER BY a.attname) FROM pg_attribute a WHERE a.attrelid = k.conrelid AND a.attnum = ANY(k.conkey)) AS columnas,
      (SELECT string_agg(a.attname, ',' ORDER BY a.attname) FROM pg_attribute a WHERE a.attrelid = k.confrelid AND a.attnum = ANY(k.confkey)) AS columnas_destino
    FROM pg_constraint k
    JOIN pg_class c ON c.oid = k.conrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_class f ON f.oid = k.confrelid
    WHERE n.nspname = $1 AND k.contype IN ('p', 'f')`, [base]);
  const tablas = {};
  for (const c of cols.rows) {
    const nombre = c.table_name.toLowerCase();
    if (!interesa(nombre)) continue;
    tablas[nombre] ??= { real: c.table_name, columnas: [], pk: [], fks: [], filas: [] };
    tablas[nombre].columnas.push({ nombre: c.column_name, tipo: escribirTipo(c), obligatoria: c.is_nullable === 'NO' });
  }
  for (const k of claves.rows) {
    const t = tablas[k.tabla.toLowerCase()];
    if (!t) continue;
    if (k.clase === 'p') t.pk = k.columnas.split(',');
    else t.fks.push({ columnas: k.columnas, destino: k.destino, columnasDestino: k.columnas_destino });
  }
  for (const t of Object.values(tablas)) {
    t.filas = (await tx.query(`SELECT * FROM ${base}."${t.real}"`, [], { rowMode: 'array' })).rows;
    for (const c of t.columnas) {
      c.pk = t.pk.includes(c.nombre);
      c.fk = t.fks.find((f) => f.columnas.split(',').includes(c.nombre))?.destino;
    }
  }
  return tablas;
}

// Las filas de `a` que no están en `b` (si una fila se repite, cuenta cada vez).
function filasDeMas(a, b) {
  const pendientes = new Map();
  for (const f of b) pendientes.set(claveFila(f), (pendientes.get(claveFila(f)) ?? 0) + 1);
  return a.filter((f) => {
    const n = pendientes.get(claveFila(f)) ?? 0;
    if (n) pendientes.set(claveFila(f), n - 1);
    return !n;
  });
}

// Qué ha cambiado entre dos lecturas: tablas creadas, borradas o cambiadas (con sus filas nuevas y quitadas).
function buscarCambios(antes, despues) {
  const cambios = [];
  for (const tabla of new Set([...Object.keys(antes), ...Object.keys(despues)])) {
    const a = antes[tabla], d = despues[tabla];
    if (!d) { cambios.push({ tabla, tipo: 'borrada' }); continue; }
    const nombres = d.columnas.map((c) => c.nombre);
    if (!a) { cambios.push({ tabla, tipo: 'creada', estructura: d.columnas, columnas: nombres, nuevas: d.filas, quitadas: [], total: d.filas.length }); continue; }
    const otraForma = JSON.stringify(a.columnas) !== JSON.stringify(d.columnas) || JSON.stringify(a.fks) !== JSON.stringify(d.fks);
    const nuevas = filasDeMas(d.filas, a.filas), quitadas = filasDeMas(a.filas, d.filas);
    if (otraForma || nuevas.length || quitadas.length) {
      cambios.push({ tabla, tipo: 'cambiada', estructura: otraForma ? d.columnas : null, columnas: nombres, nuevas, quitadas, total: d.filas.length });
    }
  }
  return cambios;
}

// ¿Todos los UPDATE (o los DELETE) de esa tabla van sin WHERE?
function sinWhere(sql, verbo, tabla) {
  const suyas = quitarTextos(sql).split(';').filter((s) => new RegExp(`^\\s*${verbo}\\s+${tabla}\\b`, 'i').test(s));
  return suyas.length > 0 && suyas.every((s) => !/\bwhere\b/i.test(s));
}

// Compara cómo han quedado las tablas con cómo tenían que quedar. Se para en la primera diferencia:
// primero si la tabla existe, después sus columnas, claves y tipos, y al final las filas.
export function compararTablas(usuario, esperado, nombres, sql = '') {
  const limpio = quitarTextos(sql);
  for (const tabla of nombres) {
    const u = usuario.estado[tabla], e = esperado.estado[tabla];
    const mal = (mensaje, detalle, datos = {}) => ({ ok: false, tabla, mensaje, detalle, ...datos });
    if (!u && !e) continue;
    if (!u) {
      const otra = usuario.cambios.find((c) => c.tipo === 'creada' && !nombres.includes(c.tabla));
      return mal(`No existe la tabla \`${tabla}\`.`, otra
        ? `Has creado \`${otra.tabla}\`. ¿Se llama como pide el enunciado?`
        : usuario.cambios.some((c) => c.tabla === tabla && c.tipo === 'borrada')
          ? 'La has borrado con `DROP TABLE`. Para quitar solo filas se usa `DELETE FROM`.'
          : `Se crea con \`CREATE TABLE ${tabla} (…)\`.`);
    }
    if (!e) return mal(`La tabla \`${tabla}\` todavía existe.`, `Se borra con \`DROP TABLE ${tabla}\`. \`DELETE\` y \`TRUNCATE\` solo quitan las filas.`);

    const estructura = { estructuraU: u.columnas, estructuraE: e.columnas };
    const deU = new Map(u.columnas.map((c) => [c.nombre, c]));
    const faltan = e.columnas.filter((c) => !deU.has(c.nombre)).map((c) => c.nombre);
    const sobran = u.columnas.filter((c) => !e.columnas.some((x) => x.nombre === c.nombre)).map((c) => c.nombre);
    if (faltan.length) {
      return mal(`A \`${tabla}\` le ${faltan.length === 1 ? 'falta la columna' : 'faltan las columnas'} ${lista(faltan)}.`,
        sobran.length ? `Tienes ${lista(sobran)}, que no se ${sobran.length === 1 ? 'pide' : 'piden'}: ¿es el nombre, mal escrito?` : 'Compárala con lo que pide el enunciado.', estructura);
    }
    if (sobran.length) return mal(`A \`${tabla}\` le ${sobran.length === 1 ? 'sobra la columna' : 'sobran las columnas'} ${lista(sobran)}.`, 'Deja solo las que pide el enunciado.', estructura);

    if (e.pk.join() !== u.pk.join()) {
      const comoSePone = e.pk.length > 1
        ? `Son ${e.pk.length} columnas **juntas**, en una línea al final: \`PRIMARY KEY (${e.pk.join(', ')})\`. Así no se repite la pareja, pero cada valor por separado sí puede repetirse.`
        : `Se pone detrás del tipo: \`${e.pk[0]} … PRIMARY KEY\`.`;
      return mal(u.pk.length ? `La clave primaria de \`${tabla}\` no es la que toca.` : `A \`${tabla}\` le falta la clave primaria.`,
        (u.pk.length ? `La tuya es ${lista(u.pk)}. ` : 'Es lo que identifica cada fila. ') + comoSePone, estructura);
    }
    const fkQueFalta = e.fks.find((f) => !u.fks.some((x) => x.columnas === f.columnas && x.destino === f.destino));
    if (fkQueFalta) {
      return mal(`A \`${fkQueFalta.columnas}\` le falta su clave foránea.`,
        `Sin ella se podría guardar un valor que no existe en \`${fkQueFalta.destino}\`. Se escribe \`FOREIGN KEY (${fkQueFalta.columnas}) REFERENCES ${fkQueFalta.destino}(${fkQueFalta.columnasDestino})\`.`, estructura);
    }
    for (const c of e.columnas) {
      const mia = deU.get(c.nombre);
      if (familiaTipo(mia.tipo) !== familiaTipo(c.tipo)) return mal(`La columna \`${c.nombre}\` no tiene el tipo que se pide.`, `Es \`${mia.tipo}\` y tiene que ser \`${c.tipo}\`.`, estructura);
      if (c.obligatoria && !mia.obligatoria) return mal(`La columna \`${c.nombre}\` deja guardar filas sin ese dato.`, 'Se pide obligatoria: añade `NOT NULL` detrás del tipo.', estructura);
      if (!c.obligatoria && mia.obligatoria) return mal(`La columna \`${c.nombre}\` es obligatoria y no tendría que serlo.`, 'El enunciado permite que ese dato falte: quita su `NOT NULL`.', estructura);
    }

    // Las filas, con las columnas en el mismo orden que la solución.
    const columnas = e.columnas.map((c) => c.nombre);
    const orden = columnas.map((n) => u.columnas.findIndex((c) => c.nombre === n));
    const mias = u.filas.map((f) => orden.map((i) => f[i]));
    const deMas = filasDeMas(mias, e.filas), deMenos = filasDeMas(e.filas, mias);
    if (!deMas.length && !deMenos.length) continue;
    // En una tabla grande se enseñan solo las filas que no coinciden.
    const grande = Math.max(mias.length, e.filas.length) > 20;
    const [filasU, filasE] = grande ? [deMas, deMenos] : [mias, e.filas];
    const datos = {
      soloDiferencias: grande,
      usuario: { columnas, filas: filasU }, esperado: { columnas, filas: filasE },
      marcas: marcarFilas({ filas: filasU }, { filas: filasE }, columnas.map((_, i) => i)),
    };
    const nu = mias.length, ne = e.filas.length;
    if (!usuario.cambios.some((c) => c.tabla === tabla)) {
      return mal(`La tabla \`${tabla}\` sigue igual que al principio.`, /\b(update|delete)\b/i.test(limpio)
        ? 'Tu código se ejecuta, pero no toca ninguna de sus filas. ¿Hay alguna que cumpla el `WHERE`?' : 'Falta el código que la cambia.', datos);
    }
    if (sinWhere(sql, 'delete\\s+from', tabla) && nu < ne) {
      return mal(`Has borrado filas de más: \`${tabla}\` se queda con ${nu} y deberían ser ${ne}.`, 'Un `DELETE` sin `WHERE` borra **todas** las filas.', datos);
    }
    if (nu !== ne) {
      return mal(`\`${tabla}\` se queda con ${plural(nu, 'fila', 'filas')} y ${ne === 1 ? 'debería tener 1' : `deberían ser ${ne}`}.`,
        nu > ne ? (/\bdelete\b/i.test(limpio) ? 'Quedan filas por borrar: revisa el `WHERE` del `DELETE`.' : 'Hay filas de más. En rojo, las que sobran.')
          : (/\bdelete\b/i.test(limpio) ? 'Has borrado filas que no tocaban: revisa el `WHERE` del `DELETE`.' : 'Faltan filas por insertar. En naranja, las que faltan.'), datos);
    }
    // Con la clave primaria se sabe qué fila va con cuál: así se puede decir qué columnas no coinciden.
    const claveDe = (f) => claveFila(e.pk.map((c) => f[columnas.indexOf(c)]));
    const buenas = new Map(e.pk.length ? deMenos.map((f) => [claveDe(f), f]) : []);
    const parejas = deMas.map((f) => [f, buenas.get(claveDe(f))]).filter(([, b]) => b);
    const distintas = columnas.filter((_, i) => parejas.some(([f, b]) => claveValor(f[i]) !== claveValor(b[i])));
    const vacias = distintas.length === 1 && parejas.every(([f]) => f[columnas.indexOf(distintas[0])] === null);
    const donde = distintas.length ? `No ${distintas.length === 1 ? 'coincide la columna' : 'coinciden las columnas'} ${lista(distintas)}. ` : '';
    return mal(`En \`${tabla}\` hay ${plural(deMas.length, 'fila', 'filas')} con datos que no son los que se piden.`,
      sinWhere(sql, 'update', tabla) ? 'Tu `UPDATE` no lleva `WHERE`: cambia **todas** las filas de la tabla.'
        : vacias ? `La columna ${lista(distintas)} se ha quedado vacía (\`NULL\`) en esas filas, y ahí va un valor.`
          : donde + (/\bupdate\b/i.test(limpio) ? 'Revisa el `SET` (qué valor pones) y el `WHERE` (en qué filas).' : 'Compara los valores uno a uno: mayúsculas, tildes y fechas (año-mes-día).'), datos);
  }
  return { ok: true, mensaje: '¡Correcto!' };
}

// Corrige un ejercicio de SQL. Si lleva `tablas`, mira cómo queda la base; y si además la solución acaba en un SELECT, también su resultado.
export function corregirEjercicio(usuario, esperado, ejercicio, sql) {
  if (ejercicio.tablas) {
    const c = compararTablas(usuario, esperado, ejercicio.tablas, sql);
    if (!c.ok || esperado.sinTabla) return c;
    if (usuario.sinTabla) return { ok: false, mensaje: 'Las tablas están bien, pero tu código no devuelve ninguna tabla.', detalle: `Falta el \`SELECT\` del final, con ${lista(esperado.columnas)}.` };
  }
  const c = comparar(usuario, esperado, { ordenImporta: !!ejercicio.ordenImporta, sql });
  const deFilas = c.ok || usuario.sinTabla ? null : pistaFilas(usuario, esperado, sql, ejercicio.solucion);
  if (deFilas) return { ...c, detalle: deFilas };
  return PISTAS_GENERALES.includes(c.detalle) ? { ...c, detalle: pistaSegunSolucion(sql, ejercicio.solucion) ?? c.detalle } : c;
}

// Faltan o sobran filas por algo que la solución lleva y la consulta del alumno no (caso real D):
// una fecha de fin vacía que nadie ha contemplado, o cada pareja repetida al unir una tabla consigo misma.
function pistaFilas(usuario, esperado, sql, solucion) {
  const mio = quitarTextos(sql), bueno = quitarTextos(solucion ?? '');
  const nu = usuario.filas.length, ne = esperado.filas.length;
  const vacio = bueno.match(/(?:\w+\.)?(\w+)\s+is\s+null\s+or\b/i) ?? bueno.match(/\bor\s+(?:\w+\.)?(\w+)\s+is\s+null\b/i);
  if (nu < ne && vacio && !/\bis\s+null\b|\bcoalesce\s*\(/i.test(mio)) {
    return `¿Qué pasa cuando \`${vacio[1]}\` está vacía? Comparar con \`NULL\` nunca es verdad, así que esas filas desaparecen. Pregúntalo aparte y entre paréntesis: \`(${vacio[1]} IS NULL OR …)\`.`;
  }
  const mismaColumna = (signo) => new RegExp(`\\b(\\w+)\\.(\\w+)\\s*(?:${signo})\\s*(?!\\1\\.)\\w+\\.\\2\\b`, 'i');
  if (nu === 2 * ne && mismaColumna('<').test(bueno) && !mismaColumna('<|>').test(mio) && mismaColumna('<>|!=').test(mio)) {
    return 'Sale el doble de filas: cada pareja está **dos veces**, primero A con B y después B con A. Al unir la tabla consigo misma, usa `<` en vez de `<>`.';
  }
  return null;
}

// Cuando el resultado no dice qué falla, solo queda una pista general. Entonces se mira qué lleva la solución que no lleva la consulta del alumno.
const PISTA_COLUMNA = '¿Has elegido la columna correcta? Si las filas son otras, revisa el filtro.';
const PISTA_CALCULO = 'Revisa el cálculo de esa columna: la función (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), la columna que va dentro y el filtro del `WHERE`.';
const PISTAS_GENERALES = [PISTA_COLUMNA, PISTA_CALCULO];
const PISTA_PARTITION = 'Estás comparando filas de grupos distintos: la primera de un grupo mira la última de otro. Añade `PARTITION BY` dentro del `OVER`, antes del `ORDER BY`.';
function pistaSegunSolucion(sql, solucion) {
  const mio = quitarTextos(sql), bueno = quitarTextos(solucion ?? '');
  const veces = (texto, patron) => (texto.match(patron) ?? []).length;
  if ([mio, bueno].every((t) => /\b(lag|lead)\s*\(/i.test(t)) && /\bpartition\s+by\b/i.test(bueno) && !/\bpartition\s+by\b/i.test(mio)) return PISTA_PARTITION;
  if (/\bcount\s*\(\s*(?!distinct\b)/i.test(mio) && veces(mio, /\bdistinct\b/gi) < veces(bueno, /\bcount\s*\(\s*distinct\b/gi)) {
    return '¿Cuentas filas o cosas **distintas**? `COUNT(columna)` cuenta todas las filas, aunque el valor se repita. Para contar cada valor una sola vez, usa `COUNT(DISTINCT columna)`, en **todos** los sitios donde haga falta.';
  }
  // El envío va una vez por pedido. Si el mismo SELECT que lo suma lee también las líneas, se repite en cada producto.
  const envioRepetido = (texto) => texto.split(/\bselect\b/i).some((t) => /\bsum\s*\((?:[^()]|\([^()]*\))*\bfreight\b/i.test(t) && /\border_details\b/i.test(t));
  if (envioRepetido(mio) && !envioRepetido(bueno)) {
    return '¿Sumas `freight` después de unir con `order_details`? El envío es uno por pedido, y ahí se **repite** en cada producto. Junta antes las líneas en una fila por pedido: una CTE con `GROUP BY order_id`.';
  }
  return null;
}

// ==========================================================================
// Corrección: compara el resultado del alumno con el de la solución.
// No importan los nombres de las columnas ni su orden; el orden de las filas solo si ordenImporta.
// ==========================================================================

// Convierte un valor en una "clave" comparable: 107.990 y 107.99 son lo mismo; null es null.
export function claveValor(v) {
  if (v === null || v === undefined) return '∅';
  if (typeof v === 'number' || typeof v === 'bigint') return 'n:' + Number(v);
  if (typeof v === 'boolean') return 'b:' + v;
  if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)) return 'n:' + Number(v);
  if (v instanceof Date) return 'd:' + v.toISOString();
  if (typeof v === 'object') return 'o:' + JSON.stringify(v);
  return 's:' + v;
}
const claveFila = (fila) => fila.map(claveValor).join('\u0001');
const firmaColumna = (filas, i) => filas.map((f) => claveValor(f[i])).sort().join('\u0001');

// Ayudas para los resultados de una sola fila (COUNT, SUM, AVG…).
const AGREGADO = /\b(count|sum|avg|min|max)\s*\(/i;
const esNumero = (v) => (typeof v === 'number' || typeof v === 'bigint' || (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v)));
const valorTexto = (v) => (v === null || v === undefined ? '`NULL` (vacío)' : `**${v}**`);
const decimales = (v) => (String(v).split('.')[1] ?? '').length;
// El alumno tiene el valor bueno pero sin redondear: 28.8338… frente a 28.83.
function faltaRedondear(u, x) {
  if (!esNumero(u) || !esNumero(x)) return false;
  const d = decimales(x);
  return d > 0 && decimales(u) > d && Number(Number(u).toFixed(d)) === Number(x);
}
// Lo mismo, con una columna entera (la i del alumno y la j esperada): todas las filas tienen el valor bueno con más decimales.
const decimalesColumna = (t, j) => Math.max(...t.filas.map((f) => (esNumero(f[j]) ? decimales(f[j]) : 0)));
function soloFaltaRedondear(usuario, esperado, i, j) {
  const d = decimalesColumna(esperado, j);
  if (!d || decimalesColumna(usuario, i) <= d) return false;
  const margen = 0.5 * 10 ** -d + 1e-9;
  const pares = (t, k) => t.filas.map((f) => f[k]).sort((a, b) => (a === null) - (b === null) || Number(a) - Number(b));
  const us = pares(usuario, i), es = pares(esperado, j);
  return es.every((x, k) => (x === null ? us[k] === null : esNumero(x) && esNumero(us[k]) && Math.abs(Number(us[k]) - Number(x)) <= margen));
}
// Dividir dos enteros quita los decimales: sale 13 en vez de 13.7 en todas las filas.
function divisionEntera(usuario, esperado, i, j) {
  const us = usuario.filas.map((f) => f[i]), es = esperado.filas.map((f) => f[j]);
  if (![...us, ...es].every(esNumero) || es.every((x) => Number.isInteger(Number(x))) || !us.some(Number)) return false;
  const orden = (vs) => vs.map((v) => Math.trunc(Number(v))).sort((a, b) => a - b).join();
  return us.every((u) => Number.isInteger(Number(u))) && orden(us) === orden(es);
}
function pistaValor(u, x) {
  if (faltaRedondear(u, x)) return `Es el valor bueno, pero sin redondear: usa \`ROUND(…, ${decimales(x)})\`.`;
  if (u === null || u === undefined) return 'Sale vacío (`NULL`): ninguna fila cumple el filtro, o la columna que resumes solo tiene nulos.';
  if (esNumero(u) && esNumero(x)) {
    return Number(u) > Number(x)
      ? 'Sale de más. ¿Te falta un filtro en el `WHERE`? Si cuentas valores distintos, ¿falta el `DISTINCT`?'
      : 'Sale de menos. ¿Sobra algún filtro en el `WHERE`? Recuerda que `COUNT(columna)` no cuenta los nulos.';
  }
  return 'Revisa qué función usas (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) y sobre qué columna.';
}

const plural = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;
const lista = (nombres) => nombres.map((n) => `\`${n}\``).join(', ');

/**
 * usuario y esperado: { columnas, filas }. Devuelve:
 * { ok, mensaje, detalle, marcas: { usuario: [...], esperado: [...] } }
 * marcas: para cada fila, '' (bien), 'sobra' (no debería estar) o 'falta' (no la ha devuelto el alumno).
 */
export function comparar(usuario, esperado, { ordenImporta = false, sql = '' } = {}) {
  const nu = usuario.columnas.length, ne = esperado.columnas.length;
  const fu = usuario.filas.length, fe = esperado.filas.length;

  if (usuario.sinTabla) {
    return { ok: false, mensaje: 'Tu código no devuelve ninguna tabla.', detalle: '¿Falta el `SELECT`?' };
  }

  if (nu !== ne) {
    const usaAsterisco = /select\s+(distinct\s+)?\*/i.test(quitarTextos(sql));
    return {
      ok: false,
      mensaje: `Tu consulta devuelve ${plural(nu, 'columna', 'columnas')} y ${ne === 1 ? 'se pide' : 'se piden'} ${ne}: ${lista(esperado.columnas)}.`,
      detalle: nu > ne
        ? (usaAsterisco ? 'Con `SELECT *` salen todas las columnas: escribe solo las que pide el enunciado, separadas por comas.'
          : 'Te sobran columnas en el `SELECT`.')
        : 'Te faltan columnas en el `SELECT`. Recuerda separarlas con comas.',
      marcas: marcarFilas(usuario, esperado, emparejarPorPosicion(usuario, esperado)),
    };
  }

  // Emparejar columnas por su contenido (así da igual el alias o el orden en el SELECT).
  const pareja = fu === fe ? emparejarPorContenido(usuario, esperado) : null;

  if (fu !== fe) {
    const marcas = marcarFilas(usuario, esperado, emparejarPorPosicion(usuario, esperado));
    if (fu === 0) {
      return { ok: false, marcas, mensaje: `Tu consulta no devuelve ninguna fila y deberían salir ${fe}.`,
        detalle: 'Suele pasar cuando el valor del filtro no está escrito igual que en la tabla: mayúsculas, tildes o espacios. Mira los datos reales en el panel de tablas.' };
    }
    let detalle = fu > fe
      ? 'Revisa el filtro (`WHERE`): está dejando pasar filas que no tocan. En rojo, las filas que sobran.'
      : 'El filtro es demasiado estricto: deja fuera filas que sí tocan. En naranja, las filas que faltan.';
    // Se pide un solo resultado (un total, una media…) y salen muchas filas.
    if (fe === 1 && fu > 1) {
      const limpio = quitarTextos(sql);
      if (!AGREGADO.test(limpio)) detalle = 'Se pide un solo resultado (un total, una media…). ¿Te falta una función de agregado como `COUNT(*)`, `SUM(…)` o `AVG(…)`? Resume todas las filas en una.';
      else if (/group\s+by/i.test(limpio)) detalle = 'Se pide un solo resultado para todas las filas juntas: ¿sobra el `GROUP BY`?';
    } else if (usaCase(sql) && /group\s+by/i.test(quitarTextos(sql)) && fe <= 10) {
      // Segmentar con CASE + GROUP BY: sale un grupo por cada etiqueta distinta.
      detalle = `Con \`GROUP BY\` sale una fila por cada etiqueta distinta del \`CASE\`, y se esperan ${fe}. Revisa que las etiquetas estén escritas igual que en el enunciado y las condiciones de los \`WHEN\`. ¿Agrupas por el alias del \`CASE\` y no por la columna original?`;
    }
    if (fu < fe && /\brow_number\s*\(/i.test(quitarTextos(sql))) { // ranking (tema 13)
      detalle = '`ROW_NUMBER` da un número **distinto** a cada fila, aunque empaten: si después te quedas con los primeros, alguna fila empatada se queda fuera. Si los empates tienen que entrar, usa `RANK` o `DENSE_RANK`. Si no es eso, revisa el filtro.';
    }
    detalle = pistaUnion(usuario, esperado, sql) ?? detalle;
    return {
      ok: false, marcas, detalle,
      mensaje: `Tu consulta devuelve ${plural(fu, 'fila', 'filas')} y ${fe === 1 ? 'debería salir 1' : `deberían ser ${fe}`}: ${fu > fe ? (fu - fe === 1 ? 'sobra 1' : `sobran ${fu - fe}`) : (fe - fu === 1 ? 'falta 1' : `faltan ${fe - fu}`)}.`,
    };
  }

  const sinPareja = pareja.map((p, j) => (p === null ? j : -1)).filter((j) => j >= 0);
  if (sinPareja.length) {
    const nombres = sinPareja.map((j) => esperado.columnas[j]);
    const marcas = marcarFilas(usuario, esperado, completarPareja(pareja, usuario, esperado));
    // Una sola fila (resultado de COUNT, SUM, AVG…): se dice qué valor sale y cuál se espera.
    if (fe === 1) {
      const sinRedondear = sinPareja.map((j) => [j, usuario.filas[0].find((v) => faltaRedondear(v, esperado.filas[0][j]))])
        .find(([, v]) => v !== undefined);
      if (ne === 1) {
        const u = usuario.filas[0][0], x = esperado.filas[0][0];
        return { ok: false, marcas, mensaje: `Tu consulta da ${valorTexto(u)} y debería dar ${valorTexto(x)}.`, detalle: pistaValor(u, x) };
      }
      return {
        ok: false, marcas,
        mensaje: `La fila es correcta en parte: ${sinPareja.length === 1 ? `la columna ${lista(nombres)} no tiene el valor esperado` : `las columnas ${lista(nombres)} no tienen el valor esperado`}.`,
        detalle: sinRedondear
          ? `\`${esperado.columnas[sinRedondear[0]]}\` tiene el valor bueno, pero sin redondear: usa \`ROUND(…, ${decimales(esperado.filas[0][sinRedondear[0]])})\`.`
          : PISTA_CALCULO,
      };
    }
    const completa = completarPareja(pareja, usuario, esperado);
    // Toda la columna tiene el valor bueno, pero con más decimales de los que se piden.
    const sinRedondear = sinPareja.find((j) => completa[j] !== null && completa[j] !== undefined && soloFaltaRedondear(usuario, esperado, completa[j], j));
    // ¿Alguna otra columna de números sale bien? (lo usa la pista del CASE)
    const otraCuentaBien = pareja.some((p, k) => p !== null && esperado.filas.every((f) => esNumero(f[k])));
    const entera = quitarTextos(sql).includes('/') ? sinPareja.find((j) => completa[j] !== null && completa[j] !== undefined && divisionEntera(usuario, esperado, completa[j], j)) : undefined;
    const etiquetas = sinRedondear !== undefined
      ? `\`${esperado.columnas[sinRedondear]}\` tiene los valores buenos, pero sin redondear: usa \`ROUND(…, ${decimalesColumna(esperado, sinRedondear)})\`.`
      : entera !== undefined
        ? `En \`${esperado.columnas[entera]}\` faltan los decimales: entre dos números enteros, PostgreSQL los quita al dividir. Multiplica antes por \`1.0\` (o por \`100.0\`, si es un porcentaje).`
      : sinPareja.map((j) => (usaCase(sql) ? pistaEtiquetas(usuario, esperado, completa[j], j, sql, otraCuentaBien) : null)
      ?? pistaRanking(usuario, esperado, completa[j], j, sql)
      ?? pistaVentana(usuario, esperado, completa[j], j, sql)).find(Boolean);
    return {
      ok: false, marcas,
      mensaje: sinPareja.length === 1
        ? `El número de filas es correcto, pero la columna ${lista(nombres)} no tiene los datos esperados.`
        : `El número de filas es correcto, pero las columnas ${lista(nombres)} no tienen los datos esperados.`,
      detalle: etiquetas ?? PISTA_COLUMNA,
    };
  }

  const reordenadas = usuario.filas.map((f) => pareja.map((i) => f[i]));
  const marcas = marcarFilas(usuario, esperado, pareja);
  if (marcas.usuario.some(Boolean)) {
    return { ok: false, marcas, mensaje: 'Las columnas y el número de filas son correctos, pero algunas filas no coinciden.',
      detalle: usaCase(sql) ? PISTA_ORDEN_WHEN
        : usaRanking(sql) ? 'Los puestos existen, pero algunos están en la fila que no toca. Revisa el `ORDER BY` de **dentro** del `OVER`: la columna, y si el puesto 1 es para el valor más alto (`DESC`) o para el más bajo (`ASC`).'
          : 'Revisa el filtro: se cuelan unas filas y faltan otras.' };
  }
  if (ordenImporta && reordenadas.some((f, k) => claveFila(f) !== claveFila(esperado.filas[k]))) {
    return { ok: false, marcas, mensaje: 'Los datos son correctos, pero el orden de las filas no.',
      detalle: 'Revisa el `ORDER BY`: la columna por la que ordenas y si es `ASC` (de menor a mayor) o `DESC`.' };
  }
  // Los datos están todos, pero con los nombres cruzados: por ejemplo, LAG y LEAD cambiados (tema 14).
  const cruzadas = esperado.columnas.filter((nombre, j) => {
    const i = usuario.columnas.findIndex((c) => c.toLowerCase() === nombre.toLowerCase());
    return i >= 0 && i !== pareja[j] && firmaColumna(usuario.filas, i) !== firmaColumna(esperado.filas, j);
  });
  if (cruzadas.length > 1) {
    return { ok: false, marcas, mensaje: `Las columnas ${lista(cruzadas)} están cambiadas entre sí.`,
      detalle: 'Los datos son los que se piden, pero cada nombre está en la columna que no le toca.'
        + (/\b(lag|lead)\s*\(/i.test(quitarTextos(sql)) ? ' Recuerda: `LAG` mira la fila **anterior** y `LEAD`, la **siguiente**.' : ' Revisa los alias (`AS`).') };
  }
  return { ok: true, mensaje: '¡Correcto!', marcas };
}

// ---------- UNION en vez de UNION ALL, o al revés (tema 10) ----------
// Se mira si la única diferencia son las filas repetidas: las distintas de un lado son tantas como todas las del otro.
function pistaUnion(usuario, esperado, sql) {
  const limpio = quitarTextos(sql);
  const distintas = (filas) => new Set(filas.map(claveFila)).size;
  const fu = usuario.filas.length, fe = esperado.filas.length;
  if (fu > fe && /\bunion\s+all\b/i.test(limpio) && distintas(usuario.filas) === fe) {
    return 'Hay filas **repetidas**: `UNION ALL` las deja todas. Para que cada una salga una sola vez, usa `UNION` (sin `ALL`).';
  }
  if (fu < fe && /\bunion\b(?!\s+all\b)/i.test(limpio) && distintas(esperado.filas) === fu) {
    return '`UNION` ha quitado las filas **repetidas**, y aquí hacen falta todas: usa `UNION ALL`.';
  }
  return null;
}

// ---------- Pistas para las columnas de puestos (ROW_NUMBER, RANK y DENSE_RANK, tema 13) ----------
const usaRanking = (sql) => /\b(row_number|rank|dense_rank)\s*\(/i.test(quitarTextos(sql));

// Compara la columna de puestos esperada (j) con la del alumno (i). Si no son puestos (1, 2, 3…), devuelve null.
function pistaRanking(usuario, esperado, i, j, sql) {
  if (!usaRanking(sql) || i === null || i === undefined) return null;
  const puestosE = esperado.filas.map((f) => Number(f[j])), puestosU = usuario.filas.map((f) => Number(f[i]));
  const sonPuestos = (ps) => ps.includes(1) && ps.every((p) => Number.isInteger(p) && p >= 1);
  if (!sonPuestos(puestosE) || !sonPuestos(puestosU)) return null;
  // Cada grupo del PARTITION BY tiene su puesto 1: contar los "1" dice cuántas veces empieza el ranking.
  const primeros = (ps) => ps.filter((p) => p === 1).length;
  const conParticion = /\bpartition\s+by\b/i.test(quitarTextos(sql));
  if (!conParticion && primeros(puestosE) > primeros(puestosU)) {
    return `Tu ranking es uno solo para toda la tabla y llega hasta el puesto ${Math.max(...puestosU)}. Aquí tiene que **volver a empezar en 1** en cada grupo: añade \`PARTITION BY\` dentro del \`OVER\`, antes del \`ORDER BY\`.`;
  }
  if (conParticion && primeros(puestosU) > primeros(puestosE)) {
    return 'Tu ranking vuelve a empezar en 1 más veces de las que toca. Revisa la columna del `PARTITION BY`, o quítalo si se pide un único ranking.';
  }
  return 'Los puestos no coinciden. Si hay empates, revisa la función: `ROW_NUMBER` nunca repite puesto, `RANK` lo repite y después **salta**, y `DENSE_RANK` lo repite y **no salta**. Revisa también el `ORDER BY` de dentro del `OVER`.';
}

// ---------- Pistas para totales, acumulados, LAG y LEAD (tema 14) ----------
// Compara la columna esperada (j) con la del alumno (i) para saber qué sobra o qué falta dentro del OVER.
function pistaVentana(usuario, esperado, i, j, sql) {
  const limpio = quitarTextos(sql);
  if (!/\bover\s*\(/i.test(limpio) || usaRanking(sql) || i === null || i === undefined) return null;
  const valoresE = esperado.filas.map((f) => f[j]), valoresU = usuario.filas.map((f) => f[i]);
  const conParticion = /\bpartition\s+by\b/i.test(limpio);
  const conOrden = /\bover\s*\((?:[^()]|\([^()]*\))*\border\s+by\b/i.test(limpio);

  if (/\b(lag|lead)\s*\(/i.test(limpio)) {
    // LAG y LEAD dejan un NULL por grupo: contarlos dice cuántas veces empieza la ventana.
    const vacios = (vs) => vs.filter((v) => v === null).length;
    if (!conParticion && vacios(valoresU) < vacios(valoresE)) {
      return PISTA_PARTITION;
    }
    if (conParticion && vacios(valoresU) > vacios(valoresE)) {
      return 'Salen más huecos (`NULL`) de los que tocan: tu ventana vuelve a empezar demasiadas veces. Revisa la columna del `PARTITION BY`, o quítalo si hay que mirar la fila anterior de toda la tabla.';
    }
    return 'Si es la columna de la ventana: `LAG` trae la fila **anterior** y `LEAD`, la **siguiente**, según el `ORDER BY` de dentro del `OVER`. Revisa la función, ese orden y el `PARTITION BY`.';
  }
  if (/\blast_value\s*\(/i.test(limpio) && conOrden) {
    return '`LAST_VALUE` con `ORDER BY` solo mira **hasta la fila actual**, así que devuelve su propio valor. Usa `FIRST_VALUE` con el orden al revés (`DESC`).';
  }
  const distintos = (vs) => new Set(vs.map(claveValor)).size;
  if (conOrden && distintos(valoresU) > distintos(valoresE)) {
    return 'Con un `ORDER BY` dentro del `OVER`, la función **acumula** fila a fila. Aquí se pide el resultado del grupo entero: quita ese `ORDER BY`.';
  }
  if (!conOrden && distintos(valoresU) < distintos(valoresE)) {
    return 'Tu ventana da el total del grupo, repetido en cada fila. Si se pide un **acumulado**, añade `ORDER BY` dentro del `OVER`.';
  }
  // Dos filas que empatan en el ORDER BY de la ventana se suman a la vez: el mismo acumulado sale repetido.
  if (conOrden && distintos(valoresU) < distintos(valoresE)) {
    return 'Hay filas con el **mismo** acumulado: empatan en el `ORDER BY` de dentro del `OVER`, y la ventana las suma a la vez. Añade ahí la columna que las distingue (por ejemplo, el año) o, si cada grupo lleva su propia cuenta, un `PARTITION BY`.';
  }
  return 'Si es la columna de la ventana, revisa lo que hay dentro del `OVER`: con `ORDER BY`, la función **acumula** hasta esa fila; sin él, da el total. `PARTITION BY` dice en qué grupos vuelve a empezar.';
}

// ¿La columna que se llama así sale de una ventana? Busca `OVER( … )` y mira el primer alias que viene detrás.
const esDeVentana = (sql, columna) => [...quitarTextos(sql).matchAll(/\bover\s*\((?:[^()]|\([^()]*\))*\)(?:(?!\bas\b)[\s\S])*?\bas\s+(\w+)/gi)]
  .some(([, alias]) => alias.toLowerCase() === String(columna).toLowerCase());

// ---------- Pistas para las columnas de etiquetas (CASE WHEN, tema 8) ----------
const usaCase = (sql) => /\bcase\b/i.test(quitarTextos(sql));
const PISTA_ORDEN_WHEN = 'Las etiquetas son las buenas, pero algunas filas llevan la que no toca. Revisa las condiciones de los `WHEN` y su **orden**: el `CASE` se queda con el **primer** `WHEN` que se cumple.';
const sinTildes = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const verValor = (v) => `\`${v === null || v === undefined ? 'NULL' : typeof v === 'string' ? `'${v}'` : String(v)}\``;

// Compara los valores distintos de la columna j esperada con los de la columna i del alumno.
function pistaEtiquetas(usuario, esperado, i, j, sql = '', otraCuentaBien = false) {
  if (i === null || i === undefined) return null;
  const valoresE = [...new Map(esperado.filas.map((f) => [claveValor(f[j]), f[j]])).values()];
  const valoresU = [...new Map(usuario.filas.map((f) => [claveValor(f[i]), f[i]])).values()];
  // Columna de números (un COUNT o un SUM por segmento): no son etiquetas.
  if (valoresE.every((v) => v === null || esNumero(v))) {
    if (!/group\s+by/i.test(quitarTextos(sql))) return null;
    if (/\bcount\s*\(\s*case\b(?:(?!\bend\b)[\s\S])*\belse\s+0\b/i.test(quitarTextos(sql))) {
      return '`COUNT` cuenta **todas** las filas que no están vacías, y el `0` del `ELSE` no está vacío: así cuentas todas. Usa `SUM(CASE WHEN … THEN 1 ELSE 0 END)`, o quita el `ELSE` del `COUNT`.';
    }
    if (esDeVentana(sql, usuario.columnas[i])) return null; // la explica pistaVentana
    // ¿El CASE pone etiquetas (THEN 'Alto') o solo cuenta (THEN 1 ELSE 0)? Si cuenta, o si otra cuenta de esos
    // mismos grupos ya sale bien, el fallo no está en los WHEN: está en qué filas entran o en la división.
    if (!/\bthen\s+'/i.test(sql) || otraCuentaBien) {
      return 'Esta cuenta no sale. Revisa dos cosas: qué filas deja pasar el `WHERE` (`COUNT(*)` las cuenta **todas**) y, si es un porcentaje, qué va arriba y **entre qué total** divides.';
    }
    return 'Los números no coinciden: alguna fila cae en un segmento que no le toca. Revisa las condiciones de los `WHEN` (`BETWEEN` incluye los dos extremos) y su **orden**: el `CASE` se queda con el **primer** `WHEN` que se cumple.';
  }
  if (valoresE.length > 8 || valoresU.length > 8) return null; // no es una columna de etiquetas
  if (valoresE.every((v) => typeof v === 'boolean' || v === null) && valoresU.some((v) => typeof v === 'string' && /^(true|false)$/i.test(v))) {
    return "Has escrito `'True'` / `'False'` entre comillas: así son textos. Para un verdadero/falso, escríbelos **sin comillas**: `THEN True ELSE False`.";
  }
  if (valoresU.includes(null) && !valoresE.includes(null)) {
    return 'Algunas filas salen vacías (`NULL`): no cumplen ningún `WHEN` y no hay `ELSE`. Añade el `ELSE` o revisa las condiciones.';
  }
  const conjunto = (vs) => vs.map(claveValor).sort().join('\u0001');
  if (conjunto(valoresU) !== conjunto(valoresE)) {
    const casi = conjunto(valoresU.map(sinTildes)) === conjunto(valoresE.map(sinTildes));
    const clavesU = new Set(valoresU.map(claveValor)), clavesE = new Set(valoresE.map(claveValor));
    const faltan = valoresE.filter((v) => !clavesU.has(claveValor(v)));
    const sobran = valoresU.filter((v) => !clavesE.has(claveValor(v)));
    if (!casi && faltan.length && !sobran.length) {
      const sinWhen = faltan.filter((v) => typeof v === 'string' && !sql.includes(`'${v}'`));
      if (sinWhen.length) {
        return `Falta ${sinWhen.length === 1 ? 'la etiqueta' : 'las etiquetas'} ${sinWhen.map(verValor).join(', ')}: añade su \`WHEN … THEN ${verValor(sinWhen[0]).slice(1, -1)}\` al \`CASE\`.`;
      }
      return `Ninguna fila lleva ${faltan.length === 1 ? 'la etiqueta' : 'las etiquetas'} ${faltan.map(verValor).join(', ')}: su \`WHEN\` nunca llega a cumplirse. ¿Hay un \`WHEN\` anterior que ya se queda con esas filas? El \`CASE\` se queda con el **primero** que se cumple: ve del más exigente al menos.`;
    }
    return `Las etiquetas no son las que se piden: tu columna tiene ${valoresU.map(verValor).join(', ')} y se esperan ${valoresE.map(verValor).join(', ')}. `
      + (casi ? 'Cambian mayúsculas, tildes o espacios: tienen que estar escritas **exactamente** igual.' : 'Escríbelas exactamente como en el enunciado.');
  }
  return PISTA_ORDEN_WHEN;
}

function emparejarPorContenido(usuario, esperado) {
  const firmasU = usuario.columnas.map((_, i) => firmaColumna(usuario.filas, i));
  const usadas = new Set();
  return esperado.columnas.map((nombre, j) => {
    const firma = firmaColumna(esperado.filas, j);
    const candidatas = firmasU.map((f, i) => (f === firma && !usadas.has(i) ? i : -1)).filter((i) => i >= 0);
    // Si hay varias columnas iguales, primero la del mismo nombre, después la de la misma posición.
    const i = candidatas.find((c) => usuario.columnas[c] === nombre) ?? candidatas.find((c) => c === j) ?? candidatas[0];
    if (i === undefined) return null;
    usadas.add(i);
    return i;
  });
}

// Para enseñar las diferencias: columnas con el mismo nombre juntas; si no, por posición.
function emparejarPorPosicion(usuario, esperado) {
  return esperado.columnas.map((nombre, j) => {
    const i = usuario.columnas.indexOf(nombre);
    return i >= 0 ? i : j < usuario.columnas.length ? j : null;
  });
}
function completarPareja(pareja, usuario, esperado) {
  const usadas = new Set(pareja.filter((i) => i !== null));
  const libres = usuario.columnas.map((_, i) => i).filter((i) => !usadas.has(i));
  return pareja.map((i) => (i !== null ? i : libres.shift() ?? null));
}

// Marca qué filas del alumno sobran y qué filas esperadas faltan (comparando como conjuntos con repetición).
function marcarFilas(usuario, esperado, pareja) {
  const pendientes = new Map();
  for (const f of esperado.filas) {
    const k = claveFila(f.slice(0, pareja.length));
    pendientes.set(k, (pendientes.get(k) ?? 0) + 1);
  }
  const mUsuario = usuario.filas.map((f) => {
    const k = claveFila(pareja.map((i) => (i === null ? undefined : f[i])));
    const n = pendientes.get(k) ?? 0;
    if (n > 0) { pendientes.set(k, n - 1); return ''; }
    return 'sobra';
  });
  const mEsperado = esperado.filas.map((f) => {
    const k = claveFila(f);
    const n = pendientes.get(k) ?? 0;
    if (n > 0) { pendientes.set(k, n - 1); return 'falta'; }
    return '';
  });
  return { usuario: mUsuario, esperado: mEsperado };
}

// ==========================================================================
// Errores de PostgreSQL traducidos al español, con una pista de qué suele significar.
// ==========================================================================

const PALABRAS_CLAVE = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'ORDER', 'BY', 'GROUP', 'HAVING',
  'LIMIT', 'DISTINCT', 'AS', 'JOIN', 'ON', 'LEFT', 'RIGHT', 'INNER', 'BETWEEN', 'LIKE', 'IS', 'NULL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'CREATE', 'TABLE', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'DELETE', 'ALTER', 'DROP', 'TRUNCATE', 'PRIMARY', 'FOREIGN', 'REFERENCES', 'RENAME', 'COLUMN'];

export function distancia(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}
function parecido(palabra, opciones) {
  let mejor = null, dMejor = Infinity;
  for (const o of opciones) {
    const d = distancia(palabra, o);
    if (d < dMejor) { dMejor = d; mejor = o; }
  }
  return dMejor <= Math.max(1, Math.min(2, Math.floor(palabra.length / 3))) ? mejor : null;
}

// Tablas que aparecen en la consulta (después de FROM, JOIN, UPDATE, INTO o TABLE).
function tablasDeLaConsulta(sql, tablas) {
  const nombres = [...quitarTextos(sql).matchAll(/\b(?:from|join|update|into|table)\s+([a-z_][\w]*)/gi)].map((m) => m[1].toLowerCase());
  return nombres.filter((n) => tablas[n]);
}

function tipoEnEspanol(tipo) {
  if (/char|text/.test(tipo)) return 'un texto';
  if (/int|numeric|real|double|decimal/.test(tipo)) return 'un número';
  if (/date|time/.test(tipo)) return 'una fecha';
  if (tipo === 'boolean') return 'un verdadero/falso';
  if (tipo === 'unknown') return 'un valor entre comillas';
  return `un dato de tipo \`${tipo}\``;
}

// Errores de escritura dentro de un CASE (tema 8). Devuelve [título, texto] o null.
function errorDelCase(sql, pos, cerca) {
  const limpio = quitarTextos(sql);
  const antes = quitarTextos(pos ? sql.slice(0, pos - 1) : sql);
  const cuenta = (texto, palabra) => (texto.match(new RegExp(`\\b${palabra}\\b`, 'gi')) || []).length;
  if (/\belse\s+if\b/i.test(limpio)) {
    return ['En SQL no existe `ELSE IF`', 'Cada condición nueva es otro `WHEN … THEN …` dentro del mismo `CASE`, y el `ELSE` va solo al final: `CASE WHEN a THEN … WHEN b THEN … ELSE … END`.'];
  }
  if (!/\bcase\b/i.test(limpio)) {
    if (/\bif\b/i.test(antes)) return ['En SQL no hay `IF`: se usa `CASE WHEN`', 'Se escribe `CASE WHEN condición THEN valor ELSE otro_valor END AS nombre`.'];
    return null;
  }
  // El trozo desde el último CASE hasta donde PostgreSQL se ha perdido.
  const ultimoCase = [...antes.matchAll(/\bcase\b/gi)].pop();
  const tramo = ultimoCase ? antes.slice(ultimoCase.index) : '';
  if (ultimoCase && !/\bend\b/i.test(tramo)) {
    if (cerca === ',' && /\bwhen\b/i.test(tramo)) {
      return ['Entre los `WHEN` no van comas', 'Los `WHEN` de un `CASE` se escriben uno detrás de otro, sin comas: `CASE WHEN a THEN … WHEN b THEN … END`. La coma va después del `END AS nombre`, si sigue otra columna.'];
    }
    if (!/\bwhen\b/i.test(tramo) && /^then$/i.test(cerca)) {
      return ['Falta `WHEN` después de `CASE`', 'Cada condición empieza con `WHEN`: `CASE WHEN units_in_stock = 0 THEN …`.'];
    }
    if (cuenta(tramo, 'when') > cuenta(tramo, 'then')) {
      return ['A un `WHEN` le falta su `THEN`', 'Cada condición va seguida de `THEN` y del valor que toca: `WHEN unit_price >= 50 THEN \'Caro\'`.'];
    }
  }
  if (cuenta(limpio, 'case') > cuenta(limpio, 'end')) {
    return ['Falta el `END` del `CASE`', 'Todo `CASE` se cierra con `END`, justo antes del alias: `CASE WHEN … THEN … ELSE … END AS nombre`.'];
  }
  return null;
}

// ---------- CTE (WITH, tema 12) ----------
// Separa una consulta con WITH en dos partes: la cabecera (las CTE) y la consulta final.
// Los textos y los comentarios se cambian por espacios, para que las posiciones sigan siendo las mismas.
function partirWith(sql) {
  const texto = sql.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (t) => t.replace(/[^\n]/g, ' '));
  if (!/^\s*with\b/i.test(texto)) return null;
  let nivel = 0, final = texto.length; // la consulta final empieza en el primer SELECT que no está entre paréntesis
  for (const m of texto.matchAll(/[()]|\bselect\b/gi)) {
    if (m[0] === '(') nivel++;
    else if (m[0] === ')') nivel--;
    else if (nivel === 0) { final = m.index; break; }
  }
  const cabecera = texto.slice(0, final);
  return {
    texto, final,
    nombres: [...cabecera.matchAll(/([a-z_][\wÀ-ÿ]*)\s*(?:\([^()]*\)\s*)?\bas\s*\(/gi)].map((m) => m[1]),
    // Los nombres puestos con AS dentro de las CTE (sin los tipos de un CAST, que también llevan AS).
    alias: [...new Set([...cabecera.matchAll(/\bas\s+"?([a-zÀ-ÿ_][\wÀ-ÿ]*)/gi)].map((m) => m[1]))]
      .filter((a) => !/^(numeric|decimal|integer|int|bigint|real|float|text|varchar|char|date|timestamp|boolean|select)$/i.test(a)),
  };
}

// Errores de escritura en la cabecera del WITH. Devuelve [título, texto] o null.
function errorDelWith(w, pos, cerca) {
  if (pos && pos - 1 > w.final) return null; // el error está en la consulta final
  const antes = (pos ? w.texto.slice(0, pos - 1) : w.texto).trimEnd();
  const resto = pos ? w.texto.slice(pos - 1) : '';
  const abiertos = (antes.match(/\(/g) ?? []).length - (antes.match(/\)/g) ?? []).length;
  const esSelect = /^select$/i.test(cerca);
  if (abiertos === 1 && esSelect && /(\bwith|,)\s*[a-z_][\wÀ-ÿ]*\s*\($/i.test(antes)) {
    return ['Falta el `AS` de la CTE', 'Entre el nombre y el paréntesis va `AS`: `WITH pedidos_cliente AS (SELECT …)`.'];
  }
  if (abiertos !== 0) return null;
  if (/^with$/i.test(cerca) && /[,)]$/.test(antes)) {
    return ['`WITH` se escribe una sola vez', 'Va solo delante de la **primera** CTE. Las demás se separan con una coma: `WITH a AS (…), b AS (…) SELECT …`.'];
  }
  if (esSelect && antes.endsWith(',')) {
    return ['Sobra la coma antes de la consulta final', 'Las comas separan una CTE de otra. Detrás de la **última** no va coma: `WITH a AS (…), b AS (…) SELECT …`.'];
  }
  if (esSelect && /\bas$/i.test(antes)) {
    return ['La consulta de la CTE va entre paréntesis', 'Los paréntesis marcan dónde empieza y dónde acaba: `WITH pedidos_cliente AS (SELECT …) SELECT …`.'];
  }
  if (antes.endsWith(')') && /^[a-z_][\wÀ-ÿ]*\s*(?:\([^()]*\)\s*)?as\s*\(/i.test(resto)) {
    return [`Falta una coma antes de la CTE \`${cerca}\``, 'Entre una CTE y la siguiente va una coma, justo después del paréntesis: `WITH a AS (…), b AS (…) SELECT …`.'];
  }
  if ((cerca === '' || cerca === ';') && antes.endsWith(')') && w.final === w.texto.length) {
    return ['Falta la consulta final', `Una CTE solo **prepara** una tabla; no enseña nada. Después del último paréntesis escribe el \`SELECT\` que la usa: \`SELECT * FROM ${w.nombres.at(-1) ?? 'nombre'}\`.`];
  }
  return null;
}

// Una columna que la consulta final no encuentra. Devuelve [título, texto] o null.
function columnaDelWith(w, pos, columna, existeEnTabla) {
  if (pos - 1 < w.final) return null; // el error está dentro de una CTE
  const igual = (a) => a.toLowerCase() === columna.toLowerCase();
  // Si el alias es de la propia consulta final, no es un problema de la CTE.
  if (new RegExp(`\\bas\\s+"?${columna.replace(/[^\wÀ-ÿ]/g, '')}"?(\\s|,|$)`, 'i').test(w.texto.slice(w.final))) return null;
  if (w.alias.some(igual)) {
    return [`La consulta final no ve \`${columna}\``,
      `\`${columna}\` se crea dentro de una CTE, pero tiene que llegar hasta aquí. ¿Has puesto esa CTE en el \`FROM\` o en un \`JOIN\`? Si \`${columna}\` viene de una CTE anterior, ¿está también en el \`SELECT\` de la última?`];
  }
  if (existeEnTabla) {
    return [`\`${columna}\` no sale de la CTE`,
      `La consulta final solo ve las columnas que están en el \`SELECT\` **de la CTE**. Añade \`${columna}\` a ese \`SELECT\` (y a su \`GROUP BY\`, si lo tiene).`];
  }
  const sugerida = parecido(columna, w.alias);
  return sugerida ? [`La columna \`${columna}\` no existe`, `¿Querías decir \`${sugerida}\`? Es como la has llamado en la CTE.`] : null;
}

// ---------- Funciones de ventana (temas 13 y 14) ----------
const VENTANA_EN_FILTRO = (clausula, sql) => (usaRanking(sql)
  ? [`Un ranking no se puede filtrar en el \`${clausula}\``,
    `El \`${clausula}\` se calcula **antes** que las funciones de ventana: en ese momento todavía no hay puestos. Haz dos pasos: calcula el ranking en una CTE y filtra fuera, \`WITH ranking AS (SELECT …, RANK() OVER(…) AS puesto FROM …) SELECT * FROM ranking WHERE puesto <= 3\`.`]
  : [`Una función de ventana no se puede filtrar en el \`${clausula}\``,
    `El \`${clausula}\` se calcula **antes** que las ventanas: en ese momento la columna todavía no tiene valor. Haz dos pasos: calcúlala en una CTE y filtra fuera, \`WITH calculo AS (SELECT …, LAG(importe) OVER(…) AS anterior FROM …) SELECT * FROM calculo WHERE anterior > 100\`.`]);

// Un alias mal usado con funciones de ventana. Devuelve [título, texto] o null.
function aliasConVentana(sql, pos, alias, clausula) {
  const limpio = quitarTextos(sql);
  const nombre = alias.replace(/[^\wÀ-ÿ]/g, '');
  // ¿El alias es el de una ventana (OVER(…) AS puesto) y se usa en el WHERE o en el HAVING?
  const esDeVentana = new RegExp(`\\bover\\s*\\((?:[^()]|\\([^()]*\\))*\\)\\s*(?:as\\s+)?"?${nombre}"?(\\s|,|$)`, 'i').test(limpio);
  if (esDeVentana && /^(WHERE|HAVING)$/.test(clausula ?? '')) return VENTANA_EN_FILTRO(clausula, sql);
  // ¿El error está dentro de un OVER( … ) que aún no se ha cerrado?
  const antes = quitarTextos(sql.slice(0, Math.max(0, pos - 1)));
  if (/\bover\s*\((?:[^()]|\([^()]*\))*$/i.test(antes) && new RegExp(`\\bas\\s+"?${nombre}"?(\\s|,|$)`, 'i').test(limpio)) {
    return [`\`${alias}\` es un alias: dentro del \`OVER\` no se puede usar`,
      `Los alias del \`SELECT\` todavía no existen cuando se calcula la ventana. Repite el cálculo, \`OVER(ORDER BY COUNT(*) DESC)\`, o calcula \`${alias}\` antes, en una CTE.`];
  }
  return null;
}

// ---------- Crear y cambiar tablas (tema 15) ----------
// `clave = valor`, a partir del detalle de PostgreSQL: Key (a, b)=(1, 2) …
const claveDelDetalle = (detalle = '') => {
  const m = detalle.match(/Key \((.+?)\)=\((.+?)\)/);
  if (!m) return null;
  const valores = m[2].split(', ');
  return m[1].split(', ').map((c, i) => `${c.replace(/"/g, '')} = ${valores[i]}`).join(' y ');
};
const TIPOS = ['INT', 'INTEGER', 'SMALLINT', 'VARCHAR', 'TEXT', 'DATE', 'DECIMAL', 'NUMERIC', 'BOOLEAN', 'TIMESTAMP', 'REAL'];

// Devuelve [título, texto] o null.
function errorDeTablas(e, sql, pos) {
  const msg = e.message ?? '', limpio = quitarTextos(sql);
  const antes = quitarTextos(sql.slice(0, Math.max(0, pos - 1))).trimEnd();
  const clave = claveDelDetalle(e.detail);
  let m;
  if (/^(22P02|42804|42883)$/.test(e.code) && /\bupdate\b[^;]*?\bset\b(?:(?!\bwhere\b)[^;])*\band\b/i.test(limpio)) {
    return ['En el `SET`, las columnas se separan con comas', 'El `AND` es para juntar condiciones en el `WHERE`. Para cambiar varias columnas a la vez: `SET ciudad = \'Cádiz\', puntuacion = \'88-80\'`.'];
  }
  switch (e.code) {
    case '23502':
      m = msg.match(/column "([^"]+)" of relation "([^"]+)"/);
      return [`\`${m?.[1]}\` no puede quedarse vacía`,
        `En \`${m?.[2]}\` esa columna es \`NOT NULL\`: cada fila tiene que traer el dato. Si tu \`INSERT\` lleva la lista de columnas, ¿está \`${m?.[1]}\` en ella?`];
    case '23505':
      return [clave ? `Ya hay una fila con \`${clave}\`` : 'Esa clave ya existe',
        `La clave primaria${e.table ? ` de \`${e.table}\`` : ''} no se puede repetir. Usa otro valor. Y si ese dato **sí** tendría que poder repetirse, es que la clave primaria no es la adecuada: ${/ y /.test(clave ?? '') ? 'quizá cada fila necesita su propio número' : 'quizá hacen falta dos columnas juntas'}.`];
    case '23503':
      if ((m = (e.detail ?? '').match(/still referenced from table "([^"]+)"/) ?? msg.match(/^update or delete .* on table "([^"]+)"$/))) {
        return [`No se puede borrar: \`${m[1]}\` todavía usa esa fila`,
          `Hay filas de \`${m[1]}\` que apuntan${clave ? ` a \`${clave}\`` : ' a ella'} con su clave foránea, y se quedarían colgando. Borra (o cambia) primero esas filas y, después, esta.`];
      }
      m = (e.detail ?? '').match(/not present in table "([^"]+)"/);
      return [`\`${clave ?? 'Ese valor'}\` no existe en \`${m?.[1] ?? 'la otra tabla'}\``,
        `Una clave foránea solo puede apuntar a una fila que **ya está** en \`${m?.[1] ?? 'la otra tabla'}\`. Revisa el número, o inserta antes esa fila.`];
    case '42P07':
      m = msg.match(/relation "([^"]+)"/);
      return [`La tabla \`${m?.[1]}\` ya existe`, 'O es una de las que ya trae la base (míralas en el botón **Tablas**), o la creas dos veces en tu código.'];
    case '42701':
      m = msg.match(/column "([^"]+)"/);
      return [`La columna \`${m?.[1]}\` está dos veces`, 'En una tabla no puede haber dos columnas con el mismo nombre. Si ya existe, no hace falta añadirla.'];
    case '42P16':
      return /multiple primary keys/.test(msg)
        ? ['Una tabla solo tiene una clave primaria', 'Si la forman dos columnas **juntas**, quita los dos `PRIMARY KEY` y pon uno en una línea al final: `PRIMARY KEY (columna1, columna2)`.'] : null;
    case '42830':
      return ['La clave foránea tiene que apuntar a una clave primaria', 'En `REFERENCES tabla(columna)`, esa columna tiene que ser la `PRIMARY KEY` de la otra tabla: así se sabe a qué fila exacta se refiere.'];
    case '2BP01': case '0A000':
      if (!/depend|foreign key/.test(msg)) return null;
      m = `${msg} ${e.detail ?? ''}`.match(/on table (\w+) depends|Table "([^"]+)" references/);
      return ['Otra tabla depende de esta', `${m ? `\`${m[1] ?? m[2]}\` tiene` : 'Hay otra tabla con'} una clave foránea que apunta aquí. Borra primero la que apunta y, después, esta.`];
    case '22001':
      m = msg.match(/varying\((\d+)\)/);
      return ['Ese texto no cabe en la columna', m ? `La columna es \`VARCHAR(${m[1]})\`: admite ${m[1]} caracteres como máximo. Acorta el texto o crea la columna más ancha.` : `Mensaje original: \`${msg}\``];
    case '25001':
      return ['`CREATE DATABASE` y `DROP DATABASE` no van en la app', 'Aquí la base de datos ya está creada: empieza directamente por las tablas, con `CREATE TABLE`.'];
    case '42704': {
      m = msg.match(/type "([^"]+)" does not exist/);
      if (!m) return null;
      const sug = parecido(m[1], TIPOS);
      return [`El tipo \`${m[1]}\` no existe`, sug ? `¿Querías decir \`${sug}\`?` : 'Los más usados son `INT`, `VARCHAR(100)`, `DATE`, `DECIMAL(10,2)` y `BOOLEAN`.'];
    }
    case '42804':
      if (/argument of WHERE must be type boolean/.test(msg)) return ['Al `WHERE` le falta la comparación', 'Una columna sola no dice qué filas quieres: escribe la condición entera, `WHERE pk_id_debate = 1`.'];
      m = msg.match(/column "([^"]+)" is of type (.+) but expression is of type (.+)$/);
      return m ? [`\`${m[1]}\` guarda otro tipo de dato`, `Esa columna es ${tipoEnEspanol(m[2])} y le das ${tipoEnEspanol(m[3])}. ¿Están los valores en el mismo orden que las columnas?`] : null;
    case '42703':
      m = msg.match(/column "([^"]+)" referenced in foreign key constraint/);
      return m ? [`La columna \`${m[1]}\` todavía no está en la tabla`, `\`FOREIGN KEY (${m[1]})\` no crea la columna, solo la conecta. Escríbela antes, con su tipo: \`${m[1]} INT NOT NULL\`.`] : null;
    case '42P01': {
      const nombre = msg.match(/relation "([^"]+)" does not exist/)?.[1];
      if (nombre && new RegExp(`\\bdrop\\s+table\\s+(if\\s+exists\\s+)?${nombre}\\b`, 'i').test(antes)) {
        return [`\`${nombre}\` ya no existe: la has borrado más arriba`, 'Después de un `DROP TABLE`, la tabla desaparece entera. Si solo querías quitar filas, usa `DELETE FROM … WHERE …`.'];
      }
      return nombre && new RegExp(`\\bcreate\\s+table\\s+${nombre}\\b`, 'i').test(limpio)
        ? [`\`${nombre}\` todavía no existe en ese punto`, `La creas más abajo, pero el código va de arriba abajo. Sube su \`CREATE TABLE\`: primero las tablas a las que se apunta y, después, las que llevan la clave foránea.`] : null;
    }
    case '42601': {
      if (/INSERT has more expressions/.test(msg)) return ['Hay más valores que columnas', 'Cada fila del `VALUES` trae un valor por columna, en el mismo orden. Cuenta los de cada paréntesis.'];
      if (/INSERT has more target columns/.test(msg)) return ['Hay más columnas que valores', 'Has puesto más columnas en la lista que valores en cada paréntesis. Quita la que sobra o escribe su valor.'];
      const cerca = msg.match(/at or near "([^"]*)"/)?.[1] ?? '';
      const sentencia = antes.split(';').pop();
      if (/^\s*create\s+table\b[^(]*\(/i.test(sentencia)) {
        if (cerca === ')' && sentencia.endsWith(',')) return ['Sobra la coma antes de `)`', 'Las líneas del `CREATE TABLE` se separan con comas, pero detrás de la **última** no va ninguna.'];
        m = sentencia.match(/[(,]\s*(\w+)$/); // una columna a la que solo se le ha escrito el nombre
        if (m && /^(not|primary|null)$/i.test(cerca)) return [`A \`${m[1]}\` le falta el tipo de dato`, `Cada columna lleva nombre, tipo y, después, las condiciones: \`${m[1]} INT ${/^primary$/i.test(cerca) ? 'PRIMARY KEY' : 'NOT NULL'}\`.`];
        const malEscrita = cerca.length > 3 && parecido(cerca, PALABRAS_CLAVE); // PRIMERY KEY: lo explica el mensaje general
        if (/^[a-z_]\w*$/i.test(cerca) && !/[,(]$/.test(sentencia) && (!malEscrita || malEscrita === cerca.toUpperCase())) {
          return [`¿Falta una coma antes de \`${cerca}\`?`, 'Dentro del `CREATE TABLE`, cada línea acaba en coma, menos la última: `nombre VARCHAR(100) NOT NULL,`.'];
        }
      }
      if (cerca === '*' && /^\s*delete$/i.test(sentencia)) return ['El `DELETE` va sin `*`', 'Siempre borra filas enteras, así que no se le dicen columnas: `DELETE FROM tabla WHERE …`.'];
      if (cerca === '(' && /\bvalues\b[\s\S]*\)$/i.test(sentencia)) return ['Falta una coma entre las filas', 'En el `VALUES`, cada fila va entre paréntesis y se separan con comas: `VALUES (1, \'Ana\'), (2, \'Luis\')`.'];
      return null;
    }
    default: return null;
  }
}

export function traducirError(e, sql, tablas = {}) {
  const msg = e.message || String(e);
  const conWith = partirWith(sql); // null si la consulta no empieza por WITH
  const pos = Number(e.position) || 0;
  const linea = pos ? sql.slice(0, pos - 1).split('\n').length : null;
  const enLinea = linea && sql.trim().includes('\n') ? ` (línea ${linea})` : '';
  const original = pos ? (sql.slice(pos - 1).match(/^("[^"]*"|[\wÀ-ÿ]+)/)?.[1] ?? '') : '';
  const deLaConsulta = tablasDeLaConsulta(sql, tablas);
  const columnasDe = (ts) => ts.flatMap((t) => tablas[t].columnas.map((c) => c.nombre));
  const r = (titulo, texto) => ({ titulo: titulo + enLinea, texto, original: msg, linea });
  let m;

  const deTablas = errorDeTablas(e, sql, pos); // tema 15
  if (deTablas) return r(...deTablas);

  switch (e.code) {
    case '42703': { // la columna no existe
      m = msg.match(/column "?([^"\s]+)"? does not exist/);
      const nombre = m?.[1] ?? original;
      const corto = nombre.split('.').pop();
      const cols = columnasDe(deLaConsulta.length ? deLaConsulta : Object.keys(tablas));
      const sugerida = parecido(corto, cols);
      const delWith = conWith && columnaDelWith(conWith, pos, corto, sugerida?.toLowerCase() === corto.toLowerCase()); // tema 12
      if (delWith) return r(...delWith);
      const pareceTexto = original.startsWith('"') || /[=<>]\s*$/.test(sql.slice(0, pos - 1).trimEnd());
      if (pareceTexto && !sugerida) {
        const valor = original.replace(/"/g, '');
        return r(`\`${valor}\` no es una columna`,
          `Si querías escribir un texto, va entre **comillas simples**: \`'${valor}'\`. Las comillas dobles y las palabras sin comillas son para nombres de columnas.`);
      }
      // Un alias del SELECT usado en el WHERE o en el HAVING (se calculan antes que los alias).
      const limpio = quitarTextos(sql);
      const esAlias = new RegExp(`\\bas\\s+"?${corto.replace(/[^\wÀ-ÿ]/g, '')}"?(\\s|,|$)`, 'i').test(limpio);
      const clausula = [...quitarTextos(sql.slice(0, Math.max(0, pos - 1))).matchAll(/\b(where|having|group\s+by|order\s+by|select)\b/gi)].pop()?.[1].toUpperCase();
      const deVentana = aliasConVentana(sql, pos, corto, clausula); // tema 13
      if (deVentana) return r(...deVentana);
      if (esAlias && (clausula === 'WHERE' || clausula === 'HAVING')) {
        return r(`\`${corto}\` es un alias del SELECT: en el ${clausula} no se puede usar`,
          `El \`${clausula}\` se calcula **antes** que los alias del \`SELECT\`, así que todavía no existen. Repite el cálculo entero: por ejemplo, \`${clausula} COUNT(*) > 5\` en vez de \`${clausula} ${corto} > 5\`.`);
      }
      // La columna está bien escrita y existe en la tabla, pero la subconsulta del FROM no la devuelve (tema 11).
      if (sugerida?.toLowerCase() === corto.toLowerCase() && /\b(from|join)\s*\(\s*select\b/i.test(limpio)) {
        return r(`\`${corto}\` no sale de la subconsulta`,
          `Desde fuera solo se ven las columnas que están en el \`SELECT\` **de dentro**. Añade \`${corto}\` a ese \`SELECT\` (y a su \`GROUP BY\`, si lo tiene), o usa el alias que le has puesto dentro.`);
      }
      const disponibles = deLaConsulta.length
        ? ` Columnas de ${deLaConsulta.map((t) => `\`${t}\``).join(' y ')}: ${lista(columnasDe(deLaConsulta))}.` : '';
      // En la consulta final de un WITH, los nombres creados en las CTE también son columnas posibles (tema 12).
      const deLasCte = conWith && pos - 1 >= conWith.final && conWith.alias.length ? ` En las CTE has creado: ${lista(conWith.alias)}.` : '';
      return r(`La columna \`${corto}\` no existe`,
        (sugerida ? `¿Querías decir \`${sugerida}\`?` : 'Revisa cómo está escrita.') + deLasCte + disponibles);
    }
    case '42P01': { // la tabla no existe (o un alias mal usado)
      // JOINs (tema 9): la tabla tiene alias y se usa su nombre (orders.order_id con FROM orders O).
      if ((m = msg.match(/invalid reference to FROM-clause entry for table "([^"]+)"/))) {
        const alias = quitarTextos(sql).match(new RegExp(`\\b${m[1]}\\s+(?:as\\s+)?(?!on\\b|where\\b|join\\b|left\\b|right\\b|inner\\b|full\\b|cross\\b)(\\w+)`, 'i'))?.[1];
        return r(`Has puesto un alias a \`${m[1]}\`: úsalo`,
          `En el \`FROM\` (o en el \`JOIN\`) llamas a \`${m[1]}\` ${alias ? `\`${alias}\`` : 'con un alias'}, y desde ese momento la tabla se nombra así: ${alias ? `\`${alias}.columna\`` : 'con el alias'}, no \`${m[1]}.columna\`.`);
      }
      // Un alias que no está en el FROM ni en ningún JOIN (X.company_name).
      if ((m = msg.match(/missing FROM-clause entry for table "([^"]+)"/))) {
        const alias = [...quitarTextos(sql).matchAll(/\b(?:from|join)\s+(\w+)(?:\s+(?:as\s+)?(?!on\b|where\b|join\b|left\b|right\b|inner\b|full\b|cross\b|group\b|order\b|limit\b|using\b)(\w+))?/gi)]
          .map((x) => x[2] ?? x[1]);
        const escrito = sql.match(new RegExp(`\\b(${m[1]})\\.`, 'i'))?.[1] ?? m[1];
        return r(`\`${escrito}\` no es ninguna tabla ni alias de la consulta`,
          `Delante del punto va una tabla del \`FROM\` o de un \`JOIN\`, o su alias.${alias.length ? ` En esta consulta: ${lista(alias)}.` : ''} ¿Falta el \`JOIN\` de esa tabla, o el alias está escrito distinto?`);
      }
      m = msg.match(/relation "([^"]+)" does not exist/);
      const nombre = (m?.[1] ?? original).split('.').pop();
      // CTE (tema 12): usada antes de crearla o desde otra consulta, o con el nombre mal escrito.
      const ctes = conWith?.nombres ?? [];
      if (ctes.some((n) => n.toLowerCase() === nombre.toLowerCase())) {
        return r(`La CTE \`${nombre}\` todavía no existe en ese punto`,
          `Una CTE solo puede usar las que están escritas **antes** que ella: pon \`${nombre}\` más arriba. Y solo vale para su consulta: después de un \`;\` ya no existe.`);
      }
      const sugerida = parecido(nombre, [...ctes, ...Object.keys(tablas)]);
      return r(`La tabla \`${nombre}\` no existe`,
        (sugerida ? `¿Querías decir \`${sugerida}\`? ` : '') + (ctes.length ? `Con \`WITH\` has creado: ${lista(ctes)}. ` : '') + `Las tablas de esta base de datos son: ${lista(Object.keys(tablas))}.`);
    }
    case '42601': { // error de sintaxis
      // UNION con distinto número de columnas (tema 10).
      if (/each \w+ query must have the same number of columns/.test(msg)) {
        return r('Las consultas del `UNION` no tienen el mismo número de columnas',
          'Cuenta las columnas de cada `SELECT`: tienen que ser las mismas y en el mismo orden, porque una lista va debajo de la otra. Si a una tabla le falta un dato, pon un texto fijo o `NULL` en su sitio.');
      }
      // CTE (tema 12): comas, WITH repetido, falta el AS o la consulta final.
      const delWith = conWith && errorDelWith(conWith, pos, msg.match(/at or near "([^"]*)"/)?.[1] ?? '');
      if (delWith) return r(...delWith);
      // Subconsultas (tema 11): más de una columna donde va un valor o una lista, o sin paréntesis.
      if (/subquery (must return only one column|has too many columns)/.test(msg)) {
        return r('La subconsulta tiene que devolver una sola columna',
          'Lo que comparas con `=`, `>` o `IN` es **una** columna, así que en el `SELECT` de dentro va solo esa: `WHERE supplier_id IN (SELECT supplier_id FROM suppliers)`.');
      }
      if (/at or near "select"/i.test(msg) && /([=<>]|\b(in|from|join))\s*$/i.test(quitarTextos(sql.slice(0, Math.max(0, pos - 1))))) {
        return r('La subconsulta va entre paréntesis',
          'Un `SELECT` dentro de otro siempre lleva paréntesis, para que se calcule primero: `WHERE unit_price > (SELECT AVG(unit_price) FROM products)`.');
      }
      const delCase = errorDelCase(sql, pos, msg.match(/at or near "([^"]*)"/)?.[1] ?? '');
      if (delCase) return r(...delCase);
      // Un JOIN sin su ON (tema 9).
      const sinTextos = quitarTextos(sql);
      const joins = (sinTextos.match(/\bjoin\b/gi) ?? []).length - (sinTextos.match(/\bcross\s+join\b/gi) ?? []).length;
      if (joins > (sinTextos.match(/\b(on|using)\b/gi) ?? []).length) {
        return r('Falta el `ON` del JOIN',
          'Cada `JOIN` lleva detrás su `ON` con la columna que une las dos tablas: `JOIN shippers S ON O.ship_via = S.shipper_id`. Sin `ON`, PostgreSQL no sabe qué fila de una tabla va con cuál de la otra. (Si de verdad quieres todas las combinaciones, es `CROSS JOIN`.)');
      }
      if (/at end of input/.test(msg)) {
        return r('La consulta está incompleta', 'Falta algo al final: ¿un valor después de `=`, una columna después de `WHERE` o cerrar un paréntesis o unas comillas?');
      }
      m = msg.match(/at or near "([^"]*)"/);
      const cerca = m?.[1] ?? original;
      const antes = sql.slice(0, Math.max(0, pos - 1)).trimEnd();
      // Un ORDER BY o un LIMIT antes del UNION, sin paréntesis (tema 10).
      const previa = /^union$/i.test(cerca) && quitarTextos(antes).split(/\bunion\b/i).pop().match(/\b(order\s+by|limit)\b/i);
      if (previa) {
        const cual = previa[1].toUpperCase().replace(/\s+/g, ' ');
        return r(`El \`${cual}\` no puede ir antes del \`UNION\``,
          `En un \`UNION\`, el \`${cual}\` va **una sola vez, al final de todo**, y vale para la lista entera. Si esa consulta necesita el suyo (un top 3, por ejemplo), ponla entre paréntesis: \`(SELECT … ORDER BY … LIMIT 3) UNION ALL (SELECT …)\`.`);
      }
      const clave = /^[a-z]+$/i.test(cerca) ? parecido(cerca, PALABRAS_CLAVE) : null;
      if (clave && clave.toLowerCase() !== cerca.toLowerCase()) {
        return r(`Error de escritura cerca de \`${cerca}\``, `¿Querías escribir \`${clave}\`? Las palabras clave de SQL tienen que estar bien escritas.`);
      }
      if (antes.endsWith(',')) {
        return r(`Sobra una coma antes de \`${cerca}\``, 'Después de la última columna del `SELECT` no va coma.');
      }
      // Cláusulas fuera de orden: el WHERE después del GROUP BY, o el HAVING antes.
      if (/^where$/i.test(cerca) && /group\s+by/i.test(quitarTextos(antes))) {
        return r('El `WHERE` va antes del `GROUP BY`',
          'El orden es `SELECT` … `FROM` … `WHERE` … `GROUP BY` … `HAVING` … `ORDER BY`. Si lo que quieres es filtrar **grupos** (por ejemplo, `COUNT(*) > 5`), usa `HAVING` después del `GROUP BY`.');
      }
      if (/^group$/i.test(cerca) && /\bhaving\b/i.test(quitarTextos(antes))) {
        return r('El `HAVING` va después del `GROUP BY`', 'Primero se agrupa (`GROUP BY`) y después se filtran los grupos (`HAVING`).');
      }
      if (/^from$/i.test(cerca) && /select\s*$/i.test(antes)) {
        return r('Falta decir qué columnas quieres', 'Entre `SELECT` y `FROM` van las columnas (o `*` para todas).');
      }
      return r(`Error de escritura (sintaxis) cerca de \`${cerca}\``,
        'PostgreSQL no entiende la consulta a partir de ahí. Revisa el orden (`SELECT` … `FROM` … `WHERE` …), las comas y las comillas.');
    }
    case '42883': { // operador o función que no existe
      m = msg.match(/operator does not exist: (.+?) ([^\w\s]+) (.+)$/);
      if (m && ['==', '===', '=<', '=>', '!=='].includes(m[2])) {
        return r(`\`${m[2]}\` no es un operador de SQL`,
          { '==': 'En SQL el igual es un solo `=` (el `==` es de Python).', '===': 'En SQL el igual es un solo `=`.',
            '=<': 'Menor o igual se escribe `<=`.', '=>': 'Mayor o igual se escribe `>=`.', '!==': 'Distinto se escribe `<>`.' }[m[2]]);
      }
      if (m) {
        return r('Estás comparando datos de tipos distintos',
          `No se puede usar \`${m[2]}\` entre ${tipoEnEspanol(m[1])} y ${tipoEnEspanol(m[3])}. Los números van sin comillas (\`anio_estreno = 2010\`) y los textos con comillas simples (\`genero = 'Drama'\`).`);
      }
      if (/function round\((real|double precision), integer\)/.test(msg)) {
        return r('`ROUND` con decimales necesita un número NUMERIC',
          'Esta columna es un número "real" (con decimales aproximados) y PostgreSQL no sabe redondearlo a N decimales. Conviértelo antes: `ROUND(CAST(x AS NUMERIC), 2)` o `ROUND(x::numeric, 2)`.');
      }
      if ((m = msg.match(/function (if|iif)\(/i))) {
        return r('En SQL no hay `IF()`: se usa `CASE WHEN`',
          "`IF(condición, a, b)` es de Excel o de MySQL. En PostgreSQL se escribe `CASE WHEN condición THEN a ELSE b END` (tema 8).");
      }
      const FUNCIONES = ['round', 'upper', 'lower', 'concat', 'date_part', 'age', 'count', 'sum', 'avg', 'min', 'max',
        'now', 'length', 'coalesce', 'extract', 'row_number', 'rank', 'dense_rank', 'lag', 'lead', 'first_value', 'last_value'];
      if ((m = msg.match(/function (\w+)\(/)) && !FUNCIONES.includes(m[1].toLowerCase())) {
        const sug = parecido(m[1], FUNCIONES);
        return r(`La función \`${m[1]}\` no existe`, sug ? `¿Querías decir \`${sug.toUpperCase()}\`?` : 'Revisa cómo está escrita: en PostgreSQL no hay ninguna función con ese nombre.');
      }
      if ((m = msg.match(/function (\w+)\(([^)]*)\) does not exist/)) && m[2]) {
        return r(`\`${m[1]}\` no acepta ese tipo de dato`,
          `Le estás pasando ${m[2].split(', ').map(tipoEnEspanol).join(' y ')}. Revisa los datos que le das o conviértelos con \`CAST(… AS tipo)\`.`);
      }
      if ((m = msg.match(/function (lag|lead|first_value|last_value)\(\) does not exist/i))) { // tema 14
        const f = m[1].toUpperCase();
        return r(`A \`${f}\` le falta la columna`,
          `No es como los rankings, que llevan los paréntesis vacíos: aquí hay que decir **qué** valor traer de la otra fila, \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`);
      }
      m = msg.match(/function (\w+)\(/);
      return r(`La función \`${m?.[1] ?? original}\` no existe`, 'O no existe con ese nombre, o no acepta ese tipo de dato. Revisa cómo está escrita.');
    }
    case '21000': // una subconsulta que da varias filas donde solo cabe un valor (tema 11)
      return r('La subconsulta devuelve varias filas y aquí solo cabe un valor',
        'Con `=`, `>` o `<` se compara con **un** valor. Si quieres comparar con toda la lista, usa `IN (SELECT …)`. Si buscas un solo dato, resúmelo dentro con `MAX`, `MIN` o `AVG`. Para ver qué devuelve, ejecuta solo lo que hay entre los paréntesis.');
    case '42804': { // tipos que no encajan (por ejemplo, los resultados de un CASE)
      m = msg.match(/CASE types (.+) and (.+) cannot be matched/);
      if (m) {
        return r('Los resultados del `CASE` son de tipos distintos',
          `Un \`THEN\` o el \`ELSE\` da ${tipoEnEspanol(m[2])} y otro da ${tipoEnEspanol(m[1])}. Todos los resultados de un \`CASE\` van en la misma columna, así que tienen que ser del mismo tipo: todo textos (entre comillas), todo números o todo \`True\`/\`False\`.`);
      }
      m = msg.match(/UNION types (.+) and (.+) cannot be matched/); // tema 10
      if (m) {
        return r('Las columnas del `UNION` son de tipos distintos',
          `En la misma posición, una consulta tiene ${tipoEnEspanol(m[1])} y la otra ${tipoEnEspanol(m[2])}. Revisa que las columnas vayan en el mismo orden en los dos \`SELECT\`. Si el orden es el bueno, conviértelas: \`CAST(columna AS TEXT)\`.`);
      }
      return r('Tipos de datos que no encajan', `Mensaje original: \`${msg}\``);
    }
    case '22P02': { // valor con formato incorrecto
      m = msg.match(/invalid input syntax for type (\w+(?: \w+)?): "([^"]*)"/);
      // En un CASE: un THEN da un número (o True/False) y otro, un texto: PostgreSQL intenta convertir el texto.
      if (m && /\bcase\b/i.test(quitarTextos(sql)) && new RegExp(`\\b(then|else)\\s*'${m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`, 'i').test(sql)) {
        return r('Los resultados del `CASE` mezclan tipos',
          `Un resultado es el texto \`'${m[2]}'\` y otro es ${tipoEnEspanol(m[1])}. Todos los \`THEN\` y el \`ELSE\` tienen que ser del mismo tipo: si uno es un texto, pon los demás también entre comillas (por ejemplo, \`ELSE 'No'\` en vez de \`ELSE 0\`).`);
      }
      // En un UNION: una etiqueta ('Total') en la columna donde la otra consulta tiene números (tema 10).
      const trozo = quitarTextos(sql.slice(0, Math.max(0, pos - 1))).split(/\bunion\b/i).pop();
      if (m && /\bunion\b/i.test(quitarTextos(sql)) && /\bselect\b/i.test(trozo) && !/\b(from|where)\b/i.test(trozo)) {
        return r('Las columnas del `UNION` son de tipos distintos',
          `\`'${m[2]}'\` es un texto, y en esa misma posición la otra consulta tiene ${tipoEnEspanol(m[1])}. Convierte la otra columna en texto, \`CAST(columna AS TEXT)\`, o revisa que las columnas vayan en el mismo orden.`);
      }
      return r('Valor con un formato incorrecto',
        m ? `\`'${m[2]}'\` no es un valor válido de tipo \`${m[1]}\`. ${/integer|numeric|bigint|smallint|real|double/.test(m[1]) ? 'Esa columna guarda números: escríbelo sin comillas y sin letras.' : ''}` : msg);
    }
    case '22007': case '22008':
      return r('Fecha con un formato incorrecto', "Las fechas se escriben entre comillas simples y como año-mes-día: `'1997-07-04'`.");
    case '42803': { // GROUP BY y agregados mal colocados
      if (/aggregate functions are not allowed in WHERE/i.test(msg)) {
        return r('No se puede usar una función de agregado en el WHERE',
          'El `WHERE` filtra las filas **antes** de resumirlas: en ese momento aún no hay ningún total ni media. Para filtrar por el resultado de un agregado se usa `HAVING`, después del `GROUP BY` (tema 7). Y para comparar cada fila con una media o un máximo, una subconsulta: `WHERE precio > (SELECT AVG(precio) FROM tabla)` (tema 11).');
      }
      m = msg.match(/column "([^"]+)" must appear in the GROUP BY/);
      const col = m?.[1].split('.').pop();
      return r(col ? `\`${col}\` no puede ir suelta junto a una función de agregado` : 'Una columna no puede ir suelta junto a una función de agregado',
        'Una función de agregado (`COUNT`, `SUM`, `AVG`…) resume muchas filas en una, y en esa fila no cabe una columna suelta (¿qué valor pondría?). Dos arreglos: quita esa columna del `SELECT`, o ponla en el `GROUP BY` para tener una fila por cada valor (tema 7).');
    }
    case '42702': {
      m = msg.match(/column reference "([^"]+)" is ambiguous/);
      return r(`La columna \`${m?.[1]}\` es ambigua`, `Está en más de una tabla de la consulta. Indica de cuál la quieres: \`tabla.${m?.[1]}\`.`);
    }
    case '42P20': // una función de ventana donde no puede ir (tema 13)
      m = msg.match(/window functions are not allowed in (WHERE|HAVING)/i);
      if (m) return r(...VENTANA_EN_FILTRO(m[1].toUpperCase(), sql));
      return r('Una función de ventana no puede ir ahí', 'Las funciones con `OVER(…)` solo van en el `SELECT` (o en el `ORDER BY` del final). Si necesitas agrupar o unir por su resultado, calcúlala antes en una CTE.');
    case '42809': // RANK() sin OVER, o con una columna entre los paréntesis (tema 13)
      if ((m = msg.match(/window function (\w+) requires an OVER clause/))) {
        const f = m[1].toUpperCase();
        if (/^(LAG|LEAD|FIRST_VALUE|LAST_VALUE)$/.test(f)) { // tema 14
          return r(`A \`${f}\` le falta el \`OVER\``,
            `Para saber qué fila va antes y cuál después hace falta un orden, y eso se dice en el \`OVER\`: \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`);
        }
        return r(`A \`${f}\` le falta el \`OVER\``,
          `Un ranking necesita saber en qué orden van las filas, y eso se dice en el \`OVER\`: \`${f}() OVER(ORDER BY importe DESC)\`.`);
      }
      if ((m = msg.match(/ordered-set aggregate (rank|dense_rank)/))) {
        const f = m[1].toUpperCase();
        return r(`Los paréntesis de \`${f}\` van vacíos`,
          `La columna por la que se ordena va en el \`OVER\`, no dentro de la función: \`${f}() OVER(ORDER BY columna DESC)\`.`);
      }
      return r('PostgreSQL ha devuelto un error', `Mensaje original: \`${msg}\``);
    case '22012':
      return r('División entre cero', 'Alguna fila divide entre 0. Puedes evitarlo con `NULLIF(divisor, 0)`.');
    case '42P10': case '42P16': default:
      return r('PostgreSQL ha devuelto un error', `Mensaje original: \`${msg}\``);
  }
}
