// Tema PY-3 · Listas, tuplas, diccionarios y None
// `sum()` y `len()` se explican en un bullet.
// Los f-strings y el `%s` se cambian por comas en el print (f-strings, en PY-8).
// El operador `in` (pertenencia) se deja para PY-4.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Casi nunca trabajas con un dato suelto: tienes **muchos** (las temperaturas de la semana, los meses del año, los productos de una compra) o datos **con etiqueta** (el precio de cada producto, los seguidores de cada usuario). Las listas y los diccionarios son la forma de guardarlos juntos, y son la base de las tablas de pandas.',

  explicacion: {
    bullets: [
      '**Lista**: varios datos en orden, entre **corchetes** y separados por comas: `ciudades = [\'Londres\', \'Boston\']`. Puede estar vacía (`[]`) y mezclar tipos.',
      'Las posiciones funcionan como en los textos: `lista[0]` es el primero, `lista[-1]` el último y `lista[1:3]` un trozo (el final no entra).',
      'Una lista **se puede cambiar**: `lista[0] = \'Pedro\'` cambia un elemento, `.append(x)` añade al final, `.remove(x)` quita ese valor y `.extend(otra)` le pega otra lista. `lista1 + lista2` junta dos listas en una nueva.',
      '`sorted(lista)` da una **copia ordenada** (de menor a mayor, o de la A a la Z). `max()` y `min()` dan el mayor y el menor, `sum()` suma todos y `len()` cuenta cuántos hay: la media es `sum(lista) / len(lista)`.',
      '**Tupla**: como una lista, pero entre **paréntesis** y **no se puede cambiar** (es inmutable): ni cambiar, ni añadir, ni quitar. Sus valores se pueden repartir en variables: `ciudad1, ciudad2 = ciudades`.',
      '**Diccionario**: pares **clave → valor** entre **llaves**: `{\'Patata\': 1, \'Arroz\': 1.5}`. Se busca por la clave, no por la posición: `compra[\'Arroz\']` da `1.5`.',
      'Con `dic[\'clave\'] = valor` se **añade** un elemento (si la clave es nueva) o se **cambia** (si ya estaba). `del dic[\'clave\']` lo quita. `.keys()` da las claves y `.values()` los valores.',
      '`None` significa **"nada", sin valor**: no es lo mismo que `0`, `""` o `False`, que sí son datos. Sale, por ejemplo, al guardar `lista.sort()`, que ordena la lista y no devuelve nada.',
      'Con `c = b` no se copia la lista: `c` y `b` son **dos nombres de la misma lista**. Si haces `b.append(4)`, `c` también lo tiene.',
    ],
    sintaxis: [
      { codigo: "meses = ['Enero', 'Febrero', 'Marzo']", nota: 'Una lista: entre corchetes.' },
      { codigo: "meses.append('Abril')", nota: 'Añade un elemento al final de la lista.' },
      { codigo: 'print(meses[-1])', nota: 'El último elemento: Abril.' },
      { codigo: "ciudades = ('Roma', 'Milán')", nota: 'Una tupla: entre paréntesis. No se puede cambiar.' },
      { codigo: "compra = {'Patata': 1, 'Arroz': 1.5}", nota: 'Un diccionario: entre llaves, clave: valor.' },
      { codigo: "compra['Pizza'] = 3", nota: 'Añade la clave Pizza con el valor 3 (o lo cambia si ya estaba).' },
      { codigo: "print(compra['Arroz'])", nota: 'El valor de la clave Arroz: 1.5.' },
      { codigo: 'resultado = None', nota: 'Una variable que todavía no tiene ningún valor.' },
    ],
    operadoresTitulo: 'Lista, tupla y diccionario',
    operadoresColumnas: ['Cómo se escribe', 'Qué es'],
    operadores: [
      { op: '[1, 2, 3]', significa: 'lista: en orden y se puede cambiar', ejemplo: "temperaturas = [22.5, 24.1, 19.8]" },
      { op: '(1, 2, 3)', significa: 'tupla: en orden y NO se puede cambiar', ejemplo: "ciudades = ('Roma', 'Milán')" },
      { op: "{'a': 1}", significa: 'diccionario: cada clave con su valor', ejemplo: "platos = {'Paella': 10, 'Tortilla': 7}" },
      { op: 'lista[0] · lista[-1]', significa: 'el primero · el último', ejemplo: "['Londres', 'Boston', 'Roma'][-1] → 'Roma'" },
      { op: "dic['clave']", significa: 'el valor de esa clave', ejemplo: "platos['Paella'] → 10" },
      { op: 'sorted · max · min · sum · len', significa: 'ordenar, mayor, menor, suma y cuántos hay', ejemplo: 'len([15, 3, 45]) → 3' },
    ],
    ejemplos: [
      {
        titulo: 'Una lista que crece y se ordena',
        codigo: "# Una lista de textos\nciudades = ['Londres', 'Boston']\n\n# Añadimos dos ciudades al final\nciudades.append('Roma')\nciudades.append('Paris')\nprint(ciudades)\n\n# El primero y el último\nprint(ciudades[0])\nprint(ciudades[-1])\n\n# Una copia ordenada de la A a la Z\nprint(sorted(ciudades))",
        comentarios: [
          '`ciudades.append(\'Roma\')`: el método va **detrás** de la lista, con un punto. Cada `append` añade un elemento al final.',
          '`ciudades[0]` es Londres y `ciudades[-1]`, el último, Paris.',
          '`sorted(ciudades)` da la lista ordenada alfabéticamente, pero **no cambia** `ciudades`: si después haces `print(ciudades)`, sigue en el orden de antes.',
        ],
        minireto: {
          pregunta: 'Añade `ciudades.remove(\'Boston\')` antes del último `print` y ejecuta. ¿Qué lista ordenada sale ahora?',
          respuesta: "`['Londres', 'Paris', 'Roma']`. `remove` quita el elemento con **ese valor**, esté donde esté.",
        },
      },
      {
        titulo: 'Un diccionario de la compra',
        codigo: "# Cada producto (clave) con su precio (valor)\ncompra = {'Patata': 1, 'Arroz': 1.5, 'Caviar': 50}\n\n# Buscamos el precio por el nombre\nprint(compra['Arroz'])\n\n# Añadimos un producto y cambiamos otro\ncompra['Pizza'] = 3\ncompra['Caviar'] = 45\n\n# Quitamos uno\ndel compra['Patata']\n\nprint(compra)\nprint(compra.keys())",
        comentarios: [
          "`compra['Arroz']`: se busca por la **clave**, no por la posición. Da `1.5`.",
          "`compra['Pizza'] = 3`: Pizza no estaba, así que se **añade**. `compra['Caviar'] = 45`: Caviar ya estaba, así que se **cambia** su valor.",
          "`del compra['Patata']` quita ese elemento.",
          "`.keys()` da las claves: `dict_keys(['Arroz', 'Caviar', 'Pizza'])`.",
        ],
        minireto: {
          pregunta: "Cambia `print(compra['Arroz'])` por `print(compra['arroz'])`, en minúscula. ¿Qué pasa?",
          respuesta: 'Da error (`KeyError`): la clave `arroz` no existe. Las mayúsculas cuentan, igual que en los nombres de variables.',
        },
      },
      {
        titulo: 'Una tupla no se puede cambiar',
        codigo: "ciudades = ('Roma', 'Milán')\n\n# Repartimos los dos valores en dos variables\nciudad1, ciudad2 = ciudades\nprint(ciudad1)\nprint(ciudad2)\n\n# Esto daría error: las tuplas no se cambian\n# ciudades[1] = 'Turín'",
        comentarios: [
          '`ciudad1, ciudad2 = ciudades`: cada variable de la izquierda se queda con un valor de la tupla, en orden. Hace falta una variable por valor.',
          'La última línea está comentada porque da error: una tupla, una vez creada, no se puede cambiar.',
        ],
        minireto: {
          pregunta: 'Quita el `#` de la última línea y ejecuta. ¿Qué dice el error? ¿Cómo lo arreglarías si de verdad necesitas cambiarla?',
          respuesta: 'Que las tuplas no se pueden modificar. Si necesitas cambiar los valores, usa una **lista**: los mismos datos entre corchetes en lugar de paréntesis.',
        },
      },
      {
        titulo: 'Dos nombres para la misma lista',
        codigo: "b = [1, 2, 3]\nc = b\n\nb.append(4)\n\nprint('b:', b)\nprint('c:', c)",
        comentarios: [
          '`c = b` no hace una copia: `c` es **otro nombre** para la misma lista.',
          'Por eso, al añadir el 4 a `b`, también aparece en `c`: las dos líneas muestran `[1, 2, 3, 4]`.',
        ],
        minireto: {
          pregunta: 'Cambia `c = b` por `c = sorted(b)` y ejecuta. ¿Qué muestra ahora `c`?',
          respuesta: '`[1, 2, 3]`. `sorted()` crea una lista **nueva**, así que el `append` de `b` ya no le afecta.',
        },
      },
    ],
    erroresTipicos: [
      'Pensar que el primero es `lista[1]`: se empieza a contar en **0**.',
      'Guardar el resultado de `.sort()` o de `.append()` (`lista = lista.sort()`): esos métodos cambian la lista y devuelven `None`, así que pierdes la lista.',
      'Intentar cambiar una tupla (`tupla[0] = 5` o `tupla.append(5)`): da error. Si hay que cambiarla, es una lista.',
      'Buscar en un diccionario una clave mal escrita: `compra[\'arroz\']` no es lo mismo que `compra[\'Arroz\']` (`KeyError`).',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulos "Listas", "Tuplas" y "Diccionarios")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=6933s',
      duracion: '34 min (de 1:55:33 a 2:29:29) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Tres capítulos seguidos: "Listas" (1:55:33), "Tuplas" (2:13:42) y "Diccionarios" (2:20:26). Es el mismo curso de los temas 1 y 2.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: '¿Qué muestra este código?',
      codigo: "ciudades = ['Londres', 'Boston', 'Paris', 'Roma']\nprint(ciudades[-2])\nprint(ciudades[1:3])",
      opciones: [
        { texto: "`Paris` y, debajo, `['Boston', 'Paris']`", porque: "`-2` es el penúltimo: Paris. `[1:3]` saca las posiciones 1 y 2 (la 3 no entra): Boston y Paris." },
        { texto: "`Boston` y, debajo, `['Boston', 'Paris', 'Roma']`", porque: 'Los números negativos cuentan desde el final: `-1` es Roma y `-2`, Paris. Y en `[1:3]` la posición 3 no entra.' },
        { texto: "`Paris` y, debajo, `['Londres', 'Boston', 'Paris']`", porque: 'Se empieza a contar en 0: la posición 1 es Boston, no Londres.' },
        { texto: 'Un error, porque no existe la posición -2', porque: 'Los números negativos sí valen: cuentan desde el final de la lista.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una frutería apunta cada mañana el precio por kilo de cada fruta (por ejemplo, la cereza está a 7.5). ¿Qué tipo de variable es el más adecuado para guardar todas las frutas con su precio?',
      opciones: [
        { texto: 'Un diccionario: `{\'Cereza\': 7.5, …}`', porque: 'Cada fruta (la **clave**) va con su precio (el **valor**), y puedes buscar el precio por el nombre de la fruta: `frutas[\'Cereza\']`.' },
        { texto: 'Una lista: `[\'Cereza\', 7.5, …]`', porque: 'Se puede, pero los nombres y los precios quedan mezclados, y para encontrar el precio de una fruta hay que saber en qué posición está.' },
        { texto: 'Una tupla: `(\'Cereza\', 7.5, …)`', porque: 'Tiene el mismo problema que la lista y, además, no se puede cambiar: no podrías añadir una fruta nueva.' },
        { texto: 'Un texto: `"Cereza 7.5, …"`', porque: 'Todo junto en un texto no se puede consultar ni calcular: el precio no sería un número.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      enunciado: 'Completa con el método o la función que toca en cada línea: **añadir** Paris al final, **quitar** Boston, sacar una **copia ordenada** y contar **cuántas** ciudades quedan.',
      plantilla: "ciudades = ['Londres', 'Boston', 'Roma']\n\nciudades.[[append]]('Paris')\nciudades.[[remove]]('Boston')\n\nordenadas = [[sorted]](ciudades)\nprint(ordenadas)\nprint([[len]](ciudades))",
      solucion: "ciudades = ['Londres', 'Boston', 'Roma']\n\nciudades.append('Paris')\nciudades.remove('Boston')\n\nordenadas = sorted(ciudades)\nprint(ordenadas)\nprint(len(ciudades))",
      salida: "['Londres', 'Paris', 'Roma']\n3",
      pistas: [
        'Los dos primeros son **métodos** (van detrás de la lista, con un punto); los dos últimos son **funciones** (la lista va dentro de los paréntesis).',
        '`append` · `remove` · `sorted` · `len`.',
      ],
      explicacion: [
        ["ciudades = ['Londres', 'Boston', 'Roma']", 'Una lista con tres ciudades.'],
        ["ciudades.append('Paris')", 'Añade Paris al final: ya son cuatro.'],
        ["ciudades.remove('Boston')", 'Quita Boston: quedan Londres, Roma y Paris.'],
        ['ordenadas = sorted(ciudades)', 'Una copia ordenada de la A a la Z. `ciudades` no cambia.'],
        ['print(ordenadas)', "Muestra `['Londres', 'Paris', 'Roma']`."],
        ['print(len(ciudades))', '`len()` cuenta los elementos: 3.'],
      ],
      errores: ['Escribir `ciudades.sorted()`: `sorted` es una función, y la lista va dentro: `sorted(ciudades)`.'],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      enunciado: 'Un centro cultural prepara su semana. Crea una lista `dias` con los siete días: empieza por `"Lunes"` y acaba en `"Domingo"` (con mayúscula y sin tildes). Crea también un diccionario `aforo` con sus cuatro salas y las personas que caben: Teatro (80), Taller (15), Terraza (120) y Biblioteca (45). Al final, muestra el **último día** de la lista (usa una posición negativa) y el aforo de la **Biblioteca**.',
      salida: 'Domingo\n45',
      solucion: '# Los siete días, en orden\ndias = ["Lunes", "Martes", "Miercoles", "Jueves",\n        "Viernes", "Sabado", "Domingo"]\n\n# Cada sala con las personas que caben\naforo = {"Teatro": 80,\n         "Taller": 15,\n         "Terraza": 120,\n         "Biblioteca": 45}\n\nprint(dias[-1])\nprint(aforo["Biblioteca"])',
      pruebas: [
        ['dias == ["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado", "Domingo"]', '`dias` tiene que tener los siete días en orden, con mayúscula y sin tildes, entre corchetes.'],
        ['aforo == {"Teatro": 80, "Taller": 15, "Terraza": 120, "Biblioteca": 45}', '`aforo` tiene que ser un diccionario (entre llaves) con las cuatro salas como claves y su aforo como valores (números, sin comillas).'],
        ["'Domingo' not in ''.join(l for l in _codigo.splitlines() if 'print' in l)", 'Muestra el último día con su posición (`dias[-1]`), no escribiendo "Domingo" en el `print`.'],
      ],
      pistas: [
        'La lista va entre corchetes, con cada día entre comillas. El diccionario, entre llaves, con `"sala": personas`.',
        'El último elemento es `dias[-1]`. En un diccionario se busca por la clave: `aforo["Biblioteca"]`.',
      ],
      explicacion: [
        ['dias = ["Lunes", "Martes", "Miercoles", "Jueves",', 'Una lista de textos. Se puede partir en varias líneas mientras el corchete siga abierto.'],
        ['        "Viernes", "Sabado", "Domingo"]', 'Aquí se cierra el corchete: siete días.'],
        ['aforo = {"Teatro": 80,', 'Un diccionario: cada clave (el nombre) con dos puntos y su valor (las personas que caben).'],
        ['         "Biblioteca": 45}', 'Cuatro pares clave: valor, separados por comas.'],
        ['print(dias[-1])', 'El último de la lista: Domingo.'],
        ['print(aforo["Biblioteca"])', 'El valor de la clave "Biblioteca": 45.'],
      ],
      errores: [
        'Escribir el aforo entre comillas (`"Biblioteca": "45"`): así son textos, no números.',
        'Usar `dias[7]` para el último: con siete días, las posiciones van de la 0 a la 6.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      enunciado: 'Una peluquería apunta los minutos que ha esperado cada cliente: `espera = [18, 5, 42, 63, 9]`. Guarda en `ordenada` la lista ordenada de menor a mayor, y en `maximo` y `minimo` la espera más larga y la más corta. Muéstralo así:',
      salida: '[5, 9, 18, 42, 63]\nMáximo: 63\nMínimo: 5',
      codigoInicial: 'espera = [18, 5, 42, 63, 9]\n\n',
      solucion: 'espera = [18, 5, 42, 63, 9]\n\n# Una copia ordenada, el mayor y el menor\nordenada = sorted(espera)\nmaximo = max(espera)\nminimo = min(espera)\n\nprint(ordenada)\nprint("Máximo:", maximo)\nprint("Mínimo:", minimo)',
      pruebas: [
        ['ordenada == [5, 9, 18, 42, 63]', '`ordenada` tiene que ser la lista ordenada: `sorted(espera)`.'],
        ['maximo == 63 and minimo == 5', '`maximo` y `minimo` se calculan con `max(espera)` y `min(espera)`.'],
        ["'63' not in _codigo.replace('18, 5, 42, 63, 9', '')", 'Calcula el máximo con `max()` en lugar de escribirlo a mano.'],
      ],
      pistas: [
        'Hay una función para cada cosa: una que ordena, una que da el mayor y una que da el menor.',
        '`sorted(espera)`, `max(espera)` y `min(espera)`. En el `print`, el texto y la variable separados por una coma.',
      ],
      explicacion: [
        ['espera = [18, 5, 42, 63, 9]', 'La lista del enunciado.'],
        ['ordenada = sorted(espera)', 'Una lista nueva, ordenada de menor a mayor. `espera` se queda como estaba.'],
        ['maximo = max(espera)', 'El mayor: 63.'],
        ['minimo = min(espera)', 'El menor: 5.'],
        ['print(ordenada)', 'Muestra la lista entera, con sus corchetes.'],
        ['print("Máximo:", maximo)', 'El texto y el valor, separados por una coma.'],
      ],
      errores: [
        'Escribir `ordenada = espera.sort()`: `.sort()` ordena `espera` pero no devuelve nada, y `ordenada` vale `None`.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Un colegio pesa el papel que recicla cada semana, en kilos:\n`kilos = [12.5, 14.1, 9.8, 17.2, 11.4, 15.6, 13.9]`',
      enunciado: 'Calcula y guarda en variables la semana de más kilos (`maximo`), la de menos (`minimo`), la **media** (`media`: la suma de todas entre cuántas hay) y la **diferencia** entre el máximo y el mínimo (`diferencia`). Muestra cada una en su línea, como en la salida esperada.',
      salida: 'Máximo: 17.2\nMínimo: 9.8\nMedia: 13.5\nDiferencia: 7.399999999999999',
      codigoInicial: 'kilos = [12.5, 14.1, 9.8, 17.2, 11.4, 15.6, 13.9]\n\n',
      solucion: 'kilos = [12.5, 14.1, 9.8, 17.2, 11.4, 15.6, 13.9]\n\nmaximo = max(kilos)\nminimo = min(kilos)\n\n# La media: la suma entre el número de semanas\nmedia = sum(kilos) / len(kilos)\ndiferencia = maximo - minimo\n\nprint("Máximo:", maximo)\nprint("Mínimo:", minimo)\nprint("Media:", media)\nprint("Diferencia:", diferencia)',
      pruebas: [
        ['maximo == 17.2 and minimo == 9.8', '`maximo` y `minimo`, con `max()` y `min()`.'],
        ['abs(media - 13.5) < 1e-9', 'La media es la suma de todas (`sum`) entre cuántas hay (`len`): 94.5 / 7.'],
        ['abs(diferencia - 7.4) < 1e-9', '`diferencia` es el máximo menos el mínimo.'],
        ["'13.5' not in _codigo and '/ 7' not in _codigo and '/7' not in _codigo", 'Calcula la media con `sum()` y `len()`, sin escribir el número de semanas a mano: así sirve aunque la lista cambie.'],
      ],
      pistas: [
        'Para la media necesitas dos cosas: la suma de todos los kilos y cuántas semanas hay. Las dos tienen su función.',
        '`media = sum(kilos) / len(kilos)` y `diferencia = maximo - minimo`.',
      ],
      explicacion: [
        ['maximo = max(kilos)', 'La semana de más: 17.2.'],
        ['minimo = min(kilos)', 'La semana de menos: 9.8.'],
        ['media = sum(kilos) / len(kilos)', '`sum` suma las siete (94.5) y `len` cuenta cuántas hay (7): 94.5 / 7 = 13.5.'],
        ['diferencia = maximo - minimo', '17.2 − 9.8. Sale `7.399999999999999` en lugar de 7.4: el ordenador guarda los decimales con una precisión limitada y a veces se nota en el último dígito. Es normal, no es un error tuyo.'],
        ['print("Media:", media)', 'Cada resultado en su `print`, con su texto delante.'],
      ],
      errores: [
        'Dividir entre 7 a mano: funciona con esta lista, pero si añades una semana la media sale mal. Con `len()` siempre cuadra.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      enunciado: 'Un bar guarda su carta con los precios. Crea un diccionario `carta` con estos platos: Tortilla 7.5, Croquetas 9 y Paella 14. En verano se suma el Gazpacho, a 6.5: **añádelo** al diccionario. Por último, muestra el precio de las Croquetas y el del Gazpacho así:',
      salida: 'Croquetas: 9\nGazpacho: 6.5',
      solucion: '# Cada plato (clave) con su precio (valor)\ncarta = {"Tortilla": 7.5,\n          "Croquetas": 9,\n          "Paella": 14}\n\n# El plato del verano\ncarta["Gazpacho"] = 6.5\n\nprint("Croquetas:", carta["Croquetas"])\nprint("Gazpacho:", carta["Gazpacho"])',
      tambienValen: [
        'carta = {"Tortilla": 7.5, "Croquetas": 9, "Paella": 14}\ncarta["Gazpacho"] = 6.5\nprint("Croquetas: " + str(carta["Croquetas"]))\nprint("Gazpacho: " + str(carta["Gazpacho"]))',
      ],
      pruebas: [
        ['carta == {"Tortilla": 7.5, "Croquetas": 9, "Paella": 14, "Gazpacho": 6.5}', '`carta` tiene que acabar con los cuatro platos y sus precios (números, sin comillas). Los platos, escritos igual que en el enunciado.'],
        ["_codigo.count('Gazpacho\": 6.5') == 0 and _codigo.count(\"Gazpacho': 6.5\") == 0", 'Crea el diccionario con los tres primeros platos y **añade** el cuarto después, con `carta["Gazpacho"] = 6.5`.'],
      ],
      pistas: [
        'Primero el diccionario con los tres platos, entre llaves. Para añadir uno nuevo no hace falta ningún método: se asigna a una clave nueva.',
        '`carta["Gazpacho"] = 6.5`. Para leer un precio: `carta["Croquetas"]`.',
      ],
      explicacion: [
        ['carta = {"Tortilla": 7.5,', 'El diccionario: el plato es la clave y el precio, el valor.'],
        ['          "Paella": 14}', 'Tres platos para empezar.'],
        ['carta["Gazpacho"] = 6.5', 'La clave no existía, así que se añade. Si ya existiera, se cambiaría su precio.'],
        ['print("Croquetas:", carta["Croquetas"])', 'Se busca el precio por el plato: 9.'],
        ['print("Gazpacho:", carta["Gazpacho"])', 'El precio del plato nuevo: 6.5.'],
      ],
      errores: [
        'Usar `carta.append(…)`: los diccionarios no tienen `append`. Se añade con `carta["clave"] = valor`.',
        'Escribir el plato distinto al leerlo (`carta["croquetas"]`): es otra clave y da `KeyError`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una web de casas rurales guarda cada casa en un diccionario:\n`casa = {"nombre": "Can Roure", "plazas": 14, "pueblo": "Olot", "precio": 240}`',
      enunciado: 'Muestra en **una sola línea** el mensaje de la salida esperada, sacando cada dato del diccionario (sin escribir "Can Roure", 14, "Olot" ni 240 en el `print`).',
      salida: 'La casa Can Roure cuesta 240 euros por noche. Está en Olot y tiene 14 plazas.',
      codigoInicial: 'casa = {"nombre": "Can Roure", "plazas": 14, "pueblo": "Olot", "precio": 240}\n\n',
      solucion: 'casa = {"nombre": "Can Roure", "plazas": 14, "pueblo": "Olot", "precio": 240}\n\n# Cada dato sale de su clave\nprint("La casa", casa["nombre"], "cuesta", casa["precio"], "euros por noche. Está en",\n      casa["pueblo"], "y tiene", casa["plazas"], "plazas.")',
      tambienValen: [
        'casa = {"nombre": "Can Roure", "plazas": 14, "pueblo": "Olot", "precio": 240}\nprint("La casa " + casa["nombre"] + " cuesta " + str(casa["precio"]) + " euros por noche. Está en " + casa["pueblo"] + " y tiene " + str(casa["plazas"]) + " plazas.")',
      ],
      pruebas: [
        ["not any(x in ''.join(l for l in _codigo.splitlines() if 'print' in l or l.startswith(' ')) for x in ['Can Roure', '14', 'Olot', '240'])", 'Saca cada dato del diccionario (`casa["nombre"]`…) en lugar de escribirlo en el `print`: así el mismo código sirve para cualquier casa.'],
      ],
      pistas: [
        'Cada dato se lee con su clave: `casa["nombre"]`, `casa["plazas"]`…',
        'En el `print`, alterna trozos de texto y datos separados por comas: `print("La casa", casa["nombre"], "cuesta", …)`. La coma ya pone un espacio entre trozo y trozo.',
      ],
      explicacion: [
        ['casa = {"nombre": "Can Roure", "plazas": 14, "pueblo": "Olot", "precio": 240}', 'El diccionario del enunciado: cuatro claves con su valor.'],
        ['print("La casa", casa["nombre"], "cuesta", casa["precio"], "euros por noche. Está en",', 'Cada dato sale de su clave. Las comas separan los trozos y ponen un espacio entre ellos.'],
        ['      casa["pueblo"], "y tiene", casa["plazas"], "plazas.")', 'El `print` sigue en la línea de abajo porque el paréntesis está abierto. El punto final va pegado a "plazas".'],
      ],
      errores: [
        'Juntar con `+` sin convertir: `" y tiene " + casa["plazas"]` da error, porque las plazas son un número. Hay que usar `str()` o comas.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      enunciado: 'Este código tendría que ordenar las notas de menor a mayor y mostrar la más alta, pero sale `None` y después un error. Ejecútalo, lee el mensaje y corrígelo.',
      codigoConError: 'notas = [7.5, 9, 6, 8.5]\n\n# Ordenamos las notas\nnotas = notas.sort()\n\nprint("Ordenadas:", notas)\nprint("La más alta:", notas[-1])',
      solucion: 'notas = [7.5, 9, 6, 8.5]\n\n# Ordenamos las notas\nnotas.sort()\n\nprint("Ordenadas:", notas)\nprint("La más alta:", notas[-1])',
      tambienValen: [
        'notas = [7.5, 9, 6, 8.5]\nnotas = sorted(notas)\nprint("Ordenadas:", notas)\nprint("La más alta:", notas[-1])',
      ],
      salida: 'Ordenadas: [6, 7.5, 8.5, 9]\nLa más alta: 9',
      pruebas: [
        ['notas == [6, 7.5, 8.5, 9]', '`notas` tiene que acabar siendo la lista ordenada, no `None`.'],
      ],
      pistas: [
        '`notas.sort()` ordena la lista **directamente**. ¿Qué guarda entonces `notas = notas.sort()`?',
        'Deja solo `notas.sort()`, sin `notas =`. (O usa `notas = sorted(notas)`, que sí devuelve la lista ordenada.)',
      ],
      explicacion: [
        ['notas = [7.5, 9, 6, 8.5]', 'La lista de notas, desordenada.'],
        ['notas.sort()', '`.sort()` ordena la lista misma y no devuelve nada (`None`). Antes, `notas = notas.sort()` guardaba ese `None` en `notas`, y la lista se perdía.'],
        ['print("Ordenadas:", notas)', 'Ahora sí muestra `[6, 7.5, 8.5, 9]`.'],
        ['print("La más alta:", notas[-1])', 'El último de la lista ordenada es el más alto: 9. Antes daba error porque `None` no tiene posiciones.'],
      ],
      errores: [
        'Cambiar `notas[-1]` por `max(notas)` y dejar la línea del `sort`: el error cambia, pero `notas` sigue valiendo `None`.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      enunciado: 'Una tienda guarda los precios de cuatro productos. El código tendría que **doblar el último precio** y **añadir uno de 15** al final, pero da error. Ejecútalo, lee el mensaje y corrígelo cambiando lo mínimo.',
      codigoConError: 'precios = (12, 8, 20, 5)\n\n# Doblamos el último precio\nprecios[-1] = 2 * precios[-1]\n\n# Añadimos un precio más\nprecios.append(15)\n\nprint(precios)',
      solucion: 'precios = [12, 8, 20, 5]\n\n# Doblamos el último precio\nprecios[-1] = 2 * precios[-1]\n\n# Añadimos un precio más\nprecios.append(15)\n\nprint(precios)',
      salida: '[12, 8, 20, 10, 15]',
      pruebas: [
        ['precios == [12, 8, 20, 10, 15]', '`precios` tiene que acabar como `[12, 8, 20, 10, 15]`.'],
      ],
      pistas: [
        'Fíjate en cómo se crea `precios`: ¿con corchetes o con paréntesis? ¿Qué tipo de dato es?',
        'Una tupla no se puede cambiar. Cambia los paréntesis de la primera línea por corchetes para que sea una lista.',
      ],
      explicacion: [
        ['precios = [12, 8, 20, 5]', 'Con corchetes es una **lista**, que sí se puede cambiar. Con paréntesis era una tupla, que no.'],
        ['precios[-1] = 2 * precios[-1]', 'El último (5) pasa a ser 10.'],
        ['precios.append(15)', 'Añade el 15 al final. Las tuplas no tienen `append`, porque no se les pueden añadir elementos.'],
        ['print(precios)', 'Muestra `[12, 8, 20, 10, 15]`.'],
      ],
      errores: [
        'Quitar las líneas que cambian `precios`: ya no da error, pero no hace lo que se pide.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un autobús turístico da vueltas a la ciudad: después de la última parada vuelve a la primera. La empresa quiere dividir el recorrido en cuatro zonas de tres paradas. Tienes la lista `paradas`, en orden (del Puerto al Faro).',
      enunciado: 'Crea las listas `centro` (Catedral, Museo y Teatro), `norte` (Parque, Estadio y Hospital), `este` (Estación, Campus y Playa) y `mar` (**Faro, Puerto y Mercado**, en este orden) **sacando las paradas de la lista con posiciones y trozos**, sin escribirlas a mano. Muéstralas como en la salida esperada.',
      salida: "Centro: ['Catedral', 'Museo', 'Teatro']\nNorte: ['Parque', 'Estadio', 'Hospital']\nEste: ['Estación', 'Campus', 'Playa']\nMar: ['Faro', 'Puerto', 'Mercado']",
      codigoInicial: 'paradas = ["Puerto", "Mercado", "Catedral", "Museo", "Teatro", "Parque",\n           "Estadio", "Hospital", "Estación", "Campus", "Playa", "Faro"]\n\n',
      solucion: 'paradas = ["Puerto", "Mercado", "Catedral", "Museo", "Teatro", "Parque",\n           "Estadio", "Hospital", "Estación", "Campus", "Playa", "Faro"]\n\n# Tres paradas seguidas: un trozo de la lista\ncentro = paradas[2:5]\nnorte = paradas[5:8]\neste = paradas[8:11]\n\n# La zona del mar no es seguida: la última parada más las dos primeras\nmar = [paradas[-1]] + paradas[0:2]\n\nprint("Centro:", centro)\nprint("Norte:", norte)\nprint("Este:", este)\nprint("Mar:", mar)',
      tambienValen: [
        'paradas = ["Puerto", "Mercado", "Catedral", "Museo", "Teatro", "Parque", "Estadio", "Hospital", "Estación", "Campus", "Playa", "Faro"]\ncentro = paradas[2:5]\nnorte = paradas[5:8]\neste = paradas[8:11]\nmar = [paradas[11]]\nmar.extend(paradas[:2])\nprint("Centro:", centro)\nprint("Norte:", norte)\nprint("Este:", este)\nprint("Mar:", mar)',
      ],
      pruebas: [
        ["centro == ['Catedral', 'Museo', 'Teatro'] and norte == ['Parque', 'Estadio', 'Hospital'] and este == ['Estación', 'Campus', 'Playa']", 'Centro, norte y este son tres paradas seguidas: un trozo de la lista cada una (`paradas[2:5]`…).'],
        ["mar == ['Faro', 'Puerto', 'Mercado']", '`mar` tiene que ser `[\'Faro\', \'Puerto\', \'Mercado\']`, en este orden. El Faro es la última de la lista, y el Puerto y el Mercado, las dos primeras.'],
        ["_codigo.count('Catedral') + _codigo.count('Faro') == 2", 'Saca las paradas de la lista `paradas` con posiciones y trozos, sin volver a escribirlas.'],
      ],
      pistas: [
        'El centro empieza en la Catedral, que está en la posición 2. Recuerda que en `[inicio:fin]` el final no entra.',
        'El mar no son paradas seguidas: junta dos listas con `+`. Una con el Faro solo (`[paradas[-1]]`, entre corchetes para que sea una lista) y otra con las dos primeras (`paradas[0:2]`).',
      ],
      explicacion: [
        ['centro = paradas[2:5]', 'Posiciones 2, 3 y 4: Catedral, Museo y Teatro (la 5 no entra).'],
        ['norte = paradas[5:8]', 'Parque, Estadio y Hospital.'],
        ['este = paradas[8:11]', 'Estación, Campus y Playa.'],
        ['mar = [paradas[-1]] + paradas[0:2]', '`paradas[-1]` es "Faro" (un texto); entre corchetes se convierte en una lista de un elemento. Con `+` se junta con `[\'Puerto\', \'Mercado\']`.'],
        ['print("Mar:", mar)', 'Muestra `[\'Faro\', \'Puerto\', \'Mercado\']`.'],
      ],
      errores: [
        'Escribir `paradas[-1] + paradas[0:2]`, sin corchetes alrededor del primero: es un texto más una lista, y da error.',
        'Usar `paradas[11:2]`: un trozo no "da la vuelta" al final de la lista. Sale una lista vacía.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Un hospital guarda en un diccionario quién está de guardia. Cada clave es un puesto (`"J"` para la jefa y de `"1"` a `"4"`, como textos) y el valor, el nombre:\n`guardia = {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Joan Ferrer"}`',
      enunciado: 'El número 4 está enfermo: hay que **quitarlo** de la guardia. Después, **Vera Ponce** ocupa el puesto `"4"`. Haz los dos cambios en el diccionario y muestra el nombre de la **jefa** y la **lista de los cinco nombres**, como en la salida esperada.',
      salida: "Jefa: Berta Soler\nDe guardia: ['Berta Soler', 'Omar Rius', 'Ivet Costa', 'Hugo Pardo', 'Vera Ponce']",
      codigoInicial: 'guardia = {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Joan Ferrer"}\n\n',
      solucion: 'guardia = {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Joan Ferrer"}\n\n# Quitamos al número 4\ndel guardia["4"]\n\n# Otra persona ocupa su puesto\nguardia["4"] = "Vera Ponce"\n\nprint("Jefa:", guardia["J"])\nprint("De guardia:", list(guardia.values()))',
      tambienValen: [
        'guardia = {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Joan Ferrer"}\nguardia.pop("4")\nguardia["4"] = "Vera Ponce"\nprint("Jefa:", guardia["J"])\nprint("De guardia:", list(guardia.values()))',
        'guardia = {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Joan Ferrer"}\nguardia["4"] = "Vera Ponce"\nprint("Jefa:", guardia["J"])\nprint("De guardia:", list(guardia.values()))',
      ],
      pruebas: [
        ['guardia == {"J": "Berta Soler", "1": "Omar Rius", "2": "Ivet Costa", "3": "Hugo Pardo", "4": "Vera Ponce"}', 'Al final, en la clave `"4"` tiene que estar Vera Ponce, y Joan Ferrer ya no tiene que estar. Las claves son textos: `"4"`, con comillas.'],
        ["'Berta Soler' not in ''.join(l for l in _codigo.splitlines() if 'print' in l)", 'Saca la jefa del diccionario (`guardia["J"]`) en lugar de escribirla en el `print`.'],
      ],
      pistas: [
        'Para quitar un elemento: `del guardia["4"]`. Para añadirlo: `guardia["4"] = …`. ¡Las claves son textos!',
        'La jefa es `guardia["J"]`. `guardia.values()` da los nombres; con `list(…)` delante se ven como una lista normal.',
      ],
      explicacion: [
        ['del guardia["4"]', 'Quita la clave `"4"` y su valor (Joan Ferrer). `guardia.pop("4")` hace lo mismo.'],
        ['guardia["4"] = "Vera Ponce"', 'La clave `"4"` ya no existe, así que se añade con la persona nueva. (Asignar directamente a `"4"` también funcionaría: cambiaría el valor.)'],
        ['print("Jefa:", guardia["J"])', 'El valor de la clave `"J"`.'],
        ['print("De guardia:", list(guardia.values()))', '`.values()` da los cinco nombres y `list()` los convierte en una lista: sin él saldría `dict_values([…])`.'],
      ],
      errores: [
        'Escribir `del guardia[4]`, sin comillas: la clave es el texto `"4"`, no el número 4, y da `KeyError`.',
        'Olvidar `list()`: sale `dict_values([...])` en lugar de la lista.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Lista `[ ]`: en orden y se puede cambiar. Tupla `( )`: en orden y NO se puede cambiar. Diccionario `{clave: valor}`: se busca por la clave.',
      'Posiciones desde **0**: `lista[0]` el primero, `lista[-1]` el último, `lista[1:3]` un trozo (el final no entra).',
      '`.append(x)` añade al final · `.remove(x)` quita ese valor · `.extend(otra)` pega otra lista · `lista1 + lista2` las junta.',
      '`sorted(lista)` copia ordenada · `max` · `min` · `sum` · `len` · media = `sum(l) / len(l)`.',
      '`.sort()` ordena la lista misma y devuelve `None`: nunca `lista = lista.sort()`.',
      "`dic['clave']` lee · `dic['clave'] = valor` añade o cambia · `del dic['clave']` quita · `.keys()` y `.values()`.",
      '`None` = sin valor. No es `0`, ni `""`, ni `False`.',
      '`c = b` no copia: son dos nombres de la misma lista.',
    ],
    codigo: "temperaturas = [22.5, 24.1, 19.8]\ntemperaturas.append(27.2)\nmedia = sum(temperaturas) / len(temperaturas)\n\ncompra = {'Patata': 1, 'Arroz': 1.5}\ncompra['Pizza'] = 3\nprint(compra['Arroz'])",
  },

  test: [
    {
      pregunta: '¿En qué se diferencian una lista y una tupla?',
      opciones: [
        'La tupla no se puede cambiar después de crearla; la lista, sí',
        'La lista no puede mezclar tipos de datos; la tupla, sí',
        'La tupla no tiene orden; la lista, sí',
        'Son iguales: solo cambian los corchetes por paréntesis',
      ],
      correcta: 0,
      explicacion: 'Las dos guardan varios datos en orden y pueden mezclar tipos. La diferencia es que la tupla es **inmutable**: no se le puede cambiar, añadir ni quitar nada.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "b = [1, 2, 3]\nc = b\nb.append(4)\nprint(c)",
      opciones: ['[1, 2, 3, 4]', '[1, 2, 3]', '[4]', 'Un error, porque c no tiene append'],
      correcta: 0,
      explicacion: '`c = b` no copia la lista: `c` y `b` son dos nombres de la **misma** lista. Al añadir el 4 a través de `b`, `c` también lo ve.',
    },
    {
      pregunta: "Con `compra = {'Patata': 1, 'Arroz': 1.5}`, ¿qué hace `compra['Arroz'] = 2`?",
      opciones: [
        'Cambia el precio del Arroz a 2',
        'Añade otro Arroz con precio 2 (quedan dos)',
        'Da error, porque Arroz ya existe',
        'Cambia el segundo elemento del diccionario',
      ],
      correcta: 0,
      explicacion: 'En un diccionario cada clave es única. Si la clave ya está, se **cambia** su valor; si no está, se **añade**.',
    },
    {
      pregunta: '¿Qué vale `notas` después de ejecutar esto?',
      codigoPregunta: 'notas = [9, 6, 8]\nnotas = notas.sort()',
      opciones: ['None', '[6, 8, 9]', '[9, 6, 8]', 'Da error'],
      correcta: 0,
      explicacion: '`.sort()` ordena la lista y **no devuelve nada** (`None`). Al guardar ese resultado en `notas`, la lista se pierde. Lo correcto es `notas.sort()` solo, o `notas = sorted(notas)`.',
    },
    {
      pregunta: '¿Qué es `None` en Python?',
      opciones: [
        'Un valor especial que significa "nada", sin valor',
        'Lo mismo que el número 0',
        'Un texto vacío, como ""',
        'Lo mismo que False',
      ],
      correcta: 0,
      explicacion: '`None` es la ausencia de valor. `0`, `""` y `False` sí son datos (un número, un texto y un booleano); `None` indica que no hay ninguno.',
    },
  ],
};
