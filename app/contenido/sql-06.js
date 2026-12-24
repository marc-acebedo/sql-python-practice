// Tema SQL-6 · Funciones de agregado
// GROUP BY y HAVING van en el tema 7.

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: '"¿Cuántos pedidos llegaron tarde?", "¿cuánto tarda de media un envío?", "¿cuánto ha gastado este cliente?". Son las primeras preguntas de cualquier informe, y no se responden con una lista de filas sino con **un número**. Las funciones de agregado resumen muchas filas en un solo valor: un total, una media, un máximo.',

  explicacion: {
    bullets: [
      'Una **función de agregado** coge muchas filas y devuelve **un solo valor**: `COUNT(*)` sobre `orders` → `830`.',
      '**COUNT** cuenta: `COUNT(*)` y `COUNT(1)` cuentan **filas** (las dos hacen lo mismo). `COUNT(columna)` cuenta solo los valores que **no son nulos**.',
      '`COUNT(DISTINCT columna)` cuenta los valores **distintos**: 830 pedidos, pero solo 89 clientes distintos.',
      '**SUM** suma, **AVG** hace la media, **MIN** da el más bajo y **MAX** el más alto. `MIN` y `MAX` también valen con fechas y textos.',
      'Los **nulos se ignoran**: `AVG(shipped_date - order_date)` hace la media solo de los pedidos que ya se han enviado.',
      'El **`WHERE` va antes**: primero se eligen las filas y después se resumen. `COUNT(*) … WHERE shipped_date > required_date` cuenta solo los retrasados.',
      'Dentro de la función puede ir un cálculo (`AVG(shipped_date - order_date)`) y se pueden poner varias funciones en el mismo `SELECT`.',
      'Sin `GROUP BY` (tema 7), en el `SELECT` **solo** puede haber funciones de agregado: `SELECT customer_id, COUNT(*)` da error.',
    ],
    sintaxis: [
      { codigo: 'SELECT COUNT(*) AS pedidos,', nota: 'Cuántas filas quedan.' },
      { codigo: '       ROUND(AVG(shipped_date - order_date), 2) AS media_dias', nota: 'La media de un cálculo, redondeada a 2 decimales.' },
      { codigo: 'FROM orders', nota: 'La tabla.' },
      { codigo: 'WHERE shipped_date > required_date', nota: 'Opcional: filtra las filas ANTES de resumirlas.' },
    ],
    operadoresTitulo: 'Funciones de agregado',
    operadoresColumnas: ['Función', 'Qué devuelve'],
    operadores: [
      { op: 'COUNT(*) · COUNT(1)', significa: 'el número de filas', ejemplo: 'COUNT(*)' },
      { op: 'COUNT(columna)', significa: 'cuántos valores no nulos tiene la columna', ejemplo: 'COUNT(shipped_date)' },
      { op: 'COUNT(DISTINCT columna)', significa: 'cuántos valores distintos hay', ejemplo: 'COUNT(DISTINCT customer_id)' },
      { op: 'SUM(x)', significa: 'la suma de todos los valores', ejemplo: 'SUM(quantity)' },
      { op: 'AVG(x)', significa: 'la media (el promedio)', ejemplo: 'AVG(unit_price)' },
      { op: 'MIN(x)', significa: 'el valor más bajo (o la fecha más antigua)', ejemplo: 'MIN(order_date)' },
      { op: 'MAX(x)', significa: 'el valor más alto (o la fecha más reciente)', ejemplo: 'MAX(freight)' },
    ],
    ejemplos: [
      {
        titulo: 'Resumir la tabla de Empleados',
        base: 'empleados',
        sql: 'SELECT COUNT(1) AS num_empleados,\n       AVG(Edad) AS edad_media,\n       MIN(Edad) AS mas_joven,\n       MAX(Edad) AS mas_mayor\nFROM Empleados',
        comentarios: [
          '`COUNT(1)`: cuenta las filas → 8 empleados.',
          '`AVG(Edad)`: la media de las 8 edades → 45.',
          '`MIN` y `MAX`: la edad más baja (26) y la más alta (64).',
          'Las 8 filas se resumen en **una sola**, con 4 columnas.',
        ],
        minireto: {
          pregunta: "Añade `WHERE Posición = 'Ventas'` al final. ¿Cuántos empleados quedan y qué edad media tienen?",
          respuesta: '3 personas de Ventas (Iván, Esteban y Pilar), con una media de 52 años. El `WHERE` elige las filas y después se resumen solo esas.',
        },
      },
      {
        titulo: 'Tres formas de contar',
        sql: 'SELECT COUNT(*) AS filas,\n       COUNT(shipped_date) AS enviados,\n       COUNT(DISTINCT customer_id) AS clientes\nFROM orders',
        comentarios: [
          '`COUNT(*)`: todas las filas de `orders` → 830 pedidos.',
          '`COUNT(shipped_date)`: solo los que tienen fecha de envío → 809 (los otros 21 aún no se han enviado: su fecha está vacía).',
          '`COUNT(DISTINCT customer_id)`: cada cliente cuenta una vez, aunque tenga muchos pedidos → 89 clientes.',
        ],
        minireto: {
          pregunta: 'Añade `WHERE shipped_date > required_date` (los pedidos con retraso). ¿Qué tres números saldrán?',
          respuesta: '37, 37 y 28: hay 37 pedidos con retraso (todos tienen fecha de envío, claro) y son de 28 clientes distintos.',
        },
      },
    ],
    erroresTipicos: [
      'Mezclar una columna normal con un agregado sin `GROUP BY`: `SELECT customer_id, COUNT(*) FROM orders` da error. Eso es el tema 7.',
      'Usar `COUNT(columna)` para contar filas: si la columna tiene nulos, salen menos. Para contar filas, `COUNT(*)` o `COUNT(1)`.',
      'Olvidar el `DISTINCT` al contar clientes o países: `COUNT(customer_id)` en `orders` cuenta pedidos, no clientes.',
      'Poner un agregado en el `WHERE` (`WHERE COUNT(*) > 5`): da error. Para filtrar por un agregado está el `HAVING` (tema 7).',
    ],
  },

  videos: [
    {
      titulo: 'Learn SQL Beginner to Advanced in Under 4 Hours (capítulo "Group By")',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=OT1RErkfLNQ&t=2034s',
      duracion: 'capítulo de 10 min (empieza en el 33:54)',
      idioma: 'Inglés',
      nota: 'Usa MySQL, pero `AVG`, `MAX`, `MIN` y `COUNT` se escriben igual. Mezcla las funciones con `GROUP BY`, que veremos en el tema 7: fíjate sobre todo en las funciones.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'Mira la tabla de Empleados. ¿Qué devuelve esta consulta?',
      datos: ['SELECT * FROM Empleados'],
      codigo: "SELECT COUNT(1)\nFROM Empleados\nWHERE Posición = 'Ventas'",
      opciones: [
        { texto: '3', porque: 'Hay 3 personas en Ventas (Iván, Esteban y Pilar). El `WHERE` deja esas 3 filas y `COUNT(1)` las cuenta.' },
        { texto: '8', porque: '8 son todos los empleados: eso saldría sin el `WHERE`.' },
        { texto: '1', porque: '`COUNT(1)` no devuelve siempre 1: el 1 no es lo que se cuenta, solo dice "cuenta cada fila".' },
        { texto: 'Ventas', porque: '`COUNT` devuelve un número, no un texto: cuántas filas hay.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Mira estos 8 pedidos: algunos aún no se han enviado. ¿Qué dos números devuelve la consulta?',
      datos: ['SELECT order_id, order_date, shipped_date FROM orders WHERE order_id BETWEEN 11055 AND 11062'],
      codigo: 'SELECT COUNT(*), COUNT(shipped_date)\nFROM orders\nWHERE order_id BETWEEN 11055 AND 11062',
      opciones: [
        { texto: '8 y 4', porque: '`COUNT(*)` cuenta las 8 filas; `COUNT(shipped_date)` se salta las 4 que tienen la fecha de envío vacía (`NULL`).' },
        { texto: '8 y 8', porque: '`COUNT(columna)` no cuenta los nulos: los pedidos sin fecha de envío no suman.' },
        { texto: '4 y 4', porque: '`COUNT(*)` cuenta todas las filas, tengan nulos o no.' },
        { texto: '4 y 8', porque: 'Es al revés: `COUNT(*)` nunca da menos que `COUNT(columna)`.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Cada pedido tiene una fecha límite (`required_date`). Completa la consulta que calcula **cuántos días de plazo dan de media los clientes**, con **2 decimales**.',
      plantilla: 'SELECT ROUND([[AVG]](required_date - order_date), [[2]]) AS plazo_medio\nFROM orders',
      solucion: 'SELECT ROUND(AVG(required_date - order_date), 2) AS plazo_medio\nFROM orders',
      pistas: [
        'El primer hueco es la función que calcula la **media** (en inglés, *average*).',
        'El segundo hueco son los decimales que pide el enunciado.',
      ],
      explicacion: [
        ['SELECT ROUND(AVG(required_date - order_date), 2)', 'Para cada pedido, los días entre la fecha del pedido y la fecha límite; `AVG` hace la media y `ROUND` la deja con 2 decimales → 27.88 días, unas cuatro semanas.'],
        ['  AS plazo_medio', 'El nombre de la columna.'],
        ['FROM orders', 'La tabla de pedidos.'],
      ],
      errores: [
        'Restar al revés (`order_date - required_date`): la media sale negativa.',
        'Aquí `ROUND` funciona sin `::numeric`: restar fechas da días enteros y su media ya es NUMERIC.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'En el almacén aseguran que casi nada tarda más de **tres semanas** en salir. Compruébalo: ¿**cuántos** pedidos tardaron más de 21 días entre que se hicieron (`order_date`) y se enviaron (`shipped_date`)?',
      solucion: 'SELECT COUNT(*) AS pedidos_lentos\nFROM orders\nWHERE shipped_date - order_date > 21',
      tambienValen: [
        'SELECT COUNT(1) FROM orders WHERE shipped_date > order_date + 21 AND shipped_date IS NOT NULL',
        'SELECT COUNT(order_id) FROM orders WHERE shipped_date - order_date >= 22',
      ],
      pistas: [
        'Primero filtra los pedidos lentos con `WHERE` y después cuéntalos.',
        '`COUNT(*)` con `WHERE shipped_date - order_date > 21`.',
      ],
      explicacion: [
        ['SELECT COUNT(*) AS pedidos_lentos', 'Cuenta las filas que quedan después del filtro.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date - order_date > 21', 'Solo los que tardaron más de 21 días. Salen 57 de 830: casi 7 de cada 100.'],
      ],
      errores: [
        'Sin el `WHERE` salen los 830 pedidos.',
        'Los pedidos sin enviar (`shipped_date` vacío) no entran: una resta con un nulo da nulo, y nunca cumple la condición.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Dirección prepara el informe del **primer trimestre de 1998**. Cuenta los pedidos hechos **del 1 de enero al 31 de marzo de 1998**, los dos días incluidos.',
      solucion: "SELECT COUNT(order_id) AS pedidos\nFROM orders\nWHERE order_date BETWEEN '1998-01-01' AND '1998-03-31'",
      tambienValen: [
        "SELECT COUNT(*) FROM orders WHERE order_date >= '1998-01-01' AND order_date < '1998-04-01'",
        'SELECT COUNT(*) FROM orders WHERE EXTRACT(YEAR FROM order_date) = 1998 AND EXTRACT(MONTH FROM order_date) <= 3',
      ],
      pistas: [
        'Filtra por la fecha del pedido y cuenta las filas.',
        "Las fechas van entre comillas y en formato año-mes-día: `BETWEEN '1998-01-01' AND '1998-03-31'`.",
      ],
      explicacion: [
        ['SELECT COUNT(order_id) AS pedidos', '`order_id` nunca es nulo, así que contar esa columna es lo mismo que contar filas.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE order_date BETWEEN '1998-01-01' AND '1998-03-31'", 'Los dos extremos entran. Salen 182.'],
      ],
      errores: [
        "Escribir la fecha como `01/01/1998`: PostgreSQL la quiere así: `'1998-01-01'`.",
        'Usar `>` y `<` en lugar de `>=` y `<=`: se quedan fuera los pedidos del primer día y del último.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Marketing quiere saber el alcance de Northwind: ¿cuántos **clientes distintos** han hecho algún pedido y a cuántos **países distintos** se han enviado pedidos? Dos columnas, a partir de la tabla `orders`.',
      solucion: 'SELECT COUNT(DISTINCT customer_id) AS clientes,\n       COUNT(DISTINCT ship_country) AS paises\nFROM orders',
      pistas: [
        'En `orders` cada cliente y cada país salen muchas veces (una por pedido): tienes que contar los valores **distintos**.',
        '`COUNT(DISTINCT customer_id)` y `COUNT(DISTINCT ship_country)`, separados por una coma.',
      ],
      explicacion: [
        ['SELECT COUNT(DISTINCT customer_id) AS clientes,', 'Cada cliente cuenta una sola vez → 89.'],
        ['       COUNT(DISTINCT ship_country) AS paises', 'Cada país de envío, una vez → 21.'],
        ['FROM orders', 'Los pedidos: así solo salen los clientes que han pedido algo (en `customers` hay 91).'],
      ],
      errores: [
        'Sin `DISTINCT` salen 830 y 830: estarías contando pedidos.',
        'Escribir `DISTINCT COUNT(customer_id)`: el `DISTINCT` va **dentro** del paréntesis.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Para revisar los precios del catálogo: obtén el precio **más bajo**, el **más alto** y el **precio medio** (redondeado a **2 decimales**) de todos los productos.',
      solucion: 'SELECT MIN(unit_price) AS mas_barato,\n       MAX(unit_price) AS mas_caro,\n       ROUND(AVG(unit_price)::numeric, 2) AS precio_medio\nFROM products',
      tambienValen: [
        'SELECT MIN(unit_price), MAX(unit_price), ROUND(CAST(AVG(unit_price) AS NUMERIC), 2) FROM products',
        'SELECT ROUND(AVG(unit_price::numeric), 2), MAX(unit_price), MIN(unit_price) FROM products',
      ],
      pistas: [
        'Son tres funciones en el mismo `SELECT`: `MIN`, `MAX` y `AVG`, todas sobre `unit_price`.',
        '`unit_price` es `real`: para redondear la media, `ROUND(AVG(unit_price)::numeric, 2)` (tema 5).',
      ],
      explicacion: [
        ['SELECT MIN(unit_price) AS mas_barato,', 'El precio más bajo → 2.5.'],
        ['       MAX(unit_price) AS mas_caro,', 'El más alto → 263.5.'],
        ['       ROUND(AVG(unit_price)::numeric, 2) AS precio_medio', 'La media de los 77 productos, convertida a NUMERIC y redondeada → 28.83.'],
        ['FROM products', 'La tabla de productos.'],
      ],
      errores: [
        '`ROUND(AVG(unit_price), 2)` da error: la media de un `real` no es NUMERIC. Conviértela con `::numeric`.',
        'Sin redondear sale 28.83389…: el corrector te avisará de que falta el `ROUND`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Contabilidad tiene que cobrar el pedido **10324** y le falta el total. El importe de cada línea es `quantity × unit_price × (1 − discount)`; súmalas y **redondea a 2 decimales**.',
      datos: ['SELECT order_id, product_id, unit_price, quantity, discount FROM order_details WHERE order_id = 10324'],
      solucion: 'SELECT ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2) AS total_pedido\nFROM order_details\nWHERE order_id = 10324',
      tambienValen: [
        'SELECT SUM(ROUND(CAST((quantity * unit_price) * (1 - discount) AS NUMERIC), 2)) FROM order_details WHERE order_id = 10324',
        'SELECT ROUND(CAST(SUM(quantity * unit_price * (1 - discount)) AS NUMERIC), 2) FROM order_details WHERE order_id = 10324',
      ],
      pistas: [
        'Las líneas del pedido están en `order_details`: filtra el pedido 10324 y suma el importe de cada línea con `SUM(…)`.',
        'Dentro de `SUM` va el cálculo entero. El resultado es `real`: conviértelo con `::numeric` antes de `ROUND(…, 2)`.',
      ],
      explicacion: [
        ['SELECT ROUND(SUM(quantity * unit_price * (1 - discount))::numeric, 2)', '`SUM` suma el importe de las 5 líneas; `::numeric` lo convierte y `ROUND` lo deja con 2 decimales.'],
        ['  AS total_pedido', 'El nombre de la columna.'],
        ['FROM order_details', 'Las líneas de los pedidos (un pedido tiene una fila por producto).'],
        ['WHERE order_id = 10324', 'Solo el pedido 10324 → 5275.71.'],
      ],
      errores: [
        'Olvidar los paréntesis de `(1 - discount)`: sin ellos se multiplica antes y el descuento sale mal.',
        'Sumar solo `quantity * unit_price`: 4 de las 5 líneas llevan un 15 % de descuento, y se le cobraría de más.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'El catálogo tiene 77 productos y se quiere saber cuántos se han vendido **alguna vez**. La consulta no da error, pero dice 2155, y eso es imposible. Corrígela.',
      datos: ['SELECT order_id, product_id, quantity FROM order_details WHERE product_id = 11 ORDER BY order_id LIMIT 5'],
      codigoConError: 'SELECT COUNT(product_id) AS productos_vendidos\nFROM order_details',
      solucion: 'SELECT COUNT(DISTINCT product_id) AS productos_vendidos\nFROM order_details',
      pistas: [
        'Mira los datos: el producto 11 sale en muchos pedidos. ¿Cuántas veces lo estás contando?',
        'Cada producto tiene que contar una sola vez: falta una palabra dentro del `COUNT`.',
      ],
      explicacion: [
        ['SELECT COUNT(DISTINCT product_id) AS productos_vendidos', 'Cuenta cada producto una vez, aunque esté en muchos pedidos → 77: todo el catálogo se ha vendido alguna vez.'],
        ['FROM order_details', 'Las líneas de los pedidos: 2155 filas.'],
      ],
      errores: [
        '`COUNT(product_id)` da 2155: cuenta líneas de pedido, no productos.',
        'Contar las filas de `products`: da 77, pero eso es lo que hay en el catálogo, no lo que se ha vendido. Aquí coinciden por casualidad.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Se quiere el gasto de envío (`freight`) **más alto** y **más bajo** de todos los pedidos, pero la consulta da error. Corrígela para que devuelva solo esos dos valores.',
      codigoConError: 'SELECT order_id, MAX(freight) AS envio_max, MIN(freight) AS envio_min\nFROM orders',
      solucion: 'SELECT MAX(freight) AS envio_max, MIN(freight) AS envio_min\nFROM orders',
      pistas: [
        'Ejecútala y lee el error: dice que una columna "no puede ir suelta" junto a una función de agregado.',
        'El resultado es una sola fila para todos los pedidos: ¿qué `order_id` pondría ahí? Sobra una columna.',
      ],
      explicacion: [
        ['SELECT MAX(freight) AS envio_max,', 'El envío más caro → 1007.64.'],
        ['       MIN(freight) AS envio_min', 'El más barato → 0.02.'],
        ['FROM orders', 'Todos los pedidos.'],
      ],
      errores: [
        'Sin `GROUP BY`, en el `SELECT` solo pueden ir funciones de agregado: `order_id` no se puede resumir en una fila.',
        'Saber **qué** pedido tiene el envío máximo necesita una subconsulta o `ORDER BY … LIMIT 1` (temas 3 y 11).',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Los clientes de **Brasil** dicen que sus pedidos tardan mucho en salir. Antes de llamar al almacén, la responsable de la zona quiere tres cifras en una sola tabla.',
      enunciado: 'De los pedidos con `ship_country` igual a `Brazil`, obtén: **cuántos se han enviado ya** (los que tienen `shipped_date`), la **media de días que tardaron en salir** (fecha de envío − fecha del pedido, redondeada a **2 decimales**) y el **caso peor** en días.',
      solucion: "SELECT COUNT(shipped_date) AS enviados,\n       ROUND(AVG(shipped_date - order_date), 2) AS media_dias,\n       MAX(shipped_date - order_date) AS caso_peor\nFROM orders\nWHERE ship_country = 'Brazil'",
      tambienValen: [
        "SELECT COUNT(*), ROUND(AVG(shipped_date - order_date), 2), MAX(shipped_date - order_date) FROM orders WHERE ship_country = 'Brazil' AND shipped_date IS NOT NULL",
      ],
      pistas: [
        'Filtra el país con `WHERE` y pon tres funciones en el `SELECT`: `COUNT`, `AVG` y `MAX`. Ojo: `COUNT(*)` cuenta también los que siguen sin enviar.',
        '`COUNT(shipped_date)` se salta los vacíos. La resta `shipped_date - order_date` va dentro de `AVG(…)` y de `MAX(…)`.',
      ],
      explicacion: [
        ['SELECT COUNT(shipped_date) AS enviados,', 'Cuenta solo los que tienen fecha de envío → 81. Hay 83 pedidos: 2 siguen pendientes.'],
        ['       ROUND(AVG(shipped_date - order_date), 2) AS media_dias,', 'De media salen en 8.14 días. `AVG` también se salta los vacíos.'],
        ['       MAX(shipped_date - order_date) AS caso_peor', 'El peor, 37 días.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE ship_country = 'Brazil'", 'Solo Brasil. **Qué le dirías a la responsable:** que la media es normal, pero que hay algún caso de más de un mes. Las quejas seguramente vienen de ahí.'],
      ],
      errores: [
        'Usar `COUNT(*)`: sale 83, porque cuenta también los 2 pedidos sin enviar.',
        'Quedarse solo con la media: 8 días parece poco, y el problema está en el caso peor.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El equipo comercial va a visitar al cliente **ALFKI** (Alfreds Futterkiste) y quiere una "ficha" rápida de su historial.',
      enunciado: 'Para los pedidos del cliente `ALFKI`, obtén en una fila: el **número de pedidos**, la fecha de su **primer pedido**, la de su **último pedido** y el **gasto total en envíos** (`freight`, redondeado a **2 decimales**).',
      solucion: "SELECT COUNT(*) AS pedidos,\n       MIN(order_date) AS primer_pedido,\n       MAX(order_date) AS ultimo_pedido,\n       ROUND(SUM(freight)::numeric, 2) AS gasto_envios\nFROM orders\nWHERE customer_id = 'ALFKI'",
      tambienValen: [
        "SELECT COUNT(order_id), MIN(order_date), MAX(order_date), ROUND(SUM(freight::numeric), 2) FROM orders WHERE customer_id = 'ALFKI'",
      ],
      pistas: [
        "Filtra con `WHERE customer_id = 'ALFKI'` y resume con cuatro funciones.",
        '`MIN` y `MAX` sobre `order_date` dan la fecha más antigua y la más reciente; el gasto es `SUM(freight)`, convertido a NUMERIC para redondear.',
      ],
      explicacion: [
        ['SELECT COUNT(*) AS pedidos,', 'ALFKI ha hecho 6 pedidos.'],
        ['       MIN(order_date) AS primer_pedido,', 'La fecha más antigua: 1997-08-25.'],
        ['       MAX(order_date) AS ultimo_pedido,', 'La más reciente: 1998-04-09.'],
        ['       ROUND(SUM(freight)::numeric, 2) AS gasto_envios', 'La suma de sus 6 envíos → 225.58.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE customer_id = 'ALFKI'", 'Solo los de ALFKI (el id es un texto: va entre comillas).'],
      ],
      errores: [
        "Escribir `'alfki'` en minúsculas: los textos se comparan tal cual y no sale ninguna fila.",
        'Pensar que `MIN` y `MAX` solo valen con números: con fechas dan la más antigua y la más reciente.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Un agregado resume muchas filas en **un solo valor**.',
      'Contar filas: `COUNT(*)` o `COUNT(1)`. `COUNT(col)` no cuenta los nulos.',
      'Valores distintos: `COUNT(DISTINCT col)` (el `DISTINCT` va dentro).',
      '`SUM` suma · `AVG` media · `MIN` más bajo · `MAX` más alto (también fechas).',
      'Los nulos se ignoran. El `WHERE` filtra **antes** de resumir.',
      'Media de un `real` con decimales: `ROUND(AVG(x)::numeric, 2)`.',
      'Sin `GROUP BY`, en el `SELECT` solo agregados: nada de columnas sueltas.',
    ],
    codigo: 'SELECT COUNT(*) AS pedidos,\n       COUNT(DISTINCT customer_id) AS clientes,\n       ROUND(AVG(shipped_date - order_date), 2) AS media_dias,\n       MAX(freight) AS envio_max\nFROM orders\nWHERE shipped_date > required_date;',
  },

  test: [
    {
      pregunta: '¿Qué cuenta `COUNT(shipped_date)`?',
      opciones: [
        'Las filas en las que shipped_date no es nulo',
        'Todas las filas de la tabla',
        'Las fechas de envío distintas',
        'La suma de las fechas',
      ],
      correcta: 0,
      explicacion: '`COUNT(columna)` se salta los nulos. Para contar todas las filas, `COUNT(*)` o `COUNT(1)`; para las distintas, `COUNT(DISTINCT shipped_date)`.',
    },
    {
      pregunta: 'Mira la tabla de Empleados. ¿Qué número devuelve la consulta?',
      base: 'empleados',
      datos: ['SELECT * FROM Empleados'],
      codigoPregunta: 'SELECT MAX(Edad) - MIN(Edad)\nFROM Empleados',
      opciones: ['38', '64', '90', '45'],
      correcta: 0,
      explicacion: 'La edad más alta es 64 (Esteban) y la más baja 26 (Lucas): 64 − 26 = 38. Se puede operar con los resultados de los agregados.',
    },
    {
      pregunta: '¿Cómo cuentas cuántos **clientes distintos** han hecho pedidos?',
      opciones: [
        'SELECT COUNT(DISTINCT customer_id) FROM orders',
        'SELECT COUNT(customer_id) FROM orders',
        'SELECT DISTINCT COUNT(customer_id) FROM orders',
        'SELECT SUM(customer_id) FROM orders',
      ],
      codigo: true,
      correcta: 0,
      explicacion: 'El `DISTINCT` va dentro de `COUNT`. Sin él cuentas pedidos (830), no clientes (89).',
    },
    {
      pregunta: '`SELECT customer_id, COUNT(*) FROM orders` da error. ¿Por qué?',
      opciones: [
        'Porque sin GROUP BY no se puede mezclar una columna normal con un agregado',
        'Porque COUNT(*) no se puede usar con orders',
        'Porque falta el WHERE',
        'Porque customer_id es un texto',
      ],
      correcta: 0,
      explicacion: 'El agregado resume todo en una fila, y no hay un único `customer_id` que poner al lado. Para contar los pedidos **de cada** cliente hace falta `GROUP BY` (tema 7).',
    },
    {
      pregunta: 'En `SELECT COUNT(*) FROM orders WHERE shipped_date > required_date`, ¿qué se hace primero?',
      opciones: [
        'El WHERE elige los pedidos retrasados y después COUNT los cuenta',
        'COUNT cuenta los 830 pedidos y después el WHERE filtra el resultado',
        'Se hacen a la vez',
        'Depende del orden en que estén escritos',
      ],
      correcta: 0,
      explicacion: 'El `WHERE` filtra las filas **antes** de resumirlas: por eso sale 37 y no 830.',
    },
  ],
};
