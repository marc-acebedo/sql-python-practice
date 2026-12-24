// Tema SQL-11 · Subconsultas: un SELECT dentro de otro
// Orden del tema: un valor en el WHERE → una lista con IN → una tabla en el FROM → un grupo en el HAVING.
// Totales de Northwind que salen en los textos: 77 productos (precio medio 28.83) y 830 pedidos.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: '"¿Qué productos cuestan **más que la media**?" Para responder necesitas dos pasos: calcular la media y después comparar. Con una subconsulta haces los dos **en una sola consulta**, y si mañana cambian los precios, el resultado se actualiza solo. La usarás para encontrar envíos demasiado caros, clientes por encima de lo normal o medias de totales.',

  explicacion: {
    bullets: [
      'Una **subconsulta** es un `SELECT` **entre paréntesis** dentro de otro `SELECT`.',
      '**Primero se calcula la de dentro.** Su resultado ocupa el sitio del paréntesis y después se ejecuta la de fuera.',
      'Escríbela en dos pasos: haz la de dentro, **ejecútala sola** y mira qué devuelve. Luego ponle los paréntesis.',
      '**Devuelve un valor** (una media, un máximo): se compara con `=`, `>` o `<`. `WHERE unit_price > (SELECT AVG(unit_price) FROM products)`.',
      '**Devuelve una lista** (una columna con varias filas): se usa `IN`, o `NOT IN` para los que no están.',
      '**Devuelve una tabla**: va en el `FROM` (o en un `JOIN`), con un alias. Fuera solo existen las columnas del `SELECT` de dentro.',
      'En el `HAVING` sirve para comparar cada **grupo** con un valor general.',
      'La de dentro es una consulta completa: lleva **su propio** `WHERE`. El filtro de fuera no le afecta.',
    ],
    sintaxis: [
      { codigo: 'SELECT product_name, unit_price', nota: 'Consulta de fuera: lo que quieres ver.' },
      { codigo: 'FROM products', nota: 'Su tabla.' },
      { codigo: 'WHERE unit_price > (', nota: 'Se compara con lo que salga del paréntesis.' },
      { codigo: '  SELECT AVG(unit_price)', nota: 'Consulta de dentro: se calcula primero y da un solo valor, 28.83.' },
      { codigo: '  FROM products', nota: 'Puede usar la misma tabla que la de fuera, u otra.' },
      { codigo: ')', nota: 'Se cierra. Es como haber escrito WHERE unit_price > 28.83.' },
    ],
    operadoresTitulo: '¿Qué devuelve la de dentro? Según eso, va en un sitio o en otro',
    operadoresColumnas: ['La de dentro devuelve', 'Dónde se pone'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'un valor', significa: 'WHERE o HAVING, con = > <', ejemplo: 'WHERE Edad > (SELECT AVG(Edad) …)' },
      { op: 'una lista', significa: 'WHERE, con IN o NOT IN', ejemplo: 'WHERE customer_id IN (SELECT customer_id …)' },
      { op: 'una tabla', significa: 'FROM o JOIN, con alias', ejemplo: 'FROM (SELECT … GROUP BY …) AS resumen' },
    ],
    ejemplos: [
      {
        titulo: 'Un valor en el WHERE: empleados mayores que todos los de Almacén',
        base: 'empleados',
        sql: "SELECT Nombre, Edad\nFROM Empleados\nWHERE Edad > (\n  SELECT MAX(Edad)\n  FROM Empleados\n  WHERE Posición = 'Almacén'\n)",
        comentarios: [
          '**Paso 1, la de dentro:** la edad más alta de Almacén. Da un solo valor: 54 (Rosa).',
          '**Paso 2, la de fuera:** queda como `WHERE Edad > 54`.',
          'Salen Esteban (64) y Pilar (58).',
        ],
        minireto: {
          pregunta: 'Cambia `MAX` por `MIN`. Antes de ejecutar: el más joven de Almacén tiene 37 años. ¿Quiénes saldrán?',
          respuesta: '**5 personas**, las que tienen más de 37 años: Sonia, Rosa, Esteban, Nuria y Pilar. Ahora basta con ser mayor que **alguien** de Almacén.',
        },
      },
      {
        titulo: 'Una tabla en el FROM: diferencia entre el puesto con más gente y el que menos',
        base: 'empleados',
        sql: 'SELECT MAX(NumEmpleado) - MIN(NumEmpleado) AS Diferencia\nFROM (\n  SELECT Posición, COUNT(1) AS NumEmpleado\n  FROM Empleados\n  GROUP BY Posición\n) AS por_puesto',
        comentarios: [
          '**Paso 1, la de dentro:** cuántos empleados hay en cada puesto. Es una tabla pequeña, con una fila por puesto.',
          '**Paso 2, la de fuera:** trata esa tabla como si existiera y resume `NumEmpleado`: 3 − 1 = **2**.',
          'Hacen falta dos pasos porque no se puede escribir `MAX(COUNT(1))`: un agregado no puede ir dentro de otro.',
          '`AS por_puesto` es el alias. En la versión de PostgreSQL de la app es opcional; en versiones anteriores a la 16, obligatorio.',
        ],
        minireto: {
          pregunta: 'Borra la primera línea, el `FROM (` y el paréntesis final, y ejecuta solo la consulta de dentro. ¿Qué ves?',
          respuesta: 'La tabla intermedia: **5 puestos**. Ventas tiene 3 empleados, Almacén 2 y los otros tres, 1. Es la mejor forma de entender (y de arreglar) una subconsulta.',
        },
      },
      {
        titulo: 'Una lista con IN: ¿qué categorías tienen algo agotado?',
        sql: "SELECT category_name,\n  CASE WHEN category_id IN (\n    SELECT category_id\n    FROM products\n    WHERE units_in_stock = 0\n  ) THEN 'Sí' ELSE 'No' END AS con_agotados\nFROM categories",
        comentarios: [
          '**Paso 1:** la lista de categorías (`category_id`) con algún producto a 0. Tiene números repetidos, pero a `IN` le da igual.',
          '**Paso 2:** para cada categoría se mira si su id **está en esa lista**.',
          'Condiments, Dairy Products y Meat/Poultry salen con "Sí"; las otras cinco, con "No".',
        ],
        minireto: {
          pregunta: 'Cambia `IN` por `NOT IN`. ¿Qué pasa con la columna `con_agotados`?',
          respuesta: 'Se dan la vuelta: donde ponía "Sí" ahora pone "No", y al revés. `NOT IN` pregunta si **no** está en la lista.',
        },
      },
      {
        titulo: 'Cantidades raras para ese producto',
        sql: 'SELECT D.order_id, D.product_id, D.quantity, ROUND(M.media, 2) AS media\nFROM order_details D\nJOIN (\n  SELECT product_id, AVG(quantity) AS media\n  FROM order_details\n  GROUP BY product_id\n) AS M\n  ON D.product_id = M.product_id\nWHERE D.quantity > M.media * 3',
        comentarios: [
          '**Paso 1:** las unidades que se piden de media **de cada producto**. Es una tabla con dos columnas: `product_id` y `media`.',
          '**Paso 2:** el `JOIN` pone esa media al lado de cada línea de pedido.',
          '**Paso 3:** el `WHERE` deja las líneas con más del triple de lo normal en ese producto: **55**. Pueden ser grandes ventas o un cero de más al teclear.',
        ],
        minireto: {
          pregunta: 'En el `SELECT` de dentro, borra `product_id,` y ejecuta. ¿Qué dice la app?',
          respuesta: 'Que `product_id` no sale de la subconsulta. El `ON` la necesita, y fuera solo existen las columnas del `SELECT` de dentro.',
        },
      },
    ],
    erroresTipicos: [
      'Olvidar los paréntesis: `WHERE precio > SELECT AVG…` da error de sintaxis.',
      'Usar `=` cuando la de dentro devuelve varias filas: con una lista va `IN`.',
      'Escribir `WHERE precio > AVG(precio)`: un agregado no puede ir suelto en el `WHERE`; tiene que calcularlo una subconsulta.',
      '`NOT IN` con un `NULL` en la lista **no devuelve ninguna fila** y no avisa. Quítalos dentro con `WHERE columna IS NOT NULL`.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Subqueries")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=5716s',
      duracion: 'capítulo de 11 min (empieza en el 1:35:16)',
      idioma: 'Inglés',
      nota: 'Usa MySQL; las subconsultas se escriben igual en PostgreSQL.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'RRHH prepara un plan de relevo y quiere a los empleados que superan la edad media de la plantilla. Mira la tabla: las edades suman 360 y son 8 personas. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT Nombre, Edad FROM Empleados'],
      codigo: 'SELECT Nombre\nFROM Empleados\nWHERE Edad > (\n  SELECT AVG(Edad)\n  FROM Empleados\n)',
      opciones: [
        { texto: '4', porque: 'Primero la de dentro: 360 / 8 = 45. Después, `WHERE Edad > 45`: Rosa (54), Esteban (64), Nuria (47) y Pilar (58).' },
        { texto: '5', porque: 'Estás contando también a Sonia, que tiene 40 y no llega a la media de 45.' },
        { texto: '1', porque: 'Una fila es lo que devuelve la de **dentro** (la media). La de fuera devuelve a todos los que la superan.' },
        { texto: '8', porque: 'Saldrían los 8 sin el `WHERE`. Aquí se filtra por la media.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'El equipo de precios quiere los productos que cuestan **más que la media** del catálogo. Aquí tienes unas filas de la tabla. ¿Qué consulta funciona?',
      datos: ['SELECT product_name, unit_price FROM products LIMIT 5'],
      opciones: [
        { texto: '`SELECT product_name FROM products WHERE unit_price > (SELECT AVG(unit_price) FROM products)`', porque: 'La de dentro da un solo valor, la media, y la de fuera compara cada precio con él.' },
        { texto: '`SELECT product_name FROM products WHERE unit_price > AVG(unit_price)`', porque: 'El `WHERE` mira las filas de una en una: ahí todavía no hay ninguna media. Tiene que calcularla una subconsulta.' },
        { texto: '`SELECT product_name FROM products WHERE unit_price > (SELECT unit_price FROM products)`', porque: 'La de dentro devuelve 77 precios, y con `>` solo se puede comparar con uno. Falta el `AVG`.' },
        { texto: '`SELECT product_name FROM products WHERE unit_price > SELECT AVG(unit_price) FROM products`', porque: 'La idea es buena, pero la subconsulta va siempre **entre paréntesis**.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Cada país tiene sus aduanas y sus papeles, y dirección quiere saber si los empleados se dispersan demasiado. **¿Con cuántos países distintos trata de media cada empleado?** La consulta de dentro cuenta los países de cada uno; la de fuera hace la media. Complétala.',
      plantilla: 'SELECT ROUND([[AVG]](paises), 2) AS media_paises\nFROM (\n  SELECT employee_id, COUNT(DISTINCT ship_country) AS [[paises]]\n  FROM orders\n  [[GROUP BY]] employee_id\n) AS por_empleado',
      solucion: 'SELECT ROUND(AVG(paises), 2) AS media_paises\nFROM (\n  SELECT employee_id, COUNT(DISTINCT ship_country) AS paises\n  FROM orders\n  GROUP BY employee_id\n) AS por_empleado',
      pistas: [
        'Falta la función de la media, el nombre de la columna que usa la consulta de fuera y lo que crea una fila por empleado.',
        '`AVG` · `paises` (el mismo nombre que aparece en la primera línea) · `GROUP BY`.',
      ],
      explicacion: [
        ['SELECT ROUND(AVG(paises), 2) AS media_paises', 'Paso 2: la media de la columna `paises`, que viene de la tabla de dentro. Da 18.56, y solo se envía a 21 países: casi todos tratan con casi todos.'],
        ['FROM (', 'En lugar de una tabla, una subconsulta.'],
        ['  SELECT employee_id, COUNT(DISTINCT ship_country) AS paises', 'Paso 1: los países **distintos** de cada empleado. El alias es el nombre que se usa fuera.'],
        ['  FROM orders', 'Cada pedido dice qué empleado lo llevó y a qué país va.'],
        ['  GROUP BY employee_id', 'Una fila por empleado: 9.'],
        [') AS por_empleado', 'Se cierra la subconsulta y se le pone un alias.'],
      ],
      errores: [
        'Intentarlo en un solo paso con `AVG(COUNT(…))`: PostgreSQL no deja meter un agregado dentro de otro.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'El equipo de precios revisa la **gama alta** del catálogo: los productos de `products` que cuestan **más que el precio medio** de todos los productos. Obtén `product_name` y `unit_price`. La media tiene que calcularla la consulta, no la escribas a mano.',
      solucion: 'SELECT product_name, unit_price\nFROM products\nWHERE unit_price > (\n  SELECT AVG(unit_price)\n  FROM products\n)',
      tambienValen: [
        'SELECT P.product_name, P.unit_price FROM products P JOIN (SELECT AVG(unit_price) AS media FROM products) M ON P.unit_price > M.media ORDER BY P.unit_price DESC',
      ],
      pistas: [
        'Empieza por la de dentro: ¿qué consulta da el precio medio de `products`? Ejecútala sola.',
        'La de fuera es `SELECT product_name, unit_price FROM products WHERE unit_price > ( … )`. En el paréntesis va la consulta de la media.',
      ],
      explicacion: [
        ['SELECT product_name, unit_price', 'Lo que quieres ver de cada producto.'],
        ['FROM products', 'La tabla de productos.'],
        ['WHERE unit_price > (', 'Cada precio se compara con lo que salga del paréntesis.'],
        ['  SELECT AVG(unit_price)', 'Se calcula primero: 28.83.'],
        ['  FROM products', 'La media de los 77 productos.'],
        [')', 'Quedan **25 productos**. Son un tercio, no la mitad: unos pocos muy caros (Côte de Blaye, 263.5) suben la media.'],
      ],
      errores: [
        'Escribir `WHERE unit_price > 28.83`: hoy sale lo mismo, pero en cuanto cambie un precio la consulta estará mal.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Cada mañana, operaciones revisa los pedidos del **último día con ventas**, que no siempre es ayer (hay fines de semana y festivos). Obtén `order_id`, `customer_id` y `order_date` de los pedidos de `orders` hechos en la **fecha más reciente** que haya en la tabla.',
      solucion: 'SELECT order_id, customer_id, order_date\nFROM orders\nWHERE order_date = (\n  SELECT MAX(order_date)\n  FROM orders\n)',
      tambienValen: [
        'SELECT order_id, customer_id, order_date FROM orders WHERE order_date IN (SELECT order_date FROM orders ORDER BY order_date DESC LIMIT 1)',
      ],
      pistas: [
        '¿Qué función da la fecha más reciente de una columna? Esa es la consulta de dentro.',
        'Dentro: `SELECT MAX(order_date) FROM orders`. Fuera, los pedidos cuya `order_date` es **igual** (`=`) a ese valor.',
      ],
      explicacion: [
        ['SELECT order_id, customer_id, order_date', 'Los datos del pedido.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE order_date = (', 'Solo los de una fecha: la que salga del paréntesis.'],
        ['  SELECT MAX(order_date)', 'La fecha más reciente: 1998-05-06. Con fechas, el máximo es la última.'],
        ['  FROM orders', 'La misma tabla.'],
        [')', 'Salen **4 pedidos**. La consulta vale para cualquier día sin tocar nada.'],
      ],
      errores: [
        'Usar `ORDER BY order_date DESC LIMIT 1`: da un solo pedido, y ese día hubo 4.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Atención al cliente va a llamar para pedir disculpas a los clientes que han recibido **algún pedido con retraso** (`shipped_date > required_date`, en `orders`). Obtén `company_name` y `phone` de esos clientes (`customers`), **cada uno una sola vez**, aunque haya tenido varios retrasos.',
      solucion: 'SELECT company_name, phone\nFROM customers\nWHERE customer_id IN (\n  SELECT customer_id\n  FROM orders\n  WHERE shipped_date > required_date\n)',
      tambienValen: [
        'SELECT DISTINCT C.company_name, C.phone FROM customers C JOIN orders O ON C.customer_id = O.customer_id WHERE O.shipped_date > O.required_date',
        'SELECT company_name, phone FROM customers C WHERE EXISTS (SELECT 1 FROM orders O WHERE O.customer_id = C.customer_id AND O.shipped_date > O.required_date)',
      ],
      pistas: [
        'La de dentro da la **lista** de clientes con retrasos, desde `orders`. Como son varios, ¿qué operador usas en vez de `=`?',
        'Fuera: `SELECT company_name, phone FROM customers WHERE customer_id IN ( … )`. Dentro, solo la columna `customer_id` y el filtro de los retrasos.',
      ],
      explicacion: [
        ['SELECT company_name, phone', 'A quién llamar y dónde.'],
        ['FROM customers', 'Una fila por cliente: por eso no se repite nadie.'],
        ['WHERE customer_id IN (', 'Los clientes cuyo id está en la lista.'],
        ['  SELECT customer_id', 'Una sola columna: la que se compara.'],
        ['  FROM orders', 'Los pedidos.'],
        ['  WHERE shipped_date > required_date', 'Solo los 37 que llegaron tarde.'],
        [')', 'Salen **28 clientes**: algunos tuvieron más de un retraso. Con un `JOIN` también se puede, pero hace falta `DISTINCT` para no llamar dos veces.'],
      ],
      errores: [
        'Usar `=` en vez de `IN`: la de dentro devuelve 37 filas y da error.',
        'Poner `SELECT *` dentro: `IN` compara con una sola columna.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'La web solo enseña filtros en las categorías con **más de 10 productos**. En la consulta **de dentro**, une `products` y `categories` y cuenta los productos de cada categoría; en la **de fuera**, filtra. Obtén `categoria` (`category_name`) y `productos`, de más a menos y, si empatan, por nombre (A → Z).',
      columnas: ['categoria', 'productos'],
      ordenImporta: true,
      solucion: 'SELECT categoria, productos\nFROM (\n  SELECT C.category_name AS categoria, COUNT(*) AS productos\n  FROM products P\n  JOIN categories C\n    ON P.category_id = C.category_id\n  GROUP BY C.category_name\n) AS resumen\nWHERE productos > 10\nORDER BY productos DESC, categoria',
      tambienValen: [
        'SELECT C.category_name AS categoria, COUNT(P.product_id) AS productos FROM products P LEFT JOIN categories C ON P.category_id = C.category_id GROUP BY C.category_name HAVING COUNT(P.product_id) > 10 ORDER BY productos DESC, categoria',
        'SELECT C.category_name AS categoria, R.productos FROM categories C JOIN (SELECT category_id, COUNT(*) AS productos FROM products GROUP BY category_id) R ON C.category_id = R.category_id WHERE R.productos > 10 ORDER BY R.productos DESC, C.category_name',
      ],
      pistas: [
        'Escribe y ejecuta primero la de dentro: `JOIN`, `GROUP BY` y `COUNT(*)`, con un alias en cada columna. Salen 8 categorías.',
        'Rodéala con `SELECT categoria, productos FROM ( … ) AS resumen` y detrás pon `WHERE productos > 10` y el `ORDER BY`.',
      ],
      explicacion: [
        ['SELECT categoria, productos', 'Las dos columnas de la tabla de dentro, por su alias.'],
        ['FROM (', 'La tabla es una subconsulta.'],
        ['  SELECT C.category_name AS categoria, COUNT(*) AS productos', 'El nombre y cuántos productos tiene.'],
        ['  FROM products P', 'El catálogo.'],
        ['  JOIN categories C', 'Las categorías, para tener el nombre.'],
        ['    ON P.category_id = C.category_id', 'La clave común.'],
        ['  GROUP BY C.category_name', 'Una fila por categoría.'],
        [') AS resumen', 'Hasta aquí, la tabla intermedia: 8 filas.'],
        ['WHERE productos > 10', 'Aquí `productos` ya es una columna normal, así que se filtra con `WHERE`. En una sola consulta sería `HAVING COUNT(*) > 10`, y también vale.'],
        ['ORDER BY productos DESC, categoria', 'Confections (13) y, con 12, Beverages, Condiments y Seafood. Dairy Products tiene 10 justos y no entra.'],
      ],
      errores: [
        'Poner el `WHERE productos > 10` dentro: ahí el alias todavía no existe. Va fuera del paréntesis.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Dirección quiere saber qué **categorías** son "caras": aquellas cuyo precio medio **supera el precio medio de todo el catálogo**. Obtén `category_name` (en `categories`) y `precio_medio`, el precio medio de la categoría redondeado a 2 decimales.',
      columnas: ['category_name', 'precio_medio'],
      solucion: 'SELECT C.category_name, ROUND(AVG(P.unit_price)::numeric, 2) AS precio_medio\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id\nGROUP BY C.category_name\nHAVING AVG(P.unit_price) > (\n  SELECT AVG(unit_price)\n  FROM products\n)',
      tambienValen: [
        'SELECT category_name, precio_medio FROM (SELECT C.category_name, ROUND(CAST(AVG(P.unit_price) AS NUMERIC), 2) AS precio_medio FROM products P JOIN categories C ON P.category_id = C.category_id GROUP BY C.category_name) T WHERE precio_medio > (SELECT AVG(unit_price) FROM products) ORDER BY precio_medio DESC',
      ],
      pistas: [
        'Primero, el precio medio de cada categoría (`JOIN` + `GROUP BY`). Se filtran **grupos**: ¿`WHERE` o `HAVING`?',
        '`HAVING AVG(P.unit_price) > ( … )`, y en el paréntesis, la media general de `products`. Para redondear: `ROUND(AVG(P.unit_price)::numeric, 2)`.',
      ],
      explicacion: [
        ['SELECT C.category_name, ROUND(AVG(P.unit_price)::numeric, 2) AS precio_medio', 'La categoría y su precio medio, redondeado.'],
        ['FROM products P', 'Los productos.'],
        ['JOIN categories C', 'Las categorías, para tener el nombre.'],
        ['  ON P.category_id = C.category_id', 'La clave común.'],
        ['GROUP BY C.category_name', 'Una fila por categoría: 8.'],
        ['HAVING AVG(P.unit_price) > (', 'Se compara la media **del grupo**…'],
        ['  SELECT AVG(unit_price)', '…con la media **general**: 28.83.'],
        ['  FROM products', 'Todo el catálogo, sin `GROUP BY`: un solo valor.'],
        [')', 'Quedan **3**: Meat/Poultry (54.01), Beverages (37.98) y Produce (32.37). Dairy Products se queda fuera por muy poco, con 28.73.'],
      ],
      errores: [
        'Poner también `GROUP BY` en la de dentro: devuelve 8 medias en vez de una y da error.',
        'Filtrar con `WHERE unit_price > (…)`: eso quita **productos** baratos antes de agrupar y cambia las medias de todas las categorías.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: "Hay huelga de transporte en **Alemania** y compras necesita saber qué productos vienen de proveedores alemanes. La consulta da error: ejecútala, lee el mensaje y corrígela. Pista de datos: esto es lo que devuelve la consulta de dentro.",
      datos: ["SELECT supplier_id, company_name, country FROM suppliers WHERE country = 'Germany'"],
      codigoConError: "SELECT product_name, units_in_stock\nFROM products\nWHERE supplier_id = (\n  SELECT supplier_id\n  FROM suppliers\n  WHERE country = 'Germany'\n)",
      solucion: "SELECT product_name, units_in_stock\nFROM products\nWHERE supplier_id IN (\n  SELECT supplier_id\n  FROM suppliers\n  WHERE country = 'Germany'\n)",
      tambienValen: [
        "SELECT P.product_name, P.units_in_stock FROM products P JOIN suppliers S ON P.supplier_id = S.supplier_id WHERE S.country = 'Germany'",
      ],
      pistas: [
        '¿Cuántos proveedores alemanes hay? ¿Con cuántos valores se puede comparar usando `=`?',
        'Con una lista de valores no se usa `=`: ¿qué operador pregunta si un valor **está en** una lista?',
      ],
      explicacion: [
        ['SELECT product_name, units_in_stock', 'El producto y cuántas unidades quedan.'],
        ['FROM products', 'La tabla de productos.'],
        ['WHERE supplier_id IN (', 'Antes ponía `=`. `IN` acepta una lista de cualquier tamaño.'],
        ['  SELECT supplier_id', 'Los ids de los proveedores…'],
        ['  FROM suppliers', '…de la tabla de proveedores…'],
        ["  WHERE country = 'Germany'", '…que son alemanes: 3.'],
        [')', 'Salen **9 productos**. Los que tengan pocas unidades son los primeros que hay que mirar.'],
      ],
      errores: [
        'Añadir `LIMIT 1` a la de dentro: el error desaparece, pero solo miras un proveedor y faltan los productos de los otros dos.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'El responsable de **Francia** quiere revisar sus envíos caros: los pedidos franceses con un flete (`freight`) mayor que la **media de los pedidos franceses**. La consulta no da error y devuelve 17 pedidos, pero él ha contado **25** en su hoja de cálculo, y tiene razón. ¿Con qué media está comparando la consulta? Corrígela.',
      datos: ["SELECT 'Todos los países' AS pedidos, ROUND(AVG(freight)::numeric, 2) AS flete_medio FROM orders UNION ALL SELECT 'Solo Francia', ROUND(AVG(freight)::numeric, 2) FROM orders WHERE ship_country = 'France'"],
      codigoConError: "SELECT order_id, ship_city, freight\nFROM orders\nWHERE ship_country = 'France'\n  AND freight > (\n    SELECT AVG(freight)\n    FROM orders\n  )",
      solucion: "SELECT order_id, ship_city, freight\nFROM orders\nWHERE ship_country = 'France'\n  AND freight > (\n    SELECT AVG(freight)\n    FROM orders\n    WHERE ship_country = 'France'\n  )",
      pistas: [
        'Ejecuta solo lo que hay dentro del paréntesis y busca ese número en la tabla de arriba.',
        'El `WHERE` de fuera no afecta a la de dentro. ¿Qué le falta a la subconsulta para usar solo los pedidos de Francia?',
      ],
      explicacion: [
        ['SELECT order_id, ship_city, freight', 'El pedido, la ciudad y lo que costó el envío.'],
        ['FROM orders', 'Los pedidos.'],
        ["WHERE ship_country = 'France'", 'Este filtro solo vale para la consulta de fuera.'],
        ['  AND freight > (', 'Y además, un flete mayor que…'],
        ['    SELECT AVG(freight)', '…la media…'],
        ['    FROM orders', '…de los pedidos…'],
        ["    WHERE ship_country = 'France'", '…**de Francia**. Era lo que faltaba: la media baja de 78.24 a 55.04.'],
        ['  )', 'Ahora salen **25 pedidos**. Los errores que no avisan son los peligrosos: comprueba siempre qué devuelve la de dentro.'],
      ],
      errores: [
        'Quitar el filtro de fuera y dejarlo solo dentro: salen pedidos de todos los países comparados con la media francesa.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un pedido que tarda 15 días en salir puede ser normal en un país con mucho papeleo y rarísimo en otro. Comparar con la media general sería injusto: hay que comparar **cada pedido con lo habitual en su país**. Logística quiere una lista corta de países que investigar.',
      enunciado: 'Un pedido es "raro" si los días que tardó en salir (`shipped_date - order_date`) son **más del doble** de la media **de su `ship_country`**. Obtén `ship_country` y `pedidos_raros` (cuántos tiene) de los países con **más de 5**, de más a menos y, si empatan, por nombre (A → Z).',
      columnas: ['ship_country', 'pedidos_raros'],
      ordenImporta: true,
      solucion: 'SELECT O.ship_country, COUNT(*) AS pedidos_raros\nFROM orders O\nJOIN (\n  SELECT ship_country, AVG(shipped_date - order_date) AS media\n  FROM orders\n  GROUP BY ship_country\n) AS M\n  ON O.ship_country = M.ship_country\nWHERE O.shipped_date - O.order_date > M.media * 2\nGROUP BY O.ship_country\nHAVING COUNT(*) > 5\nORDER BY pedidos_raros DESC, O.ship_country',
      tambienValen: [
        'SELECT B.ship_country, COUNT(*) AS pedidos_raros FROM (SELECT O.ship_country, O.shipped_date - O.order_date AS dias, A.media FROM orders O JOIN (SELECT ship_country, AVG(shipped_date - order_date) AS media FROM orders GROUP BY ship_country) A ON O.ship_country = A.ship_country) B WHERE B.dias > B.media * 2 GROUP BY B.ship_country HAVING COUNT(*) > 5 ORDER BY COUNT(*) DESC, B.ship_country',
        'SELECT O.ship_country, COUNT(*) AS pedidos_raros FROM orders O WHERE O.shipped_date - O.order_date > 2 * (SELECT AVG(shipped_date - order_date) FROM orders X WHERE X.ship_country = O.ship_country) GROUP BY O.ship_country HAVING COUNT(*) > 5 ORDER BY 2 DESC, 1',
      ],
      pistas: [
        'Ve por pasos: 1) la media de días de cada país; 2) únela a `orders` con un `JOIN`, como en el último ejemplo de Aprende; 3) filtra los pedidos raros; 4) agrupa por país y cuenta.',
        '`FROM orders O JOIN (SELECT ship_country, AVG(shipped_date - order_date) AS media FROM orders GROUP BY ship_country) AS M ON …`. Después, el `WHERE … > M.media * 2`, el `GROUP BY` y el `HAVING`.',
      ],
      explicacion: [
        ['SELECT O.ship_country, COUNT(*) AS pedidos_raros', 'El país y cuántos pedidos raros tiene.'],
        ['FROM orders O', 'Una fila por pedido.'],
        ['JOIN (', 'Se le une una tabla calculada:'],
        ['  SELECT ship_country, AVG(shipped_date - order_date) AS media', 'los días que se tarda de media…'],
        ['  FROM orders', '…en los pedidos…'],
        ['  GROUP BY ship_country', '…de cada país.'],
        [') AS M', 'La tabla se llama `M`.'],
        ['  ON O.ship_country = M.ship_country', 'Cada pedido queda al lado de la media de **su** país.'],
        ['WHERE O.shipped_date - O.order_date > M.media * 2', 'Filtra **pedidos**: solo los raros para ese país (83).'],
        ['GROUP BY O.ship_country', 'Se juntan por país.'],
        ['HAVING COUNT(*) > 5', 'Filtra **países**: los que tienen 6 o más.'],
        ['ORDER BY pedidos_raros DESC, O.ship_country', 'Quedan **5**: Alemania y Estados Unidos (13), Francia (11), Brasil (8) y Suecia (6). Ojo: los cuatro primeros son los que más compran. Suecia, en cambio, solo tiene 37 pedidos: 6 raros es uno de cada seis, y por ahí empezaría yo.'],
      ],
      errores: [
        'Comparar con la media general, `(SELECT AVG(shipped_date - order_date) FROM orders)`: salen los países lentos, no los pedidos raros.',
        'Olvidar el `GROUP BY` de dentro: `ship_country` no puede ir suelto junto a `AVG` y da error.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El director comercial defiende que **los descuentos hacen que la gente compre más**. La directora financiera dice que solo regalan dinero. Te piden que lo mires con datos antes de la reunión.',
      enunciado: "Compara cuántas unidades llevan **de media** los pedidos con algún descuento y los que no tienen ninguno. Obtén `tipo` (`'Con descuento'` si alguna línea del pedido tiene `discount` mayor que 0; `'Sin descuento'` si no) y `media_unidades`, con 2 decimales. Cada fila de `order_details` es un producto de un pedido, con su `quantity`.",
      columnas: ['tipo', 'media_unidades'],
      solucion: "SELECT tipo, ROUND(AVG(unidades), 2) AS media_unidades\nFROM (\n  SELECT order_id,\n    CASE WHEN MAX(discount) > 0 THEN 'Con descuento' ELSE 'Sin descuento' END AS tipo,\n    SUM(quantity) AS unidades\n  FROM order_details\n  GROUP BY order_id\n) AS por_pedido\nGROUP BY tipo",
      tambienValen: [
        "SELECT CASE WHEN P.dto > 0 THEN 'Con descuento' ELSE 'Sin descuento' END AS tipo, ROUND(AVG(P.unidades), 2) AS media_unidades FROM (SELECT order_id, MAX(discount) AS dto, SUM(quantity) AS unidades FROM order_details GROUP BY order_id) P GROUP BY tipo",
        "SELECT tipo, ROUND(AVG(unidades), 2) AS media_unidades FROM (SELECT order_id, CASE WHEN SUM(discount) > 0 THEN 'Con descuento' ELSE 'Sin descuento' END AS tipo, SUM(quantity) AS unidades FROM order_details GROUP BY order_id) t GROUP BY tipo ORDER BY tipo",
      ],
      pistas: [
        'Son dos pasos. Dentro: **una fila por pedido**, con su `tipo` y cuántas unidades lleva. Fuera: la media de esos números para cada `tipo`.',
        "Dentro, con `GROUP BY order_id`: `SUM(quantity) AS unidades`, y el tipo sale del descuento más alto del pedido: `CASE WHEN MAX(discount) > 0 THEN 'Con descuento' ELSE 'Sin descuento' END`. Fuera: `AVG(unidades)` y `GROUP BY tipo`.",
      ],
      explicacion: [
        ['SELECT tipo, ROUND(AVG(unidades), 2) AS media_unidades', 'Paso 2: la media de unidades por pedido de cada tipo.'],
        ['FROM (', 'Paso 1: una tabla con una fila por pedido.'],
        ['  SELECT order_id,', 'El pedido.'],
        ["    CASE WHEN MAX(discount) > 0 THEN 'Con descuento' ELSE 'Sin descuento' END AS tipo,", 'Si el descuento más alto del pedido pasa de 0, es que alguna línea lo tiene.'],
        ['    SUM(quantity) AS unidades', 'Todas las unidades del pedido.'],
        ['  FROM order_details', 'Las líneas de los pedidos.'],
        ['  GROUP BY order_id', 'Una fila por pedido.'],
        [') AS por_pedido', 'La tabla intermedia: 830 pedidos.'],
        ['GROUP BY tipo', 'Con descuento, **72.94** unidades; sin descuento, **52.44**. **Qué le dirías a los dos:** que los pedidos con descuento son más grandes, pero eso no demuestra que el descuento sea la causa. Puede ser al revés: que se lo den a quien ya pide mucho. Para saberlo, habría que probarlo con clientes parecidos.'],
      ],
      errores: [
        'Contar línea a línea en un solo paso: sale la media de unidades **por producto**, no por pedido.',
        'Poner `WHERE discount > 0`: borra las líneas sin descuento, también las de pedidos que sí lo tienen en otra línea.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Subconsulta = un `SELECT` **entre paréntesis** dentro de otro. **Primero se calcula la de dentro.**',
      'Da **un valor** → `=`, `>`, `<`: `WHERE precio > (SELECT AVG(precio) FROM t)`.',
      'Da **una lista** → `IN` / `NOT IN`: `WHERE id IN (SELECT id FROM t WHERE …)`. Una sola columna dentro.',
      'Da **una tabla** → `FROM ( … ) AS alias`. Fuera solo existen las columnas del `SELECT` de dentro.',
      'Media de un recuento: dentro `COUNT` + `GROUP BY`; fuera, `AVG`.',
      'Comparar cada fila con la media **de su grupo**: `JOIN (SELECT id, AVG(x) … GROUP BY id) AS M ON …`.',
      'Comparar grupos con un valor general: `HAVING AVG(x) > (SELECT AVG(x) FROM t)`.',
      'Cada consulta lleva su `WHERE`. Si algo no cuadra, **ejecuta sola la de dentro**.',
    ],
    codigo: 'SELECT product_name, unit_price\nFROM products\nWHERE unit_price > (\n  SELECT AVG(unit_price)\n  FROM products\n)',
  },

  test: [
    {
      pregunta: 'En una consulta con una subconsulta como las de este tema, ¿qué se calcula primero?',
      opciones: [
        'La consulta de dentro del paréntesis',
        'La consulta de fuera',
        'La que tenga menos filas',
        'La que esté escrita más arriba',
      ],
      correcta: 0,
      explicacion: 'Primero la de dentro. Su resultado ocupa el sitio del paréntesis y con él se ejecuta la de fuera.',
    },
    {
      pregunta: 'La consulta de dentro devuelve **una columna con 15 clientes**. ¿Cómo filtras los pedidos de esos clientes?',
      opciones: [
        'WHERE customer_id IN (SELECT …)',
        'WHERE customer_id = (SELECT …)',
        'WHERE customer_id > (SELECT …)',
        'HAVING customer_id (SELECT …)',
      ],
      correcta: 0,
      explicacion: 'Con una lista se usa `IN`. Con `=` o `>` solo se puede comparar con un valor, y PostgreSQL da error si la de dentro devuelve varias filas.',
    },
    {
      pregunta: 'Mira los 6 distribuidores y los que aparecen en los pedidos. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT shipper_id, company_name FROM shippers', 'SELECT DISTINCT ship_via FROM orders ORDER BY ship_via'],
      codigoPregunta: 'SELECT company_name\nFROM shippers\nWHERE shipper_id NOT IN (\n  SELECT ship_via\n  FROM orders\n)',
      opciones: ['3', '6', '0', '1'],
      correcta: 0,
      explicacion: '`NOT IN` deja los que **no** están en la lista. En los pedidos salen los distribuidores 1, 2 y 3, así que quedan 3: Alliance Shippers, UPS y DHL. Es otra forma de hacer el anti-join del tema 9.',
    },
    {
      pregunta: 'Quieres la **media de pedidos por cliente**. ¿Qué va en la consulta de dentro?',
      opciones: [
        'El número de pedidos de cada cliente (COUNT y GROUP BY)',
        'La media de todos los pedidos (AVG)',
        'La lista de clientes sin repetir (DISTINCT)',
        'Nada: basta con AVG(COUNT(*))',
      ],
      correcta: 0,
      explicacion: 'Dentro cuentas los pedidos de cada cliente y fuera haces la media de esos números. `AVG(COUNT(*))` da error: un agregado no puede ir dentro de otro.',
    },
    {
      pregunta: "Una consulta tiene fuera `WHERE country = 'Spain'` y dentro `(SELECT AVG(freight) FROM orders)`. ¿De qué pedidos es esa media?",
      opciones: [
        'De todos los pedidos de la tabla',
        'Solo de los pedidos de España',
        'De los pedidos que no son de España',
        'De ninguno: da error',
      ],
      correcta: 0,
      explicacion: 'El `WHERE` de fuera no afecta a la de dentro. Si quieres la media de España, el filtro tiene que ir también **dentro** del paréntesis.',
    },
  ],
};
