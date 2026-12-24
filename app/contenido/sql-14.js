// Tema SQL-14 · Funciones de ventana: totales, acumulados, LAG y LEAD (y FIRST_VALUE / LAST_VALUE)
// Orden del tema: total del grupo en cada fila → acumulado (ORDER BY dentro del OVER) → fila anterior y siguiente → primer y último valor.
// Los ejemplos usan la tabla Ordenes (base 'ordenes'); los ejercicios, Northwind.
// Los importes salen de columnas `real`: donde el redondeo podría cambiar el resultado, el enunciado dice cuándo se redondea,
// y los ejercicios con céntimos usan los pedidos de España, donde todas las formas de calcular dan lo mismo.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: '¿Cuánto llevamos vendido **este año**? ¿Hemos crecido respecto al **mes pasado**? ¿Qué parte del pedido se lleva cada producto? Son las tres preguntas de cualquier informe de ventas, y las tres necesitan comparar una fila **con otras**. Con las funciones de ventana lo haces sin perder el detalle y sin montar una CTE para cada total.',

  explicacion: {
    bullets: [
      'Ya conoces el `OVER( … )` de los rankings. Aquí es el mismo, pero con `SUM`, `AVG`, `COUNT`, `MAX` o `MIN` delante.',
      '**Total del grupo en cada fila:** `SUM(importe) OVER(PARTITION BY ciudad)`. No se pierde ninguna fila.',
      'Con ese total al lado, el **porcentaje** sale con una división. Te ahorras la CTE y el `JOIN`.',
      '`OVER()` con los paréntesis **vacíos**: el total de toda la tabla.',
      '**Acumulado:** añade `ORDER BY` dentro del `OVER`. Cada fila suma lo suyo y **todo lo anterior**.',
      'Con `PARTITION BY` el acumulado **vuelve a empezar** en cada grupo: en cada ciudad, en cada año…',
      '`LAG(columna)` trae el valor de la fila **anterior**, y `LEAD(columna)`, el de la **siguiente**.',
      'La primera fila no tiene anterior: `LAG` da `NULL`. Si prefieres un 0, `LAG(importe, 1, 0)`.',
    ],
    sintaxis: [
      { codigo: 'SELECT cliente, orden_fecha, importe,', nota: 'Las columnas de siempre, una fila por pedido.' },
      { codigo: '  SUM(importe)', nota: 'Qué se calcula. Puede ser también `AVG`, `COUNT`, `MAX`, `LAG`…' },
      { codigo: '  OVER(', nota: 'Abre la ventana: con qué filas se calcula.' },
      { codigo: '    PARTITION BY ciudad', nota: 'Solo con las filas de la misma ciudad. Es opcional.' },
      { codigo: '    ORDER BY orden_fecha', nota: 'Desde la primera fecha **hasta esta fila**: por eso acumula. Si lo quitas, sale el total de la ciudad.' },
      { codigo: '  ) AS acumulado', nota: 'Cierra la ventana y pone nombre a la columna.' },
      { codigo: 'FROM Ordenes', nota: 'La tabla.' },
    ],
    operadoresTitulo: 'Qué sale en los tres primeros pedidos de Valencia: 800, 1600 y 300 (el cuarto, otro de 300)',
    operadoresColumnas: ['Función', 'Qué pone en cada fila'],
    operadores: [
      { op: 'SUM', significa: 'Sin `ORDER BY`: el **total** de Valencia en todas las filas. Para porcentajes.', ejemplo: '3000, 3000, 3000' },
      { op: 'SUM + ORDER BY', significa: 'El **acumulado** hasta esa fila. Para las ventas en lo que va de año.', ejemplo: '800, 2400, 2700' },
      { op: 'LAG', significa: 'El valor de la fila **anterior**. Para el crecimiento frente al mes pasado.', ejemplo: 'NULL, 800, 1600' },
      { op: 'LEAD', significa: 'El valor de la fila **siguiente**. Para saber qué hizo el cliente después.', ejemplo: '1600, 300, 300' },
      { op: 'FIRST_VALUE', significa: 'El **primer** valor del grupo. Para la primera compra.', ejemplo: '800, 800, 800' },
      { op: 'LAST_VALUE', significa: 'El último valor… **hasta esa fila**. Tiene trampa: mira el ejemplo 4.', ejemplo: '800, 1600, 300' },
    ],
    ejemplos: [
      {
        titulo: 'El total de la ciudad al lado de cada pedido',
        base: 'ordenes',
        sql: 'SELECT cliente, ciudad, importe,\n  SUM(importe) OVER(PARTITION BY ciudad) AS total_ciudad,\n  ROUND(100.0 * importe / SUM(importe) OVER(PARTITION BY ciudad), 1) AS porcentaje\nFROM Ordenes\nORDER BY ciudad, importe DESC',
        comentarios: [
          'Siguen saliendo las **10 filas**. El total se repite: 4400 en las de Bilbao y 3000 en las de Valencia.',
          'La última columna divide el pedido entre ese total: el de Teo Barrios es el **53.3 %** de Valencia él solo.',
          'El `100.0` lleva decimal a propósito. Entre dos números enteros, PostgreSQL divide **sin decimales**: con `100` saldría 53.0 en vez de 53.3.',
        ],
        minireto: {
          pregunta: 'En las dos ventanas, borra `PARTITION BY ciudad` y deja `OVER()`. ¿Qué total saldrá?',
          respuesta: '**7400** en todas las filas: el de toda la tabla. Ahora el porcentaje de cada pedido es sobre las dos ciudades juntas.',
        },
      },
      {
        titulo: 'El acumulado: un ORDER BY dentro del OVER',
        base: 'ordenes',
        sql: 'SELECT ciudad, orden_fecha, cliente, importe,\n  SUM(importe) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS acumulado\nFROM Ordenes\nORDER BY ciudad, orden_fecha',
        comentarios: [
          'Bilbao empieza en 400. Después, 400 + 900 = **1300**; luego + 600 = **1900**, y así hasta 4400.',
          'Al llegar a Valencia vuelve a empezar, en 800: es el `PARTITION BY`.',
          'La última fila de cada ciudad tiene el total de esa ciudad.',
        ],
        minireto: {
          pregunta: 'Cambia `SUM(importe)` por `COUNT(*)`. ¿Qué te dice ahora la columna?',
          respuesta: 'Por qué número de pedido va cada ciudad: 1, 2, 3… hasta **6** en Bilbao y **4** en Valencia.',
        },
      },
      {
        titulo: 'La fila anterior y la siguiente: LAG y LEAD',
        base: 'ordenes',
        sql: 'SELECT ciudad, orden_fecha, cliente, importe,\n  LAG(importe) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS anterior,\n  LEAD(importe) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS siguiente,\n  importe - LAG(importe) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS cambio\nFROM Ordenes\nORDER BY ciudad, orden_fecha',
        comentarios: [
          'Mira a Irene Zubia: el anterior de Bilbao fue de 400 y el siguiente, de 600.',
          '`cambio` resta los dos: su pedido es **500** más alto que el anterior.',
          'El primero de cada ciudad no tiene anterior y el último no tiene siguiente: sale `NULL`. Y un número menos `NULL` también es `NULL`.',
        ],
        minireto: {
          pregunta: 'En la columna `anterior`, escribe `LAG(importe, 1, 0)`. ¿Qué cambia?',
          respuesta: 'Solo la primera fila de cada ciudad: pone **0** en vez de `NULL`. El 1 es cuántas filas mira hacia atrás; el 0, lo que pone si no hay ninguna.',
        },
      },
      {
        titulo: 'El primero y el último de cada grupo, y la trampa de LAST_VALUE',
        base: 'ordenes',
        sql: 'SELECT ciudad, orden_fecha, cliente,\n  FIRST_VALUE(cliente) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS primero,\n  LAST_VALUE(cliente) OVER(PARTITION BY ciudad ORDER BY orden_fecha) AS ultimo_mal,\n  FIRST_VALUE(cliente) OVER(PARTITION BY ciudad ORDER BY orden_fecha DESC) AS ultimo\nFROM Ordenes\nORDER BY ciudad, orden_fecha',
        comentarios: [
          '`primero` funciona como esperas: Aitor Lasa en todas las filas de Bilbao.',
          '`ultimo_mal` repite el cliente **de la propia fila**. Con `ORDER BY`, la ventana llega solo hasta ahí, igual que en el acumulado.',
          'El arreglo fácil: dar la vuelta al orden con `DESC` y pedir el **primero**. Nora Etxea en Bilbao y Julia Ferri en Valencia.',
        ],
        minireto: {
          pregunta: 'Si solo quisieras la **fecha** del último pedido, ¿qué función más sencilla podrías usar?',
          respuesta: '`MAX(orden_fecha) OVER(PARTITION BY ciudad)`, sin `ORDER BY`. `FIRST_VALUE` hace falta cuando quieres **otra** columna de esa fila, como el cliente.',
        },
      },
    ],
    erroresTipicos: [
      'Dejar un `ORDER BY` dentro del `OVER` cuando quieres el **total** del grupo: sale un acumulado, sin ningún error que avise.',
      'Olvidar el `PARTITION BY` con `LAG`: el primer pedido de un cliente se compara con el último de **otro** cliente.',
      'Acumular por fecha cuando hay dos filas con la **misma** fecha: las dos salen con el mismo acumulado. Añade otra columna para desempatar.',
      'Filtrar por el resultado en el `WHERE`. Como en los rankings, primero se calcula en una **CTE** y se filtra fuera.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Window Functions")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=6358s',
      duracion: '13 min (1:45:58 - 1:58:55)',
      idioma: 'Inglés',
      nota: 'Es el mismo capítulo del tema anterior: aquí te interesa la parte de los totales y los acumulados. Usa MySQL; las funciones de ventana se escriben igual en PostgreSQL.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'ordenes',
      enunciado: 'El responsable de Valencia quiere saber en qué pedido pasó de los 2500 € vendidos. Mira la tabla y la consulta. ¿Qué `acumulado` sale en la fila de **Omar Vives**?',
      datos: ["SELECT orden_fecha, cliente, importe FROM Ordenes WHERE ciudad = 'Valencia' ORDER BY orden_fecha"],
      codigo: "SELECT orden_fecha, cliente, importe,\n  SUM(importe) OVER(ORDER BY orden_fecha) AS acumulado\nFROM Ordenes\nWHERE ciudad = 'Valencia'",
      opciones: [
        { texto: '2700', porque: 'Su pedido más todos los anteriores: 800 + 1600 + 300. Con el suyo, Valencia pasa de los 2500.' },
        { texto: '3000', porque: 'Es el total de Valencia. Saldría en todas las filas si la ventana no tuviera `ORDER BY`; aquí solo sale en la última.' },
        { texto: '300', porque: 'Es solo su pedido. El `SUM` con `ORDER BY` suma también los que van antes.' },
        { texto: '1900', porque: 'Suma el suyo y el anterior, pero falta el primero: el acumulado empieza siempre en la **primera** fila.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una tabla tiene una fila por mes, con `anio`, `mes` y `ventas`. En **diciembre de 1996** se vendieron 45240 y en **enero de 1997**, 61258. Alguien calcula el mes anterior con `LAG(ventas) OVER(PARTITION BY anio ORDER BY mes)`. ¿Qué sale en la fila de **enero de 1997**?',
      opciones: [
        { texto: '`NULL`', porque: 'El `PARTITION BY anio` separa los años, y enero es la primera fila del suyo: no tiene anterior. Para comparar con diciembre: `OVER(ORDER BY anio, mes)`, sin partición.' },
        { texto: '45240', porque: 'Es lo que querría quien lee el informe, pero diciembre está en **otra** partición y `LAG` no puede verlo.' },
        { texto: '0', porque: '`LAG` no inventa un cero. Solo saldría si lo pides: `LAG(ventas, 1, 0)`.' },
        { texto: '61258', porque: 'Es el valor de la propia fila. `LAG` mira la anterior.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'El equipo de precios quiere ver si un producto es caro **para lo que es normal** en su categoría.',
      enunciado: 'Pon al lado de cada producto de `products` el precio medio de **su** categoría. Completa la consulta.',
      plantilla: 'SELECT product_name, category_id, unit_price,\n  ROUND([[AVG]](unit_price) [[OVER]]([[PARTITION BY]] category_id)::numeric, 2) AS media_categoria\nFROM products',
      solucion: 'SELECT product_name, category_id, unit_price,\n  ROUND(AVG(unit_price) OVER(PARTITION BY category_id)::numeric, 2) AS media_categoria\nFROM products',
      pistas: [
        'Van, por orden: la función de la media, la palabra que abre la ventana y lo que separa a cada categoría.',
        'El último hueco son **dos palabras**. No hay `ORDER BY`, porque se pide la media de **toda** la categoría.',
      ],
      explicacion: [
        ['SELECT product_name, category_id, unit_price,', 'El producto, su categoría y su precio.'],
        ['  ROUND(AVG(unit_price) OVER(PARTITION BY category_id)::numeric, 2) AS media_categoria', 'La media de su categoría. El `::numeric` va **después** del `OVER( … )`, porque convierte el resultado entero de la ventana.'],
        ['FROM products', 'Salen los 77 productos. En bebidas la media es 37.98, pero solo dos cuestan más que eso: Côte de Blaye (263.5) tira de ella hacia arriba.'],
      ],
      errores: [
        'Añadir `ORDER BY unit_price` dentro del `OVER`: sería la media **hasta ese producto**, y cambiaría de una fila a otra dentro de la misma categoría.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Un proveedor baja el precio de un producto cuando se han vendido **1000 unidades**. Compras necesita saber con qué pedido se llega a esa cifra.',
      enunciado: 'Une `order_details` con `orders` y obtén `product_id`, `order_id`, `order_date` y `acumulado`: cuántas unidades (`quantity`) de **ese producto** se llevan vendidas hasta ese pedido, contándolo. Si hay dos pedidos el mismo día, va antes el de `order_id` más bajo.',
      columnas: ['product_id', 'order_id', 'order_date', 'acumulado'],
      solucion: 'SELECT D.product_id, O.order_id, O.order_date,\n  SUM(D.quantity) OVER(PARTITION BY D.product_id ORDER BY O.order_date, O.order_id) AS acumulado\nFROM order_details D\nJOIN orders O\n  ON D.order_id = O.order_id',
      tambienValen: [
        'WITH t AS (SELECT D.product_id, O.order_id, O.order_date, D.quantity FROM orders O JOIN order_details D ON O.order_id = D.order_id) SELECT product_id, order_id, order_date, SUM(quantity) OVER(PARTITION BY product_id ORDER BY order_date, order_id) AS acumulado FROM t ORDER BY product_id, acumulado',
      ],
      pistas: [
        'Es un acumulado: un `SUM` con ventana. Tiene que volver a empezar con cada producto. La fecha está en `orders`, así que antes hace falta un `JOIN`.',
        '`SUM(D.quantity) OVER(PARTITION BY … ORDER BY …)`. En el `ORDER BY` van dos columnas: la fecha y, para desempatar, el número de pedido.',
      ],
      explicacion: [
        ['SELECT D.product_id, O.order_id, O.order_date,', 'Qué producto, en qué pedido y cuándo.'],
        ['  SUM(D.quantity) OVER(PARTITION BY D.product_id ORDER BY O.order_date, O.order_id) AS acumulado', 'Suma las unidades de ese producto desde su primer pedido hasta el de esta fila.'],
        ['FROM order_details D', 'Las 2155 líneas, con el producto y la cantidad.'],
        ['JOIN orders O', 'Para tener la fecha.'],
        ['  ON D.order_id = O.order_id', 'La clave común. El primero en llegar a 1000 fue el Camembert Pierrot (el 60), el 14 de noviembre de 1997. Solo 12 de los 77 productos han llegado.'],
      ],
      errores: [
        'Ordenar solo por `order_date`: dos pedidos del mismo día saldrían con el mismo acumulado, el de los dos juntos.',
        'Olvidar el `PARTITION BY`: sumaría las unidades de todos los productos mezcladas.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'El seguro del almacén pregunta dónde está el dinero. Si una categoría tiene casi todo su valor en **un solo producto**, un accidente en esa estantería sale muy caro.',
      enunciado: 'El valor de un producto en el almacén es `units_in_stock * unit_price`. Obtén `category_name` (en `categories`), `product_name` y `porcentaje`: cuánto pesa cada producto en el valor de **su categoría**, de 0 a 100 y con 1 decimal.',
      columnas: ['category_name', 'product_name', 'porcentaje'],
      solucion: 'SELECT C.category_name, P.product_name,\n  ROUND((100 * P.units_in_stock * P.unit_price\n    / SUM(P.units_in_stock * P.unit_price) OVER(PARTITION BY P.category_id))::numeric, 1) AS porcentaje\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id',
      tambienValen: [
        'WITH valores AS (SELECT C.category_name, P.product_name, P.units_in_stock * P.unit_price AS valor FROM products P JOIN categories C ON P.category_id = C.category_id) SELECT category_name, product_name, ROUND((100 * valor / SUM(valor) OVER(PARTITION BY category_name))::numeric, 1) AS porcentaje FROM valores ORDER BY category_name, porcentaje DESC',
        'WITH total AS (SELECT category_id, SUM(units_in_stock * unit_price) AS total FROM products GROUP BY category_id) SELECT C.category_name, P.product_name, ROUND(CAST(P.units_in_stock * P.unit_price / T.total * 100 AS NUMERIC), 1) AS porcentaje FROM products P JOIN total T ON P.category_id = T.category_id JOIN categories C ON P.category_id = C.category_id',
      ],
      pistas: [
        'Es una división: el valor del producto entre el de su categoría. Ese total es un `SUM` con ventana, una por categoría.',
        'Si se te hace largo, calcula antes el valor de cada producto en una CTE. Después: `100 * valor / SUM(valor) OVER(PARTITION BY category_name)`.',
      ],
      explicacion: [
        ['SELECT C.category_name, P.product_name,', 'La categoría y el producto.'],
        ['  ROUND((100 * P.units_in_stock * P.unit_price', 'Lo que vale ese producto en el almacén, por 100.'],
        ['    / SUM(P.units_in_stock * P.unit_price) OVER(PARTITION BY P.category_id))::numeric, 1) AS porcentaje', 'Dividido entre el total de su categoría. Con una CTE harían falta un `GROUP BY` y un `JOIN` más; así es una sola ventana.'],
        ['FROM products P', 'El catálogo.'],
        ['JOIN categories C', 'Para el nombre de la categoría.'],
        ['  ON P.category_id = C.category_id', 'Salen los 77 productos. Ninguno pasa de la mitad, pero en la carne entre dos, Mishi Kobe Niku (49.1 %) y Pâté chinois (48.2 %), suman casi todo.'],
      ],
      errores: [
        'Dividir entre `SUM(…) OVER()`: sería el peso sobre todo el almacén, no sobre su categoría.',
        'Usar solo `units_in_stock`: 100 botes de 2 € no valen lo mismo que 100 botellas de 200.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'La comercial de **Italia** quiere llamar a cada cliente justo antes de que le toque comprar. Para eso necesita saber **cada cuánto** hace pedidos.',
      enunciado: 'Para los pedidos con `ship_country` igual a `Italy`, obtén `customer_id`, `order_id`, `order_date`, `anterior` y `siguiente` (las fechas del pedido que hizo **ese cliente** justo antes y justo después) y `dias` (los días que pasaron desde el anterior). Si no hay anterior o siguiente, deja el hueco vacío (`NULL`).',
      columnas: ['customer_id', 'order_id', 'order_date', 'anterior', 'siguiente', 'dias'],
      solucion: "SELECT customer_id, order_id, order_date,\n  LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS anterior,\n  LEAD(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS siguiente,\n  order_date - LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS dias\nFROM orders\nWHERE ship_country = 'Italy'",
      tambienValen: [
        "WITH t AS (SELECT customer_id, order_id, order_date, LAG(order_date, 1) OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS anterior, LEAD(order_date, 1) OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS siguiente FROM orders WHERE ship_country = 'Italy') SELECT *, order_date - anterior AS dias FROM t ORDER BY customer_id, order_date",
      ],
      pistas: [
        'Son dos ventanas iguales: solo cambia la función. Y los días salen de restar dos fechas.',
        '`LAG(order_date)` mira hacia atrás y `LEAD(order_date)`, hacia delante. En las dos, `OVER(PARTITION BY` cliente `ORDER BY` fecha`)`. Para los días: `order_date -` la misma ventana del `LAG`.',
      ],
      explicacion: [
        ['SELECT customer_id, order_id, order_date,', 'El cliente, el pedido y su fecha.'],
        ['  LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS anterior,', 'La fecha del pedido previo de ese cliente.'],
        ['  LEAD(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS siguiente,', 'La del pedido posterior.'],
        ['  order_date - LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS dias', 'Restar fechas da días. Se repite la ventana porque el alias `anterior` no se puede usar en el mismo `SELECT`.'],
        ['FROM orders', 'Los pedidos.'],
        ["WHERE ship_country = 'Italy'", 'Salen 28 pedidos de 3 clientes. Desde septiembre de 1997, REGGC compraba más o menos cada 60 días; sus tres últimos pedidos llegan a los 13, 29 y 21. Cada vez compra más a menudo: es buen momento para llamarle.'],
      ],
      errores: [
        'Cambiar `LAG` por `LEAD`: el "anterior" sería el pedido que todavía no había hecho.',
        'Olvidar el `PARTITION BY`: el primer pedido de REGGC se compararía con uno de MAGAA.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Un cliente de Northwind tarda de media unos **59 días** en volver a comprar. Marketing quiere estudiar los casos extremos: clientes que estuvieron **más de 300 días** sin pedir nada y después **volvieron**. Obtén `company_name` (en `customers`), `order_id` y `order_date` del pedido con el que volvieron, y `dias` desde su pedido anterior. Si un cliente hizo dos el mismo día, va antes el de `order_id` más bajo.',
      columnas: ['company_name', 'order_id', 'order_date', 'dias'],
      solucion: 'WITH compras AS (\n  SELECT customer_id, order_id, order_date,\n    order_date - LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS dias\n  FROM orders\n)\nSELECT C.company_name, X.order_id, X.order_date, X.dias\nFROM compras X\nJOIN customers C\n  ON X.customer_id = C.customer_id\nWHERE X.dias > 300',
      tambienValen: [
        'WITH a AS (SELECT C.company_name, O.order_id, O.order_date, LAG(O.order_date) OVER(PARTITION BY O.customer_id ORDER BY O.order_date, O.order_id) AS anterior FROM orders O JOIN customers C ON O.customer_id = C.customer_id) SELECT company_name, order_id, order_date, order_date - anterior AS dias FROM a WHERE order_date - anterior > 300 ORDER BY dias DESC',
      ],
      pistas: [
        '`LAG` también sirve con fechas. Y entre dos fechas, la resta da los días.',
        'El filtro va fuera: calcula `order_date - LAG(order_date) OVER(…) AS dias` en una CTE y, en la consulta final, `WHERE dias > 300`.',
      ],
      explicacion: [
        ['WITH compras AS (', 'Primer paso: los días entre compras.'],
        ['  SELECT customer_id, order_id, order_date,', 'Cada pedido, con su cliente.'],
        ['    order_date - LAG(order_date) OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS dias', 'La fecha de este pedido menos la del anterior del mismo cliente.'],
        ['  FROM orders', 'Todos los pedidos.'],
        [')', 'Fin de la CTE. Desde aquí `dias` se puede filtrar.'],
        ['SELECT C.company_name, X.order_id, X.order_date, X.dias', 'Lo que verá marketing.'],
        ['FROM compras X', 'Los pedidos con sus días.'],
        ['JOIN customers C', 'Para el nombre.'],
        ['  ON X.customer_id = C.customer_id', 'La clave común.'],
        ['WHERE X.dias > 300', 'Quedan **14** clientes. El primer pedido de cada uno no cuenta: sus días son `NULL` y el filtro lo descarta. Romero y tomillo estuvo 532 días sin comprar, y **11** de los 14 repitieron después: un cliente callado casi un año no siempre está perdido, y un correo a tiempo sale barato.'],
      ],
      errores: [
        'Escribir la ventana en el `WHERE`: da error, porque el filtro se aplica antes de calcularla.',
        'Restar al revés, `LAG(order_date) - order_date`: los días salen negativos y ninguno pasa de 300.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Para la reunión mensual, dirección quiere la evolución de las ventas. Obtén `anio`, `mes` (el número), `ventas` (sin decimales), `anterior` (las ventas del mes de antes, **aunque sea de otro año**) y `crecimiento`: cuánto han subido o bajado respecto a ese mes, en % y con 1 decimal. Calcula `anterior` y `crecimiento` con las ventas ya redondeadas, y ordena por año y mes. El importe de cada línea de `order_details` es `quantity * unit_price * (1 - discount)`.',
      columnas: ['anio', 'mes', 'ventas', 'anterior', 'crecimiento'],
      ordenImporta: true,
      solucion: 'WITH ventas_mes AS (\n  SELECT EXTRACT(YEAR FROM O.order_date) AS anio, EXTRACT(MONTH FROM O.order_date) AS mes,\n    ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric) AS ventas\n  FROM orders O\n  JOIN order_details D\n    ON O.order_id = D.order_id\n  GROUP BY anio, mes\n),\ncon_anterior AS (\n  SELECT anio, mes, ventas,\n    LAG(ventas) OVER(ORDER BY anio, mes) AS anterior\n  FROM ventas_mes\n)\nSELECT anio, mes, ventas, anterior,\n  ROUND(100 * (ventas - anterior) / anterior, 1) AS crecimiento\nFROM con_anterior\nORDER BY anio, mes',
      tambienValen: [
        "WITH v AS (SELECT DATE_PART('year', O.order_date) AS anio, DATE_PART('month', O.order_date) AS mes, ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric, 0) AS ventas FROM orders O JOIN order_details D ON O.order_id = D.order_id GROUP BY 1, 2) SELECT anio, mes, ventas, LAG(ventas) OVER(ORDER BY anio, mes) AS anterior, ROUND((ventas / LAG(ventas) OVER(ORDER BY anio, mes) - 1) * 100, 1) AS crecimiento FROM v ORDER BY anio, mes",
      ],
      pistas: [
        'Paso a paso: 1) una CTE con las ventas de cada mes; 2) otra que añade el mes anterior con `LAG`; 3) el porcentaje: lo que ha cambiado, dividido entre lo que había antes.',
        '`LAG(ventas) OVER(ORDER BY anio, mes)`, sin `PARTITION BY` para que enero vea a diciembre. Y al final, `100 * (ventas - anterior) / anterior`.',
      ],
      explicacion: [
        ['WITH ventas_mes AS (', 'Paso 1: las ventas de cada mes.'],
        ['  SELECT EXTRACT(YEAR FROM O.order_date) AS anio, EXTRACT(MONTH FROM O.order_date) AS mes,', 'El año y el mes, por separado.'],
        ['    ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric) AS ventas', 'Lo vendido, sin decimales.'],
        ['  FROM orders O', 'Aquí está la fecha.'],
        ['  JOIN order_details D', 'Aquí, los importes.'],
        ['    ON O.order_id = D.order_id', 'La clave común.'],
        ['  GROUP BY anio, mes', 'Una fila por mes: 23.'],
        ['),', 'Coma: viene otra CTE.'],
        ['con_anterior AS (', 'Paso 2: el mes de antes, al lado.'],
        ['  SELECT anio, mes, ventas,', 'Lo que ya teníamos.'],
        ['    LAG(ventas) OVER(ORDER BY anio, mes) AS anterior', 'Primero por año y luego por mes, para que enero de 1997 vaya detrás de diciembre de 1996.'],
        ['  FROM ventas_mes', 'Lee la CTE anterior.'],
        [')', 'La última, sin coma.'],
        ['SELECT anio, mes, ventas, anterior,', 'Paso 3: el informe.'],
        ['  ROUND(100 * (ventas - anterior) / anterior, 1) AS crecimiento', 'El cambio dividido entre el mes de antes. Negativo si ha bajado.'],
        ['FROM con_anterior', 'La tabla con las dos columnas.'],
        ['ORDER BY anio, mes', 'Ojo con la última fila: mayo de 1998 cae un **85.2 %**. No es un desastre: los datos acaban el **6 de mayo**. Antes de dar una mala noticia, comprueba que el mes esté completo.'],
      ],
      errores: [
        'Poner `PARTITION BY anio`: los eneros se quedan sin mes anterior.',
        'Ordenar solo por `mes` dentro del `OVER`: mezcla los eneros de los distintos años.',
        'Dividir entre `ventas` en vez de entre `anterior`: el crecimiento se mide sobre lo que había **antes**.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'La comercial de **España** quiere saber qué parte del transporte de cada cliente se va en cada pedido. La consulta divide el `freight` de cada pedido entre el total de **su cliente**. No da error, pero el primer pedido de los 4 clientes sale con un **100 %**, y es imposible: todos tienen varios. ¿Qué está sumando la ventana? Corrígela.',
      datos: ["SELECT customer_id, order_id, freight FROM orders WHERE customer_id = 'BOLID' ORDER BY order_id"],
      codigoConError: "SELECT customer_id, order_id,\n  ROUND((100 * freight\n    / SUM(freight) OVER(PARTITION BY customer_id ORDER BY order_id))::numeric, 1) AS porcentaje\nFROM orders\nWHERE ship_country = 'Spain'",
      columnas: ['customer_id', 'order_id', 'porcentaje'],
      solucion: "SELECT customer_id, order_id,\n  ROUND((100 * freight\n    / SUM(freight) OVER(PARTITION BY customer_id))::numeric, 1) AS porcentaje\nFROM orders\nWHERE ship_country = 'Spain'",
      tambienValen: [
        "WITH total AS (SELECT customer_id, SUM(freight) AS todo FROM orders WHERE ship_country = 'Spain' GROUP BY customer_id) SELECT O.customer_id, O.order_id, ROUND((100 * O.freight / T.todo)::numeric, 1) AS porcentaje FROM orders O JOIN total T ON O.customer_id = T.customer_id WHERE O.ship_country = 'Spain'",
      ],
      pistas: [
        'El primer pedido de cada cliente se divide entre… él mismo. ¿Qué parte de la ventana hace que sume solo hasta la fila actual?',
        'Sobra algo dentro del `OVER`. Si quieres ver la lista ordenada, ese orden va al **final** de la consulta.',
      ],
      explicacion: [
        ['SELECT customer_id, order_id,', 'El cliente y su pedido.'],
        ['  ROUND((100 * freight', 'El transporte de ese pedido, por 100.'],
        ['    / SUM(freight) OVER(PARTITION BY customer_id))::numeric, 1) AS porcentaje', '**El arreglo:** fuera el `ORDER BY`. Con él, `SUM` acumulaba y cada pedido se dividía entre un total distinto. Sin él, todos usan el total de su cliente.'],
        ['FROM orders', 'Una fila por pedido.'],
        ["WHERE ship_country = 'Spain'", 'Ahora sí: en BOLID, el pedido 10801 es el **50.8 %** de su transporte y el 10326, el 40.8 %. Dos pedidos se llevan casi todo: ahí es donde conviene negociar el envío.'],
      ],
      errores: [
        'Quitar el `PARTITION BY` en vez del `ORDER BY`: el peso sería sobre un acumulado de todos los clientes de España.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'El comercial de España quiere ver, al lado de cada pedido, la fecha de la **primera** y de la **última** compra de ese cliente. La consulta no da error y la primera sale bien, pero `ultima_compra` repite siempre la fecha del propio pedido. ¿Hasta dónde mira `LAST_VALUE` cuando hay un `ORDER BY`? Corrígela.',
      datos: ["SELECT order_id, customer_id, order_date FROM orders WHERE customer_id = 'BOLID' ORDER BY order_date"],
      codigoConError: "SELECT customer_id, order_id, order_date,\n  FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS primera_compra,\n  LAST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS ultima_compra\nFROM orders\nWHERE ship_country = 'Spain'",
      columnas: ['customer_id', 'order_id', 'order_date', 'primera_compra', 'ultima_compra'],
      solucion: "SELECT customer_id, order_id, order_date,\n  FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS primera_compra,\n  FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date DESC) AS ultima_compra\nFROM orders\nWHERE ship_country = 'Spain'",
      tambienValen: [
        "SELECT customer_id, order_id, order_date, MIN(order_date) OVER(PARTITION BY customer_id) AS primera_compra, MAX(order_date) OVER(PARTITION BY customer_id) AS ultima_compra FROM orders WHERE ship_country = 'Spain'",
        "SELECT customer_id, order_id, order_date, FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS primera_compra, LAST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS ultima_compra FROM orders WHERE ship_country = 'Spain'",
      ],
      pistas: [
        'Con `ORDER BY`, la ventana va de la primera fila **a la actual**. El último de esas filas es, claro, la propia fila.',
        'Dale la vuelta: si ordenas de la fecha más nueva a la más antigua, la última compra pasa a ser la **primera**. También vale `MAX` sin `ORDER BY`.',
      ],
      explicacion: [
        ['SELECT customer_id, order_id, order_date,', 'El cliente, el pedido y su fecha.'],
        ['  FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date) AS primera_compra,', 'Estaba bien: la fecha más antigua del cliente.'],
        ['  FIRST_VALUE(order_date) OVER(PARTITION BY customer_id ORDER BY order_date DESC) AS ultima_compra', '**El arreglo:** el mismo `FIRST_VALUE`, pero empezando por la más nueva.'],
        ['FROM orders', 'Los pedidos.'],
        ["WHERE ship_country = 'Spain'", 'Los 23 de España. BOLID compró por primera vez el 10 de octubre de 1996 y por última, el 24 de marzo de 1998: año y medio de relación y solo **3** pedidos. GODOS, en un periodo parecido, lleva 10.'],
      ],
      errores: [
        'Cambiar solo la dirección del `LAST_VALUE`, con `ORDER BY order_date DESC`: sigue acabando en la fila actual.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Cada mayo, dirección pregunta: "¿vamos bien para el objetivo del año?". Para contestar, hace falta saber **qué parte de las ventas de un año suele estar hecha en cada mes**.',
      enunciado: 'Con `orders` y `order_details`, obtén `anio`, `mes` (el número), `ventas` (la suma de `quantity * unit_price * (1 - discount)` del mes, **sin decimales**), `acumulado` (la suma de esas ventas ya redondeadas desde enero, que **vuelve a empezar cada año**) y `pct_anio` (el acumulado entre el total de **su año**, de 0 a 100 y con 1 decimal). Ordena por año y mes.',
      columnas: ['anio', 'mes', 'ventas', 'acumulado', 'pct_anio'],
      ordenImporta: true,
      solucion: 'WITH ventas_mes AS (\n  SELECT EXTRACT(YEAR FROM O.order_date) AS anio, EXTRACT(MONTH FROM O.order_date) AS mes,\n    ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric) AS ventas\n  FROM orders O\n  JOIN order_details D\n    ON O.order_id = D.order_id\n  GROUP BY anio, mes\n)\nSELECT anio, mes, ventas,\n  SUM(ventas) OVER(PARTITION BY anio ORDER BY mes) AS acumulado,\n  ROUND(100 * SUM(ventas) OVER(PARTITION BY anio ORDER BY mes)\n    / SUM(ventas) OVER(PARTITION BY anio), 1) AS pct_anio\nFROM ventas_mes\nORDER BY anio, mes',
      tambienValen: [
        "WITH v AS (SELECT DATE_PART('year', O.order_date) AS anio, DATE_PART('month', O.order_date) AS mes, ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric, 0) AS ventas FROM orders O JOIN order_details D ON O.order_id = D.order_id GROUP BY 1, 2), a AS (SELECT anio, mes, ventas, SUM(ventas) OVER(PARTITION BY anio ORDER BY mes) AS acumulado, SUM(ventas) OVER(PARTITION BY anio) AS total FROM v) SELECT anio, mes, ventas, acumulado, ROUND(acumulado * 100.0 / total, 1) AS pct_anio FROM a ORDER BY anio, mes",
      ],
      pistas: [
        'Dos pasos: 1) una CTE con las ventas de cada año y mes; 2) fuera, dos ventanas sobre `ventas`: una que acumula y otra que da el total del año.',
        'La única diferencia es el `ORDER BY`: `SUM(ventas) OVER(PARTITION BY anio ORDER BY mes)` acumula y `SUM(ventas) OVER(PARTITION BY anio)` da el total. El porcentaje es la primera entre la segunda, por 100.',
      ],
      explicacion: [
        ['WITH ventas_mes AS (', 'Paso 1: una fila por mes.'],
        ['  SELECT EXTRACT(YEAR FROM O.order_date) AS anio, EXTRACT(MONTH FROM O.order_date) AS mes,', 'El año y el mes.'],
        ['    ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric) AS ventas', 'Lo cobrado en todas las líneas de ese mes.'],
        ['  FROM orders O', 'La fecha de cada pedido.'],
        ['  JOIN order_details D', 'Y sus líneas.'],
        ['    ON O.order_id = D.order_id', 'La clave común.'],
        ['  GROUP BY anio, mes', 'Una fila por mes: 23.'],
        [')', 'Fin de la CTE.'],
        ['SELECT anio, mes, ventas,', 'Paso 2: el informe.'],
        ['  SUM(ventas) OVER(PARTITION BY anio ORDER BY mes) AS acumulado,', 'Suma mes a mes y vuelve a empezar cada enero.'],
        ['  ROUND(100 * SUM(ventas) OVER(PARTITION BY anio ORDER BY mes)', 'Ese mismo acumulado, por 100…'],
        ['    / SUM(ventas) OVER(PARTITION BY anio), 1) AS pct_anio', '…entre el total del año. Sin `ORDER BY`, la ventana coge los 12 meses.'],
        ['FROM ventas_mes', 'La tabla mensual.'],
        ['ORDER BY anio, mes', 'El único año completo es 1997: en abril llevaba el **31 %** (191322) y en junio, el 45.6 %. En abril de 1998 ya se habían vendido 422290, más del doble que un año antes. **Qué le dirías a dirección:** que va muy bien, pero que no use los porcentajes de 1996 ni de 1998: a esos años les faltan meses, y su "total" no es el del año.'],
      ],
      errores: [
        'Olvidar el `PARTITION BY anio`: enero de 1997 arrastraría las ventas de 1996.',
        'Dejar el `ORDER BY mes` en las dos ventanas: el porcentaje sería siempre 100.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El equipo comercial es pequeño y no puede cuidar igual a todos los clientes. Dirección ha oído hablar de la regla de Pareto (unos pocos clientes hacen casi todas las ventas) y quiere saber si aquí se cumple, y **a quién** habría que asignar un comercial propio.',
      enunciado: 'Ordena los clientes de más a menos ventas y quédate con los que, sumados desde el primero, **no pasan del 80 %** de las ventas totales. Obtén `company_name`, `ventas` (sin decimales) y `porcentaje_acumulado` (con 1 decimal), de más a menos ventas. El importe de cada línea de `order_details` es `quantity * unit_price * (1 - discount)`.',
      columnas: ['company_name', 'ventas', 'porcentaje_acumulado'],
      ordenImporta: true,
      solucion: 'WITH ventas_cliente AS (\n  SELECT C.company_name,\n    SUM(D.quantity * D.unit_price * (1 - D.discount)) AS ventas\n  FROM orders O\n  JOIN order_details D\n    ON O.order_id = D.order_id\n  JOIN customers C\n    ON O.customer_id = C.customer_id\n  GROUP BY C.company_name\n),\npareto AS (\n  SELECT company_name, ventas,\n    ROUND((100 * SUM(ventas) OVER(ORDER BY ventas DESC) / SUM(ventas) OVER())::numeric, 1) AS porcentaje_acumulado\n  FROM ventas_cliente\n)\nSELECT company_name, ROUND(ventas::numeric) AS ventas, porcentaje_acumulado\nFROM pareto\nWHERE porcentaje_acumulado <= 80\nORDER BY porcentaje_acumulado',
      tambienValen: [
        'WITH v AS (SELECT C.company_name, ROUND(SUM(D.quantity * D.unit_price * (1 - D.discount))::numeric) AS ventas FROM customers C JOIN orders O ON C.customer_id = O.customer_id JOIN order_details D ON O.order_id = D.order_id GROUP BY C.customer_id, C.company_name), t AS (SELECT company_name, ventas, SUM(ventas) OVER(ORDER BY ventas DESC) AS acumulado, SUM(ventas) OVER() AS total FROM v) SELECT company_name, ventas, ROUND(100 * acumulado / total, 1) AS porcentaje_acumulado FROM t WHERE acumulado <= 0.8 * total ORDER BY ventas DESC',
      ],
      pistas: [
        'Tres pasos: 1) las ventas de cada cliente; 2) el porcentaje acumulado; 3) el filtro. Los dos primeros van en CTE.',
        'El porcentaje divide **dos ventanas**: arriba, el acumulado, `SUM(ventas) OVER(ORDER BY ventas DESC)`; abajo, el total de todos, `SUM(ventas) OVER()`.',
      ],
      explicacion: [
        ['WITH ventas_cliente AS (', 'Paso 1: cuánto ha comprado cada cliente.'],
        ['  SELECT C.company_name,', 'El nombre.'],
        ['    SUM(D.quantity * D.unit_price * (1 - D.discount)) AS ventas', 'Sus ventas, sin redondear todavía.'],
        ['  FROM orders O', 'Dice de quién es cada pedido.'],
        ['  JOIN order_details D', 'Los importes.'],
        ['    ON O.order_id = D.order_id', 'La clave común.'],
        ['  JOIN customers C', 'El nombre del cliente.'],
        ['    ON O.customer_id = C.customer_id', 'La clave común.'],
        ['  GROUP BY C.company_name', 'Una fila por cliente: 89.'],
        ['),', 'Coma: viene otra CTE.'],
        ['pareto AS (', 'Paso 2: qué parte del total llevamos sumada.'],
        ['  SELECT company_name, ventas,', 'Cada cliente.'],
        ['    ROUND((100 * SUM(ventas) OVER(ORDER BY ventas DESC) / SUM(ventas) OVER())::numeric, 1) AS porcentaje_acumulado', 'Dos ventanas en una cuenta: con `ORDER BY`, el acumulado de mayor a menor; con `OVER()`, el total.'],
        ['  FROM ventas_cliente', 'Lee la CTE anterior.'],
        [')', 'La última, sin coma.'],
        ['SELECT company_name, ROUND(ventas::numeric) AS ventas, porcentaje_acumulado', 'Paso 3: la lista final.'],
        ['FROM pareto', 'Los clientes con su acumulado.'],
        ['WHERE porcentaje_acumulado <= 80', 'Fuera de la CTE ya se puede filtrar.'],
        ['ORDER BY porcentaje_acumulado', 'Salen **33** de 89 clientes. **Qué le dirías a dirección:** Pareto se cumple a medias, porque hace falta un 37 % de los clientes, no un 20 %. Lo urgente está arriba: QUICK-Stop, Ernst Handel y Save-a-lot Markets son **la cuarta parte** de las ventas (25.2 %). Esos tres, con comercial propio desde mañana.'],
      ],
      errores: [
        'Dejar el `ORDER BY` de la ventana sin `DESC`: empieza por los clientes más pequeños y la lista sale al revés.',
        'Dividir entre `SUM(ventas) OVER(ORDER BY …)`: el acumulado entre sí mismo siempre da 100.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Total del grupo en cada fila: `SUM(x) OVER(PARTITION BY grupo)`. Con `OVER()`, el de **toda** la tabla.',
      'Porcentaje: `100.0 * x / SUM(x) OVER(PARTITION BY grupo)`. Sin CTE ni `JOIN`.',
      'Acumulado: el mismo `SUM`, con `ORDER BY` **dentro** del `OVER`.',
      'Que se reinicie cada año: `OVER(PARTITION BY anio ORDER BY mes)`.',
      '`LAG(x)`: fila **anterior**. `LEAD(x)`: fila **siguiente**. Si no hay, `NULL`; con `LAG(x, 1, 0)`, un 0.',
      'Crecimiento en %: `100 * (ventas - anterior) / anterior`.',
      'Primer valor: `FIRST_VALUE`. Para el último, `FIRST_VALUE` con `DESC`: `LAST_VALUE` se queda en la fila actual.',
      'Para **filtrar** por el resultado: la ventana en una CTE y el `WHERE` fuera.',
    ],
    codigo: 'WITH pedidos_mes AS (\n  SELECT EXTRACT(YEAR FROM order_date) AS anio, EXTRACT(MONTH FROM order_date) AS mes,\n    COUNT(*) AS pedidos\n  FROM orders\n  GROUP BY anio, mes\n)\nSELECT anio, mes, pedidos,\n  LAG(pedidos) OVER(ORDER BY anio, mes) AS anterior,\n  SUM(pedidos) OVER(PARTITION BY anio ORDER BY mes) AS acumulado_anio\nFROM pedidos_mes\nORDER BY anio, mes',
  },

  test: [
    {
      pregunta: '¿Qué diferencia hay entre `SUM(importe) OVER(PARTITION BY ciudad)` y `SUM(importe) OVER(PARTITION BY ciudad ORDER BY orden_fecha)`?',
      opciones: [
        'La primera da el total de la ciudad en todas sus filas; la segunda, el acumulado hasta cada fila',
        'Ninguna: el ORDER BY solo cambia el orden en que se ven las filas',
        'La primera deja una fila por ciudad; la segunda, una por pedido',
        'La segunda da error: con SUM no se puede ordenar',
      ],
      correcta: 0,
      explicacion: 'Dentro del `OVER`, el `ORDER BY` hace que la ventana llegue solo hasta la fila actual. Las dos conservan todas las filas.',
    },
    {
      pregunta: 'Mira los pedidos de Valencia. ¿Qué sale en la columna `siguiente` de la fila de Marina Soler?',
      base: 'ordenes',
      datos: ["SELECT orden_fecha, cliente, importe FROM Ordenes WHERE ciudad = 'Valencia' ORDER BY orden_fecha"],
      codigoPregunta: "SELECT cliente, importe,\n  LEAD(importe) OVER(ORDER BY orden_fecha) AS siguiente\nFROM Ordenes\nWHERE ciudad = 'Valencia'",
      opciones: ['1600', '800', 'NULL', '300'],
      correcta: 0,
      explicacion: '`LEAD` mira la fila de después según la fecha: la de Teo Barrios, con 1600. `NULL` saldría con `LAG`, porque el de Marina Soler es el primero.',
    },
    {
      pregunta: 'Quieres las ventas acumuladas de cada mes, empezando de cero cada enero. ¿Qué ventana usas?',
      opciones: [
        'SUM(ventas) OVER(PARTITION BY anio ORDER BY mes)',
        'SUM(ventas) OVER(ORDER BY anio, mes)',
        'SUM(ventas) OVER(PARTITION BY anio)',
        'SUM(ventas) OVER(PARTITION BY mes ORDER BY anio)',
      ],
      correcta: 0,
      explicacion: '`PARTITION BY anio` lo reinicia cada año y `ORDER BY mes` lo hace acumular. Sin la partición no se reinicia nunca, y sin el orden sale el total del año.',
    },
    {
      pregunta: 'En marzo se vendieron 200 y en abril, 250. ¿Qué da `100 * (ventas - anterior) / anterior` en la fila de abril?',
      opciones: ['25', '20', '125', '50'],
      correcta: 0,
      explicacion: 'Ha subido 50 sobre los 200 que había: un 25 %. El 20 sale si divides entre 250, el mes actual, y el 125 si no restas.',
    },
    {
      pregunta: '`LAST_VALUE(orden_fecha) OVER(PARTITION BY ciudad ORDER BY orden_fecha)` no da la fecha del último pedido de la ciudad. ¿Por qué?',
      opciones: [
        'Con ORDER BY, la ventana acaba en la fila actual: devuelve su propia fecha',
        'LAST_VALUE solo funciona con números',
        'Falta un GROUP BY ciudad',
        'Devuelve la fecha del último pedido de toda la tabla',
      ],
      correcta: 0,
      explicacion: 'Es el mismo efecto que en el acumulado. Usa `FIRST_VALUE` con `ORDER BY orden_fecha DESC`, o `MAX(orden_fecha) OVER(PARTITION BY ciudad)`.',
    },
  ],
};
