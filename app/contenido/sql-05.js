// Tema SQL-5 · Funciones y fechas (en PostgreSQL)

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Casi todos los informes van por fechas: "los pedidos de 1998", "las ventas de diciembre", "cuántos días tarda un envío" o "la edad de cada empleado". Con las funciones de fecha sacas el año o el mes de una fecha y calculas días entre dos fechas. Y con `ROUND` dejas los importes con 2 decimales.',

  explicacion: {
    bullets: [
      'Una **función** recibe datos entre paréntesis y devuelve un resultado: `ROUND(34.6761, 2)` → `34.68`.',
      'Cada base de datos tiene sus propias funciones de fecha. En Oracle verás `SYSDATE` o `ADD_MONTHS`; aquí usamos **PostgreSQL**: la fecha de hoy es `current_date` (o `NOW()`).',
      '`EXTRACT(YEAR FROM fecha)` saca el año. También vale `MONTH`, `DAY`… `DATE_PART(\'month\', fecha)` hace lo mismo con otra forma de escribirlo.',
      '**Restar dos fechas** da los días que hay entre ellas: `shipped_date - order_date` = días que tardó el envío.',
      '`age(fecha)` calcula el tiempo desde esa fecha hasta hoy. Con `DATE_PART(\'year\', age(birth_date))` sale la edad en años.',
      '`ROUND(número, decimales)` redondea. Si la columna es un número `real` (como los precios de Northwind), primero hay que convertirla: `ROUND(x::numeric, 2)` o `ROUND(CAST(x AS NUMERIC), 2)`.',
      'Las funciones se pueden usar en el `SELECT` (para crear columnas) y en el `WHERE` (para filtrar).',
    ],
    sintaxis: [
      { codigo: 'SELECT order_id, shipped_date - order_date AS dias', nota: 'Una columna calculada: los días entre dos fechas.' },
      { codigo: 'FROM orders', nota: 'La tabla.' },
      { codigo: 'WHERE EXTRACT(YEAR FROM order_date) = 1998', nota: 'Filtra por el año de la fecha.' },
      { codigo: "AND DATE_PART('month', order_date) = 2", nota: 'Y por el mes (2 = febrero).' },
    ],
    operadoresTitulo: 'Funciones de este tema (PostgreSQL)',
    operadoresColumnas: ['Función', 'Qué hace'],
    operadores: [
      { op: 'current_date · NOW()', significa: 'la fecha de hoy (`SYSDATE` en Oracle)', ejemplo: 'SELECT current_date' },
      { op: 'EXTRACT(YEAR FROM f)', significa: 'el año (o `MONTH`, `DAY`) de una fecha', ejemplo: 'EXTRACT(YEAR FROM order_date)' },
      { op: "DATE_PART('month', f)", significa: 'lo mismo, con otra forma de escribirlo', ejemplo: "DATE_PART('month', order_date)" },
      { op: 'fecha1 - fecha2', significa: 'días entre dos fechas', ejemplo: 'shipped_date - order_date' },
      { op: 'age(f)', significa: 'tiempo desde esa fecha hasta hoy', ejemplo: "DATE_PART('year', age(birth_date))" },
      { op: 'ROUND(n, d)', significa: 'redondea n a d decimales', ejemplo: 'ROUND(34.6761, 2)' },
      { op: 'CAST(x AS NUMERIC) · x::numeric', significa: 'convierte x a número NUMERIC', ejemplo: 'ROUND(freight::numeric, 1)' },
      { op: 'UPPER(t)', significa: 'texto en mayúsculas', ejemplo: "UPPER('texto')" },
    ],
    ejemplos: [
      {
        titulo: 'Funciones sin tabla',
        sql: "SELECT current_date,\n       ROUND(34.6761, 2),\n       UPPER('texto en mayúsculas')",
        comentarios: [
          '`current_date`: la fecha de hoy (en Oracle era `SYSDATE`).',
          '`ROUND(34.6761, 2)`: redondea a 2 decimales → 34.68.',
          'No hace falta `FROM`: no se lee ninguna tabla.',
        ],
        minireto: {
          pregunta: 'Cambia el `2` de `ROUND` por un `0`. ¿Qué número saldrá?',
          respuesta: '35: con 0 decimales redondea al entero más cercano (34,67 está más cerca de 35 que de 34).',
        },
      },
      {
        titulo: 'Los pedidos de 1998',
        sql: 'SELECT order_id, order_date\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1998',
        comentarios: [
          '`EXTRACT(YEAR FROM order_date)`: de cada fecha se queda solo con el año.',
          '`= 1998`: el año es un número, sin comillas.',
          'Salen 270 pedidos, de enero al 6 de mayo: ahí se acaba la tabla.',
        ],
        minireto: {
          pregunta: 'Añade `AND DATE_PART(\'month\', order_date) = 2`. ¿Qué pedidos quedan?',
          respuesta: 'Solo los de febrero de 1998 (54 pedidos). `DATE_PART(\'month\', …)` saca el mes, igual que `EXTRACT(MONTH FROM …)`.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `EXTRACT(YEAR, order_date)` con coma: es `EXTRACT(YEAR FROM order_date)`.',
      'Usar funciones de Oracle (`SYSDATE`, `ADD_MONTHS`) en PostgreSQL: dan error. Aquí es `current_date`.',
      '`ROUND(precio, 2)` con una columna `real` da error: conviértela antes con `::numeric` o `CAST(… AS NUMERIC)`.',
      'Comparar el año como texto: `EXTRACT(YEAR FROM order_date) = \'1998\'` funciona, pero el año es un número: mejor sin comillas.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: '¿Qué devuelve `SELECT ROUND(12.3456, 1)`?',
      opciones: [
        { texto: '12.3', porque: 'Redondea a 1 decimal: 12,3456 está más cerca de 12,3 que de 12,4.' },
        { texto: '12.35', porque: 'Eso sería con 2 decimales: `ROUND(12.3456, 2)`.' },
        { texto: '12', porque: 'Eso sería con 0 decimales.' },
        { texto: '12.4', porque: 'Para 12,4 la segunda cifra decimal tendría que ser 5 o más, y es un 4.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Mira los datos de estos pedidos. ¿Qué número devuelve la consulta?',
      datos: ['SELECT order_id, order_date, shipped_date FROM orders WHERE order_id IN (10248, 10249, 10250)'],
      codigo: 'SELECT shipped_date - order_date\nFROM orders\nWHERE order_id = 10248',
      opciones: [
        { texto: '12', porque: 'Del 4 al 16 de julio de 1996 hay 12 días. Restar dos fechas da los días entre ellas.' },
        { texto: '-12', porque: 'Saldría negativo al revés (`order_date - shipped_date`): la fecha de envío es la más tardía.' },
        { texto: '16', porque: '16 es el día del mes del envío, no la diferencia.' },
        { texto: 'Un error: las fechas no se pueden restar', porque: 'En PostgreSQL sí se pueden restar dos fechas: el resultado son días.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Contabilidad cierra el ejercicio de **1997**. Completa la consulta para obtener los pedidos de ese año.',
      plantilla: 'SELECT order_id, order_date\nFROM orders\nWHERE [[EXTRACT]](YEAR FROM order_date) = [[1997]]',
      solucion: 'SELECT order_id, order_date\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1997',
      pistas: [
        'El primer hueco es la función que "extrae" una parte de la fecha.',
        'El segundo hueco es el año, sin comillas.',
      ],
      explicacion: [
        ['SELECT order_id, order_date', 'El id y la fecha.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE EXTRACT(YEAR FROM order_date) = 1997', 'El año de la fecha tiene que ser 1997: 408 pedidos.'],
      ],
      errores: ['Escribir `YEAR(order_date)`: así es en MySQL. En PostgreSQL es `EXTRACT(YEAR FROM …)`.'],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Después del verano, los restaurantes vuelven a llenar la despensa. Para preparar esa campaña, obtén el **id**, el **cliente** (`customer_id`) y la **fecha** de los pedidos hechos en **septiembre**, de cualquier año.',
      solucion: "SELECT order_id, customer_id, order_date\nFROM orders\nWHERE DATE_PART('month', order_date) = 9",
      pistas: [
        'Tienes que sacar el **mes** de la fecha del pedido.',
        "`DATE_PART('month', order_date) = 9` o `EXTRACT(MONTH FROM order_date) = 9`.",
      ],
      explicacion: [
        ['SELECT order_id, customer_id, order_date', 'El pedido, el cliente y la fecha.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ["WHERE DATE_PART('month', order_date) = 9", 'El mes es septiembre, de 1996 o de 1997. Salen 60 pedidos.'],
      ],
      errores: ["Escribir `'September'` o `'septiembre'`: el mes sale como número (9)."],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **id del pedido** y los **días que tardó en enviarse** (columna `dias`) de los pedidos que tardaron **más de 30 días**.',
      solucion: 'SELECT order_id, shipped_date - order_date AS dias\nFROM orders\nWHERE shipped_date - order_date > 30',
      pistas: [
        'Los días de envío son la fecha de envío menos la fecha del pedido.',
        'Usa esa misma resta en el `SELECT` (con alias) y en el `WHERE`.',
      ],
      explicacion: [
        ['SELECT order_id, shipped_date - order_date AS dias', 'La resta de fechas da los días; el alias le pone nombre.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date - order_date > 30', 'Solo los que tardaron más de 30 días: 20 pedidos.'],
      ],
      errores: [
        'Usar el alias en el `WHERE` (`WHERE dias > 30`): da error, porque el `WHERE` se calcula antes que los alias del `SELECT`.',
        'Restar al revés: saldrían números negativos.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'La empresa paga un plus según los años que llevas en ella. Obtén el **nombre**, el **apellido** y la **antigüedad** en años de cada empleado. La fecha en que entró está en `hire_date`; calcula los años con `age()`.',
      solucion: "SELECT first_name, last_name, DATE_PART('year', age(hire_date)) AS antiguedad\nFROM employees",
      pistas: [
        '`age(fecha)` da el tiempo que ha pasado desde esa fecha hasta hoy.',
        "`age(hire_date)` da años, meses y días, y `DATE_PART('year', …)` se queda con los años.",
      ],
      explicacion: [
        ['SELECT first_name, last_name,', 'Nombre y apellido.'],
        ["  DATE_PART('year', age(hire_date)) AS antiguedad", 'Los años completos desde que entró hasta hoy. Como depende de la fecha de hoy, el resultado cambia con el tiempo.'],
        ['FROM employees', 'Los 9 empleados.'],
      ],
      errores: [
        'Usar `EXTRACT(YEAR FROM hire_date)`: eso es el año en que entró, no los años que lleva.',
        'Restar años (`2026 - EXTRACT(YEAR FROM hire_date)`): falla con quien aún no ha cumplido el aniversario este año, y deja de valer el año que viene.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **nombre** y el **precio con IVA** (precio × 1.21, **redondeado a 2 decimales**) de los productos de la categoría 1 (`category_id = 1`). Llama a la columna `precio_iva`.',
      solucion: 'SELECT product_name, ROUND(unit_price::numeric * 1.21, 2) AS precio_iva\nFROM products\nWHERE category_id = 1',
      pistas: [
        '`unit_price` es un número `real`: `ROUND(…, 2)` no funciona con él directamente.',
        'Conviértelo con `unit_price::numeric` (o `CAST(… AS NUMERIC)`), multiplica por 1.21 y redondea.',
      ],
      explicacion: [
        ['SELECT product_name,', 'El nombre.'],
        ['  ROUND(unit_price::numeric * 1.21, 2) AS precio_iva', 'Precio convertido a NUMERIC, con el 21 % de IVA y redondeado a 2 decimales. Chai: 18 → 21.78.'],
        ['FROM products', 'La tabla de productos.'],
        ['WHERE category_id = 1', 'Solo la categoría 1 (bebidas): 12 productos.'],
      ],
      errores: [
        'Escribir `1,21` con coma: los decimales en SQL van con punto.',
        'Redondear sin convertir: da el error "`ROUND` con decimales necesita un número NUMERIC".',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Obtén el **id** y la **fecha** de los pedidos de **marzo de 1998**. Usa una función para el año y otra (o la misma) para el mes.',
      solucion: "SELECT order_id, order_date\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1998\n  AND DATE_PART('month', order_date) = 3",
      pistas: [
        'Son dos condiciones unidas con `AND`: una para el año y otra para el mes.',
        "`EXTRACT(YEAR FROM order_date) = 1998 AND DATE_PART('month', order_date) = 3`.",
      ],
      explicacion: [
        ['SELECT order_id, order_date', 'El id y la fecha.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE EXTRACT(YEAR FROM order_date) = 1998', 'Año 1998…'],
        ["  AND DATE_PART('month', order_date) = 3", '…y mes 3 (marzo). Salen 73 pedidos.'],
      ],
      errores: ["Otra forma igual de buena: `WHERE order_date BETWEEN '1998-03-01' AND '1998-03-31'`."],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Un cliente pide la factura del pedido 10273, línea a línea: `quantity × unit_price × (1 − discount)`, con 2 decimales. La consulta da error. Corrígela.',
      codigoConError: 'SELECT order_id, product_id,\n       ROUND(quantity * unit_price * (1 - discount), 2) AS importe\nFROM order_details\nWHERE order_id = 10273',
      solucion: 'SELECT order_id, product_id,\n       ROUND(CAST(quantity * unit_price * (1 - discount) AS NUMERIC), 2) AS importe\nFROM order_details\nWHERE order_id = 10273',
      pistas: [
        'Ejecútala y lee el error.',
        'El cálculo da un número `real`: conviértelo con `CAST(… AS NUMERIC)` antes de redondear.',
      ],
      explicacion: [
        ['SELECT order_id, product_id,', 'Igual.'],
        ['  ROUND(CAST(… AS NUMERIC), 2) AS importe', 'Primero se convierte el cálculo a NUMERIC y después se redondea. También vale `(…)::numeric`.'],
        ['FROM order_details', 'Las líneas de los pedidos.'],
        ['WHERE order_id = 10273', 'El pedido 10273 tiene 5 líneas.'],
      ],
      errores: ['Convertir solo una parte (`quantity::numeric * unit_price …`): el resultado sigue siendo `real` y el error no desaparece.'],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Se quieren los pedidos de 1997, pero la consulta da error. Corrígela.',
      codigoConError: 'SELECT order_id, order_date\nFROM orders\nWHERE EXTRACT(YEAR, order_date) = 1997',
      solucion: 'SELECT order_id, order_date\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1997',
      pistas: [
        'El error está dentro de los paréntesis de `EXTRACT`.',
        'Entre la parte de la fecha y la columna no va una coma.',
      ],
      explicacion: [
        ['SELECT order_id, order_date', 'Igual.'],
        ['FROM orders', 'Igual.'],
        ['WHERE EXTRACT(YEAR FROM order_date) = 1997', '`EXTRACT` se escribe con `FROM` dentro. Salen 408 pedidos.'],
      ],
      errores: ["Otra solución: `DATE_PART('year', order_date) = 1997` (esta sí lleva coma)."],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Varios clientes se quejan de que en **1997** algunos pedidos tardaron más de un mes en salir del almacén. Atención al cliente quiere la lista para pedirles disculpas.',
      enunciado: 'Obtén el **id del pedido**, el **cliente** (`customer_id`) y los **días que tardó en salir** (fecha de envío − fecha del pedido, columna `dias_espera`) de los pedidos hechos en 1997 que tardaron **más de 30 días**.',
      solucion: 'SELECT order_id, customer_id, shipped_date - order_date AS dias_espera\nFROM orders\nWHERE shipped_date - order_date > 30\n  AND EXTRACT(YEAR FROM order_date) = 1997',
      pistas: [
        'Restar dos fechas da días. El año es el de `order_date`.',
        'En el `WHERE`, repite la resta: `shipped_date - order_date > 30`. El alias `dias_espera` ahí no se puede usar.',
      ],
      explicacion: [
        ['SELECT order_id, customer_id, shipped_date - order_date AS dias_espera', 'Cuántos días esperó cada cliente.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE shipped_date - order_date > 30', 'Solo los que tardaron más de un mes…'],
        ['  AND EXTRACT(YEAR FROM order_date) = 1997', '…hechos en 1997. Salen 14; los peores, el 10660 y el 10777, con 37 días.'],
      ],
      errores: [
        'Restar al revés (`order_date - shipped_date`): salen números negativos y ninguno pasa de 30.',
        'Mirar el año de `shipped_date`: un pedido de diciembre puede haber salido en enero del año siguiente.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'RRHH estudia a qué edad entra la gente en la empresa. Dirección presume de fichar "talento joven", y te piden la lista de quienes entraron con **menos de 35 años**.',
      enunciado: 'Obtén el **nombre completo** (nombre, espacio y apellido, en una columna) y la **edad al entrar** de esos empleados. `age()` también acepta dos fechas: `age(hire_date, birth_date)` da el tiempo que pasó desde que nació hasta que entró.',
      solucion: "SELECT CONCAT(first_name, ' ', last_name) AS nombre, DATE_PART('year', age(hire_date, birth_date)) AS edad_al_entrar\nFROM employees\nWHERE DATE_PART('year', age(hire_date, birth_date)) < 35",
      pistas: [
        "Los años son `DATE_PART('year', age(hire_date, birth_date))`; el nombre completo, con `CONCAT` (tema 4).",
        'Repite el cálculo de la edad en el `WHERE` con `< 35` (el alias no se puede usar ahí).',
      ],
      explicacion: [
        ["SELECT CONCAT(first_name, ' ', last_name) AS nombre,", 'Nombre completo en una columna.'],
        ["  DATE_PART('year', age(hire_date, birth_date)) AS edad_al_entrar", 'La edad que tenía el día que entró. Primero la fecha más reciente y después la más antigua.'],
        ['FROM employees', 'Los empleados.'],
        ["WHERE DATE_PART('year', age(hire_date, birth_date)) < 35", 'Salen 4 de 9: Janet Leverling y Anne Dodsworth (28), Michael Suyama (30) y Robert King (33). **Qué le dirías a dirección:** más de la mitad entró con 35 años o más.'],
      ],
      errores: [
        'Escribir las fechas al revés, `age(birth_date, hire_date)`: salen edades negativas.',
        'Usar `age(birth_date)`: da la edad de **hoy**, no la que tenían al entrar.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Hoy: `current_date` (Oracle: `SYSDATE`).',
      "Año: `EXTRACT(YEAR FROM f)` · Mes: `DATE_PART('month', f)` o `EXTRACT(MONTH FROM f)`.",
      'Días entre fechas: `fecha1 - fecha2`.',
      "Edad: `DATE_PART('year', age(birth_date))`.",
      'Redondear: `ROUND(x, 2)`. Si x es `real`: `ROUND(x::numeric, 2)` o `ROUND(CAST(x AS NUMERIC), 2)`.',
      'Un alias del `SELECT` no se puede usar en el `WHERE`: repite el cálculo.',
    ],
    codigo: "SELECT order_id,\n       shipped_date - order_date AS dias,\n       ROUND(freight::numeric, 1) AS envio\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1997\n  AND DATE_PART('month', order_date) = 12;",
  },

  test: [
    {
      pregunta: '¿Cómo se obtiene la fecha de hoy en PostgreSQL?',
      opciones: ['current_date', 'SYSDATE', 'TODAY()', 'DATE()'],
      codigo: true,
      correcta: 0,
      explicacion: '`current_date` (o `NOW()`). `SYSDATE` es de Oracle, otra base de datos.',
    },
    {
      pregunta: '¿Qué escribes para quedarte con los pedidos de **1997**?',
      opciones: [
        'WHERE EXTRACT(YEAR FROM order_date) = 1997',
        'WHERE order_date = 1997',
        'WHERE EXTRACT(YEAR, order_date) = 1997',
        "WHERE YEAR(order_date) = '1997'",
      ],
      codigo: true,
      correcta: 0,
      explicacion: 'Hay que sacar el año de la fecha con `EXTRACT(YEAR FROM …)`. Una fecha completa no es igual a un número, `EXTRACT` no lleva coma y `YEAR()` es de MySQL.',
    },
    {
      pregunta: '¿Qué da `shipped_date - order_date`?',
      opciones: ['Los días entre las dos fechas', 'Un error', 'Los meses entre las dos fechas', 'La fecha más antigua'],
      correcta: 0,
      explicacion: 'En PostgreSQL, restar dos fechas da un número entero de días.',
    },
    {
      pregunta: '`ROUND(unit_price, 2)` da error en Northwind. ¿Por qué?',
      opciones: [
        'Porque unit_price es real y ROUND con decimales necesita NUMERIC',
        'Porque ROUND no existe en PostgreSQL',
        'Porque solo se puede redondear a 0 decimales',
        'Porque falta el FROM',
      ],
      correcta: 0,
      explicacion: 'Se arregla convirtiendo antes: `ROUND(unit_price::numeric, 2)` o `ROUND(CAST(unit_price AS NUMERIC), 2)`.',
    },
    {
      pregunta: 'Mira los datos. ¿Cuántos días tardó en enviarse el pedido 10249?',
      datos: ['SELECT order_id, order_date, shipped_date FROM orders WHERE order_id IN (10248, 10249, 10250)'],
      codigoPregunta: 'SELECT shipped_date - order_date\nFROM orders\nWHERE order_id = 10249',
      opciones: ['5', '10', '4', '12'],
      correcta: 0,
      explicacion: 'Del 5 al 10 de julio de 1996 hay 5 días.',
    },
  ],
};
