// Tema PY-2 · Variables y tipos: números y textos
// `c = b` solo se explica: se practica con listas en PY-3. Los f-strings se dejan para PY-8 (aquí, comas en el print).
// Comparar con `==` sale en un bullet; los operadores, a fondo en PY-4.
// input() no puede pedir datos dentro de la app: el dato que escribiría el usuario va en una variable.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Los datos casi nunca llegan limpios: una edad que llega como texto (`"23"`), un email con mayúsculas, el nombre y el apellido pegados en una misma línea. Antes de calcular nada, un analista mira **de qué tipo es cada dato**, lo **convierte** si hace falta y **recorta o separa** los textos.',

  explicacion: {
    bullets: [
      'En Python cada dato es un **objeto** que tiene un **tipo** (número entero, decimal, texto…). La **variable** es el nombre con el que llegas a ese dato: como una etiqueta pegada a él.',
      'Con `c = b` no se hace una copia: `c` y `b` pasan a ser **dos nombres del mismo dato**. Se nota con las listas (tema 3): si cambias `b`, `c` cambia también.',
      'Un nombre de variable solo lleva **letras, números y `_`**: sin espacios ni símbolos (`precio-total` ✗), **sin empezar por un número** (`2nombre` ✗) y sin usar una **palabra reservada** (`for`, `if`, `True`…; la lista sale con `help(\'keywords\')`).',
      '**PEP8** es la guía de estilo de Python: variables en minúsculas con `_` entre palabras (**snake_case**: `numero_total`) y constantes en mayúsculas (`PI = 3.14`).',
      'Números: `int` (enteros: `3`, `-2`), `float` (decimales, **con punto**: `1.5`) y `complex` (complejos: la parte imaginaria lleva `j`, `3+5j`; `.real` y `.imag` sacan cada parte).',
      '`bool` solo tiene dos valores: `True` y `False` (con mayúscula). Es la respuesta a una pregunta de sí o no: `isinstance(a, int)` dice si `a` es un `int`, y `palabra == "hola"` dice si dos datos son iguales (`==` compara; los operadores, en el tema 4).',
      '`type(x)` dice de qué tipo es `x`: `print(type(1.5))` muestra `<class \'float\'>`. Para **convertir** de un tipo a otro: `int("23")` → 23, `float(7)` → 7.0, `str(9)` → "9".',
      'Los textos (`str`) van entre comillas y se **juntan** con `+`: `"Hola, " + "Maria"`. Un texto y un número **no se pueden sumar**: conviértelos antes con `str()` o con `int()`.',
      'Cada letra de un texto tiene una **posición**, y se empieza a contar en **0**: `texto[0]` es la primera. `texto[0:7]` saca un trozo, de la 0 a la 6 (**el final no entra**), y `texto[::-1]` le da la vuelta.',
      'Los **métodos** son funciones propias de los textos y se escriben **detrás, con un punto**: `.split("@")` corta el texto por el separador (sin separador, por los espacios), `.lower()` lo pasa a minúsculas y `.capitalize()` pone la primera letra en mayúscula.',
    ],
    sintaxis: [
      { codigo: 'edad = 25', nota: 'Un número entero: int.' },
      { codigo: 'altura = 1.73', nota: 'Un decimal: float. Siempre con punto, nunca con coma.' },
      { codigo: 'es_profesor = True', nota: 'Un booleano: bool (True o False).' },
      { codigo: 'nombre = "María"', nota: 'Un texto: str, entre comillas.' },
      { codigo: 'print(type(altura))', nota: 'Muestra el tipo: <class \'float\'>.' },
      { codigo: 'edad = int("23")', nota: 'Convierte el texto "23" en el número 23.' },
      { codigo: 'apellido = frase[8:12]', nota: 'El trozo de la posición 8 a la 11 (la 12 no entra).' },
      { codigo: 'usuario, dominio = email.split("@")', nota: 'Corta el texto por la @ y guarda cada trozo en una variable.' },
    ],
    operadoresTitulo: 'Lo que más se usa con los textos',
    operadoresColumnas: ['Qué escribes', 'Qué hace'],
    operadores: [
      { op: '"a" + "b"', significa: 'junta dos textos en uno', ejemplo: '"Hola, " + "Maria" → "Hola, Maria"' },
      { op: 'texto[0]', significa: 'la letra de la posición 0 (la primera)', ejemplo: '"Hola"[0] → "H"' },
      { op: 'texto[0:4]', significa: 'el trozo de la posición 0 a la 3 (el final no entra)', ejemplo: '"Hola, buenos días"[0:4] → "Hola"' },
      { op: 'texto[::-1]', significa: 'el texto al revés', ejemplo: '"Hola"[::-1] → "aloH"' },
      { op: 'texto.split("@")', significa: 'corta el texto por el separador y da los trozos', ejemplo: '"Yann@Lecun".split("@") → [\'Yann\', \'Lecun\']' },
      { op: 'texto.lower()', significa: 'el texto en minúsculas', ejemplo: '"GMAIL.com".lower() → "gmail.com"' },
      { op: 'texto.capitalize()', significa: 'pone en mayúscula solo la inicial (lo demás, en minúsculas)', ejemplo: '"noviembre".capitalize() → "Noviembre"' },
    ],
    ejemplos: [
      {
        titulo: 'Los tipos de número',
        codigo: '# Dos enteros y un decimal\nplanta = 3\ngaraje = -2\naltura = 1.5\n\n# type() enseña el tipo de cada uno\nprint("El tipo de planta es: ", type(planta))\nprint("El tipo de garaje es: ", type(garaje))\nprint("El tipo de altura es: ", type(altura))\n\n# isinstance() contesta True o False\nprint(\'planta es un int: \', isinstance(planta, int))\nprint(\'altura es un float: \', isinstance(altura, float))\n\n# Un complejo: la parte imaginaria lleva una j\ncorriente = 3+5j\nprint(\'Parte real de corriente: \', corriente.real)\nprint(\'Parte imaginaria de corriente: \', corriente.imag)',
        comentarios: [
          '`planta` y `garaje` son enteros (`int`), positivos o negativos. `altura` lleva decimales: es un `float`.',
          '`type(planta)` da `<class \'int\'>`: "class" es la forma que tiene Python de decir "tipo".',
          '`isinstance(planta, int)` pregunta "¿`planta` es un `int`?" y responde con un booleano: `True`.',
          '`corriente` es un número complejo. `.real` da la parte real (3.0) y `.imag` la imaginaria (5.0), las dos como decimales.',
        ],
        minireto: {
          pregunta: 'Cambia `altura = 1.5` por `altura = 1.0`. Antes de ejecutar: ¿de qué tipo será ahora?',
          respuesta: 'Sigue siendo **float**: aunque los decimales sean cero, si el número lleva punto, Python lo guarda como decimal.',
        },
      },
      {
        titulo: 'Convertir de un tipo a otro',
        codigo: '# float() pasa el entero 7 a decimal\nvar5 = float(7)\nprint(var5)\nprint("El tipo de var5 es: ", type(var5))\n\n# input() siempre da un texto: int() lo pasa a número\nedad = int("23")\nprint(edad + 1)\n\n# str() pasa un número a texto, para juntarlo con otro texto\nnota = 9\nprint(\'Mi nota: \' + str(nota))',
        comentarios: [
          '`float(7)` da `7.0`: el mismo número, pero ahora de tipo `float`.',
          '`int("23")` convierte el **texto** "23" en el **número** 23. Por eso `edad + 1` da 24. Es lo que se hace en Colab con `int(input())`.',
          '`str(nota)` convierte el 9 en el texto "9". Así se puede juntar con `+` a otro texto.',
        ],
        minireto: {
          pregunta: 'Quita el `str()` de la última línea: `print(\'Mi nota: \' + nota)`. ¿Qué pasa?',
          respuesta: 'Da `TypeError`: `+` no sabe juntar un texto con un número. La app te dice que lo conviertas con `str()`.',
        },
      },
      {
        titulo: 'Juntar textos y sacar trozos por su posición',
        codigo: '# Un texto (str) va entre comillas\nstring1 = \'Hola, buenos días\'\nprint(\'El valor de string1 es: \', string1)\n\n# + pone un texto detrás de otro\nstring2 = \'Hola, \' + \'me llamo \' + \'Irene\' + \'!\'\nprint(string2)\n\n# Las posiciones empiezan en 0\nfrase = "Antonia Mora fue alta en 2019"\nprint(frase[0])\nprint(frase[0:7])\nprint(frase[8:12])\n\n# [::-1] le da la vuelta\nprint(frase[::-1])',
        comentarios: [
          '`string2` se forma juntando cuatro textos con `+`. Fíjate en los espacios: van **dentro** de las comillas (`\'Hola, \'`), porque `+` no añade ninguno.',
          '`frase[0]` es la primera letra: `A`.',
          '`frase[0:7]` va de la posición 0 a la 6: `Antonia`. La 7 (el espacio) **no entra**.',
          '`frase[8:12]` da `Mora`, y `frase[::-1]` da toda la frase al revés.',
        ],
        minireto: {
          pregunta: 'El año empieza en la posición 25. ¿Qué escribirías para sacar `2019`? Pruébalo.',
          respuesta: '`print(frase[25:29])`: posiciones 25, 26, 27 y 28. `frase[25:30]` también funciona: si el final se pasa de largo, Python corta donde acaba el texto.',
        },
      },
      {
        titulo: 'Split() y los métodos de mayúsculas',
        codigo: '# split() sin nada corta por los espacios\nfrase = "Antonia Mora fue alta en 2019"\npalabras = frase.split()\nprint(palabras)\nprint(palabras[5])\n\n# Con un separador: dos variables, una para cada trozo\na = "Nora@Vidal"\nnombre, apellido = a.split("@")\nprint(nombre)\nprint(apellido)\n\n# Cambiar mayúsculas y minúsculas\nmes = "noviembre"\nprint(mes.capitalize())\nprint("GMAIL.com".lower())',
        comentarios: [
          '`frase.split()` da una **lista** con las 6 palabras (las listas, en el tema 3). Sus elementos también se cuentan desde 0: `palabras[5]` es `2019`.',
          '`a.split("@")` corta por la `@` y da dos trozos. Con dos nombres a la izquierda del `=`, el primero recibe `Nora` y el segundo `Vidal`.',
          '`capitalize()` deja `Noviembre` y `lower()` deja `gmail.com`. El texto original no cambia: el método da un texto nuevo.',
        ],
        minireto: {
          pregunta: 'Cambia `a.split("@")` por `a.split("-")`. ¿Qué crees que pasará?',
          respuesta: 'Da un error: en "Nora@Vidal" no hay ningún `-`, así que `split` da **un solo trozo** y no llega para las dos variables. La app te avisa de que el separador no está en el texto.',
        },
      },
    ],
    erroresTipicos: [
      'Sumar un texto y un número: `"Tengo " + 5` da `TypeError`. Para juntarlos como texto, `"Tengo " + str(5)`; si el texto es un número y quieres sumar, `int("23") + 1`.',
      '`int("hola")` o `int("8.5")` dan `ValueError`: `int()` solo convierte textos que son un número entero. Para decimales, `float("8.5")`, y siempre con punto (`8,5` no vale).',
      'Olvidar que se cuenta desde 0: en `"Hola"`, `[1]` es la `o`, y en `[0:4]` la posición 4 no entra. Pedir una posición que no existe (`"Hola"[10]`) da `IndexError`.',
      '`split` va **detrás** del texto, con un punto, y el separador **entre comillas**: `a.split("@")`, no `split(a, @)`. Si el separador no está en el texto, sale un solo trozo.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Tipos de Datos")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=1882s',
      duracion: '5 min (de 31:22 a 36:37) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Los tipos de datos básicos de Python. Usa IDLE en lugar de Colab, pero el código es el mismo.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulos "Cadenas de Caracteres" a "Métodos")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=2197s',
      duracion: '27 min (de 36:37 a 1:03:32)',
      idioma: 'Español',
      nota: 'Cinco capítulos seguidos: "Cadenas de Caracteres" (36:37), "Indexación" (43:31, las posiciones), "Rebanado" (47:32, los trozos `[inicio:fin]`), "Parámetro Paso" (54:07, el `[::-1]`) y "Métodos" (58:48).',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: '¿Qué muestra este código?',
      codigo: 'precio = 8.5\nentradas = 4\nprint(type(precio))\nprint(type(entradas))',
      opciones: [
        { texto: "`<class 'float'>` y, debajo, `<class 'int'>`", porque: '`8.5` lleva decimales (con punto): es un `float`. `4` es un número entero: `int`.' },
        { texto: "`<class 'int'>` y `<class 'int'>`", porque: 'Los dos son números, pero `8.5` tiene decimales: es un `float`, no un `int`.' },
        { texto: "`<class 'float'>` y `<class 'float'>`", porque: '`4` no lleva punto: es un número entero (`int`).' },
        { texto: '`8.5` y, debajo, `4`', porque: '`type()` no enseña el valor, sino el **tipo** del dato.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: '¿Cuál de estos nombres de variable es válido en Python y además sigue el estilo de PEP8?',
      opciones: [
        { texto: '`numero_total`', porque: 'Solo lleva letras y `_`, va en minúsculas y une las palabras con guion bajo: es el estilo snake_case de PEP8.' },
        { texto: '`2nombre`', porque: 'Un nombre no puede **empezar por un número** (`nombre2` sí valdría). Da error de sintaxis.' },
        { texto: '`precio-total`', porque: 'El `-` no se permite: Python lo lee como una resta (`precio` menos `total`). Lo correcto es `precio_total`.' },
        { texto: '`for`', porque: '`for` es una **palabra reservada** de Python (sirve para los bucles), así que no se puede usar como nombre.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Completa dónde **acaba** cada trozo para sacar de la ficha de una socia quién es (nombre y apellido) y en qué año se dio de alta. Las posiciones: `Antonia` ocupa de la 0 a la 6, `Mora` de la 8 a la 11 y `2019` de la 25 a la 28. Recuerda: en `[inicio:fin]`, el **fin no entra**.',
      plantilla: 'frase = "Antonia Mora fue alta en 2019"\n\n# Cada trozo, por sus posiciones\nnombre = frase[0:[[7]]]\napellido = frase[8:[[12]]]\nanio = frase[25:[[29]]]\n\nprint(nombre)\nprint(apellido)\nprint(anio)',
      solucion: 'frase = "Antonia Mora fue alta en 2019"\n\n# Cada trozo, por sus posiciones\nnombre = frase[0:7]\napellido = frase[8:12]\nanio = frase[25:29]\n\nprint(nombre)\nprint(apellido)\nprint(anio)',
      salida: 'Antonia\nMora\n2019',
      pruebas: [
        ['nombre == "Antonia"', '`nombre` tiene que ser "Antonia": la última letra está en la 6, así que el trozo acaba en 7.'],
        ['apellido == "Mora"', '`apellido` tiene que ser "Mora": la última letra está en la 11, así que el trozo acaba en 12.'],
        ['anio == "2019"', '`anio` tiene que ser "2019": de la 25 a la 28, así que el trozo acaba en 29.'],
      ],
      pistas: [
        'El número de después de los `:` es la primera posición que **ya no** quieres.',
        'Si la última letra que quieres está en la posición 6, el trozo se cierra en 7. Haz lo mismo con 11 y con 28.',
      ],
      explicacion: [
        ['frase = "Antonia Mora fue alta en 2019"', 'El texto del que sacamos los trozos.'],
        ['nombre = frase[0:7]', 'Posiciones 0, 1, 2, 3, 4, 5 y 6: `Antonia`. La 7 es el espacio, y no entra.'],
        ['apellido = frase[8:12]', 'Posiciones 8 a 11: `Mora`.'],
        ['anio = frase[25:29]', 'Posiciones 25 a 28: `2019`. Ojo: es un **texto** "2019", no un número (para eso, `int()`).'],
        ['print(nombre)', 'Cada `print` muestra un trozo en su línea.'],
      ],
      errores: [
        'Poner la última posición (`frase[0:6]`): sale `Antoni`, sin la última letra, porque el final no entra.',
        'Empezar a contar en 1: entonces todos los trozos salen movidos una letra.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Crea una variable `tazas` con el número **6** y otra, `aviso`, que guarde **Se ha acabado el café, trae más mañana**. Después, muestra el tipo de cada una con `type()`.',
      salida: "<class 'int'>\n<class 'str'>",
      solucion: '# Un número: sin comillas\ntazas = 6\n# Un texto: entre comillas\naviso = "Se ha acabado el café, trae más mañana"\n\nprint(type(tazas))\nprint(type(aviso))',
      tambienValen: [
        "tazas = 6\naviso = 'Se ha acabado el café, trae más mañana'\nprint(type(tazas))\nprint(type(aviso))",
      ],
      pruebas: [
        ['tazas == 6', 'La variable `tazas` tiene que guardar el **número** 6, sin comillas (con comillas, "6" sería un texto).'],
        ['aviso == "Se ha acabado el café, trae más mañana"', 'La variable `aviso` tiene que guardar el texto exacto, con sus tildes y su coma, y entre comillas.'],
      ],
      pistas: [
        'Primero las dos variables, una por línea. Después, un `print` por cada tipo.',
        'Para ver el tipo y que salga en pantalla, hay que meter un paréntesis dentro de otro: `print(type(tazas))`.',
      ],
      explicacion: [
        ['tazas = 6', 'Un número entero, sin comillas: su tipo es `int`.'],
        ['aviso = "Se ha acabado el café, trae más mañana"', 'Un texto, entre comillas: su tipo es `str`.'],
        ['print(type(tazas))', '`type(tazas)` averigua el tipo y `print` lo muestra: `<class \'int\'>`.'],
        ['print(type(aviso))', 'Lo mismo con el texto: `<class \'str\'>`.'],
      ],
      errores: [
        'Escribir `type(tazas)` sin `print`: el tipo se calcula, pero no se ve (solo se enseña el de la última línea).',
        'Escribir `tazas = "6"`: con comillas es un texto, y `type(tazas)` daría `<class \'str\'>`.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Alguien reserva **3 noches** de hotel. Cada noche vale **62.5 €** antes de impuestos, y el IVA de los hoteles es del **10 %**.',
      enunciado: 'Guarda los datos en `noches` y `precio_noche`. Calcula, cada cosa en su variable: el coste sin IVA (`total_sin_iva`), el IVA (`iva`, el 10 % del coste: `total_sin_iva * 0.1`) y el precio final (`precio_final`). Muestra los tres resultados usando las variables.',
      salida: 'Sin IVA: 187.5\nIVA: 18.75\nPrecio final: 206.25',
      solucion: '# Datos de la reserva\nnoches = 3\nprecio_noche = 62.5\n\n# Cálculos\ntotal_sin_iva = noches * precio_noche\niva = total_sin_iva * 0.1\nprecio_final = total_sin_iva + iva\n\nprint("Sin IVA:", total_sin_iva)\nprint("IVA:", iva)\nprint("Precio final:", precio_final)',
      tambienValen: [
        'noches = 3\nprecio_noche = 62.5\ntotal_sin_iva = noches * precio_noche\niva = total_sin_iva * 10 / 100\nprecio_final = total_sin_iva + iva\nprint("Sin IVA: ", total_sin_iva)\nprint("IVA: ", iva)\nprint("Precio final: ", precio_final)',
      ],
      pruebas: [
        ['noches == 3 and precio_noche == 62.5', 'Guarda las 3 noches en `noches` y el precio, 62.5 (con punto), en `precio_noche`.'],
        ['total_sin_iva == noches * precio_noche', '`total_sin_iva` es el número de noches por el precio de cada una.'],
        ['abs(iva - total_sin_iva * 0.1) < 1e-9', '`iva` es el 10 % del coste sin IVA: `total_sin_iva * 0.1`.'],
        ['abs(precio_final - (total_sin_iva + iva)) < 1e-9', '`precio_final` es el coste sin IVA más el IVA.'],
        ["'18.75' not in _codigo and '206.25' not in _codigo", 'Calcula los importes con las variables en lugar de escribir los resultados a mano.'],
      ],
      pistas: [
        'Son dos datos y tres cálculos: cada cálculo usa las variables de las líneas de antes.',
        'El 10 % se calcula multiplicando por `0.1` (con punto). El precio final es una suma: `total_sin_iva + iva`.',
      ],
      explicacion: [
        ['noches = 3', 'Un entero: el número de noches.'],
        ['precio_noche = 62.5', 'Un decimal (`float`), escrito con punto.'],
        ['total_sin_iva = noches * precio_noche', '3 × 62.5 = 187.5. Sale con decimales porque, al operar un `int` con un `float`, el resultado es `float`.'],
        ['iva = total_sin_iva * 0.1', 'El 10 % de 187.5: 18.75.'],
        ['precio_final = total_sin_iva + iva', '187.5 + 18.75 = 206.25.'],
        ['print("Sin IVA:", total_sin_iva)', 'Cada `print` lleva su texto y su variable, separados por una coma.'],
      ],
      errores: [
        'Escribir el precio con coma (`62,5`): Python no lo lee como un decimal, sino como dos números separados.',
        'Calcular el IVA como `total_sin_iva * 10`: eso es 10 veces el precio, no el 10 %.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Con los números complejos `z1` y `z2` del editor, calcula su **resta** (`z1` menos `z2`, en `resta`) y su **multiplicación** (en `multiplicacion`, sin tilde). Muestra cada resultado entero y, de la multiplicación, también su parte real y su parte imaginaria.',
      codigoInicial: '# Dos números complejos: la parte imaginaria lleva una j\nz1 = 3 + 2j\nz2 = 1 - 4j\n',
      salida: 'Resta: (2+6j)\nMultiplicación: (11-10j)\nParte real: 11.0\nParte imaginaria: -10.0',
      solucion: '# Dos números complejos: la parte imaginaria lleva una j\nz1 = 3 + 2j\nz2 = 1 - 4j\n\n# Operamos como con cualquier número\nresta = z1 - z2\nmultiplicacion = z1 * z2\n\nprint("Resta:", resta)\nprint("Multiplicación:", multiplicacion)\n# .real y .imag sacan cada parte\nprint("Parte real:", multiplicacion.real)\nprint("Parte imaginaria:", multiplicacion.imag)',
      pruebas: [
        ['resta == z1 - z2', '`resta` tiene que ser `z1 - z2`.'],
        ['multiplicacion == z1 * z2', '`multiplicacion` tiene que ser `z1 * z2`.'],
        ["'.real' in _codigo and '.imag' in _codigo", 'Saca las dos partes de la multiplicación con `.real` y `.imag`, en lugar de escribir los números a mano.'],
      ],
      pistas: [
        'Con los complejos se resta y se multiplica igual que con los demás números: `-` y `*`.',
        'Las partes se sacan con un punto detrás de la variable, sin paréntesis: `multiplicacion.real` y `multiplicacion.imag`.',
      ],
      explicacion: [
        ['z1 = 3 + 2j', 'Un número complejo: 3 de parte real y 2 de parte imaginaria (la `j`).'],
        ['resta = z1 - z2', 'Se restan las partes reales (3 − 1) y las imaginarias (2 − (−4), que es 2 + 4): `(2+6j)`.'],
        ['multiplicacion = z1 * z2', 'Python hace la multiplicación de complejos por ti: `(11-10j)`.'],
        ['print("Resta:", resta)', 'Python enseña los complejos entre paréntesis.'],
        ['print("Parte real:", multiplicacion.real)', '`.real` da la parte real, como decimal: 11.0.'],
        ['print("Parte imaginaria:", multiplicacion.imag)', '`.imag` da la parte imaginaria: -10.0.'],
      ],
      errores: [
        'Escribir la parte imaginaria con `i` (`2i`): en Python es con `j`, y con `i` da error de sintaxis.',
        'Poner paréntesis: `multiplicacion.real()` da error, porque `.real` es un dato del número, no un método.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'En Colab, `input()` siempre devuelve un **texto**, aunque el usuario escriba un número. Aquí la recepción de un camping ya ha escrito cuántos adultos (`texto1`) y cuántos niños (`texto2`) llegan hoy, guardados como textos.',
      enunciado: 'Convierte los dos textos en números enteros con `int()` y guárdalos en `num1` y `num2`. Después, muestra el **total** de personas y el **tipo** de `num1`.',
      codigoInicial: '# En Colab: texto1 = input() y texto2 = input()\ntexto1 = "14"\ntexto2 = "5"\n',
      salida: "Total: 19\n<class 'int'>",
      solucion: '# En Colab: texto1 = input() y texto2 = input()\ntexto1 = "14"\ntexto2 = "5"\n\n# int() convierte cada texto en un número entero\nnum1 = int(texto1)\nnum2 = int(texto2)\n\nprint("Total:", num1 + num2)\nprint(type(num1))',
      pruebas: [
        ['num1 == 14 and num2 == 5', '`num1` y `num2` tienen que ser los **números** 14 y 5: conviértelos con `int(texto1)` e `int(texto2)`.'],
        ["_codigo.count('int(') >= 2", 'Convierte los dos textos con `int()`, en lugar de escribir los números a mano.'],
      ],
      pistas: [
        'Mira qué pasa si sumas los textos tal cual: `print(texto1 + texto2)`. Por eso hay que convertirlos antes.',
        '`num1 = int(texto1)` hace la conversión. La suma va dentro del `print`: `print("Total:", num1 + num2)`.',
      ],
      explicacion: [
        ['texto1 = "14"', 'Lo que daría `input()`: un texto, aunque dentro haya un número.'],
        ['num1 = int(texto1)', '`int()` convierte el texto "14" en el número 14.'],
        ['num2 = int(texto2)', 'Lo mismo con el segundo.'],
        ['print("Total:", num1 + num2)', 'Ahora sí se suman como números: 19.'],
        ['print(type(num1))', 'Confirma que `num1` es un `int`.'],
      ],
      errores: [
        'Sumar sin convertir (`texto1 + texto2`): no da error, pero sale `145`, porque `+` **junta** los dos textos.',
        'Escribir `int texto1` sin paréntesis: `int` es una función y el dato va dentro, `int(texto1)`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'La frase de antes, pero ahora **sin contar posiciones**: córtala en palabras con `split()` y guarda el resultado en `palabras`. De ahí, saca el nombre (`nombre`), el apellido (`apellido`) y el año de alta como **número entero** (`anio`). Muestra los tres, uno por línea.',
      codigoInicial: 'frase = "Antonia Mora fue alta en 2019"\n',
      salida: 'Antonia\nMora\n2019',
      solucion: 'frase = "Antonia Mora fue alta en 2019"\n\n# split() sin nada corta por los espacios\npalabras = frase.split()\n\n# Cada palabra, por su posición (desde 0)\nnombre = palabras[0]\napellido = palabras[1]\nanio = int(palabras[5])\n\nprint(nombre)\nprint(apellido)\nprint(anio)',
      pruebas: [
        ['palabras == frase.split()', '`palabras` tiene que ser el resultado de `frase.split()`.'],
        ['nombre == "Antonia" and apellido == "Mora"', '`nombre` y `apellido` son las palabras de las posiciones 0 y 1 de `palabras`.'],
        ['type(anio) == int and anio == 2019', '`anio` tiene que ser el **número** 2019: la palabra de la posición 5, convertida con `int()`.'],
        ["_codigo.count('Antonia') == 1 and _codigo.count('2019') == 1", 'Saca los datos de `palabras` (por ejemplo, `palabras[0]`) en lugar de volver a escribirlos.'],
      ],
      pistas: [
        'Empieza con `palabras = frase.split()` y añade `print(palabras)` para ver qué hay dentro y en qué orden.',
        'Hay 6 palabras, de la 0 a la 5. El año es la última: `int(palabras[5])`.',
      ],
      explicacion: [
        ['palabras = frase.split()', 'Corta la frase por los espacios. Da una lista con 6 palabras: `[\'Antonia\', \'Mora\', \'fue\', \'alta\', \'en\', \'2019\']`.'],
        ['nombre = palabras[0]', 'La primera palabra (posición 0).'],
        ['apellido = palabras[1]', 'La segunda (posición 1).'],
        ['anio = int(palabras[5])', 'La sexta es el texto "2019": `int()` lo convierte en número, para poder hacer cálculos con él (por ejemplo, los años que lleva).'],
        ['print(nombre)', 'Un `print` por dato.'],
      ],
      errores: [
        'Usar `palabras[6]` para el año: con 6 palabras, la última está en la posición 5. La 6 no existe y da `IndexError`.',
        'Escribir `split` sin paréntesis (`frase.split`): no corta nada, solo nombra el método.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Un amigo quiere separar el origen y el destino de `"Lisboa/Madrid"`, pero su código no funciona. Tiene **tres** errores: ejecútalo, lee el mensaje, corrige ese error y vuelve a ejecutar para ver el siguiente.',
      codigoConError: 'a = "Lisboa/Madrid"\n\norigen = split(a,$)\n\nprint(origen)\n\nprint(destino)',
      solucion: 'a = "Lisboa/Madrid"\n\norigen, destino = a.split("/")\n\nprint(origen)\n\nprint(destino)',
      salida: 'Lisboa\nMadrid',
      pruebas: [
        ['origen == "Lisboa" and destino == "Madrid"', '`origen` tiene que ser "Lisboa" y `destino`, "Madrid".'],
      ],
      pistas: [
        'Uno de los errores es el separador: ¿qué símbolo separa el origen del destino en el texto? ¿Cómo se escribe un texto?',
        'Los métodos van detrás del texto con un punto (`a.split("/")`). Y para guardar los dos trozos hacen falta dos variables a la izquierda del `=`.',
      ],
      explicacion: [
        ['a = "Lisboa/Madrid"', 'Esta línea estaba bien.'],
        ['origen, destino = a.split("/")', 'Tres arreglos: `split` es un método y va **detrás** del texto (`a.split`); el separador es la barra, `/`, y va **entre comillas**; y como salen dos trozos, se guardan en **dos** variables (`destino` no existía).'],
        ['print(origen)', 'Muestra `Lisboa`.'],
        ['print(destino)', 'Muestra `Madrid`. Antes daba `NameError` porque `destino` no se creaba en ninguna línea.'],
      ],
      errores: [
        'Corregir solo el `split` y dejar `origen = a.split("/")`: `origen` guarda los dos trozos juntos (`[\'Lisboa\', \'Madrid\']`) y `destino` sigue sin existir.',
        'Usar un separador que no está en el texto (`a.split("$")`): sale un solo trozo y no llega para dos variables.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Este código calcula lo que cuestan las entradas de cine, pero da error: el número de entradas llega como **texto**, igual que con `input()`. Tiene **dos** errores de tipos. Corrígelos para que muestre el total.',
      codigoConError: '# En Colab: entradas = input()\nentradas = "4"\nprecio = 8.5\n\ntotal = entradas * precio\nprint("Total: " + total)',
      solucion: '# En Colab: entradas = input()\nentradas = "4"\nprecio = 8.5\n\ntotal = int(entradas) * precio\nprint("Total: " + str(total))',
      tambienValen: [
        '# En Colab: entradas = input()\nentradas = "4"\nprecio = 8.5\n\ntotal = int(entradas) * precio\nprint("Total:", total)',
        'entradas = int("4")\nprecio = 8.5\ntotal = entradas * precio\nprint("Total: " + str(total))',
      ],
      salida: 'Total: 34.0',
      pruebas: [
        ['total == 34.0', 'El total tiene que ser 4 × 8.5 = 34.0: convierte `entradas` en número con `int()` antes de multiplicar.'],
      ],
      pistas: [
        'El primer error: `entradas` es un texto ("4") y se multiplica por un decimal. ¿Cómo lo conviertes en número?',
        'El segundo: `+` intenta juntar un texto con un número decimal. Convierte el número en texto con `str()`, o sepáralos con una coma en el `print`.',
      ],
      explicacion: [
        ['entradas = "4"', 'El dato llega como texto, como con `input()`.'],
        ['total = int(entradas) * precio', '`int(entradas)` lo convierte en el número 4, y ya se puede multiplicar: 34.0.'],
        ['print("Total: " + str(total))', '`str(total)` convierte 34.0 en el texto "34.0" para poder juntarlo con `+`. También vale `print("Total:", total)`, con una coma.'],
      ],
      errores: [
        'Ojo con `"4" * 2`: no da error, pero sale `44`, porque `*` con un texto lo **repite**. Convierte siempre antes de calcular.',
        'Convertir con `str()` antes de multiplicar: el problema de la primera línea es justo el contrario (hay que pasar de texto a número).',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un departamento de filología quiere comprobar automáticamente si una palabra es un **palíndromo**, es decir, si se lee igual del derecho y del revés (como *sobreverbos* o *reconocer*). Las palabras les llegan escritas de cualquier manera, a veces con la primera letra en mayúscula.',
      enunciado: 'Con la palabra del editor, guarda en `es_palindromo` si es un palíndromo (`True` o `False`) y muéstralo. Para que la mayúscula no estropee la comparación, pasa antes la palabra a minúsculas. Dos textos se comparan con `==`, que da `True` si son iguales.',
      codigoInicial: '# En Colab: palabra = input()\npalabra = "Reconocer"\n',
      salida: '¿Es Reconocer un palíndromo? True',
      solucion: '# En Colab: palabra = input()\npalabra = "Reconocer"\n\n# Minúsculas, para que "R" y "r" cuenten igual\nminusculas = palabra.lower()\n\n# La palabra al revés\nal_reves = minusculas[::-1]\n\n# True si las dos son iguales\nes_palindromo = minusculas == al_reves\n\nprint("¿Es", palabra, "un palíndromo?", es_palindromo)',
      tambienValen: [
        '# En Colab: palabra = input()\npalabra = "Reconocer"\nes_palindromo = palabra.lower() == palabra.lower()[::-1]\nprint("¿Es", palabra, "un palíndromo?", es_palindromo)',
      ],
      pruebas: [
        ['es_palindromo is True', 'Con "Reconocer" tiene que salir `True`. ¿Has pasado la palabra a minúsculas con `.lower()` antes de darle la vuelta? Para Python, "R" y "r" son letras distintas.'],
        ["'[::-1]' in _codigo", 'Dale la vuelta a la palabra con `[::-1]`.'],
        ["'True' not in ''.join(l.split('#')[0] for l in _codigo.splitlines())", 'No escribas `True` a mano: guarda en `es_palindromo` el resultado de comparar con `==`.'],
      ],
      pistas: [
        'Tres pasos: pasar a minúsculas, darle la vuelta y comparar las dos versiones.',
        '`minusculas = palabra.lower()`, después `minusculas[::-1]`, y la comparación `minusculas == al_reves` se guarda tal cual en `es_palindromo`.',
      ],
      explicacion: [
        ['minusculas = palabra.lower()', '"Reconocer" pasa a "reconocer". Sin esto, la "R" del principio no coincidiría con la "r" del final.'],
        ['al_reves = minusculas[::-1]', 'La palabra al revés. En un palíndromo, sale lo mismo.'],
        ['es_palindromo = minusculas == al_reves', '`==` compara los dos textos y da un booleano: `True`. Se guarda en la variable sin escribir `True` a mano: si cambias la palabra, la respuesta cambia sola.'],
        ['print("¿Es", palabra, "un palíndromo?", es_palindromo)', 'Muestra la palabra original (con su mayúscula) y el resultado.'],
      ],
      errores: [
        'Comparar sin `lower()`: "Reconocer" al revés es "reconoceR", y como "R" ≠ "r", da `False`.',
        'Usar un solo `=` para comparar (`minusculas = al_reves`): eso **guarda**, no compara.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El sistema de un supermercado exporta cada proveedor en **una sola línea de texto**, con los datos separados por `;`: nombre, año del primer pedido y email. Los datos llegan sucios: el nombre en minúsculas y el email con mayúsculas. Compras quiere una ficha limpia con los **años que lleva** con ellos y saber si escribe desde el **correo de su empresa**.',
      enunciado: 'Separa el registro del editor con `split(";")` y muestra la ficha: el nombre con la primera letra en mayúscula, los **años con nosotros en 2026** (en `anios`; convierte el año con `int()`), el email en minúsculas y si el dominio es `tostado.com` (guárdalo en `es_empresa`). El dominio es lo que va detrás de la `@`.',
      codigoInicial: '# Un proveedor exportado del sistema: nombre;año del primer pedido;email\nregistro = "tostado;2014;Pedidos.Cafe@TOSTADO.com"\n',
      salida: 'Nombre: Tostado\nAños con nosotros: 12\nEmail: pedidos.cafe@tostado.com\n¿Correo de empresa? True',
      solucion: '# Un proveedor exportado del sistema: nombre;año del primer pedido;email\nregistro = "tostado;2014;Pedidos.Cafe@TOSTADO.com"\n\n# Cortamos el registro por los ;\nnombre, anio, email = registro.split(";")\n\n# Limpiamos cada dato\nnombre = nombre.capitalize()\nanios = 2026 - int(anio)\nemail = email.lower()\n\n# El dominio es el trozo de detrás de la @\nusuario, dominio = email.split("@")\nes_empresa = dominio == "tostado.com"\n\nprint("Nombre:", nombre)\nprint("Años con nosotros:", anios)\nprint("Email:", email)\nprint("¿Correo de empresa?", es_empresa)',
      tambienValen: [
        '# Un proveedor exportado del sistema: nombre;año del primer pedido;email\nregistro = "tostado;2014;Pedidos.Cafe@TOSTADO.com"\npartes = registro.split(";")\nnombre = partes[0].capitalize()\nanios = 2026 - int(partes[1])\nemail = partes[2].lower()\nes_empresa = email.split("@")[1] == "tostado.com"\nprint("Nombre: ", nombre)\nprint("Años con nosotros: ", anios)\nprint("Email: ", email)\nprint("¿Correo de empresa? ", es_empresa)',
      ],
      pruebas: [
        ['es_empresa is True', '`es_empresa` tiene que dar `True`. ¿Has pasado el email a minúsculas antes de mirar el dominio? Para Python, "TOSTADO.com" y "tostado.com" no son iguales.'],
        ["'True' not in ''.join(l.split('#')[0] for l in _codigo.splitlines())", 'No escribas `True` a mano: guarda en `es_empresa` el resultado de comparar el dominio con `==`.'],
        ["'12' not in _codigo", 'Calcula los años con el año del registro (`2026 - int(…)`), en lugar de escribirlos a mano.'],
        ["_codigo.count('Pedidos') == 1 and 'pedidos.cafe' not in _codigo", 'Saca el nombre y el email del registro (con `split`, `capitalize()` y `lower()`) en lugar de volver a escribirlos.'],
      ],
      pistas: [
        'Primero corta: `registro.split(";")` da tres trozos. Después limpia cada uno y, al final, vuelve a cortar el email por la `@`.',
        'Tres variables a la izquierda recogen los tres trozos: `nombre, anio, email = registro.split(";")`. El año es un texto: `2026 - int(anio)`.',
      ],
      explicacion: [
        ['nombre, anio, email = registro.split(";")', 'Corta por los `;` y guarda cada trozo en su variable: "tostado", "2014" y "Pedidos.Cafe@TOSTADO.com". Los tres son textos.'],
        ['nombre = nombre.capitalize()', '"tostado" pasa a "Tostado". Se guarda en la misma variable: ahora vale lo último.'],
        ['anios = 2026 - int(anio)', '`int()` convierte el texto "2014" en número para poder restar: 12.'],
        ['email = email.lower()', 'Todo en minúsculas: "pedidos.cafe@tostado.com".'],
        ['usuario, dominio = email.split("@")', 'Corta el email por la `@`: el primer trozo es el usuario y el segundo, el dominio.'],
        ['es_empresa = dominio == "tostado.com"', '`==` compara y da `True`. Como el email ya está en minúsculas, la comparación funciona.'],
        ['print("Nombre:", nombre)', 'La ficha: un `print` por dato.'],
      ],
      errores: [
        'Restar sin convertir (`2026 - anio`): da `TypeError`, porque `anio` es un texto.',
        'Comprobar el dominio antes de `lower()`: "TOSTADO.com" no es igual a "tostado.com" y saldría `False`.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Tipos: `int` (`3`), `float` (`1.5`, con punto), `complex` (`3+5j`), `bool` (`True`/`False`) y `str` (`"Hola"`).',
      '`type(x)` dice el tipo; `isinstance(x, int)` responde `True` o `False`.',
      'Convertir: `int("23")` → 23 · `float(7)` → 7.0 · `str(9)` → "9". Lo que da `input()` siempre es texto.',
      'Nombres: letras, números y `_`; sin espacios, sin empezar por número y sin palabras reservadas. PEP8: `numero_total`.',
      '`"Hola, " + "Maria"` junta textos. Texto + número da `TypeError`: convierte antes.',
      'Posiciones desde **0**: `t[0]` primera letra · `t[0:4]` de la 0 a la 3 (el final no entra) · `t[::-1]` al revés.',
      '`t.split("@")` corta por el separador (sin nada, por los espacios) · `t.lower()` minúsculas · `t.capitalize()` primera en mayúscula.',
      '`c = b`: dos nombres para el mismo dato, no una copia.',
    ],
    codigo: '# Un dato que llega como texto\nregistro = "laura;1994"\nnombre, anio = registro.split(";")\n\nprint(nombre.capitalize())   # Laura\nprint(2026 - int(anio))      # 32\nprint(type(anio))            # <class \'str\'>',
  },

  test: [
    {
      pregunta: '¿De qué tipo es la variable `altura = 1.73`?',
      opciones: ['float (número decimal)', 'int (número entero)', 'str (texto)', 'complex (número complejo)'],
      correcta: 0,
      explicacion: 'Lleva decimales, escritos con punto: es un `float`. Si fuera `"1.73"`, con comillas, sería un texto (`str`).',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'frase = "Hola, buenos días"\nprint(frase[0:4])',
      opciones: ['Hola', 'Hola,', 'ola,', 'H'],
      codigo: true,
      correcta: 0,
      explicacion: 'Las posiciones empiezan en 0: `[0:4]` saca las posiciones 0, 1, 2 y 3, es decir, `Hola`. La 4 (la coma) no entra.',
    },
    {
      pregunta: '¿Qué pasa al ejecutar `print("Edad: " + 23)`?',
      opciones: [
        'Da TypeError: no se puede juntar un texto con un número',
        'Muestra Edad: 23',
        'Muestra Edad: + 23',
        'Muestra Edad: 0',
      ],
      correcta: 0,
      explicacion: '`+` entre textos los junta, pero no sabe juntar un texto con un número. Se arregla con `"Edad: " + str(23)` o separando con una coma: `print("Edad:", 23)`.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'email = "ana@gmail.com"\nusuario, dominio = email.split("@")\nprint(dominio)',
      opciones: ['gmail.com', 'ana', '@gmail.com', "['ana', 'gmail.com']"],
      codigo: true,
      correcta: 0,
      explicacion: '`split("@")` corta por la `@` (que no aparece en ningún trozo) y da dos: "ana" y "gmail.com". El segundo se guarda en `dominio`.',
    },
    {
      pregunta: '¿Qué da `int("8.5")`?',
      opciones: [
        'Un ValueError: int() solo convierte textos que son un número entero',
        'El número 8',
        'El número 9',
        'El número 8.5',
      ],
      correcta: 0,
      explicacion: 'El texto "8.5" no es un entero, así que `int()` no puede convertirlo y da `ValueError`. Para decimales se usa `float("8.5")`. (Ojo: `int(8.5)`, con un **número**, sí funciona y da 8, porque corta los decimales.)',
    },
  ],
};
