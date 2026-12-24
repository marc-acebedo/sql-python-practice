// Tema SQL-8 · CASE WHEN (segmentar)
// Lo que necesitaría JOIN o subconsultas se hace con el id del distribuidor (ship_via). El reto de rangos
// de edad usa la tabla Empleados, con edades fijas (con age() el resultado cambiaría cada día).

export default {
  base: 'northwind',
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Compras quiere los productos **marcados**: ¿hay que reponerlos, sí o no? RRHH quiere saber quién está cerca de jubilarse, y ventas, cada pedido con su tamaño: "Pequeño", "Mediano" o "Grande". Con `CASE WHEN` creas una columna nueva con una **etiqueta** según unas condiciones, y con `GROUP BY` cuentas cuántas filas hay en cada **segmento**.',

  explicacion: {
    bullets: [
      '`CASE` es el **"si… entonces… si no…"** de SQL (el IF-THEN-ELSE de otros lenguajes). Crea una **columna nueva** cuyo valor depende de unas condiciones.',
      'Recorre los `WHEN` **en orden** y devuelve el `THEN` del **primero que se cumple**. Los siguientes ya no se miran.',
      '`ELSE` es el valor cuando no se cumple ninguno. Si no hay `ELSE`, esas filas salen **vacías (`NULL`)**.',
      'Termina **siempre** con `END`. Después, `AS nombre` le pone nombre a la columna.',
      'Las condiciones se escriben como en el `WHERE`: `>`, `=`, `BETWEEN`, `IN`, `IS NULL`, `AND`/`OR` y funciones como `DATE_PART`.',
      'El resultado puede ser una **etiqueta** (`\'Caro\'`, entre comillas), **`True`/`False`** (sin comillas) o un número. Todos los `THEN` y el `ELSE` del mismo tipo.',
      '**Segmentar**: `GROUP BY` del alias del `CASE` cuenta cuántas filas hay en cada etiqueta. Dentro de un agregado, `SUM(CASE WHEN … THEN 1 ELSE 0 END)` cuenta las filas que cumplen algo.',
    ],
    sintaxis: [
      { codigo: 'CASE', nota: 'Empieza la columna con condiciones.' },
      { codigo: "  WHEN Edad > 60 THEN 'Se jubila pronto'", nota: 'Si se cumple la condición, la fila lleva esta etiqueta. Puede haber varios WHEN.' },
      { codigo: "  ELSE 'Le quedan años'", nota: 'Si no se cumple ningún WHEN (opcional; sin él, NULL).' },
      { codigo: 'END AS DesEdad', nota: 'Cierra el CASE (obligatorio) y le pone nombre a la columna.' },
    ],
    operadoresTitulo: 'Para qué se usa CASE',
    operadoresColumnas: ['Uso', 'Qué hace'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Etiquetas', significa: 'pone un texto según la condición', ejemplo: "WHEN unit_price >= 50 THEN 'Caro'" },
      { op: 'True / False', significa: 'marca si se cumple o no (sin comillas)', ejemplo: "WHEN DATE_PART('month', order_date) = 12 THEN True ELSE False" },
      { op: 'Rangos', significa: 'varios WHEN, del más exigente al menos', ejemplo: "WHEN Edad >= 60 THEN '60+' WHEN Edad >= 40 THEN '40-59'" },
      { op: 'Contar por segmento', significa: 'GROUP BY del alias del CASE', ejemplo: 'GROUP BY rango' },
      { op: 'Contar si se cumple', significa: 'suma 1 por cada fila que cumple', ejemplo: 'SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END)' },
    ],
    ejemplos: [
      {
        titulo: '¿Quién se jubila pronto?',
        base: 'empleados',
        sql: "SELECT Nombre, Posición,\n  CASE\n    WHEN Edad > 60 THEN 'Se jubila pronto'\n    ELSE 'Le quedan años'\n  END AS DesEdad\nFROM Empleados\nWHERE Edad > 50",
        comentarios: [
          '`WHERE Edad > 50`: primero se quedan los mayores de 50: Rosa (54), Esteban (64) y Pilar (58).',
          "`WHEN Edad > 60 THEN 'Se jubila pronto'`: Esteban tiene 64, así que lleva esa etiqueta.",
          "`ELSE 'Le quedan años'`: Rosa y Pilar no cumplen el `WHEN`, así que llevan la del `ELSE`.",
          '`END AS DesEdad`: cierra el `CASE` y llama `DesEdad` a la nueva columna.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `ELSE` y ejecuta. ¿Qué sale en `DesEdad` para Rosa y Pilar?',
          respuesta: 'Sale vacío (`NULL`): no cumplen el `WHEN` y ya no hay `ELSE` que les dé un valor. Esteban sigue siendo "Se jubila pronto".',
        },
      },
      {
        titulo: 'Productos por tramos de existencias',
        sql: "SELECT COUNT(*) AS num_productos,\n  CASE\n    WHEN units_in_stock BETWEEN 0 AND 20 THEN 'Pocas'\n    WHEN units_in_stock BETWEEN 20 AND 60 THEN 'Normal'\n    ELSE 'Muchas'\n  END AS existencias\nFROM products\nGROUP BY existencias",
        comentarios: [
          '`units_in_stock` son las unidades que quedan de cada producto en el almacén.',
          'Cada `WHEN` mira un rango; el `ELSE` recoge a los que no entran en ninguno.',
          '`GROUP BY existencias`: agrupa por la etiqueta del `CASE` y `COUNT(*)` cuenta los productos de cada tramo. Se puede agrupar por el alias.',
          'Salen 29 con pocas unidades, 28 normales y 20 con muchas: los 77 productos.',
        ],
        minireto: {
          pregunta: 'Hay tres productos con **20 unidades justas**. ¿En qué tramo salen? Fíjate en los dos `BETWEEN`.',
          respuesta: "En 'Pocas'. `BETWEEN 0 AND 20` incluye el 20, y el `CASE` se queda con el **primer** `WHEN` que se cumple, así que ya no llega al de 'Normal'. Para que no se solapen, mejor `BETWEEN 0 AND 19`.",
        },
      },
    ],
    erroresTipicos: [
      'Olvidar el `END`: da error de sintaxis. Todo `CASE` se cierra con `END` (y después el `AS`).',
      "Poner los `WHEN` en mal orden: con `WHEN Edad >= 30` antes que `WHEN Edad >= 60`, nadie llega a '60+'. Ve del más exigente al menos.",
      'Olvidar el `ELSE`: las filas que no cumplen ningún `WHEN` salen vacías (`NULL`).',
      "Usar el alias del `CASE` en el `WHERE` (`WHERE gama = 'Caro'`): da error, porque el `WHERE` va antes que los alias. Repite la condición: `WHERE unit_price >= 50`.",
    ],
  },

  videos: [
    {
      titulo: 'Case Statements in MySQL | Intermediate MySQL',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=RYIiOG4LsvQ',
      duracion: '8:53',
      idioma: 'Inglés',
      nota: 'Usa MySQL, pero `CASE WHEN … THEN … ELSE … END` se escribe igual en PostgreSQL. Hace rangos de edad y subidas de sueldo según condiciones.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'Mira la tabla de Empleados. ¿Qué devuelve esta consulta para **Sonia** (40 años)?',
      datos: ['SELECT * FROM Empleados'],
      codigo: "SELECT Nombre,\n  CASE\n    WHEN Edad < 30 THEN 'Junior'\n    WHEN Edad < 50 THEN 'Media'\n    ELSE 'Sénior'\n  END AS experiencia\nFROM Empleados",
      opciones: [
        { texto: "'Media'", porque: "40 no es menor que 30, así que el primer `WHEN` no se cumple. 40 sí es menor que 50: se queda con 'Media' y ya no mira más." },
        { texto: "'Junior'", porque: "Solo llevan 'Junior' los menores de 30 (Lucas, con 26). Sonia tiene 40." },
        { texto: "'Sénior'", porque: "El `ELSE` es solo para los que no cumplen ningún `WHEN`, y Sonia cumple `Edad < 50`." },
        { texto: 'NULL (vacío)', porque: 'Saldría `NULL` si no se cumpliera ningún `WHEN` y no hubiera `ELSE`. Aquí sí se cumple uno.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test', base: 'empleados',
      enunciado: 'Mira la tabla de Empleados. En esta consulta los `WHEN` están en este orden. ¿Qué etiqueta sale para **Esteban** (64 años)?',
      datos: ['SELECT * FROM Empleados'],
      codigo: "SELECT Nombre,\n  CASE\n    WHEN Edad > 30 THEN 'Adulto'\n    WHEN Edad > 60 THEN 'Sénior'\n    ELSE 'Joven'\n  END AS grupo\nFROM Empleados",
      opciones: [
        { texto: "'Adulto'", porque: "64 > 30 se cumple en el **primer** `WHEN`, y el `CASE` se queda con ese. Nunca llega a mirar el de 'Sénior'. Por eso los rangos van del más exigente al menos." },
        { texto: "'Sénior'", porque: "Esteban cumple las dos condiciones, pero el `CASE` se queda con la **primera** que se cumple: `Edad > 30`." },
        { texto: "'Adulto' y 'Sénior' (dos filas)", porque: 'Un `CASE` devuelve **un solo valor** por fila: el del primer `WHEN` que se cumple.' },
        { texto: 'Un error, porque las condiciones se solapan', porque: 'SQL no da error si se solapan: simplemente gana la primera que se cumple.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Cada mañana, el almacén quiere ver qué productos hay que pedir. Completa la consulta: saca cada producto con una columna `hay_que_pedir`, que sea **True** si quedan menos unidades (`units_in_stock`) que su nivel de aviso (`reorder_level`) y **False** si no.',
      plantilla: 'SELECT product_name, units_in_stock, reorder_level,\n  [[CASE]]\n    WHEN units_in_stock < reorder_level [[THEN]] True\n    [[ELSE]] False\n  [[END]] AS hay_que_pedir\nFROM products',
      solucion: 'SELECT product_name, units_in_stock, reorder_level,\n  CASE\n    WHEN units_in_stock < reorder_level THEN True\n    ELSE False\n  END AS hay_que_pedir\nFROM products',
      pistas: [
        'Son las cuatro palabras clave de la estructura: la que empieza, la que va después de la condición, la de "si no" y la que cierra.',
        '`CASE` · `WHEN … THEN …` · `ELSE …` · `END`.',
      ],
      explicacion: [
        ['SELECT product_name, units_in_stock, reorder_level,', 'El producto, lo que queda y su aviso.'],
        ['  CASE', 'Empieza la columna nueva.'],
        ['    WHEN units_in_stock < reorder_level THEN True', 'Si queda menos que el aviso, `True`. Sin comillas: es un verdadero/falso, no un texto.'],
        ['    ELSE False', 'Si no, `False`.'],
        ['  END AS hay_que_pedir', 'Cierra el `CASE` y le pone nombre. De los 77 productos, 18 salen con `True`.'],
      ],
      errores: ["Escribir `'True'` entre comillas: así es un texto, no un verdadero/falso."],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: "El almacén quiere la lista de **todos los productos** con su stock y una columna `estado` que diga **'Agotado'** si `units_in_stock` es 0 y **'Disponible'** si no. Obtén `product_name`, `units_in_stock` y `estado`.",
      solucion: "SELECT product_name, units_in_stock,\n  CASE\n    WHEN units_in_stock = 0 THEN 'Agotado'\n    ELSE 'Disponible'\n  END AS estado\nFROM products",
      tambienValen: [
        "SELECT product_name, units_in_stock, CASE WHEN units_in_stock > 0 THEN 'Disponible' ELSE 'Agotado' END FROM products ORDER BY product_name",
      ],
      pistas: [
        'Una columna con dos posibles etiquetas: un `WHEN` para la condición y un `ELSE` para el resto.',
        "`CASE WHEN units_in_stock = 0 THEN 'Agotado' ELSE 'Disponible' END AS estado`.",
      ],
      explicacion: [
        ['SELECT product_name, units_in_stock,', 'El producto y su stock.'],
        ['  CASE', 'Empieza la columna con condiciones.'],
        ["    WHEN units_in_stock = 0 THEN 'Agotado'", 'Sin unidades → "Agotado".'],
        ["    ELSE 'Disponible'", 'Todos los demás → "Disponible".'],
        ['  END AS estado', 'Cierra el `CASE` y nombra la columna. Salen los 77 productos; 5 están agotados.'],
      ],
      errores: [
        'Poner un `WHERE units_in_stock = 0`: entonces solo salen los 5 agotados, y se piden **todos** los productos.',
        "Las etiquetas tienen que estar escritas igual que en el enunciado: `'agotado'` (en minúscula) es otro texto.",
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: "Para ordenar el catálogo, clasifica cada producto en una **gama de precio** (`unit_price`): **'Barato'** si cuesta menos de 20, **'Medio'** si cuesta de 20 a menos de 50 y **'Caro'** si cuesta 50 o más. Obtén `product_name`, `unit_price` y `gama`.",
      solucion: "SELECT product_name, unit_price,\n  CASE\n    WHEN unit_price < 20 THEN 'Barato'\n    WHEN unit_price < 50 THEN 'Medio'\n    ELSE 'Caro'\n  END AS gama\nFROM products",
      tambienValen: [
        "SELECT product_name, unit_price, CASE WHEN unit_price >= 50 THEN 'Caro' WHEN unit_price >= 20 THEN 'Medio' ELSE 'Barato' END AS gama FROM products",
        "SELECT product_name, unit_price, CASE WHEN unit_price < 20 THEN 'Barato' WHEN unit_price >= 20 AND unit_price < 50 THEN 'Medio' WHEN unit_price >= 50 THEN 'Caro' END AS gama FROM products",
      ],
      pistas: [
        'Tres etiquetas: dos `WHEN` y un `ELSE`. Piensa en qué orden ponerlos: el `CASE` se queda con el **primero** que se cumple.',
        "Empieza por el más barato: `WHEN unit_price < 20 THEN 'Barato'`. El siguiente, `WHEN unit_price < 50`, ya solo lo miran los que tienen 20 o más.",
      ],
      explicacion: [
        ['SELECT product_name, unit_price,', 'El producto y su precio.'],
        ['  CASE', 'Empieza la clasificación.'],
        ["    WHEN unit_price < 20 THEN 'Barato'", 'Por debajo de 20.'],
        ["    WHEN unit_price < 50 THEN 'Medio'", 'Aquí solo llegan los de 20 o más (los baratos ya tienen etiqueta), así que basta con `< 50`.'],
        ["    ELSE 'Caro'", 'El resto: 50 o más.'],
        ['  END AS gama', 'Salen los 77 productos: 39 baratos, 31 medios y 7 caros.'],
      ],
      errores: [
        "Poner primero `WHEN unit_price < 50 THEN 'Medio'`: los baratos también cumplen `< 50` y ninguno saldría 'Barato'.",
        "Usar `<= 20` en vez de `< 20`: un producto cuesta 20 justos y caería en 'Barato' en vez de en 'Medio'.",
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Los envíos a España y Portugal van a salir desde un almacén nuevo. Lista **todos los pedidos** con `order_id`, `ship_country` y una columna `almacen_nuevo` que sea **True** si el pedido va a **España o Portugal** (`Spain`, `Portugal`) y **False** si no.',
      solucion: "SELECT order_id, ship_country,\n  CASE\n    WHEN ship_country IN ('Spain', 'Portugal') THEN True\n    ELSE False\n  END AS almacen_nuevo\nFROM orders",
      tambienValen: [
        "SELECT order_id, ship_country, CASE WHEN ship_country = 'Spain' OR ship_country = 'Portugal' THEN TRUE ELSE FALSE END FROM orders",
        "SELECT order_id, ship_country, CASE WHEN ship_country = 'Spain' THEN True WHEN ship_country = 'Portugal' THEN True ELSE False END AS almacen_nuevo FROM orders",
      ],
      pistas: [
        'Para "uno de estos dos" puedes usar `IN` (tema 2).',
        "`WHEN ship_country IN ('Spain', 'Portugal') THEN True ELSE False`. `True` y `False` van **sin comillas**.",
      ],
      explicacion: [
        ['SELECT order_id, ship_country,', 'El pedido y su país.'],
        ['  CASE', 'Empieza la columna True/False.'],
        ["    WHEN ship_country IN ('Spain', 'Portugal') THEN True", 'Uno de los dos países → `True`.'],
        ['    ELSE False', 'Cualquier otro → `False`.'],
        ['  END AS almacen_nuevo', 'Salen los 830 pedidos; 36 irán al almacén nuevo.'],
      ],
      errores: [
        "`THEN 'True' ELSE 'False'` con comillas da textos, no verdadero/falso.",
        "`ship_country = 'Spain' OR 'Portugal'` da error: hay que repetir la columna en cada lado del `OR`, o usar `IN`.",
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: "Logística quiere el **estado de cada pedido de 1998**: **'Pendiente'** si aún no se ha enviado (`shipped_date` vacía), **'Con retraso'** si se envió después de la fecha requerida y **'A tiempo'** en el resto. Obtén `order_id` y `estado`.",
      solucion: "SELECT order_id,\n  CASE\n    WHEN shipped_date IS NULL THEN 'Pendiente'\n    WHEN shipped_date > required_date THEN 'Con retraso'\n    ELSE 'A tiempo'\n  END AS estado\nFROM orders\nWHERE EXTRACT(YEAR FROM order_date) = 1998",
      tambienValen: [
        "SELECT order_id, CASE WHEN shipped_date > required_date THEN 'Con retraso' WHEN shipped_date IS NULL THEN 'Pendiente' ELSE 'A tiempo' END AS estado FROM orders WHERE DATE_PART('year', order_date) = 1998",
        "SELECT order_id, CASE WHEN shipped_date IS NULL THEN 'Pendiente' WHEN shipped_date <= required_date THEN 'A tiempo' ELSE 'Con retraso' END AS estado FROM orders WHERE order_date >= '1998-01-01'",
      ],
      pistas: [
        'Tres etiquetas y un filtro de año en el `WHERE`. ¿Cómo se pregunta si una columna está vacía? (tema 4).',
        "Usa `WHEN shipped_date IS NULL THEN 'Pendiente'`. Si no lo pones, los pendientes acaban en el `ELSE` como 'A tiempo'.",
      ],
      explicacion: [
        ['SELECT order_id,', 'El pedido.'],
        ['  CASE', 'Empieza el estado.'],
        ["    WHEN shipped_date IS NULL THEN 'Pendiente'", 'Sin fecha de envío: aún no ha salido. Con `= NULL` no funcionaría (tema 4).'],
        ["    WHEN shipped_date > required_date THEN 'Con retraso'", 'Se envió después de lo pedido.'],
        ["    ELSE 'A tiempo'", 'El resto: enviados a tiempo.'],
        ['  END AS estado', 'Cierra el `CASE`.'],
        ['FROM orders', 'La tabla de pedidos.'],
        ['WHERE EXTRACT(YEAR FROM order_date) = 1998', 'Solo los de 1998: 270 pedidos (21 pendientes, 8 con retraso y 241 a tiempo).'],
      ],
      errores: [
        "Sin el `WHEN … IS NULL`, la comparación `shipped_date > required_date` con una fecha vacía no se cumple, y los 21 pendientes salen 'A tiempo'.",
        '`WHEN shipped_date = NULL` nunca se cumple: con nulos siempre `IS NULL`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: "Ahora resume las gamas de precio: ¿**cuántos productos** hay en cada gama? Usa las mismas gamas: **'Barato'** (menos de 20), **'Medio'** (de 20 a menos de 50) y **'Caro'** (50 o más). Obtén la `gama` y el número de productos.",
      solucion: "SELECT\n  CASE\n    WHEN unit_price < 20 THEN 'Barato'\n    WHEN unit_price < 50 THEN 'Medio'\n    ELSE 'Caro'\n  END AS gama,\n  COUNT(*) AS productos\nFROM products\nGROUP BY gama",
      tambienValen: [
        "SELECT COUNT(*) AS productos, CASE WHEN unit_price >= 50 THEN 'Caro' WHEN unit_price >= 20 THEN 'Medio' ELSE 'Barato' END AS gama FROM products GROUP BY gama ORDER BY productos DESC",
        "SELECT CASE WHEN unit_price < 20 THEN 'Barato' WHEN unit_price < 50 THEN 'Medio' ELSE 'Caro' END, COUNT(product_id) FROM products GROUP BY CASE WHEN unit_price < 20 THEN 'Barato' WHEN unit_price < 50 THEN 'Medio' ELSE 'Caro' END",
      ],
      pistas: [
        'Es el `CASE` del ejercicio de las gamas, más un `COUNT(*)`. Para tener una fila por gama, agrupa (tema 7).',
        'Agrupa por el alias del `CASE`: `GROUP BY gama`.',
      ],
      explicacion: [
        ['SELECT', 'Dos columnas: la gama y el recuento.'],
        ['  CASE', 'La misma clasificación de antes…'],
        ["    WHEN unit_price < 20 THEN 'Barato'", '…menos de 20,'],
        ["    WHEN unit_price < 50 THEN 'Medio'", '…de 20 a menos de 50,'],
        ["    ELSE 'Caro'", '…y 50 o más.'],
        ['  END AS gama,', 'Con el alias `gama`, para poder agrupar por él.'],
        ['  COUNT(*) AS productos', 'Cuántos productos hay en cada gama.'],
        ['FROM products', 'La tabla de productos.'],
        ['GROUP BY gama', 'Un grupo por etiqueta: Barato 39, Medio 31 y Caro 7.'],
      ],
      errores: [
        "Agrupar por `unit_price`: sale un grupo por cada precio distinto, no por gama.",
        'Olvidar el `GROUP BY`: da error, porque el `CASE` queda suelto junto a `COUNT(*)`.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: "Compras quiere ver qué productos están **descatalogados**: la columna `discontinued` vale 1 si lo está y 0 si no. La consulta debería convertirla en **'Sí'** / **'No'**, pero da error. Corrígela.",
      codigoConError: "SELECT product_name,\n  CASE\n    WHEN discontinued = 1 THEN 'Sí'\n    ELSE 'No'\n  AS descatalogado\nFROM products",
      solucion: "SELECT product_name,\n  CASE\n    WHEN discontinued = 1 THEN 'Sí'\n    ELSE 'No'\n  END AS descatalogado\nFROM products",
      pistas: [
        'Ejecútala y lee el error. Repasa las cuatro partes de un `CASE`: ¿están todas?',
        'Falta la palabra que **cierra** el `CASE`, justo antes del `AS`.',
      ],
      explicacion: [
        ['SELECT product_name,', 'El producto.'],
        ['  CASE', 'Empieza la columna.'],
        ["    WHEN discontinued = 1 THEN 'Sí'", 'Un 1 significa descatalogado.'],
        ["    ELSE 'No'", 'El resto (los 0).'],
        ['  END AS descatalogado', 'El `END` que faltaba: sin él, PostgreSQL no sabe dónde acaba el `CASE`. Salen 77 productos; 10 descatalogados.'],
      ],
      errores: ['Poner el `END` después del `AS descatalogado`: también da error. El orden es `END AS nombre`.'],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir', base: 'empleados',
      enunciado: "RRHH quiere clasificar a la plantilla: **'Sénior'** con 60 años o más, **'Adulto'** de 30 a 59 y **'Joven'** con menos de 30. La consulta funciona, pero **Esteban (64) sale como 'Adulto'**. Corrígela.",
      datos: ['SELECT Nombre, Edad FROM Empleados'],
      codigoConError: "SELECT Nombre, Edad,\n  CASE\n    WHEN Edad >= 30 THEN 'Adulto'\n    WHEN Edad >= 60 THEN 'Sénior'\n    ELSE 'Joven'\n  END AS grupo\nFROM Empleados",
      solucion: "SELECT Nombre, Edad,\n  CASE\n    WHEN Edad >= 60 THEN 'Sénior'\n    WHEN Edad >= 30 THEN 'Adulto'\n    ELSE 'Joven'\n  END AS grupo\nFROM Empleados",
      tambienValen: [
        "SELECT Nombre, Edad, CASE WHEN Edad >= 30 AND Edad < 60 THEN 'Adulto' WHEN Edad >= 60 THEN 'Sénior' ELSE 'Joven' END AS grupo FROM Empleados",
        "SELECT Nombre, Edad, CASE WHEN Edad < 30 THEN 'Joven' WHEN Edad < 60 THEN 'Adulto' ELSE 'Sénior' END AS grupo FROM Empleados",
      ],
      pistas: [
        "Esteban cumple `Edad >= 30` **y** `Edad >= 60`. ¿Con cuál de los dos se queda el `CASE`?",
        'Cambia el orden de los `WHEN`: primero el más exigente (`>= 60`), después `>= 30`.',
      ],
      explicacion: [
        ['SELECT Nombre, Edad,', 'El nombre y la edad.'],
        ['  CASE', 'Empieza la clasificación.'],
        ["    WHEN Edad >= 60 THEN 'Sénior'", 'Primero el rango más exigente: aquí entra Esteban (64).'],
        ["    WHEN Edad >= 30 THEN 'Adulto'", 'Solo llegan los menores de 60: de 30 a 59.'],
        ["    ELSE 'Joven'", 'El resto: Lucas (26).'],
        ['  END AS grupo', 'Ahora sí: 1 sénior, 6 adultos y 1 joven.'],
        ['FROM Empleados', 'La tabla de la plantilla.'],
      ],
      errores: ['No da ningún error: la consulta "funciona" pero clasifica mal. Por eso hay que mirar el resultado, no solo que se ejecute.'],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'La web va a prometer "tu pedido sale en 5 días". Antes de publicarlo, dirección quiere saber **cuántos pedidos lo habrían cumplido** de verdad.',
      enunciado: "Clasifica los pedidos de `orders` por los días que tardaron en salir (`shipped_date - order_date`) y obtén **cuántos** hay de cada tipo. Las etiquetas: **'Sin enviar'** (`shipped_date` vacía), **'Rápido'** (5 días o menos), **'Normal'** (de 6 a 10) y **'Lento'** (más de 10). Saca la etiqueta y el número de pedidos.",
      solucion: "SELECT\n  CASE\n    WHEN shipped_date IS NULL THEN 'Sin enviar'\n    WHEN shipped_date - order_date <= 5 THEN 'Rápido'\n    WHEN shipped_date - order_date <= 10 THEN 'Normal'\n    ELSE 'Lento'\n  END AS velocidad,\n  COUNT(*) AS pedidos\nFROM orders\nGROUP BY velocidad",
      tambienValen: [
        "SELECT CASE WHEN shipped_date - order_date <= 5 THEN 'Rápido' WHEN shipped_date - order_date BETWEEN 6 AND 10 THEN 'Normal' WHEN shipped_date - order_date > 10 THEN 'Lento' ELSE 'Sin enviar' END AS velocidad, COUNT(*) AS pedidos FROM orders GROUP BY velocidad",
        "SELECT COUNT(1), CASE WHEN shipped_date IS NULL THEN 'Sin enviar' WHEN shipped_date - order_date > 10 THEN 'Lento' WHEN shipped_date - order_date > 5 THEN 'Normal' ELSE 'Rápido' END AS tipo FROM orders GROUP BY tipo ORDER BY tipo",
      ],
      pistas: [
        'Primero el `CASE` que pone la etiqueta de cada pedido; después agrupa por esa etiqueta y cuenta. Empieza por los que no tienen fecha de envío.',
        "`WHEN shipped_date IS NULL THEN 'Sin enviar'`, luego `WHEN shipped_date - order_date <= 5 …`, `<= 10 …` y `ELSE`. Ponle un alias y usa `GROUP BY` con ese alias.",
      ],
      explicacion: [
        ['SELECT', 'Dos columnas: la etiqueta y el recuento.'],
        ['  CASE', 'La etiqueta de cada pedido:'],
        ["    WHEN shipped_date IS NULL THEN 'Sin enviar'", 'Los que no han salido, aparte: 21.'],
        ["    WHEN shipped_date - order_date <= 5 THEN 'Rápido'", '5 días o menos: 274.'],
        ["    WHEN shipped_date - order_date <= 10 THEN 'Normal'", 'Aquí solo llegan los de más de 5: 393.'],
        ["    ELSE 'Lento'", 'El resto, más de 10 días: 142.'],
        ['  END AS velocidad,', 'El alias, para agrupar por él.'],
        ['  COUNT(*) AS pedidos', 'Cuántos hay de cada tipo.'],
        ['FROM orders', 'Los 830 pedidos.'],
        ['GROUP BY velocidad', '4 filas. **Qué le dirías a dirección:** que no lo publique. Solo 274 de los 809 pedidos enviados salieron en 5 días: uno de cada tres.'],
      ],
      errores: [
        "Olvidar los que tienen la fecha vacía: caen en el `ELSE` y se cuentan como `'Lento'`, cuando todavía no han salido.",
        'Poner primero `<= 10`: los rápidos también lo cumplen y saldrían como normales.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Se prepara el catálogo nuevo y dirección quiere saber **en qué categorías se ha dejado de vender más**. En `products`, `discontinued` vale **1** si el producto está retirado y **0** si sigue a la venta.',
      enunciado: 'Para cada categoría (`category_id`), obtén el **número de productos** y **cuántos de ellos están retirados**, en una sola consulta.',
      datos: ['SELECT category_id, category_name FROM categories'],
      solucion: 'SELECT category_id,\n  COUNT(*) AS productos,\n  SUM(CASE WHEN discontinued = 1 THEN 1 ELSE 0 END) AS retirados\nFROM products\nGROUP BY category_id',
      tambienValen: [
        'SELECT category_id, COUNT(product_id), COUNT(CASE WHEN discontinued = 1 THEN 1 END) FROM products GROUP BY category_id ORDER BY category_id',
        'SELECT category_id, COUNT(*) AS productos, SUM(discontinued) AS retirados FROM products GROUP BY category_id',
      ],
      pistas: [
        'No puedes filtrar los retirados en el `WHERE`: perderías el total de productos. Cuenta los retirados **dentro** del agregado.',
        '`SUM(CASE WHEN discontinued = 1 THEN 1 ELSE 0 END)` suma 1 por cada producto retirado y 0 por los demás.',
      ],
      explicacion: [
        ['SELECT category_id,', 'La categoría.'],
        ['  COUNT(*) AS productos,', 'Todos sus productos.'],
        ['  SUM(CASE WHEN discontinued = 1 THEN 1 ELSE 0 END) AS retirados', 'Cada retirado vale 1 y los demás 0: la suma es el número de retirados.'],
        ['FROM products', 'El catálogo.'],
        ['GROUP BY category_id', '8 filas. La peor es la 6, la carne: 4 de sus 6 productos están retirados. En la 3, la 4 y la 8 no hay ninguno.'],
      ],
      errores: [
        'Poner `WHERE discontinued = 1`: la columna de productos ya no cuenta todos, y desaparecen las categorías sin retirados.',
        '`COUNT(CASE WHEN … THEN 1 ELSE 0 END)` cuenta **todas** las filas (el 0 no es vacío). Con `COUNT`, quita el `ELSE`; o usa `SUM`.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`CASE WHEN condición THEN valor … ELSE valor END AS nombre`: una columna nueva según condiciones.',
      'Se queda con el **primer** `WHEN` que se cumple: rangos del más exigente al menos.',
      'Sin `ELSE`, lo que no cumple ningún `WHEN` sale `NULL`.',
      'Siempre se cierra con `END`, y después el `AS`.',
      "Etiquetas entre comillas (`'Caro'`); `True`/`False` sin comillas.",
      'Segmentar: `GROUP BY` del alias del `CASE` → una fila por etiqueta.',
      'Contar si se cumple: `SUM(CASE WHEN … THEN 1 ELSE 0 END)`.',
      'El alias del `CASE` vale en `GROUP BY` y `ORDER BY`, no en el `WHERE`.',
    ],
    codigo: "SELECT CASE\n         WHEN unit_price >= 50 THEN 'Caro'\n         WHEN unit_price >= 20 THEN 'Medio'\n         ELSE 'Barato'\n       END AS gama,\n       COUNT(*) AS productos\nFROM products\nGROUP BY gama;",
  },

  test: [
    {
      pregunta: '¿Qué hace la sentencia `CASE`?',
      opciones: [
        'Recorre las condiciones y devuelve el valor de la primera que se cumple',
        'Devuelve los valores de todas las condiciones que se cumplen',
        'Filtra las filas que cumplen la condición, como el WHERE',
        'Ordena las filas según las condiciones',
      ],
      correcta: 0,
      explicacion: 'Es como un IF-THEN-ELSE: mira los `WHEN` en orden y devuelve el `THEN` del primero que se cumple. No quita filas: añade una columna.',
    },
    {
      pregunta: 'Mira la tabla de Empleados. ¿Qué sale en `area` para **Lucas**?',
      base: 'empleados',
      datos: ['SELECT * FROM Empleados'],
      codigoPregunta: "SELECT Nombre,\n  CASE\n    WHEN Posición = 'Ventas' THEN 'Finanzas'\n    WHEN Posición = 'Almacén' THEN 'Logística'\n  END AS area\nFROM Empleados",
      opciones: ['NULL (vacío)', "'Finanzas'", "'Logística'", 'Un error, porque falta el ELSE'],
      correcta: 0,
      explicacion: 'Lucas es de Diseño: no cumple ningún `WHEN`, y como no hay `ELSE`, sale `NULL`. El `ELSE` es opcional, así que no da error.',
    },
    {
      pregunta: 'Quieres una columna `es_caro` que sea verdadero/falso. ¿Cuál está bien?',
      opciones: [
        'CASE WHEN unit_price >= 50 THEN True ELSE False END AS es_caro',
        "CASE WHEN unit_price >= 50 THEN 'True' ELSE 'False' END AS es_caro",
        'CASE WHEN unit_price >= 50 THEN True ELSE False AS es_caro',
        'CASE unit_price >= 50 THEN True ELSE False END AS es_caro',
      ],
      codigo: true,
      correcta: 0,
      explicacion: "`True`/`False` van sin comillas (con comillas son textos). La tercera no tiene `END` y la cuarta no tiene `WHEN`: las dos dan error.",
    },
    {
      pregunta: 'En el `SELECT` tienes `CASE … END AS gama`. ¿Dónde puedes usar el alias `gama`?',
      opciones: [
        'En el GROUP BY y en el ORDER BY, pero no en el WHERE',
        'En el WHERE y en el GROUP BY',
        'En cualquier parte de la consulta',
        'En ninguna parte: un CASE no puede llevar alias',
      ],
      correcta: 0,
      explicacion: "`GROUP BY gama` funciona en PostgreSQL. En el `WHERE` aún no existe: repite la condición, por ejemplo `WHERE unit_price >= 50`.",
    },
    {
      pregunta: '¿Qué calcula `SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END)`?',
      opciones: [
        'Cuántos pedidos llegaron con retraso',
        'Cuántos días de retraso hay en total',
        'El total de pedidos, con retraso o sin él',
        'Da error: no se puede poner un CASE dentro de SUM',
      ],
      correcta: 0,
      explicacion: 'Cada pedido retrasado aporta un 1 y los demás un 0, así que la suma es el número de retrasados. Se puede usar con `GROUP BY` para tenerlo por distribuidor, por año…',
    },
  ],
};
