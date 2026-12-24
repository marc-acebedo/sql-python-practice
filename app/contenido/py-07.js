// Tema PY-7 · range, enumerate, zip y list comprehensions
// Las comprobaciones con `_con(ventas=[…])` vuelven a ejecutar el código con otras listas, para ver que no hay nada escrito a mano.
// En los ejercicios que piden una list comprehension se mira que el código tenga alguna (LISTAS cuenta cuántas hay).
// Los f-strings son del tema 8: aquí los textos se muestran con comas en el print.

const LISTAS = "sum(type(n).__name__ == 'ListComp' for n in __import__('ast').walk(__import__('ast').parse(_codigo)))";

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Los datos casi nunca vienen en una sola lista: hay una con los meses, otra con las ventas y otra con los objetivos. Con `zip` las recorres **a la vez**, con `enumerate` sabes **en qué posición** vas y con `range` comparas **un mes con el anterior**. Y con una list comprehension limpias una columna entera **en una línea**.',

  explicacion: {
    bullets: [
      'Un **iterable** es cualquier cosa que un `for` pueda recorrer: lista, tupla, texto, diccionario… y también un `range`. Un número suelto no lo es.',
      '`range(5)` da los números 0, 1, 2, 3 y 4: empieza en **0** y el final **no entra**.',
      '`range(inicio, fin, salto)`: `range(1, 11)` va del 1 al 10 y `range(0, 10, 2)`, de dos en dos. Para verlos todos de golpe: `list(range(5))`.',
      '`enumerate(lista)` da **dos cosas** en cada vuelta: la posición (desde 0) y el elemento. Te ahorra llevar un contador a mano.',
      '`zip(lista_a, lista_b)` junta varias listas: en cada vuelta, un elemento **de cada una**. Si no miden lo mismo, para al acabarse **la más corta**, y no avisa.',
      '`diccionario.items()` da la **clave y el valor** en cada vuelta.',
      'Una **list comprehension** crea una lista en una sola línea: `[lo_que_guardo for x in lista]`. Hace lo mismo que una lista vacía, un `for` y un `append`.',
      'Con `if` **al final**, filtra (salen menos elementos). Con `if … else …` **delante**, cambia el valor (salen los mismos).',
    ],
    sintaxis: [
      { codigo: 'for i in range(1, 13):', nota: 'Del 1 al 12. El 13 no entra.' },
      { codigo: 'for i, mes in enumerate(meses):', nota: 'Dos variables: la posición y el elemento.' },
      { codigo: 'for mes, venta in zip(meses, ventas):', nota: 'Una variable por cada lista, en el mismo orden.' },
      { codigo: 'for fruta, precio in precios.items():', nota: 'La clave y el valor de un diccionario.' },
      { codigo: 'altas = [v for v in ventas if v > 100]', nota: 'Filtrar: se queda solo con las que cumplen.' },
      { codigo: "nivel = ['Alta' if v > 100 else 'Baja' for v in ventas]", nota: 'Transformar: un valor nuevo por cada venta.' },
    ],
    operadoresTitulo: 'Qué herramienta necesitas',
    operadoresColumnas: ['Herramienta', 'Cuándo se usa'],
    operadores: [
      { op: 'range()', significa: 'repetir **un número de veces**, contar de 2 en 2 o moverte por posiciones', ejemplo: 'range(1, 13)' },
      { op: 'enumerate()', significa: 'necesitas el elemento **y su posición** (un ranking, una lista numerada)', ejemplo: 'enumerate(meses)' },
      { op: 'zip()', significa: 'los datos están repartidos en **varias listas** del mismo orden', ejemplo: 'zip(meses, ventas)' },
      { op: '.items()', significa: 'recorrer un diccionario con su **clave y su valor**', ejemplo: 'precios.items()' },
      { op: '[… for …]', significa: 'crear una **lista nueva** a partir de otra: filtrar o transformar', ejemplo: '[v * 2 for v in ventas]' },
    ],
    ejemplos: [
      {
        titulo: 'range: una secuencia de números',
        codigo: "# De 0 a 4: el 5 no entra\nfor n in range(5):\n    print(n)\n\n# Inicio, fin y salto\nprint(list(range(2, 10, 2)))\n\n# Moverse por posiciones: cada mes con el anterior\nventas = [100, 120, 90]\nfor i in range(1, len(ventas)):\n    print('Cambio:', ventas[i] - ventas[i - 1])",
        comentarios: [
          '`range(5)` da **cinco** números, pero empieza en 0: el último es el 4.',
          '`range(2, 10, 2)` empieza en 2 y suma 2: 2, 4, 6 y 8. El 10 es el final, y no entra.',
          'En el último bucle, `i` es una **posición**. Empieza en 1 porque el primer mes no tiene anterior.',
        ],
        minireto: {
          pregunta: 'Cambia `range(2, 10, 2)` por `range(10, 0, -2)`. ¿Qué lista sale?',
          respuesta: '`[10, 8, 6, 4, 2]`: con un salto negativo va hacia atrás. El 0, que es el final, tampoco entra.',
        },
      },
      {
        titulo: 'enumerate: el elemento y su posición',
        codigo: "platos_lista = ['Paella', 'Gazpacho', 'Tortilla']\n\n# A mano, con un contador\ni = 0\nfor plato in platos_lista:\n    print(i, plato)\n    i += 1\n\n# Lo mismo, con enumerate\nfor i, plato in enumerate(platos_lista):\n    print(i, plato)",
        comentarios: [
          'Los dos bucles muestran lo mismo. Con `enumerate` te ahorras dos líneas, y no puedes olvidarte del `i += 1`.',
          'En `for i, plato in …` hay **dos variables**: la primera guarda la posición y la segunda, el elemento.',
        ],
        minireto: {
          pregunta: 'A una persona le suena raro empezar en 0. Cambia el último `print` para que la numeración empiece en 1.',
          respuesta: '`print(i + 1, plato)`. La posición sigue siendo 0, 1 y 2: solo cambia lo que enseñas.',
        },
      },
      {
        titulo: 'zip: varias listas a la vez',
        codigo: "platos_lista = ['Paella', 'Gazpacho', 'Tortilla']\nminutos_lista = [60, 15, 25]\ncocina_lista = ['Rosa', 'Iker', 'Noa']\n\nfor plato, tiempo, persona in zip(platos_lista, minutos_lista, cocina_lista):\n    print(plato, '-', tiempo, 'minutos -', persona)",
        comentarios: [
          'Primera vuelta: el **primer** elemento de cada lista. Segunda vuelta: el segundo de cada una. Como una cremallera.',
          'Tres listas, tres variables, y en el mismo orden.',
          'Se parece a poner columnas una al lado de otra. Pero no es un `JOIN`: `zip` empareja **por posición**, no busca coincidencias.',
        ],
        minireto: {
          pregunta: "Borra `'Tortilla'` de la primera lista y ejecuta. ¿Qué pasa con Noa?",
          respuesta: 'Desaparece: `zip` para cuando se acaba la lista más corta, **sin ningún error**. Por eso conviene comparar antes los `len()`.',
        },
      },
      {
        titulo: 'items: la clave y el valor de un diccionario',
        codigo: "plantas_es = {'0': 'Baja', '1': 'Primera', '2': 'Segunda'}\nplantas_en = {'0': 'Ground', '1': 'First', '2': 'Second'}\n\n# Clave y valor\nfor k1, v1 in plantas_es.items():\n    print(k1, v1)\n\n# Dos diccionarios a la vez\nfor (k1, v1), (k2, v2) in zip(plantas_es.items(), plantas_en.items()):\n    print(k1, v1, v2)",
        comentarios: [
          'En el tema anterior leías el valor con `plantas_es[clave]`. Con `.items()` ya lo tienes en su propia variable.',
          'En el segundo bucle, cada diccionario da una **pareja**. Por eso las variables van de dos en dos, entre paréntesis.',
        ],
        minireto: {
          pregunta: 'Quita el `.items()` del primer bucle (deja `in plantas_es:`) y ejecuta. Lee el error.',
          respuesta: 'Sin `.items()` solo salen las **claves**: `\'0\'` es un solo dato y no se puede repartir entre dos variables.',
        },
      },
      {
        titulo: 'List comprehension: una lista en una línea',
        codigo: "frutas = ['Mora', 'Fresa', 'Melón', 'Kiwi']\n\n# Con un bucle: cuatro líneas\nfrutas_m = []\nfor n in frutas:\n    if n.startswith('M'):\n        frutas_m.append(n)\nprint(frutas_m)\n\n# Lo mismo, en una\nfrutas_m = [n for n in frutas if n.startswith('M')]\nprint(frutas_m)\n\n# También sirve para transformar\ndobles = [x * 2 for x in range(1, 11)]\nprint(dobles)",
        comentarios: [
          'Léela así: "guarda `n`, **por cada** `n` de `frutas`, **si** empieza por M".',
          'Son las mismas piezas que en el bucle, en otro orden: lo que iba en el `append` pasa a ser **lo primero**.',
          'Como un `SELECT` de SQL: primero lo que quieres, después de dónde sale y al final el filtro.',
        ],
        minireto: {
          pregunta: 'Crea `longitudes` con el número de letras de cada nombre (pista: `len(n)`), sin filtrar.',
          respuesta: '`longitudes = [len(n) for n in frutas]` da `[4, 5, 5, 4]`: cuatro nombres, cuatro números.',
        },
      },
      {
        titulo: 'Con if y else: cambiar en lugar de filtrar',
        codigo: "numeros = [8, 3, 10, 5, 4, 7]\n\n# Filtrar: solo los pares\npares = [x for x in numeros if x % 2 == 0]\nprint(pares)\n\n# Cambiar: los pares se quedan igual y a los impares se les suma 1\nnueva_lista = [x if x % 2 == 0 else x + 1 for x in numeros]\nprint(nueva_lista)",
        comentarios: [
          'En `pares`, el `if` va **detrás**: decide quién entra. De 6 números quedan 3.',
          'En `nueva_lista`, el `if … else …` va **delante**: decide qué se guarda. Entran 6 y salen 6.',
          'Es como la diferencia entre un `WHERE` y un `CASE WHEN`.',
        ],
        minireto: {
          pregunta: "Haz una lista que diga `'par'` o `'impar'` para cada número.",
          respuesta: "`['par' if x % 2 == 0 else 'impar' for x in numeros]`. Sale una etiqueta por número, seis en total.",
        },
      },
    ],
    erroresTipicos: [
      'Olvidar que el final de `range` no entra: para llegar al 12, `range(1, 13)`.',
      'Escribir `range(ventas)`: `range` necesita un **número**. Para las posiciones de una lista, `range(len(ventas))`.',
      'Escribir `for i, venta in ventas:` sin el `enumerate`: en cada vuelta solo hay un dato, y no llega para dos variables.',
      'Juntar con `zip` listas que no miden lo mismo o que no están en el mismo orden: no da error, pero **mezcla los datos**.',
      'Mostrar `print(zip(a, b))`: sale algo como `<zip object …>`. Recórrelo con un `for` o conviértelo con `list(zip(a, b))`.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Range")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=9748s',
      duracion: 'Desde 2:42:28 (hasta 2:55:30, como mucho) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Es el mismo curso de los temas anteriores. Sirve para repasar `range`; el resto del tema está en los ejemplos de arriba.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Finanzas quiere el total del año, y tiene las ventas de los **cuatro trimestres** (en miles de euros). ¿Qué muestra este código, y es correcto?',
      codigo: "ventas = [120, 90, 150, 110]\ntotal = 0\n\nfor i in range(1, 4):\n    total += ventas[i]\n\nprint('Total del año:', total)",
      opciones: [
        { texto: '`Total del año: 350`, y está mal: falta el primer trimestre', porque: '`range(1, 4)` da 1, 2 y 3. Como las posiciones empiezan en 0, se salta los 120 del primero. Tendría que ser `range(4)`, o mejor `range(len(ventas))`.' },
        { texto: '`Total del año: 470`, y está bien', porque: 'Ese es el total bueno, pero harían falta cuatro vueltas, y `range(1, 4)` solo da tres: 1, 2 y 3.' },
        { texto: '`Total del año: 360`, y está mal: falta el último trimestre', porque: 'Pasaría con `range(3)`, que da 0, 1 y 2. Aquí empieza en 1, así que el que falta es el primero.' },
        { texto: 'Da un error: la posición 4 no existe', porque: 'La posición 4 no existe, es verdad, pero `range(1, 4)` no llega a ella: el final no entra. Por eso el fallo pasa desapercibido.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda online prepara su tarifa. Los nombres vienen de un archivo y los precios, de otro. ¿Qué pasa al ejecutar esto?',
      codigo: "productos = ['Teclado', 'Ratón', 'Monitor', 'Webcam']\nprecios = [25, 12, 180]\n\nfor producto, precio in zip(productos, precios):\n    print(producto, precio)",
      opciones: [
        { texto: 'Salen tres productos. La webcam desaparece y Python no avisa', porque: '`zip` para cuando se acaba la lista más corta. Para darte cuenta, compara antes `len(productos)` con `len(precios)`.' },
        { texto: 'Salen los cuatro, y la webcam con precio `None`', porque: 'Sería parecido a un `LEFT JOIN`, pero `zip` no rellena huecos: en cuanto una lista se acaba, termina.' },
        { texto: 'Da un error, porque las listas no miden lo mismo', porque: 'Ojalá: así te enterarías. `zip` acepta listas de distinto tamaño y descarta lo que sobra.' },
        { texto: 'Salen los cuatro, y la webcam repite el precio del monitor', porque: '`zip` nunca reutiliza un elemento: empareja el primero con el primero, el segundo con el segundo…' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Atención al cliente tiene una cola de personas esperando una llamada, en orden de llegada. Quiere verla **numerada desde el 1** y saber a quién llamar hoy: solo da tiempo a **las tres primeras**.',
      enunciado: 'Completa los huecos: numera la cola con una función que dé la posición y el elemento, y guarda en `para_hoy` a las tres primeras personas.',
      plantilla: 'clientes = ["Ana", "Luis", "Marta", "Alex", "Nora"]\npara_hoy = []\n\nfor i, cliente in [[enumerate]](clientes):\n    print([[i + 1]], "-", cliente)\n    if [[i < 3]]:\n        para_hoy.append(cliente)\n\nprint("Para hoy:", para_hoy)',
      solucion: 'clientes = ["Ana", "Luis", "Marta", "Alex", "Nora"]\npara_hoy = []\n\nfor i, cliente in enumerate(clientes):\n    print(i + 1, "-", cliente)\n    if i < 3:\n        para_hoy.append(cliente)\n\nprint("Para hoy:", para_hoy)',
      salida: "1 - Ana\n2 - Luis\n3 - Marta\n4 - Alex\n5 - Nora\nPara hoy: ['Ana', 'Luis', 'Marta']",
      pruebas: [
        ["para_hoy == ['Ana', 'Luis', 'Marta']", 'Hoy se llama a Ana, Luis y Marta. Las tres primeras posiciones son la 0, la 1 y la 2: revisa la condición del `if`.'],
        ["_con(clientes=['Pau', 'Eva'])['para_hoy'] == ['Pau', 'Eva']", 'Si solo esperan dos personas, se llama a las dos.'],
      ],
      pistas: [
        'El primer hueco es la función que da dos cosas en cada vuelta. En los otros dos, recuerda que `i` empieza en 0, y la cola tiene que empezar en 1.',
        'La función es `enumerate`. Lo que se enseña es la posición **más uno**, y las tres primeras posiciones son las menores que 3.',
      ],
      explicacion: [
        ['for i, cliente in enumerate(clientes):', 'En la primera vuelta, `i` es 0 y `cliente` es "Ana"; en la segunda, 1 y "Luis"…'],
        ['    print(i + 1, "-", cliente)', 'Solo cambia lo que se **enseña**: `i` sigue valiendo 0, 1, 2…'],
        ['    if i < 3:', 'Las posiciones 0, 1 y 2: tres personas.'],
        ['        para_hoy.append(cliente)', 'Guarda el nombre, para pasar la lista al equipo.'],
      ],
      errores: [
        'Escribir `if i <= 3`: entran cuatro personas (posiciones 0, 1, 2 y 3). Es el fallo clásico de contar desde 0.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una auditora no puede revisar todas las facturas, así que mira **una de cada dos**, empezando por la primera. Las de esta semana van de la 1 a la 15, las dos incluidas. Revisar así, a saltos iguales, es una forma sencilla de sacar una **muestra**.',
      enunciado: 'Con un `for` y `range`, muestra las facturas que toca revisar y guárdalas en la lista `muestra`. Al final, di cuántas son. Usa las variables `primera`, `ultima` y `salto`: la semana que viene cambiarán.',
      salida: 'Revisar la factura 1\nRevisar la factura 3\nRevisar la factura 5\nRevisar la factura 7\nRevisar la factura 9\nRevisar la factura 11\nRevisar la factura 13\nRevisar la factura 15\nTotal: 8',
      codigoInicial: 'primera = 1\nultima = 15\nsalto = 2\n\n',
      solucion: 'primera = 1\nultima = 15\nsalto = 2\n\nmuestra = []\n\n# + 1 para que la última también entre\nfor factura in range(primera, ultima + 1, salto):\n    print("Revisar la factura", factura)\n    muestra.append(factura)\n\nprint("Total:", len(muestra))',
      tambienValen: [
        'primera = 1\nultima = 15\nsalto = 2\nmuestra = list(range(primera, ultima + 1, salto))\nfor n in muestra:\n    print("Revisar la factura", n)\nprint("Total:", len(muestra))',
        'primera = 1\nultima = 15\nsalto = 2\nmuestra = [n for n in range(primera, ultima + 1, salto)]\nfor i in range(len(muestra)):\n    print("Revisar la factura", muestra[i])\nprint("Total:", len(muestra))',
      ],
      pruebas: [
        ['15 in muestra', 'Falta la factura 15, que también entra. El final de `range` **no se incluye**: ¿qué número hay que poner para llegar hasta ella?'],
        ['list(muestra) == [1, 3, 5, 7, 9, 11, 13, 15]', '`muestra` tiene que guardar las ocho facturas impares, de la 1 a la 15.'],
        ["list(_con(ultima=16)['muestra']) == [1, 3, 5, 7, 9, 11, 13, 15]", 'Con 16 facturas la muestra sería la misma: la 17 no existe. ¿Sumas 1 al final, y no 2?'],
        ["list(_con(ultima=20, salto=5)['muestra']) == [1, 6, 11, 16]", 'Con 20 facturas y revisando una de cada cinco, tendrían que salir la 1, la 6, la 11 y la 16. ¿Usas las variables `ultima` y `salto`?'],
        ["list(_con(primera=4, ultima=8)['muestra']) == [4, 6, 8]", 'Empezando en la factura 4 y hasta la 8, tendrían que salir la 4, la 6 y la 8. ¿Usas la variable `primera`?'],
      ],
      pistas: [
        '`range` acepta tres datos: dónde empieza, dónde acaba y de cuánto en cuánto va. Acuérdate de qué pasa con el del final.',
        '`range(primera, ultima + 1, salto)`. Dentro del bucle, un `print` y un `append`; fuera, el total con `len(muestra)`.',
      ],
      explicacion: [
        ['muestra = []', 'La lista vacía, antes del bucle.'],
        ['for factura in range(primera, ultima + 1, salto):', 'Empieza en 1, va de 2 en 2 y se para antes del 16. Con `ultima` a secas se quedaría en la 13.'],
        ['    muestra.append(factura)', 'Se guarda, además de mostrarla: así el siguiente paso puede usar la lista.'],
        ['print("Total:", len(muestra))', 'Fuera del bucle: 8 facturas de 15.'],
      ],
      errores: [
        'Escribir `range(1, 15, 2)`: se queda en la 13, y nadie revisa la última factura.',
        'Con una de cada dos no siempre ves "la mitad de los casos": si las facturas impares fueran todas de la misma tienda, la muestra saldría sesgada.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'La directora comercial tiene tres listas en el mismo orden: el equipo, lo que ha vendido cada persona y su objetivo. Para repartir el bonus necesita el **cumplimiento**: qué porcentaje del objetivo ha alcanzado cada una.',
      enunciado: 'Recorre las tres listas a la vez:\n• Muestra el nombre y su cumplimiento (ventas / objetivo × 100).\n• Guarda en la lista `cumplen` a quienes llegan al **100 % o más**.',
      salida: "Ana - 120.0 %\nLuis - 85.0 %\nMarta - 102.0 %\nPedro - 82.5 %\nCumplen el objetivo: ['Ana', 'Marta']",
      codigoInicial: 'equipo = ["Ana", "Luis", "Marta", "Pedro"]\nventas = [12000, 8500, 15300, 9900]\nobjetivos = [10000, 10000, 15000, 12000]\n\n',
      solucion: 'equipo = ["Ana", "Luis", "Marta", "Pedro"]\nventas = [12000, 8500, 15300, 9900]\nobjetivos = [10000, 10000, 15000, 12000]\n\ncumplen = []\n\nfor persona, venta, objetivo in zip(equipo, ventas, objetivos):\n    cumplimiento = venta / objetivo * 100\n    print(persona, "-", cumplimiento, "%")\n    if cumplimiento >= 100:\n        cumplen.append(persona)\n\nprint("Cumplen el objetivo:", cumplen)',
      tambienValen: [
        'equipo = ["Ana", "Luis", "Marta", "Pedro"]\nventas = [12000, 8500, 15300, 9900]\nobjetivos = [10000, 10000, 15000, 12000]\nfor i in range(len(equipo)):\n    print(equipo[i], "-", ventas[i] * 100 / objetivos[i], "%")\ncumplen = [e for e, v, o in zip(equipo, ventas, objetivos) if v >= o]\nprint("Cumplen el objetivo:", cumplen)',
      ],
      pruebas: [
        ["cumplen == ['Ana', 'Marta']", 'Llegan a su objetivo Ana (120 %) y Marta (102 %). Cada persona se compara con **su** objetivo, que es el que está en la misma posición.'],
        ["_con(objetivos=[13000, 8000, 20000, 9900])['cumplen'] == ['Luis', 'Pedro']", 'Con los objetivos `[13000, 8000, 20000, 9900]` cumplirían Luis y Pedro. Pedro llega justo al 100 %, y también cuenta.'],
        ["_con(ventas=[1, 1, 1, 1])['cumplen'] == []", 'Si nadie llega al objetivo, `cumplen` tendría que quedarse vacía.'],
      ],
      pistas: [
        'Las tres listas van en el mismo orden: lo de Ana está siempre en la primera posición. ¿Qué función las recorre a la vez?',
        '`for persona, venta, objetivo in zip(equipo, ventas, objetivos):`. Dentro, la división, el `print` y un `if` con un `append`.',
      ],
      explicacion: [
        ['for persona, venta, objetivo in zip(equipo, ventas, objetivos):', 'Tres listas, tres variables. En la primera vuelta: "Ana", 12000 y 10000.'],
        ['    cumplimiento = venta / objetivo * 100', 'Para Ana, 12000 / 10000 × 100 = 120.'],
        ['    if cumplimiento >= 100:', 'Con `>=`, quien llega justo también cobra el bonus.'],
        ['        cumplen.append(persona)', 'Guarda el nombre.'],
      ],
      errores: [
        'Fijarse solo en las ventas: Pedro vende más que Luis (9900 € frente a 8500 €), pero cumple menos, porque su objetivo es más alto.',
        'Ordenar una de las listas antes del `zip` (por ejemplo, `ventas.sort()`): las posiciones dejan de coincidir y cada persona se queda con las ventas de otra.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una pastelería tiene sus tartas ordenadas de **más a menos vendidas**, y en otra lista, la nota que les ponen los clientes. La dueña quiere el ranking numerado y saber si la mejor valorada es también la más vendida.',
      enunciado: 'Con `enumerate` y `zip`, muestra el puesto, la tarta y su nota. Después, guarda en `mejor` la tarta con la nota más alta y en `puesto_mejor`, el puesto que ocupa en el ranking.',
      salida: '1 - Queso - 7.8\n2 - Zanahoria - 9.1\n3 - Limón - 8.2\n4 - Manzana - 6.4\nMejor valorada: Zanahoria - Puesto: 2',
      codigoInicial: 'tartas = ["Queso", "Zanahoria", "Limón", "Manzana"]\npuntuaciones = [7.8, 9.1, 8.2, 6.4]\n\n',
      solucion: 'tartas = ["Queso", "Zanahoria", "Limón", "Manzana"]\npuntuaciones = [7.8, 9.1, 8.2, 6.4]\n\nmejor = ""\nmejor_nota = 0\npuesto_mejor = 0\n\nfor i, (tarta, nota) in enumerate(zip(tartas, puntuaciones)):\n    puesto = i + 1\n    print(puesto, "-", tarta, "-", nota)\n    # ¿Es la mejor nota hasta ahora?\n    if nota > mejor_nota:\n        mejor_nota = nota\n        mejor = tarta\n        puesto_mejor = puesto\n\nprint("Mejor valorada:", mejor, "- Puesto:", puesto_mejor)',
      tambienValen: [
        'tartas = ["Queso", "Zanahoria", "Limón", "Manzana"]\npuntuaciones = [7.8, 9.1, 8.2, 6.4]\nfor puesto, (p, n) in enumerate(zip(tartas, puntuaciones), 1):\n    print(puesto, "-", p, "-", n)\n    if n == max(puntuaciones):\n        mejor = p\n        puesto_mejor = puesto\nprint("Mejor valorada:", mejor, "- Puesto:", puesto_mejor)',
        'tartas = ["Queso", "Zanahoria", "Limón", "Manzana"]\npuntuaciones = [7.8, 9.1, 8.2, 6.4]\nfor i, pareja in enumerate(zip(tartas, puntuaciones)):\n    print(i + 1, "-", pareja[0], "-", pareja[1])\nposicion = puntuaciones.index(max(puntuaciones))\nmejor = tartas[posicion]\npuesto_mejor = posicion + 1\nprint("Mejor valorada:", mejor, "- Puesto:", puesto_mejor)',
      ],
      pruebas: [
        ["mejor == 'Zanahoria'", 'La nota más alta es 9.1, la de Zanahoria: guarda su nombre en `mejor`. Si te sale la última tarta, ¿actualizas también la mejor nota al encontrar una más alta?'],
        ['puesto_mejor == 2', 'Zanahoria está en el puesto 2. Si te sale 1, has guardado la **posición**, que empieza en 0: súmale 1.'],
        ["_con(puntuaciones=[6, 7, 7.9, 9.5])['mejor'] == 'Manzana' and _con(puntuaciones=[6, 7, 7.9, 9.5])['puesto_mejor'] == 4", 'Con las notas `[6, 7, 7.9, 9.5]` la mejor sería Manzana, en el puesto 4.'],
        ["_con(puntuaciones=[9, 8, 7, 6])['mejor'] == 'Queso' and _con(puntuaciones=[9, 8, 7, 6])['puesto_mejor'] == 1", 'Con las notas `[9, 8, 7, 6]` la mejor sería Queso, en el puesto 1.'],
      ],
      pistas: [
        '`zip` junta cada tarta con su nota, y `enumerate` numera lo que sale de `zip`: una función va **dentro** de la otra. Para la mejor, usa la idea del tema 6: guardar "la mejor hasta ahora".',
        '`for i, (tarta, nota) in enumerate(zip(tartas, puntuaciones)):`. Fíjate en los paréntesis. Dentro, un `if nota > mejor_nota:` que actualice las **tres** variables.',
      ],
      explicacion: [
        ['for i, (tarta, nota) in enumerate(zip(tartas, puntuaciones)):', '`zip` da la pareja `("Queso", 7.8)` y `enumerate` le pone delante la posición. Los paréntesis separan la pareja en dos variables.'],
        ['    puesto = i + 1', 'La posición 0 es el puesto 1.'],
        ['    if nota > mejor_nota:', 'Compara con la mejor nota hasta ese momento.'],
        ['        puesto_mejor = puesto', 'Se guarda a la vez que el nombre y la nota: las tres cosas son de la misma tarta.'],
        ['print("Mejor valorada:", mejor, "- Puesto:", puesto_mejor)', 'Fuera del bucle, cuando ya se han mirado todas.'],
      ],
      errores: [
        'Escribir `for i, tarta, nota in enumerate(zip(…))`: `enumerate` da **dos** cosas, no tres. La pareja va entre paréntesis.',
        'Decir "Queso es la mejor" porque sale la primera: el orden de la lista son las **ventas**, no la nota. Antes de leer un ranking, mira por qué está ordenado.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una escuela de idiomas reparte a sus alumnos por la inicial: al **grupo 1** van los de la **L** y los de la **M**. Los nombres los han tecleado a mano y unos van en minúscula y otros no. Además de repartirlos, hay que dejarlos **bien escritos** para el correo de bienvenida.',
      enunciado: 'Crea `grupo_1` con **una list comprehension**: solo los de ese grupo (la inicial puede venir en mayúscula o en minúscula) y con el nombre bien escrito, como `Lia`: ni `lia` ni `LIA`. Muestra la lista y cuántos son.',
      salida: "Grupo 1: ['Lia', 'Mar', 'Lucas', 'Miriam']\nTotal: 4",
      codigoInicial: 'nombres = ["lia", "Pablo", "mar", "Joan", "lucas", "Miriam"]\n\n',
      solucion: 'nombres = ["lia", "Pablo", "mar", "Joan", "lucas", "Miriam"]\n\n# Qué guardo · de dónde sale · qué condición cumple\ngrupo_1 = [n.capitalize() for n in nombres if n[0].lower() in ["l", "m"]]\n\nprint("Grupo 1:", grupo_1)\nprint("Total:", len(grupo_1))',
      tambienValen: [
        'nombres = ["lia", "Pablo", "mar", "Joan", "lucas", "Miriam"]\ngrupo_1 = [x.capitalize() for x in nombres if x.lower().startswith("l") or x.lower().startswith("m")]\nprint("Grupo 1:", grupo_1)\nprint("Total:", len(grupo_1))',
        'nombres = ["lia", "Pablo", "mar", "Joan", "lucas", "Miriam"]\nbien = [n.capitalize() for n in nombres]\ngrupo_1 = [n for n in bien if n[0] == "L" or n[0] == "M"]\nprint("Grupo 1:", grupo_1)\nprint("Total:", len(grupo_1))',
      ],
      pruebas: [
        ["[x.lower() for x in grupo_1] == ['lia', 'mar', 'lucas', 'miriam']", 'En `grupo_1` tendrían que quedar Lia, Mar, Lucas y Miriam. Para que la mayúscula no importe, pasa la inicial a minúscula **antes** de compararla. Y si usas `or`, pon una comparación completa a cada lado.'],
        ["grupo_1 == ['Lia', 'Mar', 'Lucas', 'Miriam']", 'Los nombres son los correctos, pero no están todos bien escritos. Lo que se guarda es lo **primero** que va dentro de los corchetes: ahí hay que arreglar la mayúscula.'],
        ["_con(nombres=['MAR', 'toni', 'lOLA'])['grupo_1'] == ['Mar', 'Lola']", 'Con `["MAR", "toni", "lOLA"]` tendría que salir `["Mar", "Lola"]`.'],
        [`${LISTAS} >= 1`, 'El resultado es correcto, pero aquí se pide una **list comprehension**: `[lo_que_guardo for n in nombres if condición]`. Pasa tu bucle a una sola línea.'],
      ],
      pistas: [
        'Escríbela en tres trozos: qué guardas (el nombre, bien escrito), de dónde sale (`nombres`) y qué tiene que cumplir (la inicial).',
        'Lo que se guarda es `n.capitalize()`. En el filtro, `n[0].lower()` da la inicial en minúscula, y `in ["l", "m"]` comprueba si es una de las dos.',
      ],
      explicacion: [
        ['n.capitalize()', 'Lo que se guarda: "lia" pasa a "Lia". Es lo que en un bucle iría dentro del `append`.'],
        ['for n in nombres', 'De dónde sale: da una vuelta por cada nombre.'],
        ['if n[0].lower() in ["l", "m"]', 'El filtro, al final. Pasa la inicial a minúscula, así "Miriam" y "mar" se comparan igual.'],
        ['print("Total:", len(grupo_1))', 'Cuatro de seis: dos de cada tres alumnos de esta tanda van al mismo grupo.'],
      ],
      errores: [
        'Filtrar con `n[0] in ["L", "M"]` sin arreglar antes la mayúscula: solo encuentra a Miriam, y tres alumnos se quedan sin grupo.',
        'Escribir `n.capitalize` sin paréntesis: guarda el método, no el nombre.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un sensor cuenta las unidades que salen cada día de un almacén, pero a veces falla y manda un texto o nada. Cada posición es **un día**, así que no puedes borrar los fallos: perderías qué día es cada dato. Lo habitual es marcar el hueco con `nan` (del inglés "not a number", no es un número), que se escribe `float("nan")`.',
      enunciado: 'Con dos list comprehensions sobre `unidades`:\n• `limpias`: la misma lista, con `float("nan")` en lugar de lo que **no** sea un entero. Tiene que medir lo mismo.\n• `validas`: solo los enteros.\nDespués, calcula en `media` las unidades por día, contando solo los días con dato.',
      salida: 'Columna limpia: [12, nan, 8, nan, 15, nan, 10]\nDías con dato: 4\nMedia por día: 11.25',
      codigoInicial: 'unidades = [12, "n/d", 8, None, 15, "error", 10]\n\n',
      solucion: 'unidades = [12, "n/d", 8, None, 15, "error", 10]\n\n# Cambiar: un valor por cada día, con if y else delante\nlimpias = [u if type(u) == int else float("nan") for u in unidades]\n\n# Filtrar: solo los días con dato, con el if al final\nvalidas = [u for u in unidades if type(u) == int]\n\nmedia = sum(validas) / len(validas)\n\nprint("Columna limpia:", limpias)\nprint("Días con dato:", len(validas))\nprint("Media por día:", media)',
      tambienValen: [
        'unidades = [12, "n/d", 8, None, 15, "error", 10]\nlimpias = [float("nan") if type(x) != int else x for x in unidades]\nvalidas = [x for x in limpias if isinstance(x, int)]\nmedia = sum(validas) / len(validas)\nprint("Columna limpia:", limpias)\nprint("Días con dato:", len(validas))\nprint("Media por día:", media)',
      ],
      pruebas: [
        ['len(limpias) == len(unidades)', '`limpias` tiene que medir lo mismo que `unidades` (7 días). Si es más corta, estás **filtrando**: aquí hace falta `if … else …`, delante del `for`.'],
        ["str(limpias) == '[12, nan, 8, nan, 15, nan, 10]'", 'En `limpias`, los números se quedan igual y los tres fallos pasan a ser `nan`. Se escribe `float("nan")`, no `"nan"`, que sería un texto.'],
        ['validas == [12, 8, 15, 10]', '`validas` tiene que quedarse con los cuatro números: 12, 8, 15 y 10. Aquí sí se filtra, con el `if` al final.'],
        ['abs(media - 11.25) < 1e-9', 'La media es 45 / **4** = 11.25: se divide entre los días con dato, no entre los 7.'],
        ["str(_con(unidades=['?', 4, None, 6])['limpias']) == '[nan, 4, nan, 6]' and _con(unidades=['?', 4, None, 6])['media'] == 5", 'Con `["?", 4, None, 6]` tendrían que salir `[nan, 4, nan, 6]` y una media de 5. Pregunta por el **tipo** del dato, no por los textos concretos `"n/d"` y `"error"`.'],
        [`${LISTAS} >= 2`, 'El resultado es correcto, pero se piden **dos list comprehensions**: una para `limpias` y otra para `validas`.'],
      ],
      pistas: [
        'Son dos trabajos distintos. En uno **cambias** algunos valores y salen los mismos; en el otro **filtras** y salen menos. El `if` va en un sitio diferente en cada uno.',
        'Cambiar: `[u if condición else float("nan") for u in unidades]`. Filtrar: `[u for u in unidades if condición]`. La condición es la misma: `type(u) == int`.',
      ],
      explicacion: [
        ['limpias = [u if type(u) == int else float("nan") for u in unidades]', 'Delante del `for`, la decisión: si es un entero, se queda; si no, `nan`. Entran 7 y salen 7.'],
        ['validas = [u for u in unidades if type(u) == int]', 'El `if` detrás y sin `else`: quien no cumple, no entra. Quedan 4.'],
        ['media = sum(validas) / len(validas)', '45 unidades entre 4 días con dato.'],
        ['print("Días con dato:", len(validas))', 'Acompaña siempre la media con cuántos datos hay detrás.'],
      ],
      errores: [
        'Calcular la media con `limpias`: cualquier suma con un `nan` da `nan`. El hueco se contagia a todo el resultado.',
        'Cambiar los fallos por 0: la media baja a 6.43. Un sensor que falla no es un día sin salidas.',
        'Poner el `else` al final (`for u in unidades if … else …`): es un error de sintaxis. Con `else`, todo va delante.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'El encargado del almacén quiere un informe con tres partes: el catálogo numerado, lo que está agotado y la lista de productos que hay que volver a pedir (los que tienen **menos** unidades que el mínimo).',
      enunciado: 'Hay **tres** errores, uno en cada parte del código. Ejecuta, lee el mensaje, corrige y repite.',
      codigoConError: 'productos = ["Teclado", "Ratón", "Monitor", "Webcam"]\nstock = [14, 3, 0, 20]\nminimo = 5\n\nfor i, producto in productos:\n    print(i + 1, "-", producto)\n\nfor i in range(stock):\n    if stock[i] == 0:\n        print("Agotado:", productos[i])\n\npedir = [producto if unidades < minimo for producto, unidades in zip(productos, stock)]\nprint("Hay que pedir:", pedir)',
      solucion: 'productos = ["Teclado", "Ratón", "Monitor", "Webcam"]\nstock = [14, 3, 0, 20]\nminimo = 5\n\nfor i, producto in enumerate(productos):\n    print(i + 1, "-", producto)\n\nfor i in range(len(stock)):\n    if stock[i] == 0:\n        print("Agotado:", productos[i])\n\npedir = [producto for producto, unidades in zip(productos, stock) if unidades < minimo]\nprint("Hay que pedir:", pedir)',
      salida: "1 - Teclado\n2 - Ratón\n3 - Monitor\n4 - Webcam\nAgotado: Monitor\nHay que pedir: ['Ratón', 'Monitor']",
      tambienValen: [
        'productos = ["Teclado", "Ratón", "Monitor", "Webcam"]\nstock = [14, 3, 0, 20]\nminimo = 5\n\nfor i in range(len(productos)):\n    print(i + 1, "-", productos[i])\n\nfor producto, unidades in zip(productos, stock):\n    if unidades == 0:\n        print("Agotado:", producto)\n\npedir = [productos[i] for i in range(len(stock)) if stock[i] < minimo]\nprint("Hay que pedir:", pedir)',
      ],
      pruebas: [
        ["pedir == ['Ratón', 'Monitor']", 'Hay que pedir el ratón (3 unidades) y el monitor (0): son los que tienen menos de 5.'],
        ["_con(stock=[0, 0, 9, 9])['_salida'].count('Agotado') == 2", 'Con el stock `[0, 0, 9, 9]` tendrían que salir dos productos agotados. ¿El segundo bucle pasa por todas las posiciones?'],
        ["_con(stock=[0, 5, 9, 4])['pedir'] == ['Teclado', 'Webcam']", 'Con el stock `[0, 5, 9, 4]` habría que pedir el teclado y la webcam. El ratón, con 5 justas, no está por debajo del mínimo.'],
      ],
      pistas: [
        'El primer mensaje señala la última parte: Python revisa toda la escritura **antes** de ejecutar nada. Después saldrán los otros dos, de arriba abajo.',
        'Para filtrar, el `if` de una list comprehension va al final. En el primer bucle falta la función que da la posición. Y `range` necesita un número: cuántos elementos hay.',
      ],
      explicacion: [
        ['for i, producto in enumerate(productos):', 'Sin `enumerate`, en cada vuelta solo hay un texto, y no se puede repartir entre dos variables.'],
        ['for i in range(len(stock)):', '`range` quiere un número. `len(stock)` es 4, así que da las posiciones 0, 1, 2 y 3.'],
        ['pedir = [producto for producto, unidades in zip(productos, stock) if unidades < minimo]', 'Se filtra, así que el `if` va detrás. Y `zip` funciona dentro de una list comprehension igual que en un `for`.'],
      ],
      errores: [
        'Arreglar la última línea añadiendo un `else`: ya no da error, pero la lista tendría cuatro elementos en lugar de dos.',
        'Usar `range(4)`: funciona hoy, pero con un producto más se quedaría sin mirar el último.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una franquicia mira qué meses ha llegado a su objetivo de **1000 €**. En febrero no se registraron las ventas (`None`). El informe dice que cumplió en marzo y en abril, pero la encargada recuerda que marzo fue el peor mes.',
      enunciado: 'El código **no da ningún error**, pero asigna las ventas a meses que no son. Encuentra los **dos** fallos y corrígelos. La media ya está bien: cuenta solo los meses con dato.',
      codigoConError: 'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo"]\nventas = [1000, None, 900, 1200, 1500]\nobjetivo = 1000\n\nvalidas = [v for v in ventas if v != None]\nmedia = sum(validas) / len(validas)\n\ncumplen = []\nfor mes, venta in zip(meses, validas):\n    if venta > objetivo:\n        cumplen.append(mes)\n\nprint("Media mensual (€):", media)\nprint("Meses que cumplen:", cumplen)',
      solucion: 'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo"]\nventas = [1000, None, 900, 1200, 1500]\nobjetivo = 1000\n\nvalidas = [v for v in ventas if v != None]\nmedia = sum(validas) / len(validas)\n\ncumplen = []\nfor mes, venta in zip(meses, ventas):\n    if venta != None and venta >= objetivo:\n        cumplen.append(mes)\n\nprint("Media mensual (€):", media)\nprint("Meses que cumplen:", cumplen)',
      salida: "Media mensual (€): 1150.0\nMeses que cumplen: ['Enero', 'Abril', 'Mayo']",
      tambienValen: [
        'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo"]\nventas = [1000, None, 900, 1200, 1500]\nobjetivo = 1000\nvalidas = [v for v in ventas if v != None]\nmedia = sum(validas) / len(validas)\nmeses_ok = [m for m, v in zip(meses, ventas) if v != None]\ncumplen = [m for m, v in zip(meses_ok, validas) if v >= objetivo]\nprint("Media mensual (€):", media)\nprint("Meses que cumplen:", cumplen)',
      ],
      pruebas: [
        ["'Marzo' not in cumplen", 'Marzo vendió 900 €: no llega. Cuenta cuántos elementos tienen `meses` y `validas`. ¿Se corresponde cada venta con su mes?'],
        ["'Enero' in cumplen", 'Enero vendió 1000 €, justo el objetivo, y eso también es cumplirlo. Revisa la comparación.'],
        ["cumplen == ['Enero', 'Abril', 'Mayo']", 'Los meses que llegan a 1000 € son enero, abril y mayo.'],
        ['abs(media - 1150) < 1e-9', 'La media estaba bien: 4600 € entre los 4 meses con dato son 1150 €.'],
        ["_con(ventas=[None, 1000, 500, None, 2000])['cumplen'] == ['Febrero', 'Mayo']", 'Con las ventas `[None, 1000, 500, None, 2000]` tendrían que cumplir febrero y mayo.'],
      ],
      pistas: [
        'Escribe en un papel las parejas que hace el `zip`: Enero con 1000, Febrero con… ¿qué? Ahí está el primer fallo. El segundo es de una comparación.',
        'El `zip` tiene que usar la lista completa, la que aún tiene el hueco. Como aparecerá un `None`, compruébalo en el `if` antes de comparar: `venta != None and …`.',
      ],
      explicacion: [
        ['validas = [v for v in ventas if v != None]', 'Sirve para la media, pero tiene 4 elementos y `meses` tiene 5: a partir de febrero, todo se mueve un puesto.'],
        ['for mes, venta in zip(meses, ventas):', 'Con la lista original, cada venta vuelve a estar al lado de su mes.'],
        ['    if venta != None and venta >= objetivo:', 'Primero se descarta el hueco. Si es `None`, Python ya no mira lo de la derecha del `and`, y por eso no falla.'],
        ['        cumplen.append(mes)', 'Enero (1000), abril (1200) y mayo (1500).'],
      ],
      errores: [
        'Limpiar una lista y no las demás: es un fallo muy común con datos reales, y no avisa. Antes de un `zip`, comprueba que los `len()` son iguales.',
        'Decir que febrero no cumplió: no lo sabemos, no hay dato. En el informe tiene que constar aparte.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una frutería online quiere saber cuánto pierde cuando un cliente quita productos del carrito antes de pagar. De un pedido tienes un diccionario con lo que había en el carrito (y su precio) y una lista, en el mismo orden, que dice si cada cosa **se acabó comprando**.',
      enunciado: 'Recorre el diccionario y la lista a la vez. Muestra cada fruta con su precio y si se ha comprado, y calcula:\n• `vendido`: la suma de lo que sí se ha pagado.\n• `abandonados`: lista con las frutas que se han quedado en el carrito.\n• `pct_perdido`: qué porcentaje **del dinero** del carrito se ha perdido.',
      salida: "Kiwi - 3 € - Comprado: True\nPera - 2 € - Comprado: True\nMelón - 5 € - Comprado: False\nManzana - 2.5 € - Comprado: True\nVendido (€): 7.5\nAbandonados: ['Melón']\nDinero perdido (%): 40.0",
      codigoInicial: 'precios = {"Kiwi": 3, "Pera": 2, "Melón": 5, "Manzana": 2.5}\ncomprado = [True, True, False, True]\n\n',
      solucion: 'precios = {"Kiwi": 3, "Pera": 2, "Melón": 5, "Manzana": 2.5}\ncomprado = [True, True, False, True]\n\nvendido = 0\nperdido = 0\nabandonados = []\n\n# items() da la pareja (fruta, precio); zip le añade si se compró\nfor (fruta, precio), pagada in zip(precios.items(), comprado):\n    print(fruta, "-", precio, "€ - Comprado:", pagada)\n    if pagada:\n        vendido += precio\n    else:\n        perdido += precio\n        abandonados.append(fruta)\n\npct_perdido = perdido / (vendido + perdido) * 100\n\nprint("Vendido (€):", vendido)\nprint("Abandonados:", abandonados)\nprint("Dinero perdido (%):", pct_perdido)',
      tambienValen: [
        'precios = {"Kiwi": 3, "Pera": 2, "Melón": 5, "Manzana": 2.5}\ncomprado = [True, True, False, True]\nfor i, fruta in enumerate(precios):\n    print(fruta, "-", precios[fruta], "€ - Comprado:", comprado[i])\nvendido = sum([p for p, c in zip(precios.values(), comprado) if c])\nabandonados = [f for f, c in zip(precios, comprado) if not c]\ntotal = sum(precios.values())\npct_perdido = (total - vendido) / total * 100\nprint("Vendido (€):", vendido)\nprint("Abandonados:", abandonados)\nprint("Dinero perdido (%):", pct_perdido)',
        'precios = {"Kiwi": 3, "Pera": 2, "Melón": 5, "Manzana": 2.5}\ncomprado = [True, True, False, True]\nvendido = 0\ntotal = 0\nabandonados = []\nfor (k, v), c in zip(precios.items(), comprado):\n    print(k, "-", v, "€ - Comprado:", c)\n    total += v\n    if c == False:\n        abandonados.append(k)\n        continue\n    vendido += v\npct_perdido = 100 * (total - vendido) / total\nprint("Vendido (€):", vendido)\nprint("Abandonados:", abandonados)\nprint("Dinero perdido (%):", pct_perdido)',
      ],
      pruebas: [
        ['abs(vendido - 7.5) < 1e-9', '`vendido` es 3 + 2 + 2.5 = 7.5 €. Si te sale 12.5, estás sumando también el melón, que no se pagó.'],
        ["abandonados == ['Melón']", 'Solo se ha quedado en el carrito el melón. Guarda el **nombre** de la fruta, no su precio.'],
        ['abs(pct_perdido - 25) > 1e-9', 'Un 25 % son las **frutas** perdidas (1 de 4). Se pide el porcentaje del **dinero**: los euros perdidos entre los euros de todo el carrito.'],
        ['abs(pct_perdido - 40) < 1e-9', 'Se pierden 5 € de los 12.5 € que había en el carrito: un 40 %. ¿Divides entre el total del carrito, y no entre lo vendido?'],
        ["_con(comprado=[False, True, True, True])['abandonados'] == ['Kiwi'] and abs(_con(comprado=[False, True, True, True])['pct_perdido'] - 24) < 1e-9", 'Si solo se quedara el kiwi, se perderían 3 € de 12.5 €: un 24 %.'],
        ["_con(comprado=[True, True, True, True])['abandonados'] == [] and _con(comprado=[True, True, True, True])['pct_perdido'] == 0", 'Si se compra todo, `abandonados` tendría que estar vacía y `pct_perdido` ser 0.'],
      ],
      pistas: [
        'Necesitas tres datos en cada vuelta: la fruta, el precio y si se compró. Dos vienen del diccionario y uno, de la lista. El dinero perdido se suma aparte del vendido.',
        '`for (fruta, precio), pagada in zip(precios.items(), comprado):`. Dentro, un `if pagada:` / `else:`. El porcentaje va fuera: lo perdido entre lo vendido **más** lo perdido, por 100.',
      ],
      explicacion: [
        ['for (fruta, precio), pagada in zip(precios.items(), comprado):', 'Primera vuelta: `("Kiwi", 3)` y `True`. Los paréntesis separan la pareja del diccionario.'],
        ['    if pagada:', 'Ya es `True` o `False`: no hace falta compararlo con nada.'],
        ['        abandonados.append(fruta)', 'En el `else`: suma lo perdido y apunta de qué fruta era.'],
        ['pct_perdido = perdido / (vendido + perdido) * 100', '5 / 12.5 × 100 = 40. Los paréntesis hacen que se sume antes de dividir.'],
      ],
      errores: [
        'Quedarse con "solo se ha perdido 1 producto de 4": es el 25 % de las frutas, pero el **40 % del dinero**. Lo que se abandona es lo más caro, y ahí es donde conviene actuar (por ejemplo, vender medio melón).',
        'Sacar conclusiones de un solo pedido: es una pista. Habría que repetir la cuenta con muchos carritos.',
        'Con un carrito vacío, el total sería 0 y la división daría error. Con datos reales, protégela con un `if`.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El director de una tienda online prepara la reunión de mitad de año. Tiene las ventas de seis meses y una duda: "Mayo ha bajado, ¿me tengo que preocupar?". Para contestarle hay que mirar **cuánto cambia cada mes respecto al anterior**, que es lo que hacía `LAG` en SQL.',
      enunciado: 'Prepara el informe a partir de `meses` y `ventas`:\n• `cambios`: lista con el cambio en % de cada mes, desde febrero: (este mes − anterior) / anterior × 100.\n• `estados`: con una list comprehension, `"Sube"` si el cambio es mayor que 0 y `"No sube"` en el resto.\n• Muestra cada mes con su cambio y su estado.\n• `caidas`: lista con los meses en los que se ha vendido **menos** que en el anterior.',
      salida: "Febrero - 25.0 % - Sube\nMarzo - -10.0 % - No sube\nAbril - 50.0 % - Sube\nMayo - -20.0 % - No sube\nJunio - 50.0 % - Sube\nMeses con caída: ['Marzo', 'Mayo']",
      codigoInicial: 'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"]\nventas = [800, 1000, 900, 1350, 1080, 1620]\n\n',
      solucion: 'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"]\nventas = [800, 1000, 900, 1350, 1080, 1620]\n\n# Empieza en la posición 1: enero no tiene mes anterior\ncambios = []\nfor i in range(1, len(ventas)):\n    cambio = (ventas[i] - ventas[i - 1]) / ventas[i - 1] * 100\n    cambios.append(cambio)\n\n# Una etiqueta por cada cambio\nestados = ["Sube" if c > 0 else "No sube" for c in cambios]\n\n# Los cambios empiezan en febrero, así que los meses también\nmeses_con_cambio = meses[1:]\n\nfor mes, cambio, estado in zip(meses_con_cambio, cambios, estados):\n    print(mes, "-", cambio, "% -", estado)\n\ncaidas = [mes for mes, cambio in zip(meses_con_cambio, cambios) if cambio < 0]\nprint("Meses con caída:", caidas)',
      tambienValen: [
        'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"]\nventas = [800, 1000, 900, 1350, 1080, 1620]\ncambios = [(ahora - antes) / antes * 100 for antes, ahora in zip(ventas, ventas[1:])]\nestados = ["Sube" if c > 0 else "No sube" for c in cambios]\nfor i in range(len(cambios)):\n    print(meses[i + 1], "-", cambios[i], "% -", estados[i])\ncaidas = [meses[i] for i in range(1, len(ventas)) if ventas[i] < ventas[i - 1]]\nprint("Meses con caída:", caidas)',
        'meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"]\nventas = [800, 1000, 900, 1350, 1080, 1620]\ncambios = []\ncaidas = []\nfor i, venta in enumerate(ventas):\n    if i == 0:\n        continue\n    cambio = (venta - ventas[i - 1]) * 100 / ventas[i - 1]\n    cambios.append(cambio)\n    if cambio < 0:\n        caidas.append(meses[i])\nestados = ["No sube" if c <= 0 else "Sube" for c in cambios]\nfor m, c, e in zip(meses[1:], cambios, estados):\n    print(m, "-", c, "% -", e)\nprint("Meses con caída:", caidas)',
      ],
      pruebas: [
        ['len(cambios) == 5', 'Con seis meses hay **cinco** cambios: enero no tiene anterior. Si te salen seis, empiezas en la posición 0, y ahí `ventas[i - 1]` es `ventas[-1]`, ¡el último mes! Si te salen menos, el `range` acaba antes de tiempo.'],
        ['[abs(a - b) < 1e-6 for a, b in zip(cambios, [25, -10, 50, -20, 50])] == [True] * 5', 'Los cambios son 25, −10, 50, −20 y 50. Se divide entre el mes **anterior**, no entre el actual: de 800 a 1000 € hay un 25 % más. Y revisa los paréntesis: la resta va antes que la división.'],
        ["estados == ['Sube', 'No sube', 'Sube', 'No sube', 'Sube']", '`estados` lleva una etiqueta por cada cambio: `"Sube"` si es mayor que 0 y `"No sube"` en el resto.'],
        ["caidas == ['Marzo', 'Mayo']", 'Las caídas son en marzo y en mayo. Si te salen febrero y abril, los meses van corridos un puesto: los cambios empiezan en febrero, y la lista `meses`, en enero.'],
        ["_con(ventas=[100, 100, 50, 75, 75, 150])['estados'] == ['No sube', 'No sube', 'Sube', 'No sube', 'Sube']", 'Con las ventas `[100, 100, 50, 75, 75, 150]`, un mes que se queda **igual** es `"No sube"`.'],
        ["_con(ventas=[100, 100, 50, 75, 75, 150])['caidas'] == ['Marzo']", 'Con las ventas `[100, 100, 50, 75, 75, 150]` solo cae marzo: quedarse igual no es caer.'],
        [`${LISTAS} >= 1`, 'El resultado es correcto, pero `estados` se pide con una **list comprehension**: `["Sube" if … else … for c in cambios]`.'],
      ],
      pistas: [
        'Ve por partes y ejecuta después de cada una. Para comparar un mes con el anterior necesitas **posiciones**: `ventas[i]` y `ventas[i - 1]`. ¿En qué posición tiene que empezar `i`?',
        'El bucle es `for i in range(1, len(ventas)):`. Para mostrarlo, los cambios empiezan en febrero: `meses[1:]` son los meses desde el segundo. Con eso ya puedes hacer el `zip` de las tres listas.',
      ],
      explicacion: [
        ['for i in range(1, len(ventas)):', 'Posiciones de la 1 a la 5: de febrero a junio.'],
        ['    cambio = (ventas[i] - ventas[i - 1]) / ventas[i - 1] * 100', 'Lo que ha cambiado, comparado con lo que había **antes**. Febrero: 200 / 800 × 100 = 25.'],
        ['estados = ["Sube" if c > 0 else "No sube" for c in cambios]', 'Con `else`, la condición va delante. Cinco cambios, cinco etiquetas.'],
        ['meses_con_cambio = meses[1:]', 'Quita enero, para que las tres listas midan lo mismo y cada cambio esté al lado de su mes.'],
        ['for mes, cambio, estado in zip(meses_con_cambio, cambios, estados):', 'Las tres listas a la vez.'],
        ['caidas = [mes for mes, cambio in zip(meses_con_cambio, cambios) if cambio < 0]', 'Filtra, así que el `if` va al final. Se guarda el mes, no el cambio.'],
      ],
      errores: [
        'Empezar en `range(len(ventas))`: compara enero con junio (la posición −1 es la última) y sale una caída de más del 50 % que no existe. Y Python no se queja.',
        'Usar `zip(meses, cambios)`: marzo aparecería como febrero. Es el mismo fallo del ejercicio 10.',
        'Contestar solo "sí, mayo cae un 20 %": aun así, mayo (1080 €) vende más que cualquier mes del primer trimestre, y junio se recupera. De enero a junio las ventas se han **duplicado**. Eso es lo que hay que decirle al director.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`range(5)` → 0, 1, 2, 3, 4 · `range(1, 11)` → del 1 al 10 · `range(0, 10, 2)` → de dos en dos. **El final no entra**.',
      '`for i, x in enumerate(lista):` → posición (desde 0) y elemento. Para enseñarla desde 1: `i + 1`.',
      '`for a, b in zip(lista_a, lista_b):` → las dos a la vez. Para en **la más corta**, sin avisar.',
      '`for clave, valor in d.items():` → un diccionario con su clave y su valor.',
      'Juntos, con paréntesis: `for i, (a, b) in enumerate(zip(lista_a, lista_b)):`.',
      '**Filtrar**: `[x for x in lista if condición]`. Salen menos.',
      '**Transformar**: `[A if condición else B for x in lista]`. Salen los mismos.',
      'Cada mes con el anterior: `range(1, len(l))`, con `l[i]` y `l[i - 1]`.',
    ],
    codigo: "for i, (mes, venta) in enumerate(zip(meses, ventas)):\n    print(i + 1, mes, venta)\n\naltas = [v for v in ventas if v >= 100]\nnivel = ['Alta' if v >= 100 else 'Baja' for v in ventas]\n\nfor i in range(1, len(ventas)):\n    print(ventas[i] - ventas[i - 1])",
  },

  test: [
    {
      pregunta: '¿Qué números da `range(1, 10, 3)`?',
      opciones: ['1, 4 y 7', '1, 4, 7 y 10', '3, 6 y 9', '1, 2 y 3'],
      correcta: 0,
      explicacion: 'Empieza en 1 y suma 3 cada vez: 1, 4, 7. El siguiente sería el 10, pero el final no entra.',
    },
    {
      pregunta: '¿Cuál es la **última** línea que muestra este código?',
      codigoPregunta: "ciudades = ['Girona', 'Lleida', 'Reus']\n\nfor i, ciudad in enumerate(ciudades):\n    print(i, ciudad)",
      opciones: ['`2 Reus`', '`3 Reus`', '`Reus 2`', '`0 Reus`'],
      correcta: 0,
      explicacion: '`enumerate` cuenta desde 0: Girona es la 0, Lleida la 1 y Reus la 2. Primero sale la posición y después el elemento.',
    },
    {
      pregunta: 'Tienes 200 clientes en una lista y 198 correos en otra. ¿Qué pasa si las recorres con `zip`?',
      opciones: [
        'El bucle da 198 vueltas y Python no avisa de los dos clientes que faltan',
        'El bucle da 200 vueltas, y las dos últimas llevan `None`',
        'Da un error, porque las listas no miden lo mismo',
        'El bucle da 398 vueltas: primero una lista y después la otra',
      ],
      correcta: 0,
      explicacion: '`zip` para al acabarse la lista más corta. Además, si los correos que faltan son de en medio, todos los siguientes estarán al lado de quien no toca.',
    },
    {
      pregunta: '¿Qué list comprehension hace lo mismo que este bucle?',
      codigoPregunta: "resultado = []\n\nfor p in palabras:\n    if len(p) > 6:\n        resultado.append(p.lower())",
      opciones: [
        '`[p.lower() for p in palabras if len(p) > 6]`',
        '`[p.lower() if len(p) > 6 for p in palabras]`',
        '`[p for p in palabras if len(p.lower()) > 6]`',
        '`[if len(p) > 6: p.lower() for p in palabras]`',
      ],
      correcta: 0,
      explicacion: 'Primero lo que iba en el `append`, después el `for` y al final el `if`. La segunda da error (un `if` delante necesita `else`) y la tercera guarda las palabras sin pasar a minúsculas.',
    },
    {
      pregunta: '¿Qué contiene `nivel`?',
      codigoPregunta: "ventas = [120, 80, 100]\n\nnivel = ['Alta' if v >= 100 else 'Baja' for v in ventas]",
      opciones: [
        "`['Alta', 'Baja', 'Alta']`",
        "`['Alta', 'Alta']`",
        '`[120, 100]`',
        "`['Alta', 'Baja', 'Baja']`",
      ],
      correcta: 0,
      explicacion: 'Con `if … else …` delante no se filtra: sale una etiqueta por cada venta. El 100 justo cumple `>= 100`, así que es "Alta".',
    },
  ],
};
