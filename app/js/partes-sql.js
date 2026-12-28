// Lee una consulta por partes (SELECT, JOIN, ON, WHERE, GROUP BY…) para comparar la del alumno con la solución
// y dar la pista de la parte que falla. No es un analizador completo de SQL: si algo no se entiende, no se compara.

const CLAVES = /(from|where|group by|having|order by|limit|offset|fetch|window|union|except|intersect|on|using|(?:natural )?(?:(?:left|right|full)(?: outer)? |inner |cross )?join)\b/y;

// Todo en minúsculas, sin comentarios y con un solo espacio. Los textos pasan a números: así no se confunden con código.
const limpiar = (sql) => sql.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (x) => (x[0] === "'" ? `'${[...x].map((l) => l.codePointAt(0)).join('_')}'` : ' '))
  .toLowerCase().replace(/\s+/g, ' ').trim();

// Una expresión escrita siempre igual: sin alias de tabla ni espacios de más, y con las subconsultas resumidas (se comparan aparte).
export const normal = (x) => {
  let t = '';
  for (let i = 0; i < x.length; i++) {
    if (/^\( ?select\b/.test(x.slice(i, i + 9))) { i = cierre(x, i); t += '(§)'; } else t += x[i];
  }
  return t.replace(/\b[a-z_]\w*\.(?=[\w"*])/g, '').replace(/ ?([^\w' ]) ?/g, '$1').replace(/!=/g, '<>').replace(/\bcount\(1\)/g, 'count(*)').trim();
};
function cierre(t, i) {
  let nivel = 0;
  for (; i < t.length; i++) {
    if (t[i] === '(') nivel++;
    else if (t[i] === ')' && --nivel === 0) return i;
  }
  return t.length;
}
// Corta por un separador (',' o ' and ') sin entrar en los paréntesis.
function cortar(t, separador) {
  const trozos = [''];
  for (let i = 0, nivel = 0; i < t.length; i++) {
    if (t[i] === '(') nivel++;
    else if (t[i] === ')') nivel--;
    if (!nivel && t.startsWith(separador, i)) { trozos.push(''); i += separador.length - 1; } else trozos[trozos.length - 1] += t[i];
  }
  return trozos.map((x) => x.trim()).filter(Boolean);
}
// Las condiciones de un WHERE o de un ON, una a una. Con un OR no se separan: ahí importa cómo van juntas.
function condiciones(t) {
  if (cortar(t, ' or ').length > 1) return [normal(t)];
  return cortar(t.replace(/\bbetween (\S+|.+?\)) and /g, 'between $1 ~ '), ' and ').flatMap((c) => {
    const n = normal(c), m = n.match(/^(\w+)=(\w+)$/), entre = n.match(/^(?!.*\bnot\b)(.+?) ?\bbetween ?(.+)~(.+)$/);
    if (entre) return [`${entre[1]}>=${entre[2]}`, `${entre[1]}<=${entre[3]}`]; // BETWEEN es lo mismo que >= y <=
    return m && /[a-z]/.test(m[1]) && /[a-z]/.test(m[2]) ? [m[1], m[2]].sort().join('=') : n;
  });
}
function columnaDelSelect(t) {
  const m = t.match(/^(.+) as "?(\w+)"?$/) ?? t.match(/^([\w.]+|.*\)) (?!end\b)(\w+)$/);
  return { expr: normal(m ? m[1] : t), alias: m?.[2] ?? null };
}

// Un elemento por cada SELECT de la consulta (también los de dentro), con sus partes.
export function bloques(sql) {
  const t = limpiar(sql);
  return [...t.matchAll(/\bselect\b/g)].map((m) => {
    const partes = [{ clave: 'select', texto: '' }];
    for (let i = m.index + 6, nivel = 0; i < t.length; i++) {
      if (t[i] === '(') nivel++;
      else if (t[i] === ')' && --nivel < 0) break;
      if (!nivel) {
        if (t[i] === ';') break;
        CLAVES.lastIndex = i;
        const c = /[\w.]/.test(t[i - 1]) ? null : CLAVES.exec(t);
        if (c && /union|except|intersect/.test(c[1])) break;
        if (c) { partes.push({ clave: c[1], texto: '' }); i += c[1].length - 1; continue; }
      }
      partes[partes.length - 1].texto += t[i];
    }
    const de = (clave) => partes.filter((p) => p.clave === clave).map((p) => p.texto.trim());
    const lista = partes[0].texto.trim();
    const columnas = cortar(lista.replace(/^distinct /, ''), ',').map(columnaDelSelect);
    // GROUP BY 1 o GROUP BY anio (un alias) → la expresión del SELECT.
    const resolver = (x) => (/^\d+$/.test(x) ? columnas[x - 1]?.expr ?? x : columnas.find((c) => c.alias === x)?.expr ?? x);
    const orden = de('order by')[0], grupo = de('group by')[0], filtro = de('where')[0], limite = de('limit')[0];
    const tablas = cortar(de('from')[0] ?? '', ',').length + partes.filter((p) => /join$/.test(p.clave)).length;
    const antes = t.slice(0, m.index);
    return {
      fuera: antes.split('(').length === antes.split(')').length, // no está dentro de un paréntesis
      distinct: /^distinct\b/.test(lista), columnas,
      tablas, une: tablas > 1,
      externo: partes.some((p) => /^(natural )?(left|right|full)\b/.test(p.clave)),
      on: [...de('on').flatMap(condiciones), ...de('using').map((x) => { const c = normal(x).replace(/[()]/g, ''); return `${c}=${c}`; })],
      // ON 1 = 1, ON TRUE u ON C.id = C.id: se cumple siempre.
      onVacio: de('on').some((x) => /^(\d+) ?= ?\1$|^true$|(?:^| )(\w+\.\w+) ?= ?\2(?: |$)/.test(x)),
      filtro: filtro ? normal(filtro) : '', // entero, con sus AND y sus OR
      where: filtro ? condiciones(filtro) : [],
      group: grupo ? cortar(grupo, ',').map((x) => resolver(normal(x))) : null,
      having: de('having').map(normal)[0] ?? null,
      order: orden ? cortar(orden, ',').map((x) => ({ expr: resolver(normal(x.replace(/ (asc|desc)\b.*$/, ''))), desc: / desc\b/.test(x) })) : null,
      limit: limite ?? (partes.some((p) => p.clave === 'fetch') ? 'fetch' : null),
    };
  });
}

// Las funciones de agregado de toda la consulta: [{ f: 'sum', dentro: 'quantity' }]
export function agregados(sql) {
  const t = limpiar(sql);
  return [...t.matchAll(/\b(count|sum|avg|min|max) ?\(/g)].map((m) => {
    const abre = m.index + m[0].length - 1;
    return { f: m[1], dentro: normal(t.slice(abre + 1, cierre(t, abre))) };
  });
}
// Lo que va dentro de cada OVER( … ).
export function ventanas(sql) {
  const t = limpiar(sql);
  return [...t.matchAll(/\bover ?\(/g)].map((m) => {
    const abre = m.index + m[0].length - 1;
    return normal(t.slice(abre + 1, cierre(t, abre))).replace(/ asc\b/g, '');
  });
}
// Los nombres de columna de una expresión, sin funciones, números ni textos.
export const nombres = (expr) => [...new Set(expr.replace(/'[^']*'/g, '').match(/\b[a-z_]\w*\b(?!\()/g) ?? [])]
  .filter((x) => !/^(distinct|case|when|then|else|end|and|or|not|is|null|as|numeric|int|integer|real|float|decimal|date|year|month|day|from|in|between|like|true|false)$/.test(x)).sort();
