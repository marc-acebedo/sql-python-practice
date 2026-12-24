// Tema SQL-4 · Filtros con texto y nulos

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'En el trabajo se filtra por condiciones menos exactas: los clientes cuyo cargo **contiene** una palabra, los productos **entre** dos precios o los pedidos que **aún no se han enviado** (fecha de envío vacía). Para buscar dentro de un texto se usa `LIKE`; para rangos, `BETWEEN`; y para los datos vacíos, `IS NULL`.',

  explicacion: {
    bullets: [
      '`LIKE` compara con un **patrón**: `%` significa "cualquier texto, también ninguno". `\'C%\'` = empieza por C; `\'%Manager%\'` = contiene Manager.',
      '`NOT LIKE` es lo contrario: las filas que **no** cumplen el patrón.',
      '`LIKE` distingue mayúsculas: `\'%owner%\'` no encuentra "Owner". Por eso se usa `UPPER(columna) LIKE \'%OWNER%\'`.',
      '`BETWEEN a AND b` es "entre a y b", **incluidos los dos extremos**. Sirve para números y fechas.',
      '`NULL` es un dato **vacío o desconocido**. No se compara con `=`: se pregunta con `IS NULL` o `IS NOT NULL`.',
      '`UPPER(texto)` pasa un texto a mayúsculas.',
      '`CONCAT(a, \' \', b)` junta textos en uno. El operador `||` también: `first_name || \' \' || last_name`. Solo cambian con los vacíos: si un trozo es `NULL`, `CONCAT` se lo salta y con `||` sale todo `NULL`.',
    ],
    sintaxis: [
      { codigo: "SELECT CONCAT(first_name, ' ', last_name) AS nombre", nota: 'Junta nombre y apellido con un espacio en medio.' },
      { codigo: 'FROM employees', nota: 'La tabla.' },
      { codigo: "WHERE UPPER(title) LIKE '%SALES%'", nota: 'Patrón: el cargo contiene SALES, en mayúsculas o minúsculas.' },
      { codigo: 'AND region IS NOT NULL', nota: 'Y la región no está vacía.' },
    ],
    operadoresTitulo: 'Operadores y funciones nuevas',
    operadores: [
      { op: "LIKE 'C%'", significa: 'empieza por C', ejemplo: "product_name LIKE 'C%'" },
      { op: "LIKE '%er%'", significa: 'contiene "er" en cualquier sitio', ejemplo: "titulo LIKE '%er%'" },
      { op: 'NOT LIKE', significa: 'no cumple el patrón', ejemplo: "contact_title NOT LIKE '%Manager%'" },
      { op: 'BETWEEN a AND b', significa: 'entre a y b, **incluidos**', ejemplo: 'unit_price BETWEEN 10 AND 20' },
      { op: 'IS NULL', significa: 'está vacío', ejemplo: 'shipped_date IS NULL' },
      { op: 'IS NOT NULL', significa: 'no está vacío', ejemplo: 'shipped_date IS NOT NULL' },
      { op: 'UPPER(x)', significa: 'texto en mayúsculas', ejemplo: 'UPPER(contact_title)' },
      { op: "CONCAT(a, ' ', b) · a || b", significa: 'junta textos', ejemplo: "CONCAT(first_name, ' ', last_name)" },
    ],
    ejemplos: [
      {
        titulo: 'Contactos que son dueños de su empresa',
        sql: "SELECT company_name, contact_name, contact_title\nFROM customers\nWHERE UPPER(contact_title) LIKE '%OWNER%'",
        comentarios: [
          '`UPPER(contact_title)`: pasa el cargo a mayúsculas ("Owner" → "OWNER").',
          '`LIKE \'%OWNER%\'`: se queda con los cargos que contienen OWNER en cualquier posición.',
          'Salen 18 clientes: los que son "Owner" y uno que pone "Owner/Marketing Assistant".',
        ],
        minireto: {
          pregunta: 'Cambia `LIKE` por `NOT LIKE`. Hay 91 clientes: ¿cuántas filas saldrán?',
          respuesta: '73 (91 − 18): todos los que no son dueños.',
        },
      },
      {
        titulo: 'Ejemplo: pedidos que todavía no se han enviado',
        sql: 'SELECT order_id, customer_id, order_date, shipped_date\nFROM orders\nWHERE shipped_date IS NULL',
        comentarios: [
          '`shipped_date` es la fecha de envío. Si el pedido no ha salido, está vacía (`NULL`).',
          '`IS NULL` pregunta "¿está vacío?". En la tabla, los vacíos salen como NULL.',
          'Salen 21 pedidos, todos de abril y mayo de 1998.',
        ],
        minireto: {
          pregunta: 'Cambia `IS NULL` por `= NULL`. ¿Qué crees que pasará?',
          respuesta: 'No da error, pero salen 0 filas: comparar algo con NULL usando `=` nunca es verdadero. Para los vacíos, siempre `IS NULL`.',
        },
      },
    ],
    erroresTipicos: [
      'Olvidar el `%`: `LIKE \'Manager\'` solo encuentra el texto exacto "Manager".',
      'Escribir el patrón con otra mayúscula: `LIKE \'%manager%\'` no encuentra "Sales Manager". Usa `UPPER(…)` con el patrón en mayúsculas.',
      'Escribir `= NULL` en lugar de `IS NULL`: no da error, pero salen 0 filas.',
      'Olvidar que `BETWEEN` incluye los dos extremos: `BETWEEN 10 AND 20` incluye el 10 y el 20.',
      'Poner fechas sin comillas: `BETWEEN 1997-07-01 AND …` es una resta. Van como texto: `\'1997-07-01\'`.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Where Clause")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=1307s',
      duracion: 'capítulo de 12 min (empieza en el 21:47)',
      idioma: 'Inglés',
      nota: 'Usa MySQL. La parte de `LIKE` con `%` está al final del capítulo. En MySQL `LIKE` no distingue mayúsculas; en PostgreSQL sí.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "String Functions")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=4510s',
      duracion: 'capítulo de 11 min (empieza en el 1:15:10)',
      idioma: 'Inglés',
      nota: '`UPPER` y `CONCAT` funcionan igual en PostgreSQL. Algunas otras funciones del vídeo son solo de MySQL.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'peliculas',
      enunciado: 'Mira la tabla `peliculas`. ¿Qué devuelve esta consulta?',
      datos: ['SELECT titulo FROM peliculas'],
      codigo: "SELECT titulo\nFROM peliculas\nWHERE titulo LIKE 'El%'",
      opciones: [
        { texto: 'El paso del norte y El último tren nocturno', porque: "`'El%'` = empieza por \"El\" y después cualquier cosa." },
        { texto: 'Ninguna fila, porque no hay ninguna película que se llame "El"', porque: 'Sin `%` buscaría el texto exacto "El". El `%` permite que siga cualquier texto.' },
        { texto: 'El paso del norte, El último tren nocturno y Hotel Invierno', porque: 'Hotel Invierno contiene "el", pero no empieza por "El". Para "contiene" el patrón sería `\'%el%\'`.' },
        { texto: 'Todas las películas', porque: 'El patrón deja pasar solo los títulos que empiezan por "El".' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Mira la tabla `employees`: algunos empleados no tienen región. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT first_name, last_name, region FROM employees'],
      codigo: 'SELECT first_name\nFROM employees\nWHERE region = NULL',
      opciones: [
        { texto: '0', porque: 'Comparar con `= NULL` nunca es verdadero, ni siquiera cuando la región está vacía. Para los vacíos se usa `IS NULL`.' },
        { texto: '4', porque: 'Son 4 los empleados sin región, pero saldrían con `IS NULL`, no con `= NULL`.' },
        { texto: '5', porque: '5 son los que sí tienen región (WA).' },
        { texto: 'Un error', porque: 'No da error: la consulta se ejecuta, pero no devuelve ninguna fila.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Completa la consulta para obtener los productos con un precio **entre 50 y 100** (incluidos).',
      plantilla: 'SELECT product_name, unit_price\nFROM products\nWHERE unit_price [[BETWEEN]] 50 [[AND]] 100',
      solucion: 'SELECT product_name, unit_price\nFROM products\nWHERE unit_price BETWEEN 50 AND 100',
      pistas: [
        'Es el operador que filtra por un intervalo.',
        'Se escribe `BETWEEN valor1 AND valor2`.',
      ],
      explicacion: [
        ['SELECT product_name, unit_price', 'Nombre y precio.'],
        ['FROM products', 'La tabla de productos.'],
        ['WHERE unit_price BETWEEN 50 AND 100', 'Entre 50 y 100, los dos incluidos. Es lo mismo que `unit_price >= 50 AND unit_price <= 100`. Salen 5.'],
      ],
      errores: ['Escribir `BETWEEN 50, 100`: entre los dos valores va `AND`, no una coma.'],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **nombre** (`product_name`) de los productos cuyo nombre **empieza por C**.',
      solucion: "SELECT product_name\nFROM products\nWHERE product_name LIKE 'C%'",
      pistas: [
        'Usa `LIKE` con un patrón.',
        "\"Empieza por C\" es `'C%'`: la C y después cualquier cosa.",
      ],
      explicacion: [
        ['SELECT product_name', 'Solo el nombre.'],
        ['FROM products', 'La tabla de productos.'],
        ["WHERE product_name LIKE 'C%'", 'Empieza por C mayúscula. Salen 9: Camembert Pierrot, Carnarvon Tigers, Chai…'],
      ],
      errores: [
        "Escribir `'%C%'`: eso es \"contiene una C\" y salen muchos más.",
        "Escribir `'c%'` en minúscula: `LIKE` distingue mayúsculas y no saldría ninguno.",
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **id del pedido**, el **id del cliente** y la **fecha del pedido** de los pedidos que **todavía no se han enviado** (su `shipped_date` está vacía).',
      solucion: 'SELECT order_id, customer_id, order_date\nFROM orders\nWHERE shipped_date IS NULL',
      pistas: [
        'Un dato vacío es `NULL`.',
        'Para preguntar si está vacío no vale `=`: se usa `IS NULL`.',
      ],
      explicacion: [
        ['SELECT order_id, customer_id, order_date', 'Las tres columnas.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date IS NULL', 'Solo los que no tienen fecha de envío: 21 pedidos.'],
      ],
      errores: ['Escribir `shipped_date = NULL`: salen 0 filas.'],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Llega una oferta de cajas de cartón reforzadas para **botellas**. Obtén el **nombre** y el **formato** (`product_name`, `quantity_per_unit`) de los productos cuyo formato **contiene la palabra "bottles"**, esté escrita como esté.',
      solucion: "SELECT product_name, quantity_per_unit\nFROM products\nWHERE UPPER(quantity_per_unit) LIKE '%BOTTLES%'",
      pistas: [
        '"Contiene" es un patrón con `%` delante y detrás.',
        "Para no depender de las mayúsculas, pasa el formato a mayúsculas con `UPPER()` y busca `'%BOTTLES%'`.",
      ],
      explicacion: [
        ['SELECT product_name, quantity_per_unit', 'El producto y su formato.'],
        ['FROM products', 'El catálogo.'],
        ["WHERE UPPER(quantity_per_unit) LIKE '%BOTTLES%'", 'El formato en mayúsculas contiene BOTTLES. Salen 11 productos, como Chang ("24 - 12 oz bottles").'],
      ],
      errores: [
        "`UPPER(quantity_per_unit) LIKE '%bottles%'`: el texto ya está en mayúsculas, así que el patrón también tiene que estarlo.",
        "`LIKE 'bottles'` sin `%`: solo encontraría un formato que fuera exactamente \"bottles\".",
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén de cada empleado su **nombre completo en una sola columna** (nombre, un espacio y apellido) y su **cargo** (`title`).',
      solucion: "SELECT CONCAT(first_name, ' ', last_name) AS nombre_completo, title\nFROM employees",
      pistas: [
        'El nombre está en `first_name` y el apellido en `last_name`.',
        "Júntalos con `CONCAT(first_name, ' ', last_name)`: el `' '` del medio es el espacio.",
      ],
      explicacion: [
        ["SELECT CONCAT(first_name, ' ', last_name) AS nombre_completo", 'Junta nombre, espacio y apellido: "Nancy Davolio". El alias le da nombre a la columna.'],
        ['    , title', 'El cargo.'],
        ['FROM employees', 'Los 9 empleados.'],
      ],
      errores: [
        "Olvidar el espacio: `CONCAT(first_name, last_name)` da \"NancyDavolio\".",
        "Otra forma igual de buena: `first_name || ' ' || last_name`.",
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **id** y la **fecha** de los pedidos hechos en **julio de 1997** (del 1 al 31, incluidos).',
      solucion: "SELECT order_id, order_date\nFROM orders\nWHERE order_date BETWEEN '1997-07-01' AND '1997-07-31'",
      pistas: [
        'Usa `BETWEEN` con dos fechas.',
        "Las fechas van entre comillas simples y en formato año-mes-día: `'1997-07-01'`.",
      ],
      explicacion: [
        ['SELECT order_id, order_date', 'El id y la fecha.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE order_date BETWEEN '1997-07-01' AND '1997-07-31'", 'Del 1 al 31 de julio, los dos incluidos. Salen 33 pedidos.'],
      ],
      errores: [
        "Escribir la fecha como en España (`'01/07/1997'`): usa siempre año-mes-día.",
        'Poner las fechas sin comillas: PostgreSQL las entiende como una resta (1997 − 7 − 1).',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Se quieren los clientes **sin región** (la columna `region` está vacía). La consulta no da error, pero devuelve 0 filas. Corrígela.',
      codigoConError: 'SELECT company_name, country\nFROM customers\nWHERE region = NULL',
      solucion: 'SELECT company_name, country\nFROM customers\nWHERE region IS NULL',
      pistas: [
        'El problema está en cómo se pregunta por un dato vacío.',
        '`NULL` no se compara con `=`.',
      ],
      explicacion: [
        ['SELECT company_name, country', 'Igual.'],
        ['FROM customers', 'Igual.'],
        ['WHERE region IS NULL', 'Con `IS NULL` salen los 60 clientes sin región.'],
      ],
      errores: ["Escribir `region = ''`: un texto vacío no es lo mismo que `NULL`, y salen 0 filas."],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Una cadena de tiendas pregunta por las **salsas** del catálogo. La consulta busca los productos con "sauce" en el nombre, pero devuelve 0 filas. Corrígela.',
      codigoConError: "SELECT product_name, unit_price\nFROM products\nWHERE product_name LIKE '%sauce%'",
      solucion: "SELECT product_name, unit_price\nFROM products\nWHERE UPPER(product_name) LIKE '%SAUCE%'",
      pistas: [
        'Mira cómo están escritos los nombres en la tabla (abre el panel de tablas).',
        '`LIKE` distingue mayúsculas. O escribes el patrón igual que en la tabla, o comparas todo en mayúsculas.',
      ],
      explicacion: [
        ['SELECT product_name, unit_price', 'Igual.'],
        ['FROM products', 'Igual.'],
        ["WHERE UPPER(product_name) LIKE '%SAUCE%'", "Todo en mayúsculas: funciona escriban el nombre como lo escriban. También vale `LIKE '%Sauce%'`. Salen 2: Northwoods Cranberry Sauce y Louisiana Fiery Hot Pepper Sauce."],
      ],
      errores: ["Escribir `UPPER(product_name) LIKE '%sauce%'`: el patrón en minúsculas nunca coincidirá con un texto en mayúsculas."],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir', ordenImporta: true, columnas: ['empresa', 'contacto', 'cargo', 'pais'],
      contexto: 'Compras quiere renegociar precios con los proveedores de **Francia, Alemania e Italia** (`France`, `Germany`, `Italy`). Si el contacto es un comercial, no puede decidir el precio. Por eso Compras quiere empezar por los contactos que **no** son de ventas.',
      enunciado: 'De `suppliers`, saca las columnas **empresa**, **contacto**, **cargo** y **pais** (de `company_name`, `contact_name`, `contact_title` y `country`) de los proveedores de esos tres países cuyo cargo **no contiene "sales"**, esté escrito como esté. Ordénalos por país y, dentro de cada país, por contacto.',
      solucion: "SELECT company_name AS empresa, contact_name AS contacto, contact_title AS cargo, country AS pais\nFROM suppliers\nWHERE UPPER(contact_title) NOT LIKE '%SALES%'\n  AND country IN ('France', 'Germany', 'Italy')\nORDER BY country, contact_name",
      pistas: [
        'Hay dos condiciones: que el cargo **no** contenga SALES y que el país sea uno de los tres.',
        "`UPPER(contact_title) NOT LIKE '%SALES%' AND country IN ('France', 'Germany', 'Italy')`, y después `ORDER BY country, contact_name`.",
      ],
      explicacion: [
        ['SELECT company_name AS empresa, …', 'Las cuatro columnas, con su nombre en español.'],
        ['FROM suppliers', 'La tabla de proveedores.'],
        ["WHERE UPPER(contact_title) NOT LIKE '%SALES%'", 'Los que no son de ventas…'],
        ["  AND country IN ('France', 'Germany', 'Italy')", '…de esos tres países.'],
        ['ORDER BY country, contact_name', 'Salen **3** de 8: Martin Bein y Sven Petersen (Alemania) y Giovanni Giudici (Italia). En Francia los tres contactos son de ventas: ahí habrá que pedir otra persona.'],
      ],
      errores: [
        'Usar `OR` entre las dos condiciones: saldrían también los comerciales de esos países y los no comerciales de todo el mundo.',
        'Escribir los países en español: salen 0 filas.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Atención al cliente quiere llamar a los clientes con pedidos **sin enviar** cuya fecha límite (`required_date`) es **anterior al 1 de junio de 1998**: son los que corren más riesgo de llegar tarde.',
      enunciado: 'Obtén el **id del pedido**, el **id del cliente** y la **fecha límite** de esos pedidos.',
      solucion: "SELECT order_id, customer_id, required_date\nFROM orders\nWHERE shipped_date IS NULL\n  AND required_date < '1998-06-01'",
      pistas: [
        'Dos condiciones: que no se haya enviado y que la fecha límite sea anterior a una fecha.',
        "`shipped_date IS NULL AND required_date < '1998-06-01'`.",
      ],
      explicacion: [
        ['SELECT order_id, customer_id, required_date', 'Pedido, cliente y fecha límite.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date IS NULL', 'Que todavía no se haya enviado…'],
        ["  AND required_date < '1998-06-01'", '…y que la fecha límite sea anterior al 1 de junio. Salen 10 pedidos.'],
      ],
      errores: [
        "Usar `<= '1998-06-01'`: el enunciado dice \"anterior\", así que el 1 de junio no entra. Saldrían 11 pedidos: se cuela el 11068, que vence justo ese día.",
        'Olvidar `IS NULL`: saldrían también todos los pedidos ya enviados.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      "`LIKE 'C%'` empieza por C · `LIKE '%er%'` contiene \"er\" · `%` = cualquier texto.",
      '`NOT LIKE`: no cumple el patrón. `LIKE` distingue mayúsculas.',
      "Sin depender de mayúsculas: `UPPER(col) LIKE '%OWNER%'`.",
      '`BETWEEN a AND b`: entre a y b, **incluidos**. También con fechas: `\'1997-07-01\'`.',
      '`IS NULL` / `IS NOT NULL` para los vacíos. Nunca `= NULL`.',
      "`CONCAT(a, ' ', b)` o `a || ' ' || b` para juntar textos. Si algo es `NULL`, `||` da `NULL`; `CONCAT` se lo salta.",
    ],
    codigo: "SELECT CONCAT(first_name, ' ', last_name) AS nombre, title\nFROM employees\nWHERE UPPER(title) LIKE '%SALES%'\n  AND region IS NOT NULL;",
  },

  test: [
    {
      pregunta: "¿Qué nombres encuentra `WHERE nombre LIKE '%son'`?",
      opciones: ['Los que terminan en "son"', 'Los que empiezan por "son"', 'Los que son exactamente "son"', 'Los que contienen "son" en cualquier sitio'],
      correcta: 0,
      explicacion: 'El `%` va delante: cualquier texto y después "son" al final. Para "contiene" haría falta `%` a los dos lados.',
    },
    {
      pregunta: '¿Cómo se buscan los pedidos **sin fecha de envío**?',
      opciones: ['WHERE shipped_date IS NULL', 'WHERE shipped_date = NULL', "WHERE shipped_date = ''", 'WHERE shipped_date = 0'],
      codigo: true,
      correcta: 0,
      explicacion: 'Los datos vacíos son `NULL` y se preguntan con `IS NULL`. Con `= NULL` no sale ninguna fila.',
    },
    {
      pregunta: '¿Entra un producto de precio exactamente 20 en `WHERE unit_price BETWEEN 10 AND 20`?',
      opciones: ['Sí: BETWEEN incluye los dos extremos', 'No: solo entran los menores de 20', 'Solo si se escribe BETWEEN 10 AND 20.0', 'Depende de la base de datos'],
      correcta: 0,
      explicacion: '`BETWEEN 10 AND 20` equivale a `>= 10 AND <= 20`.',
    },
    {
      pregunta: '¿Para qué se usa `UPPER(city)` en `WHERE UPPER(city) LIKE \'%BERLIN%\'`?',
      opciones: [
        'Para encontrar "Berlin" esté escrito en mayúsculas o en minúsculas',
        'Para que el resultado salga en mayúsculas',
        'Porque LIKE solo funciona con mayúsculas',
        'Para quitar los espacios',
      ],
      correcta: 0,
      explicacion: '`LIKE` distingue mayúsculas. Al pasar la ciudad a mayúsculas y buscar en mayúsculas, da igual cómo estuviera escrito. El resultado no cambia: `UPPER` está solo en el `WHERE`.',
    },
    {
      pregunta: "Mira la tabla `actor`. ¿Cuántas filas devuelve esta consulta?",
      base: 'peliculas',
      datos: ['SELECT nombre, pais_origen FROM actor'],
      codigoPregunta: "SELECT nombre\nFROM actor\nWHERE nombre LIKE '%Al%'",
      opciones: ['1', '0', '2', '3'],
      correcta: 0,
      explicacion: 'Solo Renzo Alfieri: "Alfieri" contiene "Al" con A mayúscula. Malena, Montalbán, Salvatierra y Valadares llevan "al" en minúscula, y `LIKE` distingue mayúsculas.',
    },
  ],
};
