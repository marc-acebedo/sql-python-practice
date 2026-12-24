// Tema PY-8 · Funciones
// Las comprobaciones llaman a la función con otros datos: `letra_inicio('vino') == 'V'`.
// `_muestra(funcion, datos…)` da lo que la función enseña por pantalla, para comprobar también sus mensajes.
// Lanzar errores a propósito (raise) es del tema 9: aquí, si algo no se puede hacer, se avisa con un print.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Cada lunes calculas lo mismo para cinco tiendas: copias el código, cambias la lista y rezas por no olvidarte de ningún sitio. Con una **función** lo escribes **una sola vez**, le pones nombre y lo usas con los datos que quieras. Si la fórmula cambia, la arreglas en un único sitio.',

  explicacion: {
    bullets: [
      'Una **función** es un trozo de código con nombre. Tú ya usas algunas que vienen hechas: `print()`, `len()`, `sum()`, `max()`, `sorted()`… Ahora vas a crear las tuyas.',
      '`def` la **crea**, pero no la ejecuta. Para que haga algo hay que **llamarla**: su nombre y paréntesis, `suma(1, 2)`.',
      'Los **parámetros** son los datos que necesita. Van en los paréntesis del `def`, y toman su valor al llamarla, **por orden**.',
      '`return` **devuelve** el resultado, para guardarlo en una variable y seguir trabajando con él. Además, **termina** la función: lo que haya debajo ya no se ejecuta.',
      '`print` solo **enseña**. Una función sin `return` devuelve `None` (nada).',
      'Un parámetro puede llevar un **valor por defecto**: `def saludar(nombre="amigo"):`. Si no le das ese dato, usa el que tiene.',
      'Lo que creas dentro de una función **solo existe dentro**. Para sacarlo, `return`.',
      'Para mezclar texto y variables, un **f-string**: una `f` delante de las comillas y cada variable entre llaves, `f"Hola, {nombre}!"`.',
      '`round(8.6666, 2)` redondea a dos decimales, como el `ROUND` de SQL.',
    ],
    sintaxis: [
      { codigo: 'def precio_final(precio, descuento=10):', nota: 'Nombre, parámetros y dos puntos. Los que llevan valor por defecto, al final.' },
      { codigo: '    """Devuelve el precio con el descuento."""', nota: 'El docstring: una frase que dice qué hace. Es lo que enseña `help()`.' },
      { codigo: '    rebaja = precio * descuento / 100', nota: 'El trabajo, con sangría. `rebaja` solo existe aquí dentro.' },
      { codigo: '    return precio - rebaja', nota: 'Lo que sale de la función.' },
      { codigo: 'total = precio_final(80)', nota: 'Llamarla y guardar lo que devuelve. Usa el 10 % por defecto.' },
      { codigo: 'total = precio_final(80, 25)', nota: 'La misma función, con un 25 %.' },
    ],
    operadoresTitulo: 'Cuatro formas de mezclar texto y variables',
    operadoresColumnas: ['Forma', 'Cómo funciona'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Comas', significa: 'la que has usado hasta ahora; pone un espacio entre cada cosa, y solo sirve en el `print`', ejemplo: 'print("Hola", nombre)' },
      { op: 'f-string', significa: 'la más cómoda: la variable va en su sitio, y admite cuentas dentro de las llaves', ejemplo: 'f"Hola {nombre}"' },
      { op: '.format()', significa: 'huecos `{}` en el texto y los datos, al final y en orden', ejemplo: '"Hola {}".format(nombre)' },
      { op: '%s y %d', significa: 'la más antigua: `%s` para un texto y `%d` para un entero', ejemplo: '"Hola %s" % nombre' },
    ],
    ejemplos: [
      {
        titulo: 'Tu primera función',
        codigo: "# 1. Crearla: todavía no pasa nada\ndef suma(a, b):\n    \"\"\"Devuelve la suma de a y b.\"\"\"\n    return a + b\n\n# 2. Llamarla y guardar lo que devuelve\nresult1 = suma(1, 2)\nprint(result1)\n\n# 3. Llamarla otra vez, con otros datos\nprint(suma(10, 5))",
        comentarios: [
          'Al leer el `def`, Python solo se **apunta** la función. El código de dentro espera a que la llames.',
          'En `suma(1, 2)`, `a` vale 1 y `b` vale 2: se reparten por orden.',
          'La llamada **se cambia por lo que devuelve**: `result1 = suma(1, 2)` acaba siendo `result1 = 3`.',
        ],
        minireto: {
          pregunta: 'Cambia la última línea por `print(suma(suma(1, 2), 10))`. ¿Qué sale?',
          respuesta: '13. Primero se resuelve la de dentro, `suma(1, 2)`, que da 3; y después `suma(3, 10)`.',
        },
      },
      {
        titulo: 'Con return o sin return',
        codigo: "# Esta función enseña un mensaje, pero no devuelve nada\ndef hola_mundo():\n    print('Hola Mundo!')\n\nm = hola_mundo()\nprint('Lo que he guardado:', m)\n\n# Esta no enseña nada, pero devuelve un dato\ndef doble(n):\n    return n * 2\n\nd = doble(5)\nprint('Lo que he guardado:', d + 1)",
        comentarios: [
          'Es **la duda más típica** del tema. `print` es para que lo leas tú; `return`, para que lo use el resto del código.',
          'En `m` no hay ningún texto: la función no tiene `return`, así que da `None`.',
          'Con `d` sí puedes seguir haciendo cuentas.',
          '`hola_mundo()` no necesita ningún dato, pero los paréntesis van igual.',
        ],
        minireto: {
          pregunta: 'Cambia el `return n * 2` por `print(n * 2)` y ejecuta. Lee el error.',
          respuesta: 'Se ve un 10, pero `d` es `None`, y `None + 1` no se puede calcular. Es la señal de que falta un `return`.',
        },
      },
      {
        titulo: 'f-strings: variables dentro de un texto',
        codigo: "nombre = 'Maria'\nedad = 25\n\n# Con comas, como hasta ahora\nprint('Nombre:', nombre, 'Edad:', edad)\n\n# Con un f-string\nprint(f'Hola, me llamo {nombre} y tengo {edad} años.')\n\n# Dentro de las llaves cabe una cuenta\nprint(f'El año que viene tendré {edad + 1}.')\n\n# Dos formas más antiguas, que verás en otros códigos\nprint('Hola, me llamo {} y tengo {} años.'.format(nombre, edad))\nprint('Hola, me llamo %s y tengo %d años.' % (nombre, edad))",
        comentarios: [
          'La `f` va **pegada** a las comillas. Sin ella, se verían las llaves tal cual: `{nombre}`.',
          'Con comas, `print` mete un espacio entre cada cosa. Con un f-string mandas tú: por eso queda bien `25%` o `(9.5)`.',
          'Un f-string es un texto normal: se puede guardar en una variable o devolver con `return`.',
        ],
        minireto: {
          pregunta: 'Quita la `f` del primer f-string y ejecuta. ¿Da error?',
          respuesta: 'No, y por eso cuesta verlo: sale `Hola, me llamo {nombre} y tengo {edad} años.`, con las llaves.',
        },
      },
      {
        titulo: 'Valores por defecto',
        codigo: "def saludar(nombre='amigo'):\n    \"\"\"Recibe un nombre y devuelve un saludo.\"\"\"\n    return f'Hola, {nombre}!'\n\nprint(saludar('Eva'))\nprint(saludar())\n\n# Uno obligatorio y otro opcional\ndef precio_final(precio, descuento=10):\n    return precio - precio * descuento / 100\n\nprint(precio_final(80))\nprint(precio_final(80, 25))",
        comentarios: [
          'Si le das el dato, usa el tuyo. Si no, el que hay después del `=`.',
          'Sirven para lo **habitual**: casi siempre es un 10 %, así que solo lo escribes cuando cambia.',
          'En `precio_final`, el precio no tiene valor por defecto: sin él, la función da error. Tiene sentido, porque no hay ningún precio "normal".',
        ],
        minireto: {
          pregunta: 'Prueba `precio_final(25, 80)`. ¿Qué ha pasado?',
          respuesta: 'Da 5.0: ha entendido un precio de 25 € con un 80 % de descuento. Los datos se reparten **por orden**, y Python no avisa si los cruzas.',
        },
      },
      {
        titulo: 'De código repetido a función',
        codigo: "# Antes: lo mismo, copiado dos veces\nventas_ana = 12000\nobjetivo_ana = 10000\nprint('Ana:', ventas_ana / objetivo_ana * 100, '%')\n\nventas_luis = 8500\nobjetivo_luis = 10000\nprint('Luis:', ventas_luis / objetivo_luis * 100, '%')\n\n# Ahora: una función, y las llamadas que hagan falta\ndef cumplimiento(ventas, objetivo):\n    \"\"\"Devuelve qué porcentaje del objetivo se ha alcanzado.\"\"\"\n    return ventas / objetivo * 100\n\nprint(f'Ana: {cumplimiento(12000, 10000)} %')\nprint(f'Luis: {cumplimiento(8500, 10000)} %')",
        comentarios: [
          'Para pasar un código a función: 1) copia **lo que se repite**, 2) lo que **cambia** cada vez son los parámetros y 3) lo que **quieres obtener** va en el `return`.',
          'Aquí se repite la cuenta, cambian las ventas y el objetivo, y se quiere el porcentaje.',
          'Los nombres de los parámetros son generales (`ventas`, no `ventas_ana`): la función no sabe de quién son.',
        ],
        minireto: {
          pregunta: 'Marta ha vendido 15300 € y su objetivo era 15000 €. Añade su línea.',
          respuesta: "`print(f'Marta: {cumplimiento(15300, 15000)} %')` da `102.0 %`. Una línea, sin volver a pensar la fórmula.",
        },
      },
      {
        titulo: 'Devolver dos resultados',
        codigo: "def suma_resta(a=2, b=3):\n    c = a + b\n    d = a - b\n    return c, d\n\n# Dos variables para recoger los dos resultados\nc, d = suma_resta()\nprint('Suma:', c)\nprint('Resta:', d)\n\n# Con una sola variable, vienen juntos en una tupla\nprint(suma_resta(10, 4))",
        comentarios: [
          'En el `return` se separan con una coma, y al llamarla pones **una variable por resultado**, en el mismo orden.',
          'Las `c` y `d` de dentro y las de fuera se llaman igual, pero son distintas: las de dentro desaparecen al terminar la función.',
        ],
        minireto: {
          pregunta: 'Escribe dos `return` seguidos, `return c` y debajo `return d`, en lugar de `return c, d`. ¿Qué pasa?',
          respuesta: 'Da un error al repartir: solo devuelve `c`, porque el primer `return` **termina** la función. El segundo no llega a ejecutarse.',
        },
      },
      {
        titulo: 'Una función mal escrita y otra bien',
        codigo: "# Funciona, pero ¿qué es f? ¿Y b y h?\ndef f(b, h):\n    print(b * h)\n\nf(5, 3)\n\n# Se entiende sola, y su resultado se puede usar\ndef calcular_area_rectangulo(base, altura):\n    \"\"\"\n    Calcula el área de un rectángulo.\n\n    Parámetros:\n    base (float): lo que mide la base\n    altura (float): lo que mide la altura\n\n    Retorna:\n    float: el área\n    \"\"\"\n    return base * altura\n\narea = calcular_area_rectangulo(5, 3)\nprint(area)\n\n# El docstring es lo que enseña help()\nhelp(calcular_area_rectangulo)",
        comentarios: [
          'Un buen nombre dice **qué hace**, y suele empezar por un verbo: `calcular_…`, `filtrar_…`, `generar_…`.',
          'Que haga **una sola cosa**. Si para describirla necesitas un "y además…", seguramente son dos funciones.',
          'Que termine con un `return`: así sirve para más cosas que mirarla.',
        ],
        minireto: {
          pregunta: 'Prueba `help(len)`. ¿Qué te cuenta?',
          respuesta: 'Su documentación, en inglés: que devuelve el número de elementos. También es un docstring, escrito por quien creó `len`.',
        },
      },
    ],
    erroresTipicos: [
      'Poner `print` donde iba `return`: el número se ve en pantalla, pero la variable guarda `None`.',
      'Crear la función y no llamarla: no da error, simplemente no sale nada.',
      'Dejar el `return` dentro del `for`: la función termina en la **primera vuelta**. Va debajo, a la altura del `for`.',
      'Usar dentro una variable de fuera en lugar del **parámetro**: la función da siempre el mismo resultado, le pases lo que le pases.',
      'Olvidar la `f` del f-string: salen las llaves, `{nombre}`, en vez del valor.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Funciones")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=11022s',
      duracion: 'Desde 3:03:42 (hasta 3:43:34, como mucho) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Es el mismo curso de los temas anteriores. Si vas con prisa, quédate con cómo se crea una función, los parámetros y el `return`.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda quiere guardar el importe de cada pedido para sumarle después los gastos de envío. ¿Qué muestra este código?',
      codigo: "def calcular_total(precio, unidades):\n    total = precio * unidades\n    print('Total:', total)\n\nimporte = calcular_total(10, 3)\nprint('Guardado:', importe)",
      opciones: [
        { texto: '`Total: 30` y `Guardado: None`', porque: 'La función **enseña** el total, pero no lo devuelve: en `importe` no hay nada, y no se le podrá sumar el envío. Falta un `return total`.' },
        { texto: '`Total: 30` y `Guardado: 30`', porque: 'Así sería si la función terminara con `return total`. El `print` de dentro solo muestra el número en pantalla.' },
        { texto: 'Solo `Guardado: 30`', porque: 'El `print` de dentro sí se ejecuta: la función se llama al escribir `calcular_total(10, 3)`, aunque sea a la derecha de un `=`.' },
        { texto: 'Da un error, porque la función no tiene `return`', porque: 'El `return` no es obligatorio. Sin él, la función devuelve `None`, y Python no avisa. El error llegaría más tarde, al hacer `importe + 5`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una empresa de mensajería cobra 4 € fijos más 1 € por kilo, y el doble si el envío es urgente. ¿Qué dos números salen?',
      codigo: "def coste_envio(peso, urgente=False):\n    coste = 4 + peso\n    if urgente:\n        coste = coste * 2\n    return coste\n\nprint(coste_envio(3))\nprint(coste_envio(3, True))",
      opciones: [
        { texto: '`7` y `14`', porque: 'En la primera llamada no se dice nada de la urgencia, así que vale `False`: 4 + 3 = 7. En la segunda es `True`, y se dobla.' },
        { texto: 'Un error y `14`: a la primera llamada le falta un dato', porque: 'Faltaría si `urgente` fuera obligatorio. Como tiene un valor por defecto (`=False`), se puede omitir.' },
        { texto: '`7` y `7`: `urgente` siempre es `False`', porque: '`False` es solo el valor **por defecto**. En la segunda llamada le das `True`, y ese es el que cuenta.' },
        { texto: '`7` y `10`', porque: 'Saldría 10 si se doblara solo el peso (4 + 6). Se dobla el **coste entero**: 7 × 2.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una tienda calcula a mano el precio con IVA de cada producto. Casi todos llevan el **21 %**, pero los libros, un **4 %**. Quiere una función en la que el 21 % sea lo normal y se pueda cambiar cuando haga falta.',
      enunciado: 'Completa los huecos: la palabra que crea la función, el parámetro `iva` con su valor por defecto, la línea que devuelve `total` y la llamada para un libro de 15 €.',
      plantilla: '[[def]] precio_con_iva(precio, [[iva=21]]):\n    """Devuelve el precio con el IVA incluido."""\n    total = precio * (100 + iva) / 100\n    [[return total]]\n\nprint("Auriculares:", precio_con_iva(80))\nprint("Libro:", [[precio_con_iva(15, 4)]])',
      solucion: 'def precio_con_iva(precio, iva=21):\n    """Devuelve el precio con el IVA incluido."""\n    total = precio * (100 + iva) / 100\n    return total\n\nprint("Auriculares:", precio_con_iva(80))\nprint("Libro:", precio_con_iva(15, 4))',
      salida: 'Auriculares: 96.8\nLibro: 15.6',
      pruebas: [
        ['precio_con_iva(100) == 121', 'Sin indicar el IVA, 100 € tienen que pasar a 121 €. Revisa el valor por defecto de `iva`.'],
        ['precio_con_iva(100, 10) == 110', 'Con un IVA del 10 %, 100 € tienen que pasar a 110 €.'],
      ],
      pistas: [
        'Hay cuatro piezas: crear, dar un valor por defecto, devolver y llamar. En la llamada del libro hacen falta **dos** datos.',
        'Un valor por defecto se escribe `parametro=valor` dentro de los paréntesis. Y el libro cuesta 15 € con un IVA de 4: los datos van en el mismo orden que en el `def`.',
      ],
      explicacion: [
        ['def precio_con_iva(precio, iva=21):', '`precio` es obligatorio; `iva`, opcional. El que tiene valor por defecto va detrás.'],
        ['    total = precio * (100 + iva) / 100', 'Un 21 % más es multiplicar por 121 y dividir entre 100.'],
        ['    return total', 'Lo saca de la función. Sin esta línea, los dos `print` mostrarían `None`.'],
        ['print("Libro:", precio_con_iva(15, 4))', 'Dos datos: el precio y su IVA. Con `precio_con_iva(15)` cobrarías un 21 %.'],
      ],
      errores: [
        'Escribir la llamada al revés, `precio_con_iva(4, 15)`: calcula un producto de 4 € con un IVA del 15 %, y Python no avisa.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Un almacén de alimentación ordena las estanterías por letras: el sushi va en la **S**; el arroz, en la **A**. Quien recibe la mercancía necesita ver el mensaje, y el programa necesita la **letra** para imprimir la etiqueta.',
      enunciado: 'Crea la función `buscar_estanteria(palabra)`, que haga dos cosas:\n• **Mostrar** el mensaje, con un f-string: `sushi va en la estantería S`.\n• **Devolver** la letra, en mayúscula.\nDespués, llámala con `producto`, guarda lo que devuelve en `estanteria` y muéstralo.',
      salida: 'sushi va en la estantería S\nEstantería: S',
      codigoInicial: 'producto = "sushi"\n\n',
      solucion: 'producto = "sushi"\n\ndef buscar_estanteria(palabra):\n    """Muestra y devuelve la primera letra de una palabra, en mayúscula."""\n    letra = palabra[0].capitalize()\n    print(f"{palabra} va en la estantería {letra}")\n    return letra\n\nestanteria = buscar_estanteria(producto)\nprint("Estantería:", estanteria)',
      tambienValen: [
        'producto = "sushi"\ndef buscar_estanteria(p):\n    print(p, "va en la estantería", p[0].upper())\n    return p[0].upper()\nestanteria = buscar_estanteria(producto)\nprint(f"Estantería: {estanteria}")',
        'producto = "sushi"\ndef buscar_estanteria(palabra):\n    letra = palabra.capitalize()[0]\n    print("{} va en la estantería {}".format(palabra, letra))\n    return letra\nestanteria = buscar_estanteria(producto)\nprint("Estantería: %s" % estanteria)',
      ],
      pruebas: [
        ["buscar_estanteria('sushi') == 'S'", '`buscar_estanteria("sushi")` tendría que devolver `"S"`, en mayúscula.'],
        ["buscar_estanteria('arroz') == 'A'", '`buscar_estanteria("arroz")` tendría que devolver `"A"`. Si te da una S, dentro estás usando la variable `producto` en lugar del **parámetro** de la función.'],
        ["'{' not in _muestra(buscar_estanteria, 'vino')", 'En el mensaje salen las llaves `{ }` tal cual: falta la `f` delante de las comillas, `print(f"…")`.'],
        ["_muestra(buscar_estanteria, 'vino') == 'vino va en la estantería V'", 'Con `"vino"`, el mensaje tendría que ser `vino va en la estantería V`. ¿Se muestra **dentro** de la función y con su parámetro?'],
        ["estanteria == 'S'", 'En `estanteria` tiene que quedar `"S"`: guarda ahí lo que devuelve la función, `estanteria = buscar_estanteria(producto)`.'],
      ],
      pistas: [
        'Empieza sin la función: ¿cómo sacas la primera letra de `"sushi"` y la pones en mayúscula? Cuando te salga, mete esas líneas dentro de un `def` y cambia `"sushi"` por el parámetro.',
        '`palabra[0]` es la primera letra, y `.capitalize()` o `.upper()` la pasan a mayúscula. Dentro de la función van tres líneas: calcular la letra, el `print(f"…")` y el `return`.',
      ],
      explicacion: [
        ['def buscar_estanteria(palabra):', '`palabra` es un nombre general: al llamarla valdrá `"sushi"`, `"arroz"` o lo que le pases.'],
        ['    letra = palabra[0].capitalize()', 'La letra de la posición 0, en mayúscula.'],
        ['    print(f"{palabra} va en la estantería {letra}")', 'Para la persona que lo lee.'],
        ['    return letra', 'Para el resto del programa. Va al final: lo que hubiera debajo no se ejecutaría.'],
        ['estanteria = buscar_estanteria(producto)', 'Llama a la función con `"sushi"` y guarda la `"S"` que devuelve.'],
      ],
      errores: [
        'Escribir `producto[0]` dentro de la función: con el sushi funciona, pero con cualquier otra palabra seguiría dando una S.',
        'Poner el `return` antes del `print`: la función termina ahí, y el mensaje no sale.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'A una tienda de muebles le llegan tres productos nuevos, y en el almacén les ponen la etiqueta a mano: la **inicial del mueble** y el **modelo**, todo en minúsculas. Cada mes llegan más y siempre se cuela alguna errata.',
      enunciado: 'Crea `crear_etiqueta(producto)`: con `"Mesa Redonda Blanca"` tiene que mostrar `Etiqueta mredonda impresa` y **devolver** `"mredonda"`. Vienen siempre como Mueble Modelo Color.\nDespués, recorre `llegadas`, guarda todas las etiquetas en la lista `etiquetas` y muéstrala.',
      salida: "Etiqueta mredonda impresa\nEtiqueta splegable impresa\nEtiqueta ealto impresa\nEtiquetas: ['mredonda', 'splegable', 'ealto']",
      codigoInicial: 'llegadas = ["Mesa Redonda Blanca", "Silla Plegable Roja", "Estante Alto Negro"]\n\n',
      solucion: 'llegadas = ["Mesa Redonda Blanca", "Silla Plegable Roja", "Estante Alto Negro"]\n\ndef crear_etiqueta(producto):\n    """Devuelve la etiqueta: inicial del mueble + modelo, en minúsculas."""\n    partes = producto.split()\n    mueble = partes[0]\n    modelo = partes[1]\n    etiqueta = (mueble[0] + modelo).lower()\n    print(f"Etiqueta {etiqueta} impresa")\n    return etiqueta\n\netiquetas = []\nfor nuevo in llegadas:\n    etiquetas.append(crear_etiqueta(nuevo))\n\nprint("Etiquetas:", etiquetas)',
      tambienValen: [
        'llegadas = ["Mesa Redonda Blanca", "Silla Plegable Roja", "Estante Alto Negro"]\ndef crear_etiqueta(producto):\n    mueble, modelo, color = producto.lower().split()\n    etiqueta = f"{mueble[0]}{modelo}"\n    print(f"Etiqueta {etiqueta} impresa")\n    return etiqueta\netiquetas = [crear_etiqueta(a) for a in llegadas]\nprint(f"Etiquetas: {etiquetas}")',
        'llegadas = ["Mesa Redonda Blanca", "Silla Plegable Roja", "Estante Alto Negro"]\netiquetas = []\ndef crear_etiqueta(n):\n    u = n[0].lower() + n.split()[1].lower()\n    print("Etiqueta", u, "impresa")\n    return u\nfor i in range(len(llegadas)):\n    u = crear_etiqueta(llegadas[i])\n    etiquetas.append(u)\nprint("Etiquetas:", etiquetas)',
      ],
      pruebas: [
        ["crear_etiqueta('Cama Nido Gris').lower() == 'cnido'", '`crear_etiqueta("Cama Nido Gris")` tendría que devolver `"cnido"`: la C de "Cama" y el **modelo**, pegados. La función recibe **un solo** producto: el bucle que recorre `llegadas` va fuera.'],
        ["crear_etiqueta('Cama Nido Gris') == 'cnido'", 'Las letras son las correctas, pero la etiqueta va **todo en minúsculas**: `.lower()`.'],
        ["_muestra(crear_etiqueta, 'Cama Nido Gris') == 'Etiqueta cnido impresa'", 'Con Cama Nido Gris, la función tendría que mostrar `Etiqueta cnido impresa`.'],
        ["etiquetas == ['mredonda', 'splegable', 'ealto']", '`etiquetas` tiene que guardar las tres: `mredonda`, `splegable` y `ealto`. En cada vuelta, añade a la lista **lo que devuelve** la función.'],
        ["_con(llegadas=['Cojín Liso Azul'])['etiquetas'] == ['cliso']", 'Si solo llegara Cojín Liso Azul, `etiquetas` tendría que ser `["cliso"]`. ¿El bucle recorre `llegadas`?'],
      ],
      pistas: [
        'Separa el producto en palabras: la primera es el mueble y la segunda, el modelo. La función trabaja con **un** producto; el bucle, que va fuera, la llama para cada uno.',
        '`partes = producto.split()` da la lista de palabras. La etiqueta es `(partes[0][0] + partes[1]).lower()`. Y en el bucle: `etiquetas.append(crear_etiqueta(nuevo))`.',
      ],
      explicacion: [
        ['    partes = producto.split()', '`["Mesa", "Redonda", "Blanca"]`.'],
        ['    etiqueta = (mueble[0] + modelo).lower()', '`"M" + "Redonda"` da `"MRedonda"`, y todo junto pasa a minúsculas.'],
        ['    return etiqueta', 'Sin esta línea se verían los tres mensajes, pero la lista sería `[None, None, None]`.'],
        ['    etiquetas.append(crear_etiqueta(nuevo))', 'De dentro afuera: crea la etiqueta y añade a la lista lo que devuelve.'],
      ],
      errores: [
        'Meter el `for` dentro de la función: serviría para esta lista, pero no para crear una sola etiqueta el día que llegue un producto suelto.',
        'Dar el tema por cerrado: "Maceta Redonda Verde" también sería `mredonda`. Antes de ponerla en marcha, pregunta qué se hace con las **etiquetas repetidas**.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una agencia de viajes decide qué hoteles seguir ofreciendo según la nota de los clientes. Ventas pondría el corte en un **7**; calidad, en un **9**. En la reunión van a querer probar varios cortes, así que la nota mínima no puede estar escrita dentro del código.',
      enunciado: 'Crea `hoteles_top(hoteles, minimo=7)`, que reciba un diccionario y devuelva una **lista con los nombres** de los hoteles que tienen esa nota **o más**. Después, muestra el resultado con el corte normal y con un 9.',
      salida: "Con un 7: ['Mirador', 'La Posada', 'Monteverde', 'Bahía']\nCon un 9: ['Monteverde', 'Bahía']",
      codigoInicial: 'hoteles = {\n    "Mirador": 8,\n    "Costa Azul": 6,\n    "Central": 4,\n    "La Posada": 7,\n    "Monteverde": 10,\n    "Bahía": 9\n}\n\n',
      solucion: 'hoteles = {\n    "Mirador": 8,\n    "Costa Azul": 6,\n    "Central": 4,\n    "La Posada": 7,\n    "Monteverde": 10,\n    "Bahía": 9\n}\n\ndef hoteles_top(hoteles, minimo=7):\n    """Devuelve los nombres de los hoteles con la nota mínima o más."""\n    top = []\n    for hotel, nota in hoteles.items():\n        if nota >= minimo:\n            top.append(hotel)\n    return top\n\nprint(f"Con un 7: {hoteles_top(hoteles)}")\nprint(f"Con un 9: {hoteles_top(hoteles, 9)}")',
      tambienValen: [
        'hoteles = {"Mirador": 8, "Costa Azul": 6, "Central": 4, "La Posada": 7, "Monteverde": 10, "Bahía": 9}\ndef hoteles_top(dict_hoteles, valor=7):\n    return [s for s in dict_hoteles if dict_hoteles[s] >= valor]\nprint("Con un 7:", hoteles_top(hoteles))\nprint("Con un 9:", hoteles_top(hoteles, 9))',
      ],
      pruebas: [
        ["hoteles_top({'Sol': 8}, 5) == ['Sol'] and hoteles_top({'Luna': 9}, 5) == ['Luna']", 'Al llamarla dos veces con diccionarios distintos, los resultados se mezclan o no cambian. La lista vacía se crea **dentro** de la función, y el bucle recorre el **parámetro**.'],
        ["hoteles_top(hoteles) == ['Mirador', 'La Posada', 'Monteverde', 'Bahía']", 'Sin indicar el corte, tendrían que salir los cuatro hoteles con un 7 o más. La Posada, con un 7 justo, también entra. Si solo sale un hotel, mira si el `return` está dentro del bucle.'],
        ["hoteles_top(hoteles, 9) == ['Monteverde', 'Bahía']", 'Con un corte de 9 tendrían que salir Monteverde y Bahía. ¿Comparas la nota con el parámetro, y no con un 7 escrito a mano?'],
        ["hoteles_top({'Sol': 8}, 10) == []", 'Si ningún hotel llega al corte, tendría que devolver una lista vacía.'],
      ],
      pistas: [
        'Es un filtro como los del tema anterior: lista vacía, recorrer el diccionario con `.items()`, un `if` y un `append`. La novedad es que el corte llega como parámetro.',
        'El `def` es `def hoteles_top(hoteles, minimo=7):`. El `return` va **debajo** del `for`, con la misma sangría que él. Para el corte de calidad: `hoteles_top(hoteles, 9)`.',
      ],
      explicacion: [
        ['def hoteles_top(hoteles, minimo=7):', 'Dos parámetros: los datos y el criterio. Lo que se puede discutir en una reunión, mejor fuera del código.'],
        ['    top = []', 'Dentro de la función: así empieza vacía en **cada** llamada.'],
        ['        if nota >= minimo:', 'Compara con el parámetro: 7 si no dices nada, 9 si lo pides.'],
        ['    return top', 'Fuera del bucle, cuando ya se han mirado todos.'],
        ['print(f"Con un 9: {hoteles_top(hoteles, 9)}")', 'En las llaves de un f-string también cabe una llamada.'],
      ],
      errores: [
        'Dejar el `return` con la sangría del `if`: devuelve la lista en la primera vuelta, con un hotel como mucho.',
        'Llevar solo la lista a la reunión: con el corte de 9 se quitarían cuatro de seis hoteles. Enseña también **cuántos** caen con cada criterio.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'En el departamento financiero quieren que cada cuenta del informe quede **escrita con palabras**, para poder revisarla después. La función les servirá para la cifra que buscan hoy, el **margen**: qué parte de los ingresos queda como beneficio.',
      enunciado: 'Crea `calcular_cifra(a, b, tipo="total")`:\n• Acepta `"total"`, `"diferencia"`, `"producto"` y `"ratio"`.\n• Muestra la cuenta, como `Cuenta: total de 3 y 4 = 7`, y **devuelve** el resultado.\n• Con cualquier otro tipo, muestra `No sé calcular: media` (el que sea) y devuelve `None`.\nDespués, úsala para calcular `beneficio` (ingresos − gastos) y `margen` (beneficio entre ingresos).',
      salida: 'Cuenta: diferencia de 2400 y 900 = 1500\nCuenta: ratio de 1500 y 2400 = 0.625\nMargen: 62.5 %',
      codigoInicial: 'ingresos = 2400\ngastos = 900\n\n',
      solucion: 'ingresos = 2400\ngastos = 900\n\ndef calcular_cifra(a, b, tipo="total"):\n    """Hace la cuenta con a y b, la muestra y devuelve el resultado."""\n    if tipo == "total":\n        c = a + b\n    elif tipo == "diferencia":\n        c = a - b\n    elif tipo == "producto":\n        c = a * b\n    elif tipo == "ratio":\n        c = a / b\n    else:\n        print(f"No sé calcular: {tipo}")\n        return None\n\n    print(f"Cuenta: {tipo} de {a} y {b} = {c}")\n    return c\n\nbeneficio = calcular_cifra(ingresos, gastos, "diferencia")\nmargen = calcular_cifra(beneficio, ingresos, "ratio")\n\nprint(f"Margen: {margen * 100} %")',
      tambienValen: [
        'ingresos = 2400\ngastos = 900\ndef calcular_cifra(a, b, tipo="total"):\n    if tipo not in ["total", "diferencia", "producto", "ratio"]:\n        print("No sé calcular:", tipo)\n        return\n    if tipo == "total":\n        c = a + b\n    if tipo == "diferencia":\n        c = a - b\n    if tipo == "producto":\n        c = a * b\n    if tipo == "ratio":\n        c = a / b\n    print("Cuenta: {} de {} y {} = {}".format(tipo, a, b, c))\n    return c\nbeneficio = calcular_cifra(ingresos, gastos, "diferencia")\nmargen = calcular_cifra(beneficio, ingresos, "ratio")\nprint("Margen:", margen * 100, "%")',
      ],
      pruebas: [
        ['calcular_cifra(3, 4) == 7', 'Sin indicar la operación tendría que sumar: `calcular_cifra(3, 4)` es 7. Revisa el valor por defecto.'],
        ["calcular_cifra(3, 4, 'diferencia') == -1", '`calcular_cifra(3, 4, "diferencia")` tendría que devolver −1: el primero menos el segundo.'],
        ["calcular_cifra(3, 4, 'producto') == 12", '`calcular_cifra(3, 4, "producto")` tendría que devolver 12.'],
        ["calcular_cifra(3, 4, 'ratio') == 0.75", '`calcular_cifra(3, 4, "ratio")` tendría que devolver 0.75.'],
        ["_muestra(calcular_cifra, 3, 4) == 'Cuenta: total de 3 y 4 = 7'", 'Con 3 y 4, el mensaje tendría que ser `Cuenta: total de 3 y 4 = 7`, con el nombre de la operación y los dos números.'],
        ["calcular_cifra(3, 4, 'media') is None", 'Con una operación que no conoce, tendría que devolver `None`.'],
        ["_muestra(calcular_cifra, 3, 4, 'media') == 'No sé calcular: media'", 'Con `"media"` tendría que mostrar solo `No sé calcular: media`.'],
        ['beneficio == 1500 and margen == 0.625', '`beneficio` es 2400 − 900 = 1500, y `margen`, 1500 / 2400 = 0.625. Guarda en cada variable lo que devuelve la función.'],
      ],
      pistas: [
        'Dentro va un `if` con varios `elif`, uno por operación, como en el tema 5. ¿Y si no es ninguna de las cuatro? Fuera, el resultado de la primera llamada es un dato de la segunda.',
        'En cada rama, `c = a + b`, `c = a - b`… En el `else`, el aviso y `return None`. Después del `if`, un solo `print` y un solo `return c`. Las llamadas: primero `"diferencia"` y después `"ratio"`, con `beneficio` e `ingresos`.',
      ],
      explicacion: [
        ['def calcular_cifra(a, b, tipo="total"):', 'Dos números obligatorios y una operación que, si no dices nada, es el total.'],
        ['    else:', 'Cualquier otro texto: "media", "Total" con mayúscula, una errata…'],
        ['        return None', 'Termina aquí: no llega al `print` de abajo, que necesitaría una `c` que no existe.'],
        ['    print(f"Cuenta: {tipo} de {a} y {b} = {c}")', 'Un solo mensaje para los cuatro tipos: lo que cambia va entre llaves.'],
        ['margen = calcular_cifra(beneficio, ingresos, "ratio")', 'Usa el resultado de la llamada anterior. Solo es posible porque la función lo **devuelve**.'],
      ],
      errores: [
        'Quitar el `else`: con una operación desconocida, `c` nunca se crea y la función falla con un error que no explica nada a quien la usa.',
        'Leer "0.625" como un 0,6 %: es una proporción. De cada 100 € que entran, quedan 62,5 €.',
        'Dividir entre 0 sigue dando error. Cómo controlarlo, en el tema 9.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'En los temas anteriores calculaste varias veces la media de unas ventas **sin contar los días sin dato**. Ahora hay dos tiendas, y el mes que viene serán diez: toca escribirlo una vez y reutilizarlo.',
      enunciado: 'Crea `resumen_ventas(ventas)`, que devuelva **dos** valores: el `total` y la `media` de los días con dato (los `None` no cuentan). Si no hay **ningún** dato, que devuelva `0, 0`.\nDespués, muestra el resumen de las dos tiendas.',
      salida: 'Centro: 3600 € en total, 1200.0 € al día\nPlaya: 2900 € en total, 1450.0 € al día',
      codigoInicial: 'ventas_centro = [1200, None, 900, 1500]\nventas_playa = [800, 2100, None, None]\n\n',
      solucion: 'ventas_centro = [1200, None, 900, 1500]\nventas_playa = [800, 2100, None, None]\n\ndef resumen_ventas(ventas):\n    """Devuelve el total y la media de los días con dato."""\n    validas = [v for v in ventas if v != None]\n\n    # Sin ningún dato no se puede dividir\n    if len(validas) == 0:\n        return 0, 0\n\n    total = sum(validas)\n    media = total / len(validas)\n    return total, media\n\ntotal_centro, media_centro = resumen_ventas(ventas_centro)\ntotal_playa, media_playa = resumen_ventas(ventas_playa)\n\nprint(f"Centro: {total_centro} € en total, {media_centro} € al día")\nprint(f"Playa: {total_playa} € en total, {media_playa} € al día")',
      tambienValen: [
        'ventas_centro = [1200, None, 900, 1500]\nventas_playa = [800, 2100, None, None]\ndef resumen_ventas(ventas):\n    total = 0\n    dias = 0\n    for v in ventas:\n        if v == None:\n            continue\n        total += v\n        dias += 1\n    if dias > 0:\n        media = total / dias\n    else:\n        media = 0\n    return total, media\ntiendas = {"Centro": ventas_centro, "Playa": ventas_playa}\nfor tienda, ventas in tiendas.items():\n    t, m = resumen_ventas(ventas)\n    print(tienda + ":", t, "€ en total,", m, "€ al día")',
      ],
      pruebas: [
        ['resumen_ventas([100, 300]) in ((400, 200), [400, 200])', 'Con `[100, 300]` tendría que devolver el total, 400, y la media, 200, en ese orden. Se separan con una coma: `return total, media`.'],
        ['resumen_ventas([100, None, 300]) in ((400, 200), [400, 200])', 'Con `[100, None, 300]` el total es 400 y la media, 200: se divide entre los **2** días con dato, no entre 3.'],
        ['resumen_ventas([0, 100]) in ((100, 50), [100, 50])', 'Con `[0, 100]` la media es 50. Un día con 0 ventas **sí** es un dato: el que no cuenta es `None`. Pregunta con `v != None`.'],
        ['resumen_ventas([None, None]) in ((0, 0), [0, 0])', 'Si todos los días están vacíos, tendría que devolver `0, 0`. Compruébalo con un `if` **antes** de dividir.'],
      ],
      pistas: [
        'Dentro de la función: quédate con los días que tienen dato, comprueba que hay alguno y calcula. Para devolver dos cosas, sepáralas con una coma.',
        'Filtra con `[v for v in ventas if v != None]`. Si la lista queda vacía, `return 0, 0`. Al final, `return total, media`. Fuera hacen falta dos variables por tienda: `total_centro, media_centro = resumen_ventas(ventas_centro)`.',
      ],
      explicacion: [
        ['    validas = [v for v in ventas if v != None]', 'Los días con dato. Un 0 se queda: abrir y no vender también es información.'],
        ['    if len(validas) == 0:', 'Sin esta comprobación, una lista sin datos acabaría en una división entre cero.'],
        ['        return 0, 0', 'Sale de la función aquí mismo. Por eso no hace falta un `else`.'],
        ['    return total, media', 'Los dos resultados, en este orden.'],
        ['total_centro, media_centro = resumen_ventas(ventas_centro)', 'Una variable para cada uno: 3600 y 1200.0.'],
      ],
      errores: [
        'Concluir que la tienda de la playa va mejor porque su media es más alta (1450 € frente a 1200 €): solo tiene datos de **2 días de 4**, y uno de ellos fue excepcional. Primero hay que averiguar qué pasó con los que faltan.',
        'Usar `ventas_centro` dentro de la función: las dos tiendas darían el mismo resumen.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Un compañero ha escrito la función de las comisiones: lo normal es un **5 %** de las ventas, pero Luis tiene pactado un **10 %**. Le da un error tras otro.',
      enunciado: 'Hay **cuatro** errores. Los tres primeros dan un mensaje: ejecuta, lee, corrige y repite. El último no avisa: compara lo que sale con lo que tendría que salir.',
      codigoConError: 'def calcular_comision(ventas, porcentaje=5)\n    """Devuelve la comisión: un porcentaje de las ventas."""\n    comision = ventas * porcentaje / 100\nreturn comision\n\ncalcular_comision(12000)\nprint(f"Ana: {comision} €")\n\ncomision_luis = calcular_comision(8000, 10)\nprint("Luis: {comision_luis} €")',
      solucion: 'def calcular_comision(ventas, porcentaje=5):\n    """Devuelve la comisión: un porcentaje de las ventas."""\n    comision = ventas * porcentaje / 100\n    return comision\n\ncomision_ana = calcular_comision(12000)\nprint(f"Ana: {comision_ana} €")\n\ncomision_luis = calcular_comision(8000, 10)\nprint(f"Luis: {comision_luis} €")',
      salida: 'Ana: 600.0 €\nLuis: 800.0 €',
      tambienValen: [
        'def calcular_comision(ventas, porcentaje=5):\n    return ventas * porcentaje / 100\n\ncomision = calcular_comision(12000)\nprint(f"Ana: {comision} €")\ncomision_luis = calcular_comision(8000, 10)\nprint(f"Luis: {comision_luis} €")',
        'def calcular_comision(ventas, porcentaje=5):\n    comision = ventas * porcentaje / 100\n    return comision\n\nprint(f"Ana: {calcular_comision(12000)} €")\nprint("Luis:", calcular_comision(8000, 10), "€")',
      ],
      pruebas: [
        ['calcular_comision(1000) == 50', 'La comisión normal de 1000 € es un 5 %: 50 €.'],
        ['calcular_comision(1000, 20) == 200', 'Con un 20 %, la comisión de 1000 € es de 200 €.'],
      ],
      pistas: [
        'El primero está en la línea del `def` y el segundo, en la sangría. El tercero: ¿dónde existe la variable `comision`? El cuarto se ve en la línea de Luis: salen unas llaves.',
        'La línea del `def` termina en `:` y el `return` va dentro de la función. Lo que devuelve la llamada de Ana no se guarda en ningún sitio: `comision_ana = …`. Y al último texto le falta una letra delante de las comillas.',
      ],
      explicacion: [
        ['def calcular_comision(ventas, porcentaje=5):', 'Faltaban los dos puntos, igual que en un `if` o un `for`.'],
        ['    return comision', 'Con sangría: sin ella, está fuera de la función, y ahí un `return` no significa nada.'],
        ['comision_ana = calcular_comision(12000)', '`comision` solo existe dentro de la función. Lo que sale es su **valor**, y hay que guardarlo.'],
        ['print(f"Luis: {comision_luis} €")', 'Sin la `f`, las llaves son texto normal y se muestran tal cual.'],
      ],
      errores: [
        'Sacar el cálculo de la función para que `comision` exista fuera: desaparece el error, pero también la ventaja de tener una función.',
        'Fijarse solo en el resultado: Luis vende menos que Ana (8000 € frente a 12 000 €) y cobra más. No es un fallo del código, es su porcentaje, y conviene decirlo al presentar la tabla.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'El informe dice que las dos tiendas tienen el **mismo ticket medio**: 6,67 €. La encargada del sur no se lo cree, porque en su tienda nadie gasta menos de 60 €.',
      enunciado: 'El código **no da ningún error**, pero la función tiene **dos** fallos. Encuéntralos y corrígelos. Una prueba rápida: ¿qué debería dar `ticket_medio([10, 20])`? ¿Y qué da?',
      codigoConError: 'tienda_norte = [20, 40, 30]\ntienda_sur = [100, 60, 80]\n\ndef ticket_medio(tickets):\n    """Devuelve el importe medio de una lista de tickets."""\n    total = 0\n    for t in tienda_norte:\n        total += t\n        return total / len(tickets)\n\nprint(f"Norte: {ticket_medio(tienda_norte)} €")\nprint(f"Sur: {ticket_medio(tienda_sur)} €")',
      solucion: 'tienda_norte = [20, 40, 30]\ntienda_sur = [100, 60, 80]\n\ndef ticket_medio(tickets):\n    """Devuelve el importe medio de una lista de tickets."""\n    total = 0\n    for t in tickets:\n        total += t\n    return total / len(tickets)\n\nprint(f"Norte: {ticket_medio(tienda_norte)} €")\nprint(f"Sur: {ticket_medio(tienda_sur)} €")',
      salida: 'Norte: 30.0 €\nSur: 80.0 €',
      tambienValen: [
        'tienda_norte = [20, 40, 30]\ntienda_sur = [100, 60, 80]\ndef ticket_medio(tickets):\n    return sum(tickets) / len(tickets)\nprint(f"Norte: {ticket_medio(tienda_norte)} €")\nprint(f"Sur: {ticket_medio(tienda_sur)} €")',
      ],
      pruebas: [
        ['ticket_medio([90]) == 90', 'La media de un solo ticket de 90 € es 90. ¿De qué lista sale el dinero que suma la función?'],
        ['ticket_medio([10, 20]) == 15', 'La media de `[10, 20]` es 15. Si te sale 5, la función solo suma el **primer** ticket: ¿en qué momento se ejecuta el `return`?'],
        ['ticket_medio(tienda_sur) == 80', 'El ticket medio del sur es 240 / 3 = 80 €.'],
      ],
      pistas: [
        'Hazte dos preguntas: ¿la función usa en todas partes el dato que recibe? ¿Cuántas vueltas da el bucle antes de que termine?',
        'El `for` recorre `tienda_norte`, una variable de **fuera**: tiene que recorrer el parámetro. Y un `return` termina la función, así que no puede estar dentro del bucle.',
      ],
      explicacion: [
        ['    for t in tickets:', 'Recorre lo que recibe. Con `tienda_norte`, daba igual qué tienda le pasaras.'],
        ['        total += t', 'Ahora sí pasa por todos los tickets.'],
        ['    return total / len(tickets)', 'A la altura del `for`: se ejecuta una vez, al acabar el bucle.'],
      ],
      errores: [
        'Fiarse de una función porque no da error. Pruébala siempre con un caso pequeño del que **ya sepas el resultado**, como `[10, 20]`.',
        'Pasar por alto una coincidencia: dos tiendas con exactamente la misma media, hasta el último decimal, casi siempre es un fallo del cálculo.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una empresa de aventura carga una furgoneta que admite un **peso máximo**. Tiene la lista de material **por orden de prioridad**: va cargando uno detrás de otro y, si alguno se pasa del peso, se lo salta y mira el siguiente. Un viaje con muy poco material no sale a cuenta.',
      enunciado: 'Crea `cargar_furgoneta(material, maximo, minimo=1)`:\n• Recorre el diccionario en orden y añade cada objeto solo si, **sumado a lo que ya llevas**, no pasa del máximo.\n• Si salen menos objetos que `minimo`, muestra `Con 30 kg no llego a 3 objetos` y devuelve una lista vacía.\n• Si no, muestra `Carga con 44 kg: […]` y devuelve la lista.\nPruébala con 44 kg, y después con 30 kg y un mínimo de 3 objetos.',
      salida: "Carga con 44 kg: ['estufa', 'mesa', 'farol']\nCon 30 kg no llego a 3 objetos",
      codigoInicial: 'material = {\n    "estufa": 18,\n    "mesa": 14,\n    "generador": 90,\n    "farol": 6,\n    "nevera": 30\n}\n\n',
      solucion: 'material = {\n    "estufa": 18,\n    "mesa": 14,\n    "generador": 90,\n    "farol": 6,\n    "nevera": 30\n}\n\ndef cargar_furgoneta(material, maximo, minimo=1):\n    """Devuelve los objetos que caben en el peso máximo, por orden."""\n    cargados = []\n    total = 0\n\n    for objeto, peso in material.items():\n        # ¿Cabe, contando lo que ya llevo?\n        if total + peso <= maximo:\n            cargados.append(objeto)\n            total += peso\n\n    if len(cargados) < minimo:\n        print(f"Con {maximo} kg no llego a {minimo} objetos")\n        return []\n\n    print(f"Carga con {maximo} kg: {cargados}")\n    return cargados\n\nviaje_1 = cargar_furgoneta(material, 44)\nviaje_2 = cargar_furgoneta(material, 30, 3)',
      tambienValen: [
        'material = {"estufa": 18, "mesa": 14, "generador": 90, "farol": 6, "nevera": 30}\ndef cargar_furgoneta(material, maximo, minimo=1):\n    queda = maximo\n    lista = []\n    for p in material:\n        if material[p] > queda:\n            continue\n        lista.append(p)\n        queda -= material[p]\n    if len(lista) >= minimo:\n        print(f"Carga con {maximo} kg: {lista}")\n    else:\n        print(f"Con {maximo} kg no llego a {minimo} objetos")\n        lista = []\n    return lista\ncargar_furgoneta(material, 44)\ncargar_furgoneta(material, 30, 3)',
      ],
      pruebas: [
        ["cargar_furgoneta(material, 44) != ['estufa', 'mesa', 'farol', 'nevera']", 'Esas cuatro cosas suman 68 kg, y el máximo es de 44. Cada una cabe **por separado**, pero hay que contar lo que ya has cargado: compara `total + peso`.'],
        ["cargar_furgoneta(material, 44) == ['estufa', 'mesa', 'farol']", 'Con 44 kg caben la estufa (18), la mesa (32 en total) y el farol (38). El generador se salta, pero se siguen mirando los demás.'],
        ["cargar_furgoneta({'toldo': 26, 'cuerda': 18}, 44) == ['toldo', 'cuerda']", 'Un toldo de 26 kg y una cuerda de 18 suman justo 44 kg: llegar exactamente al máximo está permitido.'],
        ["cargar_furgoneta(material, 30, 3) == []", 'Con 30 kg solo caben dos cosas. Si se piden 3 como mínimo, tendría que devolver una lista vacía.'],
        ["cargar_furgoneta(material, 30, 2) == ['estufa', 'farol']", 'Con 30 kg y un mínimo de 2, valen la estufa y el farol: llegar justo al mínimo es suficiente.'],
        ["_muestra(cargar_furgoneta, material, 25, 4) == 'Con 25 kg no llego a 4 objetos'", 'Con 25 kg y un mínimo de 4, tendría que mostrar solo `Con 25 kg no llego a 4 objetos`.'],
        ["_muestra(cargar_furgoneta, {'toldo': 26}, 40) == \"Carga con 40 kg: ['toldo']\"", 'Con un único toldo de 26 kg y un máximo de 40 kg, tendría que mostrar solo `Carga con 40 kg: [\'toldo\']`.'],
      ],
      pistas: [
        'Además de la lista, necesitas llevar la cuenta de **cuánto has cargado**. Resuelve primero la carga de 44 kg; cuando funcione, añade el mínimo de objetos.',
        'Antes del bucle, `cargados = []` y `total = 0`. Dentro, `if total + peso <= maximo:`, y ahí un `append` y un `total += peso`. Debajo del bucle, el `if len(cargados) < minimo:` con su aviso y su `return []`.',
      ],
      explicacion: [
        ['    total = 0', 'El peso cargado hasta ahora. Dentro de la función, para que cada viaje empiece de cero.'],
        ['        if total + peso <= maximo:', 'Lo que llevo **más** este objeto. Con `peso <= maximo` solo sabrías si cabe él solo.'],
        ['            total += peso', 'Se actualiza únicamente al cargar: el generador no suma nada.'],
        ['    if len(cargados) < minimo:', 'Se comprueba al final, cuando la lista está completa.'],
        ['        return []', 'Termina aquí. Devolver una lista vacía, y no `None`, permite seguir usándola: `len(viaje_2)` funciona.'],
        ['viaje_2 = cargar_furgoneta(material, 30, 3)', 'La misma función con otras condiciones, sin tocar nada de dentro.'],
      ],
      errores: [
        'Poner un `break` al llegar al generador: dejaría fuera el farol, que sí cabía.',
        'Presentarlo como "la mejor carga": quedan 6 kg libres, y con la mesa y la nevera se llegaría a los 44 justos. La función respeta el **orden de prioridad**; si cambia el orden, cambia la carga. Dilo al entregar el resultado.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una cadena de cafeterías envía cada mes tres visitas secretas a cada local, que le ponen nota. Dirección quiere un informe que pueda repetir todos los meses: la media, el estado y qué local ha destacado.',
      enunciado: 'Escribe **dos** funciones:\n• `calcular_media(notas)`: devuelve la media de una lista, con dos decimales.\n• `evaluar_locales(locales)`: usa la anterior. Muestra una línea por local y **devuelve** un diccionario como `{"Centro": {"media": 8.0, "estado": "Correcto"}, …}`.\nEl estado es `"Excelente"` con un 9 o más, `"Correcto"` con un 5 o más y `"A mejorar"` en el resto.\nGuarda lo que devuelve en `resultado` y muestra qué local tiene la mejor media.',
      salida: 'Centro -> Correcto (8.0)\nPuerto -> Correcto (5.0)\nPlaya -> Excelente (9.67)\nEstación -> Correcto (5.67)\nMejor nota media: Playa con 9.67',
      codigoInicial: 'locales = {\n    "Centro": [6, 8, 10],\n    "Puerto": [7, 5, 3],\n    "Playa": [9, 10, 10],\n    "Estación": [5, 6, 6]\n}\n\n',
      solucion: 'locales = {\n    "Centro": [6, 8, 10],\n    "Puerto": [7, 5, 3],\n    "Playa": [9, 10, 10],\n    "Estación": [5, 6, 6]\n}\n\ndef calcular_media(notas):\n    """Devuelve la media de una lista de notas, con dos decimales."""\n    return round(sum(notas) / len(notas), 2)\n\ndef evaluar_locales(locales):\n    """Devuelve la media y el estado de cada local."""\n    evaluacion = {}\n    for nombre, notas in locales.items():\n        media = calcular_media(notas)\n        if media >= 9:\n            estado = "Excelente"\n        elif media >= 5:\n            estado = "Correcto"\n        else:\n            estado = "A mejorar"\n        print(f"{nombre} -> {estado} ({media})")\n        evaluacion[nombre] = {"media": media, "estado": estado}\n    return evaluacion\n\nresultado = evaluar_locales(locales)\n\n# La mejor media, a partir de lo que ha devuelto la función\nmejor = ""\nmejor_media = 0\nfor nombre, datos in resultado.items():\n    if datos["media"] > mejor_media:\n        mejor = nombre\n        mejor_media = datos["media"]\n\nprint(f"Mejor nota media: {mejor} con {mejor_media}")',
      tambienValen: [
        'locales = {"Centro": [6, 8, 10], "Puerto": [7, 5, 3], "Playa": [9, 10, 10], "Estación": [5, 6, 6]}\ndef calcular_media(notas):\n    total = 0\n    for n in notas:\n        total += n\n    return round(total / len(notas), 2)\ndef evaluar_locales(locales):\n    d = {}\n    mejor = None\n    for e in locales:\n        m = calcular_media(locales[e])\n        estado = "A mejorar"\n        if m >= 5:\n            estado = "Correcto"\n        if m >= 9:\n            estado = "Excelente"\n        d[e] = {"media": m, "estado": estado}\n        print(e, "->", estado, f"({m})")\n        if mejor == None or m > d[mejor]["media"]:\n            mejor = e\n    print("Mejor nota media:", mejor, "con",d[mejor]["media"])\n    return d\nresultado = evaluar_locales(locales)',
      ],
      pruebas: [
        ['calcular_media([6, 8, 10]) == 8', '`calcular_media([6, 8, 10])` tendría que devolver 8: la suma entre cuántas notas hay.'],
        ['calcular_media([10, 9, 10]) == 9.67', '`calcular_media([10, 9, 10])` tendría que devolver 9.67. Redondea con `round(numero, 2)`.'],
        ['calcular_media([10, 5]) == 7.5', 'Con dos notas, `calcular_media([10, 5])` es 7.5. ¿Divides entre `len(notas)`, y no entre 3?'],
        ["resultado == {'Centro': {'media': 8.0, 'estado': 'Correcto'}, 'Puerto': {'media': 5.0, 'estado': 'Correcto'}, 'Playa': {'media': 9.67, 'estado': 'Excelente'}, 'Estación': {'media': 5.67, 'estado': 'Correcto'}}", '`resultado` tiene que ser un diccionario con los cuatro locales, y dentro de cada uno, otro con las claves `"media"` y `"estado"`. Si solo sale un local, mira la sangría del `return`.'],
        ["evaluar_locales({'Norte': [9, 9], 'Sur': [4, 5, 5]}) == {'Norte': {'media': 9, 'estado': 'Excelente'}, 'Sur': {'media': 4.67, 'estado': 'A mejorar'}}", 'Con `{"Norte": [9, 9], "Sur": [4, 5, 5]}`, Norte tendría un 9 (Excelente) y Sur, un 4.67 (A mejorar). Revisa los límites y que la función use su parámetro.'],
        ["_codigo.count('calcular_media(') >= 2", 'El resultado es correcto, pero `evaluar_locales` tiene que **usar** `calcular_media`, en lugar de repetir la cuenta.'],
        ["'Mejor nota media: Río con 7.0' in ' '.join(_con(locales={'Faro': [6, 6], 'Río': [7, 7], 'Lago': [3, 3]})['_salida'].split())", 'Con otras notas (Faro un 6, Río un 7 y Lago un 3), la mejor tendría que ser Río, con 7.0. ¿Has escrito el nombre de Playa a mano, o te quedas con el último local?'],
      ],
      pistas: [
        'Ve por partes y prueba cada una: primero `calcular_media([6, 8, 10])`; cuando dé 8.0, la segunda función; y al final, la mejor. Esta última es la idea de "la mejor hasta ahora" del tema 6.',
        'Dentro de `evaluar_locales`: un diccionario vacío, un `for nombre, notas in locales.items():`, la media con `calcular_media(notas)`, los `if`/`elif`/`else` del estado, el `print` y `evaluacion[nombre] = {"media": media, "estado": estado}`. El `return`, debajo del bucle.',
      ],
      explicacion: [
        ['    return round(sum(notas) / len(notas), 2)', 'Una función pequeña, que hace una sola cosa. Se puede probar por separado.'],
        ['        media = calcular_media(notas)', 'Una función puede llamar a otra. Aquí ya no hay que pensar en cómo se calcula la media.'],
        ['        if media >= 9:', 'De más a menos exigente. En el `elif` ya se sabe que no llega al 9.'],
        ['        evaluacion[nombre] = {"media": media, "estado": estado}', 'Un diccionario dentro de otro: para cada local, sus dos datos.'],
        ['resultado = evaluar_locales(locales)', 'Como lo devuelve, se puede reutilizar: para la mejor media, un gráfico o un correo.'],
        ['    if datos["media"] > mejor_media:', '`datos` es el diccionario de cada local, y `datos["media"]`, su media.'],
      ],
      errores: [
        'Quedarse con que "Puerto está correcto": tiene un 5 justo y va cayendo, de un 7 a un 5 y a un **3**. La media esconde esa caída, y es justo lo que dirección querría saber.',
        'Escribir la cuenta de la media dentro de la segunda función: si mañana la última visita vale el doble, tendrás que buscar en cuántos sitios la copiaste.',
        'Mostrar los datos sin devolverlos: el informe se vería bien, pero no podrías sacar la mejor media sin repetirlo todo.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`def nombre(parametros):` la **crea**; `nombre(datos)` la **ejecuta**. Los paréntesis van siempre.',
      '`return` **devuelve** un valor y termina la función. `print` solo lo enseña. Sin `return`, da `None`.',
      'Guarda lo que devuelve: `total = calcular(…)`. Lo de dentro **no existe fuera**.',
      'Valor por defecto: `def precio(p, iva=21):`. Primero los obligatorios.',
      'Dos resultados: `return total, media` → `t, m = resumen(ventas)`.',
      '¿Un bucle dentro? La lista vacía, **antes** del `for`; el `return`, **debajo** y a su altura.',
      'Texto con variables: `f"{nombre} ha vendido {total} €"`. No olvides la `f`.',
      'Una buena función: nombre con verbo, docstring, **una sola tarea** y un `return`.',
    ],
    codigo: "def ventas_altas(ventas, minimo=100):\n    \"\"\"Devuelve las ventas que llegan al mínimo.\"\"\"\n    altas = []\n    for v in ventas:\n        if v >= minimo:\n            altas.append(v)\n    return altas\n\nnormales = ventas_altas([80, 120, 300])\ngrandes = ventas_altas([80, 120, 300], 200)\nprint(f'Altas: {normales} · Muy altas: {grandes}')",
  },

  test: [
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'def doble(n):\n    return n * 2\n\ndoble(5)\nprint(doble(3) + 1)',
      opciones: ['`7`', '`10` y `7`', '`None`', '`8`'],
      correcta: 0,
      explicacion: '`doble(5)` se ejecuta y devuelve 10, pero nadie lo guarda ni lo muestra: se pierde. Después, `doble(3)` da 6, y 6 + 1 son 7.',
    },
    {
      pregunta: 'Con `nombre = "Ana"` y `total = 1200`, ¿qué línea muestra `Ana ha vendido 1200 €`?',
      opciones: [
        '`print(f"{nombre} ha vendido {total} €")`',
        '`print("{nombre} ha vendido {total} €")`',
        '`print(f"nombre ha vendido total €")`',
        '`print("nombre" + " ha vendido " + total + " €")`',
      ],
      correcta: 0,
      explicacion: 'Hacen falta las dos cosas: la `f` delante y las llaves alrededor de cada variable. La segunda muestra las llaves, la tercera muestra las palabras `nombre` y `total`, y la cuarta da error al juntar un texto con un número.',
    },
    {
      pregunta: '¿Qué devuelve `creador_acronimos("Escuela de Baile Moderno")`?',
      codigoPregunta: 'def creador_acronimos(frase):\n    acronimo = ""\n    for palabra in frase.split():\n        acronimo += palabra[0].upper()\n    return acronimo',
      opciones: ['`"EDBM"`', '`"EBM"`', '`"EdBM"`', '`"E"`'],
      correcta: 0,
      explicacion: 'Junta la inicial de **cada** palabra, en mayúscula, y "de" también cuenta. Saldría solo `"E"` si el `return` estuviera dentro del bucle.',
    },
    {
      pregunta: '¿Qué pasa al ejecutar esto?',
      codigoPregunta: 'def sumar_envio(precio):\n    total = precio + 5\n    return total\n\nsumar_envio(20)\nprint(total)',
      opciones: [
        'Da un error: `total` no existe fuera de la función',
        'Muestra `25`',
        'Muestra `None`',
        'Muestra `20`',
      ],
      correcta: 0,
      explicacion: '`total` desaparece cuando la función termina. `return` saca su **valor**, no la variable: hay que guardarlo, `total = sumar_envio(20)`.',
    },
    {
      pregunta: 'La tienda aplica casi siempre un 10 % de descuento. Hoy quieres un **25 %** para un artículo de 80 €. ¿Cómo llamas a la función?',
      codigoPregunta: 'def precio_final(precio, descuento=10):\n    return precio - precio * descuento / 100',
      opciones: [
        '`precio_final(80, 25)`',
        '`precio_final(80)`',
        '`precio_final(25, 80)`',
        '`precio_final(80), 25`',
      ],
      correcta: 0,
      explicacion: 'Los datos van en el orden del `def`: primero el precio y después el descuento. Con `precio_final(80)` se aplicaría el 10 % por defecto, y con los datos cruzados, un 80 % a un artículo de 25 €.',
    },
  ],
};
