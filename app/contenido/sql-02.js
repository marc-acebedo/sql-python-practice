// Tema SQL-2 · SELECT y WHERE básico
// Formato de texto: `código` y **negrita**. Cada ejercicio de SQL se corrige ejecutando su `solucion`.

export default {
  base: 'peliculas',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Una tabla de pedidos puede tener miles de filas y muchas columnas. Con `SELECT` eliges **qué columnas** ver y con `WHERE` te quedas **solo con las filas que te interesan**: por ejemplo, los pedidos enviados a Portugal con un transporte de más de 100 €.',

  explicacion: {
    bullets: [
      'Una consulta `SELECT` le dice a la base de datos **qué información quieres que te devuelva**: de toneladas de datos, solo lo que necesitas.',
      '`SELECT` elige las **columnas**, `FROM` dice de qué **tabla** salen y `WHERE` filtra las **filas**.',
      '`SELECT *` trae **todas** las columnas. Sirve para echar un vistazo a una tabla.',
      '`WHERE` es opcional: sin él salen todas las filas.',
      'Los **textos** van entre comillas simples (`\'España\'`) y escritos igual que en la tabla. Los **números**, sin comillas (`2011`).',
      'Las palabras clave dan igual en mayúsculas o minúsculas (`select` = `SELECT`), pero los textos no: `\'españa\'` no es `\'España\'`.',
      'Los comandos de SQL se dividen en 4 grupos: **DDL** (definir tablas, como `CREATE TABLE`), **DML** (manipular datos), **DCL** (permisos) y **TCL** (transacciones).',
    ],
    sintaxis: [
      { codigo: 'SELECT Nombre, Posición', nota: 'Las columnas que quieres ver, separadas por comas (o `*` para todas).' },
      { codigo: 'FROM Empleados', nota: 'La tabla de donde salen los datos.' },
      { codigo: 'WHERE Edad > 50', nota: 'La condición: solo salen las filas que la cumplen.' },
      { codigo: ';', nota: 'Fin de la consulta. En la app es opcional.' },
    ],
    operadores: [
      { op: '=', significa: 'igual a', ejemplo: "genero = 'Drama'" },
      { op: '<>', significa: 'distinto de', ejemplo: "pais_origen <> 'España'" },
      { op: '<  >  <=  >=', significa: 'menor, mayor, menor o igual, mayor o igual', ejemplo: 'anio_estreno >= 2016' },
      { op: 'IN (…)', significa: 'está en la lista', ejemplo: 'pk_id_pelicula IN (11, 12)' },
      { op: 'AND', significa: 'se cumplen **las dos** condiciones', ejemplo: "director = 'Olivia Serra' AND anio_estreno > 2016" },
      { op: 'OR', significa: 'se cumple **al menos una**', ejemplo: 'pk_id_actor = 1 OR pk_id_actor = 10' },
      { op: 'NOT', significa: 'lo contrario', ejemplo: "NOT pais_origen = 'España'" },
    ],
    ejemplos: [
      {
        titulo: 'Empleados con más de 50 años',
        base: 'empleados',
        sql: 'SELECT Nombre, Posición\nFROM Empleados\nWHERE Edad > 50;',
        comentarios: [
          '`SELECT Nombre, Posición`: de cada empleado, solo queremos estas dos columnas.',
          '`FROM Empleados`: los datos salen de la tabla Empleados (8 filas).',
          '`WHERE Edad > 50`: solo pasan Rosa (54), Esteban (64) y Pilar (58).',
        ],
        minireto: {
          pregunta: "Cambia `Edad > 50` por `Posición = 'Ventas'`. Antes de ejecutar: ¿cuántas filas saldrán?",
          respuesta: '3: Iván, Esteban y Pilar. Esteban y Pilar ya salían antes, porque además tienen más de 50 años.',
        },
      },
      {
        titulo: 'Dos actores por su id',
        base: 'peliculas',
        sql: 'SELECT nombre\nFROM actor\nWHERE pk_id_actor = 1 OR pk_id_actor = 10',
        comentarios: [
          '`SELECT nombre`: solo el nombre del actor.',
          '`FROM actor`: la tabla de actores (10 filas).',
          '`WHERE pk_id_actor = 1 OR pk_id_actor = 10`: pasa la fila si su id es 1 **o** si es 10.',
        ],
        minireto: {
          pregunta: 'Cambia `OR` por `AND`. ¿Qué crees que saldrá?',
          respuesta: 'Ninguna fila: ningún actor tiene a la vez el id 1 y el id 10. Con `AND` se tienen que cumplir las dos condiciones en la misma fila.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir un texto sin comillas o con comillas dobles: `WHERE genero = Drama` o `"Drama"`. PostgreSQL cree que es una columna. Lo correcto es `\'Drama\'`.',
      'Poner una coma después de la última columna: `SELECT titulo, FROM peliculas`.',
      'Escribir el valor distinto a como está en la tabla (`\'españa\'`, `\'Ciencia ficcion\'`): no da error, pero salen 0 filas.',
      'Mezclar `AND` y `OR` sin paréntesis: `AND` se aplica antes que `OR` y el filtro no hace lo que crees.',
      'Escribir números con puntos de miles: `sueldo > 1.000.000` da error. Se escribe `1000000`.',
    ],
  },

  video: {
    titulo: 'SQL Basics Tutorial For Beginners | Where Statement | 3/4',
    canal: 'Alex The Analyst',
    url: 'https://www.youtube.com/watch?v=A9TOuDZTPDU',
    duracion: '7:58',
    idioma: 'Inglés',
    nota: 'Usa SQL Server, pero `SELECT` y `WHERE` se escriben igual que en PostgreSQL. Al final también enseña `LIKE` e `IS NULL`, que veremos en el tema 4.',
    comprobado: '2026-12-19',
  },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento (con los datos a la vista) ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Mira la tabla `peliculas`. ¿Qué devuelve esta consulta?',
      datos: ['SELECT titulo, anio_estreno FROM peliculas'],
      codigo: 'SELECT titulo\nFROM peliculas\nWHERE anio_estreno > 2015',
      opciones: [
        { texto: 'El paso del norte, La trinchera blanca y Hotel Invierno', porque: 'Son las películas de 2016, 2018 y 2024: las únicas posteriores a 2015.' },
        { texto: 'Órbita cero, El paso del norte, La trinchera blanca y Hotel Invierno', porque: 'Órbita cero es de 2015, y `>` significa "mayor que": no incluye el 2015. Para incluirlo sería `>= 2015`.' },
        { texto: 'Todas las columnas de El paso del norte, La trinchera blanca y Hotel Invierno', porque: 'Solo sale la columna `titulo`, porque es la única que hay en el `SELECT`. Todas las columnas saldrían con `SELECT *`.' },
        { texto: 'Un error, porque 2015 va entre comillas', porque: 'Los números se escriben sin comillas. La consulta es correcta.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Mira la tabla `actor`. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT nombre, pais_origen FROM actor'],
      codigo: "SELECT nombre\nFROM actor\nWHERE pais_origen = 'España' OR pais_origen = 'Portugal'",
      opciones: [
        { texto: '0', porque: 'Saldrían 0 con `AND`, porque nadie es de los dos países a la vez. Con `OR` basta con que se cumpla una de las dos condiciones.' },
        { texto: '2', porque: 'Esos son solo los de España. Con `OR` también salen los de Portugal.' },
        { texto: '3', porque: 'Nerea Salvatierra y Iker Montalbán (España) y Inês Valadares (Portugal).' },
        { texto: '10', porque: 'El `WHERE` deja fuera a los actores que no son ni de España ni de Portugal.' },
      ],
      correcta: 2,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Completa la consulta para obtener el nombre de los actores de España.',
      plantilla: "SELECT nombre\nFROM actor\n[[WHERE]] pais_origen [[=]] 'España'",
      solucion: "SELECT nombre\nFROM actor\nWHERE pais_origen = 'España'",
      pistas: [
        'El primer hueco es la cláusula que filtra filas.',
        'El segundo hueco es el operador que significa "igual a".',
      ],
      explicacion: [
        ['SELECT nombre', 'Solo queremos el nombre.'],
        ['FROM actor', 'De la tabla de actores.'],
        ["WHERE pais_origen = 'España'", 'Solo las filas cuyo país es exactamente España.'],
      ],
      errores: ['Usar `==` (como en Python): en SQL el igual es un solo `=`.'],
    },

    // ---------- Nivel 3 · Escribir (de menos a más) ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **título** y el **director** de todas las películas dirigidas por Olivia Serra.',
      solucion: "SELECT titulo, director\nFROM peliculas\nWHERE director = 'Olivia Serra'",
      pistas: [
        'Necesitas dos columnas en el `SELECT` y una condición en el `WHERE`.',
        "Compara la columna `director` con el texto `'Olivia Serra'`, entre comillas simples.",
      ],
      explicacion: [
        ['SELECT titulo, director', 'Las dos columnas que pide el enunciado, separadas por una coma.'],
        ['FROM peliculas', 'De la tabla de películas.'],
        ["WHERE director = 'Olivia Serra'", 'Solo sus películas. Salen 5: Memoria prestada, El último tren nocturno, Órbita cero, La trinchera blanca y Hotel Invierno.'],
      ],
      errores: [
        'Escribir solo `\'Serra\'`: con `=` el texto tiene que ser exactamente igual al de la tabla.',
        'Usar comillas dobles: `"Olivia Serra"` se interpreta como el nombre de una columna.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **rol** y el **sueldo** de los papeles del reparto con un sueldo de **500 000 € o más**.',
      solucion: 'SELECT rol, sueldo\nFROM reparto\nWHERE sueldo >= 500000',
      pistas: [
        'Los datos están en la tabla `reparto`.',
        '"500 000 € o más" incluye los 500 000 € justos: usa `>=`, y escribe el número sin puntos.',
      ],
      explicacion: [
        ['SELECT rol, sueldo', 'Las dos columnas que se piden.'],
        ['FROM reparto', 'La tabla que relaciona actores y películas, con su rol y su sueldo.'],
        ['WHERE sueldo >= 500000', '"O más" incluye el 500 000 justo (Carla Monte cobra exactamente eso). Salen 9 papeles.'],
      ],
      errores: [
        'Usar `>`: se pierde el papel que cobra exactamente 500 000 €.',
        'Escribir `500.000`: no da error, pero para SQL es 500 (el punto es el decimal) y salen los 17 papeles. Con `500,000` sí da error. Los números van sin separadores de miles.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **nombre** y el **país de origen** de los actores que **no** son de Argentina.',
      solucion: "SELECT nombre, pais_origen\nFROM actor\nWHERE pais_origen <> 'Argentina'",
      pistas: [
        'Necesitas el operador "distinto de".',
        "En SQL, \"distinto de\" se escribe `<>`. También vale `NOT pais_origen = 'Argentina'`.",
      ],
      explicacion: [
        ['SELECT nombre, pais_origen', 'Las dos columnas que se piden.'],
        ['FROM actor', 'De la tabla de actores.'],
        ["WHERE pais_origen <> 'Argentina'", 'Todas las filas menos las de Argentina: salen 7 actores.'],
      ],
      errores: ['Escribir `!=`: en PostgreSQL también funciona, pero aquí usamos `<>`, que es el estándar.'],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **título** y el **género** de las películas de **Drama, Bélico o Aventura**. Usa una lista de valores.',
      solucion: "SELECT titulo, genero\nFROM peliculas\nWHERE genero IN ('Drama', 'Bélico', 'Aventura')",
      pistas: [
        'Hay un operador que comprueba si un valor "está en la lista".',
        "`WHERE genero IN ('Drama', 'Bélico', 'Aventura')`: cada texto entre comillas simples y la lista entre paréntesis.",
      ],
      explicacion: [
        ['SELECT titulo, genero', 'Las dos columnas que se piden.'],
        ['FROM peliculas', 'De la tabla de películas.'],
        ["WHERE genero IN ('Drama', 'Bélico', 'Aventura')", 'Pasa la fila si su género está en la lista. Salen 3: El paso del norte, La trinchera blanca y Hotel Invierno.'],
      ],
      errores: [
        "Escribir los géneros sin tilde (`'Belico'`): el texto tiene que ser idéntico al de la tabla.",
        "Usar `=` con una lista: `genero = ('Drama', 'Bélico')` da error. Con una lista se usa `IN`.",
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **título** y el **año de estreno** de las películas de Olivia Serra estrenadas **en 2015 o después**.',
      solucion: "SELECT titulo, anio_estreno\nFROM peliculas\nWHERE director = 'Olivia Serra'\n  AND anio_estreno >= 2015",
      pistas: [
        'Hay dos condiciones que se tienen que cumplir a la vez.',
        "Une `director = 'Olivia Serra'` y `anio_estreno >= 2015` con `AND`.",
      ],
      explicacion: [
        ['SELECT titulo, anio_estreno', 'Las dos columnas que se piden.'],
        ['FROM peliculas', 'De la tabla de películas.'],
        ["WHERE director = 'Olivia Serra'", 'Primera condición: que sea de Serra…'],
        ['  AND anio_estreno >= 2015', '…y además (`AND`) de 2015 o después. Salen 3: Órbita cero, La trinchera blanca y Hotel Invierno.'],
      ],
      errores: [
        'Usar `> 2015`: se pierde Órbita cero, que es justo de 2015.',
        'Usar `OR`: saldrían todas las de Serra y además todas las de 2015 en adelante.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Esta consulta quiere el título de las películas de género Drama, pero da error. Corrígela.',
      codigoConError: 'SELECT titulo\nFROM peliculas\nWHERE genero = Drama',
      solucion: "SELECT titulo\nFROM peliculas\nWHERE genero = 'Drama'",
      pistas: [
        'Ejecútala y lee el error: ¿qué cree PostgreSQL que es `Drama`?',
        'Los textos van entre comillas simples.',
      ],
      explicacion: [
        ['SELECT titulo', 'Esta línea estaba bien.'],
        ['FROM peliculas', 'Esta también.'],
        ["WHERE genero = 'Drama'", 'Sin comillas, PostgreSQL busca una **columna** llamada drama. Con comillas simples, es el **texto** Drama.'],
      ],
      errores: ['Usar comillas dobles (`"Drama"`): en PostgreSQL las comillas dobles también son para nombres de columnas.'],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Se quieren el título y el año de las películas de **Ciencia Ficción o de Acción** estrenadas **después de 2012**. La consulta no da error, pero devuelve una película de más. Corrígela.',
      codigoConError: "SELECT titulo, anio_estreno\nFROM peliculas\nWHERE genero = 'Ciencia Ficción' OR genero = 'Acción' AND anio_estreno > 2012",
      solucion: "SELECT titulo, anio_estreno\nFROM peliculas\nWHERE (genero = 'Ciencia Ficción' OR genero = 'Acción') AND anio_estreno > 2012",
      pistas: [
        'Ejecútala: ¿qué película sobra y de qué año es?',
        '`AND` se aplica antes que `OR`. Usa paréntesis para que el `OR` se calcule primero, o usa `IN`.',
      ],
      explicacion: [
        ['SELECT titulo, anio_estreno', 'Esta línea estaba bien.'],
        ['FROM peliculas', 'Esta también.'],
        ["WHERE (genero = 'Ciencia Ficción' OR genero = 'Acción')", 'Los paréntesis hacen que primero se elija el género…'],
        ['AND anio_estreno > 2012', '…y después se aplique el año a los dos géneros. Sin paréntesis, el año solo se aplicaba a Acción y se colaba Memoria prestada (2011).'],
      ],
      errores: ["Otra solución igual de buena: `WHERE genero IN ('Ciencia Ficción', 'Acción') AND anio_estreno > 2012`."],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Producción quiere revisar los papeles mejor pagados de **Memoria prestada** (película 11) y **El paso del norte** (película 12) antes de negociar una secuela.',
      enunciado: 'Obtén **todos los datos** del reparto de esas dos películas con un sueldo de **más de un millón**.',
      solucion: 'SELECT *\nFROM reparto\nWHERE pk_fk_id_pelicula IN (11, 12)\n  AND sueldo > 1000000',
      pistas: [
        '"Todos los datos" son todas las columnas. Las películas se identifican por `pk_fk_id_pelicula`.',
        'Combina una lista con `IN` y una comparación de sueldo con `AND`.',
      ],
      explicacion: [
        ['SELECT *', 'Todas las columnas del reparto.'],
        ['FROM reparto', 'La tabla con los sueldos.'],
        ['WHERE pk_fk_id_pelicula IN (11, 12)', 'Solo Memoria prestada y El paso del norte…'],
        ['  AND sueldo > 1000000', '…y de esos papeles, los de más de un millón. Los dos son de Bruno Iriarte: Andrés Vela y Capitán Roca.'],
      ],
      errores: ['Usar `OR` en lugar de `AND`: saldrían todos los papeles de esas dos películas, aunque cobren poco, y también los de más de un millón de cualquier otra.'],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir', base: 'northwind',
      contexto: 'El equipo de logística de Northwind cree que los envíos a **Francia** salen caros. Antes de renegociar con las empresas de transporte, quiere ver los pedidos con un coste de envío (`freight`) de **más de 100**.',
      enunciado: 'Obtén el **id del pedido**, el **id del cliente** y el **coste de envío** de los pedidos enviados a Francia con un `freight` de más de 100. Usa la tabla `orders` y mira sus columnas en el panel de tablas.',
      solucion: "SELECT order_id, customer_id, freight\nFROM orders\nWHERE ship_country = 'France'\n  AND freight > 100",
      pistas: [
        'Busca en `orders` la columna con el país de envío. Los datos de Northwind están en inglés.',
        "La condición es `ship_country = 'France'` y además (`AND`) un `freight` mayor que 100.",
      ],
      explicacion: [
        ['SELECT order_id, customer_id, freight', 'El id del pedido, el del cliente y el coste de envío.'],
        ['FROM orders', 'La tabla de pedidos (830 filas).'],
        ["WHERE ship_country = 'France'", "Solo los pedidos enviados a Francia. En la tabla está en inglés: 'France'."],
        ['  AND freight > 100', 'Y que el envío haya costado más de 100. Salen 13 pedidos.'],
      ],
      errores: [
        "Escribir `'Francia'`: los datos de Northwind están en inglés y saldrían 0 filas.",
        'Usar `country`: esa columna está en `customers`. En `orders`, el país de envío es `ship_country`.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`SELECT columnas FROM tabla WHERE condición;`',
      '`*` = todas las columnas. Sin `WHERE` salen todas las filas.',
      'Comparar: `=`, `<>` (distinto), `<`, `>`, `<=`, `>=`.',
      'Combinar: `AND` (las dos), `OR` (al menos una), `NOT` (lo contrario).',
      '`columna IN (a, b)` = `columna = a OR columna = b`.',
      "Textos entre comillas simples y escritos igual que en la tabla (`'España'`). Números sin comillas ni puntos (`10000000`).",
      '`AND` va antes que `OR`: si mezclas los dos, usa paréntesis.',
      'Grupos de comandos: **DDL** (definir), **DML** (manipular), **DCL** (permisos), **TCL** (transacciones).',
    ],
    codigo: "SELECT titulo, director\nFROM peliculas\nWHERE genero IN ('Drama', 'Bélico')\n  AND anio_estreno >= 2015;",
  },

  test: [
    {
      pregunta: '`CREATE TABLE` define la estructura de una tabla. ¿A qué grupo de comandos pertenece?',
      opciones: ['DDL', 'DML', 'DCL', 'TCL'],
      correcta: 0,
      explicacion: 'DDL (Data Definition Language) son los comandos que definen la estructura: crear, cambiar o borrar tablas.',
    },
    {
      pregunta: '¿Qué consulta devuelve los actores de España o de Portugal?',
      opciones: [
        "SELECT nombre FROM actor WHERE pais_origen IN ('España', 'Portugal')",
        "SELECT nombre FROM actor WHERE pais_origen = 'España' AND pais_origen = 'Portugal'",
        "SELECT nombre FROM actor WHERE pais_origen = ('España', 'Portugal')",
        'SELECT nombre FROM actor WHERE pais_origen IN (España, Portugal)',
      ],
      codigo: true,
      correcta: 0,
      explicacion: '`IN` comprueba si el valor está en la lista. Con `AND` saldrían 0 filas, `=` no acepta una lista y los textos necesitan comillas.',
    },
    {
      pregunta: '¿Qué significa `<>` en un `WHERE`?',
      opciones: ['Distinto de', 'Menor o igual que', 'Está en la lista', 'Mayor que'],
      correcta: 0,
      explicacion: "`<>` es \"distinto de\": `pais_origen <> 'España'` deja pasar todo lo que no es España.",
    },
    {
      pregunta: "Escribes `WHERE genero = 'drama'` y salen 0 filas, aunque Hotel Invierno es un Drama. ¿Por qué?",
      opciones: [
        'Porque el texto tiene que ser exactamente igual que en la tabla, también en mayúsculas',
        'Porque los textos van entre comillas dobles',
        'Porque `=` no funciona con textos',
        'Porque falta `SELECT *`',
      ],
      correcta: 0,
      explicacion: "En la tabla está escrito 'Drama', con D mayúscula. Las palabras clave dan igual en mayúsculas o minúsculas, pero los textos no.",
    },
    {
      pregunta: 'Mira la tabla `peliculas`. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT titulo, anio_estreno, director FROM peliculas'],
      codigoPregunta: "SELECT titulo\nFROM peliculas\nWHERE director = 'Olivia Serra'\n  AND anio_estreno < 2013",
      opciones: ['1', '2', '5', '0'],
      correcta: 0,
      explicacion: 'De las 5 películas de Serra, solo Memoria prestada (2011) es anterior a 2013. El último tren nocturno es de 2013 y `<` no incluye el 2013.',
    },
  ],
};
