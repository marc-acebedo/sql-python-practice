// Tema PY-6 · Bucles: for y while (con break, continue y pass)
// Las comprobaciones con `_con(notas=[…])` vuelven a ejecutar el código con otra lista (también vacía), para ver que el
// bucle cuenta y suma de verdad y no solo acierta con los datos del enunciado.
// range, enumerate y zip son del tema 7: aquí se recorren listas, tuplas, textos y diccionarios.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'En el tema anterior decidías sobre **un** cliente. Un analista tiene miles. Con un bucle escribes la regla una vez y Python la aplica a **toda la lista**: contar los pedidos devueltos, sumar las ventas de cada tienda, apartar los datos que han llegado mal… Es lo que hace SQL por dentro cuando filtra y agrupa.',

  explicacion: {
    bullets: [
      'Un bucle **repite** las líneas que tiene dentro (las que llevan sangría). Cada repetición es una **vuelta** (o **iteración**).',
      '`for` da una vuelta **por cada elemento** de algo que se pueda recorrer: una lista, una tupla, un texto (letra a letra) o un diccionario (clave a clave).',
      'En `for venta in ventas:`, el nombre `venta` lo eliges tú. En cada vuelta guarda el elemento que toca. Costumbre: la lista en plural y el elemento en singular.',
      '**Contador**: empieza en 0 y suma 1 cuando pasa algo (`aprobados += 1`). **Acumulador**: empieza en 0 y suma el valor (`total += venta`). Se crean **antes** del bucle.',
      'Para guardar los elementos que cumplen una condición: lista vacía antes (`buenos = []`) y `buenos.append(x)` dentro.',
      '`while` repite **mientras** se cumpla una condición. Se usa cuando no sabes cuántas vueltas harán falta. Algo de dentro tiene que cambiar la condición, o no acabará nunca (**bucle infinito**).',
      '`break` **sale** del bucle. `continue` **se salta** lo que queda de esa vuelta y pasa a la siguiente. `pass` no hace nada: guarda el sitio de un código que escribirás después.',
      'Un `for` puede ir dentro de otro (**anidado**): por cada tienda, todas sus ventas. El de dentro lleva doble sangría.',
    ],
    sintaxis: [
      { codigo: 'total = 0', nota: 'Antes del bucle: el acumulador empieza en 0.' },
      { codigo: 'for venta in ventas:', nota: 'Una vuelta por cada elemento de la lista. Acaba en dos puntos.' },
      { codigo: '    if venta < 0:', nota: 'Dentro del bucle puede haber condiciones, con su propia sangría.' },
      { codigo: '        continue', nota: 'Esta venta no interesa: a por la siguiente.' },
      { codigo: '    total += venta', nota: 'Con 4 espacios: se hace en cada vuelta.' },
      { codigo: "print('Total:', total)", nota: 'Sin sangría: ya ha acabado el bucle. Sale una sola vez.' },
    ],
    operadoresTitulo: 'Qué pieza necesitas',
    operadoresColumnas: ['Pieza', 'Cuándo se usa'],
    operadores: [
      { op: 'for', significa: 'hacer lo mismo con **cada elemento** de una lista, un diccionario, un texto…', ejemplo: 'for v in ventas:' },
      { op: 'while', significa: 'repetir **hasta que** cambie algo, sin saber cuántas veces', ejemplo: 'while deuda > 0:' },
      { op: 'continue', significa: '**saltarse** este elemento y seguir con el siguiente (un dato vacío, una devolución)', ejemplo: 'continue' },
      { op: 'break', significa: '**parar del todo**: ya has encontrado lo que buscabas o no tiene sentido seguir', ejemplo: 'break' },
      { op: 'pass', significa: 'dejar un bloque **vacío** sin que dé error, para completarlo más tarde', ejemplo: 'pass' },
    ],
    ejemplos: [
      {
        titulo: 'Recorrer una lista con for',
        codigo: "platos_lista = ['Paella', 'Gazpacho', 'Tortilla']\n\nfor s in platos_lista:\n    print('Plato: ', s)\n\nprint('Fin de la lista')",
        comentarios: [
          'Hay tres elementos, así que el bucle da **tres vueltas**. En la primera, `s` vale "Paella"; en la segunda, "Gazpacho"; en la tercera, "Tortilla".',
          'La última línea no lleva sangría: está fuera del bucle y sale una sola vez, al acabar.',
          'Con una tupla funciona igual.',
        ],
        minireto: {
          pregunta: "Cambia la lista por un texto: `platos_lista = 'Gazpacho'`. ¿Cuántas vueltas dará? Piénsalo y ejecuta.",
          respuesta: 'Ocho: un texto se recorre **letra a letra**, y "Gazpacho" tiene ocho. Si alguna vez te salen letras sueltas, es que estás recorriendo un texto en lugar de una lista.',
        },
      },
      {
        titulo: 'Contar y sumar: lo que más vas a usar',
        codigo: "notas = [4.5, 7.2, 3.8, 9.1, 5.0]\n\naprobados = 0   # contador\nsuma = 0        # acumulador\n\nfor nota in notas:\n    suma += nota\n    if nota >= 5:\n        aprobados += 1\n\nprint('Aprobados: ', aprobados)\nprint('Nota media: ', suma / len(notas))",
        comentarios: [
          '`suma += nota` está dentro del `for`, pero fuera del `if`: se ejecuta con **todas** las notas.',
          '`aprobados += 1` está dentro del `if`: solo cuenta las de 5 o más.',
          'La media se calcula fuera, cuando ya están todas sumadas. Es como un `COUNT` y un `AVG` de SQL, hechos a mano.',
        ],
        minireto: {
          pregunta: 'Mueve `suma = 0` a la primera línea de dentro del bucle (con 4 espacios) y ejecuta. ¿Qué le pasa a la media?',
          respuesta: 'Sale 1.0 en lugar de 5.92. En cada vuelta la suma **vuelve a empezar de cero**, así que al final solo queda la última nota (5.0), dividida entre 5. Y Python no avisa.',
        },
      },
      {
        titulo: 'Diccionarios, y un for dentro de otro',
        codigo: "precios = {'Pan': 2, 'Leche': 1}\n\n# Un diccionario se recorre por sus claves\nfor producto in precios:\n    print(producto, precios[producto])\n\n# Una lista con dos listas dentro\nmenu = [\n    ['Paella', 'Gazpacho', 'Tortilla'],\n    ['Flan', 'Fruta', 'Helado'],\n]\n\nfor grupo in menu:\n    print('--- Grupo de', len(grupo), 'platos')\n    for plato in grupo:\n        print(plato)",
        comentarios: [
          'En el diccionario, `producto` es la **clave**. El valor se lee con `precios[producto]`.',
          'En la segunda parte, el `for` de fuera da 2 vueltas y en cada una `grupo` es una lista entera.',
          'Por cada vuelta del de fuera, el de dentro recorre **toda** su lista: 3 + 3 = 6 platos.',
        ],
        minireto: {
          pregunta: "Pon la línea `print('--- Grupo de', …)` debajo de `print(plato)`, con 8 espacios. ¿Cuántas veces saldrá ahora?",
          respuesta: 'Seis en lugar de dos: ha pasado al bucle **de dentro**, así que sale una vez por plato y no una por grupo. La sangría decide a qué bucle pertenece cada línea.',
        },
      },
      {
        titulo: 'while: repetir mientras se cumpla algo',
        codigo: "x = 4\n\nwhile x > 0:\n    print('x vale', x, 'y es mayor que 0')\n    x -= 1\n\nprint('Al salir, x vale', x)",
        comentarios: [
          'Antes de cada vuelta, Python mira la condición. Con `x = 4` se cumple: entra.',
          '`x -= 1` es lo que hace que el bucle **acabe**: 4, 3, 2, 1… y con 0 la condición ya es falsa.',
          'Con una lista también vale `while lista:`, que significa "mientras quede algo dentro".',
        ],
        minireto: {
          pregunta: 'Borra la línea `x -= 1` y ejecuta. (Sin miedo: la app corta el código a los 10 segundos).',
          respuesta: '`x` vale 4 para siempre, la condición nunca falla y el bucle es **infinito**. En Colab tendrías que pararlo tú, con el botón de detener la celda.',
        },
      },
      {
        titulo: 'break y continue: parar o saltar',
        codigo: "lista_postres = ['Flan', 'Fruta', 'Helado']\n\nprint('Con break:')\nfor postre in lista_postres:\n    if postre == 'Fruta':\n        break\n    print(postre)\n\nprint('Con continue:')\nfor postre in lista_postres:\n    if postre == 'Fruta':\n        continue\n    print(postre)",
        comentarios: [
          'Con `break`, al llegar a "Fruta" el bucle **se acaba**: "Helado" ni se mira.',
          'Con `continue` solo se salta "Fruta": el bucle sigue y sale "Helado".',
          'Los dos van dentro de un `if`: sin condición, se ejecutarían siempre en la primera vuelta.',
        ],
        minireto: {
          pregunta: 'En el primer bucle, pon `print(postre)` justo debajo del `for`, antes del `if`. ¿Qué cambia?',
          respuesta: 'Ahora también sale "Fruta", porque se muestra **antes** de llegar al `break`. El orden de las líneas de dentro importa.',
        },
      },
    ],
    erroresTipicos: [
      'Crear el contador **dentro** del bucle: vuelve a 0 en cada vuelta y al final solo queda el último elemento.',
      'Poner el `print` del resultado con sangría: sale una vez por vuelta, con los totales a medias.',
      'Un `while` en el que nada cambia la condición: bucle infinito. También pasa si un `continue` se salta la línea que la cambia.',
      'Usar la lista en lugar del elemento: dentro del bucle es `if venta > 100`, no `if ventas > 100`.',
      'Escribir `total =+ venta`: no da error, pero significa `total = venta`. El `+` va delante: `+=`.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Ciclos For")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=9446s',
      duracion: '5 min (de 2:37:26 a 2:42:28) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Es el mismo curso de los temas anteriores. "Ciclo" es otra forma de decir bucle.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Ciclos While")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=10530s',
      duracion: '8 min (de 2:55:30 a 3:03:42) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Entre los dos capítulos se explica `range`, que es del tema siguiente.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda quiere sumar las ventas del día **sin contar las devoluciones**, que llegan en negativo. Alguien ha escrito este código. ¿Qué muestra, y es lo que quiere la tienda?',
      codigo: "importes = [120, 80, -30, 50]\ntotal = 0\n\nfor importe in importes:\n    if importe < 0:\n        break\n    total += importe\n\nprint('Ventas:', total)",
      opciones: [
        { texto: '`Ventas: 200`, y está mal: faltan los 50 € de la última venta', porque: 'Al llegar a −30, `break` **termina** el bucle y el 50 no se llega a mirar. Para saltarse solo la devolución hace falta `continue`, y saldrían 250.' },
        { texto: '`Ventas: 250`, y está bien', porque: 'Es lo que querría la tienda, y lo que daría con `continue`. Pero `break` no salta un elemento: para el bucle entero.' },
        { texto: '`Ventas: 220`, y está mal: ha restado la devolución', porque: 'El −30 no llega a sumarse: `total += importe` va después del `break`. Saldrían 220 si no hubiera ningún `if`.' },
        { texto: '`Ventas: 0`, porque `break` anula el bucle', porque: '`break` no deshace nada: lo que ya se había sumado (120 + 80) se queda en `total`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un almacén tiene 50 unidades de un producto y vende 15 al día. Cuando quedan **20 o menos**, hay que hacer un pedido. Este código calcula cuántos días faltan. ¿Qué muestra?',
      codigo: "stock = 50\ndias = 0\n\nwhile stock > 20:\n    stock -= 15\n    dias += 1\n\nprint(dias, stock)",
      opciones: [
        { texto: '`2 20`', porque: 'Empieza en 50 y entra. Día 1: 35, que es más de 20, y entra otra vez. Día 2: 20. Como 20 **no es mayor** que 20, el bucle acaba.' },
        { texto: '`3 5`', porque: 'Haría una vuelta más si la condición fuera `stock >= 20`. Con `>`, al llegar a 20 justos ya no entra.' },
        { texto: '`1 35`', porque: 'Con 35 la condición todavía se cumple (35 > 20), así que da otra vuelta.' },
        { texto: 'Nada: es un bucle infinito', porque: 'Sería infinito si `stock` no cambiara. Aquí baja 15 en cada vuelta, así que tarde o temprano deja de ser mayor que 20.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Un hotel pide a sus clientes que lo puntúen del 0 al 10 al marcharse. Quiere saber **cuántos se van contentos** (un 8 o más) y qué porcentaje son.',
      enunciado: 'Completa los huecos para que el código cuente los contentos de **cualquier** lista de puntos.',
      plantilla: 'puntos = [9, 6, 10, 8, 3]\n\ncontentos = [[0]]\n\n[[for]] punto [[in]] puntos:\n    if punto >= 8:\n        contentos [[+=]] 1\n\nprint("Contentos:", contentos)\nprint("Porcentaje:", contentos / len(puntos) * 100)',
      solucion: 'puntos = [9, 6, 10, 8, 3]\n\ncontentos = 0\n\nfor punto in puntos:\n    if punto >= 8:\n        contentos += 1\n\nprint("Contentos:", contentos)\nprint("Porcentaje:", contentos / len(puntos) * 100)',
      salida: 'Contentos: 3\nPorcentaje: 60.0',
      pruebas: [
        ['contentos == 3', 'Hay tres puntuaciones de 8 o más: 9, 10 y 8. Mira en qué número empieza el contador y cómo sube.'],
        ["_con(puntos=[5, 7])['contentos'] == 0", 'Si nadie llega al 8, `contentos` tendría que ser 0. ¿En qué número empieza el contador?'],
        ["_con(puntos=[8, 9, 10, 8])['contentos'] == 4", 'Con cuatro clientes contentos tendría que salir 4. ¿El contador **suma** 1, o se queda siempre en 1?'],
      ],
      pistas: [
        'El primer hueco es el valor de un contador antes de empezar a contar. Los dos siguientes son las palabras con las que se recorre una lista.',
        'La forma es `for elemento in lista:`. Y sumar 1 a lo que ya había se escribe con el operador de dos símbolos del tema 4.',
      ],
      explicacion: [
        ['contentos = 0', 'El contador, antes del bucle. Todavía no se ha contado a nadie.'],
        ['for punto in puntos:', 'Una vuelta por cada cliente. En la primera, `punto` vale 9; en la segunda, 6…'],
        ['    if punto >= 8:', 'La misma pregunta para cada cliente.'],
        ['        contentos += 1', 'Doble sangría: dentro del `for` y dentro del `if`. Solo suma con los contentos.'],
        ['print("Porcentaje:", contentos / len(puntos) * 100)', 'Fuera del bucle. `len(puntos)` son las 5 personas: 3 / 5 × 100 = 60.'],
      ],
      errores: [
        'Escribir `contentos = 1`: guarda un 1 cada vez en lugar de sumarlo, y el resultado nunca pasa de 1.',
        'Quedarse solo con el 60 %: en un grupo de 5, una persona más cambia el porcentaje 20 puntos. Di siempre también cuántos son.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'En un almacén, la **primera letra** del código dice qué tipo de pedido es: **U** es urgente, **F** es frágil y **N**, normal. Los urgentes y los frágiles se preparan a mano.',
      enunciado: 'Recorre `codigos` y muestra **solo** los que se preparan a mano, uno en cada línea.',
      salida: 'U21\nF08',
      codigoInicial: 'codigos = ["U21", "N14", "F08", "N33"]\n\n',
      solucion: 'codigos = ["U21", "N14", "F08", "N33"]\n\nfor codigo in codigos:\n    # La primera letra está en la posición 0\n    if codigo[0] == "U" or codigo[0] == "F":\n        print(codigo)',
      tambienValen: [
        'codigos = ["U21", "N14", "F08", "N33"]\nfor n in codigos:\n    if n.startswith("U") or n.startswith("F"):\n        print(n)',
        'codigos = ["U21", "N14", "F08", "N33"]\nfor codigo in codigos:\n    if codigo[0] in ["U", "F"]:\n        print(codigo)',
      ],
      pruebas: [
        ["_con(codigos=['F10', 'N11', 'U12', 'N13'])['_salida'].split() == ['F10', 'U12']", 'Con la lista `["F10", "N11", "U12", "N13"]` tendrían que salir solo F10 y U12. Recorre la lista con un `for`, mira la primera letra de cada código y escribe una comparación **completa** a cada lado del `or`.'],
        ["_con(codigos=['N11', 'N13'])['_salida'].strip() == ''", 'Si ningún código empieza por U o por F, no tendría que salir nada.'],
      ],
      pistas: [
        'Son tres piezas, una dentro de otra: un `for` que recorre los códigos, un `if` que mira la inicial y un `print`.',
        'La primera letra es `codigo[0]`. En la condición, `or` necesita una comparación entera a cada lado, aunque se repita `codigo[0]`.',
      ],
      explicacion: [
        ['for codigo in codigos:', 'Cuatro códigos, cuatro vueltas.'],
        ['    if codigo[0] == "U" or codigo[0] == "F":', 'La posición 0 es la inicial. Basta con que se cumpla una de las dos. También vale `codigo.startswith("U")`, que pregunta si el texto **empieza por** esa letra.'],
        ['        print(codigo)', 'Dentro del `if`: solo salen los que cumplen. N14 y N33 no se muestran.'],
      ],
      errores: [
        'Escribir `codigo[0] == "U" or "F"`: Python lo lee como "(es U) o (hay un texto)", y eso es siempre verdadero. Saldrían los cuatro.',
        'Usar `codigos[0]` en lugar de `codigo[0]`: eso es el primer código de la lista ("U21"), no una letra.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Al cerrar la caja, una tienda tiene la lista de movimientos del día. Los **positivos** son ventas y los **negativos**, devoluciones. La encargada quiere tres datos: cuánto se ha vendido, cuántas devoluciones ha habido y el **ticket medio** (lo que gasta de media cada cliente que compra).',
      enunciado: 'Con un solo `for`, calcula:\n• `total_ventas`: la suma de los importes positivos.\n• `num_ventas` y `num_devoluciones`: cuántos hay de cada.\n• `ticket_medio`: el total entre el número de ventas. Si no ha habido ninguna venta, 0.',
      salida: 'Ventas (€): 305\nDevoluciones: 2\nTicket medio (€): 76.25',
      codigoInicial: 'movimientos = [45, 120, -30, 80, -15, 60]\n\n',
      solucion: 'movimientos = [45, 120, -30, 80, -15, 60]\n\n# Todo empieza en 0, antes del bucle\ntotal_ventas = 0\nnum_ventas = 0\nnum_devoluciones = 0\n\nfor importe in movimientos:\n    if importe > 0:\n        total_ventas += importe\n        num_ventas += 1\n    else:\n        num_devoluciones += 1\n\n# Fuera del bucle: ya están todos sumados\nif num_ventas > 0:\n    ticket_medio = total_ventas / num_ventas\nelse:\n    ticket_medio = 0\n\nprint("Ventas (€):", total_ventas)\nprint("Devoluciones:", num_devoluciones)\nprint("Ticket medio (€):", ticket_medio)',
      tambienValen: [
        'movimientos = [45, 120, -30, 80, -15, 60]\ntotal_ventas = 0\nnum_ventas = 0\nnum_devoluciones = 0\nticket_medio = 0\nfor m in movimientos:\n    if m < 0:\n        num_devoluciones = num_devoluciones + 1\n        continue\n    total_ventas = total_ventas + m\n    num_ventas = num_ventas + 1\n    ticket_medio = total_ventas / num_ventas\nprint("Ventas (€):", total_ventas)\nprint("Devoluciones:", num_devoluciones)\nprint("Ticket medio (€):", ticket_medio)',
      ],
      pruebas: [
        ['total_ventas == 305', '`total_ventas` es 45 + 120 + 80 + 60 = 305. Si te sale 260, estás restando las devoluciones; si te sale 60, el total se pone a 0 en cada vuelta.'],
        ['num_ventas == 4 and num_devoluciones == 2', 'Hay 4 importes positivos y 2 negativos: revisa `num_ventas` y `num_devoluciones`. Cada contador suma **1**, no el importe.'],
        ['abs(ticket_medio - 76.25) < 1e-9', 'El ticket medio son los 305 € entre las **4 ventas**, no entre los 6 movimientos.'],
        ["_con(movimientos=[10, 20, -5])['total_ventas'] == 30 and _con(movimientos=[10, 20, -5])['ticket_medio'] == 15", 'Con `[10, 20, -5]` tendrían que salir 30 € en ventas y un ticket medio de 15 €. ¿Has escrito algún número a mano?'],
        ["_con(movimientos=[-5])['ticket_medio'] == 0 and _con(movimientos=[])['ticket_medio'] == 0", 'Si un día no hay ninguna venta, `ticket_medio` tendría que ser 0. Entre 0 no se puede dividir: pregunta antes con un `if`.'],
      ],
      pistas: [
        'Necesitas un acumulador y dos contadores, los tres a 0 **antes** del bucle. Dentro, un `if` / `else` decide cuáles suben.',
        'En la rama de las ventas van dos líneas: `total_ventas += importe` y `num_ventas += 1`. La división va **después** del bucle, con un `if num_ventas > 0:`.',
      ],
      explicacion: [
        ['total_ventas = 0', 'El acumulador y los dos contadores se crean una vez, fuera del bucle.'],
        ['for importe in movimientos:', 'Seis movimientos, seis vueltas.'],
        ['    if importe > 0:', 'Es una venta: se hacen las dos líneas de dentro.'],
        ['        total_ventas += importe', 'Acumula el **valor**: 45, 165, 245 y 305.'],
        ['        num_ventas += 1', 'Cuenta **cuántas**: suma 1, sea cual sea el importe.'],
        ['    else:', 'Si no es positivo, es una devolución.'],
        ['if num_ventas > 0:', 'Fuera del bucle. Protege la división: un día sin ventas daría un error (división entre cero).'],
        ['    ticket_medio = total_ventas / num_ventas', '305 / 4 = 76.25 €.'],
      ],
      errores: [
        'Dividir entre `len(movimientos)`: incluye las devoluciones y el ticket medio sale 50.83 €, mucho más bajo que el real.',
        'Poner los `print` dentro del bucle: saldrían seis veces, con los totales a medias.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Has exportado las ventas mensuales de un programa antiguo y la columna llega **sucia**: entre los números hay textos (`"n/d"`, `"error"`) y huecos (`None`). Si intentas sumarla, Python da error. Antes de analizar, hay que limpiar.',
      enunciado: 'Recorre `datos` y separa lo que sirve:\n• `validos`: una lista nueva **solo con los números** (enteros o decimales), en el mismo orden.\n• `descartados`: cuántos datos has dejado fuera.\n• `total`: la suma de los válidos.',
      salida: 'Válidos: [1200, 850, 990.5, 640]\nDescartados: 3\nTotal (€): 3680.5',
      codigoInicial: 'datos = [1200, "n/d", 850, None, 990.5, "error", 640]\n\n',
      solucion: 'datos = [1200, "n/d", 850, None, 990.5, "error", 640]\n\nvalidos = []\ndescartados = 0\ntotal = 0\n\nfor dato in datos:\n    # Solo interesan los números, con o sin decimales\n    if type(dato) == int or type(dato) == float:\n        validos.append(dato)\n        total += dato\n    else:\n        descartados += 1\n\nprint("Válidos:", validos)\nprint("Descartados:", descartados)\nprint("Total (€):", total)',
      tambienValen: [
        'datos = [1200, "n/d", 850, None, 990.5, "error", 640]\nvalidos = []\nfor x in datos:\n    if isinstance(x, str) or x == None:\n        continue\n    validos.append(x)\ndescartados = len(datos) - len(validos)\ntotal = sum(validos)\nprint("Válidos:", validos)\nprint("Descartados:", descartados)\nprint("Total (€):", total)',
      ],
      pruebas: [
        ['validos == [1200, 850, 990.5, 640]', '`validos` tiene que quedarse con 1200, 850, 990.5 y 640, en ese orden. Ojo: 990.5 es un `float`, no un `int`. Y la lista vacía se crea **antes** del bucle.'],
        ['descartados == 3', 'Se quedan fuera tres datos: `"n/d"`, `None` y `"error"`.'],
        ['abs(total - 3680.5) < 1e-9', '`total` es la suma de los cuatro números válidos: 3680.5.'],
        ["_con(datos=['x', 5, None, 2.5])['validos'] == [5, 2.5] and _con(datos=['x', 5, None, 2.5])['descartados'] == 2", 'Con `["x", 5, None, 2.5]` tendrían que quedar `[5, 2.5]` y 2 descartados. Pregunta por el **tipo** del dato, no por los textos concretos `"n/d"` y `"error"`: mañana puede llegar otro.'],
      ],
      pistas: [
        'Empieza con una lista vacía, `validos = []`. Para cada dato, pregunta de qué tipo es; si es un número, añádelo.',
        'La condición: `type(dato) == int or type(dato) == float`. Dentro, `validos.append(dato)`; en el `else`, sube el contador de descartados.',
      ],
      explicacion: [
        ['validos = []', 'La lista vacía donde se irán guardando los buenos.'],
        ['for dato in datos:', 'Una vuelta por cada dato, sea del tipo que sea.'],
        ['    if type(dato) == int or type(dato) == float:', '`type()` dice el tipo. Los números pueden ser de dos: enteros o decimales.'],
        ['        validos.append(dato)', 'Lo añade al final de la lista nueva. La original no se toca.'],
        ['        total += dato', 'Aquí ya es seguro sumar: sabemos que es un número.'],
        ['        descartados += 1', 'Lo que se descarta, se **cuenta**. Así puedes avisar de cuánto falta.'],
      ],
      errores: [
        'Escribir `validos = validos.append(dato)`: `append` cambia la lista y no devuelve nada, así que `validos` pasa a ser `None`.',
        'Convertir los malos en 0: el total no cambia, pero la media baja. Un dato que falta no es una venta de 0 €.',
        'Limpiar sin decirlo: 3 de 7 datos fuera es casi la mitad. Al dar el total, avisa de cuántos faltan.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'En un aeropuerto, un lector va apuntando los códigos de las maletas. Las etiquetas de prueba salen como `"PRUEBA"` y no se tienen en cuenta. Si la cinta se atasca, escribe `"ATASCO"`, y a partir de ahí **no te puedes fiar** de lo que venga después.',
      enunciado: 'Recorre `maletas` con un `for`:\n• Con `"PRUEBA"`, no muestres nada y pasa a la siguiente.\n• Con `"ATASCO"`, deja de recorrer la lista, pero avisa antes: `Cinta parada: avisa a mantenimiento`.\n• Con el resto, muestra `Maleta al avión: ` y su código.',
      salida: 'Maleta al avión: M01\nMaleta al avión: M02\nMaleta al avión: M03\nCinta parada: avisa a mantenimiento',
      codigoInicial: 'maletas = ["M01", "M02", "PRUEBA", "M03", "ATASCO", "M05", "M06"]\n\n',
      solucion: 'maletas = ["M01", "M02", "PRUEBA", "M03", "ATASCO", "M05", "M06"]\n\nfor maleta in maletas:\n    # No cuenta: a por la siguiente\n    if maleta == "PRUEBA":\n        continue\n    # La cinta está parada: se acaba aquí\n    if maleta == "ATASCO":\n        print("Cinta parada: avisa a mantenimiento")\n        break\n    print("Maleta al avión:", maleta)',
      tambienValen: [
        'maletas = ["M01", "M02", "PRUEBA", "M03", "ATASCO", "M05", "M06"]\nfor p in maletas:\n    if p == "ATASCO":\n        print("Cinta parada: avisa a mantenimiento")\n        break\n    elif p != "PRUEBA":\n        print("Maleta al avión: " + p)',
      ],
      pruebas: [
        ["'PRUEBA' not in _con()['_salida']", '`PRUEBA` no tendría que salir en pantalla. Pon su `if` con el `continue` **antes** del `print` de la maleta.'],
        ["'avión: ATASCO' not in ' '.join(_con()['_salida'].split())", 'Se está mandando al avión "ATASCO". Esa pregunta tiene que ir **antes** del `print` de la maleta.'],
        ["'M05' not in _con()['_salida'] and 'M06' not in _con()['_salida']", 'Después del `ATASCO` siguen saliendo maletas. Para terminar el bucle del todo hace falta `break`, no `continue`.'],
        ["_con(maletas=['PRUEBA', 'M71', 'PRUEBA', 'M72'])['_salida'].split() == ['Maleta', 'al', 'avión:', 'M71', 'Maleta', 'al', 'avión:', 'M72']", 'Con `["PRUEBA", "M71", "PRUEBA", "M72"]` tendrían que salir M71 y M72, y nada más. ¿Has usado `break` con la prueba?'],
        ["' '.join(_con(maletas=['ATASCO', 'M01'])['_salida'].split()) == 'Cinta parada: avisa a mantenimiento'", 'Si el primer dato ya es `"ATASCO"`, solo tendría que salir el mensaje de la cinta parada.'],
      ],
      pistas: [
        'Dos casos especiales y uno normal. Piensa en cuál hay que **saltar** un elemento y en cuál hay que **parar** del todo.',
        'Dentro del `for`: un `if` con `continue` para la prueba, otro con el mensaje y `break` para el atasco y, al final, el `print` de la maleta.',
      ],
      explicacion: [
        ['for maleta in maletas:', 'Va leyendo los códigos en orden.'],
        ['    if maleta == "PRUEBA":', 'Primer caso especial.'],
        ['        continue', 'Deja esta vuelta a medias y empieza la siguiente. Lo de abajo no se ejecuta para este dato.'],
        ['    if maleta == "ATASCO":', 'Segundo caso especial.'],
        ['        print("Cinta parada: avisa a mantenimiento")', 'El mensaje va **antes** del `break`: lo que se escriba después no se ejecuta.'],
        ['        break', 'Sale del bucle. M05 y M06 ya no se leen.'],
        ['    print("Maleta al avión:", maleta)', 'Solo llegan aquí las maletas normales, así que no hace falta otro `if`.'],
      ],
      errores: [
        'Cambiar `break` por `continue`: M05 y M06 saldrían como cargadas con la cinta parada.',
        'Escribir el `print` del aviso debajo del `break`: esa línea no se ejecuta nunca, y nadie se entera del fallo.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda de electrónica vende un portátil **a plazos**: el cliente debe 1000 € y paga 180 € al mes. El último mes paga solo lo que le quede. Antes de firmar, quiere ver el calendario de pagos. Aquí no sabes cuántas vueltas harán falta: es un `while`.',
      enunciado: 'Mientras quede deuda, calcula cada mes el `pago`, réstalo de `deuda` y muestra la línea del mes. Guarda en `meses` cuántos ha tardado y muéstralo al final.',
      salida: 'Mes 1 - Paga: 180 - Queda: 820\nMes 2 - Paga: 180 - Queda: 640\nMes 3 - Paga: 180 - Queda: 460\nMes 4 - Paga: 180 - Queda: 280\nMes 5 - Paga: 180 - Queda: 100\nMes 6 - Paga: 100 - Queda: 0\nMeses en total: 6',
      codigoInicial: 'deuda = 1000\ncuota = 180\n\n',
      solucion: 'deuda = 1000\ncuota = 180\n\nmeses = 0\n\nwhile deuda > 0:\n    meses += 1\n    # El último mes solo se paga lo que queda\n    if deuda < cuota:\n        pago = deuda\n    else:\n        pago = cuota\n    deuda -= pago\n    print("Mes", meses, "- Paga:", pago, "- Queda:", deuda)\n\nprint("Meses en total:", meses)',
      tambienValen: [
        'deuda = 1000\ncuota = 180\nmeses = 0\nwhile deuda != 0:\n    pago = cuota\n    if pago > deuda:\n        pago = deuda\n    deuda = deuda - pago\n    meses = meses + 1\n    print("Mes", meses, "- Paga:", pago, "- Queda:", deuda)\nprint("Meses en total:", meses)',
        'deuda = 1000\ncuota = 180\nmeses = 0\nwhile True:\n    if deuda <= 0:\n        break\n    meses += 1\n    pago = min(cuota, deuda)\n    deuda -= pago\n    print("Mes", meses, "- Paga:", pago, "- Queda:", deuda)\nprint("Meses en total:", meses)',
      ],
      pruebas: [
        ['deuda >= 0', 'La `deuda` acaba en negativo: el último mes se pagan solo los 100 € que quedan, no 180. Compara la deuda con la cuota antes de restar.'],
        ['meses == 6 and deuda == 0', 'Se tarda 6 meses en llegar a 0: cinco de 180 € y uno de 100 €. ¿`meses` empieza en 0 y suma 1 en cada vuelta? ¿El bucle sigue mientras quede **algo** de deuda?'],
        ["_con(deuda=360)['meses'] == 2 and _con(deuda=360)['deuda'] == 0", 'Una deuda de 360 € son 2 meses justos. ¿Das una vuelta de más cuando la deuda llega a 0?'],
        ["_con(deuda=100)['meses'] == 1 and _con(deuda=100)['pago'] == 100", 'Si solo debe 100 €, tendría que pagar 100 € en un único mes. Guarda lo que paga cada mes en `pago`.'],
        ["_con(deuda=0)['meses'] == 0", 'Si no debe nada, tendrían que ser 0 meses.'],
      ],
      pistas: [
        'La condición es la frase del enunciado: "mientras quede deuda". Dentro pasan cuatro cosas: sube el mes, se decide el pago, baja la deuda y se muestra la línea.',
        '`while deuda > 0:` y, dentro, un `if deuda < cuota:` para que el pago sea la deuda y no la cuota entera. Después, `deuda -= pago`.',
      ],
      explicacion: [
        ['meses = 0', 'El contador, antes de empezar.'],
        ['while deuda > 0:', 'Antes de cada mes mira si queda algo por pagar.'],
        ['    meses += 1', 'Empieza un mes nuevo.'],
        ['    if deuda < cuota:', 'En el mes 6 quedan 100 € y la cuota es de 180: se paga solo lo que falta.'],
        ['    deuda -= pago', 'La línea más importante: hace bajar la deuda y, con ella, que el bucle acabe.'],
        ['    print("Mes", meses, "- Paga:", pago, "- Queda:", deuda)', 'Dentro del bucle: una línea por mes, con la deuda ya actualizada.'],
        ['print("Meses en total:", meses)', 'Fuera: una sola vez, al terminar.'],
      ],
      errores: [
        'Olvidar `deuda -= pago`: la deuda no baja nunca y el bucle es infinito.',
        'Restar siempre `cuota`: el sexto mes la deuda se queda en −80 €, es decir, se le cobra de más al cliente.',
        'Este calendario no lleva intereses. En un préstamo de verdad, la deuda sube un poco cada mes antes de pagar, y con una cuota muy baja podría no acabarse nunca.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una cafetería apunta las ventas de cada día y quiere saber **cuántos días** llegó a su objetivo de 1000 €. El código lo ha escrito alguien que viene de otro lenguaje de programación.',
      enunciado: 'La idea es buena, pero hay **tres** errores de escritura. Ejecuta, lee el mensaje, corrige y repite hasta que funcione.',
      codigoConError: 'ventas = [1200, 950, 1430, 800, 1000]\nobjetivo = 1000\ndias_buenos = 0\n\nfor venta ventas:\n    if venta >= objetivo\n        dias_buenos++\n\nprint("Días con el objetivo cumplido:", dias_buenos)',
      solucion: 'ventas = [1200, 950, 1430, 800, 1000]\nobjetivo = 1000\ndias_buenos = 0\n\nfor venta in ventas:\n    if venta >= objetivo:\n        dias_buenos += 1\n\nprint("Días con el objetivo cumplido:", dias_buenos)',
      salida: 'Días con el objetivo cumplido: 3',
      pruebas: [
        ['dias_buenos == 3', 'Son tres días: los de 1200, 1430 y 1000 € (el objetivo justo también cuenta).'],
        ["_con(objetivo=900)['dias_buenos'] == 4", 'Con un objetivo de 900 € tendrían que ser 4 días. ¿El contador suma 1 **dentro** del `if`?'],
        ["_con(ventas=[100, 200])['dias_buenos'] == 0", 'Si ningún día llega al objetivo, tendría que salir 0.'],
      ],
      pistas: [
        'Hay un error en cada una de las tres líneas del centro: la del `for`, la del `if` y la que suma. Python te las irá señalando de una en una.',
        'Entre el elemento y la lista falta una palabra; la línea del `if` acaba sin su símbolo; y en Python, sumar 1 no se escribe con dos signos `+`.',
      ],
      explicacion: [
        ['for venta in ventas:', 'Faltaba el `in`, que separa el elemento de la lista.'],
        ['    if venta >= objetivo:', 'Faltaban los dos puntos. Los llevan `for`, `while`, `if`, `elif` y `else`.'],
        ['        dias_buenos += 1', '`++` existe en otros lenguajes, pero no en Python. Se escribe `+= 1`.'],
        ['print("Días con el objetivo cumplido:", dias_buenos)', 'Fuera del bucle: el resultado final.'],
      ],
      errores: [
        'Cambiar `++` por `=+ 1`: ya no da error, pero significa `dias_buenos = 1` y siempre saldría 1.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'El informe semanal de una tienda sale raro: dice que **en toda la semana** se han vendido 980 €, que es solo lo del viernes, y que el mejor día es el viernes "con 0 €". Mirando el diccionario se ve que el mejor día fue el miércoles.',
      enunciado: 'Aquí **no sale ningún error**: el código funciona, pero calcula mal. Encuentra los **dos** fallos y corrígelos. Sigue el bucle a mano, vuelta a vuelta, apuntando cuánto vale cada variable.',
      codigoConError: 'ventas = {"Lunes": 820, "Martes": 640, "Miércoles": 1150, "Jueves": 790, "Viernes": 980}\nmejor_dia = ""\nmejor_venta = 0\n\nfor dia in ventas:\n    total = 0\n    total += ventas[dia]\n    if ventas[dia] > mejor_venta:\n        mejor_dia = dia\n\nprint("Total de la semana (€):", total)\nprint("Mejor día:", mejor_dia, "con", mejor_venta, "€")',
      solucion: 'ventas = {"Lunes": 820, "Martes": 640, "Miércoles": 1150, "Jueves": 790, "Viernes": 980}\nmejor_dia = ""\nmejor_venta = 0\ntotal = 0\n\nfor dia in ventas:\n    total += ventas[dia]\n    if ventas[dia] > mejor_venta:\n        mejor_dia = dia\n        mejor_venta = ventas[dia]\n\nprint("Total de la semana (€):", total)\nprint("Mejor día:", mejor_dia, "con", mejor_venta, "€")',
      salida: 'Total de la semana (€): 4380\nMejor día: Miércoles con 1150 €',
      pruebas: [
        ['total == 4380', 'El total de la semana son 4380 €. En tu código, ¿cuántas veces se ejecuta `total = 0`? Si está dentro del bucle, cada día borra lo sumado.'],
        ["mejor_dia == 'Miércoles'", 'El mejor día es el miércoles, con 1150 €. Cuando encuentras un día mejor, ¿actualizas también `mejor_venta`? Si se queda en 0, cualquier día parece mejor que el anterior.'],
        ['mejor_venta == 1150', '`mejor_venta` tiene que acabar en 1150, que es lo que se vendió el miércoles.'],
        ["_con(ventas={'Sábado': 300, 'Domingo': 200})['mejor_dia'] == 'Sábado' and _con(ventas={'Sábado': 300, 'Domingo': 200})['total'] == 500", 'Con sábado 300 y domingo 200, el mejor tendría que ser el sábado y el total, 500.'],
      ],
      pistas: [
        'Haz una tabla con tres columnas, `dia`, `total` y `mejor_venta`, y rellena una fila por vuelta. Verás una variable que se borra y otra que no cambia nunca.',
        'Una línea está **dentro** del bucle y tendría que estar fuera. Y dentro del `if` falta una línea: guardar la venta del nuevo mejor día.',
      ],
      explicacion: [
        ['total = 0', 'Fuera del bucle. Dentro, se ponía a 0 cada día y al final solo quedaba el viernes.'],
        ['for dia in ventas:', '`dia` es la clave ("Lunes", "Martes"…). La venta se lee con `ventas[dia]`.'],
        ['    if ventas[dia] > mejor_venta:', 'Compara el día con el mejor **hasta ahora**.'],
        ['        mejor_dia = dia', 'Apunta el nombre del nuevo mejor.'],
        ['        mejor_venta = ventas[dia]', 'La línea que faltaba: subir el listón. El miércoles lo deja en 1150, y ni el jueves ni el viernes lo superan.'],
      ],
      errores: [
        'Fiarse de un número que parece normal: 980 € podría ser el total de una semana floja. Una comprobación rápida: el total nunca puede ser menor que el mejor día (1150 €).',
        'Empezar `mejor_venta` en 0 solo sirve si los datos son positivos. Con pérdidas (números negativos) ningún día superaría el 0.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'En una montaña rusa hay seis personas en la cola y caben **3** por viaje. Cada una es una tupla con su nombre, su altura en centímetros y lo que ha contestado al preguntarle si tiene pulsera (`"Si"`, `"SI"`, `"no"`…). Suben en orden y, cuando se llena, **arranca** y al resto ni se le pregunta.',
      enunciado: 'Recorre la cola y prepara el resumen:\n• `dentro`: lista con los nombres de quienes suben (120 cm o más **y** con pulsera).\n• `rechazados`: lista con los nombres de quienes no cumplen.\n• `sin_atender`: cuántas personas se han quedado sin preguntar porque ya estaba lleno.',
      salida: "Dentro: ['Ana', 'Pau', 'Eva']\nRechazados: ['Luis', 'Marta']\nSin atender: 1",
      codigoInicial: 'cola = [\n    ("Ana", 155, "Si"),\n    ("Luis", 112, "si"),\n    ("Marta", 168, "no"),\n    ("Pau", 120, "SI"),\n    ("Eva", 172, "si"),\n    ("Iván", 181, "si"),\n]\nplazas = 3\n\n',
      solucion: 'cola = [\n    ("Ana", 155, "Si"),\n    ("Luis", 112, "si"),\n    ("Marta", 168, "no"),\n    ("Pau", 120, "SI"),\n    ("Eva", 172, "si"),\n    ("Iván", 181, "si"),\n]\nplazas = 3\n\ndentro = []\nrechazados = []\n\nfor persona in cola:\n    # Si ya está lleno, arranca\n    if len(dentro) == plazas:\n        break\n\n    nombre = persona[0]\n    altura = persona[1]\n    pulsera = persona[2].lower()\n\n    if altura >= 120 and pulsera == "si":\n        dentro.append(nombre)\n    else:\n        rechazados.append(nombre)\n\nsin_atender = len(cola) - len(dentro) - len(rechazados)\n\nprint("Dentro:", dentro)\nprint("Rechazados:", rechazados)\nprint("Sin atender:", sin_atender)',
      tambienValen: [
        'cola = [("Ana", 155, "Si"), ("Luis", 112, "si"), ("Marta", 168, "no"), ("Pau", 120, "SI"), ("Eva", 172, "si"), ("Iván", 181, "si")]\nplazas = 3\ndentro = []\nrechazados = []\nsin_atender = 0\nfor nombre, altura, pulsera in cola:\n    if len(dentro) >= plazas:\n        sin_atender += 1\n        continue\n    if altura < 120 or pulsera.lower() != "si":\n        rechazados.append(nombre)\n        continue\n    dentro.append(nombre)\nprint("Dentro:", dentro)\nprint("Rechazados:", rechazados)\nprint("Sin atender:", sin_atender)',
        'cola = [("Ana", 155, "Si"), ("Luis", 112, "si"), ("Marta", 168, "no"), ("Pau", 120, "SI"), ("Eva", 172, "si"), ("Iván", 181, "si")]\nplazas = 3\ndentro = []\nrechazados = []\natendidos = 0\nfor p in cola:\n    atendidos += 1\n    if p[1] >= 120 and p[2].lower() == "si":\n        dentro.append(p[0])\n        if len(dentro) == plazas:\n            break\n    else:\n        rechazados.append(p[0])\nsin_atender = len(cola) - atendidos\nprint("Dentro:", dentro)\nprint("Rechazados:", rechazados)\nprint("Sin atender:", sin_atender)',
      ],
      pruebas: [
        ["'Pau' in _con(plazas=10)['dentro']", 'Pau mide 120 cm y ha contestado `"SI"`: tendría que subir. Pasa la respuesta a minúsculas con `.lower()` antes de comparar, y recuerda que son 120 **o más**. En `dentro` va solo el nombre, no la tupla entera.'],
        ["_con(plazas=10)['rechazados'] == ['Luis', 'Marta']", '`rechazados` tiene que llevar los nombres de Luis (112 cm) y Marta (sin pulsera), en ese orden.'],
        ["dentro == ['Ana', 'Pau', 'Eva']", 'Solo caben 3: Ana, Pau y Eva. Cuando `dentro` ya tiene tantos nombres como indica `plazas`, hay que salir del bucle.'],
        ["_con(plazas=10)['dentro'] == ['Ana', 'Pau', 'Eva', 'Iván'] and _con(plazas=10)['sin_atender'] == 0", 'Con 10 plazas tendrían que subir cuatro personas (también Iván) y no quedar nadie sin atender. ¿Has escrito el 3 a mano?'],
        ["rechazados == ['Luis', 'Marta'] and sin_atender == 1", 'Iván no está rechazado: se ha quedado **sin atender**, porque ya estaba lleno. Son dos cosas distintas.'],
        ["_con(plazas=1)['dentro'] == ['Ana'] and _con(plazas=1)['sin_atender'] == 5", 'Con una sola plaza subiría solo Ana y quedarían 5 personas sin atender.'],
      ],
      pistas: [
        'Dos listas vacías antes del bucle. En cada vuelta hay dos preguntas: ¿queda sitio? y ¿cumple esta persona? La primera puede terminar el bucle.',
        'Cada `persona` es una tupla: `persona[0]` es el nombre, `persona[1]` la altura y `persona[2]` la respuesta. `len(dentro)` dice cuántos han subido. Los que faltan salen restando: `len(cola)` menos los de las dos listas.',
      ],
      explicacion: [
        ['for persona in cola:', 'En cada vuelta, `persona` es una tupla entera, como `("Ana", 155, "Si")`.'],
        ['    if len(dentro) == plazas:', 'Se comprueba **antes** de atender a nadie. Cuando le toca a Iván ya hay 3 dentro.'],
        ['        break', 'Arranca el viaje. No tiene sentido seguir preguntando.'],
        ['    pulsera = persona[2].lower()', '`"Si"`, `"SI"` y `"si"` pasan a ser lo mismo.'],
        ['    if altura >= 120 and pulsera == "si":', 'Las dos condiciones a la vez.'],
        ['        dentro.append(nombre)', 'Se guarda el nombre, no solo cuántos son: así el resumen dice quiénes.'],
        ['sin_atender = len(cola) - len(dentro) - len(rechazados)', '6 − 3 − 2 = 1. Es también una comprobación: las tres partes tienen que sumar la cola entera.'],
      ],
      errores: [
        'Contar a Iván como rechazado: tiene la altura y la pulsera. En el informe, "no cumplía" y "no cabía" llevan a decisiones distintas: lo segundo pide más viajes.',
        'Escribir `if len(dentro) == 3:`: funciona hoy, pero con otro número de plazas fallaría. Usa la variable.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'La directora de una cadena con tres tiendas tiene las ventas de cuatro días. El objetivo es una **media de 700 € por día abierto**. Quiere saber qué tienda va mejor y cuáles no llegan, para mandar refuerzos. Un detalle: un **0** no es un mal día, es que la tienda **cerró** (festivo local).',
      enunciado: 'Recorre las tiendas y, dentro, sus ventas:\n• Calcula el total y la media de cada una **sin contar los días cerrados**. Muéstralos y guarda la media en el diccionario `medias` (tienda: media).\n• `mejor_tienda`: la de media más alta.\n• `bajo_objetivo`: lista con las tiendas cuya media no llega al `objetivo`.',
      salida: "Barcelona - Total: 4680 - Media: 1170.0\nGirona - Total: 2130 - Media: 710.0\nLleida - Total: 1620 - Media: 405.0\nMejor tienda: Barcelona\nBajo el objetivo: ['Lleida']",
      codigoInicial: 'ventas = {\n    "Barcelona": [1200, 950, 1430, 1100],\n    "Girona": [600, 720, 0, 810],\n    "Lleida": [400, 380, 450, 390],\n}\nobjetivo = 700\n\n',
      solucion: 'ventas = {\n    "Barcelona": [1200, 950, 1430, 1100],\n    "Girona": [600, 720, 0, 810],\n    "Lleida": [400, 380, 450, 390],\n}\nobjetivo = 700\n\nmedias = {}\nbajo_objetivo = []\nmejor_tienda = ""\nmejor_media = 0\n\nfor tienda in ventas:\n    # Cada tienda empieza su cuenta de cero\n    total = 0\n    dias_abiertos = 0\n\n    for venta in ventas[tienda]:\n        if venta == 0:\n            continue\n        total += venta\n        dias_abiertos += 1\n\n    media = total / dias_abiertos\n    medias[tienda] = media\n    print(tienda, "- Total:", total, "- Media:", media)\n\n    if media < objetivo:\n        bajo_objetivo.append(tienda)\n    if media > mejor_media:\n        mejor_media = media\n        mejor_tienda = tienda\n\nprint("Mejor tienda:", mejor_tienda)\nprint("Bajo el objetivo:", bajo_objetivo)',
      tambienValen: [
        'ventas = {\n    "Barcelona": [1200, 950, 1430, 1100],\n    "Girona": [600, 720, 0, 810],\n    "Lleida": [400, 380, 450, 390],\n}\nobjetivo = 700\nmedias = {}\nfor t in ventas:\n    abiertos = []\n    for v in ventas[t]:\n        if v > 0:\n            abiertos.append(v)\n    medias[t] = sum(abiertos) / len(abiertos)\n    print(t, "- Total:", sum(abiertos), "- Media:", medias[t])\nbajo_objetivo = []\nmejor_tienda = None\nfor t in medias:\n    if medias[t] < objetivo:\n        bajo_objetivo.append(t)\n    if mejor_tienda == None or medias[t] > medias[mejor_tienda]:\n        mejor_tienda = t\nprint("Mejor tienda:", mejor_tienda)\nprint("Bajo el objetivo:", bajo_objetivo)',
      ],
      pruebas: [
        ["set(medias) == {'Barcelona', 'Girona', 'Lleida'}", '`medias` tiene que ser un diccionario con las tres tiendas como claves. Se crea vacío (`{}`) antes del bucle y se añade cada una con `medias[tienda] = media`.'],
        ["abs(medias['Barcelona'] - 1170) < 1e-9", 'La media de Barcelona es 4680 / 4 = 1170. Revisa la suma y entre qué divides.'],
        ["abs(medias['Girona'] - 532.5) > 1e-9", 'La media de Girona sale 532.5 porque divides entre 4 días, pero uno estuvo **cerrada**. Cuenta solo los días con ventas.'],
        ["abs(medias['Girona'] - 710) < 1e-9 and abs(medias['Lleida'] - 405) < 1e-9", 'Las medias de Girona y Lleida tendrían que ser 710 y 405. ¿El total y los días vuelven a 0 **al empezar cada tienda**? Si no, se mezclan con los de la anterior.'],
        ["mejor_tienda == 'Barcelona'", 'La media más alta es la de Barcelona: guarda su nombre en `mejor_tienda`. Si te sale la última tienda, ¿actualizas también la mejor media al encontrar una más alta?'],
        ["bajo_objetivo == ['Lleida']", 'Solo Lleida (405 €) queda por debajo de 700. Girona, con 710 € por día abierto, sí llega.'],
        ["_con(objetivo=1000)['bajo_objetivo'] == ['Girona', 'Lleida']", 'Con un objetivo de 1000 € tendrían que salir Girona y Lleida. ¿Comparas con la variable `objetivo`?'],
        ["_con(ventas={'A': [10, 0], 'B': [0, 30, 50]})['mejor_tienda'] == 'B' and _con(ventas={'A': [10, 0], 'B': [0, 30, 50]})['medias'] == {'A': 10, 'B': 40}", 'Con otras tiendas, la mejor no siempre es la primera: con A `[10, 0]` y B `[0, 30, 50]`, las medias son 10 y 40 y gana B.'],
      ],
      pistas: [
        'Un `for` recorre las tiendas y otro, dentro, las ventas de esa tienda. Piensa qué variables se crean una sola vez y cuáles empiezan de cero con cada tienda.',
        'El de fuera es `for tienda in ventas:` y el de dentro, `for venta in ventas[tienda]:`, con un `continue` si la venta es 0. La media, el `print` y los dos `if` van **después** del de dentro, pero todavía dentro del de fuera.',
      ],
      explicacion: [
        ['medias = {}', 'Lo que resume **todas** las tiendas se crea una vez, antes de los bucles.'],
        ['for tienda in ventas:', 'Recorre las claves: "Barcelona", "Girona" y "Lleida".'],
        ['    total = 0', 'Lo de **cada** tienda se reinicia aquí, dentro del primer bucle. Es justo lo contrario que en el ejercicio 10: depende de qué estás sumando.'],
        ['    for venta in ventas[tienda]:', 'El segundo bucle recorre la lista de esa tienda.'],
        ['            continue', 'Día cerrado: ni suma ni cuenta como día. Solo afecta al bucle de dentro.'],
        ['    media = total / dias_abiertos', 'Con la sangría del primer bucle: se hace una vez por tienda. Girona: 2130 / 3 = 710.'],
        ['    if media < objetivo:', 'Dos preguntas independientes, dos `if`: ¿llega al objetivo? y ¿es la mejor hasta ahora?'],
        ['        mejor_media = media', 'Sube el listón y, en la línea siguiente, apunta de quién es.'],
      ],
      errores: [
        'Contar el día cerrado: la media de Girona baja a 532.5 € y la directora mandaría refuerzos a una tienda que cumple.',
        'Crear `total = 0` antes de los dos bucles: Girona empezaría con los 4680 € de Barcelona ya sumados.',
        'Si una tienda cerrara todos los días, `dias_abiertos` sería 0 y la división daría error. Con datos reales, protégela con un `if`, como en el ejercicio 5.',
        'Dar solo la lista de tiendas: Lleida vende 405 € al día, un 42 % menos que el objetivo, y ningún día se acerca a 700. No es una mala racha, y eso es lo que hay que contarle a la directora.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`for x in lista:` da una vuelta **por elemento**. Un texto va letra a letra y un diccionario, clave a clave.',
      '**Contar**: `n += 1` · **Sumar**: `total += x` · **Guardar**: `lista.append(x)`. Se crean (`0`, `[]`) **antes** del bucle.',
      'Con sangría = en cada vuelta. Sin sangría = una vez, al acabar.',
      '`while condición:` repite mientras se cumpla. Dentro, algo tiene que **cambiar** la condición.',
      '`continue` salta a la vuelta siguiente · `break` sale del bucle · `pass` no hace nada.',
      'El mejor: si `x > mejor`, actualiza `mejor` (el valor) **y** el nombre.',
      '`for` dentro de `for`: lo de cada grupo se pone a 0 **dentro** del primero.',
      'Antes de dividir, comprueba que no divides entre 0.',
    ],
    codigo: "total = 0\n\nfor venta in ventas:\n    if venta < 0:\n        continue\n    total += venta\n\nprint('Total:', total)\n\nwhile deuda > 0:\n    deuda -= cuota",
  },

  test: [
    {
      pregunta: 'Tienes la lista `clientes`. ¿Cómo empieza un bucle que pase por todos?',
      opciones: [
        '`for cliente in clientes:`',
        '`for clientes:`',
        '`for cliente in clientes`',
        '`while cliente in clientes:`',
      ],
      correcta: 0,
      explicacion: 'Primero el nombre del elemento, después `in`, la lista y los dos puntos. El `while` no recorre nada: solo comprueba una condición, y `cliente` aún no existe.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "ventas = [10, 20, 30]\n\nfor venta in ventas:\n    total = 0\n    total += venta\n\nprint(total)",
      opciones: ['30', '60', '0', '10, 30 y 60, uno debajo de otro'],
      correcta: 0,
      explicacion: '`total = 0` está dentro del bucle: borra la suma en cada vuelta y solo queda la última venta. Para que salgan 60, tiene que ir antes del `for`.',
    },
    {
      pregunta: '¿Por qué este código no termina nunca?',
      codigoPregunta: "pendientes = 5\n\nwhile pendientes > 0:\n    print('Quedan', pendientes)\n\npendientes -= 1",
      opciones: [
        'Porque `pendientes -= 1` está fuera del bucle',
        'Porque falta un `break`: todo `while` lo necesita',
        'Porque la condición tendría que ser `pendientes < 0`',
        'Porque con números hay que usar `for`',
      ],
      correcta: 0,
      explicacion: 'Sin sangría, la resta va después del bucle y nunca llega a ejecutarse: `pendientes` vale siempre 5. Con 4 espacios delante, el bucle da 5 vueltas y acaba.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "numeros = [4, 0, 7, -1, 9]\n\nfor n in numeros:\n    if n == 0:\n        continue\n    if n < 0:\n        break\n    print(n)",
      opciones: ['4 y 7', '4, 7 y 9', 'Solo 4', '4, 0 y 7'],
      correcta: 0,
      explicacion: 'El 0 se salta con `continue` y sigue con el 7. Al llegar a −1, `break` termina el bucle: el 9 ni se mira.',
    },
    {
      pregunta: 'Quieres saber **cuántos** productos están agotados. ¿Qué línea va en lugar del `pass`?',
      codigoPregunta: "stock = {'Teclado': 14, 'Ratón': 0, 'Monitor': 0}\nagotados = 0\n\nfor producto in stock:\n    if stock[producto] == 0:\n        pass\n\nprint(agotados)",
      opciones: ['`agotados += 1`', '`agotados += stock[producto]`', '`agotados = 1`', '`agotados.append(producto)`'],
      correcta: 0,
      explicacion: 'Para contar se suma 1. Sumar `stock[producto]` sería sumar ceros, y `agotados = 1` se quedaría siempre en 1. `append` es de las listas, y `agotados` es un número. El `pass` solo guardaba el sitio.',
    },
  ],
};
