// Caso real SQL-D · Campeonato universitario de debate
// El hilo del caso: una denuncia dice que los jueces favorecen a los de su universidad. Revisar las actas → quién llegó a las finales
// → en cuántos debates el juez era de la universidad de alguien → ¿se podía evitar? → ¿gana más el de su universidad? → las tres cosas que afirma la denuncia
// (los títulos, el dinero y los jueces que repiten) → los mentores compartidos, que nadie había mirado → qué decirle a la directora.
// Base 'debate': 14 tablas, con datos inventados. En 2024 hay 56 debates y 12 jueces.

export default {
  base: 'debate',
  origen: ['Pensada para estudiantes de análisis de datos'],
  aviso: 'El campeonato entero es **inventado**: las universidades, los oradores, los jueces, los mentores, los resultados y las becas.',

  paraQue: 'Trabajas en la organización de un **campeonato universitario de debate**. Se celebra cada cuatro o cinco años y compiten estudiantes y antiguos alumnos. En cada debate, un **juez** decide quién gana. Ha llegado una denuncia anónima: "en 2024 los jueces favorecieron a la gente de **su propia universidad**". Es muy fácil opinar y muy fácil acusar a alguien. Tu trabajo es ver **qué dicen los datos** y qué no pueden decir.',

  encargo: {
    quien: 'la **directora de integridad** del campeonato, que tiene que contestar a la denuncia.',
    pide: 'saber en cuántos debates el juez era de la misma universidad que un orador, si eso cambió los resultados y si hay **otros conflictos** que nadie ha mirado.',
    decision: 'si abre una **investigación** a personas concretas o si cambia las **normas** antes de la próxima edición.',
  },

  explicacion: {
    bullets: [
      '**1. Revisa las actas** (pasos 1 y 2): qué falta y quién llegó a las finales.',
      '**2. Mide el problema** (pasos 3 y 4): cuántas veces juzgó a alguien de su universidad y si había otro juez libre.',
      '**3. Busca el efecto** (paso 5): ¿gana más quien tiene un juez de su universidad?',
      '**4. Comprueba lo que dice la denuncia** (pasos 6 y 7): los títulos y el dinero.',
      '**5. Mira donde nadie ha mirado** (pasos 8 y 9): mentores compartidos y jueces que repiten con la misma persona.',
      '**6. Decide** (paso 10): ¿personas o normas?',
      '**La regla de todo el caso:** un conflicto de interés no es una trampa. Son dos preguntas distintas y se contestan por separado.',
      'La base tiene **14 tablas**. No te las aprendas: ábrelas con el botón **Tablas** y busca qué columna une cada una con la siguiente.',
    ],
    operadoresTitulo: 'Qué guarda cada tabla que vas a usar',
    operadoresColumnas: ['Tabla', 'Una fila es…', 'Se une por'],
    operadores: [
      { op: 'TH_Debate', significa: 'Un debate: fecha, puntuación (primero, la del ganador) y su juez.', ejemplo: 'id_debate' },
      { op: 'TI_Debate_Orador', significa: 'Un orador **en** un debate: su `equipo` (1 o 2) y si ganó. Por parejas hay cuatro filas.', ejemplo: 'id_debate, id_orador' },
      { op: 'TM_Orador', significa: 'Una persona y su universidad.', ejemplo: 'id_orador' },
      { op: 'TM_Juez', significa: 'Un juez y su universidad.', ejemplo: 'id_juez' },
      { op: 'TM_Edicion', significa: 'Una edición: ciudad y `anio`.', ejemplo: 'id_edicion' },
      { op: 'TI_Mentoria', significa: 'Quién prepara a quién y en qué fechas.', ejemplo: 'id_orador, id_mentor' },
      { op: 'TH_Beca', significa: 'La beca que gana un orador en una modalidad.', ejemplo: 'id_orador' },
    ],
    ejemplos: [
      {
        titulo: 'Una tabla unida consigo misma: quién coincide en una final de parejas',
        sql: `SELECT CONCAT(o1.nombre, ' ', o1.apellido) AS orador_1,
  CONCAT(o2.nombre, ' ', o2.apellido) AS orador_2,
  CASE WHEN p1.equipo = p2.equipo THEN 'Juntos' ELSE 'En contra' END AS como
FROM TI_Debate_Orador p1
JOIN TI_Debate_Orador p2
  ON p1.id_debate = p2.id_debate
  AND p1.id_orador < p2.id_orador
JOIN TM_Orador o1
  ON p1.id_orador = o1.id_orador
JOIN TM_Orador o2
  ON p2.id_orador = o2.id_orador
WHERE p1.id_debate = 276`,
        comentarios: [
          'La misma tabla sale **dos veces**, con dos alias: `p1` es un orador y `p2`, otro del mismo debate.',
          'El `<` hace dos cosas: nadie se empareja consigo mismo y cada pareja sale **una sola vez**.',
          'De cuatro personas salen **6** parejas: 2 son compañeros y 4, rivales.',
          'Los nombres están en `TM_Orador`, que también se une dos veces: una por cada persona.',
        ],
        minireto: {
          pregunta: 'Cambia el `<` por `<>`. ¿Cuántas filas salen y por qué?',
          respuesta: '**12**: cada pareja sale dos veces, primero A con B y después B con A. Todas las cuentas saldrían el doble.',
        },
      },
      {
        titulo: '¿Quién preparaba a Iván Belmonte el día de la final?',
        sql: `SELECT CONCAT(me.nombre, ' ', me.apellido) AS mentor,
  mt.fecha_inicio, mt.fecha_fin,
  CASE WHEN mt.fecha_inicio <= '2024-07-31'
    AND (mt.fecha_fin IS NULL OR mt.fecha_fin >= '2024-07-31')
    THEN 'Sí' ELSE 'No' END AS en_la_final
FROM TI_Mentoria mt
JOIN TM_Mentor me
  ON mt.id_mentor = me.id_mentor
JOIN TM_Orador o
  ON mt.id_orador = o.id_orador
WHERE o.apellido = 'Belmonte'
ORDER BY mt.fecha_inicio`,
        comentarios: [
          'Una etapa vale para un día si **empezó antes** y **no había terminado**.',
          '`fecha_fin` vacía quiere decir "todavía trabajan juntos". Por eso se pregunta con `IS NULL`.',
          'Los paréntesis del `OR` son obligatorios. Sin ellos, el `AND` se junta solo con la primera parte.',
        ],
        minireto: {
          pregunta: 'Quita `mt.fecha_fin IS NULL OR`. ¿Quién lo preparaba ahora?',
          respuesta: 'Nadie: las cinco etapas dicen "No". Comparar con `NULL` nunca es verdad, así que se pierde justo la mentora **actual**.',
        },
      },
    ],
    erroresTipicos: [
      'Contar **filas** en vez de debates: en `TI_Debate_Orador`, un debate por parejas son cuatro.',
      'Unir becas y debates por orador: cada beca se repite en cada debate, y el dinero se multiplica.',
      'Olvidar que `fecha_fin` puede estar vacía: desaparecen las etapas que siguen abiertas.',
      'Pasar de "juzgó a alguien de su universidad" a "hizo trampa". Lo primero está en los datos; lo segundo, no.',
    ],
  },

  ejercicios: [
    {
      id: 'e1', nivel: 3, tipo: 'escribir', titulo: 'Revisa las actas',
      contexto: 'Si vas a acusar o a defender a alguien con estos datos, lo primero es saber qué les **falta**. Las actas antiguas se pasaron a mano desde papel.',
      enunciado: 'Obtén **una sola fila** con cuatro cuentas:\n• `debates`: los que hay en `TH_Debate`\n• `sin_juez`: los que no tienen `id_juez`\n• `sin_ganador`: los debates que no tienen **ninguna** fila con `es_ganador = TRUE` en `TI_Debate_Orador`\n• `etapas_mal`: las etapas de `TI_Mentoria` que acaban **antes** de empezar',
      datos: [
        'SELECT id_debate, id_edicion, id_juez, puntuacion, fecha_debate FROM TH_Debate WHERE id_debate BETWEEN 58 AND 64 ORDER BY id_debate',
        'SELECT id_debate, id_orador, equipo, es_ganador FROM TI_Debate_Orador WHERE id_debate BETWEEN 58 AND 60 ORDER BY id_debate, equipo',
      ],
      columnas: ['debates', 'sin_juez', 'sin_ganador', 'etapas_mal'],
      solucion: `SELECT
  (SELECT COUNT(*) FROM TH_Debate) AS debates,
  (SELECT COUNT(*) FROM TH_Debate
   WHERE id_juez IS NULL) AS sin_juez,
  (SELECT COUNT(*) FROM TH_Debate
   WHERE id_debate NOT IN (
     SELECT id_debate
     FROM TI_Debate_Orador
     WHERE es_ganador = TRUE)) AS sin_ganador,
  (SELECT COUNT(*) FROM TI_Mentoria
   WHERE fecha_fin < fecha_inicio) AS etapas_mal`,
      tambienValen: [
        `WITH ganadores AS (SELECT DISTINCT id_debate FROM TI_Debate_Orador WHERE es_ganador = TRUE), p AS (SELECT COUNT(*) AS debates, SUM(CASE WHEN d.id_juez IS NULL THEN 1 ELSE 0 END) AS sin_juez, SUM(CASE WHEN g.id_debate IS NULL THEN 1 ELSE 0 END) AS sin_ganador FROM TH_Debate d LEFT JOIN ganadores g ON d.id_debate = g.id_debate), e AS (SELECT COUNT(*) AS etapas_mal FROM TI_Mentoria WHERE fecha_fin < fecha_inicio) SELECT debates, sin_juez, sin_ganador, etapas_mal FROM p CROSS JOIN e`,
        `SELECT COUNT(*) AS debates, COUNT(*) - COUNT(id_juez) AS sin_juez, (SELECT COUNT(*) FROM (SELECT id_debate FROM TI_Debate_Orador GROUP BY id_debate HAVING SUM(CASE WHEN es_ganador THEN 1 ELSE 0 END) = 0) t) AS sin_ganador, (SELECT COUNT(*) FROM TI_Mentoria WHERE fecha_inicio > fecha_fin) AS etapas_mal FROM TH_Debate`,
      ],
      pistas: [
        'Son cuatro cuentas de tablas distintas. Cada una puede ser una subconsulta entre paréntesis, y las cuatro van en el mismo `SELECT`, separadas por comas.',
        'Para `sin_ganador`: debates cuyo `id_debate` **no está** en la lista de los que sí tienen ganador. `NOT IN (SELECT id_debate FROM TI_Debate_Orador WHERE es_ganador = TRUE)`.',
      ],
      explicacion: [
        ['SELECT', 'Cada columna es una cuenta independiente. No hace falta ningún `FROM` fuera.'],
        ['  (SELECT COUNT(*) FROM TH_Debate) AS debates,', '280 debates: 56 en cada una de las cinco ediciones.'],
        ['   WHERE id_juez IS NULL) AS sin_juez,', '**6**, todos de 2007 y 2011. En 2024 no falta ninguno, y es el año de la denuncia.'],
        ['   WHERE id_debate NOT IN (', 'Los que no están en la lista de dentro.'],
        ['     WHERE es_ganador = TRUE)) AS sin_ganador,', '**2**, de 2011: hay puntuación, pero nadie marcó quién ganó.'],
        ['   WHERE fecha_fin < fecha_inicio) AS etapas_mal', '**3** etapas imposibles, la última de 2013. **Lo que te llevas:** hay fallos, pero son pocos y antiguos. Los de 2024 están completos: se puede seguir, y los fallos se cuentan en el informe.'],
      ],
      errores: [
        'Contar las filas con `es_ganador = FALSE`: todos los debates tienen perdedores, así que saldrían cientos.',
        "Escribir `id_juez = NULL`: da 0 siempre. Los vacíos se buscan con `IS NULL`.",
      ],
    },
    {
      id: 'e2', nivel: 2, tipo: 'huecos', titulo: 'Quién llegó a las finales de 2024',
      contexto: 'La directora quiere tener delante los nombres: quién ganó cada **final** de 2024, con qué puntuación y con qué **club** se inscribió. Ojo con esto último: si el club de una universidad está sancionado, su gente puede competir como independiente.',
      enunciado: 'Completa la consulta para obtener, de las finales de 2024: la modalidad, el resultado (`Campeón` para quien gana y `Subcampeón` para quien pierde), el orador, su universidad, el club y la puntuación.',
      plantilla: `SELECT m.nombre_modalidad AS modalidad,
  CASE WHEN p.[[es_ganador]] = TRUE THEN 'Campeón' ELSE 'Subcampeón' END AS resultado,
  CONCAT(o.nombre, ' ', o.apellido) AS orador,
  u.nombre AS universidad, c.nombre_club AS club, d.puntuacion
FROM TH_Debate d
JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion
JOIN TA_Ronda r ON d.id_ronda = r.id_ronda
JOIN TA_Modalidad m ON d.id_modalidad = m.id_modalidad
JOIN [[TI_Debate_Orador]] p ON d.id_debate = p.id_debate
JOIN TM_Orador o ON p.id_orador = o.id_orador
JOIN TM_Universidad u ON o.[[id_universidad]] = u.id_universidad
JOIN TA_Club c ON p.id_club = c.id_club
WHERE ed.anio = 2024 AND r.nombre_ronda = [['Final']]
ORDER BY d.id_debate, resultado, orador`,
      solucion: `SELECT m.nombre_modalidad AS modalidad,
  CASE WHEN p.es_ganador = TRUE THEN 'Campeón' ELSE 'Subcampeón' END AS resultado,
  CONCAT(o.nombre, ' ', o.apellido) AS orador,
  u.nombre AS universidad, c.nombre_club AS club, d.puntuacion
FROM TH_Debate d
JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion
JOIN TA_Ronda r ON d.id_ronda = r.id_ronda
JOIN TA_Modalidad m ON d.id_modalidad = m.id_modalidad
JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate
JOIN TM_Orador o ON p.id_orador = o.id_orador
JOIN TM_Universidad u ON o.id_universidad = u.id_universidad
JOIN TA_Club c ON p.id_club = c.id_club
WHERE ed.anio = 2024 AND r.nombre_ronda = 'Final'
ORDER BY d.id_debate, resultado, orador`,
      datos: ['SELECT * FROM TA_Ronda ORDER BY id_ronda'],
      ordenImporta: true,
      pistas: [
        'Van, por orden: la columna que dice si ganó, la tabla que une debates con oradores, la clave de la universidad y el nombre de la ronda.',
        'El nombre de la ronda es un texto: va entre comillas simples y escrito como en la tabla de arriba.',
      ],
      explicacion: [
        ['SELECT m.nombre_modalidad AS modalidad,', 'Individual o por parejas, en español, en inglés o en los dos.'],
        ["  CASE WHEN p.es_ganador = TRUE THEN 'Campeón' ELSE 'Subcampeón' END AS resultado,", 'No hay ninguna columna que lo diga con palabras: lo escribe el `CASE`.'],
        ["  CONCAT(o.nombre, ' ', o.apellido) AS orador,", 'El nombre completo.'],
        ['  u.nombre AS universidad, c.nombre_club AS club, d.puntuacion', 'La universidad de la persona y el club con el que se inscribió. Casi siempre coinciden.'],
        ['FROM TH_Debate d', 'Un debate por fila. Es el centro: de aquí salen casi todas las uniones.'],
        ['JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion', 'Para el año.'],
        ['JOIN TA_Ronda r ON d.id_ronda = r.id_ronda', 'Para el nombre de la ronda.'],
        ['JOIN TA_Modalidad m ON d.id_modalidad = m.id_modalidad', 'Para el nombre de la modalidad.'],
        ['JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate', 'La tabla intermedia. Aquí cada debate pasa a ser 2 filas, o 4 por parejas.'],
        ['JOIN TM_Orador o ON p.id_orador = o.id_orador', 'Para el nombre.'],
        ['JOIN TM_Universidad u ON o.id_universidad = u.id_universidad', 'La universidad de la persona.'],
        ['JOIN TA_Club c ON p.id_club = c.id_club', 'El club, que está en la participación: puede cambiar de una edición a otra.'],
        ["WHERE ed.anio = 2024 AND r.nombre_ronda = 'Final'", 'Cinco finales: 16 filas, porque tres son por parejas.'],
        ['ORDER BY d.id_debate, resultado, orador', '**Lo que te llevas:** Anton Belov e Ilya Smirnov compiten como "Equipo independiente", pero su universidad es **Severny**. Para saber si un juez es de los suyos hay que mirar la **universidad** del orador. Con el nombre del club, a ellos se les escaparía.'],
      ],
      errores: [
        'Unir el club con `o.id_universidad`: Severny tiene dos clubs, y cada orador de allí saldría dos veces.',
        "Escribir `'final'` en minúscula: no devuelve ninguna fila.",
      ],
    },
    {
      id: 'e3', nivel: 4, tipo: 'escribir', titulo: '¿Cuántas veces juzgó a alguien de su universidad?',
      contexto: 'La norma no escrita es que el juez no sea de la universidad de ningún orador. La denuncia dice que en 2024 "pasó constantemente". Hay que contarlo, y **compararlo** con las otras ediciones: sin comparación, ningún número es mucho ni poco.',
      enunciado: 'Un debate está **en conflicto** si el juez tiene la misma `id_universidad` que **alguno** de los oradores. Obtén, por cada `anio`, solo con los debates que tienen juez apuntado:\n• `debates`\n• `jueces`: cuántos jueces distintos hubo\n• `en_conflicto`: cuántos **debates** lo están (no cuántos oradores)\n• `pct`: qué porcentaje de los debates es, de 0 a 100 y con 1 decimal\nOrdena por año.',
      datos: ["SELECT d.id_debate, j.apellido AS juez, j.id_universidad AS uni_juez, o.apellido AS orador, o.id_universidad AS uni_orador, p.equipo FROM TH_Debate d JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador WHERE d.id_debate IN (243, 244) ORDER BY d.id_debate, p.equipo, o.apellido"],
      columnas: ['anio', 'debates', 'jueces', 'en_conflicto', 'pct'],
      ordenImporta: true,
      solucion: `WITH por_debate AS (
  SELECT ed.anio, d.id_debate, d.id_juez,
    MAX(CASE WHEN o.id_universidad = j.id_universidad THEN 1 ELSE 0 END) AS conflicto
  FROM TH_Debate d
  JOIN TM_Edicion ed
    ON d.id_edicion = ed.id_edicion
  JOIN TM_Juez j
    ON d.id_juez = j.id_juez
  JOIN TI_Debate_Orador p
    ON d.id_debate = p.id_debate
  JOIN TM_Orador o
    ON p.id_orador = o.id_orador
  GROUP BY ed.anio, d.id_debate, d.id_juez
)
SELECT anio,
  COUNT(*) AS debates,
  COUNT(DISTINCT id_juez) AS jueces,
  SUM(conflicto) AS en_conflicto,
  ROUND(100.0 * SUM(conflicto) / COUNT(*), 1) AS pct
FROM por_debate
GROUP BY anio
ORDER BY anio`,
      tambienValen: [
        `SELECT ed.anio, COUNT(DISTINCT d.id_debate) AS debates, COUNT(DISTINCT d.id_juez) AS jueces, COUNT(DISTINCT CASE WHEN o.id_universidad = j.id_universidad THEN d.id_debate END) AS en_conflicto, ROUND(COUNT(DISTINCT CASE WHEN o.id_universidad = j.id_universidad THEN d.id_debate END) * 100.0 / COUNT(DISTINCT d.id_debate), 1) AS pct FROM TH_Debate d JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador GROUP BY ed.anio ORDER BY ed.anio`,
        `WITH malos AS (SELECT DISTINCT d.id_debate FROM TH_Debate d JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador AND o.id_universidad = j.id_universidad) SELECT ed.anio, COUNT(*) AS debates, COUNT(DISTINCT d.id_juez) AS jueces, COUNT(m.id_debate) AS en_conflicto, ROUND(100.0 * COUNT(m.id_debate) / COUNT(*), 1) AS pct FROM TH_Debate d JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion LEFT JOIN malos m ON d.id_debate = m.id_debate WHERE d.id_juez IS NOT NULL GROUP BY ed.anio ORDER BY ed.anio`,
      ],
      pistas: [
        'Mira la tabla de arriba: el debate 244 tiene **dos** oradores de la universidad de la jueza, pero es **un** debate. Haz primero una CTE con una fila por debate.',
        'En la CTE, `MAX(CASE WHEN o.id_universidad = j.id_universidad THEN 1 ELSE 0 END)` vale 1 si pasa con alguno. Fuera, `SUM` de esa columna y `GROUP BY anio`.',
      ],
      explicacion: [
        ['WITH por_debate AS (', 'Primer paso: una fila por debate.'],
        ['  SELECT ed.anio, d.id_debate, d.id_juez,', 'El año, el debate y su juez.'],
        ['    MAX(CASE WHEN o.id_universidad = j.id_universidad THEN 1 ELSE 0 END) AS conflicto', 'Compara la universidad del juez con la de cada orador. Si coincide con uno, o con dos, el máximo es 1.'],
        ['  FROM TH_Debate d', 'Los debates.'],
        ['  JOIN TM_Edicion ed', 'Para el año.'],
        ['    ON d.id_edicion = ed.id_edicion', 'La clave común.'],
        ['  JOIN TM_Juez j', 'La universidad del juez. Con `JOIN`, los 6 debates sin juez se quedan fuera, que es lo que se pide.'],
        ['    ON d.id_juez = j.id_juez', 'La clave común.'],
        ['  JOIN TI_Debate_Orador p', 'Quién participó: aquí se multiplican las filas.'],
        ['    ON d.id_debate = p.id_debate', 'La clave común.'],
        ['  JOIN TM_Orador o', 'La universidad de cada orador.'],
        ['    ON p.id_orador = o.id_orador', 'La clave común.'],
        ['  GROUP BY ed.anio, d.id_debate, d.id_juez', 'Vuelve a dejar una fila por debate: 274.'],
        [')', 'Fin de la CTE.'],
        ['SELECT anio,', 'El año.'],
        ['  COUNT(*) AS debates,', 'Ahora cada fila es un debate.'],
        ['  COUNT(DISTINCT id_juez) AS jueces,', '12 o 13 cada año: en 2024 **no** faltaron jueces.'],
        ['  SUM(conflicto) AS en_conflicto,', '4, 1, 2, 1… y **10** en 2024.'],
        ['  ROUND(100.0 * SUM(conflicto) / COUNT(*), 1) AS pct', 'Un **17.9 %**. Antes nunca había pasado del 7.7 %.'],
        ['FROM por_debate', 'Lee la CTE.'],
        ['GROUP BY anio', 'Una fila por edición.'],
        ['ORDER BY anio', '**Lo que te llevas:** la denuncia tiene razón en esto: 10 debates en 2024, más que en las otras cuatro ediciones juntas (8). Una pista: si los 12 jueces se repartieran **por sorteo**, saldrían unos 9. Parece que en 2024 nadie miró la universidad al repartirlos.'],
      ],
      errores: [
        'Contar filas en vez de debates: en 2024 saldrían 13, porque tres son por parejas y cuentan dos veces.',
        'Dividir entre los 56 debates en todos los años: en 2007 y 2011 hay actas sin juez, y de esas no se sabe nada.',
      ],
    },
    {
      id: 'e4', nivel: 5, tipo: 'escribir', titulo: '¿Había otro juez libre?',
      contexto: 'El responsable de los horarios se defiende: "teníamos 12 jueces y muchos debates, no había otra opción". Se puede comprobar, debate a debate. En 2024 todo se celebró en Osaka, así que cualquier juez podía cambiar de sala.',
      enunciado: 'Para cada debate **en conflicto** de 2024, cuenta cuántos jueces `libres` había. Un juez está libre si juzgó en la edición de 2024 y, además:\n• **ese día** no juzgó ningún debate\n• no es de la universidad de **ningún** orador de ese debate\nObtén `id_debate`, `fecha_debate`, `juez` (nombre y apellido del que lo juzgó) y `libres`. Si no había ninguno, tiene que salir un **0**. Ordena por `id_debate`.',
      datos: ["SELECT d.fecha_debate, COUNT(*) AS debates, COUNT(DISTINCT d.id_juez) AS jueces_ocupados FROM TH_Debate d JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion WHERE ed.anio = 2024 GROUP BY d.fecha_debate ORDER BY d.fecha_debate"],
      columnas: ['id_debate', 'fecha_debate', 'juez', 'libres'],
      ordenImporta: true,
      solucion: `WITH universidades AS (
  SELECT DISTINCT p.id_debate, o.id_universidad
  FROM TI_Debate_Orador p
  JOIN TM_Orador o
    ON p.id_orador = o.id_orador
), jueces AS (
  SELECT DISTINCT j.id_juez, j.id_universidad,
    CONCAT(j.nombre, ' ', j.apellido) AS juez
  FROM TH_Debate d
  JOIN TM_Edicion ed
    ON d.id_edicion = ed.id_edicion
  JOIN TM_Juez j
    ON d.id_juez = j.id_juez
  WHERE ed.anio = 2024
), conflictos AS (
  SELECT d.id_debate, d.fecha_debate, x.juez
  FROM TH_Debate d
  JOIN TM_Edicion ed
    ON d.id_edicion = ed.id_edicion
  JOIN jueces x
    ON d.id_juez = x.id_juez
  JOIN universidades s
    ON d.id_debate = s.id_debate
    AND x.id_universidad = s.id_universidad
  WHERE ed.anio = 2024
)
SELECT c.id_debate, c.fecha_debate, c.juez,
  SUM(CASE WHEN d2.id_debate IS NULL AND s.id_universidad IS NULL
    THEN 1 ELSE 0 END) AS libres
FROM conflictos c
CROSS JOIN jueces x
LEFT JOIN TH_Debate d2
  ON x.id_juez = d2.id_juez
  AND c.fecha_debate = d2.fecha_debate
LEFT JOIN universidades s
  ON c.id_debate = s.id_debate
  AND x.id_universidad = s.id_universidad
GROUP BY c.id_debate, c.fecha_debate, c.juez
ORDER BY c.id_debate`,
      tambienValen: [
        `WITH p21 AS (SELECT d.* FROM TH_Debate d JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion WHERE ed.anio = 2024), jueces AS (SELECT * FROM TM_Juez WHERE id_juez IN (SELECT id_juez FROM p21)), conflictos AS (SELECT DISTINCT d.id_debate, d.fecha_debate, CONCAT(j.nombre, ' ', j.apellido) AS juez FROM p21 d JOIN jueces j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador AND o.id_universidad = j.id_universidad) SELECT c.id_debate, c.fecha_debate, c.juez, (SELECT COUNT(*) FROM jueces x WHERE x.id_juez NOT IN (SELECT d2.id_juez FROM p21 d2 WHERE d2.fecha_debate = c.fecha_debate) AND x.id_universidad NOT IN (SELECT o.id_universidad FROM TI_Debate_Orador p JOIN TM_Orador o ON p.id_orador = o.id_orador WHERE p.id_debate = c.id_debate)) AS libres FROM conflictos c ORDER BY c.id_debate`,
      ],
      pistas: [
        'Prepara tres CTE: las universidades de cada debate (sin repetir), los jueces de 2024 y los debates en conflicto. Después, junta cada conflicto con **todos** los jueces: eso es un `CROSS JOIN`.',
        'Al resultado le haces dos `LEFT JOIN`: con `TH_Debate` (mismo juez y mismo día) y con las universidades (mismo debate y universidad del juez). Está libre si los dos quedan vacíos: `SUM(CASE WHEN d2.id_debate IS NULL AND s.id_universidad IS NULL THEN 1 ELSE 0 END)`.',
      ],
      explicacion: [
        ['WITH universidades AS (', 'Primera pieza: qué universidades hay en cada debate.'],
        ['  SELECT DISTINCT p.id_debate, o.id_universidad', 'El `DISTINCT` deja una fila por universidad, aunque una pareja sean dos personas.'],
        ['  FROM TI_Debate_Orador p', 'Quién participa en cada debate.'],
        ['  JOIN TM_Orador o', 'La universidad de cada uno.'],
        ['    ON p.id_orador = o.id_orador', 'La clave común.'],
        ['), jueces AS (', 'Segunda pieza: los jueces que estaban en Osaka.'],
        ['  SELECT DISTINCT j.id_juez, j.id_universidad,', 'Una fila por juez: 12.'],
        ["    CONCAT(j.nombre, ' ', j.apellido) AS juez", 'Su nombre completo.'],
        ['  FROM TH_Debate d', 'Sale de los debates: así solo entran los que juzgaron de verdad.'],
        ['  JOIN TM_Edicion ed', 'Para el año.'],
        ['    ON d.id_edicion = ed.id_edicion', 'La clave común.'],
        ['  JOIN TM_Juez j', 'La universidad y el nombre.'],
        ['    ON d.id_juez = j.id_juez', 'La clave común.'],
        ['  WHERE ed.anio = 2024', 'Solo esa edición.'],
        ['), conflictos AS (', 'Tercera pieza: los 10 debates del paso 3.'],
        ['  SELECT d.id_debate, d.fecha_debate, x.juez', 'El debate, el día y quién lo juzgó.'],
        ['  JOIN jueces x', 'Lee la CTE anterior.'],
        ['    ON d.id_juez = x.id_juez', 'El juez de ese debate.'],
        ['  JOIN universidades s', 'Las universidades de ese debate…'],
        ['    AND x.id_universidad = s.id_universidad', '… que son la del juez. Si no coincide ninguno, el debate no sale.'],
        [')', 'Fin de las CTE.'],
        ['SELECT c.id_debate, c.fecha_debate, c.juez,', 'Un debate en conflicto por fila.'],
        ['  SUM(CASE WHEN d2.id_debate IS NULL AND s.id_universidad IS NULL', 'Sin debate ese día **y** sin gente de su universidad en la sala.'],
        ['    THEN 1 ELSE 0 END) AS libres', 'Cuenta 1 por cada juez libre. Con `SUM`, si no hay ninguno sale 0.'],
        ['FROM conflictos c', 'Los 10 debates.'],
        ['CROSS JOIN jueces x', 'Cada debate con los 12 jueces: 120 combinaciones por revisar.'],
        ['LEFT JOIN TH_Debate d2', '¿Ese juez tenía debate…'],
        ['  AND c.fecha_debate = d2.fecha_debate', '… ese mismo día? Si no, la fila queda vacía.'],
        ['LEFT JOIN universidades s', '¿Participa alguien de su universidad? Si no, también queda vacía.'],
        ['GROUP BY c.id_debate, c.fecha_debate, c.juez', 'Vuelve a una fila por debate.'],
        ['ORDER BY c.id_debate', '**Lo que te llevas:** en **8 de los 10** había entre 2 y 8 jueces libres. La excusa no se sostiene. Los otros dos son del 26 de julio, con 12 debates y los 12 jueces ocupados: ese día la solución era **cambiar dos jueces de sala** entre ellos. Y ningún juez repite más de dos veces: no parece cosa de una persona, sino del reparto.'],
      ],
      errores: [
        'Poner las condiciones en un `WHERE` final: los dos debates con 0 jueces libres desaparecen, y son importantes.',
        'Usar todos los jueces de `TM_Juez`: hay 24, pero la mitad no estaba en Osaka.',
      ],
    },
    {
      id: 'e5', nivel: 5, tipo: 'escribir', titulo: '¿Gana más el equipo del juez?',
      contexto: 'Hasta aquí solo sabes que se repartieron mal los jueces. La acusación es más grave: que **favorecieron** a los suyos. Si fuera verdad, el equipo del juez ganaría bastante más de la mitad de las veces.',
      enunciado: 'Con los debates de **todas** las ediciones, quédate con los que tienen gente de la universidad del juez en **un solo equipo**. Si la hay en los dos, siempre gana uno de los suyos y el debate no dice nada. Obtén **una sola fila** con `debates`, `gana_el_suyo` (en cuántos ganó el equipo que es de la universidad del juez) y `pct` (de 0 a 100, con 1 decimal).',
      datos: ["SELECT d.id_debate, j.apellido AS juez, j.id_universidad AS uni_juez, o.apellido AS orador, o.id_universidad AS uni_orador, p.equipo, p.es_ganador FROM TH_Debate d JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador WHERE d.id_debate IN (32, 98, 230) ORDER BY d.id_debate, p.equipo, o.apellido"],
      columnas: ['debates', 'gana_el_suyo', 'pct'],
      solucion: `WITH equipos AS (
  SELECT d.id_debate, p.equipo, p.es_ganador,
    MAX(CASE WHEN o.id_universidad = j.id_universidad THEN 1 ELSE 0 END) AS del_juez
  FROM TH_Debate d
  JOIN TM_Juez j
    ON d.id_juez = j.id_juez
  JOIN TI_Debate_Orador p
    ON d.id_debate = p.id_debate
  JOIN TM_Orador o
    ON p.id_orador = o.id_orador
  GROUP BY d.id_debate, p.equipo, p.es_ganador
), por_debate AS (
  SELECT id_debate,
    SUM(del_juez) AS equipos_suyos,
    SUM(CASE WHEN es_ganador = TRUE THEN del_juez ELSE 0 END) AS gana
  FROM equipos
  GROUP BY id_debate
)
SELECT COUNT(*) AS debates,
  SUM(gana) AS gana_el_suyo,
  ROUND(100.0 * SUM(gana) / COUNT(*), 1) AS pct
FROM por_debate
WHERE equipos_suyos = 1`,
      tambienValen: [
        `WITH c AS (SELECT DISTINCT d.id_debate, p.equipo, p.es_ganador FROM TH_Debate d JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador WHERE o.id_universidad = j.id_universidad), uno AS (SELECT id_debate FROM c GROUP BY id_debate HAVING COUNT(*) = 1) SELECT COUNT(*) AS debates, COUNT(CASE WHEN es_ganador THEN 1 END) AS gana_el_suyo, ROUND(COUNT(CASE WHEN es_ganador THEN 1 END) * 100.0 / COUNT(*), 1) AS pct FROM c WHERE id_debate IN (SELECT id_debate FROM uno)`,
      ],
      pistas: [
        'Baja en dos escalones: primero una fila por **equipo** de cada debate (¿lleva a alguien de la universidad del juez?) y después una por **debate** (¿cuántos equipos lo llevan y ganó el suyo?).',
        'Segundo escalón: `SUM(del_juez)` dice si son 0, 1 o 2 equipos, y `SUM(CASE WHEN es_ganador = TRUE THEN del_juez ELSE 0 END)`, si ganó el suyo. Al final, `WHERE equipos_suyos = 1`.',
      ],
      explicacion: [
        ['WITH equipos AS (', 'Primer escalón: una fila por equipo.'],
        ['  SELECT d.id_debate, p.equipo, p.es_ganador,', 'El debate, el equipo (1 o 2) y si ganó.'],
        ['    MAX(CASE WHEN o.id_universidad = j.id_universidad THEN 1 ELSE 0 END) AS del_juez', '1 si alguien del equipo es de la universidad del juez.'],
        ['  FROM TH_Debate d', 'Los debates de las cinco ediciones.'],
        ['  JOIN TM_Juez j', 'La universidad del juez.'],
        ['    ON d.id_juez = j.id_juez', 'La clave común.'],
        ['  JOIN TI_Debate_Orador p', 'Quién participó y quién ganó.'],
        ['    ON d.id_debate = p.id_debate', 'La clave común.'],
        ['  JOIN TM_Orador o', 'La universidad de cada orador.'],
        ['    ON p.id_orador = o.id_orador', 'La clave común.'],
        ['  GROUP BY d.id_debate, p.equipo, p.es_ganador', 'Dos filas por debate, también en los de parejas.'],
        ['), por_debate AS (', 'Segundo escalón: una fila por debate.'],
        ['  SELECT id_debate,', 'El debate.'],
        ['    SUM(del_juez) AS equipos_suyos,', '0, 1 o 2 equipos con gente de la universidad del juez.'],
        ['    SUM(CASE WHEN es_ganador = TRUE THEN del_juez ELSE 0 END) AS gana', 'Mira solo el equipo ganador: 1 si es el suyo.'],
        ['  FROM equipos', 'Lee la primera CTE.'],
        ['  GROUP BY id_debate', 'Una fila por debate.'],
        [')', 'Fin de las CTE.'],
        ['SELECT COUNT(*) AS debates,', '**16** debates sirven para la prueba.'],
        ['  SUM(gana) AS gana_el_suyo,', 'Ganó el equipo del juez en **8**.'],
        ['  ROUND(100.0 * SUM(gana) / COUNT(*), 1) AS pct', 'Un **50 %**: lo mismo que lanzar una moneda.'],
        ['FROM por_debate', 'Lee la segunda CTE.'],
        ['WHERE equipos_suyos = 1', '**Lo que te llevas:** no se ve ningún favor. Pero no digas que "está demostrado que no lo hubo": son 16 debates, y con tan pocos una ayuda pequeña **no se notaría**. Lo correcto es "los datos no lo muestran".'],
      ],
      errores: [
        'Dejar los 2 debates con gente de la universidad del juez en los dos equipos: sale un 55.6 %, y parece que algo hay.',
        'Contar oradores en vez de equipos: una pareja que gana sumaría dos victorias.',
      ],
    },
    {
      id: 'e6', nivel: 4, tipo: 'corregir', titulo: 'Los nueve títulos de la denuncia',
      contexto: 'La denuncia sigue: "miren quién gana siempre: Lipova tiene **9 títulos**, más que nadie". Han adjuntado la consulta. Pero en cinco ediciones con cinco modalidades solo se han repartido **25** títulos, y los de su tabla suman 40.',
      enunciado: 'La consulta tendría que dar cuántas **finales ha ganado cada universidad** en las cinco ediciones. No da error, pero cuenta de más. Encuentra por qué y corrígela. Tiene que quedar ordenada de más a menos títulos y, si empatan, por el nombre de la universidad.',
      codigoConError: `SELECT u.nombre AS universidad,
  COUNT(*) AS titulos
FROM TH_Debate d
JOIN TA_Ronda r
  ON d.id_ronda = r.id_ronda
JOIN TI_Debate_Orador p
  ON d.id_debate = p.id_debate
JOIN TM_Orador o
  ON p.id_orador = o.id_orador
JOIN TM_Universidad u
  ON o.id_universidad = u.id_universidad
WHERE r.nombre_ronda = 'Final' AND p.es_ganador = TRUE
GROUP BY u.nombre
ORDER BY titulos DESC, universidad`,
      columnas: ['universidad', 'titulos'],
      ordenImporta: true,
      solucion: `SELECT u.nombre AS universidad,
  COUNT(DISTINCT d.id_debate) AS titulos
FROM TH_Debate d
JOIN TA_Ronda r
  ON d.id_ronda = r.id_ronda
JOIN TI_Debate_Orador p
  ON d.id_debate = p.id_debate
JOIN TM_Orador o
  ON p.id_orador = o.id_orador
JOIN TM_Universidad u
  ON o.id_universidad = u.id_universidad
WHERE r.nombre_ronda = 'Final' AND p.es_ganador = TRUE
GROUP BY u.nombre
ORDER BY titulos DESC, universidad`,
      tambienValen: [
        `WITH t AS (SELECT DISTINCT d.id_debate, u.nombre AS universidad FROM TH_Debate d JOIN TA_Ronda r ON d.id_ronda = r.id_ronda JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador JOIN TM_Universidad u ON o.id_universidad = u.id_universidad WHERE r.nombre_ronda = 'Final' AND p.es_ganador = TRUE) SELECT universidad, COUNT(*) AS titulos FROM t GROUP BY universidad ORDER BY titulos DESC, universidad`,
      ],
      pistas: [
        'Quita el `GROUP BY` y mira las filas de una final de parejas. ¿Cuántas veces sale el mismo título?',
        'La pareja que gana son dos filas, pero un solo debate. Cuenta debates **distintos**, no filas.',
      ],
      explicacion: [
        ['SELECT u.nombre AS universidad,', 'La universidad de los ganadores.'],
        ['  COUNT(DISTINCT d.id_debate) AS titulos', '**El arreglo:** cada final cuenta una vez, la ganen una persona o dos.'],
        ['FROM TH_Debate d', 'Los debates.'],
        ['JOIN TA_Ronda r', 'Para quedarse con las finales.'],
        ['  ON d.id_ronda = r.id_ronda', 'La clave común.'],
        ['JOIN TI_Debate_Orador p', 'Aquí estaba el problema: por parejas, un debate son varias filas.'],
        ['  ON d.id_debate = p.id_debate', 'La clave común.'],
        ['JOIN TM_Orador o', 'La universidad de cada orador.'],
        ['  ON p.id_orador = o.id_orador', 'La clave común.'],
        ['JOIN TM_Universidad u', 'El nombre de la universidad.'],
        ['  ON o.id_universidad = u.id_universidad', 'La clave común.'],
        ["WHERE r.nombre_ronda = 'Final' AND p.es_ganador = TRUE", 'Solo quien ganó una final.'],
        ['GROUP BY u.nombre', 'Una fila por universidad: 9.'],
        ['ORDER BY titulos DESC, universidad', '**Lo que te llevas:** ahora suman 25. Torreblanca tiene **6** y Lipova, **5**: ni son 9 ni va primera. De sus cinco títulos, cuatro son por parejas, y se contaban dos veces. Antes de creerte una tabla, comprueba si el **total** es posible.'],
      ],
      errores: [
        'Dividir entre 2 el resultado: los títulos individuales ya eran una sola fila, y se quedarían en la mitad.',
        'Quitar las parejas con un `WHERE`: también son títulos.',
      ],
    },
    {
      id: 'e7', nivel: 5, tipo: 'escribir', titulo: 'Sigue el dinero',
      contexto: 'Lo último que dice la denuncia es que esos jueces "hicieron ricos" a unos pocos. Mira quiénes se llevaron más **becas** en 2024 y en cuántos de sus debates el juez era de su universidad.',
      enunciado: 'Obtén los **5** oradores que más dinero ganaron en 2024:\n• `orador`: nombre y apellido\n• `total`: la suma de sus becas de ese año, en euros\n• `pct`: qué parte es de **todas** las becas de 2024, de 0 a 100 y con 1 decimal\n• `debates`: en cuántos participó ese año\n• `juez_propio`: en cuántos el juez era de su universidad\nOrdena de más a menos `total`.',
      datos: ["SELECT b.id_beca, o.apellido AS orador, m.nombre_modalidad AS modalidad, r.nombre_ronda AS ronda, b.es_ganador, b.importe FROM TH_Beca b JOIN TM_Orador o ON b.id_orador = o.id_orador JOIN TA_Modalidad m ON b.id_modalidad = m.id_modalidad JOIN TA_Ronda r ON b.id_ronda = r.id_ronda WHERE b.id_edicion = 5 AND o.apellido IN ('Vives', 'Horakova') ORDER BY o.apellido, b.id_beca"],
      columnas: ['orador', 'total', 'pct', 'debates', 'juez_propio'],
      ordenImporta: true,
      solucion: `WITH ganado AS (
  SELECT b.id_orador, SUM(b.importe) AS total
  FROM TH_Beca b
  JOIN TM_Edicion ed
    ON b.id_edicion = ed.id_edicion
  WHERE ed.anio = 2024
  GROUP BY b.id_orador
), participa AS (
  SELECT p.id_orador,
    COUNT(*) AS debates,
    SUM(CASE WHEN j.id_universidad = o.id_universidad THEN 1 ELSE 0 END) AS juez_propio
  FROM TH_Debate d
  JOIN TM_Edicion ed
    ON d.id_edicion = ed.id_edicion
  JOIN TM_Juez j
    ON d.id_juez = j.id_juez
  JOIN TI_Debate_Orador p
    ON d.id_debate = p.id_debate
  JOIN TM_Orador o
    ON p.id_orador = o.id_orador
  WHERE ed.anio = 2024
  GROUP BY p.id_orador
)
SELECT CONCAT(o.nombre, ' ', o.apellido) AS orador,
  g.total,
  ROUND(100.0 * g.total / SUM(g.total) OVER(), 1) AS pct,
  t.debates, t.juez_propio
FROM ganado g
JOIN participa t
  ON g.id_orador = t.id_orador
JOIN TM_Orador o
  ON g.id_orador = o.id_orador
ORDER BY g.total DESC
LIMIT 5`,
      tambienValen: [
        `WITH ganado AS (SELECT id_orador, SUM(importe) AS total, RANK() OVER(ORDER BY SUM(importe) DESC) AS puesto FROM TH_Beca WHERE id_edicion = (SELECT id_edicion FROM TM_Edicion WHERE anio = 2024) GROUP BY id_orador), todo AS (SELECT SUM(total) AS t FROM ganado) SELECT o.nombre || ' ' || o.apellido AS orador, ROUND(g.total, 0) AS total, ROUND(g.total / todo.t * 100, 1) AS pct, COUNT(d.id_debate) AS debates, COUNT(CASE WHEN j.id_universidad = o.id_universidad THEN 1 END) AS juez_propio FROM ganado g CROSS JOIN todo JOIN TM_Orador o ON g.id_orador = o.id_orador JOIN TI_Debate_Orador p ON o.id_orador = p.id_orador JOIN TH_Debate d ON p.id_debate = d.id_debate JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion LEFT JOIN TM_Juez j ON d.id_juez = j.id_juez WHERE ed.anio = 2024 AND g.puesto <= 5 GROUP BY o.id_orador, o.nombre, o.apellido, g.total, todo.t ORDER BY total DESC`,
      ],
      pistas: [
        'Son dos cuentas de tablas distintas: el dinero (`TH_Beca`) y los debates (`TI_Debate_Orador`). Haz cada una en **su** CTE, con una fila por orador, y únelas después.',
        'El porcentaje, con una ventana vacía: `100.0 * g.total / SUM(g.total) OVER()`. El `LIMIT 5` va al final de todo y no estropea esa suma, porque se aplica después.',
      ],
      explicacion: [
        ['WITH ganado AS (', 'Primera cuenta: el dinero.'],
        ['  SELECT b.id_orador, SUM(b.importe) AS total', 'Un orador puede cobrar en varias modalidades: se suman.'],
        ['  FROM TH_Beca b', 'Las becas.'],
        ['  JOIN TM_Edicion ed', 'Para el año.'],
        ['    ON b.id_edicion = ed.id_edicion', 'La clave común.'],
        ['  WHERE ed.anio = 2024', 'Solo esa edición.'],
        ['  GROUP BY b.id_orador', 'Una fila por orador.'],
        ['), participa AS (', 'Segunda cuenta: los debates.'],
        ['  SELECT p.id_orador,', 'El orador.'],
        ['    COUNT(*) AS debates,', 'Aquí cada fila es un debate suyo.'],
        ['    SUM(CASE WHEN j.id_universidad = o.id_universidad THEN 1 ELSE 0 END) AS juez_propio', 'En cuántos el juez era de su universidad.'],
        ['  FROM TH_Debate d', 'Los debates.'],
        ['  JOIN TM_Juez j', 'La universidad del juez.'],
        ['  JOIN TI_Debate_Orador p', 'Quién participó.'],
        ['  JOIN TM_Orador o', 'La universidad del orador.'],
        ['  GROUP BY p.id_orador', 'También una fila por orador: ya se pueden unir sin repetir nada.'],
        [')', 'Fin de las CTE.'],
        ["SELECT CONCAT(o.nombre, ' ', o.apellido) AS orador,", 'El nombre completo.'],
        ['  g.total,', 'Lo que ganó.'],
        ['  ROUND(100.0 * g.total / SUM(g.total) OVER(), 1) AS pct,', 'Su parte de todas las becas. La ventana suma **todas**, aunque luego solo se enseñen cinco.'],
        ['  t.debates, t.juez_propio', 'Las dos columnas de la otra CTE.'],
        ['FROM ganado g', 'El dinero.'],
        ['JOIN participa t', 'Los debates: una fila con una fila.'],
        ['  ON g.id_orador = t.id_orador', 'La clave común.'],
        ['JOIN TM_Orador o', 'Para el nombre.'],
        ['  ON g.id_orador = o.id_orador', 'La clave común.'],
        ['ORDER BY g.total DESC', 'De más a menos dinero.'],
        ['LIMIT 5', '**Lo que te llevas:** Iván Belmonte ganó 9300 €, el 11.4 %, y en sus **8** debates no hubo ni un juez de Torreblanca, su universidad. Entre los cinco solo suman **2** debates con un juez de su universidad, de 38. El dinero no apunta a los jueces. Guarda el nombre de Belmonte: vuelve a salir.'],
      ],
      errores: [
        'Unir las becas con los debates en la misma consulta: cada beca se repite en cada debate, y Belmonte saldría con 74400.',
        'Calcular el porcentaje entre los cinco primeros: hay que dividir entre las becas de toda la edición.',
      ],
    },
    {
      id: 'e8', nivel: 5, tipo: 'escribir', titulo: 'El mismo mentor en los dos lados',
      contexto: 'Todo el mundo mira a los jueces, pero hay otro conflicto del que nadie habla: dos rivales con el **mismo mentor**. Esa persona conoce el plan de los dos y puede preferir que gane uno. Como los mentores cambian, importa quién lo era **ese día**.',
      enunciado: 'Busca los debates de **2024** en los que dos oradores de **equipos distintos** tenían el mismo mentor el día del debate. Una etapa cuenta si había empezado y no había terminado; si `fecha_fin` está vacía, sigue abierta. Obtén `id_debate`, `fecha_debate`, `mentor`, `orador_1` (el del equipo 1) y `orador_2` (el del equipo 2), con nombre y apellido. Ordena por `id_debate`.',
      datos: ["SELECT mt.id_mentoria, o.apellido AS orador, me.apellido AS mentor, mt.fecha_inicio, mt.fecha_fin FROM TI_Mentoria mt JOIN TM_Orador o ON mt.id_orador = o.id_orador JOIN TM_Mentor me ON mt.id_mentor = me.id_mentor WHERE o.apellido IN ('Quiroga', 'Takemura') ORDER BY o.apellido, mt.fecha_inicio"],
      columnas: ['id_debate', 'fecha_debate', 'mentor', 'orador_1', 'orador_2'],
      ordenImporta: true,
      solucion: `WITH en_sala AS (
  SELECT d.id_debate, d.fecha_debate, p.equipo,
    CONCAT(o.nombre, ' ', o.apellido) AS orador,
    mt.id_mentor
  FROM TH_Debate d
  JOIN TM_Edicion ed
    ON d.id_edicion = ed.id_edicion
  JOIN TI_Debate_Orador p
    ON d.id_debate = p.id_debate
  JOIN TM_Orador o
    ON p.id_orador = o.id_orador
  JOIN TI_Mentoria mt
    ON p.id_orador = mt.id_orador
  WHERE ed.anio = 2024
    AND d.fecha_debate >= mt.fecha_inicio
    AND (mt.fecha_fin IS NULL OR d.fecha_debate <= mt.fecha_fin)
)
SELECT s1.id_debate, s1.fecha_debate,
  CONCAT(me.nombre, ' ', me.apellido) AS mentor,
  s1.orador AS orador_1,
  s2.orador AS orador_2
FROM en_sala s1
JOIN en_sala s2
  ON s1.id_debate = s2.id_debate
  AND s1.id_mentor = s2.id_mentor
  AND s1.equipo < s2.equipo
JOIN TM_Mentor me
  ON s1.id_mentor = me.id_mentor
ORDER BY s1.id_debate`,
      tambienValen: [
        `SELECT d.id_debate, d.fecha_debate, me.nombre || ' ' || me.apellido AS mentor, o1.nombre || ' ' || o1.apellido AS orador_1, o2.nombre || ' ' || o2.apellido AS orador_2 FROM TH_Debate d JOIN TM_Edicion ed ON d.id_edicion = ed.id_edicion JOIN TI_Debate_Orador a ON d.id_debate = a.id_debate AND a.equipo = 1 JOIN TI_Debate_Orador b ON d.id_debate = b.id_debate AND b.equipo = 2 JOIN TI_Mentoria x ON a.id_orador = x.id_orador JOIN TI_Mentoria y ON b.id_orador = y.id_orador AND x.id_mentor = y.id_mentor JOIN TM_Mentor me ON x.id_mentor = me.id_mentor JOIN TM_Orador o1 ON a.id_orador = o1.id_orador JOIN TM_Orador o2 ON b.id_orador = o2.id_orador WHERE ed.anio = 2024 AND d.fecha_debate BETWEEN x.fecha_inicio AND COALESCE(x.fecha_fin, d.fecha_debate) AND d.fecha_debate BETWEEN y.fecha_inicio AND COALESCE(y.fecha_fin, d.fecha_debate) ORDER BY d.id_debate`,
      ],
      pistas: [
        'Primero, una CTE con cada orador en cada debate de 2024 y **quién lo preparaba ese día**. Después, une la CTE consigo misma, como en el primer ejemplo: mismo debate, mismo mentor y equipo distinto.',
        'El día: `d.fecha_debate >= mt.fecha_inicio AND (mt.fecha_fin IS NULL OR d.fecha_debate <= mt.fecha_fin)`. Y para que cada pareja salga una vez, con el equipo 1 a la izquierda: `s1.equipo < s2.equipo`.',
      ],
      explicacion: [
        ['WITH en_sala AS (', 'Primer paso: quién participa y quién lo prepara ese día.'],
        ['  SELECT d.id_debate, d.fecha_debate, p.equipo,', 'El debate, el día y el equipo.'],
        ["    CONCAT(o.nombre, ' ', o.apellido) AS orador,", 'El nombre completo.'],
        ['    mt.id_mentor', 'Su mentor.'],
        ['  FROM TH_Debate d', 'Los debates.'],
        ['  JOIN TM_Edicion ed', 'Para el año.'],
        ['  JOIN TI_Debate_Orador p', 'Quién participó.'],
        ['  JOIN TM_Orador o', 'Para el nombre.'],
        ['  JOIN TI_Mentoria mt', 'Todas sus etapas, también las antiguas…'],
        ['  WHERE ed.anio = 2024', 'Solo esa edición.'],
        ['    AND d.fecha_debate >= mt.fecha_inicio', '… de las que solo valen las que ya habían empezado…'],
        ['    AND (mt.fecha_fin IS NULL OR d.fecha_debate <= mt.fecha_fin)', '… y seguían abiertas o acabaron más tarde.'],
        [')', 'Fin de la CTE.'],
        ['SELECT s1.id_debate, s1.fecha_debate,', 'El debate.'],
        ["  CONCAT(me.nombre, ' ', me.apellido) AS mentor,", 'Quién estaba en los dos lados.'],
        ['  s1.orador AS orador_1,', 'El del equipo 1.'],
        ['  s2.orador AS orador_2', 'El del equipo 2.'],
        ['FROM en_sala s1', 'La CTE, una vez…'],
        ['JOIN en_sala s2', '… y otra, con otro alias.'],
        ['  ON s1.id_debate = s2.id_debate', 'En el mismo debate…'],
        ['  AND s1.id_mentor = s2.id_mentor', '… con el mismo mentor…'],
        ['  AND s1.equipo < s2.equipo', '… y rivales. Con `<`, cada pareja sale una vez.'],
        ['JOIN TM_Mentor me', 'Para el nombre.'],
        ['  ON s1.id_mentor = me.id_mentor', 'La clave común.'],
        ['ORDER BY s1.id_debate', '**Lo que te llevas:** son **3** debates, y dos de ellos de los importantes. Joanne Fraser preparaba a Belmonte y a Vives, que se enfrentaron en la **semifinal**, y a Ferraro, que se jugó el **tercer puesto** contra Vives. Tampoco prueba nada, pero nadie lo había declarado. Esto no venía en la denuncia.'],
      ],
      errores: [
        'Olvidar `fecha_fin IS NULL`: se pierden las etapas que siguen abiertas y no sale **ningún** debate.',
        'No mirar las fechas: salen también parejas que compartieron mentor en años distintos.',
      ],
    },
    {
      id: 'e9', nivel: 4, tipo: 'escribir', titulo: 'El mismo juez, otra vez',
      contexto: 'Alguien ha seguido buscando por su cuenta y trae otro titular: "el juez **Peter Osborne** ha juzgado cuatro veces a Iván Belmonte, y Belmonte ha ganado **las cuatro**". Suena muy mal. Antes de contestar, mira cuántas parejas de juez y orador se han repetido tanto, y qué ha pasado en todas.',
      enunciado: 'Con los debates de **todas** las ediciones, obtén las parejas de juez y orador que han coincidido **4 veces o más**: `juez` y `orador` (nombre y apellido), `veces` (en cuántos debates) y `ganados` (cuántos de esos ganó el orador). Ordena de más a menos `veces`; si empatan, de más a menos `ganados`, y si no, por `orador`.',
      columnas: ['juez', 'orador', 'veces', 'ganados'],
      ordenImporta: true,
      solucion: `WITH parejas AS (
  SELECT d.id_juez, p.id_orador,
    COUNT(*) AS veces,
    SUM(CASE WHEN p.es_ganador = TRUE THEN 1 ELSE 0 END) AS ganados
  FROM TH_Debate d
  JOIN TI_Debate_Orador p
    ON d.id_debate = p.id_debate
  WHERE d.id_juez IS NOT NULL
  GROUP BY d.id_juez, p.id_orador
)
SELECT CONCAT(j.nombre, ' ', j.apellido) AS juez,
  CONCAT(o.nombre, ' ', o.apellido) AS orador,
  t.veces, t.ganados
FROM parejas t
JOIN TM_Juez j
  ON t.id_juez = j.id_juez
JOIN TM_Orador o
  ON t.id_orador = o.id_orador
WHERE t.veces >= 4
ORDER BY t.veces DESC, t.ganados DESC, orador`,
      tambienValen: [
        `SELECT j.nombre || ' ' || j.apellido AS juez, o.nombre || ' ' || o.apellido AS orador, COUNT(d.id_debate) AS veces, COUNT(CASE WHEN p.es_ganador THEN 1 END) AS ganados FROM TH_Debate d JOIN TM_Juez j ON d.id_juez = j.id_juez JOIN TI_Debate_Orador p ON d.id_debate = p.id_debate JOIN TM_Orador o ON p.id_orador = o.id_orador GROUP BY j.id_juez, j.nombre, j.apellido, o.id_orador, o.nombre, o.apellido HAVING COUNT(d.id_debate) > 3 ORDER BY veces DESC, ganados DESC, orador`,
      ],
      pistas: [
        'El juez está en `TH_Debate` y los oradores, en `TI_Debate_Orador`. Únelas y agrupa por las **dos** personas: cada grupo es una pareja.',
        '`GROUP BY d.id_juez, p.id_orador`, con `COUNT(*) AS veces` y `SUM(CASE WHEN p.es_ganador = TRUE THEN 1 ELSE 0 END) AS ganados`. Si lo haces en una CTE, fuera pones los nombres y `WHERE veces >= 4`.',
      ],
      explicacion: [
        ['WITH parejas AS (', 'Primer paso: una fila por pareja de juez y orador.'],
        ['  SELECT d.id_juez, p.id_orador,', 'Las dos personas.'],
        ['    COUNT(*) AS veces,', 'En cuántos debates coincidieron.'],
        ['    SUM(CASE WHEN p.es_ganador = TRUE THEN 1 ELSE 0 END) AS ganados', 'Cuántos ganó el orador.'],
        ['  FROM TH_Debate d', 'Aquí está el juez.'],
        ['  JOIN TI_Debate_Orador p', 'Y aquí, los oradores.'],
        ['    ON d.id_debate = p.id_debate', 'La clave común.'],
        ['  WHERE d.id_juez IS NOT NULL', 'Fuera las actas sin juez: si no, se juntarían como si fueran una persona.'],
        ['  GROUP BY d.id_juez, p.id_orador', '567 parejas distintas.'],
        [')', 'Fin de la CTE.'],
        ["SELECT CONCAT(j.nombre, ' ', j.apellido) AS juez,", 'El nombre del juez.'],
        ["  CONCAT(o.nombre, ' ', o.apellido) AS orador,", 'El del orador.'],
        ['  t.veces, t.ganados', 'Las dos cuentas.'],
        ['FROM parejas t', 'Lee la CTE.'],
        ['JOIN TM_Juez j', 'Para el nombre del juez.'],
        ['  ON t.id_juez = j.id_juez', 'La clave común.'],
        ['JOIN TM_Orador o', 'Para el nombre del orador.'],
        ['  ON t.id_orador = o.id_orador', 'La clave común.'],
        ['WHERE t.veces >= 4', 'Quedan **8** parejas de 567.'],
        ['ORDER BY t.veces DESC, t.ganados DESC, orador', '**Lo que te llevas:** el dato es cierto, pero está **elegido**. Jack Fielding también ganó las 4 con Denise Gagnon, y Mao Kishida perdió las 4 con Renzo Galli. Si miras 567 parejas, alguna racha sale **por casualidad**. Además, quien gana sigue en el campeonato y vuelve a coincidir con los mismos jueces. Lo que sí puedes proponer es que un juez no repita tanto con la misma persona.'],
      ],
      errores: [
        'Agrupar solo por el orador: cuenta todos sus debates, no los de cada juez.',
        'Agrupar por el apellido: si dos personas se llaman igual, se mezclan. Agrupa por los `id`.',
      ],
    },
    {
      id: 'e10', nivel: 5, tipo: 'test', titulo: '¿Qué le dirías a la directora?',
      contexto: 'Reunión final. Tienes esto:\n• En 2024, el juez era de la universidad de algún orador en **10** de 56 debates. En las cuatro ediciones anteriores, en 8 de 218.\n• En **8** de esos 10 había otro juez libre. Ningún juez repite más de dos veces.\n• El equipo de la universidad del juez gana el **50 %** (8 de 16).\n• Lipova no tiene 9 títulos, sino 5, y quien más dinero ganó no tuvo ningún juez de su universidad.\n• En **3** debates, los dos rivales tenían la misma mentora. Uno era una semifinal y otro, el del tercer puesto.',
      enunciado: 'La directora pregunta: "¿Abro una investigación a los jueces o no pasa nada?". ¿Qué le recomiendas?',
      opciones: [
        { texto: 'Cambiar la norma, no señalar a nadie: comprobar la universidad antes de asignar un juez y obligar a declarar los mentores. Y pedir explicaciones por los 3 debates con mentora compartida.', porque: 'Separa las dos preguntas: el reparto falló y tiene arreglo, y no hay señal de favores. Además avisa de lo que nadie había visto. Pedir explicaciones no es acusar: quizá la organización lo sabía.' },
        { texto: 'Investigar a los jueces de los 10 debates: si había otros libres y juzgaron ellos, es que querían estar ahí.', porque: 'Los jueces no eligen el debate: se lo asignan. Y los suyos ganaron la mitad de las veces, ni más ni menos. Lo que falló es el **reparto**.' },
        { texto: 'Contestar que está demostrado que no hubo favores y cerrar el caso.', porque: 'Con 16 debates no se demuestra: una ayuda pequeña no se notaría. Y cerrar el caso deja sin arreglar el reparto, que sí falló, y sin mirar los mentores compartidos.' },
        { texto: 'Repetir los 10 debates con un juez neutral, empezando por los que ganó el equipo del juez.', porque: 'No hay ninguna prueba de que el juez cambiara un resultado, y repetir solo los que ganó el equipo del juez castiga a quien no hizo nada. Es una decisión enorme con muy pocos datos.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Tabla intermedia:** una fila por orador **y** debate. Cuenta debates con `COUNT(DISTINCT id_debate)`.',
      '**¿Pasa con alguno?** `MAX(CASE WHEN … THEN 1 ELSE 0 END)` vale 1 si se cumple en una fila del grupo.',
      '**Unir una tabla consigo misma:** dos alias y `a.id < b.id`, para que cada pareja salga una vez.',
      '**¿Vigente ese día?** `dia >= fecha_inicio AND (fecha_fin IS NULL OR dia <= fecha_fin)`.',
      '**¿Quién estaba libre?** `CROSS JOIN` para probar todas las opciones y `LEFT JOIN` para ver cuáles quedan vacías.',
      '**Dos cuentas de tablas distintas:** cada una en su CTE, con una fila por persona, y después el `JOIN`.',
      '**Comprueba el total:** si hay 25 finales, los títulos no pueden sumar 40.',
      '**La conclusión:** "no se ve" no es "no existe", y un conflicto de interés no es una trampa.',
    ],
    codigo: `-- Quién preparaba a quién el 31/7/2024
SELECT o.apellido AS orador,
  me.apellido AS mentor
FROM TI_Mentoria mt
JOIN TM_Orador o
  ON mt.id_orador = o.id_orador
JOIN TM_Mentor me
  ON mt.id_mentor = me.id_mentor
WHERE mt.fecha_inicio <= '2024-07-31'
  AND (mt.fecha_fin IS NULL
    OR mt.fecha_fin >= '2024-07-31')
ORDER BY orador`,
  },

  test: [
    {
      pregunta: 'En un taller hay 5 personas. Unes la tabla consigo misma con `a.id < b.id` para sacar todas las parejas. ¿Cuántas filas salen?',
      opciones: ['10', '20', '25', '5'],
      correcta: 0,
      explicacion: '**10** parejas distintas. Con `<>` serían 20, porque cada una sale dos veces, y sin condición, 25: también cada persona consigo misma.',
    },
    {
      pregunta: 'La tabla de arriba son los contratos de una empresa. ¿Cuántos encuentra `WHERE \'2024-05-10\' BETWEEN inicio AND fin`?',
      datos: ["SELECT 'Limpieza' AS contrato, '2023-01-01'::date AS inicio, '2024-12-31'::date AS fin UNION ALL SELECT 'Internet', '2022-03-01', NULL UNION ALL SELECT 'Alarma', '2024-06-01', NULL UNION ALL SELECT 'Alquiler', '2020-09-01', NULL"],
      opciones: ['1', '3', '4', '2'],
      correcta: 0,
      explicacion: 'Solo **Limpieza**. Internet y Alquiler también estaban vigentes, pero su `fin` está vacío y comparar con `NULL` nunca es verdad. Falta el `OR fin IS NULL`.',
    },
    {
      pregunta: 'Una universidad gana dos finales individuales y una de parejas. Cuentas con `COUNT(*)` las filas ganadoras de `TI_Debate_Orador`. ¿Cuántos títulos salen?',
      opciones: ['4', '3', '2', '6'],
      correcta: 0,
      explicacion: 'Una fila por cada individual y **dos** por la de parejas: 4. Son 3 títulos, y salen bien con `COUNT(DISTINCT id_debate)`.',
    },
    {
      pregunta: 'Una clienta tiene 3 facturas, que suman 900 €, y 4 llamadas a soporte. Unes las dos tablas por `id_cliente` y sumas las facturas. ¿Qué total sale?',
      opciones: ['3600 €', '900 €', '2700 €', '1200 €'],
      correcta: 0,
      explicacion: 'Cada factura se repite en las 4 llamadas: 900 × 4 = **3600 €**. Haz cada cuenta en su CTE y únelas después.',
    },
    {
      pregunta: 'En una empresa, 6 compras se hicieron a familiares de quien las aprobó. Pagaron lo mismo que en las demás. ¿Qué le dices a tu jefa?',
      opciones: [
        'Que no se ve sobreprecio, pero hace falta una norma para que nadie apruebe compras a su familia',
        'Que hay fraude: seis compras no pueden ser casualidad',
        'Que no hay ningún problema, porque el precio era el normal',
        'Que está demostrado que esas seis personas son honradas',
      ],
      correcta: 0,
      explicacion: 'Son dos preguntas: si hubo **conflicto** (sí) y si hubo **daño** (no se ve, y son pocos casos). La norma evita tener que hacerse la segunda.',
    },
  ],
};
