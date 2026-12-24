// Tema SQL-3 · Ordenar, limitar, alias y DISTINCT

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Un informe se lee mejor **ordenado** y con **nombres de columna claros**, y muchas veces solo interesan los primeros: los 5 productos más caros o los 3 últimos pedidos. Para eso sirven `ORDER BY`, `AS` y `LIMIT`. Y `DISTINCT` quita las filas repetidas: por ejemplo, para ver la lista de países sin repetir.',

  explicacion: {
    bullets: [
      '`ORDER BY columna` **ordena** el resultado. Por defecto, de menor a mayor (`ASC`); con `DESC`, de mayor a menor.',
      'Puedes ordenar por **varias columnas**: `ORDER BY country, contact_name` ordena por país y, dentro de cada país, por nombre.',
      '`LIMIT n` se queda con las **n primeras filas**. Junto a `ORDER BY … DESC` da el "top n".',
      '`AS` pone un **alias** (otro nombre) a una columna del resultado: `company_name AS compania`.',
      'Si el alias lleva espacios, va entre **comillas dobles**: `AS "Nombre completo"`. También si quieres conservar las mayúsculas: sin comillas, `AS Total` sale como `total`.',
      '`SELECT DISTINCT` quita las **filas repetidas** del resultado.',
      'El orden de las cláusulas es fijo: `SELECT … FROM … WHERE … ORDER BY … LIMIT`.',
    ],
    sintaxis: [
      { codigo: 'SELECT DISTINCT country AS pais', nota: 'Las columnas (con `DISTINCT`, sin repetir) y su alias con `AS`.' },
      { codigo: 'FROM customers', nota: 'La tabla.' },
      { codigo: 'ORDER BY pais DESC', nota: 'Cómo se ordena: `ASC` (por defecto) o `DESC`. Se puede usar el alias.' },
      { codigo: 'LIMIT 5', nota: 'Cuántas filas quieres como máximo. Siempre al final.' },
    ],
    operadoresTitulo: 'Las piezas nuevas',
    operadoresColumnas: ['Pieza', 'Qué hace'],
    operadores: [
      { op: 'ORDER BY col', significa: 'ordena de menor a mayor (A→Z, 1→9, fechas antiguas primero)', ejemplo: 'ORDER BY anio_estreno' },
      { op: 'ORDER BY col DESC', significa: 'ordena de mayor a menor', ejemplo: 'ORDER BY sueldo DESC' },
      { op: 'ORDER BY a, b', significa: 'ordena por `a` y, si empatan, por `b`', ejemplo: 'ORDER BY country, contact_name' },
      { op: 'LIMIT n', significa: 'se queda con las n primeras filas', ejemplo: 'LIMIT 2' },
      { op: 'col AS alias', significa: 'cambia el nombre de la columna en el resultado', ejemplo: 'contact_name AS nombre' },
      { op: 'SELECT DISTINCT', significa: 'quita las filas repetidas', ejemplo: 'SELECT DISTINCT country' },
    ],
    ejemplos: [
      {
        titulo: 'El reparto ordenado por sueldo',
        base: 'peliculas',
        sql: 'SELECT pk_fk_id_actor, pk_fk_id_pelicula, sueldo\nFROM reparto\nORDER BY sueldo DESC',
        comentarios: [
          '`SELECT …`: el id del actor, el de la película y el sueldo.',
          '`FROM reparto`: la tabla con los sueldos de cada papel.',
          '`ORDER BY sueldo DESC`: primero el sueldo más alto (Iriarte en El paso del norte, 1,9 millones).',
        ],
        minireto: {
          pregunta: 'Añade `LIMIT 1` al final. ¿Qué fila crees que quedará?',
          respuesta: 'Solo la del sueldo más alto: actor 1 (Bruno Iriarte), película 12 (El paso del norte), 1 900 000. Con `ORDER BY … DESC LIMIT 1` sacas el máximo con toda su fila.',
        },
      },
      {
        titulo: 'Clientes de España para el CRM',
        sql: "SELECT company_name AS compania, contact_name AS nombre, city AS ciudad\nFROM customers\nWHERE country = 'Spain'\nORDER BY contact_name",
        comentarios: [
          '`company_name AS compania`: la columna sale en el resultado con el nombre `compania`.',
          '`WHERE country = \'Spain\'`: solo los clientes de España (Northwind está en inglés).',
          '`ORDER BY contact_name`: por orden alfabético del contacto. Sin `ORDER BY`, el orden no está garantizado.',
        ],
        minireto: {
          pregunta: 'Cambia la primera línea por `SELECT DISTINCT city AS ciudad` (quita las otras dos columnas y el `ORDER BY`). ¿Cuántas filas saldrán?',
          respuesta: '3: Barcelona, Madrid y Sevilla. Hay 5 clientes en España, pero 3 son de Madrid y `DISTINCT` deja cada ciudad una sola vez.',
        },
      },
    ],
    erroresTipicos: [
      'Poner `ORDER BY` antes del `WHERE`: el orden de las cláusulas es fijo y da error de sintaxis.',
      'Olvidar `DESC` cuando quieres "los más caros": sin él salen los más baratos.',
      'Usar `LIMIT` sin `ORDER BY`: te quedas con filas cualquiera, no con "las primeras" de nada.',
      'Poner un alias con espacios sin comillas dobles: `AS Nombre completo` da error. Es `AS "Nombre completo"`.',
      'Pensar que `DISTINCT` afecta solo a la primera columna: quita las filas **enteras** repetidas.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Limit and Aliasing")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=2861s',
      duracion: 'capítulo de 3 min (empieza en el 47:41)',
      idioma: 'Inglés',
      nota: 'Usa MySQL: `LIMIT` y `AS` se escriben igual que en PostgreSQL.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'SQL Basics Tutorial For Beginners | Group By + Order By Statements | 4/4',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=LXwfzIRD-Ds',
      duracion: '8:08',
      idioma: 'Inglés',
      nota: 'La parte de `ORDER BY` está en la segunda mitad. `GROUP BY` lo veremos en el tema 7.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'peliculas',
      enunciado: 'Mira la tabla `peliculas`. ¿Qué película sale **la primera** con esta consulta?',
      datos: ['SELECT titulo, anio_estreno FROM peliculas'],
      codigo: 'SELECT titulo\nFROM peliculas\nORDER BY anio_estreno DESC',
      opciones: [
        { texto: 'Hotel Invierno', porque: 'Es la de 2024, el año más alto. Con `DESC` el orden va de mayor a menor.' },
        { texto: 'Cartas a Lisboa', porque: 'Cartas a Lisboa (1998) es la más antigua: saldría la primera con `ASC` (o sin poner nada), no con `DESC`.' },
        { texto: 'Memoria prestada', porque: 'Memoria prestada es de 2011. `ORDER BY` no deja las filas en el orden de la tabla: las ordena por el año.' },
        { texto: 'Un error, porque anio_estreno no está en el SELECT', porque: 'Se puede ordenar por una columna aunque no se muestre. La consulta es correcta.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test', base: 'peliculas',
      enunciado: 'Mira la tabla `peliculas`. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT titulo, director FROM peliculas'],
      codigo: 'SELECT DISTINCT director\nFROM peliculas',
      opciones: [
        { texto: '4', porque: 'Olivia Serra, Helena Prats, Samuel Ibarra y Marta Kessler. Serra sale 5 veces en la tabla, pero `DISTINCT` la deja una sola vez.' },
        { texto: '8', porque: 'Hay 8 películas, pero `DISTINCT` quita los directores repetidos.' },
        { texto: '5', porque: '5 son las películas de Serra. La consulta devuelve directores distintos.' },
        { texto: '1', porque: '`DISTINCT` no se queda con uno solo: deja **cada** valor distinto una vez.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos', base: 'peliculas', ordenImporta: true,
      enunciado: 'Completa la consulta para ver el título y el año de las películas, **de la más nueva a la más antigua**.',
      plantilla: 'SELECT titulo, anio_estreno\nFROM peliculas\n[[ORDER BY]] anio_estreno [[DESC]]',
      solucion: 'SELECT titulo, anio_estreno\nFROM peliculas\nORDER BY anio_estreno DESC',
      pistas: [
        'El primer hueco es la cláusula que ordena (son dos palabras).',
        'De la más nueva a la más antigua es de mayor a menor año.',
      ],
      explicacion: [
        ['SELECT titulo, anio_estreno', 'Las dos columnas.'],
        ['FROM peliculas', 'La tabla de películas.'],
        ['ORDER BY anio_estreno DESC', '`DESC` ordena de mayor a menor: primero Hotel Invierno (2024), al final Cartas a Lisboa (1998).'],
      ],
      errores: ['Escribir `ORDER` solo o `SORT BY`: en SQL son las dos palabras `ORDER BY`.'],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir', base: 'peliculas', ordenImporta: true,
      enunciado: 'Obtén el **título** y el **año de estreno** de todas las películas, **de la más antigua a la más nueva**.',
      solucion: 'SELECT titulo, anio_estreno\nFROM peliculas\nORDER BY anio_estreno',
      pistas: [
        'Necesitas `ORDER BY` con la columna del año.',
        'De la más antigua a la más nueva es de menor a mayor: es el orden por defecto (`ASC`).',
      ],
      explicacion: [
        ['SELECT titulo, anio_estreno', 'Las dos columnas.'],
        ['FROM peliculas', 'La tabla.'],
        ['ORDER BY anio_estreno', 'Sin `DESC` ordena de menor a mayor. Escribir `ASC` también vale.'],
      ],
      errores: ['Poner `DESC`: saldría al revés.'],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir', base: 'peliculas',
      enunciado: 'Obtén la lista de **géneros** de la tabla `peliculas`, **sin repetir** ninguno.',
      solucion: 'SELECT DISTINCT genero\nFROM peliculas',
      pistas: [
        'Solo necesitas una columna.',
        'La palabra que quita repetidos va justo después de `SELECT`.',
      ],
      explicacion: [
        ['SELECT DISTINCT genero', 'Cada género sale una sola vez (Ciencia Ficción está 2 veces en la tabla).'],
        ['FROM peliculas', 'Salen 7 géneros.'],
      ],
      errores: ['Escribir `DISTINCT` después de la columna (`SELECT genero DISTINCT`): va antes.'],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir', ordenImporta: true,
      enunciado: 'En Northwind, obtén el **nombre** (`product_name`) y el **precio** (`unit_price`) de los **5 productos más caros**, del más caro al más barato.',
      solucion: 'SELECT product_name, unit_price\nFROM products\nORDER BY unit_price DESC\nLIMIT 5',
      pistas: [
        'Primero ordena todos los productos por precio, de mayor a menor.',
        'Después quédate con las 5 primeras filas con `LIMIT`.',
      ],
      explicacion: [
        ['SELECT product_name, unit_price', 'Nombre y precio.'],
        ['FROM products', 'La tabla de productos (77).'],
        ['ORDER BY unit_price DESC', 'Del más caro al más barato…'],
        ['LIMIT 5', '…y solo los 5 primeros. El más caro es Côte de Blaye (263,5).'],
      ],
      errores: [
        'Olvidar `DESC`: saldrían los 5 más baratos.',
        'Poner `LIMIT` antes de `ORDER BY`: `LIMIT` siempre va al final.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir', ordenImporta: true, columnas: ['proveedor', 'contacto', 'ciudad'],
      enunciado: 'Una compradora viaja a **Estados Unidos** y quiere una agenda de los proveedores de allí (`suppliers`, con `country` igual a `USA`). Saca tres columnas que se llamen **proveedor**, **contacto** y **ciudad** (salen de `company_name`, `contact_name` y `city`), ordenadas por el **nombre del contacto**.',
      solucion: "SELECT company_name AS proveedor, contact_name AS contacto, city AS ciudad\nFROM suppliers\nWHERE country = 'USA'\nORDER BY contact_name",
      pistas: [
        'Cada columna lleva su alias con `AS`. Primero se filtra el país y después se ordena.',
        "`WHERE country = 'USA'` y después `ORDER BY contact_name`.",
      ],
      explicacion: [
        ['SELECT company_name AS proveedor, …', 'Cada columna, con el nombre que se entiende en la agenda.'],
        ['FROM suppliers', 'La tabla de proveedores.'],
        ["WHERE country = 'USA'", 'Solo los de Estados Unidos (4).'],
        ['ORDER BY contact_name', 'Por orden alfabético del contacto: primero Cheryl Saylor. También vale `ORDER BY contacto`, usando el alias.'],
      ],
      errores: [
        "Escribir `'Estados Unidos'`: en Northwind los países están en inglés.",
        'Ordenar por `company_name`: la agenda se busca por persona, no por empresa.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir', ordenImporta: true,
      enunciado: 'Obtén las **ciudades** de los clientes de **Brasil** (`Brazil`), **sin repetir** y **por orden alfabético**.',
      solucion: "SELECT DISTINCT city\nFROM customers\nWHERE country = 'Brazil'\nORDER BY city",
      pistas: [
        'Combina `DISTINCT`, `WHERE` y `ORDER BY`.',
        "`SELECT DISTINCT city … WHERE country = 'Brazil' ORDER BY city`.",
      ],
      explicacion: [
        ['SELECT DISTINCT city', 'Cada ciudad una vez: hay 9 clientes, pero Sao Paulo tiene 4 y Rio de Janeiro, 3.'],
        ['FROM customers', 'La tabla de clientes.'],
        ["WHERE country = 'Brazil'", 'Solo Brasil.'],
        ['ORDER BY city', 'De la A a la Z: Campinas, Resende, Rio de Janeiro y Sao Paulo. Salen 4 ciudades.'],
      ],
      errores: ['Olvidar `DISTINCT`: salen 9 filas, con Sao Paulo cuatro veces.'],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir', base: 'peliculas', ordenImporta: true,
      enunciado: 'Esta consulta quiere las películas de Olivia Serra ordenadas por año, pero da error. Corrígela.',
      codigoConError: "SELECT titulo, anio_estreno\nFROM peliculas\nORDER BY anio_estreno\nWHERE director = 'Olivia Serra'",
      solucion: "SELECT titulo, anio_estreno\nFROM peliculas\nWHERE director = 'Olivia Serra'\nORDER BY anio_estreno",
      pistas: [
        'Las líneas están bien escritas: el problema es dónde está cada una.',
        'El orden es `SELECT … FROM … WHERE … ORDER BY`.',
      ],
      explicacion: [
        ['SELECT titulo, anio_estreno', 'Igual.'],
        ['FROM peliculas', 'Igual.'],
        ["WHERE director = 'Olivia Serra'", 'El filtro va **antes** de ordenar…'],
        ['ORDER BY anio_estreno', '…y el orden, después. Salen las 5 de Serra, de Memoria prestada (2011) a Hotel Invierno (2024).'],
      ],
      errores: ['Pensar que el orden de las cláusulas da igual: en SQL es siempre el mismo.'],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir', ordenImporta: true,
      enunciado: 'Ventas quiere los **3 productos más caros**, pero esta consulta devuelve los 3 más baratos. Corrígela.',
      codigoConError: 'SELECT product_name, unit_price\nFROM products\nORDER BY unit_price\nLIMIT 3',
      solucion: 'SELECT product_name, unit_price\nFROM products\nORDER BY unit_price DESC\nLIMIT 3',
      pistas: [
        'Ejecútala: ¿en qué orden salen los precios?',
        'Sin nada, `ORDER BY` va de menor a mayor.',
      ],
      explicacion: [
        ['SELECT product_name, unit_price', 'Igual.'],
        ['FROM products', 'Igual.'],
        ['ORDER BY unit_price DESC', 'Con `DESC` el más caro va primero…'],
        ['LIMIT 3', '…y `LIMIT 3` se queda con los 3 más caros: Côte de Blaye, Thüringer Rostbratwurst y Mishi Kobe Niku.'],
      ],
      errores: ['Cambiar `LIMIT 3` por otra cosa: el problema era el orden, no el límite.'],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir', ordenImporta: true,
      contexto: 'Logística quiere revisar los envíos más caros: los **5** pedidos con el coste de envío (`freight`) más alto.',
      enunciado: 'Obtén el **id del pedido**, el **país de envío** y el **freight** de esos 5 pedidos, del más caro al más barato.',
      solucion: 'SELECT order_id, ship_country, freight\nFROM orders\nORDER BY freight DESC\nLIMIT 5',
      pistas: [
        'Mira en el panel de tablas cómo se llama la columna del país de envío en `orders`.',
        'Ordena por `freight` de mayor a menor y quédate con 5.',
      ],
      explicacion: [
        ['SELECT order_id, ship_country, freight', 'Pedido, país de envío y coste del envío.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['ORDER BY freight DESC', 'Del envío más caro al más barato.'],
        ['LIMIT 5', 'El top 5. El más caro es el pedido 10540 (1007,64).'],
      ],
      errores: ['Usar `country`: en `orders` la columna es `ship_country`.'],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir', ordenImporta: true, columnas: ['compania', 'ciudad', 'pais'],
      contexto: 'Marketing prepara una campaña en **Francia y España** y quiere cargar los clientes en el CRM. El formato pide tres columnas llamadas **compania**, **ciudad** y **pais**, ordenadas por país, después por ciudad y, si coinciden, por compañía.',
      enunciado: 'Escribe la consulta sobre `customers` (columnas `company_name`, `city` y `country`).',
      solucion: "SELECT company_name AS compania, city AS ciudad, country AS pais\nFROM customers\nWHERE country IN ('France', 'Spain')\nORDER BY country, city, company_name",
      pistas: [
        "Para los dos países, usa `IN ('France', 'Spain')`.",
        'Ordena por tres columnas separadas por comas: país, ciudad y compañía.',
      ],
      explicacion: [
        ['SELECT company_name AS compania, city AS ciudad, country AS pais', 'Las tres columnas con los nombres del CRM.'],
        ['FROM customers', 'La tabla de clientes.'],
        ["WHERE country IN ('France', 'Spain')", 'Solo Francia y España (16 clientes).'],
        ['ORDER BY country, city, company_name', 'Primero France y después Spain; dentro de cada país, por ciudad; y en las ciudades con varios clientes (Nantes, París, Madrid), por compañía.'],
      ],
      errores: [
        'Ordenar solo por país y ciudad: en Nantes, París y Madrid hay 2 o 3 clientes y su orden quedaría al azar.',
        'Escribir los países en español: salen 0 filas.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`ORDER BY col` ordena de menor a mayor (`ASC`); `ORDER BY col DESC`, de mayor a menor.',
      '`ORDER BY a, b`: por `a` y, si empatan, por `b`.',
      '`LIMIT n`: las n primeras filas. Con `ORDER BY … DESC` = top n.',
      '`col AS alias`: otro nombre en el resultado. Con espacios o mayúsculas: `AS "Nombre completo"`.',
      '`SELECT DISTINCT`: quita las filas repetidas.',
      'Orden fijo: `SELECT · FROM · WHERE · ORDER BY · LIMIT`.',
    ],
    codigo: "SELECT company_name AS compania, country AS pais\nFROM customers\nWHERE country IN ('France', 'Spain')\nORDER BY pais, compania\nLIMIT 10;",
  },

  test: [
    {
      pregunta: 'Si escribes `ORDER BY precio` sin `ASC` ni `DESC`, ¿cómo se ordena?',
      opciones: ['De menor a mayor', 'De mayor a menor', 'En el orden de la tabla', 'Da error'],
      correcta: 0,
      explicacion: 'El orden por defecto es `ASC`, de menor a mayor. Para el contrario hay que escribir `DESC`.',
    },
    {
      pregunta: '¿Qué consulta devuelve las **3 películas más recientes**?',
      opciones: [
        'SELECT titulo FROM peliculas ORDER BY anio_estreno DESC LIMIT 3',
        'SELECT titulo FROM peliculas ORDER BY anio_estreno LIMIT 3',
        'SELECT titulo FROM peliculas LIMIT 3 ORDER BY anio_estreno DESC',
        'SELECT TOP 3 titulo FROM peliculas',
      ],
      codigo: true,
      correcta: 0,
      explicacion: 'Primero se ordena de mayor a menor año y después `LIMIT 3`. Sin `DESC` salen las 3 más antiguas; `LIMIT` antes de `ORDER BY` da error, y `TOP` no existe en PostgreSQL.',
    },
    {
      pregunta: '¿Para qué sirve `DISTINCT`?',
      opciones: ['Para quitar las filas repetidas del resultado', 'Para ordenar sin repetir', 'Para contar filas', 'Para cambiar el nombre de una columna'],
      correcta: 0,
      explicacion: '`SELECT DISTINCT` deja cada fila distinta una sola vez. Ordenar es `ORDER BY`, contar es `COUNT` y renombrar es `AS`.',
    },
    {
      pregunta: '¿Cuál de estos alias da **error**?',
      opciones: ['contact_name AS Nombre completo', 'contact_name AS nombre', 'contact_name AS "Nombre completo"', 'contact_name nombre'],
      correcta: 0,
      explicacion: 'Un alias con espacios necesita comillas dobles. `AS` es opcional (`contact_name nombre` también funciona), pero es más claro ponerlo.',
    },
    {
      pregunta: 'Mira la tabla `peliculas`. ¿Qué devuelve esta consulta?',
      base: 'peliculas',
      datos: ['SELECT titulo, anio_estreno FROM peliculas'],
      codigoPregunta: 'SELECT titulo\nFROM peliculas\nORDER BY anio_estreno\nLIMIT 2',
      opciones: ['Cartas a Lisboa y Un verano en Cadaqués', 'Hotel Invierno y La trinchera blanca', 'Cartas a Lisboa y Memoria prestada', 'Las 8 películas ordenadas'],
      correcta: 0,
      explicacion: 'Sin `DESC` se ordena de menor a mayor año: Cartas a Lisboa (1998) y Un verano en Cadaqués (2009) son las dos primeras.',
    },
  ],
};
