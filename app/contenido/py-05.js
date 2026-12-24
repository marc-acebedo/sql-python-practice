// Tema PY-5 · Condicionales: if, elif, else
// Las comprobaciones con `_con(nota=6)` vuelven a ejecutar el código con otros datos, para pasar por TODAS las ramas
// del if y no solo por la del enunciado. `_con(…)['_salida']` es lo que se mostraría con esos datos.
// Aquí se decide sobre un solo dato cada vez: repetirlo con una lista entera (for) es el tema 6.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Un analista pasa el día aplicando reglas: "si el cliente lleva 90 días sin comprar, mándale una oferta", "si el pedido pesa más de 10 kg, cobra 15 €", "si no, no hagas nada". Con `if`, `elif` y `else` el código **toma la decisión** por ti, siempre con el mismo criterio. Es la misma idea que el `CASE WHEN` de SQL.',

  explicacion: {
    bullets: [
      'Hasta ahora se ejecutaban **todas** las líneas, de arriba abajo. Con un `if`, algunas solo se ejecutan **si se cumple una condición**.',
      'La condición es cualquier cosa que dé `True` o `False`: las comparaciones, `and`, `or`, `not` e `in` del tema anterior.',
      '`if` pregunta. `elif` hace **otra pregunta**, pero solo si las anteriores han fallado. `else` recoge **todo lo demás** y no lleva condición.',
      'Python va de arriba abajo y se queda con **la primera que se cumple**. Las demás ya ni las mira, así que **el orden importa**.',
      '`elif` y `else` son opcionales. Puedes poner todos los `elif` que quieras, pero solo un `else`, y al final.',
      'Las tres líneas terminan en dos puntos `:`.',
      '**La sangría manda**: lo que va dentro del `if` lleva 4 espacios delante (o un tabulador). La primera línea sin sangría ya está fuera y se ejecuta siempre.',
      'Varios `if` seguidos son preguntas **independientes**: pueden cumplirse varias a la vez. Con `if` / `elif` / `else`, se ejecuta **una sola** rama.',
    ],
    sintaxis: [
      { codigo: 'if total >= 100:', nota: 'La primera pregunta. Acaba en dos puntos.' },
      { codigo: '    envio = 0', nota: 'Con sangría: solo se ejecuta si total llega a 100.' },
      { codigo: 'elif total >= 50:', nota: 'Solo se mira si la anterior ha fallado: aquí ya sabemos que total es menor que 100.' },
      { codigo: '    envio = 3', nota: 'Para los totales de 50 a 99.' },
      { codigo: 'else:', nota: 'Todo lo que queda. Sin condición.' },
      { codigo: '    envio = 6', nota: 'Para los totales por debajo de 50.' },
      { codigo: "print('Envío:', envio)", nota: 'Sin sangría: está fuera del if y se ejecuta siempre.' },
    ],
    operadoresTitulo: 'Qué pieza necesitas',
    operadoresColumnas: ['Pieza', 'Cuándo se usa'],
    operadores: [
      { op: 'if', significa: 'hacer algo **solo si** se cumple una condición; si no, seguir como si nada', ejemplo: 'if stock == 0:' },
      { op: 'if + else', significa: 'elegir entre **dos** caminos: siempre pasa uno de los dos', ejemplo: 'else:' },
      { op: 'if + elif + else', significa: 'elegir **uno** entre tres o más (tramos, categorías)', ejemplo: 'elif edad < 65:' },
      { op: 'if + if + if', significa: 'preguntas **independientes** que se pueden cumplir a la vez (sumar puntos, recargos)', ejemplo: 'if urgente:' },
    ],
    ejemplos: [
      {
        titulo: 'Un camino u otro: if y else',
        codigo: "a = 7\n\nif a >= 3:\n    print('a es igual o mayor que 3')\nelse:\n    print('a es menor que 3')",
        comentarios: [
          '`a >= 3` da `True`, así que se ejecuta lo que hay debajo del `if` y se salta el `else`.',
          'Solo sale **un** mensaje: o el del `if` o el del `else`, nunca los dos.',
        ],
        minireto: {
          pregunta: 'Cambia `a = 7` por `a = 2` y ejecuta. Después borra las dos últimas líneas (el `else`) y ejecuta otra vez. ¿Qué sale en cada caso?',
          respuesta: 'Primero, "a es menor que 3". Sin el `else` **no sale nada**, y tampoco es un error: la condición no se cumple y no hay plan B.',
        },
      },
      {
        titulo: 'Tres caminos: if, elif y else',
        codigo: "a = 2\nb = 3\n\nif a > b:\n    print('a es mayor que b')\nelif a < b:\n    print('a es menor que b')\nelse:\n    print('a es igual a b')",
        comentarios: [
          '`a > b` es `False` (2 no es mayor que 3), así que Python pasa al `elif`.',
          '`a < b` es `True`: muestra ese mensaje y sale. Al `else` ya no llega.',
          'El `else` no necesita condición: si `a` no es mayor ni menor, solo puede ser igual.',
        ],
        minireto: {
          pregunta: '¿Qué valor le darías a `a` para que salga el tercer mensaje? ¿Y para que salga el primero?',
          respuesta: 'Con `a = 3` son iguales y sale el del `else`. Con cualquier número mayor que 3, por ejemplo `a = 10`, sale el primero.',
        },
      },
      {
        titulo: 'La sangría decide qué está dentro',
        codigo: "ventas = 900\nobjetivo = 800\n\nif ventas >= objetivo:\n    print('Objetivo cumplido')\nelse:\n    print('No se ha llegado al objetivo')\n    print('Convocar una reunión')\n\n# Sin sangría: ya está fuera del if\nprint('Ventas del mes: ', ventas)",
        comentarios: [
          'Las dos líneas con sangría debajo del `else` van juntas: o salen las dos o no sale ninguna.',
          'La última línea no lleva sangría, así que sale siempre, se cumpla o no el objetivo.',
          'El editor pone la sangría solo cuando pulsas Enter después de los `:`.',
        ],
        minireto: {
          pregunta: "Quita la sangría de `print('Convocar una reunión')` y ejecuta. ¿Da error? ¿Qué cambia?",
          respuesta: 'No da error, pero ahora se convoca la reunión **aunque se haya cumplido el objetivo**. Un espacio cambia la regla, y Python no avisa.',
        },
      },
      {
        titulo: 'Guardar la decisión en una variable (y buscar con in)',
        codigo: "almacen = {'Sal': 85, 'Arroz': 92, 'Harina': 78}\nproducto = 'Arroz'\n\nif producto not in almacen:\n    resultado = 'No está en la lista'\nelif almacen[producto] >= 90:\n    resultado = 'Queda mucho'\nelse:\n    resultado = 'Queda poco'\n\nprint(producto, '→', resultado)",
        comentarios: [
          'En lugar de un `print` en cada rama, cada una guarda su texto en `resultado` y se muestra una vez al final. Así puedes usar el resultado después.',
          'Primero se comprueba que el producto **existe**. Si no, `almacen[producto]` daría un error de clave.',
          'Las tres ramas crean `resultado`: pase lo que pase, la variable existe cuando llega el `print`.',
        ],
        minireto: {
          pregunta: "Prueba con `producto = 'Azúcar'`. Después cambia el orden: pon primero la pregunta de `>= 90` y luego la de `not in`. ¿Qué pasa con el azúcar?",
          respuesta: 'Con el orden original sale "No está en la lista". Al revés da un error (`KeyError`): intenta leer su número antes de comprobar que existe.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `else if`: en Python es una sola palabra, `elif`. Y el `else` nunca lleva condición.',
      'Olvidar los dos puntos `:` al final, o la sangría de la línea siguiente.',
      'Poner los tramos en mal orden: si primero preguntas `>= 50` y después `>= 100`, a la segunda no llega nadie, porque un 120 ya se ha quedado en la primera.',
      'Usar varios `if` cuando solo puede valer una opción: el último que se cumple **pisa** a los anteriores. Para elegir una, `elif`.',
      'Crear una variable solo dentro del `if` y usarla después: si la condición falla, la variable no existe. Añade un `else` o dale un valor antes.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Sentencias Condicionales")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=5831s',
      duracion: '13 min (de 1:37:11 a 1:49:54) de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Es el mismo curso de los temas anteriores: justo el capítulo que va después de los operadores.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda online regala el envío a partir de 50 € y, a partir de 100 €, añade **también** una muestra gratis. Alguien ha escrito la regla así. ¿Qué muestra con una compra de 120 €, y es lo que quiere la tienda?',
      codigo: "importe = 120\n\nif importe >= 50:\n    print('Envío gratis')\nelif importe >= 100:\n    print('Envío gratis y muestra')\nelse:\n    print('Envío: 5 €')",
      opciones: [
        { texto: '`Envío gratis`, y está mal: le tocaba también la muestra', porque: '120 ya cumple `importe >= 50`, así que Python se queda ahí y no mira el `elif`. El tramo más exigente tiene que ir **primero**: antes `>= 100` y después `>= 50`.' },
        { texto: '`Envío gratis y muestra`, y está bien', porque: 'Es lo que querría la tienda, pero Python no busca la condición que mejor encaja: se queda con la **primera** que se cumple, y esa es `>= 50`.' },
        { texto: '`Envío gratis` y, debajo, `Envío gratis y muestra`', porque: 'Con `if` / `elif` / `else` solo se ejecuta **una** rama. Saldrían las dos si fueran dos `if` separados.' },
        { texto: 'Un error, porque 120 cumple dos condiciones a la vez', porque: 'No es un error: es muy normal. Python usa la primera que se cumple y se salta el resto sin avisar.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Cada noche, este código revisa el almacén y tiene que avisar si quedan pocas unidades. Hoy quedan 40 y el mínimo son 20. Fíjate en la sangría: ¿qué muestra?',
      codigo: "stock = 40\nminimo = 20\n\nif stock < minimo:\n    print('Quedan pocas unidades')\n    print('Avisar al proveedor')\nprint('Revisión terminada')",
      opciones: [
        { texto: 'Solo `Revisión terminada`', porque: '40 no es menor que 20: se saltan las **dos** líneas con sangría. La última no lleva sangría, así que está fuera del `if` y sale siempre.' },
        { texto: '`Avisar al proveedor` y, debajo, `Revisión terminada`', porque: '`Avisar al proveedor` tiene la misma sangría que la línea de arriba, así que también está dentro del `if` y se salta con ella.' },
        { texto: 'Nada, porque la condición es falsa y no hay `else`', porque: 'Sin `else`, Python se salta el bloque y **sigue** con lo que haya después. La última línea está fuera del `if`.' },
        { texto: 'Los tres mensajes, uno debajo de otro', porque: 'Eso pasaría si el stock estuviera por debajo del mínimo, por ejemplo con `stock = 10`.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una cadena de hoteles pregunta a sus clientes, del 0 al 10, si la recomendarían. Es el **NPS**, una de las métricas de satisfacción más usadas. Según la nota, cada cliente cae en un grupo:\n• 9 o 10: **Promotor**\n• 7 u 8: **Pasivo**\n• 6 o menos: **Detractor**',
      enunciado: 'Completa los huecos para que el código clasifique bien **cualquier** nota.',
      plantilla: 'nota = 8\n\n[[if]] nota >= 9:\n    grupo = "Promotor"\n[[elif]] nota [[>=]] 7:\n    grupo = "Pasivo"\n[[else]]:\n    grupo = "Detractor"\n\nprint("Grupo:", grupo)',
      solucion: 'nota = 8\n\nif nota >= 9:\n    grupo = "Promotor"\nelif nota >= 7:\n    grupo = "Pasivo"\nelse:\n    grupo = "Detractor"\n\nprint("Grupo:", grupo)',
      salida: 'Grupo: Pasivo',
      pruebas: [
        ["_con(nota=9)['grupo'] == 'Promotor' and _con(nota=10)['grupo'] == 'Promotor'", 'Con un 9 o un 10 tiene que salir `Promotor`. Si se queda en otro grupo, revisa la segunda pieza: solo se tiene que mirar cuando la primera ha fallado.'],
        ["_con(nota=7)['grupo'] == 'Pasivo' and grupo == 'Pasivo'", 'El 7 también es `Pasivo`: hace falta una comparación que incluya el propio 7.'],
        ["_con(nota=6)['grupo'] == 'Detractor' and _con(nota=0)['grupo'] == 'Detractor'", 'Con un 6 o menos tiene que salir `Detractor`: es lo que queda cuando fallan las dos condiciones.'],
      ],
      pistas: [
        'Son las tres piezas del tema, en orden: la primera pregunta, la segunda pregunta y "todo lo demás". El hueco del medio es una comparación.',
        'La segunda pieza es la palabra que junta "si no" y "si". Y el 7 tiene que contar: mayor **o igual**.',
      ],
      explicacion: [
        ['if nota >= 9:', 'La primera pregunta es la del tramo más alto. Con 8 da `False` y sigue.'],
        ['    grupo = "Promotor"', 'Se salta, porque la condición ha fallado.'],
        ['elif nota >= 7:', 'Si ha llegado hasta aquí, la nota es menor que 9. No hace falta escribir `nota >= 7 and nota < 9`.'],
        ['    grupo = "Pasivo"', '8 es mayor o igual que 7: se queda en este grupo y sale del `if`.'],
        ['else:', 'Solo queda "6 o menos". No necesita condición.'],
        ['print("Grupo:", grupo)', 'Fuera del `if`: se muestra siempre, sea cual sea el grupo.'],
      ],
      errores: [
        'Poner otro `if` en lugar de `elif`: con un 10, el segundo `if` también se cumple y cambia "Promotor" por "Pasivo".',
        'Escribir `>` en vez de `>=`: los clientes con un 7 pasarían a ser detractores y el NPS saldría peor de lo que es.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una panadería reparte **a domicilio** los pedidos de **más de 12 barras**. Los demás se recogen **en la tienda**.',
      enunciado: 'Con un `if` y un `else`, muestra cómo se entrega este pedido. Tiene que funcionar con cualquier número de barras.',
      salida: 'Entrega: a domicilio',
      codigoInicial: 'barras = 20\n\n',
      solucion: 'barras = 20\n\n# Dos caminos: siempre pasa uno de los dos\nif barras > 12:\n    print("Entrega: a domicilio")\nelse:\n    print("Entrega: en la tienda")',
      tambienValen: [
        'barras = 20\nif barras <= 12:\n    entrega = "en la tienda"\nelse:\n    entrega = "a domicilio"\nprint("Entrega: ", entrega)',
      ],
      pruebas: [
        ["' '.join(_con(barras=2)['_salida'].split()) == 'Entrega: en la tienda'", 'Con 2 barras tendría que salir `Entrega: en la tienda`, y solo eso. ¿Tienes un `else` con su `print`?'],
        ["' '.join(_con(barras=12)['_salida'].split()) == 'Entrega: en la tienda'", 'Con 12 barras justas tendría que salir `Entrega: en la tienda`: a domicilio van los de **más** de 12.'],
        ["' '.join(_con(barras=13)['_salida'].split()) == 'Entrega: a domicilio'", 'Con 13 barras tendría que salir `Entrega: a domicilio`.'],
      ],
      pistas: [
        'Hay dos resultados posibles y siempre sale uno: una pregunta y un "si no".',
        'La forma es `if condición:`, debajo un `print` con sangría, después `else:` y debajo el otro `print` con sangría.',
      ],
      explicacion: [
        ['if barras > 12:', '20 es mayor que 12: `True`. "Más de 12" no incluye el 12, por eso es `>`.'],
        ['    print("Entrega: a domicilio")', 'Con sangría: es lo que se hace si se cumple.'],
        ['else:', 'Para el resto de pedidos, de 1 a 12. Al mismo nivel que el `if`.'],
        ['    print("Entrega: en la tienda")', 'Aquí no se ejecuta, porque ya ha entrado en el `if`.'],
      ],
      errores: [
        'Escribir solo el `if`: con 2 barras no se mostraría nada y nadie sabría qué hacer con ese pedido.',
        'Escribir `else barras <= 12:`: el `else` no lleva condición, ya significa "en cualquier otro caso".',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Cada mes, dirección recibe un correo con las ventas y una palabra que resume **cómo van** respecto al mes anterior.',
      enunciado: 'Calcula `variacion` (las ventas de este mes menos las del anterior) y guarda en `tendencia` el texto que toca:\n• `"Suben"` si la variación es positiva.\n• `"Bajan"` si es negativa.\n• `"Sin cambios"` si es cero.',
      salida: 'Variación (€): -700\nTendencia: Bajan',
      codigoInicial: 'mes_anterior = 12500\nmes_actual = 11800\n\n',
      solucion: 'mes_anterior = 12500\nmes_actual = 11800\n\nvariacion = mes_actual - mes_anterior\n\n# Tres casos: positivo, negativo o cero\nif variacion > 0:\n    tendencia = "Suben"\nelif variacion < 0:\n    tendencia = "Bajan"\nelse:\n    tendencia = "Sin cambios"\n\nprint("Variación (€):", variacion)\nprint("Tendencia:", tendencia)',
      tambienValen: [
        'mes_anterior = 12500\nmes_actual = 11800\nvariacion = mes_actual - mes_anterior\nif mes_actual == mes_anterior:\n    tendencia = "Sin cambios"\nelif mes_actual > mes_anterior:\n    tendencia = "Suben"\nelse:\n    tendencia = "Bajan"\nprint("Variación (€):", variacion)\nprint("Tendencia:", tendencia)',
      ],
      pruebas: [
        ['variacion == -700', '`variacion` es lo de este mes **menos** lo del mes anterior. Si han bajado, tiene que salir negativa.'],
        ["tendencia == 'Bajan'", 'La variación es negativa, así que `tendencia` tiene que ser `"Bajan"`, escrito igual que en el enunciado.'],
        ["_con(mes_actual=13000)['tendencia'] == 'Suben'", 'Si este mes se vendieran 13000 €, `tendencia` tendría que ser `"Suben"`.'],
        ["_con(mes_actual=12500)['tendencia'] == 'Sin cambios'", 'Si los dos meses fueran iguales, `tendencia` tendría que ser `"Sin cambios"`. ¿Qué rama recoge el cero?'],
      ],
      pistas: [
        'Primero la resta. Después hay tres casos posibles, y solo dos necesitan una condición.',
        '`if variacion > 0:`, `elif variacion < 0:` y `else:` para el cero. Cada rama guarda un texto en `tendencia`.',
      ],
      explicacion: [
        ['variacion = mes_actual - mes_anterior', '11800 − 12500 = −700.'],
        ['if variacion > 0:', '−700 no es mayor que 0: pasa a la siguiente.'],
        ['elif variacion < 0:', 'Aquí sí: es negativa.'],
        ['    tendencia = "Bajan"', 'Guarda el texto. Todavía no se muestra nada.'],
        ['else:', 'Si no es mayor ni menor que cero, es cero.'],
        ['print("Tendencia:", tendencia)', 'Un solo `print` al final sirve para los tres casos.'],
      ],
      errores: [
        'Terminar con `elif variacion = 0:`: para comparar es `==`. Y aquí ni hace falta, el `else` ya es el cero.',
        'Olvidar el caso del cero: si dejas solo `if` y `else`, un mes igual al anterior saldría como "Bajan".',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una empresa de mensajería calcula sola el precio de cada envío. Depende del **peso**:\n• Hasta 2 kg: 4 €\n• Más de 2 y hasta 10 kg: 7 €\n• Más de 10 kg: 15 €\nAdemás, si es **urgente**, se suman 5 €, pese lo que pese.',
      enunciado: 'Guarda en `coste` el precio del envío del editor. Piensa cuántas preguntas distintas hay: el tramo de peso es una, y la urgencia, otra.',
      salida: 'Coste del envío (€): 12',
      codigoInicial: 'peso = 3.5\nurgente = True\n\n',
      solucion: 'peso = 3.5\nurgente = True\n\n# 1. El tramo de peso: solo puede ser uno\nif peso <= 2:\n    coste = 4\nelif peso <= 10:\n    coste = 7\nelse:\n    coste = 15\n\n# 2. El recargo: otra pregunta, en su propio if\nif urgente:\n    coste += 5\n\nprint("Coste del envío (€):", coste)',
      tambienValen: [
        'peso = 3.5\nurgente = True\ncoste = 0\nif urgente == True:\n    coste = 5\nif peso > 10:\n    coste = coste + 15\nelif peso > 2:\n    coste = coste + 7\nelse:\n    coste = coste + 4\nprint("Coste del envío (€):", coste)',
      ],
      pruebas: [
        ["_con(urgente=False)['coste'] == 7", 'El mismo paquete **sin** urgencia tendría que costar 7 €: 3.5 kg está en el tramo de 2 a 10.'],
        ['coste == 12', 'Este paquete pesa 3.5 kg (7 €) y es urgente (5 € más): `coste` tiene que ser 12. ¿El recargo se **suma** a lo que ya había?'],
        ["_con(peso=2, urgente=False)['coste'] == 4 and _con(peso=10, urgente=False)['coste'] == 7", 'Revisa los límites: 2 kg justos cuestan 4 € y 10 kg justos, 7 €. "Hasta" incluye el número.'],
        ["_con(peso=12, urgente=False)['coste'] == 15", 'Un paquete de 12 kg sin urgencia tendría que costar 15 €.'],
        ["_con(peso=1)['coste'] == 9 and _con(peso=12)['coste'] == 20", 'La urgencia se cobra en **todos** los tramos: 1 kg urgente son 9 € y 12 kg urgentes, 20 €. ¿Está el recargo dentro de una de las ramas del peso?'],
      ],
      pistas: [
        'Un paquete está en un solo tramo de peso: eso es `if` / `elif` / `else`. La urgencia no tiene que ver con el peso, así que va aparte.',
        'Después del `else` del peso, sin sangría, empieza otro `if` que sume 5 a `coste` con `+=`.',
      ],
      explicacion: [
        ['if peso <= 2:', '3.5 no es menor o igual que 2: sigue.'],
        ['elif peso <= 10:', 'Aquí ya sabemos que pesa más de 2, así que basta con mirar el 10. Se cumple.'],
        ['    coste = 7', 'Se guarda el precio del tramo.'],
        ['else:', 'Los de más de 10 kg.'],
        ['if urgente:', 'Un `if` nuevo, independiente del anterior. `urgente` ya es `True` o `False`: no hace falta escribir `== True`.'],
        ['    coste += 5', '7 + 5 = 12. Si no es urgente, no pasa nada: este `if` no necesita `else`.'],
      ],
      errores: [
        'Poner la urgencia como otro `elif`: solo se miraría cuando fallan los tramos de peso, y casi nunca se cobraría.',
        'Escribir `coste = 5` en vez de `coste += 5`: borra el precio del tramo y el envío urgente sale más barato que el normal.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'La web de una tienda de informática tiene que contestar al momento cuando alguien quiere comprar. El stock está en un **diccionario** (producto: unidades). Las respuestas posibles:\n• `"No está en el catálogo"`: el producto no existe en el diccionario.\n• `"Agotado"`: existe, pero quedan 0 unidades.\n• `"Stock insuficiente"`: quedan menos unidades de las que pide.\n• `"Pedido aceptado"`: hay unidades para servirlo.',
      enunciado: 'Guarda en `respuesta` la que le toca a este pedido. Tiene que servir para cualquier producto, **también para uno que no exista**.',
      salida: 'Respuesta: Stock insuficiente',
      codigoInicial: 'stock = {"Teclado": 14, "Ratón": 0, "Monitor": 6}\nproducto = "Monitor"\nunidades = 8\n\n',
      solucion: 'stock = {"Teclado": 14, "Ratón": 0, "Monitor": 6}\nproducto = "Monitor"\nunidades = 8\n\n# Primero, si existe: sin eso no se puede leer su stock\nif producto not in stock:\n    respuesta = "No está en el catálogo"\nelif stock[producto] == 0:\n    respuesta = "Agotado"\nelif stock[producto] < unidades:\n    respuesta = "Stock insuficiente"\nelse:\n    respuesta = "Pedido aceptado"\n\nprint("Respuesta:", respuesta)',
      tambienValen: [
        'stock = {"Teclado": 14, "Ratón": 0, "Monitor": 6}\nproducto = "Monitor"\nunidades = 8\nif producto in stock:\n    quedan = stock[producto]\n    if quedan == 0:\n        respuesta = "Agotado"\n    elif unidades <= quedan:\n        respuesta = "Pedido aceptado"\n    else:\n        respuesta = "Stock insuficiente"\nelse:\n    respuesta = "No está en el catálogo"\nprint("Respuesta:", respuesta)',
      ],
      pruebas: [
        ["respuesta == 'Stock insuficiente'", 'Quedan 6 monitores y piden 8: `respuesta` tiene que ser `"Stock insuficiente"`.'],
        ["_con(producto='Webcam')['respuesta'] == 'No está en el catálogo'", 'Con `producto = "Webcam"`, que no está en el diccionario, tendría que salir `"No está en el catálogo"`. Comprueba si existe **antes** de leer su stock.'],
        ["_con(producto='Ratón')['respuesta'] == 'Agotado'", 'Del ratón quedan 0 unidades: tendría que salir `"Agotado"`. 0 también es menos de 8, así que esta pregunta va **antes** que la del stock insuficiente.'],
        ["_con(unidades=6)['respuesta'] == 'Pedido aceptado'", 'Si piden 6 monitores y quedan 6, el pedido se puede servir: tendría que salir `"Pedido aceptado"`.'],
        ["_con(producto='Teclado')['respuesta'] == 'Pedido aceptado'", 'Hay 14 teclados y piden 8: tendría que salir `"Pedido aceptado"`.'],
      ],
      pistas: [
        'Son cuatro respuestas y solo vale una: un `if`, dos `elif` y un `else`. Piensa qué hay que saber antes de poder mirar las unidades.',
        'El orden: `producto not in stock`, después `stock[producto] == 0` y después comparar `stock[producto]` con `unidades`.',
      ],
      explicacion: [
        ['if producto not in stock:', '`in` busca entre las claves del diccionario. "Monitor" sí está, así que sigue.'],
        ['elif stock[producto] == 0:', 'Ahora ya es seguro leer `stock[producto]`: vale 6, no 0.'],
        ['elif stock[producto] < unidades:', '6 es menor que 8: no llega para el pedido.'],
        ['    respuesta = "Stock insuficiente"', 'La respuesta que se guarda.'],
        ['else:', 'Existe, no está a cero y hay unidades: se acepta. No hace falta escribirlo como condición.'],
        ['print("Respuesta:", respuesta)', 'Un solo `print` para las cuatro respuestas.'],
      ],
      errores: [
        'Leer `stock[producto]` en la primera pregunta: con un producto que no existe da `KeyError` y la web se cae.',
        'Preguntar por el stock insuficiente antes que por el agotado: a quien pide un ratón se le diría que quedan pocos, cuando no queda ninguno.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'En un alquiler de patinetes, una tableta dice si alguien se puede llevar uno. Hacen falta **16 años o más** y **llevar casco**. La respuesta sobre el casco la escribe el personal a mano, así que puede llegar como `"si"`, `"Si"` o `"SI"`.',
      enunciado: 'Guarda en `puede_alquilar` un `True` o un `False`, y en `motivo` la explicación que verá el personal:\n• `"Tiene menos de 16 años"`, lleve casco o no.\n• `"No lleva casco"`, si tiene la edad pero le falta el casco.\n• `"Todo en orden"`, si se lo puede llevar.',
      salida: '¿Puede alquilar?: False\nMotivo: No lleva casco',
      codigoInicial: 'edad = 21\ncasco = "No"\n\n',
      solucion: 'edad = 21\ncasco = "No"\n\n# En minúsculas, "Si", "SI" y "si" son lo mismo\ncasco = casco.lower()\n\nif edad < 16:\n    puede_alquilar = False\n    motivo = "Tiene menos de 16 años"\nelif casco != "si":\n    puede_alquilar = False\n    motivo = "No lleva casco"\nelse:\n    puede_alquilar = True\n    motivo = "Todo en orden"\n\nprint("¿Puede alquilar?:", puede_alquilar)\nprint("Motivo:", motivo)',
      tambienValen: [
        'edad = 21\ncasco = "No"\npuede_alquilar = edad >= 16 and casco.lower() == "si"\nif puede_alquilar:\n    motivo = "Todo en orden"\nelif edad < 16:\n    motivo = "Tiene menos de 16 años"\nelse:\n    motivo = "No lleva casco"\nprint("¿Puede alquilar?:", puede_alquilar)\nprint("Motivo:", motivo)',
      ],
      pruebas: [
        ["puede_alquilar == False and motivo == 'No lleva casco'", 'Esta persona tiene 21 años, pero no lleva casco: `puede_alquilar` es `False` y el motivo, `"No lleva casco"`.'],
        ["_con(casco='si')['puede_alquilar'] == True and _con(casco='si')['motivo'] == 'Todo en orden'", 'Con 21 años y `casco = "si"` tendría que poder alquilar, con el motivo `"Todo en orden"`.'],
        ["_con(casco='SI')['puede_alquilar'] == True and _con(casco='Si')['puede_alquilar'] == True", 'Con `"SI"` o `"Si"` también tendría que poder alquilar. Para Python son textos distintos: pasa la respuesta a minúsculas antes de comparar.'],
        ["_con(edad=16, casco='si')['puede_alquilar'] == True", 'Con 16 años justos y casco se puede alquilar: son 16 **o más**.'],
        ["_con(edad=14, casco='si')['puede_alquilar'] == False and _con(edad=14, casco='si')['motivo'] == 'Tiene menos de 16 años'", 'Con 14 años no puede alquilar aunque lleve casco, y el motivo es `"Tiene menos de 16 años"`.'],
        ["_con(edad=14)['motivo'] == 'Tiene menos de 16 años'", 'Si no llega a la edad y tampoco lleva casco, el motivo tiene que ser `"Tiene menos de 16 años"`: esa pregunta va antes.'],
      ],
      pistas: [
        'Hay tres motivos posibles y se elige uno. Cada rama puede tener **dos** líneas con sangría: una para `puede_alquilar` y otra para `motivo`.',
        'Empieza con `casco = casco.lower()`. Después pregunta primero por la edad (`edad < 16`) y luego por el casco (`casco != "si"`).',
      ],
      explicacion: [
        ['casco = casco.lower()', '`"No"` pasa a `"no"`. Así da igual cómo lo escriban.'],
        ['if edad < 16:', '21 no es menor que 16: sigue. Va primero porque manda sobre lo del casco.'],
        ['elif casco != "si":', '`"no"` es distinto de `"si"`: se cumple.'],
        ['    puede_alquilar = False', 'Dentro de una rama caben varias líneas, todas con la misma sangría.'],
        ['    motivo = "No lleva casco"', 'La explicación para el personal.'],
        ['else:', 'Si tiene la edad y lleva casco, puede alquilar.'],
        ['print("Motivo:", motivo)', 'Fuera del `if`, sale siempre.'],
      ],
      errores: [
        'Escribir `if edad >= 16 or casco == "si":`: con `or` basta una de las dos, y se lo llevaría cualquiera sin casco.',
        'Guardar `"False"` entre comillas: es un texto, no un booleano, y después no se puede usar en otro `if` como toca.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'El equipo de soporte ordena las incidencias por prioridad: **"Urgente"** si el cliente es Premium y lleva más de 24 horas esperando, **"Alta"** si lleva más de 24 horas y no es Premium, y **"Normal"** en el resto.',
      enunciado: 'La lógica está bien pensada, pero hay **tres** errores de escritura. Ejecuta, lee el mensaje, corrige y repite hasta que funcione.',
      codigoConError: 'cliente = "Premium"\nhoras = 30\n\nif cliente = "Premium" and horas > 24:\n    prioridad = "Urgente"\nelse if horas > 24:\n    prioridad = "Alta"\nelse\n    prioridad = "Normal"\n\nprint("Prioridad:", prioridad)',
      solucion: 'cliente = "Premium"\nhoras = 30\n\nif cliente == "Premium" and horas > 24:\n    prioridad = "Urgente"\nelif horas > 24:\n    prioridad = "Alta"\nelse:\n    prioridad = "Normal"\n\nprint("Prioridad:", prioridad)',
      salida: 'Prioridad: Urgente',
      pruebas: [
        ["prioridad == 'Urgente'", 'Un cliente Premium que lleva 30 horas esperando tiene que salir como `"Urgente"`.'],
        ["_con(cliente='Estándar')['prioridad'] == 'Alta'", 'Un cliente que no es Premium y lleva 30 horas tendría que salir como `"Alta"`.'],
        ["_con(horas=24)['prioridad'] == 'Normal' and _con(cliente='Estándar', horas=2)['prioridad'] == 'Normal'", 'Con 24 horas o menos tendría que salir `"Normal"`, sea Premium o no.'],
      ],
      pistas: [
        'Hay un error en cada una de las tres líneas que preguntan: la del `if`, la segunda y la del `else`. Python te las irá señalando de una en una.',
        'Comparar no es lo mismo que guardar; "si no, si…" es una sola palabra; y las tres líneas acaban con el mismo símbolo.',
      ],
      explicacion: [
        ['if cliente == "Premium" and horas > 24:', '`=` guarda y `==` compara. Dentro de una condición siempre es `==`.'],
        ['elif horas > 24:', '`else if` es de otros lenguajes. En Python, `elif`.'],
        ['else:', 'Faltaban los dos puntos. Los llevan las tres piezas, también el `else`.'],
        ['    prioridad = "Normal"', 'Todo lo que lleva 24 horas o menos.'],
      ],
      errores: [
        'Cambiar `else if` por un `if` suelto: ya no da error, pero la incidencia Premium cumple también la segunda condición y baja de "Urgente" a "Alta".',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Las comisiones de este mes han salido mal. Las reglas:\n• Con **10000 € o más** en ventas: un 8 % y un bonus de 300 €.\n• Con **5000 € o más**: un 5 %, sin bonus.\n• Con menos: un 2 %, sin bonus.\nMarta ha vendido 12000 € y le han calculado 900 €, cuando le tocan 1260. Y a Pau, con 3000 € vendidos, le ha llegado un bonus de 300 € que no era suyo.',
      enunciado: 'Aquí **no sale ningún error**: el código funciona, pero no hace lo que dicen las reglas. Encuentra los **dos** fallos y corrígelos. Los datos del editor son los de Marta.',
      codigoConError: 'ventas = 12000\nbonus = 0\n\nif ventas >= 10000:\n    porcentaje = 8\nbonus = 300\n\nif ventas >= 5000:\n    porcentaje = 5\nelse:\n    porcentaje = 2\n\ncomision = ventas * porcentaje / 100 + bonus\n\nprint("Porcentaje:", porcentaje)\nprint("Bonus (€):", bonus)\nprint("Comisión (€):", comision)',
      solucion: 'ventas = 12000\nbonus = 0\n\nif ventas >= 10000:\n    porcentaje = 8\n    bonus = 300\nelif ventas >= 5000:\n    porcentaje = 5\nelse:\n    porcentaje = 2\n\ncomision = ventas * porcentaje / 100 + bonus\n\nprint("Porcentaje:", porcentaje)\nprint("Bonus (€):", bonus)\nprint("Comisión (€):", comision)',
      salida: 'Porcentaje: 8\nBonus (€): 300\nComisión (€): 1260.0',
      pruebas: [
        ['porcentaje == 8', 'A Marta le toca el 8 %, pero acaba con otro porcentaje. Sigue el código con 12000: ¿cuántos `if` se cumplen? El segundo **pisa** lo que guardó el primero.'],
        ["_con(ventas=3000)['bonus'] == 0 and _con(ventas=7000)['bonus'] == 0", 'Con 3000 € o 7000 € en ventas no hay bonus, y tu código lo da. Mira la sangría de `bonus = 300`: ¿está dentro del `if`?'],
        ["_con(ventas=7000)['porcentaje'] == 5 and _con(ventas=3000)['porcentaje'] == 2", 'Con 7000 € toca un 5 % y con 3000 €, un 2 %.'],
        ["bonus == 300 and abs(comision - 1260) < 1e-9", 'La comisión de Marta tiene que ser 1260 €: el 8 % de 12000 (960) más los 300 del bonus.'],
        ["_con(ventas=10000)['porcentaje'] == 8 and _con(ventas=10000)['bonus'] == 300", 'Con 10000 € justos ya toca el 8 % y el bonus.'],
      ],
      pistas: [
        'Haz de Python: sigue el código línea a línea con 12000 y apunta cuánto vale `porcentaje` en cada paso. Después haz lo mismo con 3000 y mira `bonus`.',
        'Los tres porcentajes son opciones de **una** misma pregunta, así que van unidos. Y la línea del bonus tiene que estar dentro de la primera rama.',
      ],
      explicacion: [
        ['if ventas >= 10000:', 'El tramo más alto, el primero.'],
        ['    porcentaje = 8', 'Marta entra aquí.'],
        ['    bonus = 300', 'Con sangría, solo lo cobra quien llega a 10000. Sin ella estaba fuera del `if` y lo cobraba todo el mundo.'],
        ['elif ventas >= 5000:', 'Con `elif`, a Marta ya no se le mira. Con `if`, 12000 también cumplía `>= 5000` y el 8 se convertía en un 5.'],
        ['comision = ventas * porcentaje / 100 + bonus', '12000 × 8 / 100 = 960, más 300: 1260 €.'],
      ],
      errores: [
        'Arreglar solo el caso de Marta: su bonus ya salía bien **por casualidad**. Hay que probar un dato de cada tramo.',
        'Cambiar el `if` por `elif` sin mover el bonus: sale un error, porque la línea sin sangría corta el `if` y el `elif` se queda suelto.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una compañía de internet quiere saber qué clientes están **a punto de irse** para llamarles antes. El equipo de datos ha acordado un sistema de puntos, que empieza en 0:\n• Contrato `"Mensual"`: +2 puntos.\n• Menos de 12 meses como cliente: +1.\n• 3 incidencias o más: +3. Con 1 o 2 incidencias: +1.\n• Si paga con uno de los métodos de `pagos_automaticos`: −1.',
      enunciado: 'Calcula los `puntos` de este cliente. Después guarda en `riesgo` y en `accion` lo que toca:\n• 5 puntos o más: `"Alto"` y `"Llamar esta semana"`.\n• 3 o 4 puntos: `"Medio"` y `"Enviar una oferta"`.\n• Menos: `"Bajo"` y `"No hacer nada"`.',
      salida: 'Puntos: 5\nRiesgo: Alto\nAcción: Llamar esta semana',
      codigoInicial: 'contrato = "Mensual"\nmeses = 5\nincidencias = 3\nmetodo_pago = "Domiciliación"\npagos_automaticos = ["Domiciliación", "Tarjeta guardada"]\n\n',
      solucion: 'contrato = "Mensual"\nmeses = 5\nincidencias = 3\nmetodo_pago = "Domiciliación"\npagos_automaticos = ["Domiciliación", "Tarjeta guardada"]\n\npuntos = 0\n\n# Cada regla es una pregunta aparte: pueden cumplirse varias\nif contrato == "Mensual":\n    puntos += 2\n\nif meses < 12:\n    puntos += 1\n\n# Aquí sí hay que elegir: o 3 o más, o 1 o 2\nif incidencias >= 3:\n    puntos += 3\nelif incidencias >= 1:\n    puntos += 1\n\nif metodo_pago in pagos_automaticos:\n    puntos -= 1\n\n# Con el total, un solo nivel de riesgo\nif puntos >= 5:\n    riesgo = "Alto"\n    accion = "Llamar esta semana"\nelif puntos >= 3:\n    riesgo = "Medio"\n    accion = "Enviar una oferta"\nelse:\n    riesgo = "Bajo"\n    accion = "No hacer nada"\n\nprint("Puntos:", puntos)\nprint("Riesgo:", riesgo)\nprint("Acción:", accion)',
      tambienValen: [
        'contrato = "Mensual"\nmeses = 5\nincidencias = 3\nmetodo_pago = "Domiciliación"\npagos_automaticos = ["Domiciliación", "Tarjeta guardada"]\npuntos = 0\nif metodo_pago in pagos_automaticos:\n    puntos = puntos - 1\nif contrato == "Mensual":\n    puntos = puntos + 2\nif meses < 12:\n    puntos = puntos + 1\nif incidencias == 1 or incidencias == 2:\n    puntos = puntos + 1\nif incidencias > 2:\n    puntos = puntos + 3\nif puntos < 3:\n    riesgo = "Bajo"\n    accion = "No hacer nada"\nelif puntos < 5:\n    riesgo = "Medio"\n    accion = "Enviar una oferta"\nelse:\n    riesgo = "Alto"\n    accion = "Llamar esta semana"\nprint("Puntos:", puntos)\nprint("Riesgo:", riesgo)\nprint("Acción:", accion)',
      ],
      pruebas: [
        ['puntos == 5', 'Este cliente suma 2 (mensual) + 1 (menos de 12 meses) + 3 (tres incidencias) − 1 (pago automático) = 5. Si te sale menos, ¿has unido con `elif` reglas que son independientes?'],
        ["_con(incidencias=1)['puntos'] == 3 and _con(incidencias=0)['puntos'] == 2", 'Revisa las incidencias: con 1 o 2 se suma **1** punto, y con 0 no se suma nada.'],
        ["_con(metodo_pago='Efectivo')['puntos'] == 6", 'Si paga en efectivo, que no es automático, no se le resta el punto: tendría que tener 6.'],
        ["_con(contrato='Anual')['puntos'] == 3 and _con(meses=12)['puntos'] == 4", 'Con contrato anual serían 3 puntos, y con 12 meses justos, 4 (la regla es **menos** de 12).'],
        ["riesgo == 'Alto' and accion == 'Llamar esta semana'", 'Con 5 puntos, el riesgo es `"Alto"` y la acción, `"Llamar esta semana"`: son 5 **o más**.'],
        ["_con(incidencias=1)['riesgo'] == 'Medio' and _con(incidencias=1)['accion'] == 'Enviar una oferta'", 'Con 3 puntos, el riesgo es `"Medio"` y la acción, `"Enviar una oferta"`.'],
        ["_con(incidencias=0)['riesgo'] == 'Bajo' and _con(incidencias=0)['accion'] == 'No hacer nada'", 'Con 2 puntos, el riesgo es `"Bajo"` y la acción, `"No hacer nada"`.'],
      ],
      pistas: [
        'Separa el problema en dos: primero sumar puntos y después decidir con el total. En la suma, pregúntate en cada regla: ¿se puede cumplir a la vez que la anterior?',
        'Empieza con `puntos = 0`. Contrato, meses, incidencias y pago van cada uno en su `if`, con `+=` o `-=`. Solo las incidencias llevan `elif`. Al final, un `if` / `elif` / `else` con `puntos`.',
      ],
      explicacion: [
        ['puntos = 0', 'El contador tiene que existir antes de sumarle nada.'],
        ['if contrato == "Mensual":', 'Primera regla: se cumple, 2 puntos.'],
        ['if meses < 12:', 'Un `if` nuevo, porque es otra pregunta. 5 meses: suma 1 y van 3.'],
        ['if incidencias >= 3:', 'Suma 3 y van 6.'],
        ['elif incidencias >= 1:', 'Aquí sí es `elif`: con 3 incidencias se cumplirían las dos y sumaría 4 en lugar de 3.'],
        ['if metodo_pago in pagos_automaticos:', '"Domiciliación" está en la lista: resta 1 y quedan 5. Quien paga en automático se va menos.'],
        ['if puntos >= 5:', 'Con el total ya calculado se elige **un** nivel: "Alto".'],
        ['    accion = "Llamar esta semana"', 'Cada rama guarda el riesgo y lo que hay que hacer: es lo que de verdad usa el equipo.'],
      ],
      errores: [
        'Encadenar todas las reglas con `elif`: solo contaría la primera, y este cliente se quedaría en 2 puntos y riesgo "Bajo". No se le llamaría y se perdería.',
        'Dar los puntos por buenos sin comprobarlos: los pesos (+2, +1, +3) son una decisión del equipo. Más adelante, un modelo los aprenderá de los datos.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'La responsable de compras de una cafetería decide cada lunes **cuánto café pedir**. Quiere tener en el almacén lo mismo que ha vendido en las últimas 4 semanas (la lista `ventas`, en bolsas; la última es la semana pasada). El proveedor solo vende **cajas enteras** y hace un **10 % de descuento** a partir de 5 cajas.',
      enunciado: 'Prepara la decisión:\n• `faltan`: las bolsas vendidas en las 4 semanas menos las que hay en `stock`.\n• `cajas`: las que hay que pedir para cubrir lo que falta. Si no caben justas, una caja más. Si no falta nada, 0.\n• `prioridad`: `"No pedir"` si son 0 cajas; `"Urgente"` si el stock no llega para otra semana como la última; `"Normal"` en el resto.\n• `coste`: cajas por precio, con el descuento si toca.',
      salida: 'Faltan: 140\nCajas: 6\nPrioridad: Urgente\nCoste (€): 270.0',
      codigoInicial: 'ventas = [42, 38, 51, 49]\nstock = 40\npor_caja = 24\nprecio_caja = 50\n\n',
      solucion: 'ventas = [42, 38, 51, 49]\nstock = 40\npor_caja = 24\nprecio_caja = 50\n\nfaltan = sum(ventas) - stock\n\n# Cuántas cajas: nada, justas o una más\nif faltan <= 0:\n    cajas = 0\nelif faltan % por_caja == 0:\n    cajas = faltan // por_caja\nelse:\n    cajas = faltan // por_caja + 1\n\n# Con qué prisa\nif cajas == 0:\n    prioridad = "No pedir"\nelif stock < ventas[-1]:\n    prioridad = "Urgente"\nelse:\n    prioridad = "Normal"\n\n# Cuánto cuesta\ncoste = cajas * precio_caja\nif cajas >= 5:\n    coste = coste * 0.9\n\nprint("Faltan:", faltan)\nprint("Cajas:", cajas)\nprint("Prioridad:", prioridad)\nprint("Coste (€):", coste)',
      tambienValen: [
        'ventas = [42, 38, 51, 49]\nstock = 40\npor_caja = 24\nprecio_caja = 50\nfaltan = ventas[0] + ventas[1] + ventas[2] + ventas[3] - stock\ncajas = 0\nif faltan > 0:\n    cajas = faltan // por_caja\n    if faltan % por_caja != 0:\n        cajas += 1\nif cajas == 0:\n    prioridad = "No pedir"\nelif stock >= ventas[3]:\n    prioridad = "Normal"\nelse:\n    prioridad = "Urgente"\ncoste = cajas * precio_caja\nif cajas >= 5:\n    coste -= coste * 10 / 100\nprint("Faltan:", faltan)\nprint("Cajas:", cajas)\nprint("Prioridad:", prioridad)\nprint("Coste (€):", coste)',
      ],
      pruebas: [
        ['faltan == 140', '`faltan` es la suma de las cuatro semanas (180) menos el stock (40).'],
        ['cajas == 6', 'Hacen falta 140 bolsas en cajas de 24: en 5 cajas caben 120 y no llega. Si sobra algo al dividir, hay que pedir **una caja más**.'],
        ["_con(stock=60)['cajas'] == 5", 'Con 60 bolsas en stock faltarían 120, que son 5 cajas **justas**: no hay que pedir una de más.'],
        ["_con(stock=180)['cajas'] == 0 and _con(stock=300)['cajas'] == 0", 'Si hay stock de sobra (180 o 300 bolsas) no falta nada: `cajas` tiene que ser 0, no un número negativo.'],
        ["prioridad == 'Urgente'", 'Quedan 40 bolsas y la semana pasada se vendieron 49: no llega para otra semana igual, así que es `"Urgente"`.'],
        ["_con(stock=60)['prioridad'] == 'Normal' and _con(stock=49)['prioridad'] == 'Normal'", 'Con 60 bolsas, o con 49 justas, sí llega para otra semana como la última: tendría que salir `"Normal"`.'],
        ["_con(stock=300)['prioridad'] == 'No pedir'", 'Con 300 bolsas en stock no hay que pedir nada: la prioridad tendría que ser `"No pedir"`.'],
        ['abs(coste - 270) < 1e-9', 'Son 6 cajas a 50 €, y con 5 o más hay un 10 % de descuento: 300 − 30 = 270.'],
        ["abs(_con(stock=60)['coste'] - 225) < 1e-9 and abs(_con(stock=84)['coste'] - 200) < 1e-9", 'Revisa cuándo se aplica el descuento: con 5 cajas justas sí (225 €), y con 4 no (200 €).'],
      ],
      pistas: [
        'Son tres decisiones distintas, una detrás de otra, y cada una con su propio `if`: cuántas cajas, con qué prisa y si hay descuento.',
        'Para las cajas: `faltan // por_caja` da las llenas y `faltan % por_caja` dice si sobra algo; si sobra, `+ 1`. Antes de todo eso, mira si `faltan` es 0 o menos. La última semana es `ventas[-1]`.',
      ],
      explicacion: [
        ['faltan = sum(ventas) - stock', '42 + 38 + 51 + 49 = 180 bolsas vendidas, menos 40: faltan 140.'],
        ['if faltan <= 0:', 'Si hay stock de sobra, no se pide. Va primero para no hacer cuentas con números negativos.'],
        ['elif faltan % por_caja == 0:', '140 entre 24 deja un resto de 20: no es justo, así que sigue.'],
        ['    cajas = faltan // por_caja + 1', '5 cajas llenas y una más para las 20 bolsas que quedan: 6. Es la forma de redondear **hacia arriba**.'],
        ['elif stock < ventas[-1]:', '40 es menor que 49: el café se acabaría antes del próximo lunes. "Urgente".'],
        ['coste = cajas * precio_caja', '6 × 50 = 300 €.'],
        ['if cajas >= 5:', 'Un `if` sin `else`: si no hay descuento, el coste se queda como está.'],
        ['    coste = coste * 0.9', 'Quitar un 10 % es quedarse con el 90 %: 270 €.'],
      ],
      errores: [
        'Pedir `faltan // por_caja` sin mirar el resto: 5 cajas son 120 bolsas y se quedarían 20 cortos.',
        'Sumar siempre una caja más: con 120 bolsas, que son 5 cajas justas, se pediría una de sobra cada vez.',
        'Quedarse solo con el número: 5 cajas cuestan 225 € y 4 cuestan 200 €. Si un lunes salen 4, la quinta sale por 25 €, y es algo que vale la pena decirle a la responsable.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`if` pregunta · `elif` otra pregunta, si las de antes han fallado · `else` todo lo demás, **sin condición**.',
      'Las tres líneas acaban en `:` y lo de dentro lleva **4 espacios** de sangría.',
      'Gana **la primera** condición que se cumple: en los tramos, empieza por el más exigente.',
      'Elegir **una** opción → `if` / `elif` / `else`. Reglas que se **suman** → varios `if` seguidos.',
      'Sin sangría = fuera del `if` = se ejecuta siempre.',
      'La misma variable en **todas** las ramas, para que exista siempre.',
      'Con diccionarios, primero `if clave in d` y después `d[clave]`.',
      'Prueba un dato de cada rama y los valores del límite.',
    ],
    codigo: "if nota >= 9:\n    grupo = 'Promotor'\nelif nota >= 7:\n    grupo = 'Pasivo'\nelse:\n    grupo = 'Detractor'\n\n# Otra pregunta, aparte\nif urgente:\n    coste += 5",
  },

  test: [
    {
      pregunta: 'Ya tienes escrito `if total >= 100:` con su bloque. ¿Cómo sigue la segunda condición?',
      opciones: [
        '`elif total >= 50:`',
        '`else if total >= 50:`',
        '`else total >= 50:`',
        '`elif total >= 50`',
      ],
      correcta: 0,
      explicacion: 'Es `elif`, con su condición y los dos puntos al final. `else if` no existe en Python, y el `else` no lleva condición.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "nota = 9\n\nif nota >= 5:\n    print('Aprobado')\nif nota >= 9:\n    print('Excelente')",
      opciones: ['Aprobado y, debajo, Excelente', 'Solo Aprobado', 'Solo Excelente', 'Un error: falta el `else`'],
      correcta: 0,
      explicacion: 'Son **dos** `if` independientes y se cumplen los dos. Con `elif` en el segundo saldría solo "Aprobado". El `else` es opcional.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: "saldo = 100\n\nif saldo < 0:\n    print('En números rojos')\n    saldo = 0\nsaldo += 10\nprint(saldo)",
      opciones: ['110', '10', 'En números rojos y, debajo, 10', 'Nada'],
      correcta: 0,
      explicacion: '100 no es menor que 0, así que se saltan las dos líneas con sangría. `saldo += 10` está fuera del `if`: 110.',
    },
    {
      pregunta: 'Este cliente ha gastado 30 €. ¿Qué pasa al ejecutar el código?',
      codigoPregunta: "gasto = 30\n\nif gasto > 100:\n    descuento = 10\n\nprint('Descuento:', descuento)",
      opciones: [
        'Da un error: `descuento` no existe',
        'Muestra `Descuento: 0`',
        'Muestra `Descuento: None`',
        'No muestra nada',
      ],
      correcta: 0,
      explicacion: 'La variable solo se crea dentro del `if`, y la condición no se cumple: `NameError`. Se arregla con un `else` o con `descuento = 0` antes del `if`.',
    },
    {
      pregunta: 'El programa de puntos dice: **Oro desde 1000 €**, Plata desde 500 € y Bronce el resto. Una clienta con 1000 € justos se queja de su nivel. ¿Qué le sale?',
      codigoPregunta: "gasto = 1000\n\nif gasto > 1000:\n    nivel = 'Oro'\nelif gasto >= 500:\n    nivel = 'Plata'\nelse:\n    nivel = 'Bronce'\n\nprint(nivel)",
      opciones: ['Plata: la primera condición tendría que ser `>=`', 'Oro: el código está bien', 'Bronce: no cumple ninguna', 'Un error: 1000 no está en ningún tramo'],
      correcta: 0,
      explicacion: '1000 no es mayor que 1000, así que cae en el `elif` y sale Plata. "Desde 1000" incluye el 1000: `gasto >= 1000`. Prueba siempre los valores del límite.',
    },
  ],
};
