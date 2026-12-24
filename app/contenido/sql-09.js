// Tema SQL-9 · JOINs: combinar tablas
// En Northwind la clave común no siempre se llama igual: orders.ship_via = shippers.shipper_id.
// En Películas, La trinchera blanca no tiene reparto y sirve para ver la diferencia entre INNER y LEFT JOIN.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Los datos de una empresa están repartidos en varias tablas: el pedido guarda el **número** del distribuidor, pero su nombre está en otra tabla. Con un `JOIN` juntas las dos y respondes cosas como "¿qué distribuidor lleva los pedidos que llegan tarde?" o "¿qué clientes no han comprado nunca?". Es lo que más se pregunta en las pruebas técnicas de SQL.',

  explicacion: {
    bullets: [
      'Un `JOIN` **combina filas de dos tablas** usando una columna que tienen en común (la **clave**): el `ON` dice qué columna de una tabla va con cuál de la otra.',
      'La clave no siempre se llama igual en las dos tablas: en Northwind, el pedido guarda el distribuidor en `ship_via` y la tabla de distribuidores lo llama `shipper_id`.',
      '**Alias de tabla**: `FROM orders O` llama `O` a la tabla. Después las columnas se escriben `O.order_id`. Es obligatorio cuando una columna está en las dos tablas (`employee_id`), y una vez puesto el alias, la tabla ya **no** se nombra por su nombre.',
      '`INNER JOIN` (o solo `JOIN`): salen **solo las filas que tienen pareja** en las dos tablas.',
      '`LEFT JOIN`: salen **todas las filas de la tabla de la izquierda** (la del `FROM`). Si una no tiene pareja, las columnas de la otra tabla salen vacías (`NULL`). `RIGHT JOIN` es lo mismo, pero con la tabla de la derecha.',
      '`FULL OUTER JOIN`: todas las filas de las dos tablas, tengan pareja o no. `CROSS JOIN`: **todas las combinaciones** posibles (sin `ON`).',
      '**Anti-join**: `LEFT JOIN … WHERE B.clave IS NULL` deja solo las filas de A **sin pareja** en B: clientes sin pedidos, distribuidores sin envíos…',
      'Se pueden **encadenar** varios `JOIN`, cada uno con su `ON`: producto → categoría → proveedor. Después vienen `WHERE`, `GROUP BY` y `ORDER BY` como siempre.',
    ],
    sintaxis: [
      { codigo: 'SELECT O.order_id, S.company_name', nota: 'Las columnas, con el alias de su tabla delante.' },
      { codigo: 'FROM orders O', nota: 'La tabla de la izquierda, con su alias.' },
      { codigo: 'LEFT JOIN shippers S', nota: 'El tipo de JOIN y la otra tabla, con su alias.' },
      { codigo: '  ON O.ship_via = S.shipper_id', nota: 'La condición que une las filas: la clave de cada tabla.' },
      { codigo: 'WHERE O.shipped_date > O.required_date', nota: 'Después del JOIN, el resto de la consulta como siempre.' },
    ],
    operadoresTitulo: 'Tipos de JOIN (tabla A con los ID 1 y 2; tabla B con los ID 2 y 3)',
    operadoresColumnas: ['JOIN', 'Qué filas salen'],
    operadores: [
      { op: 'INNER JOIN', significa: 'solo las que tienen pareja en las dos', ejemplo: '2–2' },
      { op: 'LEFT JOIN', significa: 'todas las de A; sin pareja, B sale NULL', ejemplo: '1–NULL · 2–2' },
      { op: 'RIGHT JOIN', significa: 'todas las de B; sin pareja, A sale NULL', ejemplo: '2–2 · NULL–3' },
      { op: 'FULL OUTER JOIN', significa: 'todas las de A y todas las de B', ejemplo: '1–NULL · 2–2 · NULL–3' },
      { op: 'LEFT JOIN … WHERE B.ID IS NULL', significa: 'las de A que no tienen pareja (anti-join)', ejemplo: '1–NULL' },
      { op: 'CROSS JOIN', significa: 'cada fila de A con cada fila de B (sin ON)', ejemplo: '1–2 · 1–3 · 2–2 · 2–3' },
    ],
    ejemplos: [
      {
        titulo: 'Cada película con los papeles de su reparto',
        base: 'peliculas',
        sql: 'SELECT P.titulo, R.rol\nFROM peliculas P\nINNER JOIN reparto R\n  ON P.pk_id_pelicula = R.pk_fk_id_pelicula',
        comentarios: [
          '`FROM peliculas P` y `INNER JOIN reparto R`: las dos tablas, con los alias `P` y `R`.',
          '`ON P.pk_id_pelicula = R.pk_fk_id_pelicula`: cada papel del reparto va con la película cuyo id coincide.',
          'Salen **17 filas**, una por papel: Memoria prestada sale 5 veces porque tiene 5 actores. La trinchera blanca **no sale**: no tiene a nadie en el reparto.',
        ],
        minireto: {
          pregunta: 'Cambia `INNER JOIN` por `LEFT JOIN`. Antes de ejecutar: ¿cuántas filas saldrán y qué pasa con La trinchera blanca?',
          respuesta: '**18 filas**: las 17 de antes más La trinchera blanca, con `rol` vacío (`NULL`). El `LEFT JOIN` no deja fuera ninguna película, aunque no tenga pareja.',
        },
      },
      {
        titulo: 'Los envíos más caros y el nombre de su distribuidor',
        sql: 'SELECT O.order_id, S.company_name AS distribuidor\nFROM orders O\nJOIN shippers S\n  ON O.ship_via = S.shipper_id\nWHERE O.freight > 500',
        comentarios: [
          '`orders` guarda el distribuidor como un número (`ship_via`); el nombre está en `shippers`.',
          '`ON O.ship_via = S.shipper_id`: la clave se llama distinto en cada tabla, pero es el mismo dato.',
          '`WHERE`: después del JOIN se filtra como siempre. Salen los 13 envíos de más de 500 €, cada uno con su distribuidor: United Package lleva 10.',
        ],
        minireto: {
          pregunta: 'Quita la línea del `ON` y ejecuta. ¿Qué te dice la app?',
          respuesta: 'Que falta el `ON`: sin él, PostgreSQL no sabe qué distribuidor va con cada pedido.',
        },
      },
      {
        titulo: 'Dos JOIN seguidos (producto, categoría y proveedor)',
        sql: 'SELECT P.product_name, C.category_name, S.company_name AS proveedor\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id\nJOIN suppliers S\n  ON P.supplier_id = S.supplier_id\nWHERE P.units_in_stock = 0',
        comentarios: [
          'El primer `JOIN` trae el nombre de la categoría; el segundo, el del proveedor. Cada uno con su `ON`.',
          'Las dos tablas nuevas se unen a `products`, que es la que tiene las dos claves (`category_id` y `supplier_id`).',
          'El `WHERE` deja los 5 productos agotados: ya sabes a qué proveedor llamar.',
        ],
        minireto: {
          pregunta: 'Escribe `SELECT P.product_name, company_name …`, sin el `S.`. ¿Funciona? ¿Y con `category_id` sin alias?',
          respuesta: '`company_name` sí funciona: solo está en `suppliers` (de las tres tablas). `category_id` da error de columna **ambigua**: está en `products` y en `categories`, y hay que decir de cuál: `P.category_id`.',
        },
      },
      {
        titulo: 'Anti-join: distribuidores que no han llevado ningún pedido',
        sql: 'SELECT S.company_name\nFROM shippers S\nLEFT JOIN orders O\n  ON S.shipper_id = O.ship_via\nWHERE O.order_id IS NULL',
        comentarios: [
          '`LEFT JOIN`: salen todos los distribuidores, también los que no tienen pedidos (con las columnas de `orders` vacías).',
          '`WHERE O.order_id IS NULL`: se queda solo con esos, los que no encontraron pareja.',
          'Salen 3: Alliance Shippers, UPS y DHL. Los otros tres han llevado pedidos.',
        ],
        minireto: {
          pregunta: 'Cambia `LEFT JOIN` por `JOIN`. ¿Cuántas filas salen ahora? ¿Por qué?',
          respuesta: '**Ninguna**. Con `INNER JOIN` los distribuidores sin pedidos ya no están, así que no queda ninguna fila con `order_id` vacío.',
        },
      },
    ],
    erroresTipicos: [
      'Olvidar el `ON`: cada `JOIN` necesita su condición. Sin ella, error (o, con `CROSS JOIN`, todas las combinaciones).',
      'Columna **ambigua**: `employee_id` está en `orders` y en `employees`. Hay que decir de cuál: `O.employee_id`.',
      'Usar el nombre de la tabla después de ponerle alias: con `FROM orders O`, se escribe `O.order_id`, no `orders.order_id`.',
      'Usar `INNER JOIN` cuando se piden "todos" (también los que no tienen pareja): se pierden filas. Para eso es el `LEFT JOIN`, con la tabla que quieres entera en el `FROM`.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'peliculas',
      enunciado: 'Mira las dos tablas. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT pk_id_pelicula, titulo FROM peliculas', 'SELECT pk_fk_id_actor, pk_fk_id_pelicula, rol FROM reparto'],
      codigo: 'SELECT P.titulo, R.rol\nFROM peliculas P\nLEFT JOIN reparto R\n  ON P.pk_id_pelicula = R.pk_fk_id_pelicula',
      opciones: [
        { texto: '18', porque: 'Los 17 papeles del reparto, cada uno con su película, más **La trinchera blanca** (id 16), que no tiene reparto: el `LEFT JOIN` la deja con `rol` vacío.' },
        { texto: '17', porque: 'Eso daría un `INNER JOIN`, que se salta La trinchera blanca. El `LEFT JOIN` no deja fuera ninguna película.' },
        { texto: '8', porque: 'Hay 8 películas, pero una película con varios actores sale una vez **por cada papel**.' },
        { texto: '136', porque: 'Son 8 × 17: todas las combinaciones. Eso sería un `CROSS JOIN`, sin `ON`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Logística quiere los **6 distribuidores** de la tabla `shippers`, cada uno con sus pedidos, **también los que no han llevado ninguno**. ¿Qué `FROM` y `JOIN` necesitas?',
      datos: ['SELECT * FROM shippers'],
      opciones: [
        { texto: '`FROM shippers S LEFT JOIN orders O ON S.shipper_id = O.ship_via`', porque: 'La tabla que quieres entera (`shippers`) va en el `FROM`, y el `LEFT JOIN` conserva los distribuidores sin pedidos, con `NULL` en las columnas de `orders`.' },
        { texto: '`FROM shippers S INNER JOIN orders O ON S.shipper_id = O.ship_via`', porque: 'El `INNER JOIN` solo deja los que tienen pareja: los 3 distribuidores sin pedidos desaparecen.' },
        { texto: '`FROM orders O LEFT JOIN shippers S ON O.ship_via = S.shipper_id`', porque: 'Así la tabla entera es `orders`: salen todos los pedidos, pero un distribuidor sin pedidos no sale nunca.' },
        { texto: '`FROM shippers S CROSS JOIN orders O`', porque: 'El `CROSS JOIN` junta cada distribuidor con **todos** los pedidos, sean suyos o no.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'El comercial de **Portugal** quiere sus pedidos con el nombre de la empresa, no con su código. Completa la consulta. En `orders`, el cliente está en `customer_id`, igual que en `customers`.',
      plantilla: "SELECT O.order_id, O.order_date, C.company_name\nFROM orders O\n[[JOIN]] customers C\n  [[ON]] O.customer_id = [[C]].customer_id\nWHERE O.ship_country = 'Portugal'",
      solucion: "SELECT O.order_id, O.order_date, C.company_name\nFROM orders O\nJOIN customers C\n  ON O.customer_id = C.customer_id\nWHERE O.ship_country = 'Portugal'",
      pistas: [
        'Falta la palabra que une la segunda tabla, la que introduce la condición y el alias de `customers`.',
        '`JOIN` · `ON` · `C` (el alias que le has puesto a `customers` en la línea del `JOIN`).',
      ],
      explicacion: [
        ['SELECT O.order_id, O.order_date, C.company_name', 'El pedido y su fecha (de `orders`) y el nombre de la empresa (de `customers`).'],
        ['FROM orders O', 'La tabla de pedidos, con el alias `O`.'],
        ['JOIN customers C', 'Se une la tabla de clientes, con el alias `C`. `JOIN` solo es lo mismo que `INNER JOIN`.'],
        ['  ON O.customer_id = C.customer_id', 'Cada pedido va con el cliente que tiene el mismo id.'],
        ["WHERE O.ship_country = 'Portugal'", 'Solo los de Portugal: 13 pedidos de 2 empresas.'],
      ],
      errores: [
        'Escribir `customer_id` sin alias en el `ON`: está en las dos tablas, y PostgreSQL no sabe de cuál hablas.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir', base: 'peliculas',
      enunciado: 'Con la base de películas: obtén el **nombre** de cada actor (`actor`) junto al **rol** que ha hecho (`reparto`). Cada actor sale una vez por cada papel.',
      solucion: 'SELECT A.nombre, R.rol\nFROM actor A\nJOIN reparto R\n  ON A.pk_id_actor = R.pk_fk_id_actor',
      tambienValen: [
        'SELECT actor.nombre, reparto.rol FROM actor INNER JOIN reparto ON actor.pk_id_actor = reparto.pk_fk_id_actor',
        'SELECT A.nombre, R.rol FROM reparto R JOIN actor A ON R.pk_fk_id_actor = A.pk_id_actor',
      ],
      pistas: [
        'El nombre está en `actor` y el rol en `reparto`. ¿Qué columna de `reparto` dice qué actor es?',
        '`FROM actor A JOIN reparto R ON A.pk_id_actor = R.pk_fk_id_actor`.',
      ],
      explicacion: [
        ['SELECT A.nombre, R.rol', 'El nombre (de `actor`) y el papel (de `reparto`).'],
        ['FROM actor A', 'La tabla de actores, con el alias `A`.'],
        ['JOIN reparto R', 'Se une el reparto, con el alias `R`.'],
        ['  ON A.pk_id_actor = R.pk_fk_id_actor', 'La clave: el id del actor, que en `reparto` es una clave foránea (fk). Salen 17 filas: Bruno Iriarte, por ejemplo, sale 3 veces.'],
      ],
      errores: [
        'Unir por `pk_fk_id_pelicula`: es el id de la **película**, no del actor, y empareja a cada actor con papeles que no son suyos.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Hay pedidos que **todavía no se han enviado** (`shipped_date` vacía) y alguien tiene que dar explicaciones. Lístalos con el **nombre completo** del empleado que los lleva, en una sola columna (`first_name`, un espacio y `last_name`). Obtén `order_id` y `responsable`.',
      columnas: ['order_id', 'responsable'],
      solucion: "SELECT O.order_id, CONCAT(E.first_name, ' ', E.last_name) AS responsable\nFROM orders O\nJOIN employees E\n  ON O.employee_id = E.employee_id\nWHERE O.shipped_date IS NULL",
      tambienValen: [
        "SELECT O.order_id, CONCAT(E.first_name, ' ', E.last_name) AS responsable FROM orders O LEFT JOIN employees E ON O.employee_id = E.employee_id WHERE O.shipped_date IS NULL",
        "SELECT orders.order_id, employees.first_name || ' ' || employees.last_name AS responsable FROM orders INNER JOIN employees ON orders.employee_id = employees.employee_id WHERE orders.shipped_date IS NULL",
      ],
      pistas: [
        'Primero el `JOIN` entre `orders` y `employees`; después, el `WHERE` de los que no tienen fecha de envío. El nombre completo se junta con `CONCAT` (tema 4).',
        'La clave se llama igual en las dos tablas: `ON O.employee_id = E.employee_id`. Por eso tienes que poner el alias delante. Y "vacía" es `IS NULL`.',
      ],
      explicacion: [
        ["SELECT O.order_id, CONCAT(E.first_name, ' ', E.last_name) AS responsable", 'El pedido y el nombre completo del empleado: nombre, un espacio y apellido.'],
        ['FROM orders O', 'Los pedidos.'],
        ['JOIN employees E', 'Los empleados.'],
        ['  ON O.employee_id = E.employee_id', 'La misma columna en las dos tablas: con el alias delante, no hay duda de cuál es cuál.'],
        ['WHERE O.shipped_date IS NULL', 'Los 21 pedidos pendientes. Margaret Peacock lleva 5 y Laura Callahan, 4.'],
      ],
      errores: [
        'Escribir `ON employee_id = employee_id`: PostgreSQL no sabe de qué tabla es cada uno (columna ambigua).',
        'Escribir `= NULL`: no da error, pero salen 0 filas.',
        "Olvidar el espacio: `CONCAT(E.first_name, E.last_name)` da \"NancyDavolio\".",
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Compras quiere hablar con los proveedores que nos han dejado **algún producto retirado** (`discontinued = 1` en `products`). Obtén una lista **sin repetidos** con su nombre (`company_name`, en `suppliers`).',
      solucion: 'SELECT DISTINCT S.company_name\nFROM products P\nJOIN suppliers S\n  ON P.supplier_id = S.supplier_id\nWHERE P.discontinued = 1',
      tambienValen: [
        'SELECT S.company_name FROM products P JOIN suppliers S ON P.supplier_id = S.supplier_id WHERE P.discontinued = 1 GROUP BY S.company_name',
      ],
      pistas: [
        'Une `products` con `suppliers` por `supplier_id`, filtra los retirados y quédate solo con el nombre del proveedor.',
        'Un proveedor sale tantas veces como productos retirados tenga: `SELECT DISTINCT S.company_name` deja uno de cada.',
      ],
      explicacion: [
        ['SELECT DISTINCT S.company_name', 'El nombre del proveedor, sin repetir.'],
        ['FROM products P', 'Los productos.'],
        ['JOIN suppliers S', 'Sus proveedores.'],
        ['  ON P.supplier_id = S.supplier_id', 'La clave común.'],
        ['WHERE P.discontinued = 1', 'Solo los 10 productos retirados. Quedan 9 proveedores: Plutzer tiene dos.'],
      ],
      errores: [
        'Olvidar el `DISTINCT`: salen 10 filas, y compras llamaría dos veces a Plutzer.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Compras quiere saber **cuántos productos** hay en cada categoría, pero con el **nombre** de la categoría (está en `categories`), no con su número. Obtén `category_name` y `num_productos`.',
      columnas: ['category_name', 'num_productos'],
      solucion: 'SELECT C.category_name, COUNT(*) AS num_productos\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id\nGROUP BY C.category_name',
      tambienValen: [
        'SELECT C.category_name, COUNT(P.product_id) AS num_productos FROM categories C LEFT JOIN products P ON C.category_id = P.category_id GROUP BY C.category_name ORDER BY num_productos DESC',
      ],
      pistas: [
        'Primero el `JOIN` para tener el nombre de la categoría en cada producto; después, agrupa como en el tema 7.',
        '`GROUP BY C.category_name` y `COUNT(*) AS num_productos`.',
      ],
      explicacion: [
        ['SELECT C.category_name, COUNT(*) AS num_productos', 'El nombre de la categoría y cuántos productos tiene.'],
        ['FROM products P', 'Los productos.'],
        ['JOIN categories C', 'Sus categorías.'],
        ['  ON P.category_id = C.category_id', 'Cada producto con su categoría.'],
        ['GROUP BY C.category_name', 'Un grupo por categoría: salen 8. Confections tiene 13 productos, la que más.'],
      ],
      errores: [
        'Agrupar por `category_id` y mostrar `category_name`: el nombre no está en el `GROUP BY` y da error. Agrupa por la columna que muestras.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Un cliente llama por el pedido **10273** y solo ves códigos. Obtén, para cada línea de ese pedido, el nombre del producto (`product_name`), el de su categoría (`category_name`) y la cantidad (`quantity`).',
      datos: ['SELECT order_id, product_id, quantity FROM order_details WHERE order_id = 10273'],
      solucion: 'SELECT P.product_name, C.category_name, D.quantity\nFROM order_details D\nJOIN products P\n  ON D.product_id = P.product_id\nJOIN categories C\n  ON P.category_id = C.category_id\nWHERE D.order_id = 10273',
      tambienValen: [
        'SELECT P.product_name, C.category_name, D.quantity FROM order_details D LEFT JOIN products P ON D.product_id = P.product_id LEFT JOIN categories C ON P.category_id = C.category_id WHERE D.order_id = 10273 ORDER BY D.quantity DESC',
      ],
      pistas: [
        'Hacen falta **dos** `JOIN`, en cadena: de `order_details` a `products`, y de `products` a `categories`.',
        '`JOIN products P ON D.product_id = P.product_id` y después `JOIN categories C ON P.category_id = C.category_id`.',
      ],
      explicacion: [
        ['SELECT P.product_name, C.category_name, D.quantity', 'Una columna de cada tabla.'],
        ['FROM order_details D', 'Las líneas del pedido, con el id del producto.'],
        ['JOIN products P', 'Primer JOIN: el producto…'],
        ['  ON D.product_id = P.product_id', '…unido por `product_id`.'],
        ['JOIN categories C', 'Segundo JOIN: la categoría…'],
        ['  ON P.category_id = C.category_id', '…que está en `products`, no en las líneas del pedido.'],
        ['WHERE D.order_id = 10273', '5 líneas. La más grande, 60 unidades de Boston Crab Meat (Seafood).'],
      ],
      errores: [
        'Unir `categories` con `order_details`: no tienen ninguna columna en común. Hay que pasar por `products`.',
        'Poner los dos `ON` juntos al final: cada `ON` va justo después de su `JOIN`.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Esta consulta tendría que sacar los pedidos con **retraso** con el número y el nombre del empleado (`order_id`, `employee_id` y `first_name`), pero da error. Tiene **dos** errores relacionados con los alias: ejecútala, lee el mensaje y corrige uno cada vez.',
      codigoConError: 'SELECT order_id, employee_id, E.first_name\nFROM orders O\nJOIN employees E\n  ON orders.employee_id = E.employee_id\nWHERE O.shipped_date > O.required_date',
      solucion: 'SELECT O.order_id, O.employee_id, E.first_name\nFROM orders O\nJOIN employees E\n  ON O.employee_id = E.employee_id\nWHERE O.shipped_date > O.required_date',
      tambienValen: [
        'SELECT order_id, E.employee_id, E.first_name FROM orders O JOIN employees E ON O.employee_id = E.employee_id WHERE O.shipped_date > O.required_date',
      ],
      pistas: [
        'El primer error está en el `ON`: a `orders` le has puesto un alias en el `FROM`. ¿Cómo se llama ahora?',
        'El segundo: `employee_id` está en las dos tablas. En el `SELECT`, dile de cuál: `O.employee_id`.',
      ],
      explicacion: [
        ['SELECT O.order_id, O.employee_id, E.first_name', '`employee_id` está en `orders` y en `employees`: hay que decir de cuál (las dos valen, porque el `ON` las iguala). `order_id` solo está en `orders`, pero con el alias queda más claro.'],
        ['FROM orders O', 'Desde aquí, `orders` se llama `O`.'],
        ['JOIN employees E', 'Y `employees` se llama `E`.'],
        ['  ON O.employee_id = E.employee_id', 'Antes ponía `orders.employee_id`: con alias, hay que usar el alias.'],
        ['WHERE O.shipped_date > O.required_date', 'Los 37 pedidos con retraso.'],
      ],
      errores: [
        'Quitar los alias del `FROM` para que funcione `orders.employee_id`: también vale, pero entonces todas las columnas se escriben con el nombre largo de la tabla.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Marketing quiere los **clientes que no han hecho ningún pedido** (`company_name`), para mandarles una oferta. Esta consulta no da error, pero **no devuelve ninguna fila**. Corrígela.',
      codigoConError: 'SELECT C.company_name\nFROM customers C\nJOIN orders O\n  ON C.customer_id = O.customer_id\nWHERE O.order_id IS NULL',
      solucion: 'SELECT C.company_name\nFROM customers C\nLEFT JOIN orders O\n  ON C.customer_id = O.customer_id\nWHERE O.order_id IS NULL',
      pistas: [
        'Con `JOIN` (que es `INNER JOIN`), ¿salen los clientes que no tienen pareja en `orders`?',
        'Para quedarte con los que **no** tienen pareja, primero tienen que estar: cambia el tipo de `JOIN`.',
      ],
      explicacion: [
        ['SELECT C.company_name', 'El nombre del cliente.'],
        ['FROM customers C', 'Todos los clientes.'],
        ['LEFT JOIN orders O', 'Con `LEFT JOIN` salen todos, también los que no tienen pedidos (con las columnas de `orders` vacías).'],
        ['  ON C.customer_id = O.customer_id', 'Cada cliente con sus pedidos.'],
        ['WHERE O.order_id IS NULL', 'Se queda con los que no tienen pareja: 2 clientes (Paris spécialités y FISSA).'],
      ],
      errores: [
        'Escribir `WHERE O.order_id = NULL`: con `NULL` siempre es `IS NULL` (tema 4).',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Si en un país hay proveedores **y** clientes, el producto puede ir directo de unos a otros, sin pasar por el almacén. Logística quiere saber, en **cada país donde hay proveedores**, cuántos proveedores y cuántos clientes hay. Los países sin proveedores no interesan, pero uno con proveedores y sin clientes sí tiene que salir (con 0).',
      enunciado: 'Une `suppliers` y `customers` por el país (`country`) y obtén `country`, `proveedores` y `clientes`.',
      columnas: ['country', 'proveedores', 'clientes'],
      solucion: 'SELECT S.country,\n  COUNT(DISTINCT S.supplier_id) AS proveedores,\n  COUNT(DISTINCT C.customer_id) AS clientes\nFROM suppliers S\nLEFT JOIN customers C\n  ON S.country = C.country\nGROUP BY S.country',
      pistas: [
        'La tabla que quieres entera es la de proveedores: va en el `FROM`, con un `LEFT JOIN` a clientes. Después, `GROUP BY S.country`.',
        'Cuidado al contar: en Francia hay 3 proveedores y 11 clientes, y el JOIN crea 3 × 11 = 33 filas. Cuenta cada uno una sola vez con `COUNT(DISTINCT S.supplier_id)` y `COUNT(DISTINCT C.customer_id)`.',
      ],
      explicacion: [
        ['SELECT S.country,', 'El país (de la tabla de proveedores).'],
        ['  COUNT(DISTINCT S.supplier_id) AS proveedores,', 'Cuántos proveedores **distintos**: el JOIN repite cada uno una vez por cliente de su país.'],
        ['  COUNT(DISTINCT C.customer_id) AS clientes', 'Cuántos clientes distintos. `COUNT` no cuenta los `NULL`, así que los países sin clientes dan 0.'],
        ['FROM suppliers S', 'Todos los países con proveedores.'],
        ['LEFT JOIN customers C', '`LEFT` para no perder los países sin clientes.'],
        ['  ON S.country = C.country', 'La "clave" aquí es el país: no es un id, pero sirve para emparejar.'],
        ['GROUP BY S.country', 'Una fila por país: 16. Los mejores para probar son Estados Unidos (4 y 13), Francia y Alemania (3 y 11 cada uno).'],
      ],
      errores: [
        'Usar `COUNT(*)`: en Francia saldrían 33 en las dos columnas, porque cuenta las filas del JOIN, no las empresas.',
        'Usar `JOIN` en vez de `LEFT JOIN`: desaparecen Australia, Japón, Países Bajos y Singapur, que no tienen clientes.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Logística va a renegociar los contratos con los distribuidores y quiere ver **cuántos pedidos ha llevado cada uno**. En la tabla `shippers` hay 6 distribuidores, y algunos no han llevado ninguno: también tienen que salir, con **0**.',
      enunciado: 'Obtén `company_name` y `pedidos` para los 6 distribuidores, ordenados de **más a menos pedidos** y, si empatan, por nombre (A → Z).',
      datos: ['SELECT * FROM shippers'],
      columnas: ['company_name', 'pedidos'],
      ordenImporta: true,
      solucion: 'SELECT S.company_name, COUNT(O.order_id) AS pedidos\nFROM shippers S\nLEFT JOIN orders O\n  ON S.shipper_id = O.ship_via\nGROUP BY S.company_name\nORDER BY pedidos DESC, S.company_name',
      pistas: [
        'Todos los distribuidores, con o sin pedidos: `shippers` en el `FROM` y un `LEFT JOIN` a `orders`. Después, agrupa y ordena.',
        'Para que los que no tienen pedidos den 0, cuenta una columna de `orders`: `COUNT(O.order_id)`. `COUNT(*)` contaría la fila con `NULL` y daría 1.',
      ],
      explicacion: [
        ['SELECT S.company_name, COUNT(O.order_id) AS pedidos', '`COUNT(columna)` no cuenta los `NULL`: un distribuidor sin pedidos da 0.'],
        ['FROM shippers S', 'Los 6 distribuidores.'],
        ['LEFT JOIN orders O', '`LEFT` para que no se pierdan los que no tienen pedidos.'],
        ['  ON S.shipper_id = O.ship_via', 'La clave de cada tabla.'],
        ['GROUP BY S.company_name', 'Un grupo por distribuidor.'],
        ['ORDER BY pedidos DESC, S.company_name', 'De más a menos: United Package (326), Federal Shipping (255), Speedy Express (249) y los tres sin pedidos, por nombre.'],
      ],
      errores: [
        '`COUNT(*)`: Alliance Shippers, DHL y UPS salen con 1 en vez de 0.',
        '`JOIN` en vez de `LEFT JOIN`: solo salen 3 distribuidores.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`FROM A JOIN B ON A.clave = B.clave`: junta cada fila de A con las de B que tienen la misma clave.',
      'Alias: `FROM orders O` → `O.order_id`. Con alias, la tabla ya no se nombra por su nombre.',
      'Columna en las dos tablas (ambigua): pon el alias delante, `O.employee_id`.',
      '`INNER JOIN` (= `JOIN`): solo las filas con pareja. `LEFT JOIN`: todas las de la izquierda (sin pareja, `NULL`).',
      '`RIGHT JOIN`: todas las de la derecha. `FULL OUTER JOIN`: todas las de las dos. `CROSS JOIN`: todas las combinaciones.',
      'Anti-join: `LEFT JOIN … WHERE B.clave IS NULL` → las de A sin pareja.',
      'Varios JOIN seguidos, cada uno con su `ON`. Al contar tras un LEFT JOIN: `COUNT(B.columna)` (los `NULL` no cuentan).',
    ],
    codigo: 'SELECT S.company_name, COUNT(O.order_id) AS pedidos\nFROM shippers S\nLEFT JOIN orders O\n  ON S.shipper_id = O.ship_via\nGROUP BY S.company_name',
  },

  test: [
    {
      pregunta: '¿Qué filas devuelve un `INNER JOIN`?',
      opciones: [
        'Solo las que tienen pareja en las dos tablas',
        'Todas las de la tabla de la izquierda',
        'Todas las de las dos tablas',
        'Todas las combinaciones posibles',
      ],
      correcta: 0,
      explicacion: 'Solo las filas cuya clave aparece en las dos tablas. Todas las de la izquierda es el `LEFT JOIN`; todas las de las dos, el `FULL OUTER JOIN`; y todas las combinaciones, el `CROSS JOIN`.',
    },
    {
      pregunta: 'En un `LEFT JOIN`, ¿qué pasa con una fila de la tabla de la izquierda que no tiene pareja?',
      opciones: [
        'Sale, con las columnas de la otra tabla vacías (NULL)',
        'No sale',
        'Sale repetida una vez por cada fila de la otra tabla',
        'Da un error',
      ],
      correcta: 0,
      explicacion: 'El `LEFT JOIN` conserva todas las filas de la izquierda. Si no encuentran pareja, lo que viene de la otra tabla sale como `NULL`. Por eso sirve para el anti-join (`WHERE B.clave IS NULL`).',
    },
    {
      pregunta: 'Mira las tablas. ¿Qué devuelve esta consulta?',
      base: 'peliculas',
      datos: ['SELECT pk_id_pelicula, titulo FROM peliculas', 'SELECT pk_fk_id_actor, pk_fk_id_pelicula, rol FROM reparto'],
      codigoPregunta: 'SELECT P.titulo\nFROM peliculas P\nLEFT JOIN reparto R\n  ON P.pk_id_pelicula = R.pk_fk_id_pelicula\nWHERE R.pk_fk_id_pelicula IS NULL',
      opciones: ['La trinchera blanca', 'Ninguna fila', 'Las 8 películas', 'Cartas a Lisboa'],
      correcta: 0,
      explicacion: 'Es un anti-join: la única película sin nadie en el reparto es La trinchera blanca (id 16), así que es la única que queda con las columnas de `reparto` vacías.',
    },
    {
      pregunta: 'Con `FROM orders O JOIN employees E ON …`, ¿por qué `SELECT employee_id` da error?',
      opciones: [
        'Porque employee_id está en las dos tablas y no se sabe de cuál es',
        'Porque employee_id no existe en ninguna de las dos tablas',
        'Porque en un JOIN no se pueden elegir columnas, solo *',
        'Porque hay que escribirla entre comillas',
      ],
      correcta: 0,
      explicacion: 'Es una columna **ambigua**: está en `orders` y en `employees`. Se arregla diciendo de qué tabla la quieres: `O.employee_id` o `E.employee_id`.',
    },
    {
      pregunta: 'La tabla A tiene los ID 1 y 2, y la tabla B, los ID 2 y 3. ¿Cuántas filas da `A FULL OUTER JOIN B ON A.ID = B.ID`?',
      opciones: ['3', '1', '2', '4'],
      correcta: 0,
      explicacion: 'Salen todas las de las dos tablas: 1 (sin pareja en B), 2 (con pareja) y 3 (sin pareja en A). El 2 sale una sola vez porque se emparejan.',
    },
  ],
};
