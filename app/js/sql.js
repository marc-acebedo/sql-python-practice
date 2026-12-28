// Motor SQL: PostgreSQL en el navegador (PGlite), corrección de ejercicios y errores en español.
//
// - Cada base de datos de práctica vive en su propio "schema" (una carpeta de tablas) dentro de un solo PGlite.
// - Todo lo que escribe el alumno se ejecuta en una transacción que se deshace al final:
//   un DELETE o un DROP nunca estropean los datos para el siguiente ejercicio.

import { tr } from './idioma.js';
import { bloques, agregados, ventanas, nombres } from './partes-sql.js';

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
    .catch((e) => { motor = null; throw new Error(tr('No se ha podido cargar PostgreSQL. ¿Hay conexión a internet? (', "Couldn't load PostgreSQL. Are you online? (") + e.message + ')'); });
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
  if (!sql.trim()) return { error: { titulo: tr('No hay nada que ejecutar', 'Nothing to run'), texto: tr('Escribe una consulta primero.', 'Write a query first.') } };
  if (CONTROL_TRANSACCION.test(quitarTextos(sql))) {
    return { error: { titulo: tr('Aquí no hace falta BEGIN ni COMMIT', 'No need for BEGIN or COMMIT here'),
      texto: tr('La app ya protege los datos por ti: cada consulta se ejecuta y luego se deshace. Quita BEGIN, COMMIT o ROLLBACK.', 'The app already protects the data for you: each query runs and is then undone. Remove BEGIN, COMMIT or ROLLBACK.') } };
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
      return mal(tr(`No existe la tabla \`${tabla}\`.`, `The table \`${tabla}\` doesn't exist.`), otra
        ? tr(`Has creado \`${otra.tabla}\`. ¿Se llama como pide el enunciado?`, `You've created \`${otra.tabla}\`. Is that the name the question asks for?`)
        : usuario.cambios.some((c) => c.tabla === tabla && c.tipo === 'borrada')
          ? tr('La has borrado con `DROP TABLE`. Para quitar solo filas se usa `DELETE FROM`.', "You've dropped it with `DROP TABLE`. To remove just rows, use `DELETE FROM`.")
          : tr(`Se crea con \`CREATE TABLE ${tabla} (…)\`.`, `You create it with \`CREATE TABLE ${tabla} (…)\`.`));
    }
    if (!e) return mal(tr(`La tabla \`${tabla}\` todavía existe.`, `The table \`${tabla}\` still exists.`), tr(`Se borra con \`DROP TABLE ${tabla}\`. \`DELETE\` y \`TRUNCATE\` solo quitan las filas.`, `You drop it with \`DROP TABLE ${tabla}\`. \`DELETE\` and \`TRUNCATE\` only remove the rows.`));

    const estructura = { estructuraU: u.columnas, estructuraE: e.columnas };
    const deU = new Map(u.columnas.map((c) => [c.nombre, c]));
    const faltan = e.columnas.filter((c) => !deU.has(c.nombre)).map((c) => c.nombre);
    const sobran = u.columnas.filter((c) => !e.columnas.some((x) => x.nombre === c.nombre)).map((c) => c.nombre);
    if (faltan.length) {
      return mal(tr(`A \`${tabla}\` le ${faltan.length === 1 ? 'falta la columna' : 'faltan las columnas'} ${lista(faltan)}.`, `\`${tabla}\` is missing the ${faltan.length === 1 ? 'column' : 'columns'} ${lista(faltan)}.`),
        sobran.length ? tr(`Tienes ${lista(sobran)}, que no se ${sobran.length === 1 ? 'pide' : 'piden'}: ¿es el nombre, mal escrito?`, `You have ${lista(sobran)}, which ${sobran.length === 1 ? "isn't" : "aren't"} asked for: is that the name, misspelt?`) : tr('Compárala con lo que pide el enunciado.', 'Compare it with what the question asks for.'), estructura);
    }
    if (sobran.length) return mal(tr(`A \`${tabla}\` le ${sobran.length === 1 ? 'sobra la columna' : 'sobran las columnas'} ${lista(sobran)}.`, `\`${tabla}\` has ${sobran.length === 1 ? 'an extra column' : 'extra columns'}: ${lista(sobran)}.`), tr('Deja solo las que pide el enunciado.', 'Keep only the ones the question asks for.'), estructura);

    if (e.pk.join() !== u.pk.join()) {
      const comoSePone = e.pk.length > 1
        ? tr(`Son ${e.pk.length} columnas **juntas**, en una línea al final: \`PRIMARY KEY (${e.pk.join(', ')})\`. Así no se repite la pareja, pero cada valor por separado sí puede repetirse.`, `It's ${e.pk.length} columns **together**, on a line at the end: \`PRIMARY KEY (${e.pk.join(', ')})\`. That way the pair can't be repeated, but each value on its own can.`)
        : tr(`Se pone detrás del tipo: \`${e.pk[0]} … PRIMARY KEY\`.`, `It goes after the type: \`${e.pk[0]} … PRIMARY KEY\`.`);
      return mal(u.pk.length ? tr(`La clave primaria de \`${tabla}\` no es la que toca.`, `The primary key of \`${tabla}\` isn't the right one.`) : tr(`A \`${tabla}\` le falta la clave primaria.`, `\`${tabla}\` has no primary key.`),
        (u.pk.length ? tr(`La tuya es ${lista(u.pk)}. `, `Yours is ${lista(u.pk)}. `) : tr('Es lo que identifica cada fila. ', "It's what identifies each row. ")) + comoSePone, estructura);
    }
    const fkQueFalta = e.fks.find((f) => !u.fks.some((x) => x.columnas === f.columnas && x.destino === f.destino));
    if (fkQueFalta) {
      return mal(tr(`A \`${fkQueFalta.columnas}\` le falta su clave foránea.`, `\`${fkQueFalta.columnas}\` is missing its foreign key.`),
        tr(`Sin ella se podría guardar un valor que no existe en \`${fkQueFalta.destino}\`. Se escribe \`FOREIGN KEY (${fkQueFalta.columnas}) REFERENCES ${fkQueFalta.destino}(${fkQueFalta.columnasDestino})\`.`, `Without it you could save a value that doesn't exist in \`${fkQueFalta.destino}\`. You write it as \`FOREIGN KEY (${fkQueFalta.columnas}) REFERENCES ${fkQueFalta.destino}(${fkQueFalta.columnasDestino})\`.`), estructura);
    }
    for (const c of e.columnas) {
      const mia = deU.get(c.nombre);
      if (familiaTipo(mia.tipo) !== familiaTipo(c.tipo)) return mal(tr(`La columna \`${c.nombre}\` no tiene el tipo que se pide.`, `The column \`${c.nombre}\` doesn't have the type you were asked for.`), tr(`Es \`${mia.tipo}\` y tiene que ser \`${c.tipo}\`.`, `It's \`${mia.tipo}\` and it should be \`${c.tipo}\`.`), estructura);
      if (c.obligatoria && !mia.obligatoria) return mal(tr(`La columna \`${c.nombre}\` deja guardar filas sin ese dato.`, `The column \`${c.nombre}\` lets you save rows without that value.`), tr('Se pide obligatoria: añade `NOT NULL` detrás del tipo.', 'It should be required: add `NOT NULL` after the type.'), estructura);
      if (!c.obligatoria && mia.obligatoria) return mal(tr(`La columna \`${c.nombre}\` es obligatoria y no tendría que serlo.`, `The column \`${c.nombre}\` is required and it shouldn't be.`), tr('El enunciado permite que ese dato falte: quita su `NOT NULL`.', 'The question allows that value to be missing: remove its `NOT NULL`.'), estructura);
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
      return mal(tr(`La tabla \`${tabla}\` sigue igual que al principio.`, `The table \`${tabla}\` is the same as at the start.`), /\b(update|delete)\b/i.test(limpio)
        ? tr('Tu código se ejecuta, pero no toca ninguna de sus filas. ¿Hay alguna que cumpla el `WHERE`?', 'Your code runs, but it touches none of its rows. Does any row meet the `WHERE`?') : tr('Falta el código que la cambia.', "The code that changes it is missing."), datos);
    }
    if (sinWhere(sql, 'delete\\s+from', tabla) && nu < ne) {
      return mal(tr(`Has borrado filas de más: \`${tabla}\` se queda con ${nu} y deberían ser ${ne}.`, `You've deleted too many rows: \`${tabla}\` ends up with ${nu} and it should have ${ne}.`), tr('Un `DELETE` sin `WHERE` borra **todas** las filas.', 'A `DELETE` without `WHERE` deletes **every** row.'), datos);
    }
    if (nu !== ne) {
      return mal(tr(`\`${tabla}\` se queda con ${plural(nu, 'fila', 'filas')} y ${ne === 1 ? 'debería tener 1' : `deberían ser ${ne}`}.`, `\`${tabla}\` ends up with ${plural(nu, 'row', 'rows')} and it should have ${ne}.`),
        nu > ne ? (/\bdelete\b/i.test(limpio) ? tr('Quedan filas por borrar: revisa el `WHERE` del `DELETE`.', 'There are still rows to delete: check the `WHERE` in your `DELETE`.') : tr('Hay filas de más. En rojo, las que sobran.', 'There are extra rows, shown in red.'))
          : (/\bdelete\b/i.test(limpio) ? tr('Has borrado filas que no tocaban: revisa el `WHERE` del `DELETE`.', "You've deleted rows you shouldn't have: check the `WHERE` in your `DELETE`.") : tr('Faltan filas por insertar. En naranja, las que faltan.', 'Some rows still need inserting. The missing ones are in orange.')), datos);
    }
    // Con la clave primaria se sabe qué fila va con cuál: así se puede decir qué columnas no coinciden.
    const claveDe = (f) => claveFila(e.pk.map((c) => f[columnas.indexOf(c)]));
    const buenas = new Map(e.pk.length ? deMenos.map((f) => [claveDe(f), f]) : []);
    const parejas = deMas.map((f) => [f, buenas.get(claveDe(f))]).filter(([, b]) => b);
    const distintas = columnas.filter((_, i) => parejas.some(([f, b]) => claveValor(f[i]) !== claveValor(b[i])));
    const vacias = distintas.length === 1 && parejas.every(([f]) => f[columnas.indexOf(distintas[0])] === null);
    const donde = distintas.length ? tr(`No ${distintas.length === 1 ? 'coincide la columna' : 'coinciden las columnas'} ${lista(distintas)}. `, `${distintas.length === 1 ? "This column doesn't match:" : "These columns don't match:"} ${lista(distintas)}. `) : '';
    return mal(tr(`En \`${tabla}\` hay ${plural(deMas.length, 'fila', 'filas')} con datos que no son los que se piden.`, `In \`${tabla}\`, ${plural(deMas.length, 'row has', 'rows have')} data that isn't what you were asked for.`),
      sinWhere(sql, 'update', tabla) ? tr('Tu `UPDATE` no lleva `WHERE`: cambia **todas** las filas de la tabla.', 'Your `UPDATE` has no `WHERE`: it changes **every** row in the table.')
        : vacias ? tr(`La columna ${lista(distintas)} se ha quedado vacía (\`NULL\`) en esas filas, y ahí va un valor.`, `The column ${lista(distintas)} is empty (\`NULL\`) in those rows, and it needs a value.`)
          : donde + (/\bupdate\b/i.test(limpio) ? tr('Revisa el `SET` (qué valor pones) y el `WHERE` (en qué filas).', 'Check the `SET` (which value) and the `WHERE` (which rows).') : tr('Compara los valores uno a uno: mayúsculas, tildes y fechas (año-mes-día).', 'Compare the values one by one: capitals, accents and dates (year-month-day).')), datos);
  }
  return { ok: true, mensaje: tr('¡Correcto!', 'Correct!') };
}

// Corrige un ejercicio de SQL. Si lleva `tablas`, mira cómo queda la base; y si además la solución acaba en un SELECT, también su resultado.
export function corregirEjercicio(usuario, esperado, ejercicio, sql) {
  if (ejercicio.tablas) {
    const c = compararTablas(usuario, esperado, ejercicio.tablas, sql);
    if (!c.ok || esperado.sinTabla) return c;
    if (usuario.sinTabla) return { ok: false, mensaje: tr('Las tablas están bien, pero tu código no devuelve ninguna tabla.', "The tables are right, but your code doesn't return a table."), detalle: tr(`Falta el \`SELECT\` del final, con ${lista(esperado.columnas)}.`, `The final \`SELECT\` is missing, with ${lista(esperado.columnas)}.`) };
  }
  const c = comparar(usuario, esperado, { ordenImporta: !!ejercicio.ordenImporta, sql });
  const deFilas = c.ok || usuario.sinTabla ? null : pistaFilas(usuario, esperado, sql, ejercicio.solucion);
  if (deFilas) return { ...c, detalle: deFilas };
  const general = c.detalle;
  if (PISTAS_GENERALES().includes(general)) c.detalle = pistaSegunSolucion(sql, ejercicio.solucion) ?? general;
  if (c.detalle === general && ejercicio.solucion && [PISTA_COLUMNA(), PISTA_SOBRAN()].includes(general)) {
    c.detalle = pistaCausa(usuario, esperado, sql, [ejercicio.solucion, ...ejercicio.tambienValen ?? []]) ?? general;
  }
  if (c.detalle === PISTA_SOBRAN()) c.detalle = pistaSegunSolucion(sql, ejercicio.solucion) ?? c.detalle;
  return c;
}

// Sobran filas, o salen las justas pero con otros datos: se comparan las dos consultas parte por parte para decir cuál falla.
// Si falla una, su pista; si pueden ser varias, se nombran todas; si no se sabe, null (y queda la pista general, que no culpa a ninguna).
// Un ejercicio puede tener varias respuestas buenas: se usa la que más se parece a la consulta del alumno.
function pistaCausa(usuario, esperado, sql, respuestas) {
  return respuestas.map((r) => compararPartes(usuario, esperado, sql, r)).reduce((a, b) => (b.diferencias < a.diferencias ? b : a)).pista;
}

// Devuelve { diferencias, pista }. Una diferencia es dudosa si puede ser otra manera de escribir lo mismo
// (`a - b > 20` y `a > b + 20`): cuenta para saber cuánto se parecen las consultas, pero no se culpa a esa parte.
function compararPartes(usuario, esperado, sql, solucion) {
  const mios = bloques(sql), buenos = bloques(solucion);
  if (!mios.length || !buenos.length) return { diferencias: Infinity, pista: null };
  const sobran = usuario.filas.length > esperado.filas.length;
  const n = esperado.filas.length;
  const [mio, bueno] = [mios, buenos].map((bs) => bs.filter((b) => b.fuera).pop() ?? bs[bs.length - 1]); // el SELECT principal
  // Con otros SELECT u otros JOIN, la consulta está planteada de otra manera: solo valen los indicios que no dependen de eso.
  const mismaForma = mios.map((b) => b.tablas).join() === buenos.map((b) => b.tablas).join();
  const pares = mismaForma ? mios.map((m, i) => [m, buenos[i]]) : [];
  const distintos = (a, b) => [...a].sort().join('\u0001') !== [...b].sort().join('\u0001');
  const parejas = sobran ? emparejarPorPosicion(usuario, esperado) : completarPareja(emparejarPorContenido(usuario, esperado), usuario, esperado);
  const malas = sobran ? [] : emparejarPorContenido(usuario, esperado).map((p, j) => (p === null ? j : -1)).filter((j) => j >= 0);
  const misAgregados = agregados(sql), susAgregados = agregados(solucion);
  const segura = (pista) => ({ diferencias: mismaForma ? 0 : 1000, pista });
  const ranking = /\b(row_number|rank|dense_rank)\s*\(/i.test(quitarTextos(sql));

  // ---------- Indicios seguros: se ven en el resultado ----------
  const repetidas = sobran && new Set(usuario.filas.map(claveFila)).size === n;
  if (repetidas && mio.group) {
    return segura(tr('Cada grupo sale **partido** en varias filas iguales: tu `GROUP BY` lleva alguna columna de más. Deja solo las que forman el grupo que se pide.', 'Each group comes out **split** into several identical rows: your `GROUP BY` has a column too many. Keep only the ones that make up the group you were asked for.'));
  }
  if (repetidas && buenos.some((b) => b.distinct) && mios.filter((m) => m.distinct).length < buenos.filter((b) => b.distinct).length) {
    return segura(tr('Las filas son las buenas, pero salen **repetidas**. Para que cada una salga una sola vez, usa `SELECT DISTINCT`.', 'The rows are the right ones, but they are **repeated**. To get each one only once, use `SELECT DISTINCT`.'));
  }
  // Tras un LEFT JOIN, quien no tiene pareja sale con 1 en vez de con 0.
  const cuentaVacias = malas.some((j) => {
    const us = usuario.filas.map((f) => Number(f[parejas[j]])), es = esperado.filas.map((f) => Number(f[j]));
    const orden = (vs) => vs.sort((a, b) => a - b).join();
    return es.includes(0) && !us.includes(0) && orden(us) === orden(es.map((x) => x || 1));
  });
  if (cuentaVacias && mios.some((m) => m.externo) && misAgregados.some((a) => a.f === 'count')) {
    return segura(tr('Quien no tiene pareja sale con **1** en vez de con **0**: tras un `LEFT JOIN` conserva una fila, con los datos de la otra tabla vacíos, y tu `COUNT` la cuenta. Cuenta una columna de **la otra tabla**: `COUNT(columna)` no cuenta los `NULL`.', 'Anyone with no match gets **1** instead of **0**: after a `LEFT JOIN` they keep one row, with the other table\'s data empty, and your `COUNT` counts it. Count a column from **the other table**: `COUNT(column)` doesn\'t count `NULL`s.'));
  }
  if (mios.some((m) => m.onVacio)) {
    return segura(tr('Revisa el `ON`: tal como está se cumple **siempre**, así que cada fila se junta con todas las de la otra tabla. Tiene que comparar la clave de una tabla con la de la otra.', 'Check the `ON`: as it stands it is **always** true, so each row is joined with every row in the other table. It has to compare the key of one table with the key of the other.'));
  }

  // Con las primeras filas ya bien, solo falta cortar ahí.
  const limites = [mios, buenos].map((bs) => bs.map((b) => b.limit).filter(Boolean));
  const faltaLimit = () => tr(`Se piden solo ${n} filas y tu consulta no tiene \`LIMIT\`: ordena y quédate con las primeras.`, `You were asked for only ${n} rows and your query has no \`LIMIT\`: sort them and keep the first ones.`);
  const sinLimit = sobran && limites[1].length > 0 && !limites[0].length && !ranking;
  if (sinLimit && usuario.filas.slice(0, n).every((f, k) => claveFila(f) === claveFila(esperado.filas[k]))) return segura(faltaLimit());

  // ---------- Diferencias entre las dos consultas ----------
  const causas = [];
  let dudosas = 0;
  // ¿Solo cambian los números, los textos o el signo? Entonces es la misma condición, con otro límite.
  const esqueleto = (c) => c.replace(/'[^']*'|\b\d+(\.\d+)?\b/g, '#').replace(/<>|[<>]=?|=/g, '?');
  const inventados = new Set([...mios, ...buenos].flatMap((b) => b.columnas.map((c) => c.alias).filter(Boolean)));
  const reales = (expr) => nombres(expr).filter((x) => !inventados.has(x));
  const otraCosa = (as, bs) => esqueleto([...as].sort().join('&')) === esqueleto([...bs].sort().join('&')) || distintos(new Set(as.flatMap(reales)), new Set(bs.flatMap(reales)));
  const causa = (parte, es, en) => { if (!causas.some((c) => c.parte === parte)) causas.push({ parte, texto: tr(es, en) }); };

  // LIMIT, y el ORDER BY que decide qué filas entran en él.
  if (sinLimit) {
    causa('LIMIT', faltaLimit(), faltaLimit());
  } else if (sobran && pares.some(([m, b]) => b.limit && !m.limit) && !ranking) {
    causa('LIMIT', 'Falta un `LIMIT`: la solución corta las filas en más de un sitio, y tu consulta deja una de las partes entera.', 'A `LIMIT` is missing: the rows have to be cut in more than one place, and your query leaves one of the parts whole.');
  } else if (sobran) {
    const otro = (mismaForma ? pares : [[mio, bueno]]).find(([m, b]) => b.limit && /^\d+$/.test(m.limit ?? '') && m.limit !== b.limit)?.[0].limit;
    if (otro) causa('LIMIT', `Revisa el número del \`LIMIT\`: dejas pasar ${otro} filas.`, `Check the number in the \`LIMIT\`: you let ${otro} rows through.`);
  }
  const bajan = (bs) => bs.filter((b) => b.order?.[0].desc).length;
  const otroSentido = bajan(mios) !== bajan(buenos); // en un UNION, las dos partes pueden ir al revés
  for (const [m, b] of sobran ? [] : pares) {
    if (!b.limit || !m.limit || !b.order) continue;
    const [x, y] = [m.order?.[0], b.order[0]];
    if (!x) causa('ORDER BY', 'Falta el `ORDER BY`: sin él, el `LIMIT` se queda con unas filas cualesquiera.', 'The `ORDER BY` is missing: without it, `LIMIT` keeps just any rows.');
    else if (x.expr === y.expr && x.desc !== y.desc && otroSentido) causa('ORDER BY', 'El `LIMIT` se queda con las primeras filas, y el `ORDER BY` decide cuáles son. Revisa el sentido: `DESC` va de mayor a menor y `ASC`, de menor a mayor.', '`LIMIT` keeps the first rows, and the `ORDER BY` decides which ones those are. Check the direction: `DESC` goes from highest to lowest and `ASC` from lowest to highest.');
    else if (distintos(nombres(x.expr), nombres(y.expr))) causa('ORDER BY', 'El `LIMIT` se queda con las primeras filas, y el `ORDER BY` decide cuáles son. Revisa por qué columna ordenas.', '`LIMIT` keeps the first rows, and the `ORDER BY` decides which ones those are. Check which column you sort by.');
  }

  // ON y WHERE. Una condición vale igual en los dos sitios, así que primero se quitan las que tienen las dos consultas.
  // De las que quedan, las que comparan dos columnas para unir tablas son cosa del ON, y las demás, del WHERE.
  const une = (c) => /^[a-z_]\w*(=|<>|[<>]=?)[a-z_]\w*$/.test(c);
  const iguala = (c) => une(c) && /\w=\w/.test(c);
  const reparto = (bs, otras) => {
    const sueltas = (cs) => cs.filter((c) => !otras.includes(c));
    const [on, where] = [sueltas(bs.flatMap((b) => b.on)), sueltas(bs.flatMap((b) => b.where))];
    return { on: [...on.filter(une), ...where.filter(iguala)], where: [...on.filter((c) => !une(c)), ...where.filter((c) => !iguala(c))] };
  };
  const todas = (bs) => bs.flatMap((b) => [...b.on, ...b.where]);
  if (mismaForma) {
    const yo = reparto(mios, todas(buenos)), sol = reparto(buenos, todas(mios));
    if (sol.on.length && mios.some((m) => m.une)) causa('ON', 'Revisa el `ON`: tiene que comparar la clave de una tabla con **esa misma clave** en la otra. Si no, cada fila se junta con filas que no le tocan.', 'Check the `ON`: it has to compare the key of one table with **that same key** in the other. Otherwise each row is joined with rows that aren\'t its own.');
    // Las mismas condiciones, pero con un OR donde va un AND (o al revés).
    const cuantos = (b, palabra) => b.filtro.match(new RegExp(`\\b${palabra}\\b`, 'g'))?.length ?? 0;
    const cambiados = pares.find(([m, b]) => cuantos(m, 'or') !== cuantos(b, 'or') && cuantos(m, 'or') + cuantos(m, 'and') === cuantos(b, 'or') + cuantos(b, 'and'));
    if (cambiados) {
      causa('WHERE', 'Revisa los `AND` y los `OR` del `WHERE`: con `AND` se tienen que cumplir **las dos** condiciones; con `OR` basta con una. Si mezclas los dos, usa paréntesis.', 'Check the `AND`s and `OR`s in the `WHERE`: with `AND`, **both** conditions must be met; with `OR`, one is enough. If you mix them, use brackets.');
    } else if ((yo.where.length || sol.where.length) && yo.where.length && sol.where.length && !otraCosa(yo.where, sol.where)) dudosas++;
    else if (yo.where.length || sol.where.length) {
      if (sobran && !yo.where.length) causa('WHERE', 'Falta una condición en el `WHERE`: pasan filas que no tocan. En rojo, las filas que sobran.', 'A condition is missing in the `WHERE`: rows that shouldn\'t be there get through. The extra rows are in red.');
      else if (sobran) causa('WHERE', 'Revisa el filtro (`WHERE`): está dejando pasar filas que no tocan. En rojo, las filas que sobran.', "Check the filter (`WHERE`): it's letting through rows it shouldn't. The extra rows are in red.");
      else causa('WHERE', 'Revisa el filtro (`WHERE`): no deja pasar las mismas filas que se piden.', "Check the filter (`WHERE`): it doesn't let through the rows you were asked for.");
    }
  } else if (sobran && buenos.some((b) => b.having) && !mios.some((m) => m.having) && mio.where.length + mios[0].where.length) {
    causa('WHERE', 'Filtras los grupos desde fuera, con un `WHERE`: revisa ahí el signo y el límite.', 'You filter the groups from outside, with a `WHERE`: check the sign and the limit there.');
  } else if (buenos.some((b) => b.where.length) && !mios.some((m) => m.where.length || m.having) && todas(mios).every(iguala)) {
    causa('WHERE', 'Tu consulta no tiene ningún filtro, y aquí hace falta: añade un `WHERE`.', 'Your query has no filter, and here you need one: add a `WHERE`.');
  }

  // GROUP BY: qué columnas forman cada grupo. En el SELECT de fuera, además, tiene que notarse en las columnas sin agregado.
  const claves = bueno.columnas.map((c, j) => (/\b(count|sum|avg|min|max)\(/.test(c.expr) ? -1 : j)).filter((j) => j >= 0);
  let soloGrupos = false; // están los grupos que se piden y ninguno más, solo que partidos: el filtro está bien
  const seNota = () => {
    if (!claves.length || claves.length === bueno.columnas.length) return true;
    if (!sobran) return claves.some((j) => malas.includes(j));
    const grupos = (filas, donde) => new Set(filas.map((f) => claveFila(donde.map((i) => f[i]))));
    const [suyos, tuyos] = [grupos(esperado.filas, claves), grupos(usuario.filas, claves.map((j) => parejas[j]))];
    soloGrupos = suyos.size === n && tuyos.size === n && [...tuyos].every((g) => suyos.has(g));
    return suyos.size === n && tuyos.size < usuario.filas.length;
  };
  for (const [m, b] of pares) {
    if (!m.group || !b.group || !distintos(new Set(m.group), new Set(b.group))) continue;
    // Agrupar por el nombre o por su clave da lo mismo. Solo es seguro si hay columnas de más o de menos.
    const [deMas, deMenos] = [m.group.filter((g) => !b.group.includes(g)), b.group.filter((g) => !m.group.includes(g))];
    if ((deMas.length && deMenos.length) || (b === bueno && !seNota())) { dudosas++; continue; }
    if (deMas.length) causa('GROUP BY', 'Revisa el `GROUP BY`: agrupas por más columnas de las que se piden, y sale una fila por cada **combinación** de todas ellas.', 'Check the `GROUP BY`: you group by more columns than you were asked for, and you get one row for each **combination** of all of them.');
    else causa('GROUP BY', 'Revisa el `GROUP BY`: falta alguna columna, y se juntan en un mismo grupo filas que van separadas.', 'Check the `GROUP BY`: a column is missing, and rows that should be separate end up in the same group.');
  }
  if (soloGrupos && causas.some((c) => c.parte === 'GROUP BY')) return segura(causas.find((c) => c.parte === 'GROUP BY').texto);
  const otroHaving = pares.find(([m, b]) => m.having && b.having && m.having !== b.having);
  if (!sobran && otroHaving && !otraCosa([otroHaving[0].having], [otroHaving[1].having])) dudosas++;
  else if (!sobran && otroHaving) {
    causa('HAVING', 'Revisa el `HAVING`: no se queda con los grupos que se piden. Mira la función, el signo y el límite.', "Check the `HAVING`: it doesn't keep the groups you were asked for. Look at the function, the sign and the limit.");
  }
  const [misOver, susOver] = [ventanas(sql), ventanas(solucion)];
  const otroOver = misOver.length === susOver.length ? misOver.findIndex((v, i) => v !== susOver[i]) : -1;
  const [ov, os] = [misOver[otroOver], susOver[otroOver]].map((v) => v ?? '');
  const sinSentido = (v) => v.replace(/ desc\b/g, '');
  if (otroOver >= 0 && sinSentido(ov) !== sinSentido(os) && /partition by/.test(ov) === /partition by/.test(os)) dudosas++;
  else if (otroOver >= 0) {
    causa('OVER', 'Revisa lo que va dentro del `OVER`: el `ORDER BY` decide el orden de las filas (y si es `ASC` o `DESC`), y el `PARTITION BY`, dónde se vuelve a empezar.', 'Check what goes inside the `OVER`: the `ORDER BY` decides the order of the rows (and whether it is `ASC` or `DESC`), and the `PARTITION BY`, where it starts again.');
  }

  // La función y lo que lleva dentro. SUM(CASE … 1 … 0) y COUNT(CASE …) son dos formas de lo mismo: no cuentan como diferencia.
  const quitar = (a, b) => b.reduce((r, x) => { const i = r.indexOf(x); return i < 0 ? r : r.filter((_, k) => k !== i); }, a);
  const [fm, fb] = [misAgregados, susAgregados].map((as) => as.map((a) => a.f));
  const [deMas, deMenos] = [[...new Set(quitar(fm, fb))], [...new Set(quitar(fb, fm))]];
  const formaDeContar = [deMas[0], deMenos[0]].sort().join() === 'count,sum' && /\b(case|filter)\b/i.test(quitarTextos(sql + solucion));
  if (deMas.length === 1 && deMenos.length === 1 && fm.length === fb.length && !formaDeContar) {
    causa(deMas[0].toUpperCase(), `Usas \`${deMas[0].toUpperCase()}\`. ¿Es la función que se pide? \`COUNT\` cuenta filas, \`SUM\` suma los valores, \`AVG\` hace la media, y \`MIN\` y \`MAX\` dan el más bajo y el más alto.`, `You use \`${deMas[0].toUpperCase()}\`. Is it the function you need? \`COUNT\` counts rows, \`SUM\` adds up the values, \`AVG\` gives the average, and \`MIN\` and \`MAX\` give the lowest and the highest.`);
  } else if (fm.join() === fb.join()) {
    const i = misAgregados.findIndex((a, k) => {
      const [x, y] = [a.dentro, susAgregados[k].dentro].map(reales);
      return x.length && y.length && distintos(x, y) && (a.f !== 'count' || /^distinct\b/.test(a.dentro));
    });
    const f = i >= 0 && misAgregados[i].f.toUpperCase();
    if (f) causa(f, `¿Has elegido la columna correcta? La función \`${f}\` está bien: revisa lo que va **dentro** del paréntesis.`, `Did you choose the right column? The function \`${f}\` is fine: check what goes **inside** the brackets.`);
  }
  // Una columna tal cual, sin cálculo, que no es la que se pide.
  if (mio.columnas.length === usuario.columnas.length && bueno.columnas.length === esperado.columnas.length) {
    for (const j of malas) {
      const [x, y] = [mio.columnas[parejas[j]]?.expr, bueno.columnas[j].expr];
      if (x !== y && [x, y].every((e) => /^[a-z_]\w*$/.test(e ?? '') && !inventados.has(e))) {
        causa('SELECT', `¿Has elegido la columna correcta? Donde se pide \`${esperado.columnas[j]}\`, tú sacas \`${x}\`.`, `Did you choose the right column? Where you were asked for \`${esperado.columnas[j]}\`, you return \`${x}\`.`);
      }
    }
  }

  const diferencias = mismaForma ? causas.length + dudosas : 1000;
  if (causas.length === 1) return { diferencias, pista: causas[0].texto };
  if (causas.length) {
    const partes = causas.map((c) => `\`${c.parte}\``), ultima = partes.pop();
    return { diferencias, pista: tr(`Hay más de una parte que revisar: ${partes.join(', ')} y ${ultima}. Cambia una, vuelve a comprobar y mira si el resultado se acerca.`, `There is more than one part to check: ${partes.join(', ')} and ${ultima}. Change one, check again and see if the result gets closer.`) };
  }
  return { diferencias, pista: repetidas ? tr('Las filas buenas están, pero salen **repetidas**. Mira de dónde vienen las copias: en un `JOIN`, una fila sale tantas veces como parejas tiene.', 'The right rows are there, but they are **repeated**. See where the copies come from: in a `JOIN`, a row comes out as many times as it has matches.') : null };
}

// Faltan o sobran filas por algo que la solución lleva y la consulta del alumno no (caso real D):
// una fecha de fin vacía que nadie ha contemplado, o cada pareja repetida al unir una tabla consigo misma.
function pistaFilas(usuario, esperado, sql, solucion) {
  const mio = quitarTextos(sql), bueno = quitarTextos(solucion ?? '');
  const nu = usuario.filas.length, ne = esperado.filas.length;
  const vacio = bueno.match(/(?:\w+\.)?(\w+)\s+is\s+null\s+or\b/i) ?? bueno.match(/\bor\s+(?:\w+\.)?(\w+)\s+is\s+null\b/i);
  if (nu < ne && vacio && !/\bis\s+null\b|\bcoalesce\s*\(/i.test(mio)) {
    return tr(`¿Qué pasa cuando \`${vacio[1]}\` está vacía? Comparar con \`NULL\` nunca es verdad, así que esas filas desaparecen. Pregúntalo aparte y entre paréntesis: \`(${vacio[1]} IS NULL OR …)\`.`, `What happens when \`${vacio[1]}\` is empty? Comparing with \`NULL\` is never true, so those rows disappear. Ask about it separately, in brackets: \`(${vacio[1]} IS NULL OR …)\`.`);
  }
  const mismaColumna = (signo) => new RegExp(`\\b(\\w+)\\.(\\w+)\\s*(?:${signo})\\s*(?!\\1\\.)\\w+\\.\\2\\b`, 'i');
  if (nu === 2 * ne && mismaColumna('<').test(bueno) && !mismaColumna('<|>').test(mio) && mismaColumna('<>|!=').test(mio)) {
    return tr('Sale el doble de filas: cada pareja está **dos veces**, primero A con B y después B con A. Al unir la tabla consigo misma, usa `<` en vez de `<>`.', 'You get twice as many rows: each pair is there **twice**, first A with B and then B with A. When you join the table to itself, use `<` instead of `<>`.');
  }
  if (nu === ne || usuario.columnas.length !== esperado.columnas.length) return null;
  return (nu < ne ? pistaJoin(mio, bueno) : null) ?? pistaHaving(sql, solucion ?? '', nu > ne);
}

// Faltan filas y la solución usa LEFT, RIGHT o FULL JOIN, pero la consulta del alumno solo tiene JOIN normales.
function pistaJoin(mio, bueno) {
  const externo = /\b(left|right|full)\s+(?:outer\s+)?join\b/i;
  if (!externo.test(bueno) || externo.test(mio) || !/\bjoin\b/i.test(mio)) return null;
  if (/\bnot\s+(in|exists)\b|\bexcept\b|\bunion\b/i.test(mio)) return null; // busca las filas sin pareja de otra manera
  // Las tablas se nombran si son las dos primeras que une la solución y el alumno también las usa.
  const m = bueno.match(/\bfrom\s+(\w+)(?:\s+(?:as\s+)?(?!left\b|right\b|full\b)\w+)?\s+(left|right)\s+(?:outer\s+)?join\s+(\w+)/i);
  const [entera, otra] = !m ? [] : m[2].toLowerCase() === 'left' ? [m[1], m[3]] : [m[3], m[1]];
  const usa = (tabla, delante) => new RegExp(`\\b(?:${delante})\\s+${tabla}\\b`, 'i').test(mio);
  if (!m || !usa(entera, 'from|join') || !usa(otra, 'from|join')) {
    const tipo = /\bfull\s+(?:outer\s+)?join\b/i.test(bueno) ? 'FULL JOIN' : 'LEFT JOIN';
    return tr(`Faltan las filas que no tienen pareja en la otra tabla: un \`JOIN\` normal solo deja las que tienen pareja en las dos. ¿Has probado \`${tipo}\`?`, `The rows with no match in the other table are missing: a plain \`JOIN\` only keeps the ones with a match in both. Have you tried \`${tipo}\`?`);
  }
  // LEFT JOIN conserva la tabla del FROM: si el alumno ha empezado por la otra, hay que decírselo.
  const orden = usa(entera, 'from') ? ['', ''] : [`, con \`${entera}\` en el \`FROM\``, `, with \`${entera}\` in the \`FROM\``];
  return tr(`Faltan las filas de \`${entera}\` que no tienen pareja en \`${otra}\`: un \`JOIN\` normal solo deja las que tienen pareja en las dos tablas. ¿Has probado \`LEFT JOIN\`${orden[0]}?`, `The rows of \`${entera}\` with no match in \`${otra}\` are missing: a plain \`JOIN\` only keeps the ones with a match in both tables. Have you tried \`LEFT JOIN\`${orden[1]}?`);
}

// Sobran o faltan grupos y la solución los filtra con HAVING: ¿el fallo está ahí, en el WHERE o en los dos?
function pistaHaving(sql, solucion, sobran) {
  const suyo = clausulas(solucion, 'having')[0], mio = clausulas(sql, 'having')[0];
  if (!suyo) return null;
  const otroWhere = clausulas(sql, 'where').join() !== clausulas(solucion, 'where').join();
  const yWhere = otroWhere ? tr(' Revisa también el `WHERE`, que quita filas antes de agrupar.', ' Check the `WHERE` too: it removes rows before grouping.') : '';
  if (!mio) {
    // Con más SELECT que la solución, puede que filtre los grupos desde fuera, con un WHERE: también vale.
    const selects = (t) => quitarTextos(t).match(/\bselect\b/gi)?.length ?? 0;
    if (!sobran || !/\bgroup\s+by\b/i.test(quitarTextos(sql)) || selects(sql) > selects(solucion)) return null;
    return tr('Salen grupos que no tocan: falta filtrarlos. Las condiciones sobre un `COUNT`, un `SUM` o un `AVG` van en el `HAVING`, después del `GROUP BY`.', 'Some groups should not be there: you still have to filter them. Conditions on a `COUNT`, a `SUM` or an `AVG` go in the `HAVING`, after the `GROUP BY`.') + yWhere;
  }
  // COUNT(*) >= 51 y COUNT(*) > 50 son lo mismo: si solo cambia la forma de escribirlo, el fallo no está en el HAVING.
  const a = comparacion(mio), b = comparacion(suyo);
  const igual = (c, texto) => (c && /^count\(/.test(c.que) && Number.isInteger(c.n) ? `${c.que}${c.signo[0]}${c.signo[1] ? c.n + (c.signo[0] === '>' ? -1 : 1) : c.n}` : texto);
  if (igual(a, mio) === igual(b, suyo)) return null;
  if (a && b && a.que === b.que && a.n === b.n && a.signo[0] === b.signo[0]) {
    const [con, sin] = [`\`${a.signo[0]}= ${a.n}\``, `\`${a.signo[0]} ${a.n}\``];
    return tr(`Revisa el \`HAVING\`: ¿el límite entra o no? ${con} incluye el ${a.n} y ${sin} no.`, `Check the \`HAVING\`: is the limit itself included or not? ${con} includes ${a.n} and ${sin} doesn't.`) + yWhere;
  }
  return (sobran
    ? tr('Revisa el `HAVING`: está dejando pasar grupos que no tocan. Mira la función, el signo y el límite.', "Check the `HAVING`: it's letting through groups it shouldn't. Look at the function, the sign and the limit.")
    : tr('Revisa el `HAVING`: deja fuera grupos que sí tocan. Mira la función, el signo y el límite.', 'Check the `HAVING`: it leaves out groups that should be there. Look at the function, the sign and the limit.')) + yWhere;
}

// Lo que va detrás de cada WHERE (o de cada HAVING), escrito siempre igual para poder compararlo: en minúsculas,
// sin espacios, comentarios ni alias de tabla, y con COUNT(1) como COUNT(*). Los textos van en números: así no confunden.
function clausulas(sql, nombre) {
  const t = sql.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (x) => (x[0] === "'" ? `'${[...x].map((l) => l.codePointAt(0)).join('_')}'` : ' ')).toLowerCase();
  return [...t.matchAll(new RegExp(`\\b${nombre}\\b`, 'g'))].map((m) => {
    const resto = t.slice(m.index + nombre.length);
    let nivel = 0, fin = 0;
    for (; fin < resto.length; fin++) {
      if (resto[fin] === '(') nivel++;
      else if (resto[fin] === ')' && --nivel < 0) break;
      else if (!nivel && (resto[fin] === ';' || /^\b(group|having|order|limit|union|window)\b/.test(resto.slice(fin)) && !/\w/.test(resto[fin - 1] ?? ' '))) break;
    }
    return resto.slice(0, fin).replace(/\b[a-z_]\w*\.(?=\w)/g, '').replace(/\s+/g, ' ').replace(/ ?([^\w' ]) ?/g, '$1').replace(/\bcount\(1\)/g, 'count(*)').trim();
  });
}
// 'count(*)>50' → { que: 'count(*)', signo: '>', n: 50 }. También al revés ('50<count(*)'). Si es otra cosa, null.
function comparacion(texto) {
  const m = texto.match(/^([a-z]+\([^<>=]*\))([<>]=?)(\d+(?:\.\d+)?)$/);
  if (m) return { que: m[1], signo: m[2], n: Number(m[3]) };
  const r = texto.match(/^(\d+(?:\.\d+)?)([<>]=?)([a-z]+\([^<>=]*\))$/);
  return r && { que: r[3], signo: (r[2][0] === '<' ? '>' : '<') + r[2].slice(1), n: Number(r[1]) };
}

// Cuando el resultado no dice qué falla, solo queda una pista general. Entonces se mira qué lleva la solución que no lleva la consulta del alumno.
const PISTA_COLUMNA = () => tr('Busca la primera fila que no coincide y sigue ese valor hacia atrás: ¿de qué columna o cálculo sale, y con qué filas?', 'Find the first row that doesn\'t match and trace that value back: which column or calculation does it come from, and which rows go into it?');
const PISTA_SOBRAN = () => tr('En rojo, las filas que sobran. Elige una y compárala con el enunciado: ¿por qué no debería salir?', 'The extra rows are in red. Pick one and compare it with the question: why shouldn\'t it be there?');
const PISTA_CALCULO = () => tr('Revisa el cálculo de esa columna: la función (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), la columna que va dentro y el filtro del `WHERE`.', 'Check how that column is calculated: the function (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`), the column inside it and the `WHERE` filter.');
const PISTAS_GENERALES = () => [PISTA_COLUMNA(), PISTA_CALCULO()];
const PISTA_PARTITION = () => tr('Estás comparando filas de grupos distintos: la primera de un grupo mira la última de otro. Añade `PARTITION BY` dentro del `OVER`, antes del `ORDER BY`.', 'You are comparing rows from different groups: the first row of one group looks at the last row of another. Add `PARTITION BY` inside the `OVER`, before the `ORDER BY`.');
function pistaSegunSolucion(sql, solucion) {
  const mio = quitarTextos(sql), bueno = quitarTextos(solucion ?? '');
  const veces = (texto, patron) => (texto.match(patron) ?? []).length;
  if ([mio, bueno].every((t) => /\b(lag|lead)\s*\(/i.test(t)) && /\bpartition\s+by\b/i.test(bueno) && !/\bpartition\s+by\b/i.test(mio)) return PISTA_PARTITION();
  if (/\bcount\s*\(\s*(?!distinct\b)/i.test(mio) && veces(mio, /\bdistinct\b/gi) < veces(bueno, /\bcount\s*\(\s*distinct\b/gi)) {
    return tr('¿Cuentas filas o cosas **distintas**? `COUNT(columna)` cuenta todas las filas, aunque el valor se repita. Para contar cada valor una sola vez, usa `COUNT(DISTINCT columna)`, en **todos** los sitios donde haga falta.', 'Are you counting rows or **distinct** things? `COUNT(column)` counts every row, even if the value is repeated. To count each value only once, use `COUNT(DISTINCT column)`, **everywhere** you need it.');
  }
  // El envío va una vez por pedido. Si el mismo SELECT que lo suma lee también las líneas, se repite en cada producto.
  const envioRepetido = (texto) => texto.split(/\bselect\b/i).some((t) => /\bsum\s*\((?:[^()]|\([^()]*\))*\bfreight\b/i.test(t) && /\border_details\b/i.test(t));
  if (envioRepetido(mio) && !envioRepetido(bueno)) {
    return tr('¿Sumas `freight` después de unir con `order_details`? El envío es uno por pedido, y ahí se **repite** en cada producto. Junta antes las líneas en una fila por pedido: una CTE con `GROUP BY order_id`.', 'Are you adding up `freight` after joining with `order_details`? There is one shipping cost per order, and there it is **repeated** for each product. First gather the lines into one row per order: a CTE with `GROUP BY order_id`.');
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
const valorTexto = (v) => (v === null || v === undefined ? tr('`NULL` (vacío)', '`NULL` (empty)') : `**${v}**`);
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
  if (faltaRedondear(u, x)) return tr(`Es el valor bueno, pero sin redondear: usa \`ROUND(…, ${decimales(x)})\`.`, `It's the right value, but not rounded: use \`ROUND(…, ${decimales(x)})\`.`);
  if (u === null || u === undefined) return tr('Sale vacío (`NULL`): ninguna fila cumple el filtro, o la columna que resumes solo tiene nulos.', 'It comes out empty (`NULL`): no row meets the filter, or the column you are summarising only has nulls.');
  if (esNumero(u) && esNumero(x)) {
    return Number(u) > Number(x)
      ? tr('Sale de más. ¿Te falta un filtro en el `WHERE`? Si cuentas valores distintos, ¿falta el `DISTINCT`?', "It's too high. Are you missing a filter in the `WHERE`? If you're counting different values, is the `DISTINCT` missing?")
      : tr('Sale de menos. ¿Sobra algún filtro en el `WHERE`? Recuerda que `COUNT(columna)` no cuenta los nulos.', "It's too low. Is there a filter too many in the `WHERE`? Remember that `COUNT(column)` doesn't count nulls.");
  }
  return tr('Revisa qué función usas (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) y sobre qué columna.', 'Check which function you use (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) and on which column.');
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
    return { ok: false, mensaje: tr('Tu código no devuelve ninguna tabla.', "Your code doesn't return a table."), detalle: tr('¿Falta el `SELECT`?', 'Is the `SELECT` missing?') };
  }

  if (nu !== ne) {
    const usaAsterisco = /select\s+(distinct\s+)?\*/i.test(quitarTextos(sql));
    return {
      ok: false,
      mensaje: tr(`Tu consulta devuelve ${plural(nu, 'columna', 'columnas')} y ${ne === 1 ? 'se pide' : 'se piden'} ${ne}: ${lista(esperado.columnas)}.`, `Your query returns ${plural(nu, 'column', 'columns')} and you were asked for ${ne}: ${lista(esperado.columnas)}.`),
      detalle: nu > ne
        ? (usaAsterisco ? tr('Con `SELECT *` salen todas las columnas: escribe solo las que pide el enunciado, separadas por comas.', '`SELECT *` returns every column: write only the ones the question asks for, separated by commas.')
          : tr('Te sobran columnas en el `SELECT`.', 'You have too many columns in the `SELECT`.'))
        : tr('Te faltan columnas en el `SELECT`. Recuerda separarlas con comas.', 'You are missing columns in the `SELECT`. Remember to separate them with commas.'),
      marcas: marcarFilas(usuario, esperado, emparejarPorPosicion(usuario, esperado)),
    };
  }

  // Emparejar columnas por su contenido (así da igual el alias o el orden en el SELECT).
  const pareja = fu === fe ? emparejarPorContenido(usuario, esperado) : null;

  if (fu !== fe) {
    const marcas = marcarFilas(usuario, esperado, emparejarPorPosicion(usuario, esperado));
    if (fu === 0) {
      return { ok: false, marcas, mensaje: tr(`Tu consulta no devuelve ninguna fila y deberían salir ${fe}.`, `Your query returns no rows and there should be ${fe}.`),
        detalle: tr('Suele pasar cuando el valor del filtro no está escrito igual que en la tabla: mayúsculas, tildes o espacios. Mira los datos reales en el panel de tablas.', "This usually happens when the value in the filter isn't written the same way as in the table: capitals, accents or spaces. Look at the real data in the tables panel.") };
    }
    let detalle = fu > fe
      ? PISTA_SOBRAN()
      : tr('El filtro es demasiado estricto: deja fuera filas que sí tocan. En naranja, las filas que faltan.', 'The filter is too strict: it leaves out rows that should be there. The missing rows are in orange.');
    // Se pide un solo resultado (un total, una media…) y salen muchas filas.
    if (fe === 1 && fu > 1) {
      const limpio = quitarTextos(sql);
      if (!AGREGADO.test(limpio)) detalle = tr('Se pide un solo resultado (un total, una media…). ¿Te falta una función de agregado como `COUNT(*)`, `SUM(…)` o `AVG(…)`? Resume todas las filas en una.', 'You were asked for a single result (a total, an average…). Are you missing an aggregate function such as `COUNT(*)`, `SUM(…)` or `AVG(…)`? It sums up all the rows in one.');
      else if (/group\s+by/i.test(limpio)) detalle = tr('Se pide un solo resultado para todas las filas juntas: ¿sobra el `GROUP BY`?', "You were asked for a single result for all the rows together: is the `GROUP BY` one step too many?");
    } else if (usaCase(sql) && /group\s+by/i.test(quitarTextos(sql)) && fe <= 10) {
      // Segmentar con CASE + GROUP BY: sale un grupo por cada etiqueta distinta.
      detalle = tr(`Con \`GROUP BY\` sale una fila por cada etiqueta distinta del \`CASE\`, y se esperan ${fe}. Revisa que las etiquetas estén escritas igual que en el enunciado y las condiciones de los \`WHEN\`. ¿Agrupas por el alias del \`CASE\` y no por la columna original?`, `With \`GROUP BY\` you get one row for each different label in the \`CASE\`, and there should be ${fe}. Check that the labels are written as in the question, and check the \`WHEN\` conditions. Are you grouping by the alias of the \`CASE\` and not by the original column?`);
    }
    if (fu < fe && /\brow_number\s*\(/i.test(quitarTextos(sql))) { // ranking (tema 13)
      detalle = tr('`ROW_NUMBER` da un número **distinto** a cada fila, aunque empaten: si después te quedas con los primeros, alguna fila empatada se queda fuera. Si los empates tienen que entrar, usa `RANK` o `DENSE_RANK`. Si no es eso, revisa el filtro.', "`ROW_NUMBER` gives each row a **different** number, even when they tie: if you then keep the first ones, a tied row gets left out. If ties should be included, use `RANK` or `DENSE_RANK`. If that isn't it, check the filter.");
    }
    detalle = pistaUnion(usuario, esperado, sql) ?? detalle;
    return {
      ok: false, marcas, detalle,
      mensaje: tr(`Tu consulta devuelve ${plural(fu, 'fila', 'filas')} y ${fe === 1 ? 'debería salir 1' : `deberían ser ${fe}`}: ${fu > fe ? (fu - fe === 1 ? 'sobra 1' : `sobran ${fu - fe}`) : (fe - fu === 1 ? 'falta 1' : `faltan ${fe - fu}`)}.`, `Your query returns ${plural(fu, 'row', 'rows')} and there should be ${fe}: ${Math.abs(fu - fe)} ${fu > fe ? 'too many' : 'missing'}.`),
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
        return { ok: false, marcas, mensaje: tr(`Tu consulta da ${valorTexto(u)} y debería dar ${valorTexto(x)}.`, `Your query gives ${valorTexto(u)} and it should give ${valorTexto(x)}.`), detalle: pistaValor(u, x) };
      }
      return {
        ok: false, marcas,
        mensaje: tr(`La fila es correcta en parte: ${sinPareja.length === 1 ? `la columna ${lista(nombres)} no tiene el valor esperado` : `las columnas ${lista(nombres)} no tienen el valor esperado`}.`, `The row is partly right: ${sinPareja.length === 1 ? `the column ${lista(nombres)} doesn't have the expected value` : `the columns ${lista(nombres)} don't have the expected values`}.`),
        detalle: sinRedondear
          ? tr(`\`${esperado.columnas[sinRedondear[0]]}\` tiene el valor bueno, pero sin redondear: usa \`ROUND(…, ${decimales(esperado.filas[0][sinRedondear[0]])})\`.`, `\`${esperado.columnas[sinRedondear[0]]}\` has the right value, but not rounded: use \`ROUND(…, ${decimales(esperado.filas[0][sinRedondear[0]])})\`.`)
          : PISTA_CALCULO(),
      };
    }
    const completa = completarPareja(pareja, usuario, esperado);
    // Toda la columna tiene el valor bueno, pero con más decimales de los que se piden.
    const sinRedondear = sinPareja.find((j) => completa[j] !== null && completa[j] !== undefined && soloFaltaRedondear(usuario, esperado, completa[j], j));
    // ¿Alguna otra columna de números sale bien? (lo usa la pista del CASE)
    const otraCuentaBien = pareja.some((p, k) => p !== null && esperado.filas.every((f) => esNumero(f[k])));
    const entera = quitarTextos(sql).includes('/') ? sinPareja.find((j) => completa[j] !== null && completa[j] !== undefined && divisionEntera(usuario, esperado, completa[j], j)) : undefined;
    const etiquetas = sinRedondear !== undefined
      ? tr(`\`${esperado.columnas[sinRedondear]}\` tiene los valores buenos, pero sin redondear: usa \`ROUND(…, ${decimalesColumna(esperado, sinRedondear)})\`.`, `\`${esperado.columnas[sinRedondear]}\` has the right values, but not rounded: use \`ROUND(…, ${decimalesColumna(esperado, sinRedondear)})\`.`)
      : entera !== undefined
        ? tr(`En \`${esperado.columnas[entera]}\` faltan los decimales: entre dos números enteros, PostgreSQL los quita al dividir. Multiplica antes por \`1.0\` (o por \`100.0\`, si es un porcentaje).`, `The decimals are missing in \`${esperado.columnas[entera]}\`: when you divide two whole numbers, PostgreSQL drops them. Multiply by \`1.0\` first (or by \`100.0\`, if it's a percentage).`)
      : sinPareja.map((j) => (usaCase(sql) ? pistaEtiquetas(usuario, esperado, completa[j], j, sql, otraCuentaBien) : null)
      ?? pistaRanking(usuario, esperado, completa[j], j, sql)
      ?? pistaVentana(usuario, esperado, completa[j], j, sql)).find(Boolean);
    return {
      ok: false, marcas,
      mensaje: sinPareja.length === 1
        ? tr(`El número de filas es correcto, pero la columna ${lista(nombres)} no tiene los datos esperados.`, `The number of rows is right, but the column ${lista(nombres)} doesn't have the expected data.`)
        : tr(`El número de filas es correcto, pero las columnas ${lista(nombres)} no tienen los datos esperados.`, `The number of rows is right, but the columns ${lista(nombres)} don't have the expected data.`),
      detalle: etiquetas ?? PISTA_COLUMNA(),
    };
  }

  const reordenadas = usuario.filas.map((f) => pareja.map((i) => f[i]));
  const marcas = marcarFilas(usuario, esperado, pareja);
  if (marcas.usuario.some(Boolean)) {
    return { ok: false, marcas, mensaje: tr('Las columnas y el número de filas son correctos, pero algunas filas no coinciden.', "The columns and the number of rows are right, but some rows don't match."),
      detalle: usaCase(sql) ? PISTA_ORDEN_WHEN()
        : usaRanking(sql) ? tr('Los puestos existen, pero algunos están en la fila que no toca. Revisa el `ORDER BY` de **dentro** del `OVER`: la columna, y si el puesto 1 es para el valor más alto (`DESC`) o para el más bajo (`ASC`).', 'The positions exist, but some are on the wrong row. Check the `ORDER BY` **inside** the `OVER`: the column, and whether position 1 is for the highest value (`DESC`) or the lowest (`ASC`).')
          : tr('Revisa el filtro: se cuelan unas filas y faltan otras.', 'Check the filter: some rows slip in and others are missing.') };
  }
  if (ordenImporta && reordenadas.some((f, k) => claveFila(f) !== claveFila(esperado.filas[k]))) {
    return { ok: false, marcas, mensaje: tr('Los datos son correctos, pero el orden de las filas no.', "The data is right, but the order of the rows isn't."),
      detalle: tr('Revisa el `ORDER BY`: la columna por la que ordenas y si es `ASC` (de menor a mayor) o `DESC`.', "Check the `ORDER BY`: the column you sort by and whether it's `ASC` (lowest to highest) or `DESC`.") };
  }
  // Los datos están todos, pero con los nombres cruzados: por ejemplo, LAG y LEAD cambiados (tema 14).
  const cruzadas = esperado.columnas.filter((nombre, j) => {
    const i = usuario.columnas.findIndex((c) => c.toLowerCase() === nombre.toLowerCase());
    return i >= 0 && i !== pareja[j] && firmaColumna(usuario.filas, i) !== firmaColumna(esperado.filas, j);
  });
  if (cruzadas.length > 1) {
    return { ok: false, marcas, mensaje: tr(`Las columnas ${lista(cruzadas)} están cambiadas entre sí.`, `The columns ${lista(cruzadas)} are swapped.`),
      detalle: tr('Los datos son los que se piden, pero cada nombre está en la columna que no le toca.', 'The data is what you were asked for, but each name is on the wrong column.')
        + (/\b(lag|lead)\s*\(/i.test(quitarTextos(sql)) ? tr(' Recuerda: `LAG` mira la fila **anterior** y `LEAD`, la **siguiente**.', ' Remember: `LAG` looks at the **previous** row and `LEAD` at the **next** one.') : tr(' Revisa los alias (`AS`).', ' Check the aliases (`AS`).')) };
  }
  return { ok: true, mensaje: tr('¡Correcto!', 'Correct!'), marcas };
}

// ---------- UNION en vez de UNION ALL, o al revés (tema 10) ----------
// Se mira si la única diferencia son las filas repetidas: las distintas de un lado son tantas como todas las del otro.
function pistaUnion(usuario, esperado, sql) {
  const limpio = quitarTextos(sql);
  const distintas = (filas) => new Set(filas.map(claveFila)).size;
  const fu = usuario.filas.length, fe = esperado.filas.length;
  if (fu > fe && /\bunion\s+all\b/i.test(limpio) && distintas(usuario.filas) === fe) {
    return tr('Hay filas **repetidas**: `UNION ALL` las deja todas. Para que cada una salga una sola vez, usa `UNION` (sin `ALL`).', 'There are **repeated** rows: `UNION ALL` keeps them all. To get each one only once, use `UNION` (without `ALL`).');
  }
  if (fu < fe && /\bunion\b(?!\s+all\b)/i.test(limpio) && distintas(esperado.filas) === fu) {
    return tr('`UNION` ha quitado las filas **repetidas**, y aquí hacen falta todas: usa `UNION ALL`.', '`UNION` has removed the **repeated** rows, and here you need them all: use `UNION ALL`.');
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
    return tr(`Tu ranking es uno solo para toda la tabla y llega hasta el puesto ${Math.max(...puestosU)}. Aquí tiene que **volver a empezar en 1** en cada grupo: añade \`PARTITION BY\` dentro del \`OVER\`, antes del \`ORDER BY\`.`, `Yours is a single ranking for the whole table and it goes up to position ${Math.max(...puestosU)}. Here it has to **start again at 1** in each group: add \`PARTITION BY\` inside the \`OVER\`, before the \`ORDER BY\`.`);
  }
  if (conParticion && primeros(puestosU) > primeros(puestosE)) {
    return tr('Tu ranking vuelve a empezar en 1 más veces de las que toca. Revisa la columna del `PARTITION BY`, o quítalo si se pide un único ranking.', 'Your ranking starts again at 1 more times than it should. Check the column in the `PARTITION BY`, or remove it if you were asked for a single ranking.');
  }
  return tr('Los puestos no coinciden. Si hay empates, revisa la función: `ROW_NUMBER` nunca repite puesto, `RANK` lo repite y después **salta**, y `DENSE_RANK` lo repite y **no salta**. Revisa también el `ORDER BY` de dentro del `OVER`.', "The positions don't match. If there are ties, check the function: `ROW_NUMBER` never repeats a position, `RANK` repeats it and then **skips**, and `DENSE_RANK` repeats it and **doesn't skip**. Check the `ORDER BY` inside the `OVER` too.");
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
      return PISTA_PARTITION();
    }
    if (conParticion && vacios(valoresU) > vacios(valoresE)) {
      return tr('Salen más huecos (`NULL`) de los que tocan: tu ventana vuelve a empezar demasiadas veces. Revisa la columna del `PARTITION BY`, o quítalo si hay que mirar la fila anterior de toda la tabla.', 'You get more gaps (`NULL`) than you should: your window starts again too many times. Check the column in the `PARTITION BY`, or remove it if you need the previous row of the whole table.');
    }
    return tr('Si es la columna de la ventana: `LAG` trae la fila **anterior** y `LEAD`, la **siguiente**, según el `ORDER BY` de dentro del `OVER`. Revisa la función, ese orden y el `PARTITION BY`.', "If it's the window column: `LAG` brings the **previous** row and `LEAD` the **next** one, following the `ORDER BY` inside the `OVER`. Check the function, that order and the `PARTITION BY`.");
  }
  if (/\blast_value\s*\(/i.test(limpio) && conOrden) {
    return tr('`LAST_VALUE` con `ORDER BY` solo mira **hasta la fila actual**, así que devuelve su propio valor. Usa `FIRST_VALUE` con el orden al revés (`DESC`).', '`LAST_VALUE` with `ORDER BY` only looks **up to the current row**, so it returns its own value. Use `FIRST_VALUE` with the order reversed (`DESC`).');
  }
  const distintos = (vs) => new Set(vs.map(claveValor)).size;
  if (conOrden && distintos(valoresU) > distintos(valoresE)) {
    return tr('Con un `ORDER BY` dentro del `OVER`, la función **acumula** fila a fila. Aquí se pide el resultado del grupo entero: quita ese `ORDER BY`.', 'With an `ORDER BY` inside the `OVER`, the function **accumulates** row by row. Here you need the result for the whole group: remove that `ORDER BY`.');
  }
  if (!conOrden && distintos(valoresU) < distintos(valoresE)) {
    return tr('Tu ventana da el total del grupo, repetido en cada fila. Si se pide un **acumulado**, añade `ORDER BY` dentro del `OVER`.', 'Your window gives the group total, repeated on every row. If you were asked for a **running total**, add `ORDER BY` inside the `OVER`.');
  }
  // Dos filas que empatan en el ORDER BY de la ventana se suman a la vez: el mismo acumulado sale repetido.
  if (conOrden && distintos(valoresU) < distintos(valoresE)) {
    return tr('Hay filas con el **mismo** acumulado: empatan en el `ORDER BY` de dentro del `OVER`, y la ventana las suma a la vez. Añade ahí la columna que las distingue (por ejemplo, el año) o, si cada grupo lleva su propia cuenta, un `PARTITION BY`.', 'Some rows have the **same** running total: they tie in the `ORDER BY` inside the `OVER`, and the window adds them at the same time. Add the column that tells them apart (the year, for example) or, if each group keeps its own count, a `PARTITION BY`.');
  }
  return tr('Si es la columna de la ventana, revisa lo que hay dentro del `OVER`: con `ORDER BY`, la función **acumula** hasta esa fila; sin él, da el total. `PARTITION BY` dice en qué grupos vuelve a empezar.', "If it's the window column, check what's inside the `OVER`: with `ORDER BY`, the function **accumulates** up to that row; without it, it gives the total. `PARTITION BY` says in which groups it starts again.");
}

// ¿La columna que se llama así sale de una ventana? Busca `OVER( … )` y mira el primer alias que viene detrás.
const esDeVentana = (sql, columna) => [...quitarTextos(sql).matchAll(/\bover\s*\((?:[^()]|\([^()]*\))*\)(?:(?!\bas\b)[\s\S])*?\bas\s+(\w+)/gi)]
  .some(([, alias]) => alias.toLowerCase() === String(columna).toLowerCase());

// ---------- Pistas para las columnas de etiquetas (CASE WHEN, tema 8) ----------
const usaCase = (sql) => /\bcase\b/i.test(quitarTextos(sql));
const PISTA_ORDEN_WHEN = () => tr('Las etiquetas son las buenas, pero algunas filas llevan la que no toca. Revisa las condiciones de los `WHEN` y su **orden**: el `CASE` se queda con el **primer** `WHEN` que se cumple.', 'The labels are right, but some rows have the wrong one. Check the `WHEN` conditions and their **order**: `CASE` keeps the **first** `WHEN` that is met.');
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
      return tr('`COUNT` cuenta **todas** las filas que no están vacías, y el `0` del `ELSE` no está vacío: así cuentas todas. Usa `SUM(CASE WHEN … THEN 1 ELSE 0 END)`, o quita el `ELSE` del `COUNT`.', "`COUNT` counts **every** row that isn't empty, and the `0` in the `ELSE` isn't empty: that way you count them all. Use `SUM(CASE WHEN … THEN 1 ELSE 0 END)`, or remove the `ELSE` from the `COUNT`.");
    }
    if (esDeVentana(sql, usuario.columnas[i])) return null; // la explica pistaVentana
    // ¿El CASE pone etiquetas (THEN 'Alto') o solo cuenta (THEN 1 ELSE 0)? Si cuenta, o si otra cuenta de esos
    // mismos grupos ya sale bien, el fallo no está en los WHEN: está en qué filas entran o en la división.
    if (!/\bthen\s+'/i.test(sql) || otraCuentaBien) {
      return tr('Esta cuenta no sale. Revisa dos cosas: qué filas deja pasar el `WHERE` (`COUNT(*)` las cuenta **todas**) y, si es un porcentaje, qué va arriba y **entre qué total** divides.', "This count doesn't work out. Check two things: which rows the `WHERE` lets through (`COUNT(*)` counts them **all**) and, if it's a percentage, what goes on top and **which total** you divide by.");
    }
    return tr('Los números no coinciden: alguna fila cae en un segmento que no le toca. Revisa las condiciones de los `WHEN` (`BETWEEN` incluye los dos extremos) y su **orden**: el `CASE` se queda con el **primer** `WHEN` que se cumple.', "The numbers don't match: some row falls into the wrong segment. Check the `WHEN` conditions (`BETWEEN` includes both ends) and their **order**: `CASE` keeps the **first** `WHEN` that is met.");
  }
  if (valoresE.length > 8 || valoresU.length > 8) return null; // no es una columna de etiquetas
  if (valoresE.every((v) => typeof v === 'boolean' || v === null) && valoresU.some((v) => typeof v === 'string' && /^(true|false)$/i.test(v))) {
    return tr("Has escrito `'True'` / `'False'` entre comillas: así son textos. Para un verdadero/falso, escríbelos **sin comillas**: `THEN True ELSE False`.", "You've written `'True'` / `'False'` in quotes: that makes them text. For a true/false value, write them **without quotes**: `THEN True ELSE False`.");
  }
  if (valoresU.includes(null) && !valoresE.includes(null)) {
    return tr('Algunas filas salen vacías (`NULL`): no cumplen ningún `WHEN` y no hay `ELSE`. Añade el `ELSE` o revisa las condiciones.', 'Some rows come out empty (`NULL`): they meet no `WHEN` and there is no `ELSE`. Add the `ELSE` or check the conditions.');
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
        return tr(`Falta ${sinWhen.length === 1 ? 'la etiqueta' : 'las etiquetas'} ${sinWhen.map(verValor).join(', ')}: añade su \`WHEN … THEN ${verValor(sinWhen[0]).slice(1, -1)}\` al \`CASE\`.`, `${sinWhen.length === 1 ? 'This label is missing:' : 'These labels are missing:'} ${sinWhen.map(verValor).join(', ')}. Add its \`WHEN … THEN ${verValor(sinWhen[0]).slice(1, -1)}\` to the \`CASE\`.`);
      }
      return tr(`Ninguna fila lleva ${faltan.length === 1 ? 'la etiqueta' : 'las etiquetas'} ${faltan.map(verValor).join(', ')}: su \`WHEN\` nunca llega a cumplirse. ¿Hay un \`WHEN\` anterior que ya se queda con esas filas? El \`CASE\` se queda con el **primero** que se cumple: ve del más exigente al menos.`, `No row has the ${faltan.length === 1 ? 'label' : 'labels'} ${faltan.map(verValor).join(', ')}: its \`WHEN\` is never met. Is there an earlier \`WHEN\` that already takes those rows? \`CASE\` keeps the **first** one that is met: go from the strictest to the loosest.`);
    }
    return tr(`Las etiquetas no son las que se piden: tu columna tiene ${valoresU.map(verValor).join(', ')} y se esperan ${valoresE.map(verValor).join(', ')}. `, `The labels aren't the ones you were asked for: your column has ${valoresU.map(verValor).join(', ')} and it should have ${valoresE.map(verValor).join(', ')}. `)
      + (casi ? tr('Cambian mayúsculas, tildes o espacios: tienen que estar escritas **exactamente** igual.', 'The capitals, accents or spaces are different: they have to be written **exactly** the same.') : tr('Escríbelas exactamente como en el enunciado.', 'Write them exactly as in the question.'));
  }
  return PISTA_ORDEN_WHEN();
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

const mensajeOriginal = (msg) => `${tr('Mensaje original:', 'Original message:')} \`${msg}\``;

// El tipo de dato, en palabras (en español o en inglés).
function tipoEnEspanol(tipo) {
  if (/char|text/.test(tipo)) return tr('un texto', 'text');
  if (/int|numeric|real|double|decimal/.test(tipo)) return tr('un número', 'a number');
  if (/date|time/.test(tipo)) return tr('una fecha', 'a date');
  if (tipo === 'boolean') return tr('un verdadero/falso', 'a true/false value');
  if (tipo === 'unknown') return tr('un valor entre comillas', 'a value in quotes');
  return tr(`un dato de tipo \`${tipo}\``, `a value of type \`${tipo}\``);
}

// Errores de escritura dentro de un CASE (tema 8). Devuelve [título, texto] o null.
function errorDelCase(sql, pos, cerca) {
  const limpio = quitarTextos(sql);
  const antes = quitarTextos(pos ? sql.slice(0, pos - 1) : sql);
  const cuenta = (texto, palabra) => (texto.match(new RegExp(`\\b${palabra}\\b`, 'gi')) || []).length;
  if (/\belse\s+if\b/i.test(limpio)) {
    return [tr('En SQL no existe `ELSE IF`', 'There is no `ELSE IF` in SQL'), tr('Cada condición nueva es otro `WHEN … THEN …` dentro del mismo `CASE`, y el `ELSE` va solo al final: `CASE WHEN a THEN … WHEN b THEN … ELSE … END`.', 'Each new condition is another `WHEN … THEN …` inside the same `CASE`, and `ELSE` only goes at the end: `CASE WHEN a THEN … WHEN b THEN … ELSE … END`.')];
  }
  if (!/\bcase\b/i.test(limpio)) {
    if (/\bif\b/i.test(antes)) return [tr('En SQL no hay `IF`: se usa `CASE WHEN`', 'There is no `IF` in SQL: use `CASE WHEN`'), tr('Se escribe `CASE WHEN condición THEN valor ELSE otro_valor END AS nombre`.', 'You write `CASE WHEN condition THEN value ELSE other_value END AS name`.')];
    return null;
  }
  // El trozo desde el último CASE hasta donde PostgreSQL se ha perdido.
  const ultimoCase = [...antes.matchAll(/\bcase\b/gi)].pop();
  const tramo = ultimoCase ? antes.slice(ultimoCase.index) : '';
  if (ultimoCase && !/\bend\b/i.test(tramo)) {
    if (cerca === ',' && /\bwhen\b/i.test(tramo)) {
      return [tr('Entre los `WHEN` no van comas', 'No commas between the `WHEN`s'), tr('Los `WHEN` de un `CASE` se escriben uno detrás de otro, sin comas: `CASE WHEN a THEN … WHEN b THEN … END`. La coma va después del `END AS nombre`, si sigue otra columna.', "The `WHEN`s in a `CASE` go one after another, without commas: `CASE WHEN a THEN … WHEN b THEN … END`. The comma goes after `END AS name`, if there's another column next.")];
    }
    if (!/\bwhen\b/i.test(tramo) && /^then$/i.test(cerca)) {
      return [tr('Falta `WHEN` después de `CASE`', '`WHEN` is missing after `CASE`'), tr('Cada condición empieza con `WHEN`: `CASE WHEN units_in_stock = 0 THEN …`.', 'Each condition starts with `WHEN`: `CASE WHEN units_in_stock = 0 THEN …`.')];
    }
    if (cuenta(tramo, 'when') > cuenta(tramo, 'then')) {
      return [tr('A un `WHEN` le falta su `THEN`', 'A `WHEN` is missing its `THEN`'), tr('Cada condición va seguida de `THEN` y del valor que toca: `WHEN unit_price >= 50 THEN \'Caro\'`.', "Each condition is followed by `THEN` and its value: `WHEN unit_price >= 50 THEN 'Caro'`.")];
    }
  }
  if (cuenta(limpio, 'case') > cuenta(limpio, 'end')) {
    return [tr('Falta el `END` del `CASE`', 'The `END` of the `CASE` is missing'), tr('Todo `CASE` se cierra con `END`, justo antes del alias: `CASE WHEN … THEN … ELSE … END AS nombre`.', 'Every `CASE` closes with `END`, just before the alias: `CASE WHEN … THEN … ELSE … END AS name`.')];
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
    return [tr('Falta el `AS` de la CTE', "The CTE's `AS` is missing"), tr('Entre el nombre y el paréntesis va `AS`: `WITH pedidos_cliente AS (SELECT …)`.', '`AS` goes between the name and the bracket: `WITH pedidos_cliente AS (SELECT …)`.')];
  }
  if (abiertos !== 0) return null;
  if (/^with$/i.test(cerca) && /[,)]$/.test(antes)) {
    return [tr('`WITH` se escribe una sola vez', '`WITH` is written only once'), tr('Va solo delante de la **primera** CTE. Las demás se separan con una coma: `WITH a AS (…), b AS (…) SELECT …`.', 'It only goes before the **first** CTE. The others are separated with a comma: `WITH a AS (…), b AS (…) SELECT …`.')];
  }
  if (esSelect && antes.endsWith(',')) {
    return [tr('Sobra la coma antes de la consulta final', "There's an extra comma before the final query"), tr('Las comas separan una CTE de otra. Detrás de la **última** no va coma: `WITH a AS (…), b AS (…) SELECT …`.', 'Commas separate one CTE from the next. There is no comma after the **last** one: `WITH a AS (…), b AS (…) SELECT …`.')];
  }
  if (esSelect && /\bas$/i.test(antes)) {
    return [tr('La consulta de la CTE va entre paréntesis', "The CTE's query goes in brackets"), tr('Los paréntesis marcan dónde empieza y dónde acaba: `WITH pedidos_cliente AS (SELECT …) SELECT …`.', 'The brackets show where it starts and ends: `WITH pedidos_cliente AS (SELECT …) SELECT …`.')];
  }
  if (antes.endsWith(')') && /^[a-z_][\wÀ-ÿ]*\s*(?:\([^()]*\)\s*)?as\s*\(/i.test(resto)) {
    return [tr(`Falta una coma antes de la CTE \`${cerca}\``, `There's a comma missing before the CTE \`${cerca}\``), tr('Entre una CTE y la siguiente va una coma, justo después del paréntesis: `WITH a AS (…), b AS (…) SELECT …`.', 'A comma goes between one CTE and the next, right after the bracket: `WITH a AS (…), b AS (…) SELECT …`.')];
  }
  if ((cerca === '' || cerca === ';') && antes.endsWith(')') && w.final === w.texto.length) {
    return [tr('Falta la consulta final', 'The final query is missing'), tr(`Una CTE solo **prepara** una tabla; no enseña nada. Después del último paréntesis escribe el \`SELECT\` que la usa: \`SELECT * FROM ${w.nombres.at(-1) ?? 'nombre'}\`.`, `A CTE only **prepares** a table; it doesn't show anything. After the last bracket, write the \`SELECT\` that uses it: \`SELECT * FROM ${w.nombres.at(-1) ?? 'name'}\`.`)];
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
    return [tr(`La consulta final no ve \`${columna}\``, `The final query can't see \`${columna}\``),
      tr(`\`${columna}\` se crea dentro de una CTE, pero tiene que llegar hasta aquí. ¿Has puesto esa CTE en el \`FROM\` o en un \`JOIN\`? Si \`${columna}\` viene de una CTE anterior, ¿está también en el \`SELECT\` de la última?`, `\`${columna}\` is created inside a CTE, but it has to reach this point. Have you put that CTE in the \`FROM\` or in a \`JOIN\`? If \`${columna}\` comes from an earlier CTE, is it also in the \`SELECT\` of the last one?`)];
  }
  if (existeEnTabla) {
    return [tr(`\`${columna}\` no sale de la CTE`, `\`${columna}\` doesn't come out of the CTE`),
      tr(`La consulta final solo ve las columnas que están en el \`SELECT\` **de la CTE**. Añade \`${columna}\` a ese \`SELECT\` (y a su \`GROUP BY\`, si lo tiene).`, `The final query only sees the columns in the **CTE's** \`SELECT\`. Add \`${columna}\` to that \`SELECT\` (and to its \`GROUP BY\`, if it has one).`)];
  }
  const sugerida = parecido(columna, w.alias);
  return sugerida ? [tr(`La columna \`${columna}\` no existe`, `The column \`${columna}\` doesn't exist`), tr(`¿Querías decir \`${sugerida}\`? Es como la has llamado en la CTE.`, `Did you mean \`${sugerida}\`? That's what you called it in the CTE.`)] : null;
}

// ---------- Funciones de ventana (temas 13 y 14) ----------
const VENTANA_EN_FILTRO = (clausula, sql) => (usaRanking(sql)
  ? [tr(`Un ranking no se puede filtrar en el \`${clausula}\``, `You can't filter a ranking in the \`${clausula}\``),
    tr(`El \`${clausula}\` se calcula **antes** que las funciones de ventana: en ese momento todavía no hay puestos. Haz dos pasos: calcula el ranking en una CTE y filtra fuera, \`WITH ranking AS (SELECT …, RANK() OVER(…) AS puesto FROM …) SELECT * FROM ranking WHERE puesto <= 3\`.`, `The \`${clausula}\` is worked out **before** the window functions: at that point there are no positions yet. Do it in two steps: work out the ranking in a CTE and filter outside, \`WITH ranking AS (SELECT …, RANK() OVER(…) AS puesto FROM …) SELECT * FROM ranking WHERE puesto <= 3\`.`)]
  : [tr(`Una función de ventana no se puede filtrar en el \`${clausula}\``, `You can't filter a window function in the \`${clausula}\``),
    tr(`El \`${clausula}\` se calcula **antes** que las ventanas: en ese momento la columna todavía no tiene valor. Haz dos pasos: calcúlala en una CTE y filtra fuera, \`WITH calculo AS (SELECT …, LAG(importe) OVER(…) AS anterior FROM …) SELECT * FROM calculo WHERE anterior > 100\`.`, `The \`${clausula}\` is worked out **before** the windows: at that point the column has no value yet. Do it in two steps: work it out in a CTE and filter outside, \`WITH calculo AS (SELECT …, LAG(importe) OVER(…) AS anterior FROM …) SELECT * FROM calculo WHERE anterior > 100\`.`)]);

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
    return [tr(`\`${alias}\` es un alias: dentro del \`OVER\` no se puede usar`, `\`${alias}\` is an alias: you can't use it inside the \`OVER\``),
      tr(`Los alias del \`SELECT\` todavía no existen cuando se calcula la ventana. Repite el cálculo, \`OVER(ORDER BY COUNT(*) DESC)\`, o calcula \`${alias}\` antes, en una CTE.`, `The aliases in the \`SELECT\` don't exist yet when the window is worked out. Repeat the calculation, \`OVER(ORDER BY COUNT(*) DESC)\`, or work out \`${alias}\` first, in a CTE.`)];
  }
  return null;
}

// ---------- Crear y cambiar tablas (tema 15) ----------
// `clave = valor`, a partir del detalle de PostgreSQL: Key (a, b)=(1, 2) …
const claveDelDetalle = (detalle = '') => {
  const m = detalle.match(/Key \((.+?)\)=\((.+?)\)/);
  if (!m) return null;
  const valores = m[2].split(', ');
  return m[1].split(', ').map((c, i) => `${c.replace(/"/g, '')} = ${valores[i]}`).join(tr(' y ', ' and '));
};
const TIPOS = ['INT', 'INTEGER', 'SMALLINT', 'VARCHAR', 'TEXT', 'DATE', 'DECIMAL', 'NUMERIC', 'BOOLEAN', 'TIMESTAMP', 'REAL'];

// Devuelve [título, texto] o null.
function errorDeTablas(e, sql, pos) {
  const msg = e.message ?? '', limpio = quitarTextos(sql);
  const antes = quitarTextos(sql.slice(0, Math.max(0, pos - 1))).trimEnd();
  const clave = claveDelDetalle(e.detail);
  const varias = / (y|and) /.test(clave ?? ''); // la clave son varias columnas juntas
  let m;
  if (/^(22P02|42804|42883)$/.test(e.code) && /\bupdate\b[^;]*?\bset\b(?:(?!\bwhere\b)[^;])*\band\b/i.test(limpio)) {
    return [tr('En el `SET`, las columnas se separan con comas', 'In `SET`, columns are separated with commas'), tr('El `AND` es para juntar condiciones en el `WHERE`. Para cambiar varias columnas a la vez: `SET ciudad = \'Cádiz\', puntuacion = \'88-80\'`.', "`AND` is for joining conditions in the `WHERE`. To change several columns at once: `SET ciudad = 'Cádiz', puntuacion = '88-80'`.")];
  }
  switch (e.code) {
    case '23502':
      m = msg.match(/column "([^"]+)" of relation "([^"]+)"/);
      return [tr(`\`${m?.[1]}\` no puede quedarse vacía`, `\`${m?.[1]}\` can't be left empty`),
        tr(`En \`${m?.[2]}\` esa columna es \`NOT NULL\`: cada fila tiene que traer el dato. Si tu \`INSERT\` lleva la lista de columnas, ¿está \`${m?.[1]}\` en ella?`, `In \`${m?.[2]}\` that column is \`NOT NULL\`: every row has to bring the value. If your \`INSERT\` has a list of columns, is \`${m?.[1]}\` in it?`)];
    case '23505':
      return [clave ? tr(`Ya hay una fila con \`${clave}\``, `There is already a row with \`${clave}\``) : tr('Esa clave ya existe', 'That key already exists'),
        tr(`La clave primaria${e.table ? ` de \`${e.table}\`` : ''} no se puede repetir. Usa otro valor. Y si ese dato **sí** tendría que poder repetirse, es que la clave primaria no es la adecuada: ${varias ? 'quizá cada fila necesita su propio número' : 'quizá hacen falta dos columnas juntas'}.`, `The primary key${e.table ? ` of \`${e.table}\`` : ''} can't be repeated. Use another value. And if that value **should** be allowed to repeat, then it isn't the right primary key: ${varias ? 'maybe each row needs its own number' : 'maybe you need two columns together'}.`)];
    case '23503':
      if ((m = (e.detail ?? '').match(/still referenced from table "([^"]+)"/) ?? msg.match(/^update or delete .* on table "([^"]+)"$/))) {
        return [tr(`No se puede borrar: \`${m[1]}\` todavía usa esa fila`, `It can't be deleted: \`${m[1]}\` still uses that row`),
          tr(`Hay filas de \`${m[1]}\` que apuntan${clave ? ` a \`${clave}\`` : ' a ella'} con su clave foránea, y se quedarían colgando. Borra (o cambia) primero esas filas y, después, esta.`, `Some rows in \`${m[1]}\` point to ${clave ? `\`${clave}\`` : 'it'} with their foreign key, and they'd be left hanging. Delete (or change) those rows first and then this one.`)];
      }
      m = (e.detail ?? '').match(/not present in table "([^"]+)"/);
      return [tr(`\`${clave ?? 'Ese valor'}\` no existe en \`${m?.[1] ?? 'la otra tabla'}\``, `\`${clave ?? 'That value'}\` doesn't exist in \`${m?.[1] ?? 'the other table'}\``),
        tr(`Una clave foránea solo puede apuntar a una fila que **ya está** en \`${m?.[1] ?? 'la otra tabla'}\`. Revisa el número, o inserta antes esa fila.`, `A foreign key can only point to a row that is **already** in \`${m?.[1] ?? 'the other table'}\`. Check the number, or insert that row first.`)];
    case '42P07':
      m = msg.match(/relation "([^"]+)"/);
      return [tr(`La tabla \`${m?.[1]}\` ya existe`, `The table \`${m?.[1]}\` already exists`), tr('O es una de las que ya trae la base (míralas en el botón **Tablas**), o la creas dos veces en tu código.', "Either it's one that comes with the database (look at them with the **Tables** button), or you create it twice in your code.")];
    case '42701':
      m = msg.match(/column "([^"]+)"/);
      return [tr(`La columna \`${m?.[1]}\` está dos veces`, `The column \`${m?.[1]}\` is there twice`), tr('En una tabla no puede haber dos columnas con el mismo nombre. Si ya existe, no hace falta añadirla.', "A table can't have two columns with the same name. If it already exists, there's no need to add it.")];
    case '42P16':
      return /multiple primary keys/.test(msg)
        ? [tr('Una tabla solo tiene una clave primaria', 'A table has only one primary key'), tr('Si la forman dos columnas **juntas**, quita los dos `PRIMARY KEY` y pon uno en una línea al final: `PRIMARY KEY (columna1, columna2)`.', "If it's made of two columns **together**, remove both `PRIMARY KEY`s and put one on a line at the end: `PRIMARY KEY (column1, column2)`.")] : null;
    case '42830':
      return [tr('La clave foránea tiene que apuntar a una clave primaria', 'The foreign key has to point to a primary key'), tr('En `REFERENCES tabla(columna)`, esa columna tiene que ser la `PRIMARY KEY` de la otra tabla: así se sabe a qué fila exacta se refiere.', "In `REFERENCES table(column)`, that column has to be the other table's `PRIMARY KEY`: that's how it knows exactly which row it refers to.")];
    case '2BP01': case '0A000':
      if (!/depend|foreign key/.test(msg)) return null;
      m = `${msg} ${e.detail ?? ''}`.match(/on table (\w+) depends|Table "([^"]+)" references/);
      return [tr('Otra tabla depende de esta', 'Another table depends on this one'), tr(`${m ? `\`${m[1] ?? m[2]}\` tiene` : 'Hay otra tabla con'} una clave foránea que apunta aquí. Borra primero la que apunta y, después, esta.`, `${m ? `\`${m[1] ?? m[2]}\` has` : 'Another table has'} a foreign key that points here. Drop the one that points first, and then this one.`)];
    case '22001':
      m = msg.match(/varying\((\d+)\)/);
      return [tr('Ese texto no cabe en la columna', "That text doesn't fit in the column"), m ? tr(`La columna es \`VARCHAR(${m[1]})\`: admite ${m[1]} caracteres como máximo. Acorta el texto o crea la columna más ancha.`, `The column is \`VARCHAR(${m[1]})\`: it takes ${m[1]} characters at most. Shorten the text or create a wider column.`) : mensajeOriginal(msg)];
    case '25001':
      return [tr('`CREATE DATABASE` y `DROP DATABASE` no van en la app', "`CREATE DATABASE` and `DROP DATABASE` don't work in the app"), tr('Aquí la base de datos ya está creada: empieza directamente por las tablas, con `CREATE TABLE`.', 'Here the database already exists: start straight away with the tables, using `CREATE TABLE`.')];
    case '42704': {
      m = msg.match(/type "([^"]+)" does not exist/);
      if (!m) return null;
      const sug = parecido(m[1], TIPOS);
      return [tr(`El tipo \`${m[1]}\` no existe`, `The type \`${m[1]}\` doesn't exist`), sug ? tr(`¿Querías decir \`${sug}\`?`, `Did you mean \`${sug}\`?`) : tr('Los más usados son `INT`, `VARCHAR(100)`, `DATE`, `DECIMAL(10,2)` y `BOOLEAN`.', 'The most common ones are `INT`, `VARCHAR(100)`, `DATE`, `DECIMAL(10,2)` and `BOOLEAN`.')];
    }
    case '42804':
      if (/argument of WHERE must be type boolean/.test(msg)) return [tr('Al `WHERE` le falta la comparación', 'The `WHERE` is missing its comparison'), tr('Una columna sola no dice qué filas quieres: escribe la condición entera, `WHERE pk_id_debate = 1`.', "A column on its own doesn't say which rows you want: write the whole condition, `WHERE pk_id_debate = 1`.")];
      m = msg.match(/column "([^"]+)" is of type (.+) but expression is of type (.+)$/);
      return m ? [tr(`\`${m[1]}\` guarda otro tipo de dato`, `\`${m[1]}\` stores a different type of data`), tr(`Esa columna es ${tipoEnEspanol(m[2])} y le das ${tipoEnEspanol(m[3])}. ¿Están los valores en el mismo orden que las columnas?`, `That column is ${tipoEnEspanol(m[2])} and you're giving it ${tipoEnEspanol(m[3])}. Are the values in the same order as the columns?`)] : null;
    case '42703':
      m = msg.match(/column "([^"]+)" referenced in foreign key constraint/);
      return m ? [tr(`La columna \`${m[1]}\` todavía no está en la tabla`, `The column \`${m[1]}\` isn't in the table yet`), tr(`\`FOREIGN KEY (${m[1]})\` no crea la columna, solo la conecta. Escríbela antes, con su tipo: \`${m[1]} INT NOT NULL\`.`, `\`FOREIGN KEY (${m[1]})\` doesn't create the column, it only connects it. Write it first, with its type: \`${m[1]} INT NOT NULL\`.`)] : null;
    case '42P01': {
      const nombre = msg.match(/relation "([^"]+)" does not exist/)?.[1];
      if (nombre && new RegExp(`\\bdrop\\s+table\\s+(if\\s+exists\\s+)?${nombre}\\b`, 'i').test(antes)) {
        return [tr(`\`${nombre}\` ya no existe: la has borrado más arriba`, `\`${nombre}\` no longer exists: you dropped it further up`), tr('Después de un `DROP TABLE`, la tabla desaparece entera. Si solo querías quitar filas, usa `DELETE FROM … WHERE …`.', 'After a `DROP TABLE`, the whole table disappears. If you only wanted to remove rows, use `DELETE FROM … WHERE …`.')];
      }
      return nombre && new RegExp(`\\bcreate\\s+table\\s+${nombre}\\b`, 'i').test(limpio)
        ? [tr(`\`${nombre}\` todavía no existe en ese punto`, `\`${nombre}\` doesn't exist yet at that point`), tr(`La creas más abajo, pero el código va de arriba abajo. Sube su \`CREATE TABLE\`: primero las tablas a las que se apunta y, después, las que llevan la clave foránea.`, `You create it further down, but code runs from top to bottom. Move its \`CREATE TABLE\` up: first the tables that others point to and then the ones with the foreign key.`)] : null;
    }
    case '42601': {
      if (/INSERT has more expressions/.test(msg)) return [tr('Hay más valores que columnas', 'There are more values than columns'), tr('Cada fila del `VALUES` trae un valor por columna, en el mismo orden. Cuenta los de cada paréntesis.', 'Each row in `VALUES` brings one value per column, in the same order. Count the ones in each bracket.')];
      if (/INSERT has more target columns/.test(msg)) return [tr('Hay más columnas que valores', 'There are more columns than values'), tr('Has puesto más columnas en la lista que valores en cada paréntesis. Quita la que sobra o escribe su valor.', "You've put more columns in the list than values in each bracket. Remove the extra one or write its value.")];
      const cerca = msg.match(/at or near "([^"]*)"/)?.[1] ?? '';
      const sentencia = antes.split(';').pop();
      if (/^\s*create\s+table\b[^(]*\(/i.test(sentencia)) {
        if (cerca === ')' && sentencia.endsWith(',')) return [tr('Sobra la coma antes de `)`', "There's an extra comma before `)`"), tr('Las líneas del `CREATE TABLE` se separan con comas, pero detrás de la **última** no va ninguna.', 'The lines in `CREATE TABLE` are separated with commas, but there is none after the **last** one.')];
        m = sentencia.match(/[(,]\s*(\w+)$/); // una columna a la que solo se le ha escrito el nombre
        if (m && /^(not|primary|null)$/i.test(cerca)) return [tr(`A \`${m[1]}\` le falta el tipo de dato`, `\`${m[1]}\` is missing its data type`), tr(`Cada columna lleva nombre, tipo y, después, las condiciones: \`${m[1]} INT ${/^primary$/i.test(cerca) ? 'PRIMARY KEY' : 'NOT NULL'}\`.`, `Each column has a name, a type and then its conditions: \`${m[1]} INT ${/^primary$/i.test(cerca) ? 'PRIMARY KEY' : 'NOT NULL'}\`.`)];
        const malEscrita = cerca.length > 3 && parecido(cerca, PALABRAS_CLAVE); // PRIMERY KEY: lo explica el mensaje general
        if (/^[a-z_]\w*$/i.test(cerca) && !/[,(]$/.test(sentencia) && (!malEscrita || malEscrita === cerca.toUpperCase())) {
          return [tr(`¿Falta una coma antes de \`${cerca}\`?`, `Is there a comma missing before \`${cerca}\`?`), tr('Dentro del `CREATE TABLE`, cada línea acaba en coma, menos la última: `nombre VARCHAR(100) NOT NULL,`.', 'Inside `CREATE TABLE`, every line ends with a comma except the last: `nombre VARCHAR(100) NOT NULL,`.')];
        }
      }
      if (cerca === '*' && /^\s*delete$/i.test(sentencia)) return [tr('El `DELETE` va sin `*`', '`DELETE` goes without `*`'), tr('Siempre borra filas enteras, así que no se le dicen columnas: `DELETE FROM tabla WHERE …`.', "It always deletes whole rows, so you don't tell it any columns: `DELETE FROM table WHERE …`.")];
      if (cerca === '(' && /\bvalues\b[\s\S]*\)$/i.test(sentencia)) return [tr('Falta una coma entre las filas', "There's a comma missing between the rows"), tr('En el `VALUES`, cada fila va entre paréntesis y se separan con comas: `VALUES (1, \'Ana\'), (2, \'Luis\')`.', "In `VALUES`, each row goes in brackets and they're separated with commas: `VALUES (1, 'Ana'), (2, 'Luis')`.")];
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
  const enLinea = linea && sql.trim().includes('\n') ? tr(` (línea ${linea})`, ` (line ${linea})`) : '';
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
        return r(tr(`\`${valor}\` no es una columna`, `\`${valor}\` isn't a column`),
          tr(`Si querías escribir un texto, va entre **comillas simples**: \`'${valor}'\`. Las comillas dobles y las palabras sin comillas son para nombres de columnas.`, `If you meant to write text, it goes in **single quotes**: \`'${valor}'\`. Double quotes and words without quotes are for column names.`));
      }
      // Un alias del SELECT usado en el WHERE o en el HAVING (se calculan antes que los alias).
      const limpio = quitarTextos(sql);
      const esAlias = new RegExp(`\\bas\\s+"?${corto.replace(/[^\wÀ-ÿ]/g, '')}"?(\\s|,|$)`, 'i').test(limpio);
      const clausula = [...quitarTextos(sql.slice(0, Math.max(0, pos - 1))).matchAll(/\b(where|having|group\s+by|order\s+by|select)\b/gi)].pop()?.[1].toUpperCase();
      const deVentana = aliasConVentana(sql, pos, corto, clausula); // tema 13
      if (deVentana) return r(...deVentana);
      if (esAlias && (clausula === 'WHERE' || clausula === 'HAVING')) {
        return r(tr(`\`${corto}\` es un alias del SELECT: en el ${clausula} no se puede usar`, `\`${corto}\` is an alias from the SELECT: you can't use it in the ${clausula}`),
          tr(`El \`${clausula}\` se calcula **antes** que los alias del \`SELECT\`, así que todavía no existen. Repite el cálculo entero: por ejemplo, \`${clausula} COUNT(*) > 5\` en vez de \`${clausula} ${corto} > 5\`.`, `The \`${clausula}\` is worked out **before** the aliases in the \`SELECT\`, so they don't exist yet. Repeat the whole calculation: for example, \`${clausula} COUNT(*) > 5\` instead of \`${clausula} ${corto} > 5\`.`));
      }
      // La columna está bien escrita y existe en la tabla, pero la subconsulta del FROM no la devuelve (tema 11).
      if (sugerida?.toLowerCase() === corto.toLowerCase() && /\b(from|join)\s*\(\s*select\b/i.test(limpio)) {
        return r(tr(`\`${corto}\` no sale de la subconsulta`, `\`${corto}\` doesn't come out of the subquery`),
          tr(`Desde fuera solo se ven las columnas que están en el \`SELECT\` **de dentro**. Añade \`${corto}\` a ese \`SELECT\` (y a su \`GROUP BY\`, si lo tiene), o usa el alias que le has puesto dentro.`, `From outside you only see the columns in the **inner** \`SELECT\`. Add \`${corto}\` to that \`SELECT\` (and to its \`GROUP BY\`, if it has one), or use the alias you gave it inside.`));
      }
      const disponibles = deLaConsulta.length
        ? tr(` Columnas de ${deLaConsulta.map((t) => `\`${t}\``).join(' y ')}: ${lista(columnasDe(deLaConsulta))}.`, ` Columns in ${deLaConsulta.map((t) => `\`${t}\``).join(' and ')}: ${lista(columnasDe(deLaConsulta))}.`) : '';
      // En la consulta final de un WITH, los nombres creados en las CTE también son columnas posibles (tema 12).
      const deLasCte = conWith && pos - 1 >= conWith.final && conWith.alias.length ? tr(` En las CTE has creado: ${lista(conWith.alias)}.`, ` In the CTEs you've created: ${lista(conWith.alias)}.`) : '';
      return r(tr(`La columna \`${corto}\` no existe`, `The column \`${corto}\` doesn't exist`),
        (sugerida ? tr(`¿Querías decir \`${sugerida}\`?`, `Did you mean \`${sugerida}\`?`) : tr('Revisa cómo está escrita.', "Check how it's written.")) + deLasCte + disponibles);
    }
    case '42P01': { // la tabla no existe (o un alias mal usado)
      // JOINs (tema 9): la tabla tiene alias y se usa su nombre (orders.order_id con FROM orders O).
      if ((m = msg.match(/invalid reference to FROM-clause entry for table "([^"]+)"/))) {
        const alias = quitarTextos(sql).match(new RegExp(`\\b${m[1]}\\s+(?:as\\s+)?(?!on\\b|where\\b|join\\b|left\\b|right\\b|inner\\b|full\\b|cross\\b)(\\w+)`, 'i'))?.[1];
        return r(tr(`Has puesto un alias a \`${m[1]}\`: úsalo`, `You gave \`${m[1]}\` an alias: use it`),
          tr(`En el \`FROM\` (o en el \`JOIN\`) llamas a \`${m[1]}\` ${alias ? `\`${alias}\`` : 'con un alias'}, y desde ese momento la tabla se nombra así: ${alias ? `\`${alias}.columna\`` : 'con el alias'}, no \`${m[1]}.columna\`.`, `In the \`FROM\` (or the \`JOIN\`) you call \`${m[1]}\` ${alias ? `\`${alias}\`` : 'by an alias'}, and from then on that's the table's name: ${alias ? `\`${alias}.column\`` : 'use the alias'}, not \`${m[1]}.column\`.`));
      }
      // Un alias que no está en el FROM ni en ningún JOIN (X.company_name).
      if ((m = msg.match(/missing FROM-clause entry for table "([^"]+)"/))) {
        const alias = [...quitarTextos(sql).matchAll(/\b(?:from|join)\s+(\w+)(?:\s+(?:as\s+)?(?!on\b|where\b|join\b|left\b|right\b|inner\b|full\b|cross\b|group\b|order\b|limit\b|using\b)(\w+))?/gi)]
          .map((x) => x[2] ?? x[1]);
        const escrito = sql.match(new RegExp(`\\b(${m[1]})\\.`, 'i'))?.[1] ?? m[1];
        return r(tr(`\`${escrito}\` no es ninguna tabla ni alias de la consulta`, `\`${escrito}\` isn't a table or an alias in this query`),
          tr(`Delante del punto va una tabla del \`FROM\` o de un \`JOIN\`, o su alias.${alias.length ? ` En esta consulta: ${lista(alias)}.` : ''} ¿Falta el \`JOIN\` de esa tabla, o el alias está escrito distinto?`, `Before the dot goes a table from the \`FROM\` or a \`JOIN\`, or its alias.${alias.length ? ` In this query: ${lista(alias)}.` : ''} Is that table's \`JOIN\` missing, or is the alias written differently?`));
      }
      m = msg.match(/relation "([^"]+)" does not exist/);
      const nombre = (m?.[1] ?? original).split('.').pop();
      // CTE (tema 12): usada antes de crearla o desde otra consulta, o con el nombre mal escrito.
      const ctes = conWith?.nombres ?? [];
      if (ctes.some((n) => n.toLowerCase() === nombre.toLowerCase())) {
        return r(tr(`La CTE \`${nombre}\` todavía no existe en ese punto`, `The CTE \`${nombre}\` doesn't exist yet at that point`),
          tr(`Una CTE solo puede usar las que están escritas **antes** que ella: pon \`${nombre}\` más arriba. Y solo vale para su consulta: después de un \`;\` ya no existe.`, `A CTE can only use the ones written **before** it: move \`${nombre}\` further up. And it only works for its own query: after a \`;\` it no longer exists.`));
      }
      const sugerida = parecido(nombre, [...ctes, ...Object.keys(tablas)]);
      return r(tr(`La tabla \`${nombre}\` no existe`, `The table \`${nombre}\` doesn't exist`),
        (sugerida ? tr(`¿Querías decir \`${sugerida}\`? `, `Did you mean \`${sugerida}\`? `) : '') + (ctes.length ? tr(`Con \`WITH\` has creado: ${lista(ctes)}. `, `With \`WITH\` you've created: ${lista(ctes)}. `) : '') + tr(`Las tablas de esta base de datos son: ${lista(Object.keys(tablas))}.`, `The tables in this database are: ${lista(Object.keys(tablas))}.`));
    }
    case '42601': { // error de sintaxis
      // UNION con distinto número de columnas (tema 10).
      if (/each \w+ query must have the same number of columns/.test(msg)) {
        return r(tr('Las consultas del `UNION` no tienen el mismo número de columnas', "The queries in the `UNION` don't have the same number of columns"),
          tr('Cuenta las columnas de cada `SELECT`: tienen que ser las mismas y en el mismo orden, porque una lista va debajo de la otra. Si a una tabla le falta un dato, pon un texto fijo o `NULL` en su sitio.', 'Count the columns in each `SELECT`: they have to be the same ones in the same order, because one list goes under the other. If a table is missing a value, put a fixed text or `NULL` in its place.'));
      }
      // CTE (tema 12): comas, WITH repetido, falta el AS o la consulta final.
      const delWith = conWith && errorDelWith(conWith, pos, msg.match(/at or near "([^"]*)"/)?.[1] ?? '');
      if (delWith) return r(...delWith);
      // Subconsultas (tema 11): más de una columna donde va un valor o una lista, o sin paréntesis.
      if (/subquery (must return only one column|has too many columns)/.test(msg)) {
        return r(tr('La subconsulta tiene que devolver una sola columna', 'The subquery has to return a single column'),
          tr('Lo que comparas con `=`, `>` o `IN` es **una** columna, así que en el `SELECT` de dentro va solo esa: `WHERE supplier_id IN (SELECT supplier_id FROM suppliers)`.', 'What you compare with `=`, `>` or `IN` is **one** column, so the inner `SELECT` has only that one: `WHERE supplier_id IN (SELECT supplier_id FROM suppliers)`.'));
      }
      if (/at or near "select"/i.test(msg) && /([=<>]|\b(in|from|join))\s*$/i.test(quitarTextos(sql.slice(0, Math.max(0, pos - 1))))) {
        return r(tr('La subconsulta va entre paréntesis', 'The subquery goes in brackets'),
          tr('Un `SELECT` dentro de otro siempre lleva paréntesis, para que se calcule primero: `WHERE unit_price > (SELECT AVG(unit_price) FROM products)`.', "A `SELECT` inside another always has brackets, so that it's worked out first: `WHERE unit_price > (SELECT AVG(unit_price) FROM products)`."));
      }
      const delCase = errorDelCase(sql, pos, msg.match(/at or near "([^"]*)"/)?.[1] ?? '');
      if (delCase) return r(...delCase);
      // Un JOIN sin su ON (tema 9).
      const sinTextos = quitarTextos(sql);
      const joins = (sinTextos.match(/\bjoin\b/gi) ?? []).length - (sinTextos.match(/\bcross\s+join\b/gi) ?? []).length;
      if (joins > (sinTextos.match(/\b(on|using)\b/gi) ?? []).length) {
        return r(tr('Falta el `ON` del JOIN', "The JOIN's `ON` is missing"),
          tr('Cada `JOIN` lleva detrás su `ON` con la columna que une las dos tablas: `JOIN shippers S ON O.ship_via = S.shipper_id`. Sin `ON`, PostgreSQL no sabe qué fila de una tabla va con cuál de la otra. (Si de verdad quieres todas las combinaciones, es `CROSS JOIN`.)', "Each `JOIN` is followed by its `ON` with the column that links the two tables: `JOIN shippers S ON O.ship_via = S.shipper_id`. Without `ON`, PostgreSQL doesn't know which row of one table goes with which row of the other. (If you really want every combination, that's `CROSS JOIN`.)"));
      }
      if (/at end of input/.test(msg)) {
        return r(tr('La consulta está incompleta', 'The query is incomplete'), tr('Falta algo al final: ¿un valor después de `=`, una columna después de `WHERE` o cerrar un paréntesis o unas comillas?', 'Something is missing at the end: a value after `=`, a column after `WHERE`, or a closing bracket or quote?'));
      }
      m = msg.match(/at or near "([^"]*)"/);
      const cerca = m?.[1] ?? original;
      const antes = sql.slice(0, Math.max(0, pos - 1)).trimEnd();
      // Un ORDER BY o un LIMIT antes del UNION, sin paréntesis (tema 10).
      const previa = /^union$/i.test(cerca) && quitarTextos(antes).split(/\bunion\b/i).pop().match(/\b(order\s+by|limit)\b/i);
      if (previa) {
        const cual = previa[1].toUpperCase().replace(/\s+/g, ' ');
        return r(tr(`El \`${cual}\` no puede ir antes del \`UNION\``, `\`${cual}\` can't go before the \`UNION\``),
          tr(`En un \`UNION\`, el \`${cual}\` va **una sola vez, al final de todo**, y vale para la lista entera. Si esa consulta necesita el suyo (un top 3, por ejemplo), ponla entre paréntesis: \`(SELECT … ORDER BY … LIMIT 3) UNION ALL (SELECT …)\`.`, `In a \`UNION\`, \`${cual}\` goes **only once, at the very end**, and applies to the whole list. If that query needs its own (a top 3, for example), put it in brackets: \`(SELECT … ORDER BY … LIMIT 3) UNION ALL (SELECT …)\`.`));
      }
      const clave = /^[a-z]+$/i.test(cerca) ? parecido(cerca, PALABRAS_CLAVE) : null;
      if (clave && clave.toLowerCase() !== cerca.toLowerCase()) {
        return r(tr(`Error de escritura cerca de \`${cerca}\``, `Typing mistake near \`${cerca}\``), tr(`¿Querías escribir \`${clave}\`? Las palabras clave de SQL tienen que estar bien escritas.`, `Did you mean \`${clave}\`? SQL keywords have to be spelt correctly.`));
      }
      if (antes.endsWith(',')) {
        return r(tr(`Sobra una coma antes de \`${cerca}\``, `There's an extra comma before \`${cerca}\``), tr('Después de la última columna del `SELECT` no va coma.', "There's no comma after the last column in the `SELECT`."));
      }
      // Cláusulas fuera de orden: el WHERE después del GROUP BY, o el HAVING antes.
      if (/^where$/i.test(cerca) && /group\s+by/i.test(quitarTextos(antes))) {
        return r(tr('El `WHERE` va antes del `GROUP BY`', '`WHERE` goes before `GROUP BY`'),
          tr('El orden es `SELECT` … `FROM` … `WHERE` … `GROUP BY` … `HAVING` … `ORDER BY`. Si lo que quieres es filtrar **grupos** (por ejemplo, `COUNT(*) > 5`), usa `HAVING` después del `GROUP BY`.', 'The order is `SELECT` … `FROM` … `WHERE` … `GROUP BY` … `HAVING` … `ORDER BY`. If you want to filter **groups** (`COUNT(*) > 5`, for example), use `HAVING` after the `GROUP BY`.'));
      }
      if (/^group$/i.test(cerca) && /\bhaving\b/i.test(quitarTextos(antes))) {
        return r(tr('El `HAVING` va después del `GROUP BY`', '`HAVING` goes after `GROUP BY`'), tr('Primero se agrupa (`GROUP BY`) y después se filtran los grupos (`HAVING`).', 'First you group (`GROUP BY`) and then you filter the groups (`HAVING`).'));
      }
      if (/^from$/i.test(cerca) && /select\s*$/i.test(antes)) {
        return r(tr('Falta decir qué columnas quieres', "You haven't said which columns you want"), tr('Entre `SELECT` y `FROM` van las columnas (o `*` para todas).', 'The columns go between `SELECT` and `FROM` (or `*` for all of them).'));
      }
      return r(tr(`Error de escritura (sintaxis) cerca de \`${cerca}\``, `Typing mistake (syntax) near \`${cerca}\``),
        tr('PostgreSQL no entiende la consulta a partir de ahí. Revisa el orden (`SELECT` … `FROM` … `WHERE` …), las comas y las comillas.', "PostgreSQL doesn't understand the query from that point on. Check the order (`SELECT` … `FROM` … `WHERE` …), the commas and the quotes."));
    }
    case '42883': { // operador o función que no existe
      m = msg.match(/operator does not exist: (.+?) ([^\w\s]+) (.+)$/);
      if (m && ['==', '===', '=<', '=>', '!=='].includes(m[2])) {
        return r(tr(`\`${m[2]}\` no es un operador de SQL`, `\`${m[2]}\` isn't an SQL operator`),
          { '==': tr('En SQL el igual es un solo `=` (el `==` es de Python).', 'In SQL, equals is a single `=` (`==` is Python).'), '===': tr('En SQL el igual es un solo `=`.', 'In SQL, equals is a single `=`.'),
            '=<': tr('Menor o igual se escribe `<=`.', 'Less than or equal is written `<=`.'), '=>': tr('Mayor o igual se escribe `>=`.', 'Greater than or equal is written `>=`.'), '!==': tr('Distinto se escribe `<>`.', 'Not equal is written `<>`.') }[m[2]]);
      }
      if (m) {
        return r(tr('Estás comparando datos de tipos distintos', "You're comparing different types of data"),
          tr(`No se puede usar \`${m[2]}\` entre ${tipoEnEspanol(m[1])} y ${tipoEnEspanol(m[3])}. Los números van sin comillas (\`anio_estreno = 2010\`) y los textos con comillas simples (\`genero = 'Drama'\`).`, `You can't use \`${m[2]}\` between ${tipoEnEspanol(m[1])} and ${tipoEnEspanol(m[3])}. Numbers go without quotes (\`anio_estreno = 2010\`) and text in single quotes (\`genero = 'Drama'\`).`));
      }
      if (/function round\((real|double precision), integer\)/.test(msg)) {
        return r(tr('`ROUND` con decimales necesita un número NUMERIC', '`ROUND` with decimals needs a NUMERIC number'),
          tr('Esta columna es un número "real" (con decimales aproximados) y PostgreSQL no sabe redondearlo a N decimales. Conviértelo antes: `ROUND(CAST(x AS NUMERIC), 2)` o `ROUND(x::numeric, 2)`.', "This column is a \"real\" number (with approximate decimals) and PostgreSQL can't round it to N decimals. Convert it first: `ROUND(CAST(x AS NUMERIC), 2)` or `ROUND(x::numeric, 2)`."));
      }
      if ((m = msg.match(/function (if|iif)\(/i))) {
        return r(tr('En SQL no hay `IF()`: se usa `CASE WHEN`', 'There is no `IF()` in SQL: use `CASE WHEN`'),
          tr("`IF(condición, a, b)` es de Excel o de MySQL. En PostgreSQL se escribe `CASE WHEN condición THEN a ELSE b END` (tema 8).", '`IF(condition, a, b)` is from Excel or MySQL. In PostgreSQL you write `CASE WHEN condition THEN a ELSE b END` (topic 8).'));
      }
      const FUNCIONES = ['round', 'upper', 'lower', 'concat', 'date_part', 'age', 'count', 'sum', 'avg', 'min', 'max',
        'now', 'length', 'coalesce', 'extract', 'row_number', 'rank', 'dense_rank', 'lag', 'lead', 'first_value', 'last_value'];
      if ((m = msg.match(/function (\w+)\(/)) && !FUNCIONES.includes(m[1].toLowerCase())) {
        const sug = parecido(m[1], FUNCIONES);
        return r(tr(`La función \`${m[1]}\` no existe`, `The function \`${m[1]}\` doesn't exist`), sug ? tr(`¿Querías decir \`${sug.toUpperCase()}\`?`, `Did you mean \`${sug.toUpperCase()}\`?`) : tr('Revisa cómo está escrita: en PostgreSQL no hay ninguna función con ese nombre.', "Check how it's written: PostgreSQL has no function with that name."));
      }
      if ((m = msg.match(/function (\w+)\(([^)]*)\) does not exist/)) && m[2]) {
        return r(tr(`\`${m[1]}\` no acepta ese tipo de dato`, `\`${m[1]}\` doesn't accept that type of data`),
          tr(`Le estás pasando ${m[2].split(', ').map(tipoEnEspanol).join(' y ')}. Revisa los datos que le das o conviértelos con \`CAST(… AS tipo)\`.`, `You're giving it ${m[2].split(', ').map(tipoEnEspanol).join(' and ')}. Check the data you give it or convert it with \`CAST(… AS type)\`.`));
      }
      if ((m = msg.match(/function (lag|lead|first_value|last_value)\(\) does not exist/i))) { // tema 14
        const f = m[1].toUpperCase();
        return r(tr(`A \`${f}\` le falta la columna`, `\`${f}\` is missing its column`),
          tr(`No es como los rankings, que llevan los paréntesis vacíos: aquí hay que decir **qué** valor traer de la otra fila, \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`, `It isn't like rankings, which have empty brackets: here you have to say **which** value to bring from the other row, \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`));
      }
      m = msg.match(/function (\w+)\(/);
      return r(tr(`La función \`${m?.[1] ?? original}\` no existe`, `The function \`${m?.[1] ?? original}\` doesn't exist`), tr('O no existe con ese nombre, o no acepta ese tipo de dato. Revisa cómo está escrita.', "Either it doesn't exist with that name, or it doesn't accept that type of data. Check how it's written."));
    }
    case '21000': // una subconsulta que da varias filas donde solo cabe un valor (tema 11)
      return r(tr('La subconsulta devuelve varias filas y aquí solo cabe un valor', "The subquery returns several rows and there's only room for one value here"),
        tr('Con `=`, `>` o `<` se compara con **un** valor. Si quieres comparar con toda la lista, usa `IN (SELECT …)`. Si buscas un solo dato, resúmelo dentro con `MAX`, `MIN` o `AVG`. Para ver qué devuelve, ejecuta solo lo que hay entre los paréntesis.', "With `=`, `>` or `<` you compare with **one** value. If you want to compare with the whole list, use `IN (SELECT …)`. If you're after a single value, sum it up inside with `MAX`, `MIN` or `AVG`. To see what it returns, run just what's between the brackets."));
    case '42804': { // tipos que no encajan (por ejemplo, los resultados de un CASE)
      m = msg.match(/CASE types (.+) and (.+) cannot be matched/);
      if (m) {
        return r(tr('Los resultados del `CASE` son de tipos distintos', 'The results of the `CASE` are of different types'),
          tr(`Un \`THEN\` o el \`ELSE\` da ${tipoEnEspanol(m[2])} y otro da ${tipoEnEspanol(m[1])}. Todos los resultados de un \`CASE\` van en la misma columna, así que tienen que ser del mismo tipo: todo textos (entre comillas), todo números o todo \`True\`/\`False\`.`, `One \`THEN\` or the \`ELSE\` gives ${tipoEnEspanol(m[2])} and another gives ${tipoEnEspanol(m[1])}. All the results of a \`CASE\` go in the same column, so they have to be the same type: all text (in quotes), all numbers or all \`True\`/\`False\`.`));
      }
      m = msg.match(/UNION types (.+) and (.+) cannot be matched/); // tema 10
      if (m) {
        return r(tr('Las columnas del `UNION` son de tipos distintos', 'The columns in the `UNION` are of different types'),
          tr(`En la misma posición, una consulta tiene ${tipoEnEspanol(m[1])} y la otra ${tipoEnEspanol(m[2])}. Revisa que las columnas vayan en el mismo orden en los dos \`SELECT\`. Si el orden es el bueno, conviértelas: \`CAST(columna AS TEXT)\`.`, `In the same position, one query has ${tipoEnEspanol(m[1])} and the other has ${tipoEnEspanol(m[2])}. Check that the columns are in the same order in both \`SELECT\`s. If the order is right, convert them: \`CAST(column AS TEXT)\`.`));
      }
      return r(tr('Tipos de datos que no encajan', "Data types that don't fit"), mensajeOriginal(msg));
    }
    case '22P02': { // valor con formato incorrecto
      m = msg.match(/invalid input syntax for type (\w+(?: \w+)?): "([^"]*)"/);
      // En un CASE: un THEN da un número (o True/False) y otro, un texto: PostgreSQL intenta convertir el texto.
      if (m && /\bcase\b/i.test(quitarTextos(sql)) && new RegExp(`\\b(then|else)\\s*'${m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`, 'i').test(sql)) {
        return r(tr('Los resultados del `CASE` mezclan tipos', 'The results of the `CASE` mix types'),
          tr(`Un resultado es el texto \`'${m[2]}'\` y otro es ${tipoEnEspanol(m[1])}. Todos los \`THEN\` y el \`ELSE\` tienen que ser del mismo tipo: si uno es un texto, pon los demás también entre comillas (por ejemplo, \`ELSE 'No'\` en vez de \`ELSE 0\`).`, `One result is the text \`'${m[2]}'\` and another is ${tipoEnEspanol(m[1])}. Every \`THEN\` and the \`ELSE\` have to be the same type: if one is text, put the others in quotes too (for example, \`ELSE 'No'\` instead of \`ELSE 0\`).`));
      }
      // En un UNION: una etiqueta ('Total') en la columna donde la otra consulta tiene números (tema 10).
      const trozo = quitarTextos(sql.slice(0, Math.max(0, pos - 1))).split(/\bunion\b/i).pop();
      if (m && /\bunion\b/i.test(quitarTextos(sql)) && /\bselect\b/i.test(trozo) && !/\b(from|where)\b/i.test(trozo)) {
        return r(tr('Las columnas del `UNION` son de tipos distintos', 'The columns in the `UNION` are of different types'),
          tr(`\`'${m[2]}'\` es un texto, y en esa misma posición la otra consulta tiene ${tipoEnEspanol(m[1])}. Convierte la otra columna en texto, \`CAST(columna AS TEXT)\`, o revisa que las columnas vayan en el mismo orden.`, `\`'${m[2]}'\` is text, and in that same position the other query has ${tipoEnEspanol(m[1])}. Convert the other column to text, \`CAST(column AS TEXT)\`, or check that the columns are in the same order.`));
      }
      return r(tr('Valor con un formato incorrecto', 'Value in the wrong format'),
        m ? tr(`\`'${m[2]}'\` no es un valor válido de tipo \`${m[1]}\`. ${/integer|numeric|bigint|smallint|real|double/.test(m[1]) ? 'Esa columna guarda números: escríbelo sin comillas y sin letras.' : ''}`, `\`'${m[2]}'\` isn't a valid value of type \`${m[1]}\`. ${/integer|numeric|bigint|smallint|real|double/.test(m[1]) ? 'That column stores numbers: write it without quotes and without letters.' : ''}`) : msg);
    }
    case '22007': case '22008':
      return r(tr('Fecha con un formato incorrecto', 'Date in the wrong format'), tr("Las fechas se escriben entre comillas simples y como año-mes-día: `'1997-07-04'`.", "Dates are written in single quotes and as year-month-day: `'1997-07-04'`."));
    case '42803': { // GROUP BY y agregados mal colocados
      if (/aggregate functions are not allowed in WHERE/i.test(msg)) {
        return r(tr('No se puede usar una función de agregado en el WHERE', "You can't use an aggregate function in the WHERE"),
          tr('El `WHERE` filtra las filas **antes** de resumirlas: en ese momento aún no hay ningún total ni media. Para filtrar por el resultado de un agregado se usa `HAVING`, después del `GROUP BY` (tema 7). Y para comparar cada fila con una media o un máximo, una subconsulta: `WHERE precio > (SELECT AVG(precio) FROM tabla)` (tema 11).', "The `WHERE` filters the rows **before** summing them up: at that point there is no total or average yet. To filter by the result of an aggregate, use `HAVING`, after the `GROUP BY` (topic 7). And to compare each row with an average or a maximum, use a subquery: `WHERE price > (SELECT AVG(price) FROM table)` (topic 11)."));
      }
      m = msg.match(/column "([^"]+)" must appear in the GROUP BY/);
      const col = m?.[1].split('.').pop();
      return r(col ? tr(`\`${col}\` no puede ir suelta junto a una función de agregado`, `\`${col}\` can't stand on its own next to an aggregate function`) : tr('Una columna no puede ir suelta junto a una función de agregado', "A column can't stand on its own next to an aggregate function"),
        tr('Una función de agregado (`COUNT`, `SUM`, `AVG`…) resume muchas filas en una, y en esa fila no cabe una columna suelta (¿qué valor pondría?). Dos arreglos: quita esa columna del `SELECT`, o ponla en el `GROUP BY` para tener una fila por cada valor (tema 7).', 'An aggregate function (`COUNT`, `SUM`, `AVG`…) turns many rows into one, and a loose column has no place in that row (which value would it show?). Two fixes: remove that column from the `SELECT`, or put it in the `GROUP BY` to get one row for each value (topic 7).'));
    }
    case '42702': {
      m = msg.match(/column reference "([^"]+)" is ambiguous/);
      return r(tr(`La columna \`${m?.[1]}\` es ambigua`, `The column \`${m?.[1]}\` is ambiguous`), tr(`Está en más de una tabla de la consulta. Indica de cuál la quieres: \`tabla.${m?.[1]}\`.`, `It's in more than one table in the query. Say which one you want it from: \`table.${m?.[1]}\`.`));
    }
    case '42P20': // una función de ventana donde no puede ir (tema 13)
      m = msg.match(/window functions are not allowed in (WHERE|HAVING)/i);
      if (m) return r(...VENTANA_EN_FILTRO(m[1].toUpperCase(), sql));
      return r(tr('Una función de ventana no puede ir ahí', "A window function can't go there"), tr('Las funciones con `OVER(…)` solo van en el `SELECT` (o en el `ORDER BY` del final). Si necesitas agrupar o unir por su resultado, calcúlala antes en una CTE.', 'Functions with `OVER(…)` only go in the `SELECT` (or in the final `ORDER BY`). If you need to group or join by their result, work it out first in a CTE.'));
    case '42809': // RANK() sin OVER, o con una columna entre los paréntesis (tema 13)
      if ((m = msg.match(/window function (\w+) requires an OVER clause/))) {
        const f = m[1].toUpperCase();
        if (/^(LAG|LEAD|FIRST_VALUE|LAST_VALUE)$/.test(f)) { // tema 14
          return r(tr(`A \`${f}\` le falta el \`OVER\``, `\`${f}\` is missing its \`OVER\``),
            tr(`Para saber qué fila va antes y cuál después hace falta un orden, y eso se dice en el \`OVER\`: \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`, `To know which row comes before and which after, you need an order, and that goes in the \`OVER\`: \`${f}(importe) OVER(ORDER BY orden_fecha)\`.`));
        }
        return r(tr(`A \`${f}\` le falta el \`OVER\``, `\`${f}\` is missing its \`OVER\``),
          tr(`Un ranking necesita saber en qué orden van las filas, y eso se dice en el \`OVER\`: \`${f}() OVER(ORDER BY importe DESC)\`.`, `A ranking needs to know what order the rows are in, and that goes in the \`OVER\`: \`${f}() OVER(ORDER BY importe DESC)\`.`));
      }
      if ((m = msg.match(/ordered-set aggregate (rank|dense_rank)/))) {
        const f = m[1].toUpperCase();
        return r(tr(`Los paréntesis de \`${f}\` van vacíos`, `The brackets in \`${f}\` stay empty`),
          tr(`La columna por la que se ordena va en el \`OVER\`, no dentro de la función: \`${f}() OVER(ORDER BY columna DESC)\`.`, `The column you sort by goes in the \`OVER\`, not inside the function: \`${f}() OVER(ORDER BY column DESC)\`.`));
      }
      return r(tr('PostgreSQL ha devuelto un error', 'PostgreSQL returned an error'), mensajeOriginal(msg));
    case '22012':
      return r(tr('División entre cero', 'Division by zero'), tr('Alguna fila divide entre 0. Puedes evitarlo con `NULLIF(divisor, 0)`.', 'Some row divides by 0. You can avoid it with `NULLIF(divisor, 0)`.'));
    case '42P10': case '42P16': default:
      return r(tr('PostgreSQL ha devuelto un error', 'PostgreSQL returned an error'), mensajeOriginal(msg));
  }
}
