// Tema SQL-7 · GROUP BY y HAVING
// Los ejercicios que necesitarían un JOIN (nombre del distribuidor o del empleado) se hacen aquí con el id:
// los JOINs son el tema 9.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'En el tema 6 sacabas **un** número para toda la tabla: 37 pedidos con retraso. Pero dirección quiere el detalle: "¿cuántos retrasos **por año**?", "¿qué distribuidor acumula más?", "¿qué países pasan de 50 pedidos?". Con `GROUP BY` sacas un resultado **por cada grupo**, y con `HAVING` te quedas solo con los grupos que te interesan.',

  explicacion: {
    bullets: [
      '`GROUP BY columna` junta las filas que tienen el **mismo valor** en esa columna. El agregado (`COUNT`, `SUM`, `AVG`…) se calcula **en cada grupo**: sale una fila por grupo.',
      'En el `SELECT` solo pueden ir las **columnas del `GROUP BY`** y **funciones de agregado**. Cualquier otra columna da error.',
      'Se puede agrupar por **varias columnas**, separadas por comas: `GROUP BY ship_via, anio` da un grupo por cada combinación de distribuidor y año.',
      '`HAVING` filtra **grupos** con el resultado de un agregado: `HAVING COUNT(1) > 1`. Es opcional y va después del `GROUP BY`.',
      '**`WHERE` o `HAVING`**: el `WHERE` quita **filas antes** de agrupar; el `HAVING` quita **grupos después**. Si la condición lleva `COUNT`, `SUM`… es `HAVING`.',
      'Orden de las cláusulas: `SELECT` · `FROM` · `WHERE` · `GROUP BY` · `HAVING` · `ORDER BY` (y `LIMIT`). Se pueden usar todas a la vez.',
      'En PostgreSQL puedes agrupar y ordenar por el **alias** (`GROUP BY anio`), pero **no** usarlo en el `HAVING`: ahí repite la función (`HAVING COUNT(*) > 5`).',
    ],
    sintaxis: [
      { codigo: "SELECT Posición, COUNT(1) AS NumEmpleado", nota: 'La columna del grupo y el agregado de cada grupo.' },
      { codigo: 'FROM Empleados', nota: 'La tabla.' },
      { codigo: "WHERE Posición <> 'Caja'", nota: '1.º Quita filas antes de agrupar (opcional).' },
      { codigo: 'GROUP BY Posición', nota: '2.º Un grupo por cada posición.' },
      { codigo: 'HAVING COUNT(1) > 1', nota: '3.º Quita los grupos que no cumplen (opcional).' },
      { codigo: 'ORDER BY COUNT(1) DESC', nota: '4.º Ordena el resultado (opcional).' },
    ],
    operadoresTitulo: 'Las cláusulas, en el orden en que se escriben',
    operadoresColumnas: ['Cláusula', 'Qué hace'],
    operadores: [
      { op: 'SELECT', significa: 'qué columnas y agregados salen', ejemplo: 'SELECT ship_country, COUNT(*)' },
      { op: 'FROM', significa: 'de qué tabla', ejemplo: 'FROM orders' },
      { op: 'WHERE', significa: 'filtra filas, antes de agrupar', ejemplo: 'WHERE shipped_date > required_date' },
      { op: 'GROUP BY', significa: 'forma los grupos', ejemplo: 'GROUP BY ship_country' },
      { op: 'HAVING', significa: 'filtra grupos, con un agregado', ejemplo: 'HAVING COUNT(*) > 50' },
      { op: 'ORDER BY', significa: 'ordena el resultado', ejemplo: 'ORDER BY COUNT(*) DESC' },
      { op: 'LIMIT', significa: 'se queda con las primeras filas', ejemplo: 'LIMIT 2' },
    ],
    ejemplos: [
      {
        titulo: 'Empleados por posición, con todas las cláusulas',
        base: 'empleados',
        sql: "SELECT Posición, COUNT(1) AS NumEmpleado\nFROM Empleados\nWHERE Posición <> 'Caja'\nGROUP BY Posición\nHAVING COUNT(1) > 1\nORDER BY COUNT(1) DESC",
        comentarios: [
          "`WHERE Posición <> 'Caja'`: antes de agrupar, fuera Nuria, que lleva la caja.",
          '`GROUP BY Posición`: quedan 4 grupos: Ventas (3), Almacén (2), Encargada (1) y Diseño (1).',
          '`HAVING COUNT(1) > 1`: solo los grupos con más de un empleado → Ventas y Almacén.',
          '`ORDER BY COUNT(1) DESC`: de más a menos empleados. Ventas 3, Almacén 2.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `HAVING` y ejecuta. ¿Cuántas filas salen ahora?',
          respuesta: '4: Ventas 3, Almacén 2, y Encargada y Diseño con 1 cada una. Sin `HAVING` no se quita ningún grupo (Caja sigue fuera por el `WHERE`).',
        },
      },
      {
        titulo: 'Envíos caros de cada año',
        sql: 'SELECT EXTRACT(YEAR FROM order_date) AS anio,\n       COUNT(*) AS envios_caros\nFROM orders\nWHERE freight > 200\nGROUP BY anio\nORDER BY anio',
        comentarios: [
          '`WHERE`: primero se quedan solo los 73 pedidos con más de 200 € de transporte.',
          '`GROUP BY anio`: se agrupan por el año del pedido. Se puede usar el alias `anio`.',
          '`COUNT(*)` cuenta los de cada año: 8 en 1996, 39 en 1997 y 26 en 1998 (8 + 39 + 26 = 73).',
        ],
        minireto: {
          pregunta: 'Añade `ship_via` al `SELECT` y al `GROUP BY` (`GROUP BY anio, ship_via`). ¿Qué cambia?',
          respuesta: 'Ahora sale una fila por cada combinación de año y distribuidor: 9 filas (3 años × 3 distribuidores). Por ejemplo, el distribuidor 2 llevó 15 envíos caros en 1997.',
        },
      },
    ],
    erroresTipicos: [
      'Poner en el `SELECT` una columna que no está en el `GROUP BY`: `SELECT ship_country, ship_city, COUNT(*) … GROUP BY ship_country` da error.',
      'Filtrar un agregado en el `WHERE` (`WHERE COUNT(*) > 5`): da error. Va en el `HAVING`.',
      'Escribir el `WHERE` después del `GROUP BY`: el orden es `WHERE` → `GROUP BY` → `HAVING`.',
      'Usar el alias en el `HAVING` (`HAVING pedidos > 50`): da error. Repite la función: `HAVING COUNT(*) > 50`.',
    ],
  },

  videos: [
    {
      titulo: 'Group By + Order By in MySQL | Beginner MySQL Series',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=zgYqUP_PhQo',
      duracion: '10:45',
      idioma: 'Inglés',
      nota: 'Usa MySQL: `GROUP BY` con `AVG`, `MAX`, `MIN` y `COUNT` se escribe igual que en PostgreSQL. Al final repasa `ORDER BY` (tema 3).',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Having vs Where in MySQL | Beginner MySQL Series',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=dCNjUOc1cBY',
      duracion: '3:46',
      idioma: 'Inglés',
      nota: 'La diferencia entre filtrar filas (`WHERE`) y filtrar grupos (`HAVING`). Igual en PostgreSQL, salvo que aquí no se puede usar el alias en el `HAVING`.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'Mira la tabla de Empleados. ¿Qué devuelve esta consulta?',
      datos: ['SELECT * FROM Empleados'],
      codigo: 'SELECT Posición, COUNT(1) AS NumEmpleado\nFROM Empleados\nGROUP BY Posición\nHAVING COUNT(1) > 1',
      opciones: [
        { texto: 'Ventas 3 y Almacén 2', porque: 'Se forman 5 grupos (uno por posición) y el `HAVING` deja solo los que tienen más de 1 empleado.' },
        { texto: 'Las 5 posiciones, cada una con su número de empleados', porque: 'Eso saldría sin el `HAVING`. Aquí se quitan los grupos con un solo empleado.' },
        { texto: 'Una sola fila con el número 8', porque: 'Eso sería sin `GROUP BY`: con él sale una fila por cada posición.' },
        { texto: 'Un error: COUNT no se puede usar con GROUP BY', porque: 'Justo al revés: `GROUP BY` se usa casi siempre con un agregado como `COUNT`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Quieres los países con **más de 10 pedidos con retraso**. ¿En qué orden se escriben las cláusulas?',
      opciones: [
        { texto: 'SELECT · FROM · WHERE · GROUP BY · HAVING · ORDER BY', porque: 'Es el orden correcto: el `WHERE` filtra los retrasados, se agrupan por país y el `HAVING` filtra los grupos.' },
        { texto: 'SELECT · FROM · GROUP BY · WHERE · HAVING · ORDER BY', porque: 'El `WHERE` va siempre **antes** del `GROUP BY`: filtra filas antes de agrupar.' },
        { texto: 'SELECT · FROM · WHERE · HAVING · GROUP BY · ORDER BY', porque: 'El `HAVING` filtra grupos, así que va **después** de formarlos con `GROUP BY`.' },
        { texto: 'SELECT · FROM · ORDER BY · WHERE · GROUP BY · HAVING', porque: 'El `ORDER BY` va casi al final: solo el `LIMIT` va detrás.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Un producto hay que reponerlo cuando quedan menos unidades (`units_in_stock`) que su nivel de aviso (`reorder_level`). Completa la consulta para obtener **cuántos productos hay que reponer en cada categoría**.',
      plantilla: 'SELECT category_id,\n       [[COUNT]](*) AS por_reponer\nFROM products\nWHERE units_in_stock < reorder_level\n[[GROUP BY]] category_id',
      solucion: 'SELECT category_id,\n       COUNT(*) AS por_reponer\nFROM products\nWHERE units_in_stock < reorder_level\nGROUP BY category_id',
      pistas: [
        'El primer hueco es la función que **cuenta** filas.',
        'El segundo hueco es la cláusula que forma un grupo por cada categoría (dos palabras).',
      ],
      explicacion: [
        ['SELECT category_id,', 'La categoría.'],
        ['       COUNT(*) AS por_reponer', 'Cuántos productos hay en cada grupo.'],
        ['FROM products', 'El catálogo.'],
        ['WHERE units_in_stock < reorder_level', 'Antes de agrupar, solo los que están por debajo del aviso: 18.'],
        ['GROUP BY category_id', 'Un grupo por categoría: salen 7. La 6 no aparece, porque no tiene ninguno.'],
      ],
      errores: ['Sin `GROUP BY` sale error: `category_id` no puede ir suelta junto a `COUNT(*)`.'],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Para revisar el catálogo: obtén, **para cada categoría** (`category_id`), el **número de productos** y su **precio medio** redondeado a **2 decimales**.',
      solucion: 'SELECT category_id,\n       COUNT(*) AS productos,\n       ROUND(AVG(unit_price)::numeric, 2) AS precio_medio\nFROM products\nGROUP BY category_id',
      tambienValen: [
        'SELECT category_id, COUNT(product_id), ROUND(CAST(AVG(unit_price) AS NUMERIC), 2) FROM products GROUP BY category_id ORDER BY category_id',
      ],
      pistas: [
        'Agrupa por `category_id` y pon en el `SELECT` esa columna y dos agregados.',
        '`COUNT(*)` y `ROUND(AVG(unit_price)::numeric, 2)`, con `GROUP BY category_id`.',
      ],
      explicacion: [
        ['SELECT category_id,', 'La columna del grupo.'],
        ['       COUNT(*) AS productos,', 'Cuántos productos tiene cada categoría.'],
        ['       ROUND(AVG(unit_price)::numeric, 2) AS precio_medio', 'El precio medio de cada categoría, redondeado (`unit_price` es `real`).'],
        ['FROM products', 'La tabla de productos.'],
        ['GROUP BY category_id', 'Un grupo por categoría: 8 filas. La 6 es la más cara de media (54.01).'],
      ],
      errores: ['Olvidar `category_id` en el `SELECT`: salen los números, pero no sabes de qué categoría es cada uno.'],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Si un proveedor falla, ¿cuántos productos nos quedamos sin poder vender? Obtén, **para cada proveedor** (`supplier_id`), **cuántos productos** nos suministra. Están en la tabla `products`.',
      datos: ['SELECT product_id, product_name, supplier_id FROM products WHERE supplier_id IN (1, 10)'],
      solucion: 'SELECT supplier_id,\n       COUNT(*) AS productos\nFROM products\nGROUP BY supplier_id',
      pistas: [
        'En `products` hay una fila por producto, con el id de su proveedor. Agrupa por proveedor y cuenta.',
        '`SELECT supplier_id, COUNT(*) … GROUP BY supplier_id`.',
      ],
      explicacion: [
        ['SELECT supplier_id,', 'El proveedor.'],
        ['       COUNT(*) AS productos', 'Cuántas filas (productos) tiene en el grupo.'],
        ['FROM products', 'El catálogo.'],
        ['GROUP BY supplier_id', 'Un grupo por proveedor: 29 filas. El 7, el 8 y el 12 suministran 5 productos cada uno; el 10, solo 1.'],
      ],
      errores: ['Agrupar por `product_id`: cada producto sería su propio grupo y saldrían 77 filas con un 1.'],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'La empresa quiere crecer en el sur de Europa. ¿Cuántos pedidos han llegado de **España, Italia y Portugal** (`Spain`, `Italy`, `Portugal`) **en cada año**? Obtén el país (`ship_country`), el año del pedido y el número de pedidos.',
      solucion: "SELECT ship_country,\n       EXTRACT(YEAR FROM order_date) AS anio,\n       COUNT(*) AS pedidos\nFROM orders\nWHERE ship_country IN ('Spain', 'Italy', 'Portugal')\nGROUP BY ship_country, anio",
      tambienValen: [
        "SELECT ship_country, EXTRACT(YEAR FROM order_date), COUNT(*) FROM orders WHERE ship_country IN ('Spain', 'Italy', 'Portugal') GROUP BY ship_country, EXTRACT(YEAR FROM order_date)",
        "SELECT ship_country, DATE_PART('year', order_date) AS anio, COUNT(1) FROM orders WHERE ship_country = 'Spain' OR ship_country = 'Italy' OR ship_country = 'Portugal' GROUP BY anio, ship_country ORDER BY ship_country",
      ],
      pistas: [
        'Filtra los tres países con `WHERE` y agrupa por **dos** columnas: el país y el año.',
        '`GROUP BY ship_country, anio` (o repite `EXTRACT(YEAR FROM order_date)` en vez del alias).',
      ],
      explicacion: [
        ['SELECT ship_country,', 'El país de destino.'],
        ['       EXTRACT(YEAR FROM order_date) AS anio,', 'El año del pedido.'],
        ['       COUNT(*) AS pedidos', 'Los pedidos de cada combinación.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE ship_country IN ('Spain', 'Italy', 'Portugal')", 'Solo esos tres países.'],
        ['GROUP BY ship_country, anio', 'Un grupo por cada país y año: 9 filas. España pasa de 5 pedidos en 1997 a 12 en 1998, y eso que 1998 solo llega hasta mayo.'],
      ],
      errores: [
        'Agrupar solo por `ship_country`: da error, porque el año queda suelto en el `SELECT`.',
        'El orden de las columnas dentro del `GROUP BY` da igual: `GROUP BY anio, ship_country` forma los mismos grupos.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Logística quiere saber a qué países se envía mucho: obtén los **países de envío** (`ship_country`) con **más de 50 pedidos** y cuántos pedidos tiene cada uno.',
      solucion: 'SELECT ship_country,\n       COUNT(*) AS pedidos\nFROM orders\nGROUP BY ship_country\nHAVING COUNT(*) > 50',
      tambienValen: [
        'SELECT ship_country, COUNT(order_id) AS pedidos FROM orders GROUP BY ship_country HAVING COUNT(1) > 50 ORDER BY pedidos DESC',
      ],
      pistas: [
        'Agrupa por país y cuenta. La condición "más de 50" es sobre el **resultado del recuento**: ¿`WHERE` o `HAVING`?',
        '`HAVING COUNT(*) > 50`, después del `GROUP BY ship_country`.',
      ],
      explicacion: [
        ['SELECT ship_country,', 'El país.'],
        ['       COUNT(*) AS pedidos', 'Los pedidos de cada país.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['GROUP BY ship_country', 'Un grupo por país (21 países).'],
        ['HAVING COUNT(*) > 50', 'Se quedan los grupos con más de 50: Alemania y EE. UU. (122 cada uno), Brasil (83), Francia (77) y Reino Unido (56).'],
      ],
      errores: [
        '`WHERE COUNT(*) > 50` da error: el `WHERE` no puede usar agregados.',
        '`HAVING pedidos > 50` da error en PostgreSQL: el alias no existe todavía en el `HAVING`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Los productos que más se piden no pueden faltar nunca. Obtén los **productos que aparecen en más de 50 pedidos**. En `order_details` hay una fila por cada producto de cada pedido. Saca el `product_id` y el número de pedidos.',
      datos: ['SELECT order_id, product_id, quantity FROM order_details WHERE order_id IN (10248, 10249, 10250)'],
      solucion: 'SELECT product_id,\n       COUNT(*) AS num_pedidos\nFROM order_details\nGROUP BY product_id\nHAVING COUNT(*) > 50',
      tambienValen: [
        'SELECT product_id, COUNT(order_id) FROM order_details GROUP BY product_id HAVING COUNT(DISTINCT order_id) >= 51',
      ],
      pistas: [
        'Agrupa las líneas por producto y cuenta cuántas tiene cada uno.',
        'Filtra los grupos con `HAVING COUNT(*) > 50`.',
      ],
      explicacion: [
        ['SELECT product_id,', 'El producto.'],
        ['       COUNT(*) AS num_pedidos', 'En cuántos pedidos está: cada fila es un pedido distinto.'],
        ['FROM order_details', 'Las líneas de los pedidos.'],
        ['GROUP BY product_id', 'Un grupo por producto (77).'],
        ['HAVING COUNT(*) > 50', 'Solo 4 pasan de 50: el 59 (54 pedidos) y el 24, el 31 y el 60 (51 cada uno). El 56 se queda justo en 50, y no entra.'],
      ],
      errores: [
        'Poner `COUNT(*) > 50` en el `WHERE`: da error, porque ahí todavía no hay grupos.',
        'Usar `SUM(quantity)`: eso son las unidades vendidas, no los pedidos.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Se quiere el número de pedidos **por país y ciudad** de envío, pero la consulta da error. Corrígela.',
      codigoConError: 'SELECT ship_country, ship_city, COUNT(*) AS pedidos\nFROM orders\nGROUP BY ship_country',
      solucion: 'SELECT ship_country, ship_city, COUNT(*) AS pedidos\nFROM orders\nGROUP BY ship_country, ship_city',
      pistas: [
        'Ejecútala y lee el error: ¿qué columna está "suelta"?',
        'Todas las columnas del `SELECT` que no son agregados tienen que estar en el `GROUP BY`.',
      ],
      explicacion: [
        ['SELECT ship_country, ship_city, COUNT(*) AS pedidos', 'País, ciudad y recuento.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['GROUP BY ship_country, ship_city', 'Un grupo por cada pareja país–ciudad: 70 filas. Por ejemplo, Sevilla (España) tiene 10.'],
      ],
      errores: ['Quitar `ship_city` del `SELECT` también quita el error, pero entonces no sale lo que se pide: los pedidos por ciudad.'],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Ventas quiere los clientes que han hecho **20 pedidos o más**, con su número de pedidos. La consulta da error. Corrígela.',
      codigoConError: 'SELECT customer_id, COUNT(*) AS pedidos\nFROM orders\nWHERE COUNT(*) >= 20\nGROUP BY customer_id',
      solucion: 'SELECT customer_id, COUNT(*) AS pedidos\nFROM orders\nGROUP BY customer_id\nHAVING COUNT(*) >= 20',
      pistas: [
        'Ejecútala: el error dice que no se puede usar un agregado en el `WHERE`.',
        'La condición sobre `COUNT(*)` va en el `HAVING`, **después** del `GROUP BY`.',
      ],
      explicacion: [
        ['SELECT customer_id, COUNT(*) AS pedidos', 'El cliente y sus pedidos.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['GROUP BY customer_id', 'Un grupo por cliente.'],
        ['HAVING COUNT(*) >= 20', 'Solo los grupos con 20 o más: SAVEA (31), ERNSH (30) y QUICK (28).'],
      ],
      errores: ['Mover la línea pero dejar `WHERE` delante del `GROUP BY` con el `COUNT`: sigue dando error. Tiene que ser `HAVING`.'],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir', ordenImporta: true,
      contexto: 'Logística puede abrir un almacén pequeño en **tres países** para que los pedidos salgan antes. Quiere ponerlos donde más pedidos se retrasan en el almacén central.',
      enunciado: 'Un pedido es "lento" si tarda **más de 20 días** en salir (`shipped_date - order_date`). Obtén el `ship_country` y el **número de pedidos lentos** de los **3 países** que más tienen, **de más a menos**.',
      solucion: 'SELECT ship_country,\n       COUNT(*) AS lentos\nFROM orders\nWHERE shipped_date - order_date > 20\nGROUP BY ship_country\nORDER BY COUNT(*) DESC\nLIMIT 3',
      tambienValen: [
        'SELECT ship_country, COUNT(*) AS lentos FROM orders WHERE shipped_date > order_date + 20 GROUP BY ship_country ORDER BY lentos DESC LIMIT 3',
      ],
      pistas: [
        'Filtra los lentos, agrupa por país y cuenta. Después ordena y quédate con los primeros.',
        '`ORDER BY COUNT(*) DESC` y `LIMIT 3` al final (tema 3).',
      ],
      explicacion: [
        ['SELECT ship_country,', 'El país.'],
        ['       COUNT(*) AS lentos', 'Sus pedidos lentos.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date - order_date > 20', 'Solo los que tardaron más de 20 días.'],
        ['GROUP BY ship_country', 'Un grupo por país.'],
        ['ORDER BY COUNT(*) DESC', 'De más a menos (también vale `ORDER BY lentos DESC`).'],
        ['LIMIT 3', 'Estados Unidos (12), Alemania (9) y Francia (8). Ojo: también están entre los que más compran. Antes de abrir nada, habría que mirar qué **parte** de sus pedidos sale tarde.'],
      ],
      errores: [
        'Olvidar el `DESC`: saldrían los países con **menos** pedidos lentos.',
        'Poner el `LIMIT` antes del `ORDER BY`: da error; `LIMIT` va siempre al final.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir', ordenImporta: true,
      contexto: 'Dirección quiere cuidar los **productos que sostienen la empresa**: los que han facturado más de **45.000** en total. El importe de cada línea es `quantity × unit_price × (1 − discount)`.',
      enunciado: 'Obtén el `product_id` y lo que ha **facturado** (redondeado a **2 decimales**) de los productos que pasan de 45000, **del que más factura al que menos**.',
      solucion: 'SELECT product_id,\n       ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS facturado\nFROM order_details\nGROUP BY product_id\nHAVING SUM(quantity * unit_price * (1 - discount)) > 45000\nORDER BY facturado DESC',
      tambienValen: [
        'SELECT product_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) FROM order_details GROUP BY product_id HAVING ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) > 45000 ORDER BY 2 DESC',
      ],
      pistas: [
        'Agrupa las líneas por producto y suma el importe de cada una. La condición "pasa de 45000" es sobre esa suma.',
        'En el `HAVING` repite el `SUM(…)` entero (el alias no vale ahí) y ordena con `ORDER BY facturado DESC`.',
      ],
      explicacion: [
        ['SELECT product_id,', 'El producto.'],
        ['       ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS facturado', 'La suma de todas sus ventas, redondeada.'],
        ['FROM order_details', 'Las líneas de los pedidos.'],
        ['GROUP BY product_id', 'Un grupo por producto.'],
        ['HAVING SUM(quantity * unit_price * (1 - discount)) > 45000', 'Solo los que más facturan. Hay que repetir el cálculo: el alias `facturado` no existe en el `HAVING`.'],
        ['ORDER BY facturado DESC', 'En el `ORDER BY` sí vale el alias. Salen 5 de 77; el primero, el 38, factura 141396.74 él solo.'],
      ],
      errores: [
        'Poner la condición en el `WHERE`: da error, porque es sobre una suma.',
        'Redondear cada línea antes de sumar: el total se desvía unos céntimos. Suma primero y redondea al final.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`GROUP BY col`: una fila **por grupo**; el agregado se calcula en cada grupo.',
      'En el `SELECT`: solo columnas del `GROUP BY` y agregados.',
      'Varias columnas: `GROUP BY a, b` → un grupo por combinación.',
      '`WHERE` filtra **filas** antes · `HAVING` filtra **grupos** después.',
      'Si la condición lleva `COUNT`, `SUM`, `AVG`… → `HAVING`.',
      'Orden: `SELECT` · `FROM` · `WHERE` · `GROUP BY` · `HAVING` · `ORDER BY` · `LIMIT`.',
      'El alias vale en `GROUP BY` y `ORDER BY`, no en `HAVING`.',
    ],
    codigo: "SELECT ship_country, COUNT(*) AS pedidos\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1997\nGROUP BY ship_country\nHAVING COUNT(*) > 20\nORDER BY pedidos DESC;",
  },

  test: [
    {
      pregunta: '¿Para qué sirve `HAVING`?',
      opciones: [
        'Para filtrar grupos usando el resultado de un agregado',
        'Para filtrar filas antes de agrupar',
        'Para ordenar los grupos',
        'Para elegir por qué columna se agrupa',
      ],
      correcta: 0,
      explicacion: '`HAVING` filtra **grupos** después del `GROUP BY` (por ejemplo, `HAVING COUNT(1) > 1`). Las filas se filtran antes con `WHERE`.',
    },
    {
      pregunta: 'Mira la tabla de Empleados. ¿Cuántas filas devuelve la consulta?',
      base: 'empleados',
      datos: ['SELECT * FROM Empleados'],
      codigoPregunta: 'SELECT Posición, AVG(Edad)\nFROM Empleados\nGROUP BY Posición',
      opciones: ['5', '8', '1', '4'],
      correcta: 0,
      explicacion: 'Una fila por cada posición distinta: Encargada, Ventas, Almacén, Diseño y Caja. Los 8 empleados se reparten en 5 grupos.',
    },
    {
      pregunta: 'Quieres los clientes con **más de 10 pedidos**. ¿Qué condición escribes?',
      opciones: [
        'GROUP BY customer_id HAVING COUNT(*) > 10',
        'WHERE COUNT(*) > 10 GROUP BY customer_id',
        'GROUP BY customer_id WHERE COUNT(*) > 10',
        'GROUP BY customer_id HAVING customer_id > 10',
      ],
      codigo: true,
      correcta: 0,
      explicacion: 'La condición es sobre el recuento de cada grupo, así que va en el `HAVING`. El `WHERE` no admite agregados y siempre va antes del `GROUP BY`.',
    },
    {
      pregunta: '`SELECT ship_country, ship_city, COUNT(*) FROM orders GROUP BY ship_country` da error. ¿Por qué?',
      opciones: [
        'Porque ship_city está en el SELECT y no en el GROUP BY',
        'Porque solo se puede agrupar por una columna',
        'Porque COUNT(*) tiene que ir primero',
        'Porque falta un HAVING',
      ],
      correcta: 0,
      explicacion: 'Cada país tiene varias ciudades: en la fila de un país no cabe una sola ciudad. O pones `ship_city` en el `GROUP BY`, o la quitas del `SELECT`.',
    },
    {
      pregunta: 'En PostgreSQL, si en el `SELECT` pones `COUNT(*) AS pedidos`, ¿dónde puedes usar el alias `pedidos`?',
      opciones: [
        'En el ORDER BY, pero no en el HAVING ni en el WHERE',
        'En el HAVING y en el ORDER BY',
        'En cualquier parte de la consulta',
        'En ninguna parte',
      ],
      correcta: 0,
      explicacion: '`ORDER BY pedidos DESC` funciona. En el `HAVING` y en el `WHERE` hay que repetir la función: `HAVING COUNT(*) > 5`.',
    },
  ],
};
