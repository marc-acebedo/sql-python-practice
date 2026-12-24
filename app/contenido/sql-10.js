// Tema SQL-10 · UNION y UNION ALL: juntar los resultados de varias consultas
// Los totales salen de Northwind: 91 clientes, 29 proveedores, 9 empleados y 830 pedidos.
// En el reto 12, los productos a la venta (discontinued = 0) no tienen empates de precio en los extremos.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Llega Navidad y marketing pide **una sola lista** con empleados y clientes para mandarles un regalo, pero cada grupo está en su tabla. Con `UNION` pones el resultado de una consulta **debajo** del de la otra. También sirve para añadir una fila de total a un informe o para comprobar que dos tablas cuadran.',

  explicacion: {
    bullets: [
      '`UNION` junta los resultados de dos consultas **en vertical**: las filas de la segunda van debajo de las de la primera.',
      'No es un `JOIN`: el `JOIN` añade **columnas** (al lado, con un `ON`); el `UNION` añade **filas** (debajo, sin `ON`).',
      'Las dos consultas necesitan **el mismo número de columnas**, en el mismo orden y con **tipos compatibles** (texto con texto, número con número).',
      '`UNION` **quita las filas repetidas**. Dos filas son iguales solo si coinciden **todas** sus columnas.',
      '`UNION ALL` **deja todas** las filas, también las repetidas. Úsalo si cada fila cuenta (totales, comprobaciones).',
      'Los **nombres de las columnas** salen de la **primera** consulta: los alias (`AS`) se ponen ahí.',
      '**Etiqueta de origen**: un texto fijo como columna (`\'Cliente\' AS tipo`) dice de qué consulta viene cada fila.',
      '`ORDER BY` va **una sola vez, al final**, y ordena la lista entera. Si una de las consultas necesita su propio `ORDER BY … LIMIT`, va **entre paréntesis**.',
    ],
    sintaxis: [
      { codigo: "SELECT 'Cliente' AS tipo, contact_name AS nombre", nota: 'Primera consulta: sus alias dan nombre a las columnas.' },
      { codigo: 'FROM customers', nota: 'Su tabla (y su WHERE o su GROUP BY, si hacen falta).' },
      { codigo: 'UNION ALL', nota: 'Pone debajo la siguiente. Sin ALL, además quita las filas repetidas.' },
      { codigo: "SELECT 'Proveedor', contact_name", nota: 'Segunda consulta: las mismas columnas, en el mismo orden.' },
      { codigo: 'FROM suppliers', nota: 'La otra tabla.' },
      { codigo: 'ORDER BY nombre', nota: 'Al final del todo: ordena la lista completa.' },
    ],
    operadoresTitulo: 'UNION, UNION ALL y JOIN (lista A: Madrid, Londres; lista B: Londres, París)',
    operadoresColumnas: ['Operación', 'Qué hace'],
    operadores: [
      { op: 'UNION', significa: 'una debajo de otra, sin repetidos', ejemplo: 'Madrid · Londres · París' },
      { op: 'UNION ALL', significa: 'una debajo de otra, con repetidos', ejemplo: 'Madrid · Londres · Londres · París' },
      { op: 'JOIN', significa: 'una al lado de otra, por la clave común', ejemplo: 'Londres–Londres' },
    ],
    ejemplos: [
      {
        titulo: 'Ciudades donde tenemos empleados o clientes británicos',
        sql: "SELECT city\nFROM employees\nUNION\nSELECT city\nFROM customers\nWHERE country = 'UK'",
        comentarios: [
          'La primera consulta da la ciudad de los 9 empleados; la segunda, la de los 7 clientes del Reino Unido.',
          '`UNION` las junta en una sola columna y quita las repetidas.',
          'Salen **6 ciudades**. Londres está en las dos tablas, pero sale una sola vez.',
        ],
        minireto: {
          pregunta: 'Cambia `UNION` por `UNION ALL`. Antes de ejecutar: ¿cuántas filas saldrán?',
          respuesta: '**16**: 9 empleados + 7 clientes. `UNION ALL` no quita nada, así que Londres sale 10 veces.',
        },
      },
      {
        titulo: '¿Han comprado todos los clientes?',
        sql: 'SELECT COUNT(*) AS num_clientes\nFROM customers\nUNION ALL\nSELECT COUNT(DISTINCT customer_id)\nFROM orders',
        comentarios: [
          'Es una comprobación rápida: arriba, los clientes que hay en la ficha; abajo, los que han hecho algún pedido.',
          '`COUNT(DISTINCT customer_id)`: en `orders` un cliente sale una vez por cada pedido.',
          'Salen **91** y **89**: hay 2 clientes que nunca han comprado.',
        ],
        minireto: {
          pregunta: 'Imagina que los dos números fueran iguales. ¿Qué pasaría con `UNION` en vez de `UNION ALL`?',
          respuesta: 'Quedaría **una sola fila**: `UNION` borra el repetido, y ya no verías la comparación. Además, puede cambiar el orden de las filas. Por eso aquí va mejor `UNION ALL`.',
        },
      },
      {
        titulo: 'Con etiqueta: a quién visitar en el Reino Unido',
        sql: "SELECT 'Empleado' AS tipo, CONCAT(first_name, ' ', last_name) AS nombre, city\nFROM employees\nWHERE country = 'UK'\nUNION ALL\nSELECT 'Cliente', contact_name, city\nFROM customers\nWHERE country = 'UK'\nORDER BY tipo, nombre",
        comentarios: [
          "`'Empleado' AS tipo`: un texto fijo, igual en todas las filas de esa consulta. En la segunda es `'Cliente'`.",
          'El empleado tiene nombre y apellido en dos columnas: se juntan con `CONCAT` para que las dos consultas tengan 3 columnas.',
          '`ORDER BY` al final: ordena las 11 filas juntas (7 clientes y 4 empleados).',
        ],
        minireto: {
          pregunta: "Quita `'Cliente',` de la segunda consulta y ejecuta. ¿Qué dice la app?",
          respuesta: 'Que las dos consultas no tienen el mismo número de columnas: la primera tiene 3 y la segunda se queda con 2.',
        },
      },
      {
        titulo: 'Con paréntesis: el envío más caro y el más barato',
        sql: "(SELECT 'Más caro' AS envio, order_id, freight\nFROM orders\nORDER BY freight DESC\nLIMIT 1)\nUNION ALL\n(SELECT 'Más barato', order_id, freight\nFROM orders\nORDER BY freight\nLIMIT 1)",
        comentarios: [
          'Cada consulta tiene su propio `ORDER BY … LIMIT 1`, así que cada una va **entre paréntesis**.',
          'La primera se queda con el flete más alto (pedido 10540, 1007.64); la segunda, con el más bajo (pedido 10972, 0.02).',
        ],
        minireto: {
          pregunta: 'Quita los cuatro paréntesis y ejecuta. ¿Por qué falla?',
          respuesta: 'Sin paréntesis, `ORDER BY` y `LIMIT` solo pueden ir al final de todo. PostgreSQL se encuentra un `UNION` donde ya no lo espera.',
        },
      },
    ],
    erroresTipicos: [
      'Distinto número de columnas en cada `SELECT`: da error. Si a una tabla le falta un dato, pon un texto fijo o `NULL` en su sitio.',
      'Columnas en otro orden: si las dos son texto **no da error**, pero mezclas ciudades con países en la misma columna.',
      'Usar `UNION` al comparar totales: si los dos números son iguales, se queda en una sola fila.',
      'Poner un `ORDER BY` antes del `UNION`: va una sola vez, al final.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Unions")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=4084s',
      duracion: 'capítulo de 7 min (empieza en el 1:08:04)',
      idioma: 'Inglés',
      nota: 'Usa MySQL; `UNION` y `UNION ALL` funcionan igual en PostgreSQL.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'peliculas',
      enunciado: 'Una productora tiene dos repartos posibles y quiere saber **de qué países** son sus actores. El reparto A son los actores 1, 2 y 3; el B, los actores 9 y 10. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT pk_id_actor, nombre, pais_origen FROM actor WHERE pk_id_actor IN (1, 2, 3, 9, 10)'],
      codigo: 'SELECT pais_origen\nFROM actor\nWHERE pk_id_actor IN (1, 2, 3)\nUNION\nSELECT pais_origen\nFROM actor\nWHERE pk_id_actor IN (9, 10)',
      opciones: [
        { texto: '2', porque: 'Solo hay dos países distintos: Argentina e Italia. `UNION` deja cada uno una vez, aunque se repitan dentro de la misma consulta.' },
        { texto: '5', porque: 'Son las 3 filas del reparto A más las 2 del B. Eso daría `UNION ALL`, que no quita repetidos.' },
        { texto: '4', porque: '`UNION` no quita solo los repetidos **entre** las dos consultas: también los de dentro de cada una (Argentina sale dos veces en el reparto A).' },
        { texto: '3', porque: 'La primera consulta tiene 3 filas, pero el `UNION` añade las de la segunda y luego quita todas las repetidas.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'RRHH y ventas quieren **una sola lista** con el nombre y la ciudad de empleados y clientes. Mira unas filas de cada tabla. ¿Qué consulta funciona?',
      datos: ['SELECT employee_id, first_name, city FROM employees LIMIT 3', 'SELECT customer_id, contact_name, city FROM customers LIMIT 3'],
      opciones: [
        { texto: '`SELECT first_name, city FROM employees UNION ALL SELECT contact_name, city FROM customers`', porque: 'Dos columnas en cada consulta, en el mismo orden y del mismo tipo (texto). Da igual que se llamen distinto: manda el nombre de la primera.' },
        { texto: '`SELECT first_name, city FROM employees UNION ALL SELECT contact_name FROM customers`', porque: 'La primera tiene 2 columnas y la segunda, 1. Tienen que ser las mismas.' },
        { texto: '`SELECT employee_id, city FROM employees UNION ALL SELECT contact_name, city FROM customers`', porque: 'La primera columna sería un número en una consulta y un texto en la otra: los tipos no encajan.' },
        { texto: '`SELECT first_name, city FROM employees ORDER BY city UNION ALL SELECT contact_name, city FROM customers`', porque: 'El `ORDER BY` no puede ir en medio: se pone una sola vez, al final.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Dirección pregunta si **todos los clientes dados de alta han comprado alguna vez**. Completa la consulta para ver los dos números, uno debajo de otro: los clientes de `customers` y los clientes **distintos** que aparecen en `orders`.',
      plantilla: "SELECT 'Dados de alta' AS clientes, COUNT(*) AS total\nFROM customers\n[[UNION ALL]]\n[[SELECT]] 'Con pedidos', COUNT([[DISTINCT]] customer_id)\nFROM orders",
      solucion: "SELECT 'Dados de alta' AS clientes, COUNT(*) AS total\nFROM customers\nUNION ALL\nSELECT 'Con pedidos', COUNT(DISTINCT customer_id)\nFROM orders",
      pistas: [
        'Falta lo que junta las dos consultas, la palabra con la que empieza toda consulta y la que evita contar dos veces al mismo cliente.',
        '`UNION ALL` · `SELECT` · `DISTINCT` (un cliente con 10 pedidos sale 10 veces en `orders`).',
      ],
      explicacion: [
        ["SELECT 'Dados de alta' AS clientes, COUNT(*) AS total", 'Una etiqueta fija y el total. Los alias se ponen aquí, en la primera consulta.'],
        ['FROM customers', 'Una fila por cliente: 91.'],
        ['UNION ALL', 'Pone debajo la segunda consulta. Aquí `UNION` daría lo mismo, porque las etiquetas son distintas.'],
        ["SELECT 'Con pedidos', COUNT(DISTINCT customer_id)", 'La otra etiqueta y cuántos clientes **distintos** hay en los pedidos: 89.'],
        ['FROM orders', 'La tabla de pedidos. 91 frente a 89: hay 2 clientes que nunca han comprado, los del anti-join del tema 9.'],
      ],
      errores: [
        'Olvidar el `DISTINCT`: sale 830, que son los pedidos, no los clientes.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'El departamento legal revisa los contratos **país por país**. Necesita la lista de países (`country`) en los que la empresa tiene **clientes o proveedores** (`customers` y `suppliers`), con cada país **una sola vez**.',
      solucion: 'SELECT country\nFROM customers\nUNION\nSELECT country\nFROM suppliers',
      tambienValen: [
        'SELECT country FROM suppliers UNION SELECT country FROM customers ORDER BY country',
        'SELECT DISTINCT country FROM customers UNION SELECT DISTINCT country FROM suppliers',
      ],
      pistas: [
        'Son dos consultas muy cortas, una por tabla. ¿Qué las junta quitando los países repetidos?',
        '`SELECT country FROM customers`, después `UNION` (sin `ALL`) y la misma consulta con `suppliers`.',
      ],
      explicacion: [
        ['SELECT country', 'El país de cada cliente.'],
        ['FROM customers', '91 filas, con 21 países distintos.'],
        ['UNION', 'Junta las dos listas y quita los repetidos. No hace falta `DISTINCT`.'],
        ['SELECT country', 'El país de cada proveedor.'],
        ['FROM suppliers', '16 países distintos, y 12 ya estaban en la otra lista. En total, **25 países**.'],
      ],
      errores: [
        'Usar `UNION ALL`: salen 120 filas (91 + 29), con los países repetidos.',
        'Intentarlo con un `JOIN` por país: solo salen los que están en las dos tablas y se pierden, por ejemplo, Japón y Australia.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: "Una comercial viaja a **Alemania** (`country = 'Germany'`) y quiere aprovechar para ver a clientes y proveedores. Prepárale una lista con `tipo` (`'Cliente'` o `'Proveedor'`), `company_name` y `city`.",
      columnas: ['tipo', 'company_name', 'city'],
      solucion: "SELECT 'Cliente' AS tipo, company_name, city\nFROM customers\nWHERE country = 'Germany'\nUNION ALL\nSELECT 'Proveedor', company_name, city\nFROM suppliers\nWHERE country = 'Germany'",
      tambienValen: [
        "SELECT 'Proveedor' AS tipo, company_name, city FROM suppliers WHERE country = 'Germany' UNION SELECT 'Cliente' AS tipo, company_name, city FROM customers WHERE country = 'Germany' ORDER BY city",
      ],
      pistas: [
        'La columna `tipo` no está en ninguna tabla: es un texto fijo que escribes tú en cada `SELECT`.',
        "Empieza por `SELECT 'Cliente' AS tipo, company_name, city FROM customers WHERE …`. La segunda es igual, con `'Proveedor'` y `suppliers`. Cada una lleva su `WHERE`.",
      ],
      explicacion: [
        ["SELECT 'Cliente' AS tipo, company_name, city", 'La etiqueta fija y los dos datos. El alias `tipo` da nombre a la columna de toda la lista.'],
        ['FROM customers', 'Los clientes.'],
        ["WHERE country = 'Germany'", 'Solo los alemanes: 11.'],
        ['UNION ALL', 'Debajo, los proveedores. Con la etiqueta no puede haber filas repetidas entre los dos grupos.'],
        ["SELECT 'Proveedor', company_name, city", 'Las mismas 3 columnas, en el mismo orden.'],
        ['FROM suppliers', 'Los proveedores.'],
        ["WHERE country = 'Germany'", 'El filtro se repite: cada `WHERE` afecta solo a su consulta. Son 3, así que la lista tiene 14 filas.'],
      ],
      errores: [
        'Poner el `WHERE` solo en la segunda consulta: salen los 91 clientes de todo el mundo.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'El sistema se cae un domingo y hace falta **una única lista de teléfonos** con los empleados y los contactos de los proveedores. Obtén `nombre`, `telefono` y `country`. En `employees`, el nombre se forma con `first_name` y `last_name`, y el teléfono es `home_phone`; en `suppliers`, son `contact_name` y `phone`.',
      columnas: ['nombre', 'telefono', 'country'],
      solucion: "SELECT CONCAT(first_name, ' ', last_name) AS nombre, home_phone AS telefono, country\nFROM employees\nUNION\nSELECT contact_name, phone, country\nFROM suppliers",
      tambienValen: [
        "SELECT contact_name AS nombre, phone AS telefono, country FROM suppliers UNION ALL SELECT first_name || ' ' || last_name, home_phone, country FROM employees",
      ],
      pistas: [
        'Escribe primero la consulta de los empleados con sus 3 columnas. El nombre completo se junta con `CONCAT` (tema 4).',
        "`CONCAT(first_name, ' ', last_name) AS nombre, home_phone AS telefono, country` en la primera; en la segunda, `contact_name, phone, country`, en ese mismo orden.",
      ],
      explicacion: [
        ["SELECT CONCAT(first_name, ' ', last_name) AS nombre, home_phone AS telefono, country", 'El nombre y el apellido en una sola columna, para que las dos consultas tengan 3.'],
        ['FROM employees', 'Los 9 empleados.'],
        ['UNION', 'Si alguien saliera dos veces con los mismos datos, quedaría una. Aquí no pasa, y `UNION ALL` da lo mismo.'],
        ['SELECT contact_name, phone, country', 'La persona de contacto y su teléfono, en las mismas posiciones. No hacen falta alias: valen los de arriba.'],
        ['FROM suppliers', 'Los 29 proveedores. En total, 38 teléfonos.'],
      ],
      errores: [
        'Dejar `first_name` y `last_name` en dos columnas: la primera consulta tiene 4 y la segunda 3, y da error.',
        'Cambiar el orden (`country, phone`) en una de las dos: no da error, pero los países acaban en la columna del teléfono.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: "Marketing calcula el presupuesto de las felicitaciones de Navidad y necesita saber **cuántas personas o empresas hay en cada grupo**. Obtén una tabla de 3 filas con `grupo` (`'Clientes'`, `'Proveedores'` y `'Empleados'`) y `total`.",
      columnas: ['grupo', 'total'],
      solucion: "SELECT 'Clientes' AS grupo, COUNT(*) AS total\nFROM customers\nUNION ALL\nSELECT 'Proveedores', COUNT(*)\nFROM suppliers\nUNION ALL\nSELECT 'Empleados', COUNT(*)\nFROM employees",
      tambienValen: [
        "SELECT 'Empleados' AS grupo, COUNT(employee_id) AS total FROM employees UNION SELECT 'Clientes', COUNT(customer_id) FROM customers UNION SELECT 'Proveedores', COUNT(supplier_id) FROM suppliers ORDER BY total DESC",
      ],
      pistas: [
        'Cada fila sale de una tabla distinta: son 3 consultas y 2 `UNION ALL`.',
        "La primera es `SELECT 'Clientes' AS grupo, COUNT(*) AS total FROM customers`. Las otras dos, igual con su etiqueta y su tabla (`suppliers` y `employees`).",
      ],
      explicacion: [
        ["SELECT 'Clientes' AS grupo, COUNT(*) AS total", 'La etiqueta y el recuento. No hace falta `GROUP BY`: la etiqueta es un texto fijo, no una columna de la tabla.'],
        ['FROM customers', '91 clientes.'],
        ['UNION ALL', 'Se añade la segunda fila…'],
        ["SELECT 'Proveedores', COUNT(*)", '…con su etiqueta.'],
        ['FROM suppliers', '29 proveedores.'],
        ['UNION ALL', 'Se pueden encadenar tantos como quieras.'],
        ["SELECT 'Empleados', COUNT(*)", 'La tercera fila.'],
        ['FROM employees', '9 empleados.'],
      ],
      errores: [
        'Poner los tres `COUNT` en un mismo `SELECT` con las tres tablas en el `FROM`: se combinan todas las filas y los números salen enormes.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: "Atención al cliente quiere llamar a todos los que han tenido una **incidencia** con un pedido. Hay dos tipos: `'Con retraso'` (`shipped_date > required_date`) y `'Sin enviar'` (`shipped_date` vacío). Obtén `incidencia`, `order_id` y el nombre del cliente (`company_name`, en `customers`), con los pedidos de los dos tipos en la misma lista.",
      columnas: ['incidencia', 'order_id', 'company_name'],
      solucion: "SELECT 'Con retraso' AS incidencia, O.order_id, C.company_name\nFROM orders O\nJOIN customers C\n  ON O.customer_id = C.customer_id\nWHERE O.shipped_date > O.required_date\nUNION ALL\nSELECT 'Sin enviar', O.order_id, C.company_name\nFROM orders O\nJOIN customers C\n  ON O.customer_id = C.customer_id\nWHERE O.shipped_date IS NULL",
      tambienValen: [
        "SELECT CASE WHEN O.shipped_date IS NULL THEN 'Sin enviar' ELSE 'Con retraso' END AS incidencia, O.order_id, C.company_name FROM orders O JOIN customers C ON O.customer_id = C.customer_id WHERE O.shipped_date IS NULL OR O.shipped_date > O.required_date",
      ],
      pistas: [
        'Haz primero la lista de los pedidos con retraso, con su `JOIN` a `customers` (tema 9) y su etiqueta. La segunda es casi igual: cambian la etiqueta y el `WHERE`.',
        'Cada consulta es completa: `SELECT`, `FROM orders O`, `JOIN customers C ON O.customer_id = C.customer_id` y `WHERE`. Los que no se han enviado: `O.shipped_date IS NULL`.',
      ],
      explicacion: [
        ["SELECT 'Con retraso' AS incidencia, O.order_id, C.company_name", 'La etiqueta, el pedido y el cliente.'],
        ['FROM orders O', 'Los pedidos.'],
        ['JOIN customers C', 'Los clientes, para tener el nombre.'],
        ['  ON O.customer_id = C.customer_id', 'La clave común.'],
        ['WHERE O.shipped_date > O.required_date', 'Primer tipo de incidencia: 37 pedidos.'],
        ['UNION ALL', 'Debajo, el segundo tipo.'],
        ["SELECT 'Sin enviar', O.order_id, C.company_name", 'Las mismas columnas, con la otra etiqueta.'],
        ['FROM orders O', 'Los alias `O` y `C` se vuelven a definir: cada consulta tiene los suyos.'],
        ['JOIN customers C', 'Otra vez los clientes.'],
        ['  ON O.customer_id = C.customer_id', 'La misma clave.'],
        ['WHERE O.shipped_date IS NULL', 'Segundo tipo: 21 pedidos. En total, 58 incidencias. También se puede hacer con un `CASE WHEN` (tema 8).'],
      ],
      errores: [
        'Escribir `shipped_date = NULL`: no da error, pero no sale ninguno. Con `NULL` siempre es `IS NULL`.',
        'Poner el `JOIN` solo en la primera consulta: la segunda no sabe qué es `C.company_name`.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Compras y ventas comparten una **agenda de contactos** (`company_name`, `contact_name` y `phone` de clientes y proveedores), ordenada por empresa de la A a la Z. Esta consulta da error y tiene **dos** fallos: ejecútala, lee el mensaje y corrige uno cada vez.',
      ordenImporta: true,
      codigoConError: 'SELECT company_name, contact_name, phone\nFROM customers\nORDER BY company_name\nUNION ALL\nSELECT company_name, phone\nFROM suppliers',
      solucion: 'SELECT company_name, contact_name, phone\nFROM customers\nUNION ALL\nSELECT company_name, contact_name, phone\nFROM suppliers\nORDER BY company_name',
      tambienValen: [
        'SELECT company_name, contact_name, phone FROM customers UNION SELECT company_name, contact_name, phone FROM suppliers ORDER BY 1',
      ],
      pistas: [
        'El primer fallo es de sitio: ¿cuántas veces se escribe el `ORDER BY` en un `UNION`, y dónde?',
        'El segundo: cuenta las columnas de cada `SELECT`. Tienen que ser las mismas y en el mismo orden.',
      ],
      explicacion: [
        ['SELECT company_name, contact_name, phone', 'Las 3 columnas de la agenda.'],
        ['FROM customers', 'Los clientes. Aquí ya no va el `ORDER BY`.'],
        ['UNION ALL', 'Debajo, los proveedores.'],
        ['SELECT company_name, contact_name, phone', 'Faltaba `contact_name`: ahora las dos consultas tienen 3 columnas.'],
        ['FROM suppliers', 'Los proveedores.'],
        ['ORDER BY company_name', 'Al final: ordena las 120 empresas juntas, mezclando clientes y proveedores.'],
      ],
      errores: [
        'Quitar `contact_name` de la primera consulta: deja de dar error, pero la agenda se queda sin la persona de contacto.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'La tienda web tiene que **retirar** los productos agotados (`units_in_stock = 0`) y los descatalogados (`discontinued = 1`). Esta consulta no da error, pero el equipo web se queja de que **hay productos repetidos** en la lista. Mira los datos y corrígela para que cada producto salga **una sola vez**.',
      datos: ['SELECT product_name, units_in_stock, discontinued FROM products WHERE units_in_stock = 0 OR discontinued = 1 ORDER BY product_name'],
      codigoConError: 'SELECT product_name\nFROM products\nWHERE units_in_stock = 0\nUNION ALL\nSELECT product_name\nFROM products\nWHERE discontinued = 1',
      solucion: 'SELECT product_name\nFROM products\nWHERE units_in_stock = 0\nUNION\nSELECT product_name\nFROM products\nWHERE discontinued = 1',
      tambienValen: [
        'SELECT product_name FROM products WHERE units_in_stock = 0 OR discontinued = 1',
      ],
      pistas: [
        'Busca en la tabla un producto con 0 unidades **y** descatalogado: ¿en cuál de las dos consultas sale?',
        'Sale en las dos. ¿Qué diferencia hay entre `UNION` y `UNION ALL`?',
      ],
      explicacion: [
        ['SELECT product_name', 'El nombre del producto.'],
        ['FROM products', 'La tabla de productos.'],
        ['WHERE units_in_stock = 0', 'Los agotados: 5.'],
        ['UNION', 'Sin `ALL`: 4 productos están en las dos listas y ahora salen una vez.'],
        ['SELECT product_name', 'La misma columna.'],
        ['FROM products', 'La misma tabla.'],
        ['WHERE discontinued = 1', 'Los descatalogados: 10. En total 5 + 10 − 4 = **11 productos**. Como las dos consultas usan la misma tabla, también vale una sola con `OR`.'],
      ],
      errores: [
        'Añadir una etiqueta (`\'Agotado\'`, `\'Descatalogado\'`) y dejar el `UNION`: las filas ya no son iguales y los 4 productos vuelven a salir dos veces.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'La directora de operaciones presenta mañana el informe de puntualidad al comité. Quiere **una fila por año** y, debajo, una fila **Total**, para comparar cada año con el conjunto sin sumar a mano.',
      enunciado: "Con la tabla `orders`, obtén `anio` (el año de `order_date`), `pedidos` (cuántos hay) y `con_retraso` (cuántos tienen `shipped_date > required_date`). La última fila lleva `'Total'` en la columna `anio`. Ordena por `anio`: los textos que empiezan por número van antes que `'Total'`.",
      columnas: ['anio', 'pedidos', 'con_retraso'],
      ordenImporta: true,
      solucion: "SELECT CAST(DATE_PART('year', order_date) AS TEXT) AS anio,\n  COUNT(*) AS pedidos,\n  SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END) AS con_retraso\nFROM orders\nGROUP BY anio\nUNION ALL\nSELECT 'Total',\n  COUNT(*),\n  SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END)\nFROM orders\nORDER BY anio",
      tambienValen: [
        "SELECT EXTRACT(YEAR FROM order_date)::text AS anio, COUNT(*) AS pedidos, COUNT(CASE WHEN shipped_date > required_date THEN 1 END) AS con_retraso FROM orders GROUP BY EXTRACT(YEAR FROM order_date) UNION ALL SELECT 'Total', COUNT(*), COUNT(CASE WHEN shipped_date > required_date THEN 1 END) FROM orders ORDER BY anio",
      ],
      pistas: [
        'Son dos consultas: una con `GROUP BY` (una fila por año) y otra igual pero **sin** `GROUP BY` (el total). Los retrasos se cuentan con `SUM(CASE WHEN … THEN 1 ELSE 0 END)`, como en el tema 8.',
        "El año es un número y `'Total'` es un texto: no pueden ir en la misma columna. Convierte el año en texto con `CAST(DATE_PART('year', order_date) AS TEXT) AS anio`.",
      ],
      explicacion: [
        ["SELECT CAST(DATE_PART('year', order_date) AS TEXT) AS anio,", 'El año, convertido en texto para que encaje con `\'Total\'`.'],
        ['  COUNT(*) AS pedidos,', 'Los pedidos de cada año.'],
        ['  SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END) AS con_retraso', 'Suma un 1 por cada pedido con retraso.'],
        ['FROM orders', 'Los pedidos.'],
        ['GROUP BY anio', 'Una fila por año: 1996, 1997 y 1998.'],
        ['UNION ALL', 'Debajo, la fila de total.'],
        ["SELECT 'Total',", 'La etiqueta, en la columna del año.'],
        ['  COUNT(*),', 'Todos los pedidos: 830.'],
        ['  SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END)', 'Todos los retrasos: 37.'],
        ['FROM orders', 'La misma tabla, sin `GROUP BY`: resume todas las filas en una.'],
        ['ORDER BY anio', 'Una sola vez, al final. Lectura: 1997 tiene más retrasos (22), pero también muchos más pedidos (408). En porcentaje la diferencia es pequeña: 4,6 % en 1996, 5,4 % en 1997 y 3 % en 1998.'],
      ],
      errores: [
        "No convertir el año: PostgreSQL intenta leer `'Total'` como un número y da error.",
        'Dejar el `GROUP BY` también en la segunda consulta: ya no sale un solo total, sino una fila por año.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El equipo de precios revisa los **extremos del catálogo**: los productos más caros, por si frenan la compra, y los más baratos, por si no dejan margen. Quiere verlos en una sola tabla, y solo los que siguen a la venta.',
      enunciado: "Obtén los **3 productos más caros** y los **3 más baratos** de los que siguen a la venta (`discontinued = 0`), con `extremo` (`'Más caro'` o `'Más barato'`), `product_name`, `category_name` (en `categories`) y `unit_price`. Ordena la lista entera por precio, **de mayor a menor**.",
      columnas: ['extremo', 'product_name', 'category_name', 'unit_price'],
      ordenImporta: true,
      solucion: "(SELECT 'Más caro' AS extremo, P.product_name, C.category_name, P.unit_price\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id\nWHERE P.discontinued = 0\nORDER BY P.unit_price DESC\nLIMIT 3)\nUNION ALL\n(SELECT 'Más barato', P.product_name, C.category_name, P.unit_price\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id\nWHERE P.discontinued = 0\nORDER BY P.unit_price\nLIMIT 3)\nORDER BY unit_price DESC",
      tambienValen: [
        "(SELECT 'Más barato' AS extremo, product_name, category_name, unit_price FROM categories JOIN products ON products.category_id = categories.category_id WHERE discontinued = 0 ORDER BY unit_price ASC LIMIT 3) UNION (SELECT 'Más caro', product_name, category_name, unit_price FROM categories JOIN products ON products.category_id = categories.category_id WHERE discontinued = 0 ORDER BY unit_price DESC LIMIT 3) ORDER BY unit_price DESC",
      ],
      pistas: [
        'Escribe y prueba primero el top 3 de los más caros: `JOIN`, `WHERE`, `ORDER BY … DESC` y `LIMIT 3`. El de los más baratos solo cambia la etiqueta y el sentido del orden.',
        'Cada consulta tiene su propio `ORDER BY … LIMIT 3`, así que va entre paréntesis: `(SELECT … LIMIT 3) UNION ALL (SELECT … LIMIT 3)`. Fuera, al final, el `ORDER BY unit_price DESC` de toda la lista.',
      ],
      explicacion: [
        ["(SELECT 'Más caro' AS extremo, P.product_name, C.category_name, P.unit_price", 'Se abre el paréntesis de la primera consulta. La etiqueta dice de qué lista viene cada producto.'],
        ['FROM products P', 'Los productos.'],
        ['JOIN categories C', 'Las categorías, para tener el nombre.'],
        ['  ON P.category_id = C.category_id', 'La clave común.'],
        ['WHERE P.discontinued = 0', 'Solo los que siguen a la venta.'],
        ['ORDER BY P.unit_price DESC', 'De más caro a más barato…'],
        ['LIMIT 3)', '…y solo los 3 primeros: Côte de Blaye, Sir Rodney\'s Marmalade y Carnarvon Tigers.'],
        ['UNION ALL', 'Debajo, la otra lista.'],
        ["(SELECT 'Más barato', P.product_name, C.category_name, P.unit_price", 'Las mismas 4 columnas, con la otra etiqueta.'],
        ['FROM products P', 'Los productos otra vez.'],
        ['JOIN categories C', 'Y sus categorías.'],
        ['  ON P.category_id = C.category_id', 'La misma clave.'],
        ['WHERE P.discontinued = 0', 'El filtro se repite: cada consulta lleva el suyo.'],
        ['ORDER BY P.unit_price', 'Ahora de más barato a más caro.'],
        ['LIMIT 3)', 'Los 3 primeros: Geitost, Konbu y Filo Mix.'],
        ['ORDER BY unit_price DESC', 'Fuera de los paréntesis: ordena las 6 filas. Va sin `P.`, porque aquí ya no hay tablas, solo la lista unida. Côte de Blaye cuesta 263.5, más del triple que el segundo: es el que habría que revisar primero.'],
      ],
      errores: [
        'Quitar los paréntesis: el `ORDER BY … LIMIT` de la primera consulta queda en medio y da error.',
        'Filtrar `discontinued = 0` solo en una de las dos: se cuela Guaraná Fantástica (4.5), que ya no se vende.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`UNION` pone una consulta **debajo** de otra (más filas). El `JOIN` las pone **al lado** (más columnas).',
      'Mismo número de columnas, mismo orden y tipos compatibles. Si no encajan, `CAST(… AS TEXT)`.',
      '`UNION` quita las filas repetidas; `UNION ALL` las deja todas.',
      '¿Lista sin repetidos? `UNION`. ¿Comparar totales o contar? `UNION ALL`.',
      'Los nombres de las columnas (`AS`) salen de la primera consulta.',
      "Etiqueta de origen: `'Cliente' AS tipo` en una y `'Proveedor'` en la otra.",
      'Cada consulta lleva su `WHERE` y su `GROUP BY`; el `ORDER BY`, una sola vez y al final.',
      'Top 3 de cada lista: `(SELECT … ORDER BY … LIMIT 3) UNION ALL (SELECT … ORDER BY … LIMIT 3)`.',
    ],
    codigo: "SELECT 'Cliente' AS tipo, contact_name AS nombre\nFROM customers\nUNION ALL\nSELECT 'Proveedor', contact_name\nFROM suppliers\nORDER BY nombre",
  },

  test: [
    {
      pregunta: '¿Qué diferencia hay entre `UNION` y `UNION ALL`?',
      opciones: [
        'UNION quita las filas repetidas y UNION ALL las deja',
        'UNION ALL quita las filas repetidas y UNION las deja',
        'UNION junta columnas y UNION ALL junta filas',
        'UNION ALL permite que las consultas tengan distinto número de columnas',
      ],
      correcta: 0,
      explicacion: 'Las dos ponen una consulta debajo de otra y piden las mismas columnas. Lo único que cambia es que `UNION` elimina las filas repetidas.',
    },
    {
      pregunta: 'Quieres el nombre de la categoría **al lado** de cada producto. ¿Qué usas?',
      opciones: ['Un JOIN', 'Un UNION', 'Un UNION ALL', 'Dos ORDER BY'],
      correcta: 0,
      explicacion: 'Añadir un dato al lado es añadir una **columna**: eso es un `JOIN`. `UNION` añade **filas** debajo.',
    },
    {
      pregunta: 'Mira la tabla de empleados. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT first_name, city, country FROM employees'],
      codigoPregunta: "SELECT city\nFROM employees\nWHERE country = 'UK'\nUNION ALL\nSELECT city\nFROM employees\nWHERE city = 'Seattle'",
      opciones: ['6', '2', '9', '4'],
      correcta: 0,
      explicacion: 'Hay 4 empleados en el Reino Unido (todos en Londres) y 2 en Seattle. `UNION ALL` no quita repetidos: 4 + 2 = 6. Con `UNION` serían 2.',
    },
    {
      pregunta: "La primera consulta empieza por `SELECT company_name AS empresa` y la segunda, por `SELECT contact_name AS persona`. ¿Cómo se llama la columna del `UNION`?",
      opciones: ['empresa', 'persona', 'empresa_persona', 'Da error, porque los alias son distintos'],
      correcta: 0,
      explicacion: 'Mandan los nombres de la **primera** consulta. Los alias de la segunda no se usan, y que sean distintos no da error.',
    },
    {
      pregunta: '¿Dónde se escribe el `ORDER BY` para ordenar toda la lista de un `UNION`?',
      opciones: [
        'Una sola vez, al final de la última consulta',
        'Una vez al final de cada consulta',
        'Justo antes de la palabra UNION',
        'En ningún sitio: un UNION no se puede ordenar',
      ],
      correcta: 0,
      explicacion: 'Va al final y ordena la lista entera. Solo si una consulta necesita su propio `ORDER BY … LIMIT` se pone dentro, y entonces esa consulta va entre paréntesis.',
    },
  ],
};
