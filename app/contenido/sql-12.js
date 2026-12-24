// Tema SQL-12 · CTE (WITH): una subconsulta con nombre, escrita antes
// Orden del tema: una CTE → usarla dos veces → varias CTE sueltas → varias CTE encadenadas.
// Totales de Northwind que salen en los textos: 830 pedidos, 89 clientes con pedidos, 1265792.98 de ventas.
// Los importes salen de columnas `real`: por eso el total de cada pedido se redondea dentro de la CTE.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Dirección pide un informe mensual con pedidos, retrasos y carga de trabajo. Son varios cálculos, y con subconsultas acabas con paréntesis dentro de paréntesis. Con una **CTE** das un nombre a cada paso y la consulta se lee **de arriba abajo**, como una receta. Es la forma habitual de escribir consultas largas en una empresa, porque otra persona tiene que poder entenderlas.',

  explicacion: {
    bullets: [
      'Una **CTE** es una subconsulta **con nombre**, escrita **antes** de la consulta que la usa.',
      'Se crea con `WITH nombre AS ( … )`. Después se usa en el `FROM` o en un `JOIN`, como cualquier tabla.',
      'Es **temporal**: existe solo mientras se ejecuta esa consulta. No guarda nada en la base de datos.',
      'Una CTE **prepara** datos, no los enseña. Al final siempre hace falta un `SELECT` que la use.',
      '**Varias CTE**: un solo `WITH`, y una **coma** entre una y otra. Detrás de la última no va coma.',
      'Una CTE puede usar las que están **escritas antes** que ella. Así se encadenan los pasos.',
      '**¿CTE o subconsulta?** Para un solo valor, basta una subconsulta. Con varios pasos, o si usas el mismo resultado **más de una vez**, mejor una CTE.',
      '`COALESCE(columna, 0)` pone un `0` donde hay un `NULL`. Viene bien tras un `LEFT JOIN` entre dos CTE, cuando a una le faltan filas.',
    ],
    sintaxis: [
      { codigo: 'WITH pedidos_cliente AS (', nota: 'Empieza la CTE. El nombre lo eliges tú: que diga qué contiene.' },
      { codigo: '  SELECT customer_id, COUNT(*) AS pedidos', nota: 'Una consulta normal. Pon un alias a cada cálculo: es el nombre que usarás fuera.' },
      { codigo: '  FROM orders', nota: 'De dónde salen los datos.' },
      { codigo: '  GROUP BY customer_id', nota: 'Una fila por cliente.' },
      { codigo: ')', nota: 'Acaba la CTE. Si hubiera otra, aquí iría una coma.' },
      { codigo: 'SELECT AVG(pedidos)', nota: 'La consulta final: la que enseña el resultado.' },
      { codigo: 'FROM pedidos_cliente', nota: 'Usa la CTE como si fuera una tabla.' },
    ],
    ejemplos: [
      {
        titulo: 'De subconsulta a CTE: el mismo cálculo, en orden de lectura',
        base: 'empleados',
        sql: 'WITH por_puesto AS (\n  SELECT Posición, COUNT(1) AS NumEmpleado\n  FROM Empleados\n  GROUP BY Posición\n)\nSELECT MAX(NumEmpleado) - MIN(NumEmpleado) AS Diferencia\nFROM por_puesto',
        comentarios: [
          'Es el segundo ejemplo del tema 11. Lo que iba dentro del `FROM ( … )` ahora va **arriba y con nombre**.',
          '**Paso 1:** `por_puesto` tiene una fila por puesto, con su número de empleados.',
          '**Paso 2:** la consulta final resume esa tabla: 3 − 1 = **2**.',
        ],
        minireto: {
          pregunta: 'Cambia las dos últimas líneas por `SELECT * FROM por_puesto`. ¿Qué ves?',
          respuesta: 'La tabla intermedia: **5 puestos** con su número de empleados. Es el truco para revisar una CTE: mirar qué hay dentro antes de seguir.',
        },
      },
      {
        titulo: 'Con los nombres de las columnas entre paréntesis',
        sql: 'WITH envios (pedido, pais, coste) AS (\n  SELECT order_id, ship_country, freight\n  FROM orders\n)\nSELECT MAX(coste)\nFROM envios',
        comentarios: [
          'Los nombres de las columnas se pueden poner **junto al nombre de la CTE**, en vez de con `AS` dentro.',
          'Van en el mismo orden que el `SELECT`: `order_id` pasa a ser `pedido`; `ship_country`, `pais`; y `freight`, `coste`.',
          'El envío más caro costó **1007.64**. Las dos formas valen; en este tema se usan los alias de dentro, que se ven al lado de cada cálculo.',
        ],
        minireto: {
          pregunta: 'En el `SELECT` final, cambia `coste` por `freight`. ¿Funcionará?',
          respuesta: 'No. Fuera de la CTE la columna ya no se llama así: solo existen `pedido`, `pais` y `coste`.',
        },
      },
      {
        titulo: 'Dos CTE y un LEFT JOIN: lo que pesa Italia en cada mes de 1997',
        sql: "WITH pedidos_totales AS (\n  SELECT EXTRACT(MONTH FROM order_date) AS mes, COUNT(order_id) AS total_pedidos\n  FROM orders\n  WHERE EXTRACT(YEAR FROM order_date) = 1997\n  GROUP BY mes\n),\npedidos_italia AS (\n  SELECT EXTRACT(MONTH FROM order_date) AS mes, COUNT(order_id) AS de_italia\n  FROM orders\n  WHERE EXTRACT(YEAR FROM order_date) = 1997\n    AND ship_country = 'Italy'\n  GROUP BY mes\n)\nSELECT T.mes, T.total_pedidos, COALESCE(I.de_italia, 0) AS de_italia\nFROM pedidos_totales T\nLEFT JOIN pedidos_italia I\n  ON T.mes = I.mes\nORDER BY T.mes",
        comentarios: [
          '**Paso 1:** todos los pedidos de cada mes. **Paso 2:** solo los de Italia. Entre las dos CTE, una coma y ningún `WITH` más.',
          '**Paso 3:** se unen por el mes. El `LEFT JOIN` conserva los 12 meses, aunque alguno no tenga pedidos de Italia.',
          'En abril y mayo no hubo ninguno: no están en `pedidos_italia` y saldría `NULL`. `COALESCE` lo cambia por **0**.',
        ],
        minireto: {
          pregunta: 'Cambia `LEFT JOIN` por `JOIN`. ¿Cuántos meses quedarán?',
          respuesta: '**10**: desaparecen abril y mayo. En un informe, un mes que falta sin avisar es peor que un mes con un 0.',
        },
      },
      {
        titulo: 'CTE encadenadas: los países que compran más que la media',
        sql: "WITH total_pedido AS (\n  SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total\n  FROM order_details\n  GROUP BY order_id\n),\nventas_pais AS (\n  SELECT O.ship_country, SUM(T.total) AS ventas\n  FROM orders O\n  JOIN total_pedido T\n    ON O.order_id = T.order_id\n  GROUP BY O.ship_country\n)\nSELECT ship_country, ventas\nFROM ventas_pais\nWHERE ventas > (SELECT AVG(ventas) FROM ventas_pais)\nORDER BY ventas DESC",
        comentarios: [
          '**Paso 1, `total_pedido`:** lo que suma cada pedido, con su descuento. Una fila por pedido.',
          '**Paso 2, `ventas_pais`:** usa la CTE anterior y suma los pedidos de cada país. Una fila por país: 21.',
          '**Paso 3:** `ventas_pais` se usa **dos veces**, para enseñar los países y para calcular la media. Con subconsultas habría que escribirla entera dos veces.',
          'Salen solo **5 de 21**: Estados Unidos, Alemania, Austria, Brasil y Francia. Unos pocos países muy grandes suben la media.',
        ],
        minireto: {
          pregunta: 'Cambia la consulta final (desde `SELECT ship_country, ventas`) por `SELECT * FROM total_pedido`. ¿Cuántas filas salen?',
          respuesta: '**830**, una por pedido. Con una cadena de CTE puedes mirar cualquier paso cambiando solo el final.',
        },
      },
    ],
    erroresTipicos: [
      'Repetir el `WITH` en cada CTE. Se escribe **una vez**; las demás van detrás de una coma.',
      'Olvidar la coma entre dos CTE, o poner una de más antes de la consulta final.',
      'Pedir fuera una columna que la CTE no tiene en su `SELECT`. Suele faltar la que necesitas para el `ON`.',
      'Unir una tabla con varias filas por pedido y sumar después el flete: **se suma repetido** y no hay ningún error que avise. Resume antes, en la CTE.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "CTEs")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=7135s',
      duracion: 'el capítulo empieza en el 1:58:55',
      idioma: 'Inglés',
      nota: 'Usa MySQL; `WITH` se escribe igual en PostgreSQL.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'RRHH quiere saber en qué puestos hay **más de una persona**, para que siempre quede alguien en vacaciones. Mira la tabla. ¿Cuántas filas devuelve esta consulta?',
      datos: ['SELECT Nombre, Posición FROM Empleados ORDER BY Posición'],
      codigo: 'WITH por_puesto AS (\n  SELECT Posición, COUNT(*) AS personas\n  FROM Empleados\n  GROUP BY Posición\n)\nSELECT Posición, personas\nFROM por_puesto\nWHERE personas > 1',
      opciones: [
        { texto: '2', porque: 'La CTE tiene 5 filas, una por puesto. El `WHERE` final deja los que tienen más de una persona: Ventas (3) y Almacén (2).' },
        { texto: '5', porque: 'Esas son las filas de la CTE, una por puesto. Falta aplicar el `WHERE personas > 1` de la consulta final.' },
        { texto: '8', porque: 'Son las filas de la tabla Empleados. La CTE ya las ha agrupado por puesto.' },
        { texto: 'Ninguna: da error, porque el recuento va en un `HAVING`', porque: 'El `HAVING` haría falta **dentro**, con `COUNT(*)`. Fuera, `personas` ya es una columna normal y se filtra con `WHERE`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Vas a preparar un informe con dos cálculos: los pedidos de cada distribuidor (`envios`) y los que llegaron tarde (`retrasos`). ¿Qué esquema está bien escrito?',
      opciones: [
        { texto: '`WITH envios AS (…), retrasos AS (…) SELECT … FROM envios JOIN retrasos ON …`', porque: 'Un solo `WITH`, una coma entre las dos CTE y la consulta final sin coma delante.' },
        { texto: '`WITH envios AS (…), WITH retrasos AS (…) SELECT … FROM envios JOIN retrasos ON …`', porque: 'El `WITH` se escribe una sola vez, delante de la primera CTE.' },
        { texto: '`WITH envios AS (…), retrasos AS (…), SELECT … FROM envios JOIN retrasos ON …`', porque: 'Sobra la última coma: las comas separan CTE, y lo que viene después ya es la consulta final.' },
        { texto: '`WITH envios AS (…), retrasos AS (…)`', porque: 'Falta la consulta final. Las CTE preparan las tablas, pero no enseñan nada.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Ventas quiere conocer el **ticket medio**: cuánto dinero deja de media un pedido. En `order_details` cada fila es un **producto** de un pedido, así que antes hay que sumar las líneas de cada uno. Completa la consulta.',
      plantilla: '[[WITH]] total_pedido AS (\n  SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total\n  FROM order_details\n  GROUP BY [[order_id]]\n)\nSELECT ROUND(AVG([[total]]), 2) AS ticket_medio\nFROM [[total_pedido]]',
      solucion: 'WITH total_pedido AS (\n  SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total\n  FROM order_details\n  GROUP BY order_id\n)\nSELECT ROUND(AVG(total), 2) AS ticket_medio\nFROM total_pedido',
      pistas: [
        'Falta la palabra que abre una CTE, la columna que crea una fila por pedido, la columna de la que se hace la media y el nombre de la tabla temporal.',
        '`WITH` · `order_id` · `total` (el alias de dentro) · `total_pedido` (el nombre que va después de `WITH`).',
      ],
      explicacion: [
        ['WITH total_pedido AS (', 'Se crea la tabla temporal `total_pedido`.'],
        ['  SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total', 'Suma las líneas de cada pedido, con su descuento.'],
        ['  FROM order_details', 'Una fila por producto de cada pedido.'],
        ['  GROUP BY order_id', 'Pasa a una fila por pedido: 830.'],
        [')', 'Fin de la CTE.'],
        ['SELECT ROUND(AVG(total), 2) AS ticket_medio', 'La media de esos 830 totales: **1525.05**.'],
        ['FROM total_pedido', 'La CTE, usada como una tabla.'],
      ],
      errores: [
        'Hacer `AVG(quantity * unit_price * (1 - discount))` directamente: eso es la media por **línea**, no por pedido, y sale mucho más baja.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Marketing diseña un programa de fidelización y necesita saber **cuántas veces compra un cliente**. Con una CTE, cuenta los pedidos de cada cliente (`orders`). Después resume esos recuentos en **una fila** con `minimo`, `media` (2 decimales) y `maximo`.',
      columnas: ['minimo', 'media', 'maximo'],
      solucion: 'WITH pedidos_cliente AS (\n  SELECT customer_id, COUNT(*) AS pedidos\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT MIN(pedidos) AS minimo, ROUND(AVG(pedidos), 2) AS media, MAX(pedidos) AS maximo\nFROM pedidos_cliente',
      tambienValen: [
        'SELECT MIN(n) AS minimo, ROUND(AVG(n), 2) AS media, MAX(n) AS maximo FROM (SELECT COUNT(order_id) AS n FROM orders GROUP BY customer_id) T',
      ],
      pistas: [
        'Primero la CTE: una fila por cliente con su número de pedidos. Compruébala con `SELECT * FROM` y su nombre.',
        '`WITH pedidos_cliente AS (SELECT customer_id, COUNT(*) AS pedidos …)`. La consulta final usa `MIN`, `AVG` y `MAX` sobre `pedidos`.',
      ],
      explicacion: [
        ['WITH pedidos_cliente AS (', 'La tabla temporal.'],
        ['  SELECT customer_id, COUNT(*) AS pedidos', 'Cada cliente y sus pedidos.'],
        ['  FROM orders', 'Una fila por pedido.'],
        ['  GROUP BY customer_id', 'Una fila por cliente: 89.'],
        [')', 'Fin de la CTE.'],
        ['SELECT MIN(pedidos) AS minimo, ROUND(AVG(pedidos), 2) AS media, MAX(pedidos) AS maximo', 'Tres resúmenes de la misma columna: **1**, **9.33** y **31**.'],
        ['FROM pedidos_cliente', 'Con un máximo tan lejos de la media, un único premio "a los 10 pedidos" no motivaría a los más fieles: convendrían varios niveles.'],
      ],
      errores: [
        'Escribir `AVG(COUNT(*))` en una sola consulta: un agregado no puede ir dentro de otro. Por eso hacen falta dos pasos.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'El producto más barato de cada categoría es el que atrae a los clientes nuevos. Si hay otros **casi igual de baratos**, compiten entre ellos. Con una CTE, calcula el precio mínimo de cada categoría (`products`). Después obtén `product_name`, `unit_price` y `diferencia` (lo que cuesta de más que el más barato de **su** categoría, con 2 decimales) de los productos con **menos de 3** de diferencia, **sin** el propio más barato.',
      columnas: ['product_name', 'unit_price', 'diferencia'],
      solucion: 'WITH min_producto AS (\n  SELECT category_id, MIN(unit_price) AS mas_barato\n  FROM products\n  GROUP BY category_id\n)\nSELECT P.product_name, P.unit_price, ROUND((P.unit_price - M.mas_barato)::numeric, 2) AS diferencia\nFROM products P\nJOIN min_producto M\n  ON P.category_id = M.category_id\nWHERE P.unit_price - M.mas_barato < 3\n  AND P.unit_price > M.mas_barato',
      tambienValen: [
        'WITH m AS (SELECT category_id, MIN(unit_price) AS mas_barato FROM products GROUP BY category_id), d AS (SELECT product_name, unit_price, ROUND(CAST(unit_price - mas_barato AS NUMERIC), 2) AS diferencia FROM products P LEFT JOIN m ON P.category_id = m.category_id) SELECT * FROM d WHERE diferencia > 0 AND diferencia < 3 ORDER BY diferencia',
      ],
      pistas: [
        'La CTE tiene una fila por categoría: `category_id` y su precio mínimo. ¿Con qué columna la unes a `products`?',
        'Consulta final: `FROM products P JOIN min_producto M ON P.category_id = M.category_id`. La diferencia es `P.unit_price - M.mas_barato`: tiene que ser menor que 3 y mayor que 0.',
      ],
      explicacion: [
        ['WITH min_producto AS (', 'La tabla temporal.'],
        ['  SELECT category_id, MIN(unit_price) AS mas_barato', 'El precio más bajo de cada categoría. `category_id` hace falta para unir después.'],
        ['  FROM products', 'El catálogo.'],
        ['  GROUP BY category_id', 'Una fila por categoría: 8.'],
        [')', 'Fin de la CTE.'],
        ['SELECT P.product_name, P.unit_price, ROUND((P.unit_price - M.mas_barato)::numeric, 2) AS diferencia', 'El producto, su precio y lo que cuesta de más.'],
        ['FROM products P', 'Otra vez el catálogo, ahora producto a producto.'],
        ['JOIN min_producto M', 'Al lado de cada producto…'],
        ['  ON P.category_id = M.category_id', '…el precio mínimo de **su** categoría.'],
        ['WHERE P.unit_price - M.mas_barato < 3', 'Los que se quedan cerca.'],
        ['  AND P.unit_price > M.mas_barato', 'Fuera el más barato, que tiene diferencia 0. Quedan **3**: Zaanse koeken (0.30), Sir Rodney\'s Scones (0.80) y Tunnbröd (2.00). Los dos primeros son dulces: ahí hay tres productos peleando por el mismo cliente.'],
      ],
      errores: [
        'Olvidar `category_id` en el `SELECT` de la CTE: sin ella no hay forma de hacer el `JOIN`.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Hay categorías que dependen de un solo producto: si falla, se hunde la categoría entera. La primera CTE, `ventas`, suma lo que ha facturado cada producto (`quantity * unit_price * (1 - discount)`, en `order_details`) con su `category_id`; la segunda, `totales`, suma `ventas` por categoría. Obtén `category_id`, `product_name` y `porcentaje` (lo que pesa el producto en su categoría, de 0 a 100 y con 1 decimal) de los productos que pesan **más del 40 %**.',
      columnas: ['category_id', 'product_name', 'porcentaje'],
      solucion: 'WITH ventas AS (\n  SELECT P.category_id, P.product_name,\n    SUM(D.quantity * D.unit_price * (1 - D.discount)) AS facturado\n  FROM order_details D\n  JOIN products P\n    ON D.product_id = P.product_id\n  GROUP BY P.category_id, P.product_name\n),\ntotales AS (\n  SELECT category_id, SUM(facturado) AS total\n  FROM ventas\n  GROUP BY category_id\n)\nSELECT V.category_id, V.product_name,\n  ROUND((V.facturado / T.total * 100)::numeric, 1) AS porcentaje\nFROM ventas V\nJOIN totales T\n  ON V.category_id = T.category_id\nWHERE V.facturado / T.total > 0.4',
      tambienValen: [
        'WITH por_producto AS (SELECT product_id, SUM(quantity * unit_price * (1 - discount)) AS facturado FROM order_details GROUP BY product_id), por_categoria AS (SELECT P.category_id, SUM(V.facturado) AS total FROM por_producto V JOIN products P ON V.product_id = P.product_id GROUP BY P.category_id) SELECT P.category_id, P.product_name, ROUND(CAST(100 * V.facturado / C.total AS NUMERIC), 1) AS porcentaje FROM products P JOIN por_producto V ON P.product_id = V.product_id JOIN por_categoria C ON P.category_id = C.category_id WHERE 100 * V.facturado / C.total > 40 ORDER BY porcentaje DESC',
      ],
      pistas: [
        'Necesitas dos cosas en la misma fila: lo que factura el **producto** (`ventas`) y lo que factura su **categoría** (`totales`). La segunda CTE sale de la primera: `FROM ventas GROUP BY category_id`.',
        'Consulta final: `FROM ventas V JOIN totales T ON V.category_id = T.category_id`. El porcentaje es `V.facturado / T.total * 100`, y el filtro, `V.facturado / T.total > 0.4`.',
      ],
      explicacion: [
        ['WITH ventas AS (', 'Primera CTE: una fila por producto.'],
        ['  SELECT P.category_id, P.product_name,', 'Su categoría y su nombre, que están en `products`.'],
        ['    SUM(D.quantity * D.unit_price * (1 - D.discount)) AS facturado', 'Todo lo que se ha cobrado por él.'],
        ['  FROM order_details D', 'Las líneas de los pedidos.'],
        ['  JOIN products P', 'El catálogo.'],
        ['    ON D.product_id = P.product_id', 'La clave común.'],
        ['  GROUP BY P.category_id, P.product_name', 'Un grupo por producto.'],
        ['),', 'Coma: viene otra CTE.'],
        ['totales AS (', 'Segunda CTE: una fila por categoría.'],
        ['  SELECT category_id, SUM(facturado) AS total', 'Suma los productos de la primera.'],
        ['  FROM ventas', 'Una CTE puede leer de la anterior.'],
        ['  GROUP BY category_id', 'Un grupo por categoría: 8.'],
        [')', 'La última, sin coma.'],
        ['SELECT V.category_id, V.product_name,', 'La categoría y el producto.'],
        ['  ROUND((V.facturado / T.total * 100)::numeric, 1) AS porcentaje', 'La parte entre el todo.'],
        ['FROM ventas V', 'Cada producto…'],
        ['JOIN totales T', '…con el total…'],
        ['  ON V.category_id = T.category_id', '…de **su** categoría.'],
        ['WHERE V.facturado / T.total > 0.4', 'Salen **4**: Côte de Blaye (52.8 % de las bebidas), Thüringer Rostbratwurst (49.3 % de la carne), Gnocchi di nonna Alice (44.5 %) y Manjimup Dried Apples (41.8 %). El segundo, además, ya está retirado: la carne se queda sin la mitad de sus ventas.'],
      ],
      errores: [
        'Usar el precio de `products` en vez del de `order_details`: el del catálogo es el de hoy, no el que pagó el cliente.',
        'Dividir entre las ventas de toda la empresa: mide otra cosa, y ningún producto llegaría al 40 %.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: "Dirección quiere saber en qué países **crece** la empresa. Para comparar lo mismo con lo mismo, usa el primer trimestre (del 1 de enero al 31 de marzo). Con **dos CTE**, cuenta los pedidos de cada `ship_country` en ese periodo de 1997 y en el de 1998 (`orders`). Obtén `ship_country`, `pedidos_1997` y `pedidos_1998` de los países que han hecho **al menos el doble** de pedidos y que ya tenían **5 o más** en 1997.",
      columnas: ['ship_country', 'pedidos_1997', 'pedidos_1998'],
      solucion: "WITH trimestre_1997 AS (\n  SELECT ship_country, COUNT(*) AS pedidos_1997\n  FROM orders\n  WHERE order_date BETWEEN '1997-01-01' AND '1997-03-31'\n  GROUP BY ship_country\n),\ntrimestre_1998 AS (\n  SELECT ship_country, COUNT(*) AS pedidos_1998\n  FROM orders\n  WHERE order_date BETWEEN '1998-01-01' AND '1998-03-31'\n  GROUP BY ship_country\n)\nSELECT A.ship_country, A.pedidos_1997, B.pedidos_1998\nFROM trimestre_1997 A\nJOIN trimestre_1998 B\n  ON A.ship_country = B.ship_country\nWHERE B.pedidos_1998 >= A.pedidos_1997 * 2\n  AND A.pedidos_1997 >= 5",
      tambienValen: [
        "WITH t AS (SELECT ship_country, SUM(CASE WHEN EXTRACT(YEAR FROM order_date) = 1997 THEN 1 ELSE 0 END) AS pedidos_1997, SUM(CASE WHEN EXTRACT(YEAR FROM order_date) = 1998 THEN 1 ELSE 0 END) AS pedidos_1998 FROM orders WHERE EXTRACT(MONTH FROM order_date) <= 3 GROUP BY ship_country) SELECT * FROM t WHERE pedidos_1997 >= 5 AND pedidos_1998 >= 2 * pedidos_1997 ORDER BY ship_country",
      ],
      pistas: [
        'Las dos CTE son casi iguales: solo cambian las fechas y el alias del recuento. Entre una y otra, una coma y ningún `WITH` más.',
        "Filtro de fechas: `order_date BETWEEN '1997-01-01' AND '1997-03-31'`. En la consulta final, une las CTE por `ship_country` y pon `WHERE B.pedidos_1998 >= A.pedidos_1997 * 2 AND A.pedidos_1997 >= 5`.",
      ],
      explicacion: [
        ['WITH trimestre_1997 AS (', 'Primera CTE.'],
        ['  SELECT ship_country, COUNT(*) AS pedidos_1997', 'Los pedidos de cada país.'],
        ['  FROM orders', 'Los pedidos.'],
        ["  WHERE order_date BETWEEN '1997-01-01' AND '1997-03-31'", 'De enero a marzo de 1997.'],
        ['  GROUP BY ship_country', 'Una fila por país.'],
        ['),', 'La coma indica que viene otra CTE.'],
        ['trimestre_1998 AS (', 'Segunda CTE, sin repetir `WITH`.'],
        ['  SELECT ship_country, COUNT(*) AS pedidos_1998', 'Lo mismo, con otro alias.'],
        ['  FROM orders', 'La misma tabla.'],
        ["  WHERE order_date BETWEEN '1998-01-01' AND '1998-03-31'", 'Los mismos meses, un año después.'],
        ['  GROUP BY ship_country', 'Una fila por país.'],
        [')', 'Es la última: sin coma.'],
        ['SELECT A.ship_country, A.pedidos_1997, B.pedidos_1998', 'El antes y el después, uno al lado del otro.'],
        ['FROM trimestre_1997 A', 'La primera tabla temporal…'],
        ['JOIN trimestre_1998 B', '…con la segunda…'],
        ['  ON A.ship_country = B.ship_country', '…por el país.'],
        ['WHERE B.pedidos_1998 >= A.pedidos_1997 * 2', 'Al menos el doble.'],
        ['  AND A.pedidos_1997 >= 5', 'Y con una base razonable: pasar de 1 a 3 pedidos es el triple, pero no dice nada. Quedan **4**: Alemania, Brasil, Estados Unidos y Venezuela.'],
      ],
      errores: [
        'Comparar 1997 entero con 1998 entero: los datos de 1998 se acaban a principios de mayo, y parecería que casi todos los países caen.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Ventas quiere asignar un gestor propio a los clientes que hacen **más del doble de pedidos que la media**. Con una CTE, cuenta los pedidos de cada cliente y **úsala dos veces**: para enseñar los clientes y para calcular la media. Obtén `company_name` (en `customers`) y `pedidos`, de más a menos y, si empatan, por nombre (A → Z).',
      columnas: ['company_name', 'pedidos'],
      ordenImporta: true,
      solucion: 'WITH pedidos_cliente AS (\n  SELECT customer_id, COUNT(*) AS pedidos\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT C.company_name, P.pedidos\nFROM pedidos_cliente P\nJOIN customers C\n  ON P.customer_id = C.customer_id\nWHERE P.pedidos > 2 * (SELECT AVG(pedidos) FROM pedidos_cliente)\nORDER BY P.pedidos DESC, C.company_name',
      tambienValen: [
        'WITH p AS (SELECT C.company_name, COUNT(*) AS pedidos FROM orders O JOIN customers C ON O.customer_id = C.customer_id GROUP BY C.company_name), m AS (SELECT AVG(pedidos) AS media FROM p) SELECT p.company_name, p.pedidos FROM p CROSS JOIN m WHERE p.pedidos > m.media * 2 ORDER BY p.pedidos DESC, p.company_name',
      ],
      pistas: [
        'La CTE es la misma del ejercicio 4. En la consulta final, la media sale de otra lectura de la **misma** CTE.',
        '`WHERE P.pedidos > 2 * (SELECT AVG(pedidos) FROM pedidos_cliente)`. Para el nombre, un `JOIN` con `customers`.',
      ],
      explicacion: [
        ['WITH pedidos_cliente AS (', 'La tabla temporal.'],
        ['  SELECT customer_id, COUNT(*) AS pedidos', 'Los pedidos de cada cliente.'],
        ['  FROM orders', 'Los pedidos.'],
        ['  GROUP BY customer_id', 'Una fila por cliente.'],
        [')', 'Fin de la CTE.'],
        ['SELECT C.company_name, P.pedidos', 'El nombre y cuántos lleva.'],
        ['FROM pedidos_cliente P', '**Primer uso** de la CTE: la lista de clientes.'],
        ['JOIN customers C', 'Para tener el nombre.'],
        ['  ON P.customer_id = C.customer_id', 'La clave común.'],
        ['WHERE P.pedidos > 2 * (SELECT AVG(pedidos) FROM pedidos_cliente)', '**Segundo uso**: la media, 9.33. El doble es 18.65.'],
        ['ORDER BY P.pedidos DESC, C.company_name', 'Salen **5**: Save-a-lot Markets (31), Ernst Handel (30), QUICK-Stop (28), y Folk och fä HB y Hungry Owl All-Night Grocers, con 19.'],
      ],
      errores: [
        'Escribir `WHERE pedidos > 2 * AVG(pedidos)`: un agregado no puede ir suelto en el `WHERE`. Lo calcula una subconsulta que lee la CTE.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Compras va a renegociar el contrato con los distribuidores y quiere ver los envíos y los retrasos de cada uno. La consulta da error: ejecútala, lee el mensaje y corrígela. ¿Qué columnas tiene la tabla `envios_distribuidor`? ¿Y cuál le hace falta al `ON`?',
      codigoConError: 'WITH envios_distribuidor AS (\n  SELECT COUNT(*) AS envios,\n    SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END) AS retrasos\n  FROM orders\n  GROUP BY ship_via\n)\nSELECT S.company_name, E.envios, E.retrasos\nFROM shippers S\nJOIN envios_distribuidor E\n  ON S.shipper_id = E.ship_via',
      solucion: 'WITH envios_distribuidor AS (\n  SELECT ship_via, COUNT(*) AS envios,\n    SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END) AS retrasos\n  FROM orders\n  GROUP BY ship_via\n)\nSELECT S.company_name, E.envios, E.retrasos\nFROM shippers S\nJOIN envios_distribuidor E\n  ON S.shipper_id = E.ship_via',
      pistas: [
        'Pon al final `SELECT * FROM envios_distribuidor` en lugar de la consulta final. ¿Se sabe de qué distribuidor es cada fila?',
        'Agrupar por una columna no hace que salga en el resultado: además tiene que estar en el `SELECT` de la CTE.',
      ],
      explicacion: [
        ['WITH envios_distribuidor AS (', 'La tabla temporal.'],
        ['  SELECT ship_via, COUNT(*) AS envios,', 'Faltaba **`ship_via`**: el id del distribuidor.'],
        ['    SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END) AS retrasos', 'Suma un 1 por cada envío tardío.'],
        ['  FROM orders', 'Los pedidos.'],
        ['  GROUP BY ship_via', 'Una fila por distribuidor.'],
        [')', 'Fin de la CTE.'],
        ['SELECT S.company_name, E.envios, E.retrasos', 'Lo que verá compras.'],
        ['FROM shippers S', 'Los distribuidores.'],
        ['JOIN envios_distribuidor E', 'Unidos a la tabla temporal…'],
        ['  ON S.shipper_id = E.ship_via', '…por el id, que ahora sí existe. United Package tiene 16 retrasos de 326 envíos; Speedy Express, 12 de 249; y Federal Shipping, 9 de 255. En proporción, el mejor es Federal Shipping (3.5 %, frente a casi un 5 %).'],
      ],
      errores: [
        'Quitar el `ON` para que no dé error: entonces cada distribuidor se juntaría con los números de todos.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'El responsable de **España** compara las ventas con lo que se gasta en transporte (`freight`). La consulta no da error y las ventas están bien, pero para Bólido Comidas preparadas sale un flete de **444.10**, y las facturas del transportista suman **191.17**. Mira sus tres pedidos: ¿cuántas veces se está sumando cada flete? Corrígela.',
      datos: ["SELECT O.order_id, O.freight, COUNT(*) AS lineas_del_pedido FROM orders O JOIN order_details D ON O.order_id = D.order_id WHERE O.customer_id = 'BOLID' GROUP BY O.order_id ORDER BY O.order_id"],
      codigoConError: "WITH total_pedido AS (\n  SELECT order_id, quantity * unit_price * (1 - discount) AS total\n  FROM order_details\n)\nSELECT C.company_name,\n  ROUND(SUM(T.total)::numeric, 2) AS ventas,\n  ROUND(SUM(O.freight)::numeric, 2) AS flete\nFROM orders O\nJOIN total_pedido T\n  ON O.order_id = T.order_id\nJOIN customers C\n  ON O.customer_id = C.customer_id\nWHERE C.country = 'Spain'\nGROUP BY C.company_name",
      solucion: "WITH total_pedido AS (\n  SELECT order_id, SUM(quantity * unit_price * (1 - discount)) AS total\n  FROM order_details\n  GROUP BY order_id\n)\nSELECT C.company_name,\n  ROUND(SUM(T.total)::numeric, 2) AS ventas,\n  ROUND(SUM(O.freight)::numeric, 2) AS flete\nFROM orders O\nJOIN total_pedido T\n  ON O.order_id = T.order_id\nJOIN customers C\n  ON O.customer_id = C.customer_id\nWHERE C.country = 'Spain'\nGROUP BY C.company_name",
      tambienValen: [
        "WITH total_pedido AS (SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total FROM order_details GROUP BY order_id) SELECT C.company_name, SUM(T.total) AS ventas, ROUND(SUM(O.freight::numeric), 2) AS flete FROM orders O JOIN total_pedido T ON O.order_id = T.order_id JOIN customers C ON O.customer_id = C.customer_id WHERE C.country = 'Spain' GROUP BY C.company_name",
      ],
      pistas: [
        'La CTE se llama `total_pedido`, pero ¿tiene una fila por pedido, o una por cada producto del pedido? Míralo con `SELECT * FROM total_pedido`.',
        'La CTE tiene que quedar con **una fila por pedido** antes del `JOIN`: súmale los importes y agrupa por `order_id`.',
      ],
      explicacion: [
        ['WITH total_pedido AS (', 'La tabla temporal.'],
        ['  SELECT order_id, SUM(quantity * unit_price * (1 - discount)) AS total', 'Ahora con `SUM`: el total del pedido, no el de cada línea.'],
        ['  FROM order_details', 'Una fila por producto.'],
        ['  GROUP BY order_id', '**Lo que faltaba:** deja una sola fila por pedido.'],
        [')', 'Fin de la CTE.'],
        ['SELECT C.company_name,', 'El cliente.'],
        ['  ROUND(SUM(T.total)::numeric, 2) AS ventas,', 'Salía bien antes y sale bien ahora.'],
        ['  ROUND(SUM(O.freight)::numeric, 2) AS flete', 'Cada flete se suma **una vez**. Antes, un pedido con 3 productos lo sumaba 3 veces.'],
        ['FROM orders O', 'Una fila por pedido.'],
        ['JOIN total_pedido T', 'Una fila por pedido con otra igual: no se repite nada.'],
        ['  ON O.order_id = T.order_id', 'La clave común.'],
        ['JOIN customers C', 'Para el nombre y el país.'],
        ['  ON O.customer_id = C.customer_id', 'La clave común.'],
        ["WHERE C.country = 'Spain'", 'Solo España.'],
        ['GROUP BY C.company_name', 'Salen 4 clientes. En el que más compra, Godos Cocina Típica, el flete baja de 1701.56 a **568.27**: con el dato malo, parecía el triple de caro de servir.'],
      ],
      errores: [
        'Probar con `SUM(DISTINCT O.freight)`: aquí daría lo mismo, pero si dos pedidos tuvieran el mismo flete, uno desaparecería.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Los pedidos no paran de subir y dirección está encantada: cree que el equipo comercial **no deja de traer clientes nuevos**, y quiere premiarlo. Antes, te pide un cuadro **mes a mes** para comprobarlo.',
      enunciado: 'Obtén una fila por **año y mes** de `order_date`, en orden cronológico, con: `anio`, `mes` (número), `total_pedidos`, `clientes` (los **distintos** que compraron ese mes), `nuevos` (los que hicieron ese mes **su primer pedido**; **0** si no hay ninguno) y `pct_nuevos` (los nuevos entre los clientes del mes, de 0 a 100 y con 2 decimales).',
      columnas: ['anio', 'mes', 'total_pedidos', 'clientes', 'nuevos', 'pct_nuevos'],
      ordenImporta: true,
      solucion: 'WITH totales AS (\n  SELECT EXTRACT(YEAR FROM order_date) AS anio, EXTRACT(MONTH FROM order_date) AS mes,\n    COUNT(*) AS total_pedidos, COUNT(DISTINCT customer_id) AS clientes\n  FROM orders\n  GROUP BY anio, mes\n),\nprimer_pedido AS (\n  SELECT customer_id, MIN(order_date) AS fecha\n  FROM orders\n  GROUP BY customer_id\n),\nnuevos_mes AS (\n  SELECT EXTRACT(YEAR FROM fecha) AS anio, EXTRACT(MONTH FROM fecha) AS mes,\n    COUNT(*) AS nuevos\n  FROM primer_pedido\n  GROUP BY anio, mes\n)\nSELECT T.anio, T.mes, T.total_pedidos, T.clientes,\n  COALESCE(N.nuevos, 0) AS nuevos,\n  ROUND(COALESCE(N.nuevos, 0) * 100.0 / T.clientes, 2) AS pct_nuevos\nFROM totales T\nLEFT JOIN nuevos_mes N\n  ON T.anio = N.anio AND T.mes = N.mes\nORDER BY T.anio, T.mes',
      tambienValen: [
        "WITH p AS (SELECT customer_id, MIN(order_date) AS primera FROM orders GROUP BY customer_id) SELECT DATE_PART('year', O.order_date) AS anio, DATE_PART('month', O.order_date) AS mes, COUNT(*) AS total_pedidos, COUNT(DISTINCT O.customer_id) AS clientes, COUNT(DISTINCT CASE WHEN O.order_date = p.primera THEN O.customer_id END) AS nuevos, ROUND(COUNT(DISTINCT CASE WHEN O.order_date = p.primera THEN O.customer_id END) * 100.0 / COUNT(DISTINCT O.customer_id), 2) AS pct_nuevos FROM orders O JOIN p ON O.customer_id = p.customer_id GROUP BY 1, 2 ORDER BY 1, 2",
      ],
      pistas: [
        'Tres CTE: una con los totales de cada año y mes; otra con la fecha del **primer** pedido de cada cliente (`MIN(order_date)`); y otra que cuente cuántas de esas fechas caen en cada mes. Al final, un `LEFT JOIN` por **las dos** columnas: año y mes.',
        'La tercera sale de la segunda: `SELECT EXTRACT(YEAR FROM fecha) AS anio, EXTRACT(MONTH FROM fecha) AS mes, COUNT(*) AS nuevos FROM primer_pedido GROUP BY anio, mes`. Fuera: `COALESCE(N.nuevos, 0)`, y multiplica por `100.0` antes de dividir, para no perder los decimales.',
      ],
      explicacion: [
        ['WITH totales AS (', 'Primera CTE: el volumen de cada mes.'],
        ['  SELECT EXTRACT(YEAR FROM order_date) AS anio, EXTRACT(MONTH FROM order_date) AS mes,', 'Año y mes por separado: enero de 1997 y enero de 1998 no se pueden mezclar.'],
        ['    COUNT(*) AS total_pedidos, COUNT(DISTINCT customer_id) AS clientes', 'Cuántos pedidos y cuántos clientes distintos.'],
        ['  FROM orders', 'Los pedidos.'],
        ['  GROUP BY anio, mes', 'Una fila por mes: 23.'],
        ['),', 'Coma: viene otra CTE.'],
        ['primer_pedido AS (', 'Segunda CTE: cuándo empezó cada cliente.'],
        ['  SELECT customer_id, MIN(order_date) AS fecha', 'Su fecha más antigua.'],
        ['  FROM orders', 'La misma tabla.'],
        ['  GROUP BY customer_id', 'Una fila por cliente: 89.'],
        ['),', 'Coma: viene otra más.'],
        ['nuevos_mes AS (', 'Tercera CTE: cuántos empezaron en cada mes.'],
        ['  SELECT EXTRACT(YEAR FROM fecha) AS anio, EXTRACT(MONTH FROM fecha) AS mes,', 'Las mismas dos columnas, para poder unirlas.'],
        ['    COUNT(*) AS nuevos', 'Cada fila es un cliente nuevo.'],
        ['  FROM primer_pedido', 'Lee de la CTE anterior.'],
        ['  GROUP BY anio, mes', 'Solo aparecen los meses con algún cliente nuevo.'],
        [')', 'La última, sin coma.'],
        ['SELECT T.anio, T.mes, T.total_pedidos, T.clientes,', 'El mes y su volumen.'],
        ['  COALESCE(N.nuevos, 0) AS nuevos,', 'Un 0 en los meses que no están en `nuevos_mes`.'],
        ['  ROUND(COALESCE(N.nuevos, 0) * 100.0 / T.clientes, 2) AS pct_nuevos', 'El `100.0` con decimales evita la división entera.'],
        ['FROM totales T', 'La que tiene **todos** los meses va primero.'],
        ['LEFT JOIN nuevos_mes N', 'Así no se pierde ninguno.'],
        ['  ON T.anio = N.anio AND T.mes = N.mes', 'Se unen por año **y** mes.'],
        ['ORDER BY T.anio, T.mes', 'Los pedidos pasan de 22 a 74 al mes, pero en todo 1998 solo llega **un** cliente nuevo, en enero. **Qué le dirías a dirección:** que la empresa crece porque los clientes de siempre compran más, no porque lleguen otros. Los primeros meses no cuentan: ahí todos parecen nuevos porque la tabla empieza en julio de 1996.'],
      ],
      errores: [
        'Unir solo por el mes: enero de 1997 se junta también con enero de 1998, y salen filas de más con números mezclados.',
        'Usar `JOIN` en vez de `LEFT JOIN`: desaparecen los 6 meses sin clientes nuevos.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Un inversor estudia entrar en la empresa. Una de sus primeras preguntas es: "¿Qué pasa si se van vuestros mejores clientes?". Si unos pocos concentran casi todas las ventas, el riesgo es alto y ofrecerá menos dinero. Finanzas necesita **un solo número** para contestar.',
      enunciado: 'Calcula qué porcentaje de las ventas totales viene de los **10 clientes que más compran**. Devuelve una fila con `porcentaje_top10` (de 0 a 100, con 1 decimal). El importe de cada línea de `order_details` es `quantity * unit_price * (1 - discount)`, y `orders` dice de qué cliente es cada pedido.',
      columnas: ['porcentaje_top10'],
      solucion: 'WITH ventas_cliente AS (\n  SELECT O.customer_id, SUM(D.quantity * D.unit_price * (1 - D.discount)) AS ventas\n  FROM orders O\n  JOIN order_details D\n    ON O.order_id = D.order_id\n  GROUP BY O.customer_id\n),\ntop10 AS (\n  SELECT customer_id, ventas\n  FROM ventas_cliente\n  ORDER BY ventas DESC\n  LIMIT 10\n)\nSELECT ROUND((SUM(ventas) * 100 / (SELECT SUM(ventas) FROM ventas_cliente))::numeric, 1) AS porcentaje_top10\nFROM top10',
      tambienValen: [
        'WITH total_pedido AS (SELECT order_id, ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total FROM order_details GROUP BY order_id), v AS (SELECT O.customer_id, SUM(T.total) AS ventas FROM orders O JOIN total_pedido T ON O.order_id = T.order_id GROUP BY O.customer_id), a AS (SELECT SUM(ventas) AS s FROM (SELECT ventas FROM v ORDER BY ventas DESC LIMIT 10) X), b AS (SELECT SUM(ventas) AS s FROM v) SELECT ROUND(a.s / b.s * 100, 1) AS porcentaje_top10 FROM a CROSS JOIN b',
      ],
      pistas: [
        'Tres pasos: 1) las ventas de cada cliente; 2) una segunda CTE que lea la primera y se quede con los 10 mayores; 3) dividir la suma de esos 10 entre la suma de todos.',
        'Segunda CTE: `SELECT … FROM ventas_cliente ORDER BY ventas DESC LIMIT 10`. En la consulta final, el total general es `(SELECT SUM(ventas) FROM ventas_cliente)`. Antes de `ROUND`, convierte con `::numeric`.',
      ],
      explicacion: [
        ['WITH ventas_cliente AS (', 'Paso 1.'],
        ['  SELECT O.customer_id, SUM(D.quantity * D.unit_price * (1 - D.discount)) AS ventas', 'Lo que ha comprado cada cliente.'],
        ['  FROM orders O', 'Dice de quién es cada pedido.'],
        ['  JOIN order_details D', 'Tiene los importes. Aquí las líneas repiten el pedido, pero no importa: solo se suman importes de línea.'],
        ['    ON O.order_id = D.order_id', 'La clave común.'],
        ['  GROUP BY O.customer_id', 'Una fila por cliente: 89.'],
        ['),', 'Coma: viene otra CTE.'],
        ['top10 AS (', 'Paso 2.'],
        ['  SELECT customer_id, ventas', 'Las mismas columnas.'],
        ['  FROM ventas_cliente', 'Lee la CTE anterior.'],
        ['  ORDER BY ventas DESC', 'Los que más compran, primero.'],
        ['  LIMIT 10', 'Se queda con 10.'],
        [')', 'La última, sin coma.'],
        ['SELECT ROUND((SUM(ventas) * 100 / (SELECT SUM(ventas) FROM ventas_cliente))::numeric, 1) AS porcentaje_top10', 'Paso 3: la suma de los 10 entre la suma de todos.'],
        ['FROM top10', 'Da **45.0**. **Qué le dirías al inversor:** 10 de los 89 clientes, uno de cada nueve, suponen casi la mitad de las ventas. Es un riesgo real, y conviene enseñarle también qué se hace para conservarlos.'],
      ],
      errores: [
        'Poner el `LIMIT 10` en la consulta final: se aplica **después** de sumar, así que no recorta los clientes y sale 100.',
        'Dividir entre las ventas de `top10` en vez de las de `ventas_cliente`: también sale 100.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'CTE = subconsulta **con nombre**, escrita antes: `WITH nombre AS (SELECT …) SELECT … FROM nombre`.',
      'Es temporal: solo existe en esa consulta. Siempre acaba con un `SELECT` final.',
      'Varias: **un** `WITH` y **comas** entre ellas: `WITH a AS (…), b AS (…) SELECT …`. Tras la última, sin coma.',
      'Encadenar: `b` puede leer `a` si `a` está **escrita antes**.',
      'Fuera solo existen las columnas del `SELECT` de la CTE. Incluye la que necesites para el `ON`.',
      'Usarla dos veces: `WHERE n > (SELECT AVG(n) FROM nombre)`.',
      'Resume a **una fila por pedido** antes de unir, o sumarás el flete repetido.',
      '`LEFT JOIN` + `COALESCE(x, 0)`: conserva todas las filas y cambia los `NULL` por 0.',
    ],
    codigo: 'WITH pedidos_cliente AS (\n  SELECT customer_id, COUNT(*) AS pedidos\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT customer_id, pedidos\nFROM pedidos_cliente\nWHERE pedidos > (SELECT AVG(pedidos) FROM pedidos_cliente)',
  },

  test: [
    {
      pregunta: '¿Qué ocurre con una CTE cuando la consulta termina?',
      opciones: [
        'Desaparece: solo existe durante esa consulta',
        'Se guarda como una tabla nueva de la base de datos',
        'Queda disponible hasta que cierras el programa',
        'Sustituye a la tabla original',
      ],
      correcta: 0,
      explicacion: 'Es una tabla temporal que solo vale para su consulta. Si la necesitas en otra, tienes que volver a escribirla.',
    },
    {
      pregunta: 'Mira los envíos de cada distribuidor. ¿Qué número devuelve esta consulta?',
      datos: ['SELECT ship_via, COUNT(*) AS total FROM orders GROUP BY ship_via ORDER BY ship_via'],
      codigoPregunta: 'WITH envios AS (\n  SELECT ship_via, COUNT(*) AS total\n  FROM orders\n  GROUP BY ship_via\n)\nSELECT COUNT(*)\nFROM envios\nWHERE total > 250',
      opciones: ['2', '3', '581', '830'],
      correcta: 0,
      explicacion: 'La CTE tiene 3 filas, una por distribuidor. El `WHERE` deja las que pasan de 250 (326 y 255) y `COUNT(*)` cuenta **esas filas**: 2. Para sumar los envíos haría falta `SUM(total)`, que da 581.',
    },
    {
      pregunta: 'Tienes `WITH a AS (…), b AS (…)`. ¿Qué puede leer cada una?',
      opciones: [
        '`b` puede leer `a`, pero `a` no puede leer `b`',
        '`a` puede leer `b`, pero `b` no puede leer `a`',
        'Las dos pueden leerse entre sí',
        'Ninguna: solo la consulta final puede leer las CTE',
      ],
      correcta: 0,
      explicacion: 'Una CTE solo conoce las que están escritas antes. Por eso los pasos se escriben en el orden en que se calculan.',
    },
    {
      pregunta: '¿En qué caso compensa más una CTE que una subconsulta?',
      opciones: [
        'Cuando usas el mismo resultado intermedio dos veces',
        'Cuando comparas con una única media en el WHERE',
        'Cuando la consulta solo lee una tabla y la ordena',
        'Cuando quieres guardar el resultado para mañana',
      ],
      correcta: 0,
      explicacion: 'Con la CTE escribes el cálculo una vez y lo usas las que quieras. Para comparar con una sola media basta una subconsulta, y ninguna de las dos guarda nada.',
    },
    {
      pregunta: 'Unes `orders` (una fila por pedido) con `order_details` (una fila por producto) y haces `SUM(freight)`. ¿Qué pasa?',
      opciones: [
        'El flete de cada pedido se suma tantas veces como productos lleva',
        'Sale bien: el JOIN no repite filas',
        'PostgreSQL da un error de columna repetida',
        'Solo se suma el flete de los pedidos con un producto',
      ],
      correcta: 0,
      explicacion: 'El `JOIN` repite la fila del pedido en cada uno de sus productos, y el flete con ella. No hay error que avise. Solución: resumir `order_details` a una fila por pedido en una CTE y unir después.',
    },
  ],
};
