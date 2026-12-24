// Tema PY-1 · Primeros pasos: código, comentarios, variables, print e input
// input() no puede pedir datos dentro de la app: los ejercicios de input() dan el dato en una variable.
// Comprobaciones de Python: `pruebas` son [expresión, mensaje si falla]; `_codigo` es el código escrito,
// como texto (sirve para comprobar los comentarios o que se usan las variables). `salida` se enseña en el enunciado.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Antes de analizar datos con Python hay que saber darle órdenes: **guardar un dato** (el precio de un producto, el nombre de un cliente), hacer un cálculo y **enseñar el resultado**. Con unas variables y `print()` ya puedes montar un pequeño informe.',

  explicacion: {
    bullets: [
      'El **código** es una lista de instrucciones para el ordenador. Python las ejecuta **en orden, de arriba abajo**: una por línea.',
      'Un **comentario** es una nota para las personas: Python **no lo ejecuta**. De una línea: empieza con `#`. De varias líneas: entre `"""` y `"""` (se usa para documentar).',
      'Una **variable** es como una **caja con nombre**: metes un dato dentro y lo usas más adelante. Se crea con `=`: **a la izquierda el nombre**, a la derecha el valor: `edad = 20`.',
      'Los **textos** van **entre comillas** (`"Marta"`). Los **números** y los **nombres de variables**, sin comillas (`20`, `edad`).',
      'Si guardas otro valor en la misma variable, la caja **cambia** de contenido: vale lo **último** que le guardaste. Las mayúsculas cuentan: `Edad` y `edad` son dos variables distintas.',
      'Python también calcula: `a + b` suma y `precio * unidades` multiplica. El resultado se puede guardar en otra variable (`suma = a + b`). Los operadores, a fondo en el tema 4.',
      '`print()` es la función de **salida**: **muestra** en pantalla. Con varias cosas separadas por **comas**, las enseña en una línea con un espacio entre ellas: `print("El valor de a es:", a)`.',
      '`input()` es la función de **entrada**: **pide** un dato al usuario (en Colab sale una caja para escribir) y lo da como texto. **En la app no se puede escribir por teclado**: pon el dato directamente en una variable, por ejemplo `edad = "23"`.',
      '`print`, `input` y `help` son **funciones**: bloques de código ya hechos que se usan escribiendo su nombre y **paréntesis**. `help(print)` enseña la documentación de `print`. Crear tus propias funciones (`def`), en el tema 8.',
    ],
    sintaxis: [
      { codigo: '# Datos del ticket', nota: 'Comentario: una nota para personas. Python no lo ejecuta.' },
      { codigo: 'producto = "Yogur"', nota: 'Variable con un texto: el nombre a la izquierda del =, el texto entre comillas.' },
      { codigo: 'precio = 2', nota: 'Variable con un número: sin comillas.' },
      { codigo: 'total = precio * 7', nota: 'Se puede guardar el resultado de un cálculo hecho con otras variables.' },
      { codigo: 'print("Total compra:", total)', nota: 'Muestra un texto y el valor de una variable, separados por una coma.' },
    ],
    operadoresTitulo: 'Las funciones de este tema',
    operadoresColumnas: ['Función', 'Qué hace'],
    operadores: [
      { op: 'print()', significa: 'muestra en pantalla textos, números o variables (salida)', ejemplo: 'print("Hola Mundo")' },
      { op: 'input()', significa: 'pide un dato al usuario y lo da como texto (entrada; en la app, solo avisa)', ejemplo: 'nombre = input()' },
      { op: 'help()', significa: 'muestra la documentación de una función (en inglés)', ejemplo: 'help(print)' },
    ],
    ejemplos: [
      {
        titulo: 'Sumar dos números, con comentarios',
        codigo: '# Guardamos el primer número en a\na = 1\n# Guardamos el segundo número en b\nb = 2\n# Sumamos a y b, y guardamos el resultado en suma\nsuma = a + b\n# Enseñamos el resultado\nprint(suma)',
        comentarios: [
          'Las líneas que empiezan con `#` son comentarios: explican cada paso y Python se las salta.',
          '`a = 1` y `b = 2`: guardan el 1 en la caja `a` y el 2 en la caja `b`.',
          '`suma = a + b`: Python suma el contenido de `a` y de `b`, y mete el resultado en otra caja, `suma`.',
          '`print(suma)`: muestra el valor de `suma`, que es **3**. Sin el `print`, el cálculo se hace igual, pero no se ve.',
        ],
        minireto: {
          pregunta: 'Cambia `b = 2` por `b = 10`. Antes de ejecutar: ¿qué mostrará ahora?',
          respuesta: '**11**. `suma` se calcula con lo que hay en las cajas en ese momento: 1 + 10.',
        },
      },
      {
        titulo: 'Mostrar mensajes y variables con print()',
        codigo: '# Un texto y un número\nprint("Hola Mundo")\nprint(3)\n\n# Una variable y su valor\na = 10\nprint("El valor de a es: ", a)',
        comentarios: [
          '`print("Hola Mundo")`: el texto va entre comillas y sale tal cual (sin las comillas).',
          '`print(3)`: un número va sin comillas.',
          '`a = 10`: guarda el 10 en la variable `a`.',
          '`print("El valor de a es: ", a)`: muestra el texto y, después, lo que guarda `a`. La coma separa las dos cosas y `print` pone un espacio entre ellas (por eso aquí salen dos: el del texto y el de la coma).',
        ],
        minireto: {
          pregunta: 'Pon comillas a la `a` del último `print`: `print("El valor de a es: ", "a")`. ¿Qué sale? Después añade al final `help(print)`: ¿qué dice de `sep`?',
          respuesta: 'Sale `El valor de a es:  a`: con comillas, `"a"` es la letra a, no la variable. Y `help(print)` explica que `sep` es lo que `print` pone entre los valores: por defecto, un espacio.',
        },
      },
      {
        titulo: 'Pedir el nombre al usuario (adaptado a la app)',
        codigo: '# Le decimos al usuario qué tiene que escribir\nprint("Escribe tu nombre:")\n# En Colab: nombre = input()\n# En la app no se puede escribir por teclado: ponemos el dato directamente\nnombre = "Marta"\n\n# Enseñamos el nombre que ha escrito\nprint("El nombre introducido es: ", nombre)',
        comentarios: [
          '`print("Escribe tu nombre:")`: primero se le dice al usuario qué tiene que escribir.',
          'En Colab, `nombre = input()` esperaría a que el usuario escribiera su nombre y lo guardaría en `nombre`.',
          'Aquí lo hacemos como si el usuario ya hubiera escrito **Marta**: `nombre = "Marta"`.',
          'El último `print` muestra el nombre guardado.',
        ],
        minireto: {
          pregunta: 'Cambia la línea `nombre = "Marta"` por `nombre = input()` y ejecuta. ¿Qué pasa?',
          respuesta: 'La app avisa de que `input()` no funciona aquí. En Colab aparecería una caja para escribir. En los ejercicios, el dato que "escribe" el usuario ya te lo da el enunciado.',
        },
      },
    ],
    erroresTipicos: [
      'Olvidar las comillas de un texto: `nombre = Marta` da `NameError`, porque Python busca una **variable** llamada `Marta`.',
      'Poner comillas a una variable: `print("nombre")` muestra la palabra *nombre*, no lo que guarda la variable.',
      'Escribir `print = edad` en vez de `print(edad)`: no muestra nada y además "estropea" `print`, que deja de ser la función. Para mostrar algo, siempre con paréntesis.',
      'Usar una variable antes de crearla, o escribirla distinto (`Edad` en vez de `edad`): `NameError`. Python lee de arriba abajo y distingue mayúsculas.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulos "Tu Primer Programa" y "Variables")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=1035s',
      duracion: '14 min (de 17:15 a 31:22) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Empieza en "Tu Primer Programa" (17:15): `print()` y el primer programa. Sigue con "Variables" (19:34) y "Reglas Para Nombrar Variables" (25:50). Usa IDLE en lugar de Colab, pero el código es el mismo.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Comentarios")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=6594s',
      duracion: '6 min (de 1:49:54 a 1:55:33)',
      idioma: 'Español',
      nota: 'Comentarios de una línea con `#`, para qué sirven y cuándo usarlos.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: '¿Qué muestra este código?',
      codigo: '# print("Hola")\nnombre = "Ana"\nprint("Me llamo", nombre)',
      opciones: [
        { texto: '`Me llamo Ana`', porque: 'La primera línea empieza con `#`: es un comentario y no se ejecuta. La coma del `print` pone un espacio entre "Me llamo" y lo que guarda `nombre`.' },
        { texto: '`Hola` y, en la línea siguiente, `Me llamo Ana`', porque: 'El primer `print` está detrás de un `#`: es un comentario, así que Python no lo ejecuta.' },
        { texto: '`Me llamo nombre`', porque: '`nombre` va **sin comillas**, así que es la variable: se muestra lo que guarda, "Ana".' },
        { texto: '`Me llamoAna`', porque: 'Cuando le pasas varias cosas separadas por comas, `print` pone un espacio entre ellas.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: '¿Cuál de estas líneas guarda el texto **Barcelona** en una variable llamada `ciudad`?',
      opciones: [
        { texto: '`ciudad = "Barcelona"`', porque: 'El nombre de la variable a la izquierda del `=`, el valor a la derecha, y el texto entre comillas.' },
        { texto: '`"Barcelona" = ciudad`', porque: 'Está al revés: a la izquierda del `=` va siempre el nombre de la variable. Da error de sintaxis.' },
        { texto: '`ciudad = Barcelona`', porque: 'Sin comillas, Python busca una variable llamada `Barcelona`. Como no existe, da `NameError`.' },
        { texto: '`ciudad("Barcelona")`', porque: 'Así se usa una función (como `print("…")`), pero `ciudad` no es una función. Para guardar se usa `=`.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Completa el código para que guarde el nombre **Marta** en la variable `nombre` y muestre `Hola, me llamo Marta`. La primera línea tiene que ser un comentario.',
      plantilla: '[[#]] Creamos una variable con el nombre\nnombre [[=]] "Marta"\n# Mostramos la frase por pantalla\n[[print]]("Hola, me llamo", [[nombre]])',
      solucion: '# Creamos una variable con el nombre\nnombre = "Marta"\n# Mostramos la frase por pantalla\nprint("Hola, me llamo", nombre)',
      pruebas: [
        ['nombre == "Marta"', 'La variable `nombre` tiene que guardar el texto "Marta".'],
      ],
      pistas: [
        'Hay un símbolo para empezar un comentario, otro para guardar un valor, la función que muestra en pantalla y la variable que quieres enseñar.',
        '`#` · `=` · `print` · `nombre` (sin comillas, porque es la variable).',
      ],
      explicacion: [
        ['# Creamos una variable con el nombre', 'Con `#` delante, la línea es un comentario: Python se la salta.'],
        ['nombre = "Marta"', 'Guarda el texto "Marta" en la caja `nombre`.'],
        ['# Mostramos la frase por pantalla', 'Otro comentario que explica el paso siguiente.'],
        ['print("Hola, me llamo", nombre)', 'Muestra el texto y lo que guarda `nombre`, con un espacio en medio: `Hola, me llamo Marta`.'],
      ],
      errores: [
        'Poner `"nombre"` entre comillas en el `print`: saldría `Hola, me llamo nombre`.',
        'Sin el `#`, Python intenta ejecutar la frase del comentario y da error de sintaxis.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Tu primer programa: haz que en pantalla salga **Hola Mundo** y, debajo, el número **2026**.',
      salida: 'Hola Mundo\n2026',
      solucion: 'print("Hola Mundo")\nprint(2026)',
      pistas: [
        'Cada línea que se ve en pantalla es un `print()` distinto.',
        'El texto va entre comillas dentro de los paréntesis: `print("Hola Mundo")`. El número, sin comillas.',
      ],
      explicacion: [
        ['print("Hola Mundo")', 'Muestra el texto. Las comillas indican dónde empieza y acaba, pero no salen en pantalla.'],
        ['print(2026)', 'Un segundo `print` escribe en la línea siguiente. Los números van sin comillas.'],
      ],
      errores: [
        '`print "Hola Mundo"` sin paréntesis: era así en Python 2, pero en Python 3 da error.',
        'Olvidar una de las comillas (`print("Hola Mundo)`): Python dice que el texto no está cerrado.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Crea una variable `ciudad` con el texto **Girona** y otra `grados` con el número **31**. Después, muestra la frase `En Girona estamos a 31 grados` usando las dos variables en el `print`.',
      salida: 'En Girona estamos a 31 grados',
      solucion: 'ciudad = "Girona"\ngrados = 31\nprint("En", ciudad, "estamos a", grados, "grados")',
      tambienValen: [
        "ciudad = 'Girona'\ngrados = 31\nprint('En', ciudad, 'estamos a', grados, 'grados')",
      ],
      pruebas: [
        ['ciudad == "Girona"', 'La variable `ciudad` tiene que guardar el texto "Girona" (entre comillas).'],
        ['grados == 31', 'La variable `grados` tiene que guardar el **número** 31, sin comillas (con comillas, "31" es un texto).'],
        ["_codigo.count('Girona') == 1 and _codigo.count('31') == 1", 'Usa las variables en el `print`: escribe `ciudad` y `grados` (sin comillas) en lugar de repetir "Girona" y 31.'],
      ],
      pistas: [
        'Primero las dos variables, una por línea, con `=`. Después un `print` con cinco cosas separadas por comas.',
        '`print("En", ciudad, "estamos a", grados, "grados")`: las variables sin comillas y los textos con comillas.',
      ],
      explicacion: [
        ['ciudad = "Girona"', 'Un texto: entre comillas.'],
        ['grados = 31', 'Un número: sin comillas.'],
        ['print("En", ciudad, "estamos a", grados, "grados")', 'Cinco cosas separadas por comas: `print` las junta con un espacio entre cada una.'],
      ],
      errores: [
        'Escribir `print("En ciudad estamos a grados grados")`: todo entre comillas es un solo texto, y saldrían las palabras, no los valores.',
        'Escribir la frase entera a mano (`print("En Girona estamos a 31 grados")`): sale lo mismo, pero si mañana cambia la temperatura, el programa ya no sirve.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      enunciado: 'Llevas la cuenta de lo que gastas en la cafetería de la universidad. El lunes gastaste **3** euros y el martes **5**. Guarda cada gasto en una variable (`lunes` y `martes`), guarda la suma en `total` y muéstrala con `print(total)`. Escribe un **comentario** con `#` encima de cada paso (al menos 3).',
      salida: '8',
      solucion: '# Guardamos lo que gasté el lunes\nlunes = 3\n# Guardamos lo que gasté el martes\nmartes = 5\n# Sumamos los gastos de los dos días\ntotal = lunes + martes\n# Mostramos el total\nprint(total)',
      pruebas: [
        ['lunes == 3 and martes == 5', 'Guarda el gasto del lunes (3) en `lunes` y el del martes (5) en `martes`.'],
        ['total == lunes + martes', '`total` tiene que ser la suma de los dos días: `total = lunes + martes`.'],
        ["_codigo.count('#') >= 3", 'Faltan comentarios: escribe al menos 3, cada uno en una línea que empiece con `#`.'],
      ],
      pistas: [
        'Sigue el ejemplo de la suma: comentario, variable; comentario, variable; comentario, suma; comentario, `print`.',
        'La suma se guarda así: `total = lunes + martes`. Encima de cada línea, algo como `# Sumamos los dos días`.',
      ],
      explicacion: [
        ['# Guardamos lo que gasté el lunes', 'Comentario: explica el paso siguiente.'],
        ['lunes = 3', 'El gasto del lunes.'],
        ['# Guardamos lo que gasté el martes', 'Otro comentario.'],
        ['martes = 5', 'El gasto del martes.'],
        ['# Sumamos los gastos de los dos días', 'Comentario del cálculo.'],
        ['total = lunes + martes', 'Suma lo que hay en las dos cajas y guarda el resultado (8) en `total`.'],
        ['# Mostramos el total', 'Comentario del último paso.'],
        ['print(total)', 'Muestra 8.'],
      ],
      errores: [
        'Escribir el comentario sin `#`: Python intenta ejecutar la frase y da error de sintaxis.',
        'Poner `total = 8` a mano: funciona hoy, pero si cambias el gasto del lunes, el total ya no cuadra.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'El marcador de un partido. Crea la variable `goles` con el valor **0** y muestra `Goles: 0`. Después tu equipo marca: guarda **1** en la **misma** variable `goles` y vuelve a mostrar el marcador. Usa la variable en los dos `print`.',
      salida: 'Goles: 0\nGoles: 1',
      solucion: 'goles = 0\nprint("Goles:", goles)\ngoles = 1\nprint("Goles:", goles)',
      pruebas: [
        ['goles == 1', 'Al final, `goles` tiene que valer 1: vuelve a guardar un valor en la misma variable con `goles = 1`.'],
        ["_codigo.count('goles') >= 4", 'Usa la variable en los dos `print`: `print("Goles:", goles)`, en lugar de escribir el número dentro del texto.'],
      ],
      pistas: [
        'Son cuatro líneas: guardar, mostrar, guardar otra vez, mostrar otra vez.',
        'Los dos `print` son iguales: `print("Goles:", goles)`. Lo que cambia es lo que hay en la caja cuando se ejecuta cada uno.',
      ],
      explicacion: [
        ['goles = 0', 'La caja `goles` empieza con un 0.'],
        ['print("Goles:", goles)', 'Muestra `Goles: 0`.'],
        ['goles = 1', 'Guardas un 1 en la misma caja: el 0 desaparece.'],
        ['print("Goles:", goles)', 'La misma línea de antes, pero ahora `goles` vale 1: muestra `Goles: 1`.'],
      ],
      errores: [
        'Crear otra variable (`goles2 = 1`): funciona, pero la idea es que una variable puede cambiar de valor.',
        'Escribir `Goles` con mayúscula al guardar (`Goles = 1`): es otra variable distinta, y `goles` sigue valiendo 0.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      enunciado: 'Un programa que pregunta al usuario cuántos libros ha leído este año y lo muestra. En Colab sería `libros = input()`; aquí, imagina que el usuario ha escrito **14**. Muestra la pregunta `¿Cuántos libros has leído?`, guarda la respuesta en la variable `libros` y muestra `Libros leídos: 14` usando la variable.',
      salida: '¿Cuántos libros has leído?\nLibros leídos: 14',
      solucion: 'print("¿Cuántos libros has leído?")\n# En Colab: libros = input()\nlibros = "14"\nprint("Libros leídos:", libros)',
      tambienValen: [
        'print("¿Cuántos libros has leído?")\nlibros = 14\nprint("Libros leídos: ", libros)',
      ],
      pruebas: [
        ['str(libros) == "14"', 'La variable `libros` tiene que guardar la respuesta del usuario: 14.'],
        ["_codigo.count('14') == 1", 'Usa la variable `libros` en el último `print`, en lugar de volver a escribir 14.'],
      ],
      pistas: [
        'Tres pasos: un `print` con la pregunta, una variable con la respuesta y otro `print` con el resultado.',
        'En lugar de `libros = input()`, escribe `libros = "14"`. Después, `print("Libros leídos:", libros)`.',
      ],
      explicacion: [
        ['print("¿Cuántos libros has leído?")', 'Primero se le dice al usuario qué tiene que escribir.'],
        ['# En Colab: libros = input()', 'Un comentario para recordar cómo sería en Colab.'],
        ['libros = "14"', 'Lo que haría `input()`: guardar lo que ha escrito el usuario. `input()` siempre da un **texto**, por eso va entre comillas (sin comillas, `libros = 14`, también vale aquí).'],
        ['print("Libros leídos:", libros)', 'Muestra el texto y el número guardado.'],
      ],
      errores: [
        'Dejar `libros = input()`: en la app no se puede escribir por teclado y avisa con un error.',
        'Escribir `print = libros` (el error del ejercicio 9): no muestra nada.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Este código tendría que **mostrar los libros** leídos (`14`), pero no muestra nada. Es un error muy común al empezar: encuéntralo y corrígelo.',
      salida: '14',
      codigoConError: '# En Colab sería: libros = input()\nlibros = "14"\nprint = libros',
      solucion: '# En Colab sería: libros = input()\nlibros = "14"\nprint(libros)',
      pistas: [
        'Ejecútalo: no sale nada. Fíjate en la última línea: ¿así se usa `print`?',
        'Con `print = libros` guardas el dato en una variable que se llama `print`. Para mostrarlo, el dato va **dentro de los paréntesis**: `print(…)`.',
      ],
      explicacion: [
        ['# En Colab sería: libros = input()', 'El comentario no cambia.'],
        ['libros = "14"', 'El número que ha escrito el usuario.'],
        ['print(libros)', '`print` es una función: se usa con paréntesis y lo que quieres mostrar va dentro. `print = libros` no muestra nada: crea una variable llamada `print` y, desde ese momento, `print(…)` ya no funciona.'],
      ],
      errores: [
        'Dejar `print = libros` y añadir debajo `print(libros)`: da error, porque `print` ya no es la función sino una variable con el texto "14".',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Este código tendría que mostrar `El vuelo a Lisboa sale de la puerta B12`, pero da error. Tiene **dos** errores: ejecútalo, lee el mensaje, corrige ese error y vuelve a ejecutar para ver el siguiente.',
      salida: 'El vuelo a Lisboa sale de la puerta B12',
      codigoConError: 'destino = Lisboa\npuerta = "B12\nprint("El vuelo a", destino, "sale de la puerta", puerta)',
      solucion: 'destino = "Lisboa"\npuerta = "B12"\nprint("El vuelo a", destino, "sale de la puerta", puerta)',
      pruebas: [
        ['destino == "Lisboa"', 'La variable `destino` tiene que guardar el texto "Lisboa".'],
        ['puerta == "B12"', 'La variable `puerta` tiene que guardar el texto "B12".'],
      ],
      pistas: [
        'Python avisa primero del error de la línea 2 (un texto que no se cierra). Cuando lo arregles, avisará del de la línea 1.',
        'Los dos errores son de **comillas**: a un texto le falta la del final, y al otro le faltan las dos.',
      ],
      explicacion: [
        ['destino = "Lisboa"', 'Sin comillas, Python buscaba una variable llamada `Lisboa` (`NameError`). Es un texto: va entre comillas.'],
        ['puerta = "B12"', 'Faltaba la comilla del final: el texto no estaba cerrado.'],
        ['print("El vuelo a", destino, "sale de la puerta", puerta)', 'Esta línea ya estaba bien: textos con comillas, variables sin ellas y comas entre cada cosa.'],
      ],
      errores: [
        'Poner comillas también a las variables del `print` (`"destino"`): saldrían las palabras en lugar de los valores.',
        'Abrir con una comilla y cerrar con otra distinta (`"B12\'`): también da "texto sin cerrar".',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un camping quiere sacar la **factura de cada reserva** con un pequeño programa. En Colab, el alojamiento, las noches y el precio se pedirían con `input()`; aquí ya están en el editor, como si alguien de recepción los hubiera escrito.',
      enunciado: 'Con los datos del editor, calcula el importe en una variable `total` (las noches por el precio, **más la limpieza**: en Python, `noches * precio + limpieza`) y muestra la factura, un dato por línea, usando las variables.',
      salida: 'Alojamiento: Cabaña\nNoches: 3\nPrecio por noche: 45\nLimpieza: 20\nTotal: 155',
      codigoInicial: '# Datos de la reserva (en Colab se pedirían con input())\nalojamiento = "Cabaña"\nnoches = 3\nprecio = 45\nlimpieza = 20\n',
      solucion: '# Datos de la reserva (en Colab se pedirían con input())\nalojamiento = "Cabaña"\nnoches = 3\nprecio = 45\nlimpieza = 20\n\n# Calculamos el importe total\ntotal = noches * precio + limpieza\n\n# Mostramos la factura\nprint("Alojamiento:", alojamiento)\nprint("Noches:", noches)\nprint("Precio por noche:", precio)\nprint("Limpieza:", limpieza)\nprint("Total:", total)',
      tambienValen: [
        '# Datos de la reserva (en Colab se pedirían con input())\nalojamiento = "Cabaña"\nnoches = 3\nprecio = 45\nlimpieza = 20\ntotal = limpieza + (precio * noches)\n\nprint("Alojamiento: ", alojamiento)\nprint("Noches: ", noches)\nprint("Precio por noche: ", precio)\nprint("Limpieza: ", limpieza)\nprint("Total: ", total)',
      ],
      pruebas: [
        ['total == noches * precio + limpieza', '`total` tiene que ser las noches por el precio, más la limpieza: `total = noches * precio + limpieza`.'],
        ["'155' not in _codigo", 'Calcula el total con las variables (`noches * precio + limpieza`) y muéstralo con `total`, en lugar de escribir 155 a mano.'],
      ],
      pistas: [
        'Primero el cálculo (una línea con `total = …`) y después un `print` por cada línea de la factura.',
        'Cada `print` lleva el texto y la variable separados por una coma: `print("Alojamiento:", alojamiento)`. El último, con `total`.',
      ],
      explicacion: [
        ['# Datos de la reserva (en Colab se pedirían con input())', 'Los datos que daba el usuario, ya guardados en variables.'],
        ['total = noches * precio + limpieza', 'Python multiplica antes de sumar: 3 × 45 = 135, más 20 = 155. Se guarda en `total`.'],
        ['print("Alojamiento:", alojamiento)', 'Cada línea de la factura: el texto, una coma y la variable.'],
        ['print("Noches:", noches)', 'Cuántas noches se quedan.'],
        ['print("Precio por noche:", precio)', 'Lo que cuesta cada noche.'],
        ['print("Limpieza:", limpieza)', 'Se paga una sola vez, por eso no se multiplica.'],
        ['print("Total:", total)', 'El importe calculado. Si cambias `noches` a 10, la factura se rehace sola: 470.'],
      ],
      errores: [
        'Escribir `print("Total: 155")`: sale igual, pero la factura ya no sirve para otra reserva.',
        'Olvidar la coma entre el texto y la variable (`print("Alojamiento:" alojamiento)`): error de sintaxis.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'El responsable de una tienda online quiere cada noche un pequeño **informe de pedidos**. Lo vas a dejar preparado como un programa bien documentado, para que cualquiera del equipo entienda qué hace.',
      enunciado: 'Escribe un programa que **empiece con un comentario de varias líneas** (`"""`) que explique qué hace. Después, guarda los pedidos de la mañana (**35**) en `manana` (sin ñ) y los de la tarde (**52**) en `tarde`, calcula la suma en `total` y muestra el informe usando las variables.',
      salida: 'Informe de pedidos\nMañana: 35\nTarde: 52\nTotal del día: 87',
      solucion: '"""\nInforme de pedidos de la tienda online.\nSuma los pedidos de la mañana y de la tarde\ny muestra el total del día.\n"""\n# Pedidos de cada parte del día\nmanana = 35\ntarde = 52\n\n# Total del día\ntotal = manana + tarde\n\n# Mostramos el informe\nprint("Informe de pedidos")\nprint("Mañana:", manana)\nprint("Tarde:", tarde)\nprint("Total del día:", total)',
      pruebas: [
        ["_codigo.lstrip().startswith('\"\"\"') and _codigo.count('\"\"\"') >= 2", 'El programa tiene que **empezar** con un comentario de varias líneas: ábrelo con `"""` en la primera línea y ciérralo con otras `"""`.'],
        ['manana == 35 and tarde == 52', 'Guarda los pedidos de la mañana (35) en `manana` y los de la tarde (52) en `tarde`.'],
        ['total == manana + tarde', '`total` tiene que ser la suma: `total = manana + tarde`.'],
        ["'87' not in _codigo", 'Calcula el total con las variables y muéstralo con `total`, en lugar de escribir 87 a mano.'],
      ],
      pistas: [
        'Cuatro partes, en orden: el comentario `"""…"""`, las variables, la suma y los cuatro `print`.',
        'El comentario de varias líneas se abre con `"""` y se cierra con otras `"""`; todo lo de en medio es texto libre. El título del informe es un `print` con solo texto.',
      ],
      explicacion: [
        ['"""', 'Abre el comentario de varias líneas: sirve para documentar qué hace el programa.'],
        ['Informe de pedidos de la tienda online. …', 'Texto libre: Python no lo ejecuta.'],
        ['"""', 'Cierra el comentario.'],
        ['manana = 35', 'Pedidos de la mañana. En los nombres de variables, mejor sin ñ ni tildes.'],
        ['tarde = 52', 'Pedidos de la tarde.'],
        ['total = manana + tarde', 'La suma: 87.'],
        ['print("Informe de pedidos")', 'El título: un `print` con solo texto.'],
        ['print("Mañana:", manana)', 'En los **textos** sí se pueden usar la ñ y las tildes.'],
        ['print("Total del día:", total)', 'El total calculado.'],
      ],
      errores: [
        'Olvidar cerrar las `"""`: Python cree que todo el resto del programa es parte del comentario y avisa de que no está cerrado.',
        'Empezar el comentario con un solo `#` por línea: es un comentario válido, pero el enunciado pide el de varias líneas (`"""`).',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Python ejecuta el código **en orden**, de arriba abajo.',
      '`# comentario`: una nota que Python no ejecuta. `"""…"""`: comentario de varias líneas (para documentar).',
      '`nombre = valor`: guarda un valor en una variable (una caja). **El nombre, a la izquierda.**',
      'Textos **entre comillas** (`"Marta"`); números y variables, **sin comillas** (`20`, `edad`).',
      'Una variable vale lo **último** que le guardaste. Las mayúsculas cuentan: `Edad` ≠ `edad`.',
      '`print(a, b)`: muestra en pantalla; las comas ponen un espacio entre las cosas.',
      '`input()`: pide un dato al usuario y lo da como texto. En la app, pon el dato en una variable.',
      '`help(print)`: muestra la documentación de una función.',
    ],
    codigo: '# Datos del ticket\nproducto = "Yogur"\nprecio = 2\nunidades = 7\n\n# Cálculo y salida\ntotal = precio * unidades\nprint("Producto:", producto)\nprint("Total compra:", total)',
  },

  test: [
    {
      pregunta: '¿Qué es una variable?',
      opciones: [
        'Una caja con nombre en la que guardas un dato para usarlo más tarde',
        'Una nota en el código que Python no ejecuta',
        'Una función que muestra datos por pantalla',
        'Cualquier texto escrito entre comillas',
      ],
      correcta: 0,
      explicacion: 'Es como una caja con nombre. Se crea con `=`: `edad = 20`. La nota que no se ejecuta es un comentario, y la función que muestra datos es `print()`.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'a = 10\nprint("El valor de a es:", a)',
      opciones: ['El valor de a es: 10', 'El valor de a es: a', 'El valor de a es:10', '"El valor de a es:" 10'],
      codigo: true,
      correcta: 0,
      explicacion: 'El texto sale sin las comillas; `a` va sin comillas, así que es la variable y se muestra su valor (10). La coma pone un espacio entre las dos cosas.',
    },
    {
      pregunta: '¿Qué hace Python con la línea `# Calculamos el total`?',
      opciones: [
        'Nada: es un comentario y no se ejecuta',
        'Calcula el total',
        'Muestra "Calculamos el total" en pantalla',
        'Da un error de sintaxis',
      ],
      correcta: 0,
      explicacion: 'Todo lo que va detrás de un `#` es un comentario: una explicación para las personas que leen el código. Python se lo salta.',
    },
    {
      pregunta: '¿Para qué sirve `help(print)`?',
      opciones: [
        'Muestra la documentación de la función print',
        'Muestra la palabra "help" en pantalla',
        'Pide ayuda al usuario, como input()',
        'Corrige los errores de los print del código',
      ],
      correcta: 0,
      explicacion: '`help()` enseña la documentación de funciones, módulos y métodos. Por ejemplo, explica qué datos acepta `print`.',
    },
    {
      pregunta: '¿Qué pasa al ejecutar este código?',
      codigoPregunta: 'print(precio)\nprecio = 5',
      opciones: [
        'Da NameError: precio aún no existe cuando se ejecuta el print',
        'Muestra 5',
        'Muestra la palabra precio',
        'No muestra nada, pero no da error',
      ],
      correcta: 0,
      explicacion: 'Python ejecuta las líneas en orden: en la línea 1 todavía no se ha creado `precio`. Primero se guarda el valor y después se usa la variable.',
    },
  ],
};
