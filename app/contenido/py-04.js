// Tema PY-4 · Operadores
// Las comprobaciones con `_con(edad=18)` vuelven a ejecutar el código con otros datos: así se ve si la condición
// está bien pensada (por ejemplo, `>` en lugar de `>=`) y no solo si acierta con los datos del enunciado.
// El `if "Ana" in …` se enseña con print: el `if` es del tema 5.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Un dato solo dice poco; lo útil es lo que **calculas** y lo que **decides** con él. ¿Cuánto ha crecido el negocio? ¿Este cliente cumple las condiciones de la promoción? ¿Esta dirección está en la zona de reparto? Con los operadores haces la cuenta y conviertes una regla de negocio en un `True` o un `False`.',

  explicacion: {
    bullets: [
      '**Aritméticos**: `+`, `-`, `*` y `/` son las cuentas de siempre, y `**` es la potencia. La división `/` da siempre un decimal: `6 / 2` es `3.0`.',
      '`//` da la división **sin decimales** y `%` da **lo que sobra**. Con 17 huevos en cajas de 6: `17 // 6` son 2 cajas llenas y `17 % 6` son 5 huevos sueltos.',
      'Un truco con `%`: si `a % b` da `0`, no sobra nada, así que `a` es múltiplo de `b`. `n % 2 == 0` dice si `n` es par.',
      '**Asignación**: `stock += 30` es una forma corta de `stock = stock + 30`. Igual con `-=`, `*=`, `/=`… La variable tiene que existir antes.',
      '**Comparación**: `>`, `<`, `>=`, `<=`, `==` (igual) y `!=` (distinto). El resultado es un booleano, `True` o `False`, y se puede guardar en una variable.',
      '**Lógicos**: `and` pide que se cumplan **las dos** condiciones; `or`, que se cumpla **al menos una**; `not` da **lo contrario**.',
      '**Pertenencia**: `x in lista` dice si `x` está dentro, y `x not in lista`, si no está. También vale con tuplas, textos y diccionarios (ahí busca entre las **claves**).',
      '**Orden**: paréntesis → `**` → `*` `/` `//` `%` → `+` `-` → comparaciones → `not` → `and` → `or`. Si dudas, **pon paréntesis**: aclaran la cuenta a quien la lea.',
    ],
    sintaxis: [
      { codigo: 'cajas = 17 // 6', nota: 'División entera: 2 cajas llenas.' },
      { codigo: 'sueltos = 17 % 6', nota: 'El resto: sobran 5.' },
      { codigo: 'stock += 30', nota: 'Suma 30 a lo que ya había en stock y lo guarda.' },
      { codigo: 'es_mayor = edad > 18', nota: 'Compara y guarda la respuesta: True o False.' },
      { codigo: 'acceso = es_mayor and premium', nota: 'True solo si se cumplen las dos cosas.' },
      { codigo: "en_zona = '08018' in zonas", nota: 'True si ese código está en la lista zonas.' },
      { codigo: 'media = (a + b) / 2', nota: 'Los paréntesis hacen que se sume antes de dividir.' },
    ],
    operadoresTitulo: 'Los operadores, de un vistazo',
    operadoresColumnas: ['Operador', 'Qué hace'],
    operadores: [
      { op: '+  -  *  /', significa: 'sumar, restar, multiplicar y dividir', ejemplo: '7 / 2 → 3.5' },
      { op: '//', significa: 'división entera (sin decimales)', ejemplo: '7 // 2 → 3' },
      { op: '%', significa: 'el resto: lo que sobra al dividir', ejemplo: '16 % 5 → 1' },
      { op: '**', significa: 'potencia', ejemplo: '2 ** 4 → 16' },
      { op: '+=  -=  *=  /=', significa: 'hacer la cuenta y guardarla en la misma variable', ejemplo: 'x = 3; x += 2 → 5' },
      { op: '==  !=', significa: 'igual · distinto', ejemplo: '4 != 7 → True' },
      { op: '>  <  >=  <=', significa: 'mayor, menor, mayor o igual, menor o igual', ejemplo: '6 <= 6 → True' },
      { op: 'and  or  not', significa: 'las dos · al menos una · lo contrario', ejemplo: 'not True → False' },
      { op: 'in  not in', significa: 'está dentro · no está dentro', ejemplo: '3 in [1, 2, 3] → True' },
    ],
    ejemplos: [
      {
        titulo: 'Las cuentas y el orden: aritméticos y paréntesis',
        codigo: "var1 = 17\nvar2 = 5\n\nprint('División: ', var1 / var2)\nprint('División entera: ', var1 // var2)\nprint('Resto: ', var1 % var2)\nprint('Potencia: ', var2 ** 2)\n\n# Sin paréntesis, la multiplicación va antes que la suma\nprint(2 + 3 * 4)\n\n# Con paréntesis, primero la suma\nprint((2 + 3) * 4)",
        comentarios: [
          '`var1 / var2` da `3.4`. `var1 // var2` se queda con la parte entera, `3`, y `var1 % var2` da lo que falta para llegar a 17: `2` (porque 5 × 3 = 15).',
          '`var2 ** 2` es 5 al cuadrado: `25`.',
          '`2 + 3 * 4` da `14`: primero 3 × 4 y después + 2. Con paréntesis, `(2 + 3) * 4` da `20`.',
        ],
        minireto: {
          pregunta: 'Cambia `var1` por `20` y piensa antes de ejecutar: ¿qué darán la división, la división entera y el resto?',
          respuesta: '`4.0`, `4` y `0`. El resto es 0 porque 20 es múltiplo de 5, y `/` da un decimal aunque la división sea exacta.',
        },
      },
      {
        titulo: 'Actualizar una variable: += y -=',
        codigo: "# Unidades en el almacén\nstock = 100\n\n# Se venden 30\nstock -= 30\nprint('Después de la venta: ', stock)\n\n# Llegan 50 del proveedor\nstock += 50\nprint('Después de la entrega: ', stock)",
        comentarios: [
          '`stock -= 30` lee lo que hay (100), le resta 30 y guarda el resultado: 70. Es lo mismo que `stock = stock - 30`.',
          '`stock += 50` parte de 70, no de 100: cada línea sigue desde el último valor. Acaba en 120.',
        ],
        minireto: {
          pregunta: 'Cambia `stock += 50` por `stock =+ 50`, con los símbolos al revés. ¿Da error? ¿Cuánto vale `stock`?',
          respuesta: 'No da error, y eso es lo peligroso: `stock =+ 50` significa "guarda +50", así que `stock` vale **50** y se pierde lo que había.',
        },
      },
      {
        titulo: 'Comparar y combinar condiciones: and, or, not',
        codigo: "a = 7\nb = 3\n\n# Comparaciones: dan True o False\nprint(a > b)\nprint(a == b)\n\n# Dos condiciones a la vez\nprint('and: ', (a > b) and (a == b))\nprint('or: ', (a > b) or (a == b))\n\n# Lo contrario\nprint('not: ', not (a != b))",
        comentarios: [
          '`a > b` es `True` (7 es mayor que 3) y `a == b` es `False`.',
          'Con `and` sale `False`, porque la segunda falla. Con `or` sale `True`, porque basta con la primera.',
          '`a != b` es `True` (son distintos) y `not` le da la vuelta: `False`.',
        ],
        minireto: {
          pregunta: 'Cambia `b = 3` por `b = 7`. ¿Cuáles de los cinco resultados cambian?',
          respuesta: '`a > b` pasa a `False`, `a == b` a `True` y el `not` a `True`. El `and` sigue en `False` (ahora falla la primera) y el `or` sigue en `True` (ahora se cumple la segunda).',
        },
      },
      {
        titulo: 'Buscar dentro: in y not in',
        codigo: "lista_deportes = ['futbol', 'tenis', 'natación']\n\nprint('tenis' in lista_deportes)\nprint('karate' in lista_deportes)\nprint('karate' not in lista_deportes)\n\n# En un diccionario se busca entre las claves\npuntuaciones = {'Toledo': 85, 'Cuenca': 92, 'Soria': 78}\nprint('Cuenca' in puntuaciones)\nprint(92 in puntuaciones)\n\n# En un texto se busca un trozo\nprint('@gmail' in 'usuario@gmail.com')",
        comentarios: [
          "`'tenis' in lista_deportes` es `True`. Con `karate`, `in` da `False` y `not in` da `True`.",
          "`'Cuenca' in puntuaciones` es `True` porque es una **clave**. `92` es un valor, no una clave: `False`.",
          'En un texto, `in` busca un trozo seguido de letras, tal como está escrito.',
        ],
        minireto: {
          pregunta: "Cambia `92 in puntuaciones` por `92 in puntuaciones.values()`. ¿Qué sale ahora?",
          respuesta: '`True`. `.values()` da los valores (85, 92 y 78), y ahí sí está el 92.',
        },
      },
    ],
    erroresTipicos: [
      'Confundir `=` con `==`: uno **guarda** un valor y el otro **pregunta** si dos valores son iguales.',
      'Escribir `=>`, `=<` o `=!`: el `=` va siempre el segundo (`>=`, `<=`, `!=`). Y el `<>` de SQL aquí es `!=`.',
      'No repetir la variable: `edad >= 18 and <= 65` da error. Cada lado es una condición completa: `edad >= 18 and edad <= 65`.',
      'Mezclar `and` y `or` sin paréntesis: el `and` va antes, y la regla puede cambiar sin que salga ningún error.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Operadores")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=4207s',
      duracion: '27 min (de 1:10:07 a 1:37:11) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Por partes: aritméticos (1:12:31), lógicos (1:22:44), relacionales (1:29:13) y de asignación (1:34:01). Es el mismo curso de los temas anteriores.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una panadería reparte 17 cruasanes en bolsas de 5 y quiere saber cuántas bolsas llena y cuántos cruasanes le sobran. ¿Qué muestra este código?',
      codigo: 'cruasanes = 17\npor_bolsa = 5\n\nprint(cruasanes // por_bolsa)\nprint(cruasanes % por_bolsa)',
      opciones: [
        { texto: '`3` y, debajo, `2`', porque: '`17 // 5` es la división sin decimales: 3 bolsas llenas (15 cruasanes). `17 % 5` es lo que sobra: 2.' },
        { texto: '`3.4` y, debajo, `2`', porque: '`3.4` es lo que da `/`. Con `//` solo queda la parte entera, 3: no existen 3.4 bolsas llenas.' },
        { texto: '`3` y, debajo, `0.4`', porque: '`%` no da los decimales de la división, sino las unidades que sobran: 17 − 15 = 2.' },
        { texto: '`2` y, debajo, `3`', porque: 'Es al revés: `//` da las bolsas llenas (3) y `%`, los cruasanes que sobran (2).' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda da el envío gratis a los **socios** y a los **mayores de 65**, pero en los dos casos **solo si la compra pasa de 50 €**. Alguien ha escrito la regla así. ¿Qué muestra para este cliente, y es lo que quiere la tienda?',
      codigo: 'es_socio = True\nedad = 40\nimporte = 30\n\nenvio_gratis = es_socio or edad > 65 and importe > 50\nprint(envio_gratis)',
      opciones: [
        { texto: '`True`, y está mal: la compra es de 30 €', porque: 'El `and` va antes que el `or`, así que Python lee `es_socio or (edad > 65 and importe > 50)`: a un socio no se le mira el importe. Lo correcto es `(es_socio or edad > 65) and importe > 50`.' },
        { texto: '`False`, y está bien: la compra no llega a 50 €', porque: 'Eso es lo que querría la tienda, pero le faltan los paréntesis. Sin ellos, el `and` solo une `edad > 65` con `importe > 50`, y ser socio ya basta.' },
        { texto: '`True`, y está bien: es socio', porque: 'Sale `True`, pero la tienda también les pide a los socios una compra de más de 50 €, y esta es de 30 €.' },
        { texto: 'Un error, porque no se pueden mezclar `and` y `or`', porque: 'Sí se pueden mezclar. Precisamente por eso es peligroso: no avisa, y el resultado puede no ser el que querías.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'El almacén de una tienda lleva el stock de un producto que se guarda en cajas de 12. Si quedan **110 unidades o menos**, hay que pedir más al proveedor.',
      enunciado: 'Completa cada hueco con el operador que toca. Fíjate en los comentarios.',
      plantilla: 'stock = 140\npor_caja = 12\n\n# Se venden 55 unidades\nstock [[-=]] 55\n\n# Llegan 25 unidades\nstock [[+=]] 25\n\n# Cajas llenas y unidades sueltas\ncajas = stock [[//]] por_caja\nsueltas = stock [[%]] por_caja\n\n# ¿Quedan 110 unidades o menos?\nreponer = stock [[<=]] 110\n\nprint("Stock:", stock)\nprint("Cajas llenas:", cajas)\nprint("Sueltas:", sueltas)\nprint("¿Reponer?:", reponer)',
      solucion: 'stock = 140\npor_caja = 12\n\n# Se venden 55 unidades\nstock -= 55\n\n# Llegan 25 unidades\nstock += 25\n\n# Cajas llenas y unidades sueltas\ncajas = stock // por_caja\nsueltas = stock % por_caja\n\n# ¿Quedan 110 unidades o menos?\nreponer = stock <= 110\n\nprint("Stock:", stock)\nprint("Cajas llenas:", cajas)\nprint("Sueltas:", sueltas)\nprint("¿Reponer?:", reponer)',
      salida: 'Stock: 110\nCajas llenas: 9\nSueltas: 2\n¿Reponer?: True',
      pruebas: [
        ['stock == 110', 'Al vender, el stock **baja** 55; al recibir, **sube** 25. Usa los operadores que hacen la cuenta y la guardan a la vez.'],
        ['cajas == 9 and sueltas == 2', 'Las cajas llenas son la división sin decimales, y las sueltas, lo que sobra.'],
        ["_con(stock=100)['reponer'] == True and _con(stock=200)['reponer'] == False", 'El aviso tiene que saltar con 110 unidades **o menos**: hace falta una comparación que incluya el propio 110 y todo lo que hay por debajo.'],
      ],
      pistas: [
        'Los dos primeros cambian `stock` y guardan el resultado. Los dos siguientes son las dos divisiones "especiales". El último compara.',
        'Restar y guardar, sumar y guardar, división entera, resto, menor o igual.',
      ],
      explicacion: [
        ['stock -= 55', 'Resta 55 y guarda el resultado: 140 − 55 = 85.'],
        ['stock += 25', 'Suma 25 a lo que quedaba: 85 + 25 = 110.'],
        ['cajas = stock // por_caja', '110 entre 12, sin decimales: 9 cajas llenas (108 unidades).'],
        ['sueltas = stock % por_caja', 'Lo que no llena una caja: 110 − 108 = 2.'],
        ['reponer = stock <= 110', '"110 o menos" incluye el 110, así que es `<=`. Con `<` saldría `False` y el pedido llegaría tarde.'],
      ],
      errores: [
        'Escribir `stock =- 55`: no resta, guarda el número −55.',
        'Usar `/` para las cajas: da `9.166666666666666`, y no se puede mandar un sexto de caja.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una bodega prepara un envío de **1270 botellas**. Van en cajas de 24, y las cajas llenas se apilan en palets de 10 cajas. El transportista cobra por palet y necesita saber qué va a cargar.',
      enunciado: 'Calcula las cajas llenas (`cajas`), las botellas que se quedan fuera de ellas (`sueltas`) y los palets completos que salen con esas cajas (`palets`). Muéstralo así:',
      salida: 'Cajas llenas: 52\nBotellas sueltas: 22\nPalets completos: 5',
      codigoInicial: 'botellas = 1270\npor_caja = 24\npor_palet = 10\n\n',
      solucion: 'botellas = 1270\npor_caja = 24\npor_palet = 10\n\n# División entera para lo que se llena, resto para lo que sobra\ncajas = botellas // por_caja\nsueltas = botellas % por_caja\n\n# Los palets se llenan con cajas, no con botellas\npalets = cajas // por_palet\n\nprint("Cajas llenas:", cajas)\nprint("Botellas sueltas:", sueltas)\nprint("Palets completos:", palets)',
      tambienValen: [
        'botellas = 1270\npor_caja = 24\npor_palet = 10\ncajas = int(botellas / por_caja)\nsueltas = botellas - cajas * por_caja\npalets = int(cajas / por_palet)\nprint("Cajas llenas:", cajas)\nprint("Botellas sueltas:", sueltas)\nprint("Palets completos:", palets)',
      ],
      pruebas: [
        ['cajas == 52', '`cajas` son las cajas **llenas**: la división sin decimales de las botellas entre las que caben en una caja.'],
        ['sueltas == 22', '`sueltas` es lo que sobra después de llenar las cajas: el resto de esa misma división.'],
        ['palets == 5', '`palets` sale de las **cajas**, no de las botellas: cuántos grupos de 10 cajas se completan.'],
        ["_con(botellas=240)['cajas'] == 10 and _con(botellas=240)['sueltas'] == 0 and _con(botellas=240)['palets'] == 1", 'Con estos datos sale bien, pero con 240 botellas no. Usa las variables en las cuentas, no los números escritos a mano.'],
      ],
      pistas: [
        'Hay un operador para "cuántas veces cabe entero" y otro para "cuánto sobra".',
        '`//` para las cajas y los palets, `%` para las botellas sueltas. Los palets se calculan a partir de `cajas`.',
      ],
      explicacion: [
        ['cajas = botellas // por_caja', '1270 entre 24 da 52.9…: 52 cajas llenas. `//` quita los decimales, **no redondea** a 53.'],
        ['sueltas = botellas % por_caja', '52 cajas son 1248 botellas; hasta 1270 sobran 22.'],
        ['palets = cajas // por_palet', '52 cajas en grupos de 10: 5 palets completos (y quedan 2 cajas fuera).'],
        ['print("Cajas llenas:", cajas)', 'Cada dato con su texto delante, separados por una coma.'],
      ],
      errores: [
        'Calcular los palets con `botellas // por_palet`: da 127, porque cada palet lleva 10 **cajas**, no 10 botellas.',
        'Usar `/`: da `52.916666666666664`. Es un dato correcto, pero no responde a "cuántas cajas llenas".',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una plataforma de cursos online empezó el trimestre con **800 suscriptores**. En enero entraron 230, en febrero se dieron de baja 70 y en marzo entraron 40. Dirección quería crecer **al menos un 20 %**.',
      enunciado: 'Guarda en `inicio` los suscriptores del principio y ve actualizando `suscriptores` mes a mes con `+=` y `-=`. Después calcula el crecimiento en porcentaje (`crecimiento`: lo que ha cambiado, entre lo que había al principio, por 100) y si se ha llegado al objetivo (`objetivo_cumplido`).',
      salida: 'Suscriptores: 1000\nCrecimiento (%): 25.0\n¿Objetivo cumplido?: True',
      codigoInicial: 'suscriptores = 800\n\n',
      solucion: 'suscriptores = 800\n\n# Guardamos el punto de partida antes de cambiarlo\ninicio = suscriptores\n\nsuscriptores += 230   # enero\nsuscriptores -= 70    # febrero\nsuscriptores += 40    # marzo\n\n# Cuánto ha cambiado, respecto a lo que había\ncrecimiento = (suscriptores - inicio) / inicio * 100\nobjetivo_cumplido = crecimiento >= 20\n\nprint("Suscriptores:", suscriptores)\nprint("Crecimiento (%):", crecimiento)\nprint("¿Objetivo cumplido?:", objetivo_cumplido)',
      tambienValen: [
        'suscriptores = 800\ninicio = 800\nsuscriptores += 230\nsuscriptores -= 70\nsuscriptores += 40\ncrecimiento = (suscriptores / inicio - 1) * 100\nobjetivo_cumplido = crecimiento >= 20\nprint("Suscriptores:", suscriptores)\nprint("Crecimiento (%):", crecimiento)\nprint("¿Objetivo cumplido?:", objetivo_cumplido)',
      ],
      pruebas: [
        ['inicio == 800', '`inicio` tiene que guardar los 800 suscriptores del principio. Créala **antes** de empezar a cambiar `suscriptores`.'],
        ['suscriptores == 1000', '`suscriptores` tiene que acabar en 1000: +230 en enero, −70 en febrero y +40 en marzo.'],
        ["'+=' in _codigo and '-=' in _codigo", 'Actualiza `suscriptores` con `+=` y `-=`, como pide el enunciado.'],
        ['abs(crecimiento - 25) < 1e-9', 'El crecimiento es (final − inicio) / inicio × 100. ¿Has puesto la resta entre paréntesis? ¿Divides entre el valor del **principio**?'],
        ['objetivo_cumplido == True', '`objetivo_cumplido` es una comparación: si `crecimiento` llega al 20 o lo supera.'],
      ],
      pistas: [
        'Si cambias `suscriptores` sin guardar antes el valor inicial, ya no podrás comparar. Y en el porcentaje, primero va la resta.',
        '`inicio = suscriptores` al principio. Después, `(suscriptores - inicio) / inicio * 100`.',
      ],
      explicacion: [
        ['inicio = suscriptores', 'Copia el 800 antes de tocar nada. Con números, cambiar después `suscriptores` no afecta a `inicio`.'],
        ['suscriptores += 230   # enero', 'Suma y guarda: 1030.'],
        ['suscriptores -= 70    # febrero', 'Resta y guarda: 960.'],
        ['suscriptores += 40    # marzo', 'Acaba en 1000.'],
        ['crecimiento = (suscriptores - inicio) / inicio * 100', '(1000 − 800) / 800 × 100 = 25. Sin los paréntesis, Python dividiría primero `inicio / inicio`.'],
        ['objetivo_cumplido = crecimiento >= 20', '"Al menos un 20 %" incluye el 20: `>=`. Da `True`.'],
      ],
      errores: [
        'Dividir entre el valor final: el crecimiento se mide respecto a lo que había **al principio**. Entre 1000 saldría un 20 %.',
        'Olvidar los paréntesis: `suscriptores - inicio / inicio * 100` da `900.0`, un crecimiento imposible.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una librería online regala el envío en los pedidos de **más de 50 €** si el cliente es **socio**. Además, a los que gastan esa cantidad pero **no** son socios los quiere invitar a que se hagan.',
      enunciado: 'Con los datos del pedido del editor, guarda en `envio_gratis` si se le regala el envío y en `invitar` si hay que mandarle la invitación. Los dos tienen que ser `True` o `False` calculados con operadores. Tu código tiene que servir para cualquier pedido.',
      salida: '¿Envío gratis?: True\n¿Invitar a hacerse socio?: False',
      codigoInicial: 'importe = 75\nsocio = True\n\n',
      solucion: 'importe = 75\nsocio = True\n\n# Las dos condiciones a la vez\nenvio_gratis = importe > 50 and socio\n\n# Llega al importe, pero no es socio\ninvitar = importe > 50 and not socio\n\nprint("¿Envío gratis?:", envio_gratis)\nprint("¿Invitar a hacerse socio?:", invitar)',
      tambienValen: [
        'importe = 75\nsocio = True\nenvio_gratis = (importe > 50) and (socio == True)\ninvitar = (importe > 50) and (socio != True)\nprint("¿Envío gratis?:", envio_gratis)\nprint("¿Invitar a hacerse socio?:", invitar)',
      ],
      pruebas: [
        ['envio_gratis == True and invitar == False', 'Este pedido es de 75 € y de un socio: tiene el envío gratis y no necesita la invitación.'],
        ["_con(importe=50)['envio_gratis'] == False", 'Con un pedido de 50 € justos, `envio_gratis` tendría que dar `False`: se piden **más** de 50.'],
        ["_con(socio=False)['envio_gratis'] == False and _con(importe=30)['envio_gratis'] == False", 'Hacen falta **las dos** cosas: el importe y ser socio. Con otro cliente que solo cumple una, tu código da `True`.'],
        ["_con(socio=False)['invitar'] == True", 'Con un pedido de 75 € de alguien que **no** es socio, `invitar` tendría que dar `True`.'],
        ["_con(importe=30, socio=False)['invitar'] == False", 'Con un pedido de 30 € no se manda la invitación, aunque no sea socio: el importe también cuenta.'],
      ],
      pistas: [
        '"Más de 50 **y** socio" es un operador lógico entre dos condiciones. "**No** es socio" es otro.',
        '`socio` ya vale `True` o `False`: se puede usar tal cual. Lo contrario es `not socio`.',
      ],
      explicacion: [
        ['envio_gratis = importe > 50 and socio', '`importe > 50` da `True` y `socio` ya es `True`: con `and`, las dos se cumplen.'],
        ['invitar = importe > 50 and not socio', '`not socio` le da la vuelta: `False`. Como falla una de las dos, el resultado es `False`.'],
        ['print("¿Envío gratis?:", envio_gratis)', 'Muestra el booleano guardado.'],
      ],
      errores: [
        'Escribir `importe >= 50`: cuenta los de 50 justos, y la regla dice **más** de 50. Prueba siempre el valor del límite.',
        "Poner `socio == 'True'`, con comillas: compara un booleano con un texto y da siempre `False`.",
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Un museo cierra los **lunes y los martes**, y solo tiene guías en algunos **idiomas**. Antes de vender una visita guiada, la web lo tiene que comprobar.',
      enunciado: 'Crea la lista `cierre` con `"lunes"` y `"martes"`. Después guarda en `cerrado` si el día de la visita está en ella, en `hay_guia` si el idioma está entre los que hablan los guías y en `hay_visita` si se puede vender: que haya guía y que **no** esté cerrado.',
      salida: '¿Está cerrado?: True\n¿Hay guía?: True\n¿Hay visita?: False',
      codigoInicial: 'dia = "lunes"\nidioma = "italiano"\nidiomas_guia = ["catalan", "ingles", "italiano", "frances"]\n\n',
      solucion: 'dia = "lunes"\nidioma = "italiano"\nidiomas_guia = ["catalan", "ingles", "italiano", "frances"]\n\ncierre = ["lunes", "martes"]\n\n# ¿Está dentro de la lista?\ncerrado = dia in cierre\nhay_guia = idioma in idiomas_guia\n\n# Las dos condiciones para vender\nhay_visita = hay_guia and not cerrado\n\nprint("¿Está cerrado?:", cerrado)\nprint("¿Hay guía?:", hay_guia)\nprint("¿Hay visita?:", hay_visita)',
      tambienValen: [
        'dia = "lunes"\nidioma = "italiano"\nidiomas_guia = ["catalan", "ingles", "italiano", "frances"]\ncierre = ("lunes", "martes")\ncerrado = dia in cierre\nhay_guia = idioma in idiomas_guia\nhay_visita = idioma in idiomas_guia and dia not in cierre\nprint("¿Está cerrado?:", cerrado)\nprint("¿Hay guía?:", hay_guia)\nprint("¿Hay visita?:", hay_visita)',
      ],
      pruebas: [
        ["'lunes' in cierre and 'martes' in cierre and len(cierre) == 2", '`cierre` tiene que tener dos elementos: `"lunes"` y `"martes"`, en minúscula.'],
        ["cerrado == True and _con(dia='jueves')['cerrado'] == False", '`cerrado` tiene que decir si `dia` está en la lista `cierre`: `True` con lunes y `False` con jueves.'],
        ["hay_guia == True and _con(idioma='chino')['hay_guia'] == False", '`hay_guia` tiene que decir si `idioma` está en `idiomas_guia`: con `"chino"`, que no está, tendría que dar `False`.'],
        ["hay_visita == False and _con(dia='jueves')['hay_visita'] == True", 'Un lunes no hay visita, pero un **jueves** en el mismo idioma sí. Revisa el `not`.'],
        ["_con(dia='jueves', idioma='chino')['hay_visita'] == False", 'Un jueves, pero en un idioma sin guía, no hay visita: tienen que cumplirse **las dos** condiciones.'],
      ],
      pistas: [
        'Para saber si algo está en una lista hay un operador que se lee casi como en inglés.',
        '`dia in cierre` da `True` o `False`. Para la visita, junta `hay_guia` con lo contrario de `cerrado`.',
      ],
      explicacion: [
        ['cierre = ["lunes", "martes"]', 'Los días en que no se abre.'],
        ['cerrado = dia in cierre', '"lunes" está en la lista: `True`.'],
        ['hay_guia = idioma in idiomas_guia', '"italiano" también está: `True`. Ojo con las mayúsculas: `"Italiano"` no está.'],
        ['hay_visita = hay_guia and not cerrado', 'Hay guía, pero el museo está cerrado: `True and False` da `False`.'],
      ],
      errores: [
        'Escribir `dia == cierre`: compara un texto con la lista entera y da siempre `False`. Para buscar dentro, `in`.',
        'Escribir `dia == "lunes" or "martes"`: el segundo lado no es una comparación y la condición se cumple siempre. Sería `dia == "lunes" or dia == "martes"`, o mejor `in`.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un servicio de bicis compartidas quiere que su app decida sola qué puede hacer cada persona. Tienes en el editor la ficha de Nil. Las reglas:\n• **Hacer otro viaje**: si hoy ha hecho menos viajes que su límite.\n• **Bici eléctrica**: con más de 16 años y el plan plus.\n• **Estado OK**: si puede hacer alguna de las dos cosas anteriores.',
      enunciado: 'Calcula cuántos viajes le quedan hoy (`viajes_restantes`) y, con `True` o `False`, `otro_viaje`, `electrica` y `estado_ok`. Muéstralo como en la salida esperada.',
      salida: 'Viajes que le quedan: 4\n¿Otro viaje?: True\n¿Bici eléctrica?: False\n¿Estado OK?: True',
      codigoInicial: 'usuario = "Nil"\nedad = 22\nplan_plus = False\nviajes_hoy = 2\nlimite_viajes = 6\n\n',
      solucion: 'usuario = "Nil"\nedad = 22\nplan_plus = False\nviajes_hoy = 2\nlimite_viajes = 6\n\nviajes_restantes = limite_viajes - viajes_hoy\n\n# Cada regla, en su variable\notro_viaje = viajes_hoy < limite_viajes\nelectrica = edad > 16 and plan_plus\n\n# Basta con una de las dos\nestado_ok = otro_viaje or electrica\n\nprint("Viajes que le quedan:", viajes_restantes)\nprint("¿Otro viaje?:", otro_viaje)\nprint("¿Bici eléctrica?:", electrica)\nprint("¿Estado OK?:", estado_ok)',
      tambienValen: [
        'usuario = "Nil"\nedad = 22\nplan_plus = False\nviajes_hoy = 2\nlimite_viajes = 6\nviajes_restantes = limite_viajes - viajes_hoy\notro_viaje = viajes_restantes > 0\nelectrica = plan_plus == True and edad > 16\nestado_ok = electrica or otro_viaje\nprint("Viajes que le quedan:", viajes_restantes)\nprint("¿Otro viaje?:", otro_viaje)\nprint("¿Bici eléctrica?:", electrica)\nprint("¿Estado OK?:", estado_ok)',
      ],
      pruebas: [
        ['viajes_restantes == 4', '`viajes_restantes` es el límite menos los que ya ha hecho.'],
        ["otro_viaje == True and _con(viajes_hoy=6)['otro_viaje'] == False", 'Nil puede hacer otro (lleva 2 de 6), pero alguien con 6 viajes de 6 ya está en el límite y no podría.'],
        ["electrica == False and _con(plan_plus=True)['electrica'] == True", 'Nil no tiene el plan plus, así que no puede coger la eléctrica. Con el plan plus y 22 años, sí podría.'],
        ["_con(plan_plus=True, edad=16)['electrica'] == False", 'Con 16 años justos no hay bici eléctrica: se piden **más** de 16.'],
        ["estado_ok == True and _con(viajes_hoy=6)['estado_ok'] == False", 'El estado es OK si se cumple **alguna** de las dos: aquí puede hacer otro viaje, y basta. Si no cumple ninguna, tiene que dar `False`.'],
        ["_con(viajes_hoy=6, plan_plus=True)['estado_ok'] == True", 'Alguien que no puede hacer más viajes pero sí coger la eléctrica también está en estado OK: con una de las dos basta.'],
      ],
      pistas: [
        'Traduce cada regla por separado: una resta, una comparación, dos condiciones que se cumplen a la vez y una "o la otra".',
        '`otro_viaje` compara los viajes de hoy con el límite. `electrica` lleva `and` y `estado_ok` lleva `or`, usando las dos variables anteriores.',
      ],
      explicacion: [
        ['viajes_restantes = limite_viajes - viajes_hoy', '6 − 2 = 4.'],
        ['otro_viaje = viajes_hoy < limite_viajes', '2 es menor que 6: `True`. Con `<=`, quien ya lleva 6 podría hacer un séptimo.'],
        ['electrica = edad > 16 and plan_plus', 'Tiene la edad, pero no el plan plus: `False`.'],
        ['estado_ok = otro_viaje or electrica', 'Con `or` basta una de las dos: `True`. Reutilizar las variables evita repetir las reglas.'],
        ['print("¿Estado OK?:", estado_ok)', 'Se muestra el resultado final.'],
      ],
      errores: [
        'Usar `and` en `estado_ok`: exigiría las dos cosas y Nil saldría en `False`.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una compañera que viene de otro lenguaje ha escrito las reglas de una tienda online: envío gratis en compras de **100 € o más** a **España**, y descuento a los clientes **nuevos** o a las compras de **más de 200 €**.',
      enunciado: 'Las reglas están bien pensadas, pero mal escritas: hay **tres** operadores que en Python son de otra forma. Ejecuta, lee el mensaje, corrige y repite hasta que funcione.',
      codigoConError: 'importe = 120\npais = "España"\nes_nuevo = False\n\nenvio_gratis = importe => 100 && pais == "España"\ndescuento = es_nuevo || importe > 200\n\nprint("¿Envío gratis?:", envio_gratis)\nprint("¿Descuento?:", descuento)',
      solucion: 'importe = 120\npais = "España"\nes_nuevo = False\n\nenvio_gratis = importe >= 100 and pais == "España"\ndescuento = es_nuevo or importe > 200\n\nprint("¿Envío gratis?:", envio_gratis)\nprint("¿Descuento?:", descuento)',
      salida: '¿Envío gratis?: True\n¿Descuento?: False',
      pruebas: [
        ["envio_gratis == True and _con(importe=100)['envio_gratis'] == True", 'El envío es gratis desde los 100 € **incluidos**: mayor **o igual**.'],
        ["_con(importe=80)['envio_gratis'] == False and _con(pais='Francia')['envio_gratis'] == False", 'Para el envío gratis se tienen que cumplir las **dos** condiciones: el importe y el país.'],
        ["descuento == False and _con(es_nuevo=True)['descuento'] == True and _con(importe=250)['descuento'] == True", 'Para el descuento basta con **una** de las dos: ser nuevo o gastar más de 200 €.'],
      ],
      pistas: [
        'Python avisa de un error cada vez. En la primera línea con error hay dos operadores mal escritos, y en la segunda, uno.',
        'En "mayor o igual", el `=` va el segundo. Y las condiciones se unen con palabras, no con símbolos.',
      ],
      explicacion: [
        ['envio_gratis = importe >= 100 and pais == "España"', '`=>` pasa a `>=` y `&&` pasa a `and`: las dos condiciones a la vez.'],
        ['descuento = es_nuevo or importe > 200', '`||` pasa a `or`: basta con una. Ni es nuevo ni llega a 200 €, así que `False`.'],
        ['print("¿Envío gratis?:", envio_gratis)', '120 € y España: `True`.'],
      ],
      errores: [
        'Cambiar `=>` por `>`: ya no da error, pero deja sin envío gratis a quien gasta 100 € justos.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Un equipo comercial cobra un **bonus** si su **media mensual** de ventas del trimestre llega a **1600 €**. Este código dice que sí, pero los números no cuadran: en ningún mes han vendido 3300 €, así que esa media es imposible.',
      enunciado: 'Aquí **no sale ningún error**: hay que encontrar los **dos** fallos mirando las cuentas. Corrige el total y la media para saber si de verdad toca pagar el bonus.',
      codigoConError: 'enero = 1200\nfebrero = 1500\nmarzo = 1800\n\n# Vamos sumando los tres meses\ntotal = enero\ntotal += febrero\ntotal =+ marzo\n\n# La media de los tres meses\nmedia = enero + febrero + marzo / 3\n\nbonus = media >= 1600\n\nprint("Total:", total)\nprint("Media:", media)\nprint("¿Bonus?:", bonus)',
      solucion: 'enero = 1200\nfebrero = 1500\nmarzo = 1800\n\n# Vamos sumando los tres meses\ntotal = enero\ntotal += febrero\ntotal += marzo\n\n# La media de los tres meses\nmedia = (enero + febrero + marzo) / 3\n\nbonus = media >= 1600\n\nprint("Total:", total)\nprint("Media:", media)\nprint("¿Bonus?:", bonus)',
      tambienValen: [
        'enero = 1200\nfebrero = 1500\nmarzo = 1800\ntotal = enero + febrero + marzo\nmedia = total / 3\nbonus = media >= 1600\nprint("Total:", total)\nprint("Media:", media)\nprint("¿Bonus?:", bonus)',
      ],
      salida: 'Total: 4500\nMedia: 1500.0\n¿Bonus?: False',
      pruebas: [
        ['total == 4500', '`total` tiene que ser la suma de los tres meses. Mira con atención los operadores: ¿son los tres iguales? `=+` no suma, **guarda** el valor de marzo.'],
        ['abs(media - 1500) < 1e-9', 'La media tiene que quedar entre el mes más bajo (1200) y el más alto (1800). ¿Qué hace Python antes, la suma o la división?'],
        ["bonus == False and _con(enero=2000)['bonus'] == True", '`bonus` sigue siendo `media >= 1600`: con la media bien calculada, da `False`.'],
      ],
      pistas: [
        'Calcula a mano el total y la media, y compáralos con lo que sale. Después mira línea a línea qué operación hace cada una.',
        'Compara `total += febrero` con la línea siguiente. Y en la media, la división va antes que las sumas si no pones paréntesis.',
      ],
      explicacion: [
        ['total += febrero', '1200 + 1500 = 2700.'],
        ['total += marzo', 'Con `+=` llega a 4500. `total =+ marzo` guardaba 1800 y borraba lo anterior.'],
        ['media = (enero + febrero + marzo) / 3', 'Con paréntesis, primero suma y después divide: 1500. Sin ellos solo se dividía marzo: 1200 + 1500 + 600 = 3300.'],
        ['bonus = media >= 1600', '1500 no llega a 1600: `False`. Con el código de antes se habría pagado un bonus que no tocaba.'],
      ],
      errores: [
        'Arreglar solo la media: el total sigue mal, y es el dato que acaba en el informe.',
        'Fiarse de un código porque no da error. Una comprobación rápida: la media está siempre entre el valor más bajo y el más alto.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un podcast de noticias revisa cada episodio antes de publicarlo. De este tienes los segundos de cada uno de sus cuatro bloques (`bloques`), las palabras que se dicen (`palabras`), la duración máxima **en minutos** (`limite`) y el episodio anterior, una tupla con su título y los **segundos** (`anterior`).',
      enunciado: 'Prepara el resumen:\n• `total`: los segundos de todo el episodio. `minutos` y `segundos`: lo mismo, pero como lo lee una persona.\n• `ritmo`: las palabras por minuto, que son las palabras × 60 entre los segundos totales.\n• `cabe`: ¿dura el máximo **o menos**?\n• `mas_corto`: ¿dura **menos** que el episodio anterior?\n• `final_corto`: ¿la segunda mitad (bloques 3 y 4) dura menos que la primera (bloques 1 y 2)?',
      salida: 'Duración: 19 min 12 s\nPalabras por minuto: 150.0\n¿Cabe en el límite?: True\n¿Más corto que el anterior?: False\n¿Segunda mitad más corta?: True',
      codigoInicial: 'bloques = [305, 290, 275, 282]\npalabras = 2880\nlimite = 20\nanterior = ("Vuelve el tranvía", 1145)\n\n',
      solucion: 'bloques = [305, 290, 275, 282]\npalabras = 2880\nlimite = 20\nanterior = ("Vuelve el tranvía", 1145)\n\n# Todos los segundos, repartidos en minutos y lo que sobra\ntotal = sum(bloques)\nminutos = total // 60\nsegundos = total % 60\n\n# 60 segundos tiene un minuto\nritmo = palabras * 60 / total\n\n# El límite está en minutos: lo pasamos a segundos para comparar\ncabe = total <= limite * 60\nmas_corto = total < anterior[1]\nfinal_corto = bloques[2] + bloques[3] < bloques[0] + bloques[1]\n\nprint("Duración:", minutos, "min", segundos, "s")\nprint("Palabras por minuto:", ritmo)\nprint("¿Cabe en el límite?:", cabe)\nprint("¿Más corto que el anterior?:", mas_corto)\nprint("¿Segunda mitad más corta?:", final_corto)',
      tambienValen: [
        'bloques = [305, 290, 275, 282]\npalabras = 2880\nlimite = 20\nanterior = ("Vuelve el tranvía", 1145)\ntotal = bloques[0] + bloques[1] + bloques[2] + bloques[3]\nminutos = total // 60\nsegundos = total - minutos * 60\nritmo = palabras / (total / 60)\ntitulo, segundos_antes = anterior\ncabe = total / 60 <= limite\nmas_corto = segundos_antes > total\nfinal_corto = sum(bloques[2:4]) < sum(bloques[0:2])\nprint("Duración:", minutos, "min", segundos, "s")\nprint("Palabras por minuto:", ritmo)\nprint("¿Cabe en el límite?:", cabe)\nprint("¿Más corto que el anterior?:", mas_corto)\nprint("¿Segunda mitad más corta?:", final_corto)',
      ],
      pruebas: [
        ['total == 1152', '`total` es la suma de los cuatro bloques, en segundos.'],
        ['minutos == 19 and segundos == 12', 'Un minuto tiene 60 segundos: los minutos son la división **entera** del total entre 60, y los segundos, lo que sobra.'],
        ['abs(ritmo - 150) < 1e-9', '`ritmo` es palabras × 60 / segundos totales.'],
        ["cabe == True and _con(limite=19)['cabe'] == False", 'Ojo con las unidades: el límite está en **minutos** y el total en **segundos**. Pásalos a lo mismo antes de comparar.'],
        ["_con(bloques=[300, 300, 300, 300])['cabe'] == True", 'Un episodio de 20 minutos justos también cabe: es "el máximo **o menos**".'],
        ["mas_corto == False and _con(bloques=[280, 280, 280, 280])['mas_corto'] == True", 'Los segundos del episodio anterior son el **segundo** elemento de la tupla. Más corto es **menos** segundos.'],
        ["final_corto == True and _con(bloques=[280, 280, 290, 290])['final_corto'] == False", 'Compara la suma de los dos últimos bloques con la de los dos primeros.'],
      ],
      pistas: [
        'Para "minutos y segundos" usa la misma idea que con las cajas y las botellas sueltas: grupos de 60. Y antes de comparar, mira en qué unidad está cada dato.',
        '`total // 60` y `total % 60`. El límite en segundos es `limite * 60`, y los segundos del anterior, `anterior[1]`.',
      ],
      explicacion: [
        ['total = sum(bloques)', '305 + 290 + 275 + 282 = 1152 segundos.'],
        ['minutos = total // 60', 'Cuántos minutos completos caben: 19.'],
        ['segundos = total % 60', 'Lo que sobra: 12.'],
        ['ritmo = palabras * 60 / total', '2880 palabras × 60 segundos que tiene un minuto, entre 1152: 150 palabras por minuto.'],
        ['cabe = total <= limite * 60', '20 minutos son 1200 segundos, y 1152 no los pasa: `True`.'],
        ['mas_corto = total < anterior[1]', 'El anterior duraba 1145 segundos: por 7 segundos, `False`.'],
        ['final_corto = bloques[2] + bloques[3] < bloques[0] + bloques[1]', '557 es menos que 595: `True`. Las sumas van antes que la comparación, así que no hacen falta paréntesis.'],
      ],
      errores: [
        'Comparar `total <= limite` sin pasar a la misma unidad: 1152 segundos contra 20 minutos da siempre `False`.',
        'Comparar con `anterior` en vez de con `anterior[1]`: es la tupla entera, con el título, y da error.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Marketing ha probado una campaña en Instagram y tiene que decidir si pone **más presupuesto**. La regla del comité: se amplía si el canal es **prioritario** y, además, la campaña cumple **al menos una** de estas dos cosas: un ROI del **40 % o más**, o una conversión de **más del 8 %**.',
      enunciado: 'Con los datos del editor, calcula:\n• `ingresos`: ventas por ticket medio.\n• `coste_venta`: cuánto se ha invertido por cada venta.\n• `roi`: (ingresos − inversión) entre la inversión, en %.\n• `conversion`: qué % de los clics acaba en venta.\n• `ampliar`: `True` o `False`, según la regla del comité.',
      salida: 'Ingresos: 3600\nCoste por venta: 30.0\nROI (%): 50.0\nConversión (%): 5.0\n¿Ampliar?: True',
      codigoInicial: 'canal = "Instagram"\ncanales_prioritarios = ["Instagram", "TikTok"]\ninversion = 2400\nclics = 1600\nventas = 80\nticket_medio = 45\n\n',
      solucion: 'canal = "Instagram"\ncanales_prioritarios = ["Instagram", "TikTok"]\ninversion = 2400\nclics = 1600\nventas = 80\nticket_medio = 45\n\n# Las métricas de la campaña\ningresos = ventas * ticket_medio\ncoste_venta = inversion / ventas\nroi = (ingresos - inversion) / inversion * 100\nconversion = ventas / clics * 100\n\n# La regla del comité: los paréntesis agrupan el "al menos una de las dos"\nampliar = canal in canales_prioritarios and (roi >= 40 or conversion > 8)\n\nprint("Ingresos:", ingresos)\nprint("Coste por venta:", coste_venta)\nprint("ROI (%):", roi)\nprint("Conversión (%):", conversion)\nprint("¿Ampliar?:", ampliar)',
      tambienValen: [
        'canal = "Instagram"\ncanales_prioritarios = ["Instagram", "TikTok"]\ninversion = 2400\nclics = 1600\nventas = 80\nticket_medio = 45\ningresos = ventas * ticket_medio\ncoste_venta = inversion / ventas\nroi = (ingresos / inversion - 1) * 100\nconversion = ventas * 100 / clics\nprioritario = canal in canales_prioritarios\nbuen_resultado = roi >= 40 or conversion > 8\nampliar = prioritario and buen_resultado\nprint("Ingresos:", ingresos)\nprint("Coste por venta:", coste_venta)\nprint("ROI (%):", roi)\nprint("Conversión (%):", conversion)\nprint("¿Ampliar?:", ampliar)',
      ],
      pruebas: [
        ['ingresos == 3600', '`ingresos` son las ventas por el ticket medio: 80 × 45.'],
        ['abs(coste_venta - 30) < 1e-9', '`coste_venta` es la inversión repartida entre las ventas (no entre los clics).'],
        ['abs(roi - 50) < 1e-9', 'El ROI es (ingresos − inversión) / inversión × 100. La resta va entre paréntesis para que se haga primero.'],
        ['abs(conversion - 5) < 1e-9', 'La conversión es qué parte de los clics acaba en venta: ventas entre clics, por 100.'],
        ["ampliar == True and _con(ventas=60)['ampliar'] == False", 'Con solo 60 ventas, el ROI baja al 12.5 % y la conversión al 3.75 %: no se cumple ninguna de las dos y no habría que ampliar.'],
        ["_con(ventas=60, clics=500)['ampliar'] == True", 'Con 60 ventas de 500 clics, el ROI es bajo pero la conversión es del 12 %: con **una** de las dos basta.'],
        ["_con(canal='Email', ventas=160)['ampliar'] == False", 'Si el canal **no** es prioritario, no se amplía aunque los números sean muy buenos. ¿Has puesto entre paréntesis la parte del `or`?'],
      ],
      pistas: [
        'Calcula primero las cuatro métricas. La regla tiene dos partes unidas por un "y": el canal, y un grupo de dos condiciones de las que basta una.',
        'La forma es `A and (B or C)`. `A` se comprueba con `in`, y sin los paréntesis Python uniría antes `A and B`.',
      ],
      explicacion: [
        ['ingresos = ventas * ticket_medio', '80 ventas de 45 € de media: 3600 €.'],
        ['coste_venta = inversion / ventas', '2400 / 80: conseguir cada venta ha costado 30 €, menos de los 45 € que deja.'],
        ['roi = (ingresos - inversion) / inversion * 100', '(3600 − 2400) / 2400 × 100 = 50: por cada 100 € invertidos se recuperan esos 100 y 50 más.'],
        ['conversion = ventas / clics * 100', '80 de cada 1600 clics: un 5 %.'],
        ['ampliar = canal in canales_prioritarios and (roi >= 40 or conversion > 8)', 'Instagram es prioritario y el ROI llega al 40 %. La conversión no pasa del 8 %, pero con una de las dos basta: `True`.'],
      ],
      errores: [
        'Quitar los paréntesis: `A and B or C` se lee como `(A and B) or C`, y una conversión alta ampliaría la campaña en **cualquier** canal.',
        'Confundir ingresos con beneficio: el ROI descuenta lo invertido. En un caso real también habría que restar lo que cuesta el producto, y ese 50 % sería más bajo.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`/` división con decimales · `//` división entera · `%` lo que sobra · `**` potencia.',
      '`x += 5` es `x = x + 5` (igual con `-=`, `*=`, `/=`). Ojo: `x =+ 5` **no suma**.',
      '`==` igual · `!=` distinto · `>` `<` `>=` `<=`. Dan `True` o `False`. Un solo `=` guarda.',
      '`and` las dos · `or` al menos una · `not` lo contrario. En minúscula.',
      '`x in lista` está · `x not in lista` no está. En un diccionario busca entre las **claves**.',
      'Orden: `( )` → `**` → `* / // %` → `+ -` → comparar → `not` → `and` → `or`.',
      'Al mezclar `and` y `or`, **paréntesis**: `A and (B or C)`.',
      'Prueba el valor del límite: "más de 18" es `> 18`; "18 o más" es `>= 18`.',
    ],
    codigo: "cajas = 17 // 6\nsueltos = 17 % 6\n\nstock = 100\nstock -= 30\n\nacceso = edad > 18 and premium\nzona = '08018' in zonas\nok = zona and (vip or total > 50)",
  },

  test: [
    {
      pregunta: 'Un proveedor solo acepta pedidos que llenen cajas de 12. ¿Qué expresión da `True` si `unidades` llena las cajas justas, sin que sobre nada?',
      opciones: [
        '`unidades % 12 == 0`',
        '`unidades // 12 == 0`',
        '`unidades / 12 == 0`',
        '`unidades % 12 = 0`',
      ],
      correcta: 0,
      explicacion: '`%` da lo que sobra: si es 0, las cajas quedan justas. `// 12 == 0` diría si hay menos de una caja, y con un solo `=` no se compara.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'puntos = 10\npuntos -= 4\npuntos *= 3\nprint(puntos)',
      opciones: ['18', '-2', '30', '12'],
      correcta: 0,
      explicacion: 'Cada línea parte del último valor guardado: 10 − 4 = 6, y 6 × 3 = 18.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "precios = {'Patata': 1, 'Arroz': 1.5}\nprint('Arroz' in precios)\nprint(1.5 in precios)",
      opciones: ['True y, debajo, False', 'True y, debajo, True', 'False y, debajo, True', 'Un error: `in` no funciona con diccionarios'],
      correcta: 0,
      explicacion: 'En un diccionario, `in` busca entre las **claves**. `Arroz` es una clave; `1.5` es un valor. Para buscar un valor: `1.5 in precios.values()`.',
    },
    {
      pregunta: 'Una encuesta es para personas de **18 a 65 años**, los dos incluidos. ¿Qué condición es correcta?',
      opciones: [
        '`edad >= 18 and edad <= 65`',
        '`edad >= 18 or edad <= 65`',
        '`edad >= 18 and <= 65`',
        '`edad > 18 and edad < 65`',
      ],
      correcta: 0,
      explicacion: 'Se tienen que cumplir las dos cosas, y los límites cuentan. Con `or` entraría cualquiera (todo el mundo cumple una de las dos), sin repetir `edad` da error, y con `>` y `<` se quedan fuera los de 18 y los de 65.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: 'importe = 80\nes_socio = False\nprint(not (importe > 50 and es_socio))',
      opciones: ['True', 'False', 'None', 'Un error'],
      correcta: 0,
      explicacion: 'Primero el paréntesis: `True and False` da `False`. Después, `not` le da la vuelta: `True`.',
    },
  ],
};
