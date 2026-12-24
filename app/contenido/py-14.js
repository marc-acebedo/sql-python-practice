// Tema PY-14 · NumPy
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// Los datos van escritos en el propio código: no hace falta ningún CSV. Son inventados.
// Los resultados se comprueban con list(…), que vale igual para un array que para una lista.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['numpy'],

  paraQue: 'Subir un 10 % todos los precios, restar lo cobrado y lo gastado de cada mes, saber cuántas tiendas venden por encima de la media… Con listas, cada una de esas cosas es un bucle. Con **NumPy** es una línea. Es la librería de los números en Python, y la que usa pandas por dentro: por eso muchas cosas te van a sonar.',

  explicacion: {
    bullets: [
      'Se importa con `import numpy as np`. Todo lo suyo empieza por `np.`',
      'Su pieza básica es el **array**: como una lista, pero de datos del **mismo tipo** y hecha para calcular. Se crea a partir de una lista: `np.array([10, 20, 30])`.',
      'Las cuentas se hacen con **todos los números a la vez**, sin `for`: `precios * 1.21`. A esto se le llama **vectorización**.',
      'Entre dos arrays, va cada uno con su pareja: el primero con el primero, el segundo con el segundo… Por eso tienen que ser **del mismo tamaño**.',
      'Un array puede ser una fila de números (1 dimensión) o una **tabla**, también llamada matriz (2 dimensiones). `shape` te dice su tamaño: `(3, 12)` son 3 filas y 12 columnas.',
      'Para leer una tabla: `tabla[fila, columna]`. Los dos puntos solos quieren decir "todo": `tabla[:, 0]` es la primera columna entera.',
      '`axis` dice en qué sentido se resume. `axis=0` da un resultado **por columna** y `axis=1`, uno **por fila**. Sin `axis`, uno solo para toda la tabla.',
      'Se filtra como en pandas: `ventas[ventas > 100]`. Con dos condiciones, `&` o `|`, y cada una entre paréntesis.',
      'Un trozo de un array **no es una copia**: si cambias el trozo, cambia el original. Para tener otro aparte, `.copy()`.',
    ],
    sintaxis: [
      { codigo: 'ventas = np.array([[10, 20, 30], [40, 50, 60]])', nota: 'Una tabla: una lista de filas, cada una con sus corchetes.' },
      { codigo: 'ventas.shape', nota: 'Filas y columnas: `(2, 3)`. Va sin paréntesis, como en pandas.' },
      { codigo: 'ventas[0, 1:]', nota: 'Fila 0, de la columna 1 al final: `[20 30]`.' },
      { codigo: 'np.sum(ventas, axis=1)', nota: 'El total de cada fila: `[60 150]`.' },
      { codigo: 'np.sum(ventas > 25)', nota: '**Cuántos** cumplen la condición: cada `True` cuenta como 1.' },
      { codigo: 'np.round(ventas / 7, 2)', nota: 'Redondear todos los números de un array. El `round()` normal solo vale para uno.' },
    ],
    operadoresTitulo: 'Lo que más se usa',
    operadoresColumnas: ['Escribes', 'Qué da'],
    operadores: [
      { op: 'np.arange(1, 5)', significa: 'números seguidos. El último no entra, como en `range`', ejemplo: '[1 2 3 4]' },
      { op: 'np.zeros((2, 3))', significa: 'una tabla de ceros, de 2 filas y 3 columnas', ejemplo: '0. 0. 0.' },
      { op: 'np.ones((2, 3))', significa: 'lo mismo, con unos', ejemplo: '1. 1. 1.' },
      { op: 'np.eye(3)', significa: 'la matriz identidad: unos en la diagonal y ceros en lo demás', ejemplo: '3 × 3' },
      { op: 'a.reshape(3, 4)', significa: 'los mismos números, repartidos en 3 filas y 4 columnas', ejemplo: '3 × 4' },
      { op: 'a.ndim · a.size', significa: 'cuántas dimensiones tiene, y cuántos números en total', ejemplo: '2 · 12' },
      { op: 'np.mean(a) · np.std(a)', significa: 'la media, y la desviación estándar: cuánto se suelen alejar los datos de ella', ejemplo: '20.0 · 8.2' },
      { op: 'np.max(a) · np.min(a)', significa: 'el mayor y el menor', ejemplo: '30 · 10' },
      { op: 'np.sqrt(a)', significa: 'la raíz cuadrada de cada número', ejemplo: '[2. 3.]' },
    ],
    ejemplos: [
      {
        titulo: 'De una lista a un array, y qué tamaño tiene',
        codigo: `import numpy as np

# Una dimensión: las ventas de una semana
semana = np.array([120, 95, 130, 110, 180])
print("Semana:", semana)
print("Dimensiones:", semana.ndim, "· Tamaño:", semana.shape, "· Números:", semana.size)

# Dos dimensiones: 2 tiendas (filas) y 3 meses (columnas)
ventas = np.array([[10, 20, 30],
                   [40, 50, 60]])
print(ventas)
print("Dimensiones:", ventas.ndim, "· Tamaño:", ventas.shape, "· Números:", ventas.size)

# Todos los datos de un array son del mismo tipo
print(ventas.dtype, "·", np.array([1.5, 2, 3]).dtype)`,
        comentarios: [
          'Al mostrarlo, los números salen separados por **espacios**, sin comas. Así distingues un array de una lista.',
          '`(5,)` es una sola dimensión de 5 números. `(2, 3)` son 2 filas y 3 columnas, siempre en ese orden.',
          '`dtype` es el tipo de los datos: `int` son enteros y `float`, decimales. El número de detrás cambia según el equipo (en Colab verás `int64`) y no te afecta.',
          'Con un solo decimal, todos pasan a decimales: el `2` se guarda como `2.0` y se ve `2.`',
        ],
        minireto: {
          pregunta: 'Escribe `np.array([1, 2, "3"])` y muéstralo. ¿Qué les ha pasado a los números?',
          respuesta: 'Sale `[\'1\' \'2\' \'3\']`: hay un texto, y como todos tienen que ser del mismo tipo, los convierte todos en **texto**. Ya no podrías sumarlos. Pasa mucho cuando los datos traen un "-" o un "N/D" en medio.',
        },
      },
      {
        titulo: 'Calcular sin bucles',
        codigo: `import numpy as np

precios = [10, 20, 30]
print(precios * 2)             # con una lista, repite la lista

precios = np.array(precios)
print(precios * 2)             # con un array, multiplica cada número

# Un número con todos
print("Con IVA:", precios * 1.21)
print("En la caja:", precios - 1)

# Dos arrays: cada uno con su pareja
unidades = np.array([5, 1, 2])
importe = precios * unidades
print("Importe:", importe, "· Total:", np.sum(importe))

# Comparar también da un resultado por número
print("¿Más de 15?", precios > 15)`,
        comentarios: [
          'La misma línea, `precios * 2`, hace dos cosas distintas según sea una lista o un array. Y **ninguna de las dos avisa**.',
          '`precios * unidades` son tres multiplicaciones: 10 × 5, 20 × 1 y 30 × 2.',
          'Con listas, necesitarías un `for` con `zip`. Aquí es una línea y, con millones de datos, va muchísimo más rápido.',
        ],
        minireto: {
          pregunta: 'Quita el último número de `unidades`, para que tenga solo dos, y ejecuta. ¿Qué dice el error?',
          respuesta: 'Que no tienen el mismo tamaño: uno es `(3,)` y el otro, `(2,)`. El precio de 30 se queda sin pareja, y NumPy prefiere parar a inventarse un dato.',
        },
      },
      {
        titulo: 'Crear arrays sin escribir los números',
        codigo: `import numpy as np

# Del 1 al 12, y los mismos números en 3 filas y 4 columnas
A = np.arange(1, 13)
print(A)
print(A.reshape(3, 4))

# Tablas de ceros y de unos: ojo al doble paréntesis
print(np.zeros((2, 4)))
print(np.ones((2, 4)) * 5)

# La matriz identidad
print(np.eye(3))

# Números al azar: enteros del 0 al 9, en 2 filas y 5 columnas
print(np.random.randint(10, size=(2, 5)))`,
        comentarios: [
          '`reshape` no cambia los números, solo cómo se reparten. Tienen que caber justos: 12 números van en 3 × 4 o en 2 × 6, pero no en 5 × 3.',
          '`np.zeros` se usa para **empezar en blanco** y rellenar después: un calendario, un plano, un cuadrante de turnos.',
          'La identidad sale del álgebra: es la tabla que, en una multiplicación de matrices, deja la otra como estaba. Siempre es cuadrada, y por eso se le da un solo número.',
          'Lo aleatorio cambia **cada vez que ejecutas**. Sirve para probar un código cuando todavía no tienes los datos.',
        ],
        minireto: {
          pregunta: 'Cambia `np.zeros((2, 4))` por `np.zeros(2, 4)`. ¿Qué pasa?',
          respuesta: 'Da un error: el tamaño es un solo dato con dos números, así que necesita sus propios paréntesis. Sin ellos, NumPy cree que el 4 es otra cosa (el tipo de los datos).',
        },
      },
      {
        titulo: 'Leer y cambiar un trozo (y el peligro de no copiar)',
        codigo: `import numpy as np

# 3 tiendas (filas) y 4 trimestres (columnas)
ventas = np.array([[12, 15, 14, 20],
                   [30, 28, 35, 41],
                   [ 8,  9, 25, 10]])

print("Tienda 1, trimestre 3:", ventas[1, 3])
print("Tienda 0 entera:", ventas[0, :])
print("Primer trimestre de todas:", ventas[:, 0])
print("Tienda 2, del trimestre 1 al final:", ventas[2, 1:])
print("Último trimestre:", ventas[:, -1])

# Una copia para hacer pruebas sin tocar los datos
prueba = ventas.copy()
prueba[:, 0] = 0
print(prueba)

# Sin copy: es el mismo array con otro nombre
primera = ventas[0, :]
primera[0] = 999
print("El original:", ventas[0, :])`,
        comentarios: [
          'Se cuenta desde 0, y siempre **primero la fila**. `1:` es "desde la 1 hasta el final" y `-1`, la última, igual que en las listas.',
          '`prueba[:, 0] = 0` cambia una columna entera con un solo `=`.',
          'Mira la última línea: hemos cambiado `primera` y se ha estropeado `ventas`. Con una lista no pasaría, porque `lista[0:3]` sí es una copia.',
          'La costumbre buena: si vas a cambiar algo "para ver qué pasa", empieza con `.copy()`.',
        ],
        minireto: {
          pregunta: 'Cambia `primera = ventas[0, :]` por `primera = ventas[0, :].copy()`. ¿Qué muestra la última línea?',
          respuesta: '`[12 15 14 20]`: el original sigue como estaba, porque ahora `primera` es un array aparte.',
        },
      },
      {
        titulo: 'axis: resumir por filas o por columnas',
        codigo: `import numpy as np

tiendas = np.array(["Centro", "Norte", "Playa"])
ventas = np.array([[12, 15, 14, 20],
                   [30, 28, 35, 41],
                   [ 8,  9, 25, 10]])

print("Total de todo:", np.sum(ventas))

# Un resultado por fila: uno por tienda
por_tienda = np.sum(ventas, axis=1)
print("Por tienda:", por_tienda)

# Un resultado por columna: uno por trimestre
por_trimestre = np.sum(ventas, axis=0)
print("Por trimestre:", por_trimestre)

# ¿Quién vende más? El nombre que está en el sitio del máximo
mejor = tiendas[por_tienda == np.max(por_tienda)]
print("La mejor:", mejor[0])`,
        comentarios: [
          'Truco para no dudar: **cuenta los resultados**. Hay 3 tiendas y 4 trimestres; si esperabas uno por tienda y salen 4 números, es el otro `axis`.',
          'Otra forma de verlo: el `axis` que pones es el que **desaparece**. La tabla es `(3, 4)`; con `axis=1` se va el 4 y quedan 3 resultados.',
          '`por_tienda == np.max(por_tienda)` da `[False True False]`, y con eso se elige el nombre. El `[0]` del final saca el texto del array.',
        ],
        minireto: {
          pregunta: 'Cambia `np.sum` por `np.mean` en `por_trimestre`. ¿Qué significa ahora el primer número?',
          respuesta: '`16.67`, aproximadamente: lo que vende de media **una tienda** en el primer trimestre (50 entre 3). Con `axis=0` se siguen resumiendo las columnas; solo cambia la cuenta.',
        },
      },
      {
        titulo: 'Filtrar, contar y comparar con la media',
        codigo: `import numpy as np

pedidos = np.array([25, 40, 32, 28, 190, 35, 30, 20])

# Quedarse con algunos
print("Más de 30 €:", pedidos[pedidos > 30])
print("Entre 25 y 35 €:", pedidos[(pedidos >= 25) & (pedidos <= 35)])

# Contar, sumar y sacar el porcentaje
print("Cuántos pasan de 30:", np.sum(pedidos > 30))
print("Cuánto suman esos:", np.sum(pedidos[pedidos > 30]))
print("Qué porcentaje son:", np.mean(pedidos > 30) * 100)

# La media y cuánto se alejan los datos de ella
media = np.mean(pedidos)
desviacion = np.std(pedidos)
print("Media:", media, "· Desviación:", round(desviacion, 1))
print("Muy por encima:", pedidos[pedidos > media + 2 * desviacion])

# Cambiar solo los que cumplen algo
tope = pedidos.copy()
tope[tope > 100] = 100
print("Con un tope de 100:", tope)`,
        comentarios: [
          'Fíjate en la diferencia: `np.sum(pedidos > 30)` **cuenta** pedidos y `np.sum(pedidos[pedidos > 30])` **suma** euros.',
          'La media de una condición es la **proporción** de los que la cumplen: 0,5 es la mitad.',
          'La media es 50 €, pero siete de los ocho pedidos no llegan a 41. La desviación (53,2) es mayor que la propia media, y eso avisa de que hay algo raro.',
          'A la izquierda del `=`, el filtro elige **qué números cambiar**. Los demás se quedan igual.',
        ],
        minireto: {
          pregunta: 'Cambia el `190` por un `30`. ¿Qué pasa con la media y con la desviación?',
          respuesta: 'La media baja de 50 a 30, y la desviación, de 53,2 a 5,7. Un solo pedido cambiaba por completo el resumen de los ocho.',
        },
      },
    ],
    erroresTipicos: [
      'Operar con la lista en lugar del array: `[10, 20] * 2` da `[10, 20, 10, 20]`, sin ningún aviso. Conviértela antes con `np.array`.',
      'Unir condiciones con `and`: con arrays es `&`, y cada condición entre paréntesis.',
      'Confundir el `axis` en una tabla **cuadrada** (4 tiendas y 4 trimestres): salen 4 números de las dos formas, y nada te avisa. Compruébalo a mano con una fila.',
      'Guardar decimales en un array de enteros: `a[0] = 9.7` guarda un `9`. Créalo con decimales (`10.0`) si los vas a necesitar.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda dobla el pedido de dos productos: 10 cajas de uno y 20 de otro. Lo calcula con una lista y con un array. ¿Qué se muestra?',
      codigo: `import numpy as np

cajas = [10, 20]
cajas_np = np.array(cajas)
print(cajas * 2, cajas_np * 2)`,
      opciones: [
        { texto: '`[10, 20, 10, 20] [20 40]`', porque: 'La lista se **repite** y el array se **multiplica**. Ninguna de las dos da error, y por eso es un fallo difícil de ver.' },
        { texto: '`[20, 40] [20 40]`', porque: 'El array sí, pero una lista no sabe hacer cuentas con sus números: `* 2` quiere decir "la lista dos veces seguidas".' },
        { texto: '`[10, 20, 10, 20] [10 20 10 20]`', porque: 'Eso es lo que hace la lista. El array está hecho para calcular: multiplica cada número por 2.' },
        { texto: 'Un error', porque: 'Daría error `cajas + 2`, porque una lista no se puede sumar con un número. Pero multiplicarla sí se puede: la repite.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Dos food trucks han apuntado sus ventas de tres días. Cada **fila** es un camión y cada **columna**, un día. Hay que pagar un porcentaje a cada conductor según lo que ha vendido **su camión**. ¿Con qué línea sale ese dato?',
      codigo: `import numpy as np

ventas = np.array([[300, 450, 600],
                   [200, 250, 900]])
print(ventas.shape)`,
      opciones: [
        { texto: '`np.sum(ventas, axis=1)`', porque: 'Da `[1350 1350]`: un total por fila, o sea, uno por camión. Los dos han vendido lo mismo, aunque de formas muy distintas.' },
        { texto: '`np.sum(ventas, axis=0)`', porque: 'Da `[500 700 1500]`: tres números, uno por **día**. Hay dos camiones, así que tendrían que salir dos.' },
        { texto: '`np.sum(ventas)`', porque: 'Da `2700`: un solo número con todo junto. No sabrías qué parte es de cada camión.' },
        { texto: '`ventas[:, 0]`', porque: 'Da `[300 200]`: son dos números, sí, pero solo las ventas del **primer día** de cada camión.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una empresa transporta vacunas, que tienen que ir **siempre entre 2 y 8 grados**. El camión apunta la temperatura cada hora. El conductor dice que todo ha ido bien, porque la media del viaje está dentro del rango.',
      enunciado: 'Completa los huecos: la función que convierte la lista en un array, la propiedad que dice cuántos números hay, la función de la media y el símbolo que junta las dos condiciones (menos de 2 **o** más de 8).',
      plantilla: `import numpy as np

lecturas = np.[[array]]([4.1, 5.0, 8.6, 9.2, 7.9, 3.8, 1.5, 4.4])
print("Lecturas:", lecturas.[[size]])

media = np.[[mean]](lecturas)
print("Media:", round(media, 1))

fuera = lecturas[(lecturas < 2) [[|]] (lecturas > 8)]
print("Fuera de rango:", fuera)`,
      solucion: `import numpy as np

lecturas = np.array([4.1, 5.0, 8.6, 9.2, 7.9, 3.8, 1.5, 4.4])
print("Lecturas:", lecturas.size)

media = np.mean(lecturas)
print("Media:", round(media, 1))

fuera = lecturas[(lecturas < 2) | (lecturas > 8)]
print("Fuera de rango:", fuera)`,
      salida: `Lecturas: 8
Media: 5.6
Fuera de rango: [8.6 9.2 1.5]`,
      pruebas: [
        ['round(media, 1) == 5.6', '`media` tendría que valer 5.6: la media de las 8 lecturas. La función es `np.mean`.'],
        ['len(fuera) != 0', 'En `fuera` no hay nada: ninguna temperatura es **a la vez** menor que 2 y mayor que 8. Basta con que se cumpla una de las dos: `|`.'],
        ['list(fuera) == [8.6, 9.2, 1.5]', '`fuera` tendría que tener tres lecturas: 8.6, 9.2 y 1.5.'],
      ],
      pistas: [
        'Los tres primeros huecos están en la tabla "Lo que más se usa" y en el primer ejemplo. Para el último, piensa: ¿una lectura mala tiene que cumplir las dos condiciones, o le basta con una?',
        'Crear: `array`. Cuántos números: `size`. La media: `mean`. Y "o", entre dos condiciones de un array, es la barra vertical `|` (en el teclado español, Alt Gr + 1).',
      ],
      explicacion: [
        ['lecturas = np.array([4.1, 5.0, 8.6, 9.2, 7.9, 3.8, 1.5, 4.4])', 'Una lista dentro de los paréntesis: un solo dato.'],
        ['media = np.mean(lecturas)', 'Una función de NumPy, con el array dentro.'],
        ['fuera = lecturas[(lecturas < 2) | (lecturas > 8)]', 'Cada condición entre paréntesis, y `|` porque basta con una.'],
      ],
      errores: [
        'Dar por bueno el viaje por la media: 5,6 grados es perfecto, pero **3 de las 8 lecturas** están fuera del rango. Las altas y las bajas se compensan. Cuando hay un límite, no mires la media: cuenta cuántas veces se ha pasado.',
        'Poner `&`: ninguna temperatura puede ser menor que 2 y mayor que 8 a la vez. Saldría `[]`, que parece una buena noticia.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Un club de baloncesto tiene dinero para **un solo fichaje**. El entrenador quiere un defensa, porque "perdemos cuando nos meten muchos puntos". La directora deportiva te pide que lo compruebes con los últimos 8 partidos.',
      enunciado: 'Tienes los puntos del equipo y los del rival, partido a partido. Haz lo siguiente:\n• Convierte las dos listas en los arrays `puntos_np` y `rival_np`.\n• Guarda en `diferencia` los puntos de ventaja en cada partido, y muéstrala.\n• Guarda en `victorias` las diferencias de los partidos **ganados**, y muestra cuántos son y de cuántos.\n• Guarda en `ataque` cuántos puntos más **mete** el equipo, de media, cuando gana que cuando pierde.\n• Guarda en `defensa` cuántos puntos más **recibe**, de media, cuando pierde que cuando gana.\n• Muestra los dos con un decimal.',
      codigoInicial: `import numpy as np

# Un número por partido, en el mismo orden
puntos = [81, 96, 89, 72, 104, 82, 91, 99]
rival = [85, 92, 94, 68, 99, 87, 83, 93]
`,
      salida: `Diferencia: [-4  4 -5  4  5 -5  8  6]
Victorias: 5 de 8
Ataque: 8.4
Defensa: 1.7`,
      solucion: `import numpy as np

# Un número por partido, en el mismo orden
puntos = [81, 96, 89, 72, 104, 82, 91, 99]
rival = [85, 92, 94, 68, 99, 87, 83, 93]

puntos_np = np.array(puntos)
rival_np = np.array(rival)

diferencia = puntos_np - rival_np
print("Diferencia:", diferencia)

victorias = diferencia[diferencia > 0]
print("Victorias:", victorias.size, "de", diferencia.size)

ganados = diferencia > 0
perdidos = diferencia < 0
ataque = np.mean(puntos_np[ganados]) - np.mean(puntos_np[perdidos])
defensa = np.mean(rival_np[perdidos]) - np.mean(rival_np[ganados])
print("Ataque:", round(ataque, 1))
print("Defensa:", round(defensa, 1))`,
      tambienValen: [
        `import numpy as np

# Un número por partido, en el mismo orden
puntos = [81, 96, 89, 72, 104, 82, 91, 99]
rival = [85, 92, 94, 68, 99, 87, 83, 93]
puntos_np, rival_np = np.array(puntos), np.array(rival)
diferencia = puntos_np - rival_np
print(f"Diferencia: {diferencia}")
victorias = diferencia[puntos_np > rival_np]
print(f"Victorias: {len(victorias)} de {len(puntos)}")
gana = puntos_np > rival_np
ataque = puntos_np[gana].mean() - puntos_np[~gana].mean()
defensa = rival_np[~gana].mean() - rival_np[gana].mean()
print(f"Ataque: {ataque:.1f}")
print(f"Defensa: {defensa:.1f}")`,
      ],
      pruebas: [
        ["type(puntos_np).__name__ == 'ndarray' and type(rival_np).__name__ == 'ndarray'", '`puntos_np` y `rival_np` tienen que ser arrays: `np.array(puntos)`.'],
        ['list(diferencia) != [4, -4, 5, -4, -5, 5, -8, -6]', 'La diferencia está al revés: son los puntos del equipo **menos** los del rival, para que sea positiva cuando gana.'],
        ['list(diferencia) == [-4, 4, -5, 4, 5, -5, 8, 6]', '`diferencia` tendría que ser la resta de los dos arrays, partido a partido: -4, 4, -5…'],
        ['list(victorias) == [4, 4, 5, 8, 6]', '`victorias` tendría que tener las 5 diferencias positivas: filtra `diferencia` con `> 0`.'],
        ['round(ataque, 1) == 8.4', '`ataque` tendría que ser 8.4: la media de `puntos_np` en los partidos ganados (92,4), menos la de los perdidos (84).'],
        ['round(defensa, 1) != -1.7', '`defensa` está al revés: lo que recibe cuando **pierde**, menos lo que recibe cuando gana.'],
        ['round(defensa, 1) == 1.7', '`defensa` tendría que ser 1.7: la media de `rival_np` en los partidos perdidos (88,7), menos la de los ganados (87).'],
      ],
      pistas: [
        'Para el ataque, mira los puntos **del equipo**; para la defensa, los **del rival**. Los partidos ganados son siempre los mismos, y te los dice `diferencia > 0`. Esa condición sirve para filtrar cualquier array que tenga un número por partido.',
        'Guarda la condición: `ganados = diferencia > 0`. La media de los puntos en esos partidos es `np.mean(puntos_np[ganados])`. Haz lo mismo con los perdidos (`diferencia < 0`) y resta.',
      ],
      explicacion: [
        ['diferencia = puntos_np - rival_np', 'Ocho restas en una línea, cada partido con el suyo.'],
        ['victorias = diferencia[diferencia > 0]', 'El filtro deja solo las positivas.'],
        ['ganados = diferencia > 0', 'La condición, guardada: un `True` o `False` por partido. Se calcula con un array y se usa para filtrar otro.'],
        ['ataque = np.mean(puntos_np[ganados]) - np.mean(puntos_np[perdidos])', 'Cuánto cambia lo que mete el equipo entre un partido bueno y uno malo.'],
      ],
      errores: [
        'Fiarte de la frase del entrenador: los rivales meten casi lo mismo cuando el equipo pierde que cuando gana (**1,7 puntos** de diferencia). Lo que cambia es lo que mete el equipo: **8,4 puntos**. Los datos apuntan a fichar a alguien que anote.',
        'Darlo por cerrado con 8 partidos: solo hay 3 derrotas, y todas por 5 puntos o menos. Es una buena pista para elegir, no una prueba. Pide los datos de toda la temporada antes de firmar.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una cafetería quiere **subir un 10 % todos los precios**. La última vez que lo hizo, vendió un 15 % menos de unidades de cada producto. El dueño dice: "Cobraremos más por cada cosa, así que ganaremos más". Tú tienes los precios, los costes y las ventas del mes.',
      enunciado: 'Cada array lleva un dato por producto, en el mismo orden. Haz lo siguiente:\n• Guarda en `hoy` el beneficio del mes de cada producto: lo que se gana en cada unidad (precio menos coste) por las unidades.\n• Guarda en `nuevo` el beneficio con el precio un 10 % más alto y un 15 % menos de unidades. El coste no cambia.\n• Guarda en `cambio` cuánto gana o pierde cada producto con la subida, con **dos decimales**, y muéstralo.\n• Guarda en `suben` los **nombres** de los productos en los que compensa, y muéstralos.\n• Muestra el cambio total si se suben todos, y si se suben **solo** los de `suben`, con dos decimales.',
      codigoInicial: `import numpy as np

productos = np.array(["Café", "Té", "Bocadillo", "Zumo", "Tarta", "Agua"])
precio = np.array([1.50, 1.80, 4.50, 3.00, 4.00, 1.20])
coste = np.array([0.30, 0.25, 2.70, 1.80, 1.40, 0.40])
unidades = np.array([900, 200, 300, 200, 120, 400])
`,
      salida: `Cambio: [-47.25 -15.9   33.75  15.    -6.    -7.2 ]
Compensa en: ['Bocadillo' 'Zumo']
Si suben todos: -27.6
Si suben solo esos: 48.75`,
      solucion: `import numpy as np

productos = np.array(["Café", "Té", "Bocadillo", "Zumo", "Tarta", "Agua"])
precio = np.array([1.50, 1.80, 4.50, 3.00, 4.00, 1.20])
coste = np.array([0.30, 0.25, 2.70, 1.80, 1.40, 0.40])
unidades = np.array([900, 200, 300, 200, 120, 400])

hoy = (precio - coste) * unidades
nuevo = (precio * 1.10 - coste) * (unidades * 0.85)

cambio = np.round(nuevo - hoy, 2)
print("Cambio:", cambio)

suben = productos[cambio > 0]
print("Compensa en:", suben)

print("Si suben todos:", round(np.sum(cambio), 2))
print("Si suben solo esos:", round(np.sum(cambio[cambio > 0]), 2))`,
      tambienValen: [
        `import numpy as np

productos = np.array(["Café", "Té", "Bocadillo", "Zumo", "Tarta", "Agua"])
precio = np.array([1.50, 1.80, 4.50, 3.00, 4.00, 1.20])
coste = np.array([0.30, 0.25, 2.70, 1.80, 1.40, 0.40])
unidades = np.array([900, 200, 300, 200, 120, 400])
hoy = unidades * precio - unidades * coste
precio_nuevo = precio + precio * 10 / 100
unidades_nuevas = unidades - unidades * 15 / 100
nuevo = unidades_nuevas * (precio_nuevo - coste)
cambio = (nuevo - hoy).round(2)
print("Cambio:", cambio)
compensa = nuevo > hoy
suben = productos[compensa]
print("Compensa en:", suben)
print(f"Si suben todos: {cambio.sum():.1f}")
print(f"Si suben solo esos: {cambio[compensa].sum():.2f}")`,
      ],
      pruebas: [
        ['[round(float(x), 2) for x in hoy] == [1080, 310, 540, 240, 312, 320]', '`hoy` tendría que empezar por 1080: en el café se ganan 1,20 € por unidad (1,50 menos 0,30), por 900 unidades. La resta va entre paréntesis, para que se haga antes que la multiplicación.'],
        ['round(float(nuevo[0]), 2) != 1009.8', 'En `nuevo` has subido también el coste. Solo sube el precio: `precio * 1.10 - coste`.'],
        ['round(float(nuevo[0]), 2) != 1215', 'En `nuevo` faltan las unidades que se dejan de vender: un 15 % menos es `unidades * 0.85`.'],
        ['[round(float(x), 2) for x in nuevo] == [1032.75, 294.1, 573.75, 255, 306, 312.8]', '`nuevo` tendría que empezar por 1032.75: en el café, 1,35 € por unidad (1,65 menos 0,30), por 765 unidades.'],
        ['[float(x) for x in cambio] == [-47.25, -15.9, 33.75, 15, -6, -7.2]', '`cambio` tendría que ser `nuevo` menos `hoy`, con dos decimales. Para redondear un array, `np.round(…, 2)`.'],
        ["list(suben) == ['Bocadillo', 'Zumo']", '`suben` tendría que tener dos nombres, Bocadillo y Zumo: filtra `productos` con la condición `cambio > 0`.'],
      ],
      pistas: [
        'No hace falta ningún bucle: escribe la fórmula como si fuera para un solo producto, y NumPy la hará con los seis. Para sacar los nombres, la condición se calcula con un array (`cambio`) y se usa en otro (`productos`).',
        'Hoy: `(precio - coste) * unidades`. Un 10 % más es `* 1.10` y un 15 % menos, `* 0.85`. Redondear un array: `np.round(nuevo - hoy, 2)`. Y los nombres: `productos[cambio > 0]`.',
      ],
      explicacion: [
        ['hoy = (precio - coste) * unidades', 'Lo que deja cada unidad, por las que se venden. Seis productos de una vez.'],
        ['nuevo = (precio * 1.10 - coste) * (unidades * 0.85)', 'El `1.10` va solo con el precio: a la cafetería le cuesta lo mismo.'],
        ['suben = productos[cambio > 0]', 'Los dos arrays tienen el mismo orden, y por eso la condición de uno vale para el otro.'],
        ['print("Si suben solo esos:", round(np.sum(cambio[cambio > 0]), 2))', 'La suma de los positivos. Es un número suelto: aquí sí vale `round()`.'],
      ],
      errores: [
        'Darle la razón al dueño: si sube **todo**, gana 27,60 € **menos** al mes. Si sube solo el bocadillo y el zumo, gana 48,75 € más.',
        'No preguntarte por qué: en el café, casi todo el precio es beneficio, así que cada taza que no vendes duele mucho. En el bocadillo se gana poco por unidad, y subir 45 céntimos sí se nota. **Cuanto menor es el margen, más compensa subir el precio.**',
        'Tratar el 15 % como un dato seguro: es lo que pasó la última vez, con todos los productos juntos. Si el bocadillo perdiera un 25 %, ya no compensaría. Pruébalo cambiando el `0.85`.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Un hotel pregunta a sus clientes por cuatro cosas, con nota del 1 al 10. En la reunión han puesto una diapositiva con la **nota media: 7,25**, y han pasado al tema siguiente. A la recepcionista no le cuadra: cada día alguien se queja de algo.',
      enunciado: 'En `encuesta`, cada **fila** es un cliente y cada **columna**, un aspecto, en el orden de `aspectos`. Haz lo siguiente:\n• Muestra el tamaño de la tabla y la media de **todas** las notas.\n• Guarda en `por_aspecto` la nota media de cada aspecto, y muéstrala.\n• Guarda en `por_cliente` la nota media de cada cliente, y en `descontentos`, cuántos tienen una media de menos de 6.\n• Guarda en `peor` el **nombre** del aspecto con la media más baja.\n• Guarda en `suspensos` cuántos clientes han puesto menos de un 5 a la columna del wifi.\n• Muestra `descontentos`, `peor` y `suspensos`.',
      codigoInicial: `import numpy as np

aspectos = np.array(["Limpieza", "Desayuno", "Personal", "Wifi"])
encuesta = np.array([[9, 8,  9, 3],
                     [8, 7,  9, 4],
                     [9, 9, 10, 2],
                     [7, 8,  8, 9],
                     [8, 6,  9, 3],
                     [9, 8, 10, 5],
                     [6, 5,  7, 2],
                     [8, 9, 10, 8]])
`,
      salida: `Tamaño: (8, 4)
Media de todo: 7.25
Por aspecto: [8.  7.5 9.  4.5]
Clientes descontentos: 1
El peor aspecto: Wifi
Suspenden el wifi: 5`,
      solucion: `import numpy as np

aspectos = np.array(["Limpieza", "Desayuno", "Personal", "Wifi"])
encuesta = np.array([[9, 8,  9, 3],
                     [8, 7,  9, 4],
                     [9, 9, 10, 2],
                     [7, 8,  8, 9],
                     [8, 6,  9, 3],
                     [9, 8, 10, 5],
                     [6, 5,  7, 2],
                     [8, 9, 10, 8]])

print("Tamaño:", encuesta.shape)
print("Media de todo:", np.mean(encuesta))

por_aspecto = np.mean(encuesta, axis=0)
print("Por aspecto:", por_aspecto)

por_cliente = np.mean(encuesta, axis=1)
descontentos = np.sum(por_cliente < 6)
print("Clientes descontentos:", descontentos)

peor = aspectos[por_aspecto == np.min(por_aspecto)][0]
print("El peor aspecto:", peor)

wifi = encuesta[:, 3]
suspensos = np.sum(wifi < 5)
print("Suspenden el wifi:", suspensos)`,
      tambienValen: [
        `import numpy as np

aspectos = np.array(["Limpieza", "Desayuno", "Personal", "Wifi"])
encuesta = np.array([[9, 8,  9, 3],
                     [8, 7,  9, 4],
                     [9, 9, 10, 2],
                     [7, 8,  8, 9],
                     [8, 6,  9, 3],
                     [9, 8, 10, 5],
                     [6, 5,  7, 2],
                     [8, 9, 10, 8]])
print("Tamaño:", encuesta.shape)
print("Media de todo:", encuesta.mean())
por_aspecto = encuesta.mean(axis=0)
print("Por aspecto:", por_aspecto)
por_cliente = encuesta.mean(axis=1)
descontentos = len(por_cliente[por_cliente < 6])
peor = aspectos[np.argmin(por_aspecto)]
suspensos = (encuesta[:, -1] < 5).sum()
print("Clientes descontentos:", descontentos)
print("El peor aspecto:", peor)
print("Suspenden el wifi:", suspensos)`,
      ],
      pruebas: [
        ['len(por_aspecto) != 8', 'En `por_aspecto` hay 8 números y los aspectos son 4: has calculado la media de cada **fila**. Para tener una por columna, `axis=0`.'],
        ['list(por_aspecto) == [8, 7.5, 9, 4.5]', '`por_aspecto` tendría que ser 8, 7.5, 9 y 4.5: la media de cada columna, con `axis=0`.'],
        ['len(por_cliente) == 8 and por_cliente[0] == 7.25', '`por_cliente` tendría que tener 8 números y empezar por 7.25: la media de cada fila, con `axis=1`.'],
        ['int(descontentos) == 1', '`descontentos` tendría que valer 1: solo hay un cliente con una media de menos de 6. Se cuentan con `np.sum(por_cliente < 6)`.'],
        ["type(peor).__name__ != 'ndarray'", '`peor` es un array con un nombre dentro. Para quedarte con el texto, añade `[0]` al final.'],
        ["str(peor) == 'Wifi'", '`peor` tendría que ser `Wifi`: el nombre que está en el mismo sitio que la media más baja de `por_aspecto`.'],
        ['int(suspensos) != 14', 'Has sumado las **notas** de los que suspenden el wifi (14). Se pide cuántos son: suma la condición, `np.sum(wifi < 5)`.'],
        ['int(suspensos) == 5', '`suspensos` tendría que valer 5. El wifi es la última columna: `encuesta[:, 3]`.'],
      ],
      pistas: [
        'Hay 8 clientes y 4 aspectos: si pides una nota por aspecto, tienen que salir 4 números; si la pides por cliente, 8. Prueba un `axis`, cuenta los resultados y, si no cuadra, es el otro. Para el nombre del peor, mira el ejemplo de `axis`.',
        'Por aspecto, `np.mean(encuesta, axis=0)`; por cliente, `axis=1`. El peor: `aspectos[por_aspecto == np.min(por_aspecto)][0]`. La columna del wifi: `encuesta[:, 3]`. Y contar es sumar la condición: `np.sum(… < 5)`.',
      ],
      explicacion: [
        ['por_aspecto = np.mean(encuesta, axis=0)', 'Un resultado por columna: cuatro.'],
        ['descontentos = np.sum(por_cliente < 6)', 'Cada `True` vale 1, así que la suma los cuenta.'],
        ['peor = aspectos[por_aspecto == np.min(por_aspecto)][0]', 'La condición señala el sitio del mínimo, y el `[0]` saca el texto del array.'],
        ['wifi = encuesta[:, 3]', 'Todas las filas, columna 3 (la cuarta, porque se cuenta desde 0).'],
      ],
      errores: [
        'Quedarte con el 7,25: el personal (9) y la limpieza (8) tapan un wifi con un **4,5**. La misma tabla da "todo bien" o "hay un problema claro" según cómo la resumas.',
        'Mirar solo los clientes descontentos: hay **uno**. Pero **5 de los 8** suspenden el wifi. No se van enfadados con el hotel; se van con una queja muy concreta, y barata de arreglar.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una feria de artesanía alquila un pabellón dividido en cuadros, en **8 filas y 12 columnas**. Cada cuadro alquilado es un puesto. Bomberos obliga a dejar libre todo el borde, y ahora la organización duda si abrir también un pasillo en el centro: sería más cómodo, pero son puestos que no se cobran. Quieren saber **cuánto cuesta ese pasillo**.',
      enunciado: 'Dibuja el pabellón con números: en cada cuadro, lo que se cobra por él (0 si queda libre).\n• Crea `plano`, de 8 filas y 12 columnas, todo a 0.\n• Pon 45 € en todos los cuadros que **no** están en el borde.\n• Los de la fila 1 (la primera que se alquila, frente a la entrada) valen 70 €. Los dos extremos de esa fila son borde y siguen a 0.\n• Crea `con_pasillo`, con el mismo plano pero con las columnas 5 y 6 enteras a 0. `plano` tiene que **quedarse como estaba**. Muestra `con_pasillo`.\n• Guarda en `puestos` cuántos puestos quedan con el pasillo, en `ingresos`, cuánto suman, y en `coste`, cuánto se deja de cobrar por abrirlo. Muestra los tres.',
      salida: `[[ 0.  0.  0.  0.  0.  0.  0.  0.  0.  0.  0.  0.]
 [ 0. 70. 70. 70. 70.  0.  0. 70. 70. 70. 70.  0.]
 [ 0. 45. 45. 45. 45.  0.  0. 45. 45. 45. 45.  0.]
 [ 0. 45. 45. 45. 45.  0.  0. 45. 45. 45. 45.  0.]
 [ 0. 45. 45. 45. 45.  0.  0. 45. 45. 45. 45.  0.]
 [ 0. 45. 45. 45. 45.  0.  0. 45. 45. 45. 45.  0.]
 [ 0. 45. 45. 45. 45.  0.  0. 45. 45. 45. 45.  0.]
 [ 0.  0.  0.  0.  0.  0.  0.  0.  0.  0.  0.  0.]]
Puestos: 48
Ingresos: 2360.0
Coste del pasillo: 590.0`,
      solucion: `import numpy as np

plano = np.zeros((8, 12))
plano[1:-1, 1:-1] = 45
plano[1, 1:-1] = 70

con_pasillo = plano.copy()
con_pasillo[:, 5:7] = 0
print(con_pasillo)

puestos = np.sum(con_pasillo > 0)
ingresos = np.sum(con_pasillo)
coste = np.sum(plano) - ingresos
print("Puestos:", puestos)
print("Ingresos:", ingresos)
print("Coste del pasillo:", coste)`,
      tambienValen: [
        `import numpy as np
plano = np.ones((8, 12)) * 45
plano[1, :] = 70
plano[0, :] = 0
plano[-1, :] = 0
plano[:, 0] = 0
plano[:, -1] = 0
con_pasillo = plano.copy()
con_pasillo[:, 5] = 0
con_pasillo[:, 6] = 0
print(con_pasillo)
puestos = con_pasillo[con_pasillo > 0].size
ingresos = con_pasillo.sum()
coste = np.sum(plano[:, 5:7])
print("Puestos:", puestos)
print("Ingresos:", ingresos)
print("Coste del pasillo:", coste)`,
      ],
      pruebas: [
        ['plano.shape == (8, 12)', '`plano` tendría que tener 8 filas y 12 columnas: `np.zeros((8, 12))`, primero las filas.'],
        ['not (plano[:, 5:7] == 0).all()', 'En `plano` también está el pasillo: lo has cambiado al cambiar `con_pasillo`, porque los dos nombres señalan al mismo array. Créalo con `plano.copy()`.'],
        ['plano[0].sum() == 0 and plano[-1].sum() == 0 and plano[:, 0].sum() == 0 and plano[:, -1].sum() == 0', 'Todo el borde de `plano` tendría que estar a 0: la primera y la última fila, y la primera y la última columna. Revisa también los extremos de la fila 1.'],
        ['(plano[1, 1:-1] == 70).all()', 'Los 10 cuadros de la fila 1 que no están en el borde tendrían que valer 70: `plano[1, 1:-1] = 70`. Si has puesto los 45 después, los has pisado.'],
        ['(plano[2:-1, 1:-1] == 45).all()', 'Los demás cuadros de dentro tendrían que valer 45. El interior es `plano[1:-1, 1:-1]`: de la segunda a la penúltima, en filas y en columnas.'],
        ['(con_pasillo[:, 5:7] == 0).all() and con_pasillo[1, 4] == 70 and con_pasillo[1, 7] == 70', 'En `con_pasillo` tendrían que estar a 0 las columnas 5 y 6, y solo esas. Recuerda que en `5:7` el 7 no entra.'],
        ['puestos != 2360', 'En `puestos` has sumado los euros. Para contar cuadros, suma la condición: `np.sum(con_pasillo > 0)`.'],
        ['puestos == 48 and ingresos == 2360', 'Con el pasillo tendrían que quedar 48 puestos, que suman 2360 €.'],
        ['coste == 590', '`coste` tendría que valer 590: lo que suma `plano` (2950), menos lo que suma `con_pasillo` (2360).'],
      ],
      pistas: [
        'Empieza todo a 0 y ve pintando encima, de lo general a lo concreto: primero todo el interior, después la fila cara. El orden importa, porque lo último que pones es lo que queda. "Todo menos el borde" es de la segunda a la penúltima, y eso se escribe `1:-1`.',
        'El interior: `plano[1:-1, 1:-1] = 45`. La fila de delante: `plano[1, 1:-1] = 70`. El otro plano: `con_pasillo = plano.copy()` y después `con_pasillo[:, 5:7] = 0`.',
      ],
      explicacion: [
        ['plano = np.zeros((8, 12))', 'Un plano en blanco, con el tamaño entre sus propios paréntesis.'],
        ['plano[1:-1, 1:-1] = 45', 'Filas de la 1 a la penúltima, y lo mismo en columnas: todo menos el borde.'],
        ['con_pasillo = plano.copy()', 'Sin `.copy()`, los dos nombres serían el mismo plano y el pasillo "costaría" 0 €.'],
        ['con_pasillo[:, 5:7] = 0', 'Todas las filas, columnas 5 y 6.'],
        ['puestos = np.sum(con_pasillo > 0)', 'Cuenta los cuadros que se cobran. Sin el `> 0`, sumaría euros.'],
      ],
      errores: [
        'Decir solo "son 590 €": dilo con una comparación. Es el **20 %** de lo que se podría ingresar (2950 €) y 12 puestos menos de 60.',
        'Restar y ya: con un pasillo la gente puede llegar a los puestos del centro, y quizá se puedan alquilar más caros. Con los 48 que quedan, bastaría con subir unos **12 € cada uno** para recuperar los 590. Esa es la pregunta para la organización.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un concesionario da un premio al mejor vendedor, y quiere que cuenten **por igual** las ventas (en miles de euros) y la valoración de los clientes (del 1 al 10). Hasta ahora sumaban las dos cifras, y ganaba siempre quien más vendía, aunque sus clientes salieran enfadados.',
      enunciado: 'El problema es que las ventas son números grandes y las valoraciones, pequeños. Para poder compararlos se **normalizan**: a cada número se le resta la media de su array, y el resultado se divide entre la desviación estándar. Así, las dos cosas quedan en la misma escala.\n• Muestra quién gana sumando las dos cifras tal cual.\n• Crea `normalizar(x)`: recibe un array y **devuelve** el array normalizado, `(x - media) / desviación`.\n• Guarda en `nota` la suma de las ventas normalizadas y las valoraciones normalizadas. Muéstrala con dos decimales.\n• Guarda en `ganador` el **nombre** de quien tiene la nota más alta, y muéstralo.',
      codigoInicial: `import numpy as np

nombres = np.array(["Ana", "Luis", "Jorge", "Marta", "Eva", "Pau"])
ventas = np.array([52, 48, 75, 60, 45, 50])
valoracion = np.array([9.2, 8.8, 6.0, 9.0, 8.4, 9.6])
`,
      salida: `Sumando tal cual: Jorge
Notas: [ 0.3  -0.44 -0.14  0.92 -1.08  0.44]
Ganador: Marta`,
      solucion: `import numpy as np

nombres = np.array(["Ana", "Luis", "Jorge", "Marta", "Eva", "Pau"])
ventas = np.array([52, 48, 75, 60, 45, 50])
valoracion = np.array([9.2, 8.8, 6.0, 9.0, 8.4, 9.6])

suma = ventas + valoracion
print("Sumando tal cual:", nombres[suma == np.max(suma)][0])

def normalizar(x):
    """Pone un array en una escala común: media 0 y desviación 1."""
    return (x - np.mean(x)) / np.std(x)

nota = normalizar(ventas) + normalizar(valoracion)
print("Notas:", np.round(nota, 2))

ganador = nombres[nota == np.max(nota)][0]
print("Ganador:", ganador)`,
      tambienValen: [
        `import numpy as np

nombres = np.array(["Ana", "Luis", "Jorge", "Marta", "Eva", "Pau"])
ventas = np.array([52, 48, 75, 60, 45, 50])
valoracion = np.array([9.2, 8.8, 6.0, 9.0, 8.4, 9.6])
def normalizar(x):
    media = x.mean()
    desviacion = x.std()
    x_norm = (x - media) / desviacion
    return x_norm
print("Sumando tal cual:", nombres[np.argmax(ventas + valoracion)])
nota = np.round(normalizar(ventas) + normalizar(valoracion), 2)
print("Notas:", nota)
ganador = nombres[np.argmax(nota)]
print("Ganador:", ganador)`,
      ],
      pruebas: [
        ["type(normalizar(np.array([10, 20, 30]))).__name__ == 'ndarray'", '`normalizar` tiene que **devolver** un array: termina con `return`.'],
        ['round(float(normalizar(np.array([10, 20, 30]))[0]), 2) != 7.55', 'En `normalizar` se divide solo la media, no la resta. Pon la resta entre paréntesis: `(x - media) / desviación`.'],
        ['[round(float(v), 2) for v in normalizar(np.array([10, 20, 30]))] == [-1.22, 0, 1.22]', '`normalizar` de 10, 20 y 30 tendría que dar -1.22, 0 y 1.22. Dentro, usa `x`: la media y la desviación son las del array que recibe la función.'],
        ['[round(float(v), 2) for v in nota] == [round(float(v), 2) for v in normalizar(ventas) + normalizar(valoracion)]', '`nota` tendría que ser la suma de las dos cosas ya normalizadas: `normalizar(ventas) + normalizar(valoracion)`.'],
        ["type(ganador).__name__ != 'ndarray'", '`ganador` es un array con un nombre dentro. Para quedarte con el texto, añade `[0]` al final.'],
        ["str(ganador) == 'Marta'", '`ganador` tendría que ser Marta: el nombre que está en el sitio de la nota más alta.'],
      ],
      pistas: [
        'La función es una sola fórmula, escrita como si `x` fuera un número: NumPy la hace con todos. Lo importante es que la media y la desviación sean **las de `x`**, porque la vas a usar con dos arrays distintos.',
        '`return (x - np.mean(x)) / np.std(x)`, con la resta entre paréntesis. Después, `nota = normalizar(ventas) + normalizar(valoracion)`, y el nombre sale como en e6: `nombres[nota == np.max(nota)][0]`.',
      ],
      explicacion: [
        ['suma = ventas + valoracion', 'Entre 45 y 75 mil euros hay 30 puntos; entre un 6 y un 9,6, menos de 4. En esa suma, los clientes casi no cuentan.'],
        ['    return (x - np.mean(x)) / np.std(x)', 'Quien está en la media tiene un 0. Un 1 es "una desviación por encima", sea en euros o en puntos.'],
        ['nota = normalizar(ventas) + normalizar(valoracion)', 'Ahora sí se pueden sumar: las dos hablan el mismo idioma.'],
      ],
      errores: [
        'Seguir premiando a Jorge: es quien más vende, con diferencia, pero también quien peor trata a los clientes, y también con diferencia. Contando las dos cosas por igual, gana **Marta**, segunda en ventas y con un 9. Jorge queda cuarto.',
        'Creer que normalizar es "lo justo": solo hace que las dos cosas pesen igual, y eso lo ha decidido la empresa. Si las ventas tuvieran que pesar el doble: `2 * normalizar(ventas) + normalizar(valoracion)`, y ganaría Jorge. Decide los pesos **antes** de ver quién gana.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una tienda online quiere ofrecer envío gratis en los pedidos medianos: **de 20 a 100 €, los dos incluidos**. Antes necesita saber cuántos son y qué parte de las ventas suponen.',
      enunciado: 'Hay **tres** errores. Los dos primeros dan un mensaje. El tercero no: cuando el programa funcione, mira si tiene sentido lo que dice. Hay 8 pedidos en total.',
      codigoConError: `import numpy as np

importes = np.array(15, 48, 120, 20, 75, 100, 8, 62)

medianos = importes[importes >= 20 and importes <= 100]
print("Medianos:", medianos)

cuantos = np.sum(medianos)
print("Son", cuantos, "de", importes.size, "pedidos")

parte = round(np.sum(medianos) / np.sum(importes) * 100, 1)
print("Porcentaje de las ventas:", parte)`,
      solucion: `import numpy as np

importes = np.array([15, 48, 120, 20, 75, 100, 8, 62])

medianos = importes[(importes >= 20) & (importes <= 100)]
print("Medianos:", medianos)

cuantos = medianos.size
print("Son", cuantos, "de", importes.size, "pedidos")

parte = round(np.sum(medianos) / np.sum(importes) * 100, 1)
print("Porcentaje de las ventas:", parte)`,
      salida: `Medianos: [ 48  20  75 100  62]
Son 5 de 8 pedidos
Porcentaje de las ventas: 68.1`,
      tambienValen: [
        `import numpy as np
importes = np.array([15, 48, 120, 20, 75, 100, 8, 62])
es_mediano = (importes >= 20) & (importes <= 100)
medianos = importes[es_mediano]
print("Medianos:", medianos)
cuantos = np.sum(es_mediano)
print("Son", cuantos, "de", importes.size, "pedidos")
parte = round(np.sum(medianos) / np.sum(importes) * 100, 1)
print("Porcentaje de las ventas:", parte)`,
      ],
      pruebas: [
        ['len(importes) == 8', '`importes` tendría que tener los 8 pedidos. No quites ninguno: solo faltan los corchetes de la lista.'],
        ['list(medianos) == [48, 20, 75, 100, 62]', '`medianos` tendría que tener 5 pedidos: 48, 20, 75, 100 y 62. El de 20 y el de 100 también entran.'],
        ['cuantos != 305', '¿305 pedidos, de 8 que hay? `np.sum(medianos)` suma **euros**. Para saber cuántos son, `medianos.size`.'],
        ['cuantos == 5', '`cuantos` tendría que valer 5: los pedidos que hay en `medianos`.'],
        ['parte == 68.1', '`parte` tendría que valer 68.1: esa línea estaba bien, déjala como estaba.'],
      ],
      pistas: [
        'Arregla lo que dice cada mensaje y vuelve a ejecutar. Cuando no haya mensajes, lee la segunda línea en voz alta: "Son 305 de 8 pedidos".',
        'Uno: la lista, entre corchetes dentro de `np.array`. Dos: `&` en lugar de `and`, y cada condición entre paréntesis. Tres: para contar los elementos de un array, `.size`.',
      ],
      explicacion: [
        ['importes = np.array([15, 48, 120, 20, 75, 100, 8, 62])', 'Un solo dato: la lista.'],
        ['medianos = importes[(importes >= 20) & (importes <= 100)]', 'Hay una condición por cada pedido, y `and` solo sabe juntar una con una.'],
        ['cuantos = medianos.size', '`np.sum` de los importes da euros; `.size`, cuántos hay. También vale sumar la condición.'],
      ],
      errores: [
        'Parar cuando deja de haber errores: un programa que funciona puede decir un disparate. "305 de 8" se ve enseguida; con "305 de 900" no te habrías dado cuenta.',
        'Decidir solo con el **68,1 %** de las ventas: el envío gratis lo paga la tienda. Falta saber cuánto cuesta cada envío, porque en un pedido de 20 € se puede comer todo el margen. Quizá el límite bueno no son 20 €.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una cadena con cuatro tiendas estudia **cerrar en invierno** (el primer trimestre) para ahorrar en luz y personal. Han hecho un programa para ver cuánto se perdería, y la respuesta ha encantado en la reunión: "Se pierden 0". Van a cerrar las cuatro.',
      enunciado: 'No hay ningún mensaje, pero hay **dos** errores. Uno hace que la pérdida salga 0, y de paso deja a cero el peso del invierno (el `nan` es un 0 entre 0). El otro mezcla las tiendas con los trimestres, y no se nota porque hay cuatro de cada. En `ventas`, cada **fila** es una tienda y cada **columna**, un trimestre, en miles de euros.\nCorrígelo para que `perdida` sea lo que se deja de vender entre todas, y `parte`, qué porcentaje de sus ventas **del año** hace cada tienda en invierno.',
      codigoConError: `import numpy as np

tiendas = np.array(["Centro", "Norte", "Playa", "Sierra"])
ventas = np.array([[120, 130, 150, 160],
                   [ 80,  90, 100, 110],
                   [ 40,  60, 180, 220],
                   [200,  60,  50, 150]])

# ¿Y si cerramos el primer trimestre?
cerrado = ventas
cerrado[:, 0] = 0
perdida = np.sum(ventas) - np.sum(cerrado)
print("Se pierden:", perdida)

total_tienda = np.sum(ventas, axis=0)
parte = np.round(ventas[:, 0] / total_tienda * 100, 1)
print("Peso del invierno:", parte)
print("Menos del 10 %:", tiendas[parte < 10])`,
      solucion: `import numpy as np

tiendas = np.array(["Centro", "Norte", "Playa", "Sierra"])
ventas = np.array([[120, 130, 150, 160],
                   [ 80,  90, 100, 110],
                   [ 40,  60, 180, 220],
                   [200,  60,  50, 150]])

# ¿Y si cerramos el primer trimestre?
cerrado = ventas.copy()
cerrado[:, 0] = 0
perdida = np.sum(ventas) - np.sum(cerrado)
print("Se pierden:", perdida)

total_tienda = np.sum(ventas, axis=1)
parte = np.round(ventas[:, 0] / total_tienda * 100, 1)
print("Peso del invierno:", parte)
print("Menos del 10 %:", tiendas[parte < 10])`,
      salida: `Se pierden: 440
Peso del invierno: [21.4 21.1  8.  43.5]
Menos del 10 %: ['Playa']`,
      tambienValen: [
        `import numpy as np
tiendas = np.array(["Centro", "Norte", "Playa", "Sierra"])
ventas = np.array([[120, 130, 150, 160],
                   [ 80,  90, 100, 110],
                   [ 40,  60, 180, 220],
                   [200,  60,  50, 150]])
perdida = np.sum(ventas[:, 0])
print("Se pierden:", perdida)
total_tienda = ventas.sum(axis=1)
parte = (ventas[:, 0] / total_tienda * 100).round(1)
print("Peso del invierno:", parte)
print("Menos del 10 %:", tiendas[parte < 10])`,
      ],
      pruebas: [
        ['np.sum(ventas) != 1460', 'Las ventas de invierno han desaparecido también de `ventas`: `cerrado` es el mismo array con otro nombre. Haz una copia: `cerrado = ventas.copy()`.'],
        ['np.sum(ventas) == 1900', 'Los datos de `ventas` no se tocan: tienen que seguir sumando 1900.'],
        ['perdida == 440', '`perdida` tendría que valer 440: lo que venden las cuatro tiendas en el primer trimestre.'],
        ['list(total_tienda) != [440, 340, 480, 640]', '`total_tienda` tiene el total de cada **trimestre** (440 es la primera columna). Para tener uno por tienda, que son las filas, `axis=1`.'],
        ['list(total_tienda) == [560, 380, 500, 460]', '`total_tienda` tendría que ser 560, 380, 500 y 460: la suma de cada fila.'],
        ['[float(x) for x in parte] == [21.4, 21.1, 8, 43.5]', '`parte` tendría que ser 21.4, 21.1, 8 y 43.5: el primer trimestre de cada tienda, entre su total, por 100.'],
      ],
      pistas: [
        'Pon un `print(ventas)` justo después de `cerrado[:, 0] = 0`. ¿Qué ha pasado con los datos de verdad? Para el segundo error, suma a mano las ventas de Centro (120, 130, 150 y 160) y búscalas en `total_tienda`.',
        'Uno: `cerrado = ventas.copy()`. Dos: un total por tienda es un total por **fila**, y eso es `axis=1`.',
      ],
      explicacion: [
        ['cerrado = ventas.copy()', 'Con un `=` a secas no hay dos tablas, sino una con dos nombres. Se comparaba consigo misma: por eso salía 0.'],
        ['total_tienda = np.sum(ventas, axis=1)', 'La tabla es de 4 × 4, así que con los dos `axis` salen cuatro números. Solo se ve comprobando uno a mano.'],
      ],
      errores: [
        'Cerrar las cuatro: se perderían 440 mil euros, el **23 %** del año. La Sierra hace en invierno el **43,5 %** de sus ventas: es su temporada alta. La única candidata es la Playa, que solo se juega un 8 %.',
        'Arreglar solo la pérdida y dar el resto por bueno: con el `axis` equivocado, la Playa también sale por debajo del 10 % (8,3). La conclusión es la misma **por casualidad**, y los porcentajes de las demás son falsos.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una cadena con tres tiendas tiene presupuesto para **una campaña de publicidad al año, la misma para las tres**. La directora de marketing quiere hacerla en diciembre, "que es cuando más se vende". Tienes las ventas de todo el año, en miles de euros.',
      enunciado: 'En `ventas`, cada **fila** es una tienda y cada **columna**, un mes. Haz lo siguiente:\n• Guarda en `por_tienda` y en `por_mes` el total de cada tienda y el de cada mes, y muéstralos.\n• Guarda en `mejor_tienda` y `mejor_mes` los **nombres** de la tienda y del mes que más venden, y muéstralos.\n• Crea `mes_fuerte(fila, meses)`: recibe las ventas de una tienda y los nombres de los meses, y **devuelve** el nombre del mes en el que más vende. Úsala en un bucle para mostrar el de cada tienda.\n• Guarda en `buenos_malaga` los nombres de los meses en los que Málaga vende **por encima de su propia media**, y muéstralos.\n• Guarda en `verano` qué porcentaje de sus ventas del año hace cada tienda entre junio y agosto, con un decimal, y muéstralo.',
      codigoInicial: `import numpy as np

tiendas = np.array(["Bilbao", "Valencia", "Málaga"])
meses = np.array(["Ene", "Feb", "Mar", "Abr", "May", "Jun",
                  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"])
ventas = np.array([[22, 20, 23, 24, 26, 27, 25, 21, 26, 29, 31, 38],
                   [18, 17, 20, 22, 24, 28, 31, 30, 25, 23, 24, 30],
                   [12, 13, 16, 19, 23, 30, 37, 39, 27, 18, 14, 17]])
`,
      salida: `Por tienda: [312 292 265]
Por mes: [52 50 59 65 73 85 93 90 78 70 69 85]
Más ventas: Bilbao y Jul
Bilbao → Dic
Valencia → Jul
Málaga → Ago
Meses buenos en Málaga: ['May' 'Jun' 'Jul' 'Ago' 'Sep']
Peso del verano: [23.4 30.5 40. ]`,
      solucion: `import numpy as np

tiendas = np.array(["Bilbao", "Valencia", "Málaga"])
meses = np.array(["Ene", "Feb", "Mar", "Abr", "May", "Jun",
                  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"])
ventas = np.array([[22, 20, 23, 24, 26, 27, 25, 21, 26, 29, 31, 38],
                   [18, 17, 20, 22, 24, 28, 31, 30, 25, 23, 24, 30],
                   [12, 13, 16, 19, 23, 30, 37, 39, 27, 18, 14, 17]])

por_tienda = np.sum(ventas, axis=1)
por_mes = np.sum(ventas, axis=0)
print("Por tienda:", por_tienda)
print("Por mes:", por_mes)

mejor_tienda = tiendas[por_tienda == np.max(por_tienda)][0]
mejor_mes = meses[por_mes == np.max(por_mes)][0]
print("Más ventas:", mejor_tienda, "y", mejor_mes)

def mes_fuerte(fila, meses):
    """Devuelve el nombre del mes con más ventas de una tienda."""
    return meses[fila == np.max(fila)][0]

for tienda, fila in zip(tiendas, ventas):
    print(tienda, "→", mes_fuerte(fila, meses))

malaga = ventas[2, :]
buenos_malaga = meses[malaga > np.mean(malaga)]
print("Meses buenos en Málaga:", buenos_malaga)

verano = np.round(np.sum(ventas[:, 5:8], axis=1) / por_tienda * 100, 1)
print("Peso del verano:", verano)`,
      tambienValen: [
        `import numpy as np

tiendas = np.array(["Bilbao", "Valencia", "Málaga"])
meses = np.array(["Ene", "Feb", "Mar", "Abr", "May", "Jun",
                  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"])
ventas = np.array([[22, 20, 23, 24, 26, 27, 25, 21, 26, 29, 31, 38],
                   [18, 17, 20, 22, 24, 28, 31, 30, 25, 23, 24, 30],
                   [12, 13, 16, 19, 23, 30, 37, 39, 27, 18, 14, 17]])
def mes_fuerte(fila, meses):
    return meses[np.argmax(fila)]
por_tienda = ventas.sum(axis=1)
por_mes = ventas.sum(axis=0)
print("Por tienda:", por_tienda)
print("Por mes:", por_mes)
mejor_tienda = tiendas[np.argmax(por_tienda)]
mejor_mes = mes_fuerte(por_mes, meses)
print("Más ventas:", mejor_tienda, "y", mejor_mes)
for i in range(3):
    print(f"{tiendas[i]} → {mes_fuerte(ventas[i], meses)}")
buenos_malaga = meses[ventas[-1] > ventas[-1].mean()]
print("Meses buenos en Málaga:", buenos_malaga)
junio_agosto = ventas[:, 5] + ventas[:, 6] + ventas[:, 7]
verano = (100 * junio_agosto / por_tienda).round(1)
print("Peso del verano:", verano)`,
      ],
      pruebas: [
        ['len(por_tienda) != 12', '`por_tienda` tiene 12 números, y las tiendas son 3: has sumado las columnas. Para tener un total por fila, `axis=1`.'],
        ['list(por_tienda) == [312, 292, 265]', '`por_tienda` tendría que ser 312, 292 y 265: la suma de cada fila, con `axis=1`.'],
        ['list(por_mes) == [52, 50, 59, 65, 73, 85, 93, 90, 78, 70, 69, 85]', '`por_mes` tendría que tener 12 números y empezar por 52: la suma de cada columna, con `axis=0`.'],
        ["str(mejor_tienda) == 'Bilbao' and str(mejor_mes) == 'Jul'", '`mejor_tienda` tendría que ser `Bilbao`, y `mejor_mes`, `Jul`. Son nombres, no números, y sueltos: si sale entre corchetes, falta el `[0]`.'],
        ["str(mes_fuerte(np.array([5, 9, 2]), np.array(['a', 'b', 'c']))) == 'b'", 'Con otros datos, `mes_fuerte` no da lo que toca. Dentro tiene que usar `fila` y `meses`, lo que recibe, y **devolver** el nombre con `return`.'],
        ["[str(mes_fuerte(f, meses)) for f in ventas] == ['Dic', 'Jul', 'Ago']", '`mes_fuerte` tendría que dar `Dic` para Bilbao, `Jul` para Valencia y `Ago` para Málaga.'],
        ["len(buenos_malaga) != 4", 'Has comparado Málaga con la media de **las tres** tiendas. Usa la suya: la media de su fila, `np.mean(ventas[2, :])`.'],
        ["list(buenos_malaga) == ['May', 'Jun', 'Jul', 'Ago', 'Sep']", '`buenos_malaga` tendría que ir de mayo a septiembre: los meses en los que la fila 2 supera su propia media.'],
        ['[float(x) for x in verano] == [23.4, 30.5, 40]', '`verano` tendría que ser 23.4, 30.5 y 40. De junio a agosto son las columnas 5, 6 y 7: `ventas[:, 5:8]`. Suma cada fila, divide entre `por_tienda` y multiplica por 100.'],
      ],
      pistas: [
        'Cada pregunta es una pieza que ya has usado: totales por fila y por columna (e6), el nombre que está en el sitio del máximo (e6 y e8), un trozo de columnas (e7) y una media. Hazlas de una en una, con su `print`. La función es la línea del "nombre del máximo", con `fila` en lugar de un array concreto.',
        'La función: `return meses[fila == np.max(fila)][0]`. El bucle: `for tienda, fila in zip(tiendas, ventas):`, porque al recorrer una tabla sale una fila cada vez. El verano: `np.sum(ventas[:, 5:8], axis=1) / por_tienda * 100`, dentro de un `np.round(…, 1)`.',
      ],
      explicacion: [
        ['mejor_mes = meses[por_mes == np.max(por_mes)][0]', 'El máximo de los totales por mes señala un sitio, y en ese sitio está el nombre.'],
        ['    return meses[fila == np.max(fila)][0]', 'La misma idea, preparada para cualquier tienda.'],
        ['for tienda, fila in zip(tiendas, ventas):', 'Recorrer una tabla da sus filas, una a una: cada nombre con las ventas de su tienda.'],
        ['buenos_malaga = meses[malaga > np.mean(malaga)]', 'Cada tienda se compara con su propia media, no con la de las demás.'],
        ['verano = np.round(np.sum(ventas[:, 5:8], axis=1) / por_tienda * 100, 1)', 'Tres columnas, sumadas por fila, entre el total de cada tienda: tres números entre tres números.'],
      ],
      errores: [
        'Hacer la campaña en diciembre: solo es el mejor mes de **Bilbao**. El mejor mes de la cadena es julio (93), y diciembre se queda en 85. A la directora le engaña que Bilbao es la tienda que más vende, y la que más se oye.',
        'Cambiar diciembre por julio y ya: en Bilbao, julio es un mes flojo (25, por debajo de su media de 26). La respuesta útil es que **una sola campaña no les sirve a las tres**: Málaga hace el 40 % del año en verano y Bilbao, el 23 %. Propón repartir el presupuesto.',
        'Dar por hecho que hay que anunciarse cuando más se vende: quizá en agosto Málaga ya está llena, y el anuncio haga más falta en mayo. Los datos dicen cuándo se vende, no cuándo funciona la publicidad.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'En un centro de atención al cliente **se pierden llamadas**, y el jefe de turno pide contratar a más gente. Cada agente puede atender 20 llamadas por turno. Ahora hay 5 agentes en todos los turnos de la semana, "para que sea justo". Antes de contratar, la dirección quiere saber si falta gente o si está mal repartida.',
      enunciado: 'En las dos tablas, cada **fila** es un día (de lunes a viernes) y cada **columna**, un turno, en el orden de `turnos`. Haz lo siguiente:\n• Crea `perdidas(llamadas, agentes, por_agente)`: **devuelve** una tabla del mismo tamaño con las llamadas que se quedan sin atender en cada turno. Si en un turno hay agentes de sobra, un 0, nunca un número negativo.\n• Guarda en `por_turno` las llamadas perdidas en cada turno, sumando los cinco días, y muéstralas.\n• Guarda en `uso` qué porcentaje de **todas** las llamadas que se podrían atender en la semana ha entrado de verdad, con un decimal, y muéstralo.\n• Crea `propuesta`, con el mismo reparto de agentes pero moviendo **2 del turno de noche al de mañana**, todos los días. `agentes` tiene que quedarse como estaba.\n• Guarda en `antes` y en `despues` el total de llamadas perdidas con cada reparto, y muéstralos.',
      codigoInicial: `import numpy as np

turnos = np.array(["Mañana", "Mediodía", "Tarde", "Noche"])
llamadas = np.array([[150, 90, 100, 30],
                     [118, 80,  90, 25],
                     [110, 75,  85, 28],
                     [105, 82,  95, 22],
                     [ 98, 70,  62, 25]])
agentes = np.array([[5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5]])
`,
      salida: `Perdidas por turno: [83  0  0  0]
Uso de los agentes: 77.0
Antes: 83
Después: 10`,
      solucion: `import numpy as np

turnos = np.array(["Mañana", "Mediodía", "Tarde", "Noche"])
llamadas = np.array([[150, 90, 100, 30],
                     [118, 80,  90, 25],
                     [110, 75,  85, 28],
                     [105, 82,  95, 22],
                     [ 98, 70,  62, 25]])
agentes = np.array([[5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5]])

def perdidas(llamadas, agentes, por_agente):
    """Llamadas sin atender en cada turno: 0 si hay agentes de sobra."""
    faltan = llamadas - agentes * por_agente
    faltan[faltan < 0] = 0
    return faltan

por_turno = np.sum(perdidas(llamadas, agentes, 20), axis=0)
print("Perdidas por turno:", por_turno)

uso = round(np.sum(llamadas) / np.sum(agentes * 20) * 100, 1)
print("Uso de los agentes:", uso)

propuesta = agentes.copy()
propuesta[:, 0] = propuesta[:, 0] + 2
propuesta[:, 3] = propuesta[:, 3] - 2

antes = np.sum(perdidas(llamadas, agentes, 20))
despues = np.sum(perdidas(llamadas, propuesta, 20))
print("Antes:", antes)
print("Después:", despues)`,
      tambienValen: [
        `import numpy as np

turnos = np.array(["Mañana", "Mediodía", "Tarde", "Noche"])
llamadas = np.array([[150, 90, 100, 30],
                     [118, 80,  90, 25],
                     [110, 75,  85, 28],
                     [105, 82,  95, 22],
                     [ 98, 70,  62, 25]])
agentes = np.array([[5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5],
                    [5, 5, 5, 5]])
def perdidas(ll, ag, n):
    resta = ll - ag * n
    return resta * (resta > 0)
tabla = perdidas(llamadas, agentes, 20)
por_turno = tabla.sum(axis=0)
print("Perdidas por turno:", por_turno)
uso = round(100 * llamadas.sum() / (agentes.sum() * 20), 1)
print("Uso de los agentes:", uso)
propuesta = agentes + np.array([2, 0, 0, -2])
antes = tabla.sum()
despues = perdidas(llamadas, propuesta, 20).sum()
print("Antes:", antes)
print("Después:", despues)`,
      ],
      pruebas: [
        // La primera: si `agentes` ha cambiado, las demás fallarían con un mensaje que despista.
        ['agentes.tolist() == [[5, 5, 5, 5]] * 5', '`agentes` ha cambiado al hacer la propuesta, así que "antes" y "después" son lo mismo. Empieza con una copia: `propuesta = agentes.copy()`.'],
        ["type(perdidas(llamadas, agentes, 20)).__name__ == 'ndarray' and perdidas(llamadas, agentes, 20).shape == (5, 4)", '`perdidas` tiene que **devolver** una tabla del mismo tamaño que `llamadas`: 5 filas y 4 columnas. No la sumes dentro de la función.'],
        ['np.min(perdidas(llamadas, agentes, 20)) >= 0', '`perdidas` devuelve números negativos: son los turnos en los que sobran agentes. Cámbialos por 0 antes del `return`: `faltan[faltan < 0] = 0`.'],
        ['perdidas(llamadas, agentes, 20)[0].tolist() == [50, 0, 0, 0]', 'El lunes por la mañana entran 150 llamadas y 5 agentes atienden 100: se tendrían que perder 50. En los demás turnos del lunes, ninguna.'],
        ['perdidas(np.array([[10, 50], [7, 3]]), np.array([[1, 2], [1, 1]]), 5).tolist() == [[5, 40], [2, 0]]', 'Con otras tablas y con 5 llamadas por agente, `perdidas` no da lo que toca. Dentro usa `por_agente`, no el 20.'],
        ['len(por_turno) != 5', 'En `por_turno` hay 5 números, uno por **día**. Los turnos son las columnas: `axis=0`.'],
        ['list(por_turno) == [83, 0, 0, 0]', '`por_turno` tendría que ser 83, 0, 0 y 0: todo lo que se pierde es por la mañana.'],
        ['uso == 77', '`uso` tendría que valer 77.0: las 1540 llamadas que entran, entre las 2000 que se podrían atender (100 turnos de agente, por 20), por 100.'],
        ['propuesta.tolist() == [[7, 5, 5, 3]] * 5', '`propuesta` tendría que tener 7, 5, 5 y 3 agentes todos los días: 2 más en la columna 0 y 2 menos en la 3.'],
        ['antes == 83 and despues == 10', '`antes` tendría que valer 83, y `despues`, 10: la suma de toda la tabla que da `perdidas` con cada reparto.'],
      ],
      pistas: [
        'Dentro de la función hay dos tablas del mismo tamaño, así que puedes escribir la cuenta de **un solo turno** y sale para los veinte: lo que entra, menos lo que se puede atender. Donde sobra gente saldrá un número negativo, y eso no son llamadas perdidas.',
        'La función: `faltan = llamadas - agentes * por_agente`, después `faltan[faltan < 0] = 0` y `return faltan`. La propuesta: `agentes.copy()`, y se cambian dos columnas enteras: `propuesta[:, 0] = propuesta[:, 0] + 2` y lo mismo, restando, con la 3.',
      ],
      explicacion: [
        ['    faltan = llamadas - agentes * por_agente', 'Dos operaciones a la vez en 20 turnos. La resta crea una tabla nueva, así que `llamadas` no se toca.'],
        ['    faltan[faltan < 0] = 0', 'Lo que sobra de noche no compensa lo que falta por la mañana. Si dejas los negativos, al sumar se tapan unos a otros.'],
        ['uso = round(np.sum(llamadas) / np.sum(agentes * 20) * 100, 1)', 'Todo lo que entra, entre todo lo que se podría atender.'],
        ['propuesta = agentes.copy()', 'Una copia para probar, y el reparto de verdad sigue ahí para comparar.'],
        ['despues = np.sum(perdidas(llamadas, propuesta, 20))', 'La misma función con otro reparto. Puedes probar tantos como quieras.'],
      ],
      errores: [
        'Contratar: los agentes están ocupados al **77 %**. No falta gente: por la mañana se pierden 83 llamadas y por la noche hay 5 personas para unas 26. Moviendo 2, y sin gastar nada, se pasa de **83 a 10**.',
        'Dar el problema por resuelto: las 10 que quedan son todas del **lunes por la mañana**. Moviendo ese día a una tercera persona de la noche, se llega a 0. "Lo mismo para todos los días" parece justo, pero las llamadas no se reparten por igual.',
        'Olvidar a las personas: la hoja dice "mueve 2 de la noche a la mañana", y hay quien trabaja de noche porque lo necesita. Y las llamadas del lunes pueden ser de una semana rara. Mira varias semanas y habla con el equipo antes de cambiarlo.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Crear: `np.array([1, 2, 3])` · `np.arange(1, 13)` · `np.zeros((3, 4))`, con doble paréntesis.',
      'Tamaño: `a.shape` (filas, columnas) · `a.ndim` · `a.size`. Sin paréntesis.',
      'Cuentas con todos a la vez: `precio * 1.21`, `ventas - gastos`. Dos arrays, **del mismo tamaño**.',
      'Leer: `tabla[fila, columna]` · fila entera `tabla[0, :]` · columna entera `tabla[:, 0]` · sin el borde `tabla[1:-1, 1:-1]`.',
      '`axis=0`, un resultado por **columna** · `axis=1`, uno por **fila**. Cuenta cuántos salen.',
      'Filtrar: `a[(a >= 20) & (a <= 100)]`. Contar: `np.sum(a > 20)`. Porcentaje: `np.mean(a > 20) * 100`.',
      'El nombre del mayor: `nombres[a == np.max(a)][0]`. Redondear un array: `np.round(a, 2)`.',
      'Para hacer pruebas, `b = a.copy()`. Con `b = a`, o con un trozo, cambias también el original.',
    ],
    codigo: `import numpy as np

tiendas = np.array(["Centro", "Norte"])
ventas = np.array([[10, 20, 30],
                   [40, 50, 60]])

print(ventas.shape)                     # (2, 3)
print(ventas[:, 0])                     # primera columna: [10 40]
por_tienda = np.sum(ventas, axis=1)     # una por fila: [60 150]
print(tiendas[por_tienda > 100])        # ['Norte']

# Simular sin tocar los datos
subida = ventas.copy()
subida[0, :] = subida[0, :] * 2
print(np.sum(subida) - np.sum(ventas))  # 60

# Misma escala para comparar cosas distintas
normal = (por_tienda - np.mean(por_tienda)) / np.std(por_tienda)
print(normal)                           # [-1.  1.]`,
  },

  test: [
    {
      pregunta: 'Unas entradas cuestan esto. ¿Qué muestra el código?',
      codigoPregunta: `import numpy as np

precios = np.array([30, 60, 80, 50])
print(np.sum(precios > 50), np.sum(precios[precios > 50]))`,
      opciones: ['`2 140`', '`140 2`', '`140 140`', '`3 190`'],
      correcta: 0,
      explicacion: 'Sumar la **condición** cuenta cuántos la cumplen (el 60 y el 80; el 50 no, porque es `>` y no `>=`). Sumar el array **filtrado** suma sus valores: 60 + 80.',
    },
    {
      pregunta: 'Alguien aparta las dos primeras ventas para hacer una prueba. ¿Qué muestra la última línea?',
      codigoPregunta: `import numpy as np

ventas = np.array([10, 20, 30])
prueba = ventas[0:2]
prueba[0] = 99
print(ventas)`,
      opciones: ['`[99 20 30]`', '`[10 20 30]`', '`[99 20]`', 'Un error'],
      correcta: 0,
      explicacion: 'Un trozo de un array no es una copia: es una ventana al original. Al cambiar `prueba`, cambia `ventas`. Con `ventas[0:2].copy()` habría salido `[10 20 30]`.',
    },
    {
      pregunta: 'Son los clientes de cuatro meses seguidos. ¿Qué da este código?',
      codigoPregunta: `import numpy as np

clientes = np.array([100, 120, 90, 150])
print(clientes[1:] - clientes[:-1])`,
      opciones: ['`[20 -30 60]`, lo que cambia cada mes respecto al anterior', '`[-20 30 -60]`, lo que cambia cada mes respecto al siguiente', '`[0 0 0 0]`, porque es el mismo array', 'Un error, porque los trozos no son del mismo tamaño'],
      correcta: 0,
      explicacion: '`[1:]` quita el primero (120, 90, 150) y `[:-1]`, el último (100, 120, 90). Los dos trozos tienen 3 números, y al restarlos queda cada mes menos el anterior: es el `LAG` de SQL, en una línea.',
    },
    {
      pregunta: 'En `horas` hay 6 empleados (filas) y 5 días (columnas). ¿Qué línea da las horas de cada **empleado** en los dos últimos días?',
      opciones: [
        '`np.sum(horas[:, -2:], axis=1)`',
        '`np.sum(horas[:, -2:], axis=0)`',
        '`np.sum(horas[-2:, :], axis=1)`',
        '`np.sum(horas, axis=1)[-2:]`',
      ],
      correcta: 0,
      explicacion: 'Primero el trozo: todas las filas y las dos últimas columnas. Después, un total por fila, `axis=1`: 6 resultados. La segunda da un total por día. La tercera y la cuarta se quedan con los dos últimos **empleados**.',
    },
    {
      pregunta: 'Dos tiendas venden de media 100 € al día. La desviación estándar de la primera es 5 y la de la segunda, 60. ¿Qué quiere decir?',
      opciones: [
        'La primera vende casi lo mismo todos los días; la segunda tiene días muy buenos y días muy malos',
        'La segunda vende más, porque su desviación es más alta',
        'En la segunda hay un error: con la misma media, la desviación tendría que ser igual',
        'La primera ha perdido 5 € y la segunda, 60 €',
      ],
      correcta: 0,
      explicacion: 'La desviación dice cuánto se suelen **alejar** los datos de la media, no si son altos o bajos. Con un 5, una previsión de 100 € al día es fiable; con un 60, no sirve para decidir cuánta gente poner cada día.',
    },
  ],
};
