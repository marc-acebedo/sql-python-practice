// Tema SQL-13 · Funciones de ventana: ranking (ROW_NUMBER, RANK y DENSE_RANK)
// Orden del tema: un ranking para toda la tabla → uno por grupo (PARTITION BY) → empates → ranking de totales → filtrar con una CTE.
// Los ejemplos con empates usan la tabla Ordenes (base 'ordenes'); el resto, Northwind.
// Los importes salen de columnas `real`: en el reto del beneficio se piden sin decimales, para que el orden de las sumas no cambie el resultado.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Dirección pide el top 3 de productos de **cada** categoría, y atención al cliente, el **último** pedido de cada comprador. Con `ORDER BY` y `LIMIT` solo consigues un top para toda la tabla. Con un **ranking** numeras las filas dentro de cada grupo, sin perder el detalle de ninguna. Es de lo que más se usa en el trabajo de un analista, y un clásico de las entrevistas.',

  explicacion: {
    bullets: [
      'Una **función de ventana** calcula algo mirando varias filas, pero **no las junta**: cada fila sigue ahí, con una columna más.',
      'Es la diferencia con `GROUP BY`, que **aplasta** cada grupo en una sola fila.',
      'Se reconoce por el `OVER( … )`. Dentro se dice **qué filas mira** y **en qué orden**.',
      '`ORDER BY` dentro del `OVER`: quién va primero. Con `DESC`, el valor más alto se lleva el puesto 1.',
      '`PARTITION BY` dentro del `OVER`: el ranking **vuelve a empezar en 1** en cada grupo. Si no lo pones, hay un solo ranking para toda la tabla.',
      '`ROW_NUMBER()`, `RANK()` y `DENSE_RANK()` llevan los paréntesis **vacíos**. Solo se diferencian en los **empates**.',
      'El `ORDER BY` del `OVER` reparte los puestos, pero **no ordena el resultado**. Para eso, otro `ORDER BY` al final de la consulta.',
      'Los puestos se calculan **después** del `WHERE`. Para quedarte con el top 3, ranking en una **CTE** y filtro fuera.',
    ],
    sintaxis: [
      { codigo: 'SELECT cliente, ciudad, importe,', nota: 'Las columnas de siempre. No se pierde ninguna fila.' },
      { codigo: '  RANK()', nota: 'La función que pone los puestos. Los paréntesis van vacíos.' },
      { codigo: '  OVER(', nota: 'Abre la ventana: aquí se explica cómo repartir los puestos.' },
      { codigo: '    PARTITION BY ciudad', nota: 'Un ranking distinto para cada ciudad. Es opcional, y va antes del `ORDER BY`.' },
      { codigo: '    ORDER BY importe DESC', nota: 'El importe más alto, puesto 1.' },
      { codigo: '  ) AS puesto', nota: 'Cierra la ventana y pone nombre a la columna nueva.' },
      { codigo: 'FROM Ordenes', nota: 'La tabla.' },
    ],
    operadoresTitulo: 'Las tres funciones, con dos empatados en el segundo puesto',
    operadoresColumnas: ['Función', 'Qué hace en un empate'],
    operadores: [
      { op: 'ROW_NUMBER()', significa: 'Nunca repite: cada fila, un número distinto. Para **numerar** o quedarte con **una sola** fila.', ejemplo: '1, 2, 3, 4' },
      { op: 'RANK()', significa: 'Repite el puesto y después **salta**. Como en unos Juegos Olímpicos: dos platas y ningún bronce.', ejemplo: '1, 2, 2, 4' },
      { op: 'DENSE_RANK()', significa: 'Repite el puesto y **no salta**. Para contar niveles de precio, por ejemplo.', ejemplo: '1, 2, 2, 3' },
    ],
    ejemplos: [
      {
        titulo: 'Un ranking para toda la tabla',
        base: 'ordenes',
        sql: 'SELECT cliente, ciudad, importe,\n  RANK() OVER(ORDER BY importe DESC) AS puesto\nFROM Ordenes\nORDER BY puesto',
        comentarios: [
          'Salen las **10 filas** de la tabla, cada una con su puesto. Con un `GROUP BY` habrías perdido el detalle.',
          'Irene Zubia y Sara Ibáñez empatan a 900: las dos son **terceras**, y la siguiente, Marina Soler, es la quinta.',
          'El último `ORDER BY` solo sirve para leerlo bien. Ahí sí se puede usar el alias `puesto`.',
        ],
        minireto: {
          pregunta: 'Escribe `PARTITION BY ciudad` dentro del `OVER`, delante del `ORDER BY`. ¿Cuántos puestos 1 habrá?',
          respuesta: '**Dos**, uno por ciudad: Leire Goñi en Bilbao (1500) y Teo Barrios en Valencia (1600).',
        },
      },
      {
        titulo: 'Las tres funciones, una al lado de otra',
        base: 'ordenes',
        sql: 'SELECT cliente, ciudad, importe,\n  ROW_NUMBER() OVER(PARTITION BY ciudad ORDER BY importe DESC) AS con_row_number,\n  RANK() OVER(PARTITION BY ciudad ORDER BY importe DESC) AS con_rank,\n  DENSE_RANK() OVER(PARTITION BY ciudad ORDER BY importe DESC) AS con_dense_rank\nFROM Ordenes\nORDER BY ciudad, con_row_number',
        comentarios: [
          'Mira los dos 900 de Bilbao: `ROW_NUMBER` les da **2 y 3**; las otras dos funciones, **2 y 2**.',
          'Y ahora la fila siguiente, la de 600: `RANK` salta al **4** y `DENSE_RANK` sigue con el **3**.',
          'Al llegar a Valencia, las tres vuelven a empezar en 1: es el `PARTITION BY`.',
        ],
        minireto: {
          pregunta: 'En las tres, cambia `ORDER BY importe DESC` por `ORDER BY importe DESC, cliente`. ¿Qué pasa con las tres columnas?',
          respuesta: 'Quedan **iguales**. Al desempatar por el nombre ya no hay empates, y sin empates las tres funciones hacen lo mismo.',
        },
      },
      {
        titulo: 'Quedarse con el primero de cada grupo: ranking en una CTE',
        sql: 'WITH ranking AS (\n  SELECT category_id, product_name, unit_price,\n    RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto\n  FROM products\n)\nSELECT category_id, product_name, unit_price\nFROM ranking\nWHERE puesto = 1\nORDER BY category_id',
        comentarios: [
          '**Paso 1:** la CTE pone el puesto a los 77 productos, categoría a categoría.',
          '**Paso 2:** fuera, `puesto` ya es una columna normal y se puede filtrar. Quedan **8**, uno por categoría.',
          'Con `MAX(unit_price)` y `GROUP BY category_id` sabrías el precio más alto, pero **no el nombre** del producto.',
        ],
        minireto: {
          pregunta: 'Cambia `puesto = 1` por `puesto <= 2`. ¿Cuántas filas salen?',
          respuesta: '**16**: dos por cada una de las 8 categorías. Para un top 10 solo tendrías que cambiar ese número.',
        },
      },
      {
        titulo: 'Un ranking de totales: GROUP BY y ventana juntos',
        sql: 'SELECT E.last_name, COUNT(*) AS pedidos,\n  RANK() OVER(ORDER BY COUNT(*) DESC) AS puesto\nFROM orders O\nJOIN employees E\n  ON O.employee_id = E.employee_id\nGROUP BY E.last_name\nORDER BY puesto',
        comentarios: [
          'Primero trabaja el `GROUP BY`: una fila por empleado, con su total. **Después** se reparten los puestos entre esas 9 filas.',
          'Por eso dentro del `OVER` va `COUNT(*)`: se ordena por el total.',
          'Peacock lleva 156 pedidos y va en cabeza; Buchanan, con 42, cierra la lista.',
        ],
        minireto: {
          pregunta: 'Dentro del `OVER`, cambia `COUNT(*)` por `pedidos`. ¿Funcionará?',
          respuesta: 'No: ahí los alias del `SELECT` todavía no existen. O repites el `COUNT(*)`, o calculas `pedidos` antes en una CTE.',
        },
      },
    ],
    erroresTipicos: [
      'Filtrar el puesto en el mismo `SELECT` (`WHERE puesto <= 3`). Da error: el `WHERE` va antes que el ranking. Usa una CTE.',
      'Olvidar el `PARTITION BY`: sale un solo ranking para toda la tabla, sin ningún error que avise.',
      'Usar `ROW_NUMBER` cuando los empates importan: uno de los empatados se queda fuera del top, y **cuál** no lo decides tú.',
      'Poner el `ORDER BY` antes del `PARTITION BY` dentro del `OVER`. Primero se reparte en grupos y después se ordena.',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Window Functions")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=6358s',
      duracion: '13 min (1:45:58 - 1:58:55)',
      idioma: 'Inglés',
      nota: 'Usa MySQL; las funciones de ventana se escriben igual en PostgreSQL. La parte de sumas y acumulados es del tema siguiente.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'ordenes',
      enunciado: 'La tienda de Bilbao ordena sus pedidos por importe para decidir cuáles se preparan primero. Mira la tabla y la consulta. ¿Qué puesto le toca a **Pablo Otero**, el de 600?',
      datos: ["SELECT cliente, ciudad, importe FROM Ordenes WHERE ciudad = 'Bilbao' ORDER BY importe DESC"],
      codigo: "SELECT cliente, importe,\n  RANK() OVER(ORDER BY importe DESC) AS puesto\nFROM Ordenes\nWHERE ciudad = 'Bilbao'",
      opciones: [
        { texto: '4', porque: 'Los dos pedidos de 900 comparten el puesto 2. `RANK` salta el 3, así que Pablo Otero es el 4: tiene **tres** pedidos por delante.' },
        { texto: '3', porque: 'Eso daría `DENSE_RANK`, que no deja huecos. `RANK` cuenta cuántos hay por delante, y hay tres.' },
        { texto: '2', porque: 'El puesto 2 es para los dos pedidos de 900, que empatan.' },
        { texto: '5', porque: 'Por delante solo hay tres pedidos: uno de 1500 y dos de 900. El puesto 5 es para el de 400.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Atención al cliente va a llamar a cada comprador para preguntarle por su **último** pedido: una llamada por cliente y ni una más. Algunos hicieron **dos pedidos ese mismo día**. Vas a ordenar por fecha y a quedarte con el puesto 1. ¿Qué función garantiza **una sola fila** por cliente?',
      opciones: [
        { texto: '`ROW_NUMBER()`', porque: 'Nunca repite número, así que solo hay un 1 por cliente. Y si añades el número de pedido al `ORDER BY`, además decides tú cuál se queda.' },
        { texto: '`RANK()`', porque: 'Los dos pedidos del mismo día empatarían en el puesto 1 y ese cliente recibiría dos llamadas.' },
        { texto: '`DENSE_RANK()`', porque: 'También repite puesto en los empates: saldrían dos filas con un 1. Solo se diferencia de `RANK` en lo que viene después.' },
        { texto: '`COUNT(*)`', porque: 'Cuenta filas, no las numera. Sabrías cuántos pedidos tiene cada cliente, pero no cuál es el último.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Marketing quiere mandar un vale a cada cliente en su **quinto pedido**. Para eso hay que saber qué número de pedido es cada uno.',
      enunciado: 'Numera los pedidos **de cada cliente** en `orders`: el primero que hizo es el 1, el siguiente el 2, y con otro cliente se vuelve a empezar. Si hizo dos el mismo día, va antes el de `order_id` más bajo. Completa la consulta.',
      plantilla: 'SELECT customer_id, order_id, order_date,\n  [[ROW_NUMBER]]() [[OVER]]([[PARTITION BY]] customer_id [[ORDER BY]] order_date, order_id) AS num_pedido\nFROM orders',
      solucion: 'SELECT customer_id, order_id, order_date,\n  ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS num_pedido\nFROM orders',
      pistas: [
        'Van, por orden: la función que numera sin repetir, la palabra que abre la ventana, lo que separa los grupos y lo que decide quién va primero.',
        'Los dos últimos huecos son de **dos palabras** cada uno, y los dos acaban en `BY`.',
      ],
      explicacion: [
        ['SELECT customer_id, order_id, order_date,', 'El cliente, el pedido y su fecha.'],
        ['  ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY order_date, order_id) AS num_pedido', '`ROW_NUMBER` numera, `PARTITION BY customer_id` vuelve a empezar con cada cliente y `ORDER BY order_date, order_id` los pone del más antiguo al más reciente.'],
        ['FROM orders', 'Salen los **830** pedidos, no se pierde ninguno. ALFKI llega al 6 y SAVEA, al 31.'],
      ],
      errores: [
        'Poner `PARTITION BY order_id`: cada pedido sería su propio grupo, y todos llevarían un 1.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Logística revisará a mano las facturas de transporte de **España** y quiere empezar por las más caras. De `orders`, con `ship_country` igual a `Spain`, obtén `order_id`, `freight` y `puesto` (el 1, para el flete más alto). Enseña la lista **del puesto 1 al último**.',
      columnas: ['order_id', 'freight', 'puesto'],
      ordenImporta: true,
      solucion: "SELECT order_id, freight,\n  RANK() OVER(ORDER BY freight DESC) AS puesto\nFROM orders\nWHERE ship_country = 'Spain'\nORDER BY puesto",
      tambienValen: [
        "SELECT order_id, freight, ROW_NUMBER() OVER(ORDER BY freight DESC) AS puesto FROM orders WHERE ship_country = 'Spain' ORDER BY freight DESC",
      ],
      pistas: [
        'Es un solo ranking para toda la lista, así que no hace falta `PARTITION BY`. El filtro del país es un `WHERE` normal.',
        '`RANK() OVER(ORDER BY freight DESC) AS puesto`. Y al final de la consulta, otro `ORDER BY` para enseñarla ordenada.',
      ],
      explicacion: [
        ['SELECT order_id, freight,', 'El pedido y lo que costó enviarlo.'],
        ['  RANK() OVER(ORDER BY freight DESC) AS puesto', 'El flete más alto, puesto 1. Sin empates, las tres funciones darían lo mismo.'],
        ['FROM orders', 'Los pedidos.'],
        ["WHERE ship_country = 'Spain'", 'Se filtra **antes** de repartir los puestos: el ranking es solo entre pedidos de España.'],
        ['ORDER BY puesto', 'Ordena lo que se ve. Son 23 pedidos, y los **3 primeros** suman 380 de los 862 de flete: el 44 %. Revisando tres facturas se controla casi la mitad del gasto.'],
      ],
      errores: [
        'Confiar en que el `ORDER BY` del `OVER` ordena también el resultado. A veces coincide, pero PostgreSQL no lo garantiza.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'El almacén tiene espacio para un solo camión al día y quiere saber, en cada categoría, **qué producto es más urgente reponer**.',
      enunciado: 'Haz un ranking de productos **dentro de cada categoría**, del que **menos** unidades tiene (`units_in_stock`) al que más. Si dos tienen las mismas, comparten puesto, y el siguiente lleva el número que sigue, **sin saltos**. Obtén `category_name` (en `categories`), `product_name`, `units_in_stock` y `urgencia`.',
      columnas: ['category_name', 'product_name', 'units_in_stock', 'urgencia'],
      solucion: 'SELECT C.category_name, P.product_name, P.units_in_stock,\n  DENSE_RANK() OVER(PARTITION BY P.category_id ORDER BY P.units_in_stock) AS urgencia\nFROM products P\nJOIN categories C\n  ON P.category_id = C.category_id',
      tambienValen: [
        'SELECT category_name, product_name, units_in_stock, DENSE_RANK() OVER(PARTITION BY category_name ORDER BY units_in_stock ASC) AS urgencia FROM products P LEFT JOIN categories C ON P.category_id = C.category_id ORDER BY category_name, urgencia',
      ],
      pistas: [
        '"Dentro de cada categoría" es el `PARTITION BY`. "Sin saltos" te dice cuál de las tres funciones usar. Y piensa quién tiene que ser el 1.',
        '`DENSE_RANK() OVER(PARTITION BY P.category_id ORDER BY P.units_in_stock)`, sin `DESC`. El nombre de la categoría llega con un `JOIN` a `categories`.',
      ],
      explicacion: [
        ['SELECT C.category_name, P.product_name, P.units_in_stock,', 'La categoría, el producto y lo que queda.'],
        ['  DENSE_RANK() OVER(PARTITION BY P.category_id ORDER BY P.units_in_stock) AS urgencia', 'Un ranking por categoría. Sin `DESC`, el 1 es el que menos tiene. En un empate repite puesto y no salta.'],
        ['FROM products P', 'Los 77 productos.'],
        ['JOIN categories C', 'Para el nombre de la categoría.'],
        ['  ON P.category_id = C.category_id', 'La clave común. En la carne hay **tres** productos a 0, los tres en el puesto 1, y Tourtière, con 21, es el 2. Con `RANK` sería el 4. Antes de pedir nada, mira si siguen a la venta: esos tres están retirados.'],
      ],
      errores: [
        'Usar `RANK`: en bebidas, dulces, lácteos y carne hay empates, y los puestos saltan.',
        'Añadir `DESC`: el 1 sería el producto con el almacén lleno.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Un envío de 150 puede ser barato en un país y carísimo en otro. Finanzas quiere reclamar a los transportistas, empezando en cada país por el pedido que **más se pasa de lo normal**.',
      enunciado: 'Con una CTE, calcula el `freight` medio de cada `ship_country`. Después obtén `ship_country`, `order_id`, `exceso` (el `freight` del pedido menos la media de **su** país, con 2 decimales) y `puesto`: un ranking por país donde el **1 es el que más se pasa**. Los empates comparten puesto y no hay saltos.',
      columnas: ['ship_country', 'order_id', 'exceso', 'puesto'],
      solucion: 'WITH media_pais AS (\n  SELECT ship_country, AVG(freight) AS media\n  FROM orders\n  GROUP BY ship_country\n)\nSELECT O.ship_country, O.order_id,\n  ROUND((O.freight - M.media)::numeric, 2) AS exceso,\n  DENSE_RANK() OVER(PARTITION BY O.ship_country ORDER BY O.freight - M.media DESC) AS puesto\nFROM orders O\nJOIN media_pais M\n  ON O.ship_country = M.ship_country',
      tambienValen: [
        'WITH m AS (SELECT ship_country, AVG(freight) AS media FROM orders GROUP BY ship_country), d AS (SELECT O.ship_country, O.order_id, O.freight, ROUND(CAST(O.freight - m.media AS NUMERIC), 2) AS exceso FROM orders O LEFT JOIN m ON O.ship_country = m.ship_country) SELECT ship_country, order_id, exceso, DENSE_RANK() OVER(PARTITION BY ship_country ORDER BY freight DESC) AS puesto FROM d',
      ],
      pistas: [
        'La CTE tiene una fila por país con su `AVG(freight)`. Únela a `orders` por `ship_country` y ya puedes restar.',
        'Dentro del `OVER` se puede ordenar por un cálculo: `ORDER BY O.freight - M.media DESC`. El alias `exceso` ahí no sirve.',
      ],
      explicacion: [
        ['WITH media_pais AS (', 'Primer paso: lo normal en cada país.'],
        ['  SELECT ship_country, AVG(freight) AS media', 'El país y su flete medio.'],
        ['  FROM orders', 'Todos los pedidos.'],
        ['  GROUP BY ship_country', 'Una fila por país: 21.'],
        [')', 'Fin de la CTE.'],
        ['SELECT O.ship_country, O.order_id,', 'Cada pedido, uno a uno.'],
        ['  ROUND((O.freight - M.media)::numeric, 2) AS exceso,', 'Lo que se pasa de la media. En negativo, costó menos de lo normal.'],
        ['  DENSE_RANK() OVER(PARTITION BY O.ship_country ORDER BY O.freight - M.media DESC) AS puesto', 'El exceso **más grande**, puesto 1. Se repite la resta porque el alias no existe dentro del `OVER`.'],
        ['FROM orders O', 'Los pedidos.'],
        ['JOIN media_pais M', 'Al lado de cada uno…'],
        ['  ON O.ship_country = M.ship_country', '…la media de su país. En Portugal gana el 11007: costó 152.74 más de lo normal. El segundo solo se pasa 39.50.'],
      ],
      errores: [
        'Dejar el `ORDER BY` sin `DESC`: el puesto 1 sería el envío más barato del país.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'RRHH quiere ver cómo cambia la posición de cada empleado de un año a otro, según los **pedidos** que gestiona. Obtén `anio` (de `order_date`), `last_name` (en `employees`), `pedidos` y `puesto`: un ranking **independiente para cada año**, con el 1 para quien más pedidos lleva. Si dos empatan, comparten puesto y el siguiente número **se salta**.',
      columnas: ['anio', 'last_name', 'pedidos', 'puesto'],
      solucion: 'WITH pedidos_anio AS (\n  SELECT EXTRACT(YEAR FROM order_date) AS anio, employee_id, COUNT(*) AS pedidos\n  FROM orders\n  GROUP BY anio, employee_id\n)\nSELECT P.anio, E.last_name, P.pedidos,\n  RANK() OVER(PARTITION BY P.anio ORDER BY P.pedidos DESC) AS puesto\nFROM pedidos_anio P\nJOIN employees E\n  ON P.employee_id = E.employee_id',
      tambienValen: [
        "SELECT DATE_PART('year', O.order_date) AS anio, E.last_name, COUNT(*) AS pedidos, RANK() OVER(PARTITION BY DATE_PART('year', O.order_date) ORDER BY COUNT(*) DESC) AS puesto FROM orders O JOIN employees E ON O.employee_id = E.employee_id GROUP BY DATE_PART('year', O.order_date), E.last_name ORDER BY anio, puesto",
      ],
      pistas: [
        'Dos pasos. Primero, una CTE con una fila por año y empleado, y sus pedidos. Después, el ranking sobre esa tabla, que vuelve a empezar cada año.',
        'CTE: `EXTRACT(YEAR FROM order_date) AS anio, employee_id, COUNT(*) AS pedidos`. Fuera: `RANK() OVER(PARTITION BY P.anio ORDER BY P.pedidos DESC)`.',
      ],
      explicacion: [
        ['WITH pedidos_anio AS (', 'Primer paso: contar.'],
        ['  SELECT EXTRACT(YEAR FROM order_date) AS anio, employee_id, COUNT(*) AS pedidos', 'El año, el empleado y cuántos pedidos llevó.'],
        ['  FROM orders', 'Los pedidos.'],
        ['  GROUP BY anio, employee_id', 'Una fila por año y empleado: 27.'],
        [')', 'Fin de la CTE. Desde aquí, `anio` y `pedidos` son columnas normales y sirven dentro del `OVER`.'],
        ['SELECT P.anio, E.last_name, P.pedidos,', 'Lo que verá RRHH.'],
        ['  RANK() OVER(PARTITION BY P.anio ORDER BY P.pedidos DESC) AS puesto', 'Un ranking por año. En 1996, Buchanan y King empatan en el 7 y el siguiente es el 9.'],
        ['FROM pedidos_anio P', 'La tabla temporal.'],
        ['JOIN employees E', 'Para el apellido.'],
        ['  ON P.employee_id = E.employee_id', 'Peacock es la número 1 los tres años. Fuller sube del 5 al 3, y Callahan baja del 3 al 5. El **puesto** se puede comparar aunque 1998 acabe en mayo; el número de pedidos, no.'],
      ],
      errores: [
        'Olvidar el `PARTITION BY`: 1997 es el único año completo y sus empleados ocuparían casi todos los primeros puestos.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'El equipo de **Francia** va a llamar a cada cliente por su **último pedido**, para saber si llegó bien y si quiere repetir. Obtén **una fila por cliente** con `company_name` (en `customers`, con `country` igual a `France`), `order_id` y `order_date`. Si el último día hizo dos pedidos, quédate con el de `order_id` más alto.',
      columnas: ['company_name', 'order_id', 'order_date'],
      solucion: "WITH ultimos AS (\n  SELECT C.company_name, O.order_id, O.order_date,\n    ROW_NUMBER() OVER(PARTITION BY O.customer_id ORDER BY O.order_date DESC, O.order_id DESC) AS puesto\n  FROM orders O\n  JOIN customers C\n    ON O.customer_id = C.customer_id\n  WHERE C.country = 'France'\n)\nSELECT company_name, order_id, order_date\nFROM ultimos\nWHERE puesto = 1",
      tambienValen: [
        "SELECT C.company_name, U.order_id, U.order_date FROM (SELECT customer_id, order_id, order_date, RANK() OVER(PARTITION BY customer_id ORDER BY order_date DESC, order_id DESC) AS n FROM orders) U JOIN customers C ON U.customer_id = C.customer_id WHERE U.n = 1 AND C.country = 'France' ORDER BY U.order_date",
      ],
      pistas: [
        'Numera los pedidos de cada cliente, del más nuevo al más antiguo, dentro de una CTE. Fuera, quédate con el número 1.',
        'Dentro del `OVER` van dos columnas en el orden: `ORDER BY O.order_date DESC, O.order_id DESC`. La segunda desempata los pedidos del mismo día.',
      ],
      explicacion: [
        ['WITH ultimos AS (', 'Primer paso: numerar los pedidos.'],
        ['  SELECT C.company_name, O.order_id, O.order_date,', 'Lo que necesita quien llama.'],
        ['    ROW_NUMBER() OVER(PARTITION BY O.customer_id ORDER BY O.order_date DESC, O.order_id DESC) AS puesto', 'En cada cliente, el pedido más reciente lleva el 1. A igual fecha, gana el `order_id` más alto.'],
        ['  FROM orders O', 'Los pedidos.'],
        ['  JOIN customers C', 'Para el nombre y el país.'],
        ['    ON O.customer_id = C.customer_id', 'La clave común.'],
        ["  WHERE C.country = 'France'", 'Solo los clientes de Francia.'],
        [')', 'Fin de la CTE.'],
        ['SELECT company_name, order_id, order_date', 'El puesto ya no hace falta enseñarlo.'],
        ['FROM ultimos', 'La lista numerada.'],
        ['WHERE puesto = 1', 'Quedan **10** clientes. La corne d\'abondance hizo dos pedidos el 24 de marzo y sale solo una vez, con el 10973. Vins et alcools Chevalier no compra desde noviembre: esa llamada es la más urgente.'],
      ],
      errores: [
        'Usar `RANK` ordenando solo por la fecha: La corne d\'abondance sale dos veces.',
        'Escribir `MAX(order_date)` con `GROUP BY`: tienes la fecha, pero no el número del pedido.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Compras negocia con los distribuidores y quiere llevar preparados los **3 envíos más caros de cada uno**. El ranking está bien pensado, pero la consulta da error. Ejecútala, lee el mensaje y corrígela: ¿en qué momento se calculan los puestos? Tienen que salir las mismas 4 columnas.',
      codigoConError: 'SELECT S.company_name, O.order_id, O.freight,\n  RANK() OVER(PARTITION BY O.ship_via ORDER BY O.freight DESC) AS puesto\nFROM orders O\nJOIN shippers S\n  ON O.ship_via = S.shipper_id\nWHERE puesto <= 3',
      solucion: 'WITH ranking AS (\n  SELECT S.company_name, O.order_id, O.freight,\n    RANK() OVER(PARTITION BY O.ship_via ORDER BY O.freight DESC) AS puesto\n  FROM orders O\n  JOIN shippers S\n    ON O.ship_via = S.shipper_id\n)\nSELECT company_name, order_id, freight, puesto\nFROM ranking\nWHERE puesto <= 3',
      tambienValen: [
        'SELECT * FROM (SELECT S.company_name, O.order_id, O.freight, RANK() OVER(PARTITION BY O.ship_via ORDER BY O.freight DESC) AS puesto FROM orders O JOIN shippers S ON O.ship_via = S.shipper_id) R WHERE puesto < 4 ORDER BY company_name, puesto',
      ],
      pistas: [
        'El `WHERE` se ejecuta antes que el `SELECT`: cuando filtra, la columna `puesto` todavía no existe. Hacen falta dos pasos.',
        'Mete toda la consulta, menos el `WHERE`, en `WITH ranking AS ( … )`. Después, `SELECT … FROM ranking WHERE puesto <= 3`.',
      ],
      explicacion: [
        ['WITH ranking AS (', '**El arreglo:** el ranking, dentro de una CTE.'],
        ['  SELECT S.company_name, O.order_id, O.freight,', 'El distribuidor, el pedido y su flete.'],
        ['    RANK() OVER(PARTITION BY O.ship_via ORDER BY O.freight DESC) AS puesto', 'Un ranking por distribuidor. Estaba bien.'],
        ['  FROM orders O', 'Los pedidos.'],
        ['  JOIN shippers S', 'Para el nombre del distribuidor.'],
        ['    ON O.ship_via = S.shipper_id', 'La clave común.'],
        [')', 'Fin de la CTE: `puesto` ya está calculado.'],
        ['SELECT company_name, order_id, freight, puesto', 'Las columnas que se piden.'],
        ['FROM ranking', 'La tabla temporal.'],
        ['WHERE puesto <= 3', 'Ahora sí se puede filtrar. Salen **9** envíos, 3 por distribuidor. El más caro es de Federal Shipping (1007.64), y los tres de United Package pasan de 800: ahí hay más que negociar.'],
      ],
      errores: [
        'Cambiar el `WHERE` por `LIMIT 3`: salen 3 filas en total, no 3 de cada distribuidor.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'El catálogo de Navidad lleva, de cada categoría, los productos con los **4 precios más altos**. La consulta no da error, pero el responsable de bebidas se queja: tiene **cuatro** bebidas a 18 y en la lista solo aparece una. Mira la tabla. ¿Qué hace la función con los empates? Corrígela para que entren todas.',
      datos: ['SELECT product_name, unit_price FROM products WHERE category_id = 1 AND unit_price >= 15 ORDER BY unit_price DESC, product_name'],
      codigoConError: 'WITH ranking AS (\n  SELECT category_id, product_name, unit_price,\n    ROW_NUMBER() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto\n  FROM products\n)\nSELECT category_id, product_name, unit_price, puesto\nFROM ranking\nWHERE puesto <= 4',
      solucion: 'WITH ranking AS (\n  SELECT category_id, product_name, unit_price,\n    DENSE_RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto\n  FROM products\n)\nSELECT category_id, product_name, unit_price, puesto\nFROM ranking\nWHERE puesto <= 4',
      tambienValen: [
        'WITH ranking AS (SELECT category_id, product_name, unit_price, RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto FROM products) SELECT * FROM ranking WHERE puesto <= 4 ORDER BY category_id, puesto',
      ],
      pistas: [
        '`ROW_NUMBER` da a las cuatro bebidas de 18 los números 4, 5, 6 y 7. ¿Cuáles pasan el filtro?',
        'Solo hay que cambiar el nombre de la función, por una que dé el **mismo** puesto a los que cuestan lo mismo.',
      ],
      explicacion: [
        ['WITH ranking AS (', 'La CTE estaba bien planteada.'],
        ['  SELECT category_id, product_name, unit_price,', 'Las columnas del catálogo.'],
        ['    DENSE_RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto', '**El arreglo.** Las cuatro bebidas de 18 comparten el puesto 4. Como se piden "los 4 precios", la función que cuenta precios distintos es `DENSE_RANK`.'],
        ['  FROM products', 'Los 77 productos.'],
        [')', 'Fin de la CTE.'],
        ['SELECT category_id, product_name, unit_price, puesto', 'Lo que se imprime.'],
        ['FROM ranking', 'La tabla temporal.'],
        ['WHERE puesto <= 4', 'Pasa de 32 productos a **35**. Con `RANK` sale lo mismo aquí, porque el empate está justo en el último puesto; con un empate más arriba, darían listas distintas.'],
      ],
      errores: [
        'Subir el filtro a `puesto <= 7`: entran las bebidas, pero también productos de más en las otras categorías.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'La directora financiera sospecha que algunos empleados **cierran ventas a base de descuentos**. Si comparas los euros regalados, siempre sale mal quien más vende. Lo justo es mirar **qué parte de lo que vende** regala cada uno.',
      enunciado: 'Para cada empleado, calcula lo que habría cobrado sin descuentos (`bruto`: la suma de `quantity * unit_price`) y lo que ha descontado (la suma de `quantity * unit_price * discount`), con `order_details`. Obtén `last_name`, `bruto` (redondeado **sin decimales**), `pct_descuento` (lo descontado entre el bruto, de 0 a 100 y con 2 decimales) y `puesto` (el 1, para el que más porcentaje descuenta), del puesto 1 al último.',
      columnas: ['last_name', 'bruto', 'pct_descuento', 'puesto'],
      ordenImporta: true,
      solucion: 'WITH venta_empleado AS (\n  SELECT O.employee_id,\n    SUM(D.quantity * D.unit_price) AS bruto,\n    SUM(D.quantity * D.unit_price * D.discount) AS descontado\n  FROM order_details D\n  JOIN orders O\n    ON D.order_id = O.order_id\n  GROUP BY O.employee_id\n)\nSELECT E.last_name,\n  ROUND(V.bruto::numeric) AS bruto,\n  ROUND((V.descontado / V.bruto * 100)::numeric, 2) AS pct_descuento,\n  RANK() OVER(ORDER BY V.descontado / V.bruto DESC) AS puesto\nFROM venta_empleado V\nJOIN employees E\n  ON V.employee_id = E.employee_id\nORDER BY puesto',
      tambienValen: [
        'SELECT E.last_name, ROUND(SUM(D.quantity * D.unit_price)::numeric) AS bruto, ROUND((100 * SUM(D.quantity * D.unit_price * D.discount) / SUM(D.quantity * D.unit_price))::numeric, 2) AS pct_descuento, DENSE_RANK() OVER(ORDER BY SUM(D.quantity * D.unit_price * D.discount) / SUM(D.quantity * D.unit_price) DESC) AS puesto FROM orders O JOIN order_details D ON O.order_id = D.order_id JOIN employees E ON O.employee_id = E.employee_id GROUP BY E.last_name ORDER BY puesto',
      ],
      pistas: [
        'Primero, una CTE con **una fila por empleado**: `order_details` unida a `orders`, y dos sumas, el bruto y lo descontado.',
        'Fuera, une la CTE con `employees` para el apellido. El porcentaje es `V.descontado / V.bruto * 100`, y esa misma división va dentro del `OVER(ORDER BY … DESC)`.',
      ],
      explicacion: [
        ['WITH venta_empleado AS (', 'Primer paso: las dos sumas de cada empleado.'],
        ['  SELECT O.employee_id,', 'Quién llevó el pedido.'],
        ['    SUM(D.quantity * D.unit_price) AS bruto,', 'Lo que habría cobrado sin descuentos.'],
        ['    SUM(D.quantity * D.unit_price * D.discount) AS descontado', 'Lo que ha regalado. `discount` es 0.05, 0.10…'],
        ['  FROM order_details D', 'Las líneas de los pedidos.'],
        ['  JOIN orders O', 'Para saber de quién es cada pedido.'],
        ['    ON D.order_id = O.order_id', 'La clave común.'],
        ['  GROUP BY O.employee_id', 'Una fila por empleado: 9.'],
        [')', 'Fin de la CTE.'],
        ['SELECT E.last_name,', 'El empleado.'],
        ['  ROUND(V.bruto::numeric) AS bruto,', '`ROUND` sin segundo número quita los decimales.'],
        ['  ROUND((V.descontado / V.bruto * 100)::numeric, 2) AS pct_descuento,', 'De cada 100 €, cuántos regala.'],
        ['  RANK() OVER(ORDER BY V.descontado / V.bruto DESC) AS puesto', 'Se ordena por el porcentaje, no por los euros.'],
        ['FROM venta_empleado V', 'Las sumas.'],
        ['JOIN employees E', 'Para el apellido.'],
        ['  ON V.employee_id = E.employee_id', 'La clave común.'],
        ['ORDER BY puesto', 'King descuenta el **11.84 %**; el resto, entre el 4.81 y el 8.97. En euros, la que más regala es Peacock (17297), pero porque es la que más vende: en porcentaje es la tercera. **Qué le dirías a la directora:** que hable con King antes de sacar conclusiones. Puede que lleve a los clientes que ya tenían un descuento pactado.'],
      ],
      errores: [
        'Ordenar por los euros descontados: sale Peacock la primera, y es injusto.',
        'Hacer la media de `discount` con `AVG`: un 25 % en una línea de 10 € pesaría igual que en una de 10000.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El almacén tiene pocas estanterías junto a la puerta de carga, y quiere poner ahí lo que más se mueve. Como cada categoría se guarda en su propia zona, no sirve un top general: hace falta el **top 3 de cada una**. Aquí lo que cuenta son las cajas que se cogen, no el dinero.',
      enunciado: 'Con los pedidos de **1997**, obtén los 3 productos con más **unidades** vendidas (`quantity`) de cada categoría: `category_name`, `product_name`, `unidades` y `puesto`. Si dos empatan en el último puesto, tienen que entrar **los dos**.',
      columnas: ['category_name', 'product_name', 'unidades', 'puesto'],
      solucion: 'WITH unidades_1997 AS (\n  SELECT P.category_id, P.product_name, SUM(D.quantity) AS unidades\n  FROM orders O\n  JOIN order_details D\n    ON O.order_id = D.order_id\n  JOIN products P\n    ON D.product_id = P.product_id\n  WHERE EXTRACT(YEAR FROM O.order_date) = 1997\n  GROUP BY P.category_id, P.product_name\n),\nranking AS (\n  SELECT C.category_name, U.product_name, U.unidades,\n    RANK() OVER(PARTITION BY U.category_id ORDER BY U.unidades DESC) AS puesto\n  FROM unidades_1997 U\n  JOIN categories C\n    ON U.category_id = C.category_id\n)\nSELECT category_name, product_name, unidades, puesto\nFROM ranking\nWHERE puesto <= 3',
      tambienValen: [
        "WITH r AS (SELECT C.category_name, P.product_name, SUM(D.quantity) AS unidades, DENSE_RANK() OVER(PARTITION BY C.category_name ORDER BY SUM(D.quantity) DESC) AS puesto FROM order_details D JOIN orders O ON D.order_id = O.order_id JOIN products P ON D.product_id = P.product_id JOIN categories C ON P.category_id = C.category_id WHERE O.order_date BETWEEN '1997-01-01' AND '1997-12-31' GROUP BY C.category_name, P.product_name) SELECT * FROM r WHERE puesto <= 3 ORDER BY category_name, puesto",
      ],
      pistas: [
        'Tres pasos: 1) las unidades de cada producto en 1997; 2) su puesto dentro de la categoría; 3) quedarte con los puestos 1 a 3. Los dos primeros van en CTE.',
        'El primer paso une `orders` (la fecha), `order_details` (`quantity`) y `products` (la categoría). En el segundo, `RANK() OVER(PARTITION BY U.category_id ORDER BY U.unidades DESC)`: los empates entran.',
      ],
      explicacion: [
        ['WITH unidades_1997 AS (', 'Paso 1: contar unidades.'],
        ['  SELECT P.category_id, P.product_name, SUM(D.quantity) AS unidades', 'Cada producto, su categoría y cuántas se vendieron.'],
        ['  FROM orders O', 'Aquí está la fecha.'],
        ['  JOIN order_details D', 'Aquí, la cantidad.'],
        ['    ON O.order_id = D.order_id', 'La clave común.'],
        ['  JOIN products P', 'Aquí, la categoría.'],
        ['    ON D.product_id = P.product_id', 'La clave común.'],
        ['  WHERE EXTRACT(YEAR FROM O.order_date) = 1997', 'Solo un año, y completo.'],
        ['  GROUP BY P.category_id, P.product_name', 'Una fila por producto: 77.'],
        ['),', 'Coma: viene otra CTE.'],
        ['ranking AS (', 'Paso 2: los puestos.'],
        ['  SELECT C.category_name, U.product_name, U.unidades,', 'Lo que se va a enseñar.'],
        ['    RANK() OVER(PARTITION BY U.category_id ORDER BY U.unidades DESC) AS puesto', 'Un ranking por categoría. Los empates comparten puesto.'],
        ['  FROM unidades_1997 U', 'Lee la CTE anterior.'],
        ['  JOIN categories C', 'Para el nombre de la categoría.'],
        ['    ON U.category_id = C.category_id', 'La clave común.'],
        [')', 'La última, sin coma.'],
        ['SELECT category_name, product_name, unidades, puesto', 'Paso 3: el resultado.'],
        ['FROM ranking', 'La tabla con los puestos.'],
        ['WHERE puesto <= 3', 'Salen **25** y no 24: Gula Malacca y Sirop d\'érable empatan a 396 en condimentos. **Qué le dirías al almacén:** esos 25 productos, un tercio del catálogo, son la mitad de las unidades que se mueven (12843 de 25489). Con ellos junto a la puerta, la mitad de lo que se coge queda a mano.'],
      ],
      errores: [
        'Usar `ROW_NUMBER`: salen 24 filas y uno de los dos condimentos empatados desaparece sin avisar.',
        'Contar líneas con `COUNT(*)` en vez de sumar `quantity`: una línea puede llevar 1 unidad o 100.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Ranking: `RANK() OVER(PARTITION BY grupo ORDER BY valor DESC) AS puesto`.',
      'Una ventana **añade una columna** y conserva todas las filas. `GROUP BY` las aplasta.',
      '`PARTITION BY`: vuelve a empezar en 1 en cada grupo. Sin él, un solo ranking para todo.',
      'Empates: `ROW_NUMBER` **1, 2, 3, 4** · `RANK` **1, 2, 2, 4** · `DENSE_RANK` **1, 2, 2, 3**.',
      'Una sola fila por grupo (el último pedido): `ROW_NUMBER` con otra columna en el `ORDER BY` para desempatar.',
      'Top N de cada grupo: ranking en una **CTE** y, fuera, `WHERE puesto <= 3`. Nunca en el mismo `SELECT`.',
      'Ranking de totales: `RANK() OVER(ORDER BY COUNT(*) DESC)` con su `GROUP BY`. Dentro del `OVER` no valen los alias.',
      'El `ORDER BY` del `OVER` reparte puestos. Para **ver** la lista ordenada, otro al final.',
    ],
    codigo: 'WITH ranking AS (\n  SELECT category_id, product_name, unit_price,\n    DENSE_RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC) AS puesto\n  FROM products\n)\nSELECT category_id, product_name, unit_price, puesto\nFROM ranking\nWHERE puesto <= 3\nORDER BY category_id, puesto',
  },

  test: [
    {
      pregunta: 'La tabla `products` tiene 77 productos de 8 categorías. ¿Cuántas filas devuelve un `SELECT` con `RANK() OVER(PARTITION BY category_id ORDER BY unit_price DESC)`, sin `WHERE` ni `GROUP BY`?',
      opciones: ['77', '8', '85', '1'],
      correcta: 0,
      explicacion: 'Una función de ventana no junta filas: cada producto sigue en la suya, con su puesto al lado. Las 8 filas saldrían con un `GROUP BY category_id`.',
    },
    {
      pregunta: 'Mira los pedidos de cada ciudad. ¿Cuántas filas devuelve esta consulta?',
      base: 'ordenes',
      datos: ['SELECT ciudad, cliente, importe FROM Ordenes ORDER BY ciudad, importe DESC'],
      codigoPregunta: 'WITH ranking AS (\n  SELECT ciudad, cliente, importe,\n    RANK() OVER(PARTITION BY ciudad ORDER BY importe DESC) AS puesto\n  FROM Ordenes\n)\nSELECT ciudad, cliente, importe\nFROM ranking\nWHERE puesto <= 2',
      opciones: ['5', '4', '2', '3'],
      correcta: 0,
      explicacion: 'En Bilbao entran tres: el de 1500 y los **dos** de 900, que comparten el puesto 2. En Valencia, dos: 1600 y 800. Con `ROW_NUMBER` habrían sido 4.',
    },
    {
      pregunta: 'Cuatro productos cuestan 50, 40, 40 y 30. Los puestos salen 1, 2, 2 y 4. ¿Qué función se ha usado?',
      opciones: ['RANK', 'DENSE_RANK', 'ROW_NUMBER', 'Cualquiera de las tres'],
      correcta: 0,
      explicacion: '`RANK` repite el puesto en el empate y luego salta: el de 30 tiene tres por delante, así que es el 4. `DENSE_RANK` daría 1, 2, 2, 3 y `ROW_NUMBER`, 1, 2, 3, 4.',
    },
    {
      pregunta: 'Quieres los 3 pedidos con más importe de cada cliente. ¿Dónde va la condición `puesto <= 3`?',
      opciones: [
        'En el WHERE de la consulta que lee la CTE del ranking',
        'En el WHERE de la misma consulta que calcula el ranking',
        'En el HAVING de la misma consulta que calcula el ranking',
        'Dentro del OVER, detrás del ORDER BY',
      ],
      correcta: 0,
      explicacion: 'El `WHERE` y el `HAVING` se calculan antes que las ventanas, cuando todavía no hay puestos. Por eso el ranking va en una CTE (o en una subconsulta) y el filtro, fuera.',
    },
    {
      pregunta: 'Escribes `RANK() OVER(ORDER BY freight DESC)` y no pones ningún otro `ORDER BY`. ¿Qué es seguro?',
      opciones: [
        'Los puestos están bien, pero las filas pueden salir en cualquier orden',
        'Las filas salen siempre del puesto 1 al último',
        'Da error: falta el ORDER BY del final',
        'Todas las filas tienen el puesto 1',
      ],
      correcta: 0,
      explicacion: 'El `ORDER BY` del `OVER` solo reparte los puestos. Si la lista tiene que verse ordenada, añade `ORDER BY puesto` al final de la consulta.',
    },
  ],
};
