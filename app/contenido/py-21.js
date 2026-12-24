// Tema PY-21 · EDA: correlaciones
// `statsmodels` se descarga mientras lees, como pandas: de ahí sale el VIF.
// `grafico` y `dibujo` funcionan como en py-15.js. Todos los datos son inventados (py notas/hacer_datos_py21.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn', 'statsmodels'],

  paraQue: 'La directora pregunta: "¿Qué hace que un cliente quede contento: el precio, la espera o las llamadas?". Podrías mirar diez gráficos. O calcular la **correlación**: un solo número que dice si dos cosas suben y bajan juntas, y cuánto. Es rápido, y también es fácil equivocarse con él: un solo dato raro lo cambia, y que dos cosas vayan juntas **no** quiere decir que una provoque la otra. Aquí aprendes a calcularlo y a no caer en esas trampas.',

  explicacion: {
    bullets: [
      'El **coeficiente de correlación** (`r`) dice si dos columnas de números van juntas. Va de **−1 a 1**.',
      'El **signo** es la dirección. Positivo: suben las dos. Negativo: una sube y la otra baja.',
      'El **tamaño**, sin mirar el signo, es la fuerza. Un −0,9 es más fuerte que un 0,5. Cerca de 0, no hay relación en **línea recta**.',
      '**Correlación no es causa.** Puede haber una tercera cosa que mueve a las dos, o ser casualidad.',
      'La **matriz de correlación** son todas las parejas a la vez. Se mira con un mapa de calor.',
      'Si dos columnas van casi idénticas, cuentan lo mismo dos veces: son **redundantes**, y una sobra.',
      '**Multicolinealidad**: en un modelo, varias de las columnas que explican el resultado van muy juntas. El modelo no sabe a cuál darle el mérito. Puede acertar igual, pero no te fíes de **cuánto pesa** cada una.',
      'El **VIF** mide eso, columna a columna: cuánto se puede adivinar cada una con todas las demás. Más de 5 es mucho.',
    ],
    sintaxis: [
      { codigo: 'df["precio"].corr(df["ventas"])', nota: 'El coeficiente de **dos** columnas. Da igual el orden. Se salta los huecos.' },
      { codigo: 'matriz = df.corr()', nota: 'Todas las parejas. Si hay columnas de texto, da un error: quítalas antes o escribe `df.corr(numeric_only=True)`.' },
      { codigo: 'sns.heatmap(matriz, annot=True, cmap="coolwarm", vmin=-1, vmax=1)', nota: 'Rojo, positiva. Azul, negativa. Gris claro, nada. `vmin` y `vmax` fijan los colores de −1 a 1.' },
      { codigo: 'matriz["ventas"].drop("ventas").sort_values(key=abs, ascending=False)', nota: 'Qué va más con las ventas. `drop` quita la pareja consigo misma, que siempre da 1. `key=abs` ordena sin mirar el signo.' },
      { codigo: 'from statsmodels.stats.outliers_influence import variance_inflation_factor', nota: '`statsmodels` es una librería de estadística. Esta función calcula el VIF de **una** columna.' },
      { codigo: 'X = add_constant(tabla)', nota: 'Añade una columna de unos, `const`, que el cálculo necesita. Se importa con `from statsmodels.tools.tools import add_constant`. Su VIF no se mira.' },
      { codigo: 'variance_inflation_factor(X.values, 1)', nota: 'El VIF de la columna 1. `X.values` son los números de la tabla, sin los nombres.' },
      { codigo: 'pd.get_dummies(df, columns=["zona"], drop_first=True, dtype=int)', nota: '`drop_first` se deja la primera categoría fuera. Con las demás ya se sabe cuál era.' },
    ],
    operadoresTitulo: 'Cómo leer los números',
    operadoresColumnas: ['Número', 'Qué quiere decir'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'r = 1 o −1', significa: 'Los puntos forman una **recta perfecta**. En la vida real, sospecha: puede ser la misma columna dos veces', ejemplo: 'Metros y pies' },
      { op: 'r de 0,6 o más', significa: 'Relación **clara**. También vale −0,6 o menos', ejemplo: 'Metros y precio' },
      { op: 'r de 0,3 a 0,6', significa: 'Hay algo, pero con muchas excepciones', ejemplo: 'Edad y gasto' },
      { op: 'r cerca de 0', significa: 'No hay relación **recta**. Puede haber una curva: mira el gráfico', ejemplo: 'Talla y sueldo' },
      { op: 'VIF = 1', significa: 'Esa columna no se parece a las demás', ejemplo: 'Todo bien' },
      { op: 'VIF de 1 a 5', significa: 'Se parece algo. Normalmente no molesta', ejemplo: 'Se queda' },
      { op: 'VIF de más de 5', significa: 'Casi se puede calcular con las otras', ejemplo: 'Quita la más alta' },
      { op: 'VIF = inf', significa: 'Infinito: se calcula **exacta** con las otras', ejemplo: 'Falta `drop_first`' },
    ],
    ejemplos: [
      {
        titulo: 'Tres parejas, tres coeficientes',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt

quiosco = pd.DataFrame({
    "grados": [12, 15, 18, 21, 24, 27, 30, 33],
    "helados": [16, 14, 27, 24, 38, 37, 49, 47],
    "chocolates": [50, 41, 43, 33, 35, 24, 23, 14],
    "periodicos": [30, 26, 31, 28, 29, 27, 31, 28]
})

plt.figure(figsize=(11, 3))
for i, cosa in enumerate(["helados", "chocolates", "periodicos"]):
    r = quiosco["grados"].corr(quiosco[cosa])
    print(cosa, round(r, 2))
    plt.subplot(1, 3, i + 1)
    plt.scatter(quiosco["grados"], quiosco[cosa])
    plt.title(f"{cosa}: r = {r:.2f}")
plt.show()`,
        comentarios: [
          'Helados, cerca de **1**: más calor, más ventas. Los puntos suben.',
          'Chocolates, cerca de **−1**: también es una relación fuerte, pero al revés. Los puntos bajan.',
          'Periódicos, cerca de **0**: saber la temperatura no ayuda a adivinar cuántos se venden.',
          '`{r:.2f}` escribe el número con dos decimales dentro del texto.',
        ],
        minireto: {
          pregunta: 'Multiplica los helados por 10: `quiosco["helados"] * 10` dentro del `corr` en lugar de `quiosco[cosa]`. ¿Cambia la `r`?',
          respuesta: 'No. La correlación no mira **cuánto** sube, sino si los puntos siguen una recta. Un `r` de 0,9 no quiere decir "se vende un 90 % más".',
        },
      },
      {
        titulo: 'El número engaña: mira siempre el gráfico',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt

# Una curva: ni muy barato ni muy caro
menu = pd.DataFrame({
    "precio": [8, 9, 10, 11, 12, 13, 14, 15, 16],
    "beneficio": [40, 110, 160, 190, 200, 190, 160, 110, 40]
})
# Un solo punto muy lejos de los demás
clientes = pd.DataFrame({
    "correos": [3, 5, 4, 6, 5, 3, 4, 6, 30],
    "compras": [2, 1, 3, 2, 3, 1, 2, 1, 15]
})
print("Curva:", round(menu["precio"].corr(menu["beneficio"]), 2))
print("Con el punto lejano:", round(clientes["correos"].corr(clientes["compras"]), 2))
cerca = clientes[clientes["correos"] < 20]
print("Sin él:", round(cerca["correos"].corr(cerca["compras"]), 2))

fig, axes = plt.subplots(1, 2, figsize=(9, 3))
axes[0].scatter(menu["precio"], menu["beneficio"])
axes[0].set_title("Hay relación, pero no es recta")
axes[1].scatter(clientes["correos"], clientes["compras"])
axes[1].set_title("Todo depende de un cliente")
plt.show()`,
        comentarios: [
          'En la curva sale **0** (el signo de `-0.0` no quiere decir nada), y sin embargo el precio importa muchísimo: el mejor es 12 €. `r` solo ve líneas rectas.',
          'A la derecha sale casi 1 por **un** cliente. Los otros ocho no siguen ninguna línea.',
          'Orden de trabajo: primero el gráfico, después el número.',
        ],
        minireto: {
          pregunta: 'Quédate solo con los precios de 12 € o menos: `menu = menu[menu["precio"] <= 12]`, antes del primer `print`. ¿Qué `r` sale ahora en la curva?',
          respuesta: 'Un **0,96**. Media curva sí se parece a una recta. Por eso conviene decir siempre **con qué datos** has calculado la correlación.',
        },
      },
      {
        titulo: 'Van juntas, pero ninguna causa la otra',
        codigo: `import pandas as pd

ninos = pd.DataFrame({
    "curso": ["1.º"] * 6 + ["5.º"] * 6,
    "zapato": [29, 31, 30, 32, 30, 28, 36, 38, 35, 37, 39, 37],
    "palabras": [42, 45, 38, 41, 47, 44, 118, 121, 124, 115, 119, 126]
})
print("Todos:", round(ninos["zapato"].corr(ninos["palabras"]), 2))

# ¿Y entre los del mismo curso?
for curso in ["1.º", "5.º"]:
    grupo = ninos[ninos["curso"] == curso]
    print(curso, round(grupo["zapato"].corr(grupo["palabras"]), 2))`,
        comentarios: [
          'Quien calza más grande lee más palabras por minuto. ¿Compramos zapatos grandes? No: los dos números suben con la **edad**.',
          'La edad es la **tercera variable**: la que mueve a las dos sin salir en la cuenta.',
          'La forma de descubrirla: separa por ella y repite la cuenta. Dentro de cada curso, el 0,93 **desaparece**: queda un número pequeño y hasta negativo.',
          'Si no tienes esa columna, dilo: "van juntas, y no sabemos por qué". Solo un experimento lo aclara: cambia una cosa y mira la otra.',
        ],
        minireto: {
          pregunta: '¿Qué otra pareja conoces que suba junta en verano sin que una cause la otra?',
          respuesta: 'La más famosa: helados vendidos y ahogados en la playa. Los dos suben con el **calor**. Prohibir los helados no salvaría a nadie.',
        },
      },
      {
        titulo: 'La matriz: todas las parejas de una vez',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

pisos = pd.DataFrame({
    "ref": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8"],
    "metros": [45, 60, 72, 80, 95, 110, 58, 130],
    "habitaciones": [1, 2, 2, 3, 3, 4, 2, 4],
    "km_centro": [4, 1, 6, 3, 2, 8, 7, 5],
    "precio": [150, 245, 200, 262, 330, 300, 172, 385]
})
matriz = pisos.corr(numeric_only=True)
print(matriz.round(2))

# ¿Qué va más con el precio?
print(matriz["precio"].drop("precio").sort_values(key=abs, ascending=False).round(2))

plt.figure(figsize=(5, 4))
sns.heatmap(matriz, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)
plt.title("Correlaciones de los pisos")
plt.show()`,
        comentarios: [
          '`numeric_only=True` se salta la columna `ref`, que es texto.',
          'En la **diagonal** siempre hay unos: cada columna comparada consigo misma. Y la mitad de arriba repite la de abajo.',
          '`metros` y `habitaciones` tienen un 0,95: en los pisos grandes hay más habitaciones. Cuentan casi lo mismo.',
          '`fmt=".2f"` escribe dos decimales en cada casilla.',
        ],
        minireto: {
          pregunta: 'Borra `, vmin=-1, vmax=1`. ¿Qué color tienen ahora las casillas cercanas a 0?',
          respuesta: 'Pasan a un **azul fuerte**, que parece una relación negativa clara. Sin esos dos números, el azul es para la casilla más baja que haya, aunque sea casi un 0.',
        },
      },
      {
        titulo: 'Spearman: cuando importa el orden',
        codigo: `import pandas as pd

anuncios = pd.DataFrame({
    "euros": [10, 20, 40, 80, 160, 320, 640],
    "clics": [50, 90, 125, 150, 165, 174, 178]
})
print("Pearson: ", round(anuncios["euros"].corr(anuncios["clics"]), 2))
print("Spearman:", round(anuncios["euros"].corr(anuncios["clics"], method="spearman"), 2))

# Una ordinal: 1 muy mala, 5 muy buena
hotel = pd.DataFrame({
    "nota": [1, 2, 2, 3, 4, 4, 5, 5],
    "noches": [1, 1, 2, 2, 3, 2, 4, 9]
})
print("Nota y noches:", round(hotel["nota"].corr(hotel["noches"], method="spearman"), 2))`,
        comentarios: [
          'El de siempre se llama **Pearson**: mira si los puntos siguen una recta.',
          '**Spearman** mira solo el orden: "¿el que gasta más es también el que tiene más clics?". Aquí, siempre: por eso da 1.',
          'Va bien para las **ordinales** (de muy mala a muy buena) y para curvas que solo suben o solo bajan.',
          'Hay un tercero, **Kendall**, con la misma idea que Spearman: `method="kendall"`.',
        ],
        minireto: {
          pregunta: 'Pearson da 0,7 y Spearman, 1. ¿Qué te dice esa diferencia sobre los anuncios?',
          respuesta: 'Que más dinero siempre trae más clics, pero **cada vez menos**: de 10 a 20 € ganas 40; de 320 a 640 €, solo 4. No es una recta, es una curva que se aplana.',
        },
      },
      {
        titulo: 'VIF: quién repite lo que ya dicen los demás',
        codigo: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

# Para explicar el precio de un envío
envios = pd.DataFrame({
    "peso": [2, 5, 9, 4, 12, 7, 3, 10, 6, 8],
    "volumen": [11, 24, 46, 19, 63, 34, 17, 49, 32, 38],
    "km": [120, 40, 300, 210, 90, 150, 60, 250, 20, 180]
})

X = add_constant(envios)
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
print(vif.round(1))

# Fuera una de las dos, y se repite
X = add_constant(envios.drop(columns="volumen"))
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
print(vif.round(1))`,
        comentarios: [
          'La list comprehension calcula el VIF de cada columna: la 0, la 1, la 2…',
          'Lo que quieres explicar (el precio del envío) **no** entra en la tabla: solo las columnas que lo explican.',
          '`peso` y `volumen` pasan de 5: los paquetes que pesan más son los que ocupan más. Al quitar uno, el otro baja a casi 1.',
          'Se quita **una cada vez**, la más alta, y se vuelve a calcular. Si quitas las dos, te quedas sin saber nada del tamaño.',
        ],
        minireto: {
          pregunta: 'Imagina que solo quieres **acertar** el precio, sin explicar qué parte es por el peso. ¿Hace falta quitar algo?',
          respuesta: 'No es obligatorio. La multicolinealidad estropea el **reparto del mérito** entre columnas, no la predicción. Hay que arreglarla cuando alguien va a leer cuánto pesa cada una.',
        },
      },
      {
        titulo: 'drop_first: la columna que sobra siempre',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "canal": ["Web", "Tienda", "Teléfono", "Web", "Tienda"],
    "importe": [30, 45, 90, 25, 50]
})
todas = pd.get_dummies(pedidos, columns=["canal"], dtype=int)
print(todas)
# Las tres columnas suman 1 en todas las filas
print((todas["canal_Teléfono"] + todas["canal_Tienda"] + todas["canal_Web"]).unique())

sin_una = pd.get_dummies(pedidos, columns=["canal"], drop_first=True, dtype=int)
print(sin_una)`,
        comentarios: [
          'Si no es Tienda ni Web, es Teléfono. La tercera columna **se deduce** de las otras: por eso su VIF es infinito.',
          'Esto se llama multicolinealidad **estructural**: no viene de los datos, la has creado tú al codificar.',
          '`drop_first=True` quita la primera por orden alfabético. Teléfono no se pierde: es la fila con un 0 en las dos.',
          'La que falta es la categoría **de referencia**: las otras se comparan con ella.',
        ],
        minireto: {
          pregunta: 'Una columna `semana` tiene los 7 días. ¿Cuántas columnas salen con `drop_first=True`?',
          respuesta: '**6**. Siempre una menos que las categorías. Con una binaria (sí o no) queda una sola, que es lo que ya hacías con `map`.',
        },
      },
    ],
    erroresTipicos: [
      'Decir "A provoca B" porque la correlación es alta. Prueba a buscar la tercera variable antes de que la busque tu jefa.',
      'Quedarte con los números más grandes y olvidar los **negativos**: −0,9 es una de las relaciones más fuertes que verás.',
      'No limpiar antes. Un −99 que quería decir "sin dato" cambia la `r` entera.',
      'Meter en la matriz un número de cliente o un código postal. Sale un coeficiente, pero no quiere decir nada.',
    ],
  },

  videos: [
    {
      titulo: "Pearson's Correlation, Clearly Explained!!!",
      canal: 'StatQuest with Josh Starmer',
      url: 'https://www.youtube.com/watch?v=xZ_z8KWkhXE',
      duracion: '19 min',
      idioma: 'Inglés',
      nota: 'Qué mide el coeficiente, con dibujos. No usa Python. La matriz y el VIF no salen.',
      comprobado: '2026-12-23',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una escuela ha probado cinco precios para el mismo curso y ha contado los alumnos de cada vez. ¿Qué se muestra?',
      codigo: `import pandas as pd

cursos = pd.DataFrame({
    "precio": [10, 20, 30, 40, 50],
    "alumnos": [95, 85, 75, 65, 55]
})
print(round(cursos["precio"].corr(cursos["alumnos"]), 2))`,
      opciones: [
        { texto: '`-1.0`', porque: 'Cada vez que el precio sube 10 €, se pierden justo 10 alumnos: los puntos forman una recta perfecta **que baja**. Ojo con lo que no dice: nada de si conviene. A 10 € se ingresan 950 €, y a 50 €, 2.750.' },
        { texto: '`1.0`', porque: 'La recta es perfecta, pero baja. Uno sube y el otro baja: el signo es **negativo**.' },
        { texto: '`-10.0`', porque: '10 es lo que se pierde en cada subida. El coeficiente no mide cuánto cambia, sino si los puntos siguen una recta, y nunca sale de **−1 a 1**.' },
        { texto: '`0.0`', porque: 'Un 0 sería que el precio no ayuda a adivinar los alumnos. Aquí los adivinas **exactos**.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una gestoría ha apuntado la temperatura de la oficina y los errores en las facturas de 15 días. El coeficiente sale **0,01**. El gerente concluye: "La temperatura no influye. Apagamos la calefacción y el aire, y ahorramos". ¿Qué le dices?',
      dibujo: `import matplotlib.pyplot as plt
grados = [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]
errores = [27, 23, 17, 13, 9, 6, 5, 4, 5, 6, 10, 12, 18, 22, 28]
plt.figure(figsize=(6, 4))
plt.scatter(grados, errores)
plt.title("Errores del día, según la temperatura")
plt.xlabel("Grados en la oficina")
plt.ylabel("Facturas con errores")
plt.show()`,
      opciones: [
        { texto: 'Que no lo haga: con frío y con calor hay muchos más errores. La relación es una curva, y el coeficiente solo ve rectas', porque: 'A 23 grados hay 4 errores; a 16 o a 30, unas **7 veces más**. La mitad que baja y la mitad que sube se compensan, y el número sale casi 0. Lo que ahorre en luz lo perderá corrigiendo facturas.' },
        { texto: 'Que tiene razón: 0,01 es prácticamente cero', porque: 'El número es correcto, pero dice "no hay relación **en línea recta**". Mira los puntos: siguen una curva clarísima.' },
        { texto: 'Que con 15 días no se puede calcular una correlación', porque: 'Se puede. Quince puntos son pocos para estar seguros de una relación floja, pero aquí el dibujo es muy claro.' },
        { texto: 'Que la relación es positiva, porque a la derecha los puntos suben', porque: 'Solo en la mitad derecha. En la izquierda bajan. Contar solo un trozo del gráfico también es engañar.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una cadena de cafeterías tiene **90.000 €** para vender más. El socio que pone el dinero quiere locales más grandes: "Más metros, más mesas, más ventas". Tú tienes los datos de las 12 cafeterías: los metros, el precio del café, la valoración de los clientes y las ventas de un día. (Datos inventados.)',
      enunciado: 'Completa los huecos: la **matriz** de correlación, su mapa de calor con los colores fijos de −1 a 1, y la lista de lo que más va con las ventas, sin las propias ventas y de mayor a menor.',
      plantilla: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

cafeterias = pd.DataFrame({
    "metros": [60, 85, 120, 70, 150, 95, 110, 55, 140, 80, 130, 100],
    "precio": [1.6, 1.5, 1.7, 1.4, 1.6, 1.8, 1.5, 1.7, 1.5, 1.6, 1.8, 1.4],
    "valoracion": [4.4, 3.9, 4.3, 4.5, 3.6, 4.7, 3.5, 4.1, 4.4, 3.7, 4.2, 4.8],
    "ventas": [540, 510, 590, 560, 470, 610, 480, 470, 620, 430, 520, 640]
})

matriz = cafeterias.[[corr]]()

plt.figure(figsize=(5, 4))
sns.[[heatmap]](matriz, annot=True, fmt=".2f", cmap="coolwarm", vmin=[[-1]], vmax=1)
plt.title("Qué va junto en las cafeterías")
plt.show()

con_ventas = matriz["ventas"].[[drop]]("ventas")
print(con_ventas.sort_values(ascending=[[False]]).round(2))`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

cafeterias = pd.DataFrame({
    "metros": [60, 85, 120, 70, 150, 95, 110, 55, 140, 80, 130, 100],
    "precio": [1.6, 1.5, 1.7, 1.4, 1.6, 1.8, 1.5, 1.7, 1.5, 1.6, 1.8, 1.4],
    "valoracion": [4.4, 3.9, 4.3, 4.5, 3.6, 4.7, 3.5, 4.1, 4.4, 3.7, 4.2, 4.8],
    "ventas": [540, 510, 590, 560, 470, 610, 480, 470, 620, 430, 520, 640]
})

matriz = cafeterias.corr()

plt.figure(figsize=(5, 4))
sns.heatmap(matriz, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)
plt.title("Qué va junto en las cafeterías")
plt.show()

con_ventas = matriz["ventas"].drop("ventas")
print(con_ventas.sort_values(ascending=False).round(2))`,
      salida: `valoracion    0.87
metros        0.19
precio       -0.15
Name: ventas, dtype: float64`,
      grafico: true,
      pistas: [
        'La matriz sale con un método de la tabla: las cuatro primeras letras de "correlación" en inglés. El coeficiente más bajo posible es el otro extremo de 1. Y a las ventas hay que quitarles su propia pareja.',
        'Por orden: `corr`, `heatmap`, `-1`, `drop` y `False`. Con `ascending=False` se ordena de mayor a menor.',
      ],
      explicacion: [
        ['matriz = cafeterias.corr()', 'Las cuatro columnas, cruzadas entre sí. Es una tabla de 4 por 4.'],
        ['sns.heatmap(matriz, annot=True, fmt=".2f", cmap="coolwarm", vmin=-1, vmax=1)', 'Solo hay una casilla de color fuerte fuera de la diagonal: ventas y valoración.'],
        ['con_ventas = matriz["ventas"].drop("ventas")', 'La columna de las ventas, sin el 1 de "ventas con ventas", que no dice nada.'],
      ],
      errores: [
        'Gastar los 90.000 € en metros: su correlación con las ventas es **0,19**, casi nada. La cafetería más grande, de 150 metros, es de las que menos venden: 470 € al día.',
        'Prometer que con mejor nota se venderá más. El **0,87** dice que van juntas. Puede ser al revés: donde se vende mucho, el café siempre está recién hecho y gusta más. Prueba a mejorar el servicio en dos locales y mira qué pasa.',
        'Leer el 0,87 como "un 87 % de las ventas". No es un porcentaje: es lo cerca que están los puntos de una recta.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una emisora de radio visita a tu empresa, que tiene 12 tiendas: "Hemos cruzado lo que gastáis en radio con lo que vendéis, y la correlación es de **0,98**. Poned 2.000 € al mes en cada tienda y veréis". Son 24.000 € al mes. (Datos inventados.)',
      enunciado: 'Cada fila es una tienda, con lo que gasta en `radio` (en euros al mes) y sus `ventas` (en miles de euros).\n• Guarda en `r_todas` la correlación entre `radio` y `ventas`, con dos decimales.\n• Guarda en `grande` el **nombre** de la tienda que más gasta en radio.\n• Guarda en `resto` todas las tiendas menos esa.\n• Guarda en `r_resto` la misma correlación, solo con `resto` y con dos decimales.\n• Dibuja los puntos de `resto`: `radio` abajo y `ventas` a la izquierda. Título: "Radio y ventas, sin la tienda grande". Ejes: "Radio (€ al mes)" y "Ventas (miles de €)".\nMuestra los resultados como en la salida.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls", "Berga",
               "Tàrrega", "Figueres", "Blanes", "Igualada", "Barcelona"],
    "radio": [300, 450, 250, 500, 400, 350, 550, 300, 450, 400, 500, 2400],
    "ventas": [52, 47, 55, 50, 44, 58, 49, 46, 56, 51, 45, 190]
})
`,
      salida: `Con las 12 tiendas: 0.98
Sin Barcelona: -0.33`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls", "Berga",
               "Tàrrega", "Figueres", "Blanes", "Igualada", "Barcelona"],
    "radio": [300, 450, 250, 500, 400, 350, 550, 300, 450, 400, 500, 2400],
    "ventas": [52, 47, 55, 50, 44, 58, 49, 46, 56, 51, 45, 190]
})

r_todas = round(tiendas["radio"].corr(tiendas["ventas"]), 2)
print("Con las 12 tiendas:", r_todas)

grande = tiendas.loc[tiendas["radio"].idxmax(), "tienda"]
resto = tiendas[tiendas["tienda"] != grande]
r_resto = round(resto["radio"].corr(resto["ventas"]), 2)
print("Sin", grande + ":", r_resto)

plt.scatter(resto["radio"], resto["ventas"])
plt.title("Radio y ventas, sin la tienda grande")
plt.xlabel("Radio (€ al mes)")
plt.ylabel("Ventas (miles de €)")
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls", "Berga",
               "Tàrrega", "Figueres", "Blanes", "Igualada", "Barcelona"],
    "radio": [300, 450, 250, 500, 400, 350, 550, 300, 450, 400, 500, 2400],
    "ventas": [52, 47, 55, 50, 44, 58, 49, 46, 56, 51, 45, 190]
})
r_todas = round(tiendas.corr(numeric_only=True).loc["radio", "ventas"], 2)
print(f"Con las 12 tiendas: {r_todas}")
grande = tiendas.sort_values("radio", ascending=False)["tienda"].iloc[0]
resto = tiendas[tiendas["radio"] < tiendas["radio"].max()]
r_resto = round(resto["ventas"].corr(resto["radio"]), 2)
print(f"Sin {grande}: {r_resto}")
sns.scatterplot(data=resto, x="radio", y="ventas")
plt.title("Radio y ventas, sin la tienda grande")
plt.xlabel("Radio (€ al mes)")
plt.ylabel("Ventas (miles de €)")
plt.show()`,
        `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls", "Berga",
               "Tàrrega", "Figueres", "Blanes", "Igualada", "Barcelona"],
    "radio": [300, 450, 250, 500, 400, 350, 550, 300, 450, 400, 500, 2400],
    "ventas": [52, 47, 55, 50, 44, 58, 49, 46, 56, 51, 45, 190]
})
r_todas = round(np.corrcoef(tiendas["radio"], tiendas["ventas"])[0, 1], 2)
print("Con las 12 tiendas:", r_todas)
grande = tiendas[tiendas["radio"] == tiendas["radio"].max()]["tienda"].values[0]
resto = tiendas.drop(tiendas["radio"].idxmax())
r_resto = round(np.corrcoef(resto["radio"], resto["ventas"])[0, 1], 2)
print("Sin " + grande + ":", r_resto)
fig, ax = plt.subplots()
ax.scatter(resto["radio"], resto["ventas"])
ax.set_title("Radio y ventas, sin la tienda grande")
ax.set_xlabel("Radio (€ al mes)")
ax.set_ylabel("Ventas (miles de €)")
plt.show()`,
      ],
      pruebas: [
        ["r_todas == 0.98", '`r_todas` tendría que valer 0.98: `round(tiendas["radio"].corr(tiendas["ventas"]), 2)`.'],
        ["grande != 2400", '`grande` es el **nombre** de la tienda, no lo que gasta: `tiendas.loc[tiendas["radio"].idxmax(), "tienda"]`.'],
        ["grande == 'Barcelona'", '`grande` tendría que ser `"Barcelona"`: la que más gasta en `radio`.'],
        ["resto.shape[0] == 11 and 'Barcelona' not in list(resto['tienda'])", 'En `resto` tendrían que quedar 11 tiendas: todas menos Barcelona. `tiendas[tiendas["tienda"] != grande]`.'],
        ["r_resto != 0.98", '`r_resto` vale lo mismo que antes. ¿La has calculado con `tiendas` en vez de con `resto`?'],
        ["r_resto == -0.33", '`r_resto` tendría que valer -0.33: la misma cuenta, con las dos columnas de `resto`.'],
      ],
      pistas: [
        'Busca el punto que está muy lejos de los demás y repite la cuenta sin él. Para el nombre: `idxmax` te da la fila, y `loc`, lo que hay en ella.',
        '`round(tiendas["radio"].corr(tiendas["ventas"]), 2)`, `tiendas.loc[tiendas["radio"].idxmax(), "tienda"]` y `tiendas[tiendas["tienda"] != grande]`. El gráfico: `plt.scatter(resto["radio"], resto["ventas"])`.',
      ],
      explicacion: [
        ['r_todas = round(tiendas["radio"].corr(tiendas["ventas"]), 2)', 'La emisora no ha mentido: con las 12 sale 0,98.'],
        ['grande = tiendas.loc[tiendas["radio"].idxmax(), "tienda"]', 'Barcelona gasta más de cuatro veces lo que la siguiente.'],
        ['r_resto = round(resto["radio"].corr(resto["ventas"]), 2)', 'Sin un solo punto, de 0,98 a **−0,33**. La relación era Barcelona.'],
        ['plt.scatter(resto["radio"], resto["ventas"])', 'En el gráfico se confirma: los puntos no siguen ninguna línea.'],
      ],
      errores: [
        'Firmar los 24.000 € al mes. Entre las 11 tiendas normales, las que gastan más en radio **no venden más**. Barcelona vende mucho porque es enorme, y por eso también tiene más presupuesto.',
        'Pasarte al otro lado: "la radio perjudica, sale negativo". Con 11 tiendas, un −0,33 puede ser casualidad. Lo que puedes decir es que **no hay pruebas** de que funcione.',
        'Quitar Barcelona y no decirlo. Da los dos números y explica por qué. Y si quieres saber si la radio funciona, prueba tres meses en 5 tiendas y compáralas con las otras 6.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una compañía de telefonía pierde clientes. El director comercial propone **bajar la tarifa un 10 %** a todos: "La gente se va por el precio". Antes de renunciar a ese dinero, tú miras con qué va la satisfacción. (Datos inventados.)',
      enunciado: 'Cada fila es un cliente: el `precio` de su tarifa, los minutos de `espera` cuando llama, sus años de `antiguedad`, las `llamadas` a atención al cliente y su `satisfaccion` (de 0 a 10).\n• Guarda en `matriz` la correlación de todas las columnas de números.\n• Guarda en `con_satisfaccion` las correlaciones con `satisfaccion`, sin ella misma, con dos decimales y ordenadas de **más fuerte a más floja**, sin mirar el signo.\n• Guarda en `principal` el nombre de la más fuerte.\n• Guarda en `nota_rapidos` la satisfacción media de los que esperan 7 minutos o menos, y en `nota_lentos`, la de los demás. Con un decimal.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": ["C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10", "C11", "C12"],
    "precio": [35, 42, 28, 50, 39, 31, 45, 36, 48, 30, 41, 33],
    "espera": [4, 12, 9, 6, 18, 15, 8, 2, 14, 11, 7, 3],
    "antiguedad": [5, 2, 7, 4, 1, 3, 6, 8, 2, 4, 9, 5],
    "llamadas": [1, 3, 2, 2, 2, 4, 1, 1, 3, 1, 2, 3],
    "satisfaccion": [8, 5, 7, 7, 3, 4, 8, 9, 5, 4, 7, 7]
})
`,
      salida: `espera       -0.90
antiguedad    0.78
llamadas     -0.49
precio        0.10
Name: satisfaccion, dtype: float64
Lo que más pesa: espera
Esperan 7 minutos o menos: 7.6
Esperan más: 5.1`,
      solucion: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": ["C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10", "C11", "C12"],
    "precio": [35, 42, 28, 50, 39, 31, 45, 36, 48, 30, 41, 33],
    "espera": [4, 12, 9, 6, 18, 15, 8, 2, 14, 11, 7, 3],
    "antiguedad": [5, 2, 7, 4, 1, 3, 6, 8, 2, 4, 9, 5],
    "llamadas": [1, 3, 2, 2, 2, 4, 1, 1, 3, 1, 2, 3],
    "satisfaccion": [8, 5, 7, 7, 3, 4, 8, 9, 5, 4, 7, 7]
})

matriz = clientes.corr(numeric_only=True)
con_satisfaccion = matriz["satisfaccion"].drop("satisfaccion")
con_satisfaccion = con_satisfaccion.sort_values(key=abs, ascending=False).round(2)
print(con_satisfaccion)

principal = con_satisfaccion.index[0]
print("Lo que más pesa:", principal)

rapidos = clientes[clientes["espera"] <= 7]
lentos = clientes[clientes["espera"] > 7]
nota_rapidos = round(rapidos["satisfaccion"].mean(), 1)
nota_lentos = round(lentos["satisfaccion"].mean(), 1)
print("Esperan 7 minutos o menos:", nota_rapidos)
print("Esperan más:", nota_lentos)`,
      tambienValen: [
        `import pandas as pd

clientes = pd.DataFrame({
    "cliente": ["C01", "C02", "C03", "C04", "C05", "C06", "C07", "C08", "C09", "C10", "C11", "C12"],
    "precio": [35, 42, 28, 50, 39, 31, 45, 36, 48, 30, 41, 33],
    "espera": [4, 12, 9, 6, 18, 15, 8, 2, 14, 11, 7, 3],
    "antiguedad": [5, 2, 7, 4, 1, 3, 6, 8, 2, 4, 9, 5],
    "llamadas": [1, 3, 2, 2, 2, 4, 1, 1, 3, 1, 2, 3],
    "satisfaccion": [8, 5, 7, 7, 3, 4, 8, 9, 5, 4, 7, 7]
})
columnas = ["precio", "espera", "antiguedad", "llamadas", "satisfaccion"]
matriz = clientes[columnas].corr()
r = matriz["satisfaccion"].drop("satisfaccion").round(2)
orden = r.abs().sort_values(ascending=False).index
con_satisfaccion = r[orden]
print(con_satisfaccion)
principal = r.abs().idxmax()
print(f"Lo que más pesa: {principal}")
nota_rapidos = round(clientes.loc[clientes["espera"] <= 7, "satisfaccion"].mean(), 1)
nota_lentos = round(clientes.loc[clientes["espera"] > 7, "satisfaccion"].mean(), 1)
print(f"Esperan 7 minutos o menos: {nota_rapidos}")
print(f"Esperan más: {nota_lentos}")`,
      ],
      pruebas: [
        ["matriz.shape == (5, 5)", '`matriz` tendría que ser de 5 por 5: las cinco columnas de números, sin `cliente`. `clientes.corr(numeric_only=True)`.'],
        ["'satisfaccion' not in con_satisfaccion.index", 'En `con_satisfaccion` sigue la satisfacción comparada consigo misma, que siempre da 1. Quítala con `.drop("satisfaccion")`.'],
        ["set(con_satisfaccion.index) == {'espera', 'antiguedad', 'llamadas', 'precio'} and all(abs(float(con_satisfaccion[c]) - float(matriz.loc[c, 'satisfaccion'])) < 0.006 for c in con_satisfaccion.index)", '`con_satisfaccion` tendría que ser la columna `matriz["satisfaccion"]`, **con su signo**, y con dos decimales. Para ordenar sin mirar el signo está `key=abs`: ordena por el tamaño y no cambia los números.'],
        ["list(con_satisfaccion.index) != ['antiguedad', 'precio', 'llamadas', 'espera']", 'Has ordenado de mayor a menor contando el signo, y el −0,9 se ha ido al final. Es la relación **más fuerte**: añade `key=abs` al `sort_values`.'],
        ["list(con_satisfaccion.index) == ['espera', 'antiguedad', 'llamadas', 'precio']", '`con_satisfaccion` tendría que ir así: `espera`, `antiguedad`, `llamadas` y `precio`. `sort_values(key=abs, ascending=False)`.'],
        ["principal == 'espera'", '`principal` tendría que ser `"espera"`: el nombre de la primera, `con_satisfaccion.index[0]`.'],
        ["nota_rapidos == 7.6", '`nota_rapidos` tendría que valer 7.6: la media de `satisfaccion` de los que tienen una `espera` de 7 **o menos**.'],
        ["nota_lentos == 5.1", '`nota_lentos` tendría que valer 5.1: la media de `satisfaccion` de los que esperan **más** de 7.'],
      ],
      pistas: [
        'De la matriz solo te interesa una columna. Quítale su propia pareja y ordénala. ¿Qué es más fuerte, un −0,9 o un 0,8? El orden tiene que contestar eso.',
        '`matriz["satisfaccion"].drop("satisfaccion").sort_values(key=abs, ascending=False).round(2)`. El nombre de la primera: `.index[0]`. Las medias, con un filtro sobre `espera`.',
      ],
      explicacion: [
        ['matriz = clientes.corr(numeric_only=True)', '`cliente` es texto, y con textos no hay correlación: `numeric_only` se lo salta.'],
        ['con_satisfaccion = con_satisfaccion.sort_values(key=abs, ascending=False).round(2)', '`key=abs` compara los tamaños sin el signo, pero deja cada número como estaba.'],
        ['principal = con_satisfaccion.index[0]', 'En una Serie, los nombres están en el índice. El primero es el de la relación más fuerte.'],
        ['nota_rapidos = round(rapidos["satisfaccion"].mean(), 1)', 'Un coeficiente no le dice nada a un director. "Un 7,6 frente a un 5,1", sí.'],
      ],
      errores: [
        'Bajar la tarifa: la correlación con el precio es **0,10**, casi nada. Un 10 % menos de ingresos, y los clientes seguirían esperando igual.',
        'Mirar solo los números positivos y decir "lo importante es la antigüedad". La más fuerte es la espera, con un **−0,90**: cuanto más esperan, peor nota ponen.',
        'Leer el 0,78 de la antigüedad como "con los años se les coge cariño". Puede ser al revés: los descontentos **ya se han ido**, y entre los antiguos solo quedan los contentos.',
        'Dar por demostrado que la espera es la causa. Es la mejor candidata: pon más gente al teléfono durante un mes en una parte de los clientes y compara.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una fábrica gasta **40.000 € al año** en formación. Finanzas ha cruzado las horas de curso de cada persona con sus errores en la línea, y la correlación es **positiva**: "Los que más se forman son los que más se equivocan. Recortamos". (Datos inventados.)',
      enunciado: 'Cada fila es una persona, con su `puesto` (`Nuevo` o `Veterano`), sus `horas` de formación y sus `errores` del mes.\n• Guarda en `r_total` la correlación entre `horas` y `errores` de toda la plantilla, con dos decimales.\n• Guarda en el diccionario `por_puesto` esa misma correlación **dentro** de cada puesto: `{"Nuevo": …, "Veterano": …}`. Usa un bucle.\n• Guarda en `medias` la media de `horas` y de `errores` de cada puesto, con un decimal.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

plantilla = pd.DataFrame({
    "puesto": ["Nuevo"] * 8 + ["Veterano"] * 8,
    "horas": [18, 20, 22, 25, 28, 30, 33, 36, 2, 4, 5, 6, 8, 10, 12, 14],
    "errores": [19, 17, 20, 15, 17, 12, 14, 11, 9, 7, 8, 6, 7, 5, 6, 3]
})
`,
      salida: `Toda la plantilla: 0.59
Nuevo → -0.85
Veterano → -0.88
          horas  errores
puesto                  
Nuevo      26.5     15.6
Veterano    7.6      6.4`,
      solucion: `import pandas as pd

plantilla = pd.DataFrame({
    "puesto": ["Nuevo"] * 8 + ["Veterano"] * 8,
    "horas": [18, 20, 22, 25, 28, 30, 33, 36, 2, 4, 5, 6, 8, 10, 12, 14],
    "errores": [19, 17, 20, 15, 17, 12, 14, 11, 9, 7, 8, 6, 7, 5, 6, 3]
})

r_total = round(plantilla["horas"].corr(plantilla["errores"]), 2)
print("Toda la plantilla:", r_total)

por_puesto = {}
for puesto in ["Nuevo", "Veterano"]:
    grupo = plantilla[plantilla["puesto"] == puesto]
    por_puesto[puesto] = round(float(grupo["horas"].corr(grupo["errores"])), 2)
    print(puesto, "→", por_puesto[puesto])

medias = plantilla.groupby("puesto")[["horas", "errores"]].mean().round(1)
print(medias)`,
      tambienValen: [
        `import pandas as pd

plantilla = pd.DataFrame({
    "puesto": ["Nuevo"] * 8 + ["Veterano"] * 8,
    "horas": [18, 20, 22, 25, 28, 30, 33, 36, 2, 4, 5, 6, 8, 10, 12, 14],
    "errores": [19, 17, 20, 15, 17, 12, 14, 11, 9, 7, 8, 6, 7, 5, 6, 3]
})
r_total = round(plantilla.corr(numeric_only=True).loc["horas", "errores"], 2)
print(f"Toda la plantilla: {r_total}")
por_puesto = {}
for puesto in plantilla["puesto"].unique():
    por_puesto[puesto] = round(plantilla[plantilla["puesto"] == puesto].corr(numeric_only=True).loc["horas", "errores"], 2)
for puesto, r in por_puesto.items():
    print(f"{puesto} → {r}")
medias = round(plantilla.groupby("puesto").mean(), 1)
print(medias)`,
      ],
      pruebas: [
        ["r_total == 0.59", '`r_total` tendría que valer 0.59: `round(plantilla["horas"].corr(plantilla["errores"]), 2)`.'],
        ["set(por_puesto) == {'Nuevo', 'Veterano'}", 'En `por_puesto` tendría que haber dos claves: `"Nuevo"` y `"Veterano"`.'],
        ["por_puesto['Nuevo'] != r_total", 'Los dos puestos dan lo mismo que la plantilla entera. Dentro del bucle, filtra primero, `grupo = plantilla[plantilla["puesto"] == puesto]`, y calcula la correlación con `grupo`.'],
        ["round(float(por_puesto['Nuevo']), 2) == -0.85 and round(float(por_puesto['Veterano']), 2) == -0.88", '`por_puesto` tendría que dar -0.85 en `Nuevo` y -0.88 en `Veterano`: las dos columnas, de las filas de ese puesto.'],
        ["[round(float(v), 1) for v in medias['horas']] == [26.5, 7.6] and [round(float(v), 1) for v in medias['errores']] == [15.6, 6.4]", '`medias` tendría que dar 26.5 horas y 15.6 errores en los nuevos, y 7.6 y 6.4 en los veteranos: agrupa por `puesto`.'],
      ],
      pistas: [
        'Pregúntate quién hace más horas de curso, y quién se equivoca más. ¿Y si es la misma gente por otro motivo? Separa por esa columna y repite la cuenta en cada grupo.',
        'Dentro del `for`: `grupo = plantilla[plantilla["puesto"] == puesto]` y `por_puesto[puesto] = round(float(grupo["horas"].corr(grupo["errores"])), 2)`. Las medias: `groupby("puesto")` con una lista de dos columnas.',
      ],
      explicacion: [
        ['r_total = round(plantilla["horas"].corr(plantilla["errores"]), 2)', 'El número de Finanzas. Está bien calculado: 0,59.'],
        ['    grupo = plantilla[plantilla["puesto"] == puesto]', 'Nuevos con nuevos y veteranos con veteranos. Así la experiencia deja de estorbar.'],
        ['    por_puesto[puesto] = round(float(grupo["horas"].corr(grupo["errores"])), 2)', 'Dentro de cada grupo sale **negativa**, y fuerte: más horas, menos errores. `float` deja un número normal, que se lee mejor en el diccionario.'],
        ['medias = plantilla.groupby("puesto")[["horas", "errores"]].mean().round(1)', 'Aquí está el truco: los nuevos hacen más del triple de horas y fallan más del doble. Por ser nuevos, no por el curso.'],
      ],
      errores: [
        'Recortar la formación: entre los nuevos, los que hacen más horas fallan **menos** (−0,85), y entre los veteranos, también (−0,88). Quitarías lo único que va con menos errores.',
        'Fiarte del total porque "son todos los datos". Al mezclar dos grupos muy distintos, el signo puede salir **al revés**. Tiene nombre: paradoja de Simpson.',
        'Buscar la tercera variable solo cuando el resultado no te gusta. Hazlo siempre: antigüedad, tamaño, época del año y zona son las más habituales.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Un hotel manda una encuesta de **8 preguntas** (del 1 al 10), y la mitad de los clientes la deja a medias. La directora quiere acortarla sin perder información. Marketing propone: "Quitamos las tres últimas". (Datos inventados.)',
      enunciado: 'Si dos preguntas van siempre juntas, con una basta.\n• Crea la función `parejas(tabla, limite)`. **Devuelve** una lista con las parejas de columnas que tienen una correlación de `limite` o más, **positiva o negativa**. Cada pareja es una tupla: `(primera, segunda, r)`, con `r` redondeada a dos decimales. Sin repetir ninguna, y en el orden de las columnas.\n• Guarda en `repetidas` las de `encuesta` con un límite de 0.9.\n• Guarda en la lista `sobran` la **segunda** pregunta de cada pareja.\n• Guarda en `corta` la encuesta sin ellas.\nMuestra las parejas, una por línea, y las preguntas que quedan, como en la salida.',
      archivos: ['encuesta_hotel.csv'],
      codigoInicial: `import pandas as pd

encuesta = pd.read_csv("encuesta_hotel.csv")
`,
      salida: `limpieza y habitacion: 0.94
amabilidad y recepcion: 0.95
ruido y descanso: -0.95
De 8 preguntas a 5
Quedan: ['limpieza', 'amabilidad', 'ruido', 'desayuno', 'wifi']`,
      solucion: `import pandas as pd

encuesta = pd.read_csv("encuesta_hotel.csv")

def parejas(tabla, limite):
    """Las parejas de columnas que van juntas, con su correlación."""
    matriz = tabla.corr()
    columnas = list(matriz.columns)
    lista = []
    for i, primera in enumerate(columnas):
        for segunda in columnas[i + 1:]:
            r = round(float(matriz.loc[primera, segunda]), 2)
            if abs(r) >= limite:
                lista.append((primera, segunda, r))
    return lista

repetidas = parejas(encuesta, 0.9)
for primera, segunda, r in repetidas:
    print(primera, "y", segunda + ":", r)

sobran = [segunda for primera, segunda, r in repetidas]
corta = encuesta.drop(columns=sobran)
print("De", encuesta.shape[1], "preguntas a", corta.shape[1])
print("Quedan:", list(corta.columns))`,
      tambienValen: [
        `import pandas as pd

encuesta = pd.read_csv("encuesta_hotel.csv")
def parejas(tabla, limite):
    resultado = []
    columnas = tabla.columns
    for i in range(len(columnas)):
        for j in range(i + 1, len(columnas)):
            r = tabla[columnas[i]].corr(tabla[columnas[j]])
            if r >= limite or r <= -limite:
                resultado.append((columnas[i], columnas[j], round(r, 2)))
    return resultado
repetidas = parejas(encuesta, 0.9)
sobran = []
for p in repetidas:
    print(f"{p[0]} y {p[1]}: {p[2]}")
    sobran.append(p[1])
quedan = [c for c in encuesta.columns if c not in sobran]
corta = encuesta[quedan]
print(f"De {len(encuesta.columns)} preguntas a {len(quedan)}")
print("Quedan:", quedan)`,
      ],
      pruebas: [
        ["isinstance(parejas(encuesta, 0.9), list)", '`parejas` tendría que **devolver** una lista: créala vacía al principio, añade cada pareja con `append` y termina con `return lista`, fuera de los bucles.'],
        ["not any(p[0] == p[1] for p in parejas(encuesta, 0.9))", 'Hay parejas de una pregunta **consigo misma**, que siempre dan 1. La segunda tiene que ser una de las que van detrás: `for segunda in columnas[i + 1:]`.'],
        ["len(parejas(encuesta, 0.9)) != 6", 'Cada pareja sale **dos veces**: limpieza con habitación y habitación con limpieza. En el segundo bucle, recorre solo las que van detrás: `columnas[i + 1:]`.'],
        ["len(parejas(encuesta, 0.9)) != 1", 'Solo sale la primera pareja. El `return` está **dentro** del bucle, y termina la función en la primera vuelta: ponlo al final, con la misma sangría que el primer `for`.'],
        ["any(p[2] < 0 for p in parejas(encuesta, 0.9))", 'Falta una pareja con correlación **negativa**: `ruido` y `descanso`. Dicen lo mismo al revés. Compara el tamaño sin el signo: `abs(r) >= limite`.'],
        ["[tuple(p[:2]) for p in parejas(encuesta, 0.9)] == [('limpieza', 'habitacion'), ('amabilidad', 'recepcion'), ('ruido', 'descanso')]", 'Con un límite de 0.9, las parejas tendrían que ser `limpieza` y `habitacion`, `amabilidad` y `recepcion`, y `ruido` y `descanso`, en ese orden.'],
        ["[round(float(p[2]), 2) for p in parejas(encuesta, 0.9)] == [0.94, 0.95, -0.95]", 'El tercer dato de cada tupla es la correlación, **con su signo** y con dos decimales: 0.94, 0.95 y -0.95.'],
        ["[tuple(p[:2]) for p in parejas(pd.DataFrame({'a': [1, 2, 3, 4], 'b': [4, 3, 2, 1], 'c': [1, 3, 2, 4]}), 0.7)] == [('a', 'b'), ('a', 'c'), ('b', 'c')]", 'Con otra tabla y un límite de 0.7, la función no encuentra las parejas buenas. Dentro usa `tabla` y `limite`, lo que recibe, y no `encuesta` ni 0.9.'],
        ["list(sobran) == ['habitacion', 'recepcion', 'descanso']", '`sobran` tendría que ser `["habitacion", "recepcion", "descanso"]`: la segunda de cada pareja.'],
        ["list(corta.columns) == ['limpieza', 'amabilidad', 'ruido', 'desayuno', 'wifi']", '`corta` tendría que tener 5 preguntas: `encuesta.drop(columns=sobran)`.'],
      ],
      pistas: [
        'Para no repetir ninguna pareja, cada columna se compara solo con las que van **detrás**. Son dos bucles, uno dentro del otro. Y piensa qué quiere decir un −0,95 entre "ruido" y "descanso".',
        '`matriz = tabla.corr()` y `for i, primera in enumerate(columnas):`. Dentro, `for segunda in columnas[i + 1:]:`. El número es `matriz.loc[primera, segunda]`, y la condición, `if abs(r) >= limite:`. La tupla se añade con `lista.append((primera, segunda, r))`.',
      ],
      explicacion: [
        ['        for segunda in columnas[i + 1:]:', 'Desde la siguiente hasta el final. Así no sale nadie consigo mismo, ni una pareja dos veces.'],
        ['            if abs(r) >= limite:', '`abs` quita el signo: −0,95 pasa el límite de 0,9 igual que 0,95.'],
        ['                lista.append((primera, segunda, r))', 'Con dos paréntesis: los de fuera son de `append`; los de dentro, de la tupla.'],
        ['sobran = [segunda for primera, segunda, r in repetidas]', 'Cada tupla se reparte en tres nombres, y se guarda solo el segundo.'],
      ],
      errores: [
        'Quitar las tres últimas, como dice marketing: `descanso`, `wifi` y `recepcion`. El wifi no se parece a **ninguna** otra pregunta: es justo la que no se puede adivinar con las demás.',
        'Pasar por alto la pareja negativa. "¿Había ruido?" y "¿Ha descansado bien?" son la misma pregunta **del revés**.',
        'Quitar las dos de una pareja. Entonces sí pierdes la información: siempre se queda una.',
        'Quitar también el desayuno porque "va con la amabilidad": su correlación es 0,26. Eso no es repetir, es parecerse un poco.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un concesionario prepara un modelo para **explicar** el precio de sus coches usados: "cada caballo suma tanto, cada año resta tanto". Los comerciales lo leerán delante del cliente. Alguien ha metido todas las columnas: "Cuantas más, mejor". (Datos inventados.)',
      enunciado: 'Comprueba si las columnas se pisan entre ellas.\n• Crea la función `calcular_vif(tabla)`. **Devuelve** una tabla con dos columnas, `Variable` y `VIF`, con una fila por cada columna de `tabla`. Por dentro necesita la constante (`add_constant`), pero `const` **no** sale en el resultado.\n• Guarda en `X` todas las columnas de `coches` menos `precio`, que es lo que se quiere explicar.\n• Guarda en `vif` el resultado con `X`, y en `peor`, el nombre de la variable con el VIF más alto.\n• Guarda en `vif_2` el resultado sin esa variable.\n• Guarda en `altas` cuántas tenían un VIF de más de 5, y en `altas_2`, cuántas lo tienen después.\nMuestra las tablas con un decimal, como en la salida.',
      archivos: ['coches.csv'],
      codigoInicial: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

coches = pd.read_csv("coches.csv")
`,
      salida: `     Variable   VIF
1  antiguedad   3.4
2    miles_km   3.4
3    potencia  14.4
4  cilindrada  16.3
5     consumo   8.2
6     puertas   1.0
Pasan de 5: 3 · La peor: cilindrada
     Variable  VIF
1  antiguedad  3.4
2    miles_km  3.4
3    potencia  6.7
4     consumo  6.8
5     puertas  1.0
Pasan de 5: 2`,
      solucion: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

coches = pd.read_csv("coches.csv")

def calcular_vif(tabla):
    """El VIF de cada columna de la tabla."""
    X = add_constant(tabla)
    vif = pd.DataFrame()
    vif["Variable"] = X.columns
    vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
    return vif[vif["Variable"] != "const"]

X = coches.drop(columns="precio")
vif = calcular_vif(X)
print(vif.round(1))

peor = vif.loc[vif["VIF"].idxmax(), "Variable"]
altas = (vif["VIF"] > 5).sum()
print("Pasan de 5:", altas, "· La peor:", peor)

vif_2 = calcular_vif(X.drop(columns=peor))
print(vif_2.round(1))
altas_2 = (vif_2["VIF"] > 5).sum()
print("Pasan de 5:", altas_2)`,
      tambienValen: [
        `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

coches = pd.read_csv("coches.csv")
def calcular_vif(tabla):
    con_constante = add_constant(tabla)
    valores = []
    nombres = []
    for i, columna in enumerate(con_constante.columns):
        if columna != "const":
            nombres.append(columna)
            valores.append(variance_inflation_factor(con_constante.values, i))
    return pd.DataFrame({"Variable": nombres, "VIF": valores}, index=range(1, len(nombres) + 1))
X = coches[["antiguedad", "miles_km", "potencia", "cilindrada", "consumo", "puertas"]]
vif = calcular_vif(X)
print(round(vif, 1))
peor = vif.sort_values("VIF", ascending=False)["Variable"].iloc[0]
altas = len(vif[vif["VIF"] > 5])
print(f"Pasan de 5: {altas} · La peor: {peor}")
vif_2 = calcular_vif(X.drop(columns=[peor]))
print(round(vif_2, 1))
altas_2 = len(vif_2[vif_2["VIF"] > 5])
print(f"Pasan de 5: {altas_2}")`,
      ],
      pruebas: [
        ["list(calcular_vif(X).columns) == ['Variable', 'VIF']", '`calcular_vif` tendría que devolver una tabla con las columnas `Variable` y `VIF`, en ese orden.'],
        ["'const' not in list(calcular_vif(X)['Variable'])", 'En el resultado sigue `const`. Hace falta para calcular, pero no es una variable tuya: `return vif[vif["Variable"] != "const"]`.'],
        ["'precio' not in X.columns", 'En `X` sigue `precio`. Es lo que se quiere explicar, no una de las explicaciones: `coches.drop(columns="precio")`.'],
        ["not (vif['VIF'] > 30).any()", 'Los VIF salen enormes en todas las columnas, también en `puertas`. Suele ser que falta la constante: `X = add_constant(tabla)`.'],
        ["dict(zip(vif['Variable'], [round(float(v), 1) for v in vif['VIF']])) == {'antiguedad': 3.4, 'miles_km': 3.4, 'potencia': 14.4, 'cilindrada': 16.3, 'consumo': 8.2, 'puertas': 1}", 'Los números de `vif` no son los que tocan. Cada uno es `variance_inflation_factor(X.values, i)`, con la `i` de **su** columna, contando la constante.'],
        ["(lambda r: list(r['Variable']) == ['a', 'b'] and [round(float(v), 1) for v in r['VIF']] == [2.8, 2.8])(calcular_vif(pd.DataFrame({'a': [1, 2, 3, 4, 5], 'b': [2, 1, 4, 3, 5]})))", 'Con otra tabla, la función no acierta. Dentro usa `tabla`, lo que recibe, y no `coches`.'],
        ["peor == 'cilindrada'", '`peor` tendría que ser `"cilindrada"`, el **nombre**: `vif.loc[vif["VIF"].idxmax(), "Variable"]`.'],
        ["altas == 3", '`altas` tendría que valer 3: las filas de `vif` con más de 5.'],
        ["len(vif_2) == 5 and 'cilindrada' not in list(vif_2['Variable'])", '`vif_2` tendría que tener 5 variables: todas menos `cilindrada`. Vuelve a llamar a la función: `calcular_vif(X.drop(columns=peor))`.'],
        ["round(float(vif_2['VIF'].max()), 1) != round(float(vif['VIF'][vif['Variable'] != 'cilindrada'].max()), 1)", 'En `vif_2` están los números de antes, con una fila menos. Hay que **volver a calcular**: al quitar una variable cambian todas las demás.'],
        ["altas_2 == 2", '`altas_2` tendría que valer 2: las que pasan de 5 en `vif_2`.'],
      ],
      pistas: [
        'El ejemplo del VIF de la explicación tiene las líneas que van dentro de la función. Cambia el nombre de la tabla por `tabla` y, al final, devuelve el resultado sin la fila de la constante.',
        'Dentro: `X = add_constant(tabla)`, una tabla vacía con `pd.DataFrame()`, la columna `Variable` con `X.columns` y la columna `VIF` con `[variance_inflation_factor(X.values, i) for i in range(X.shape[1])]`. El nombre de la peor: `vif.loc[vif["VIF"].idxmax(), "Variable"]`.',
      ],
      explicacion: [
        ['    X = add_constant(tabla)', 'Sin la columna de unos, los VIF salen muy altos aunque no pase nada.'],
        ['    vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]', 'Una vuelta por columna. `X.shape[1]` es cuántas hay.'],
        ['peor = vif.loc[vif["VIF"].idxmax(), "Variable"]', '`idxmax` da la fila, y `loc`, el nombre que hay en ella.'],
        ['vif_2 = calcular_vif(X.drop(columns=peor))', 'Para esto sirve una función: repetir la cuenta es una línea.'],
      ],
      errores: [
        'Dejarlas todas. Potencia, cilindrada y consumo son **la misma idea**, el motor, contada tres veces. El modelo repartiría el mérito al azar, y un comercial acabaría diciendo que un coche vale más por gastar más gasolina.',
        'Quitar las tres de golpe. Te quedas sin motor. Se quita **una**, se repite y se vuelve a mirar: aquí aún quedan dos por encima de 5, así que falta otra vuelta.',
        'Obedecer siempre al número más alto. Potencia y cilindrada están las dos muy arriba y cuentan lo mismo. Si una de las dos se la puedes explicar al cliente (los caballos), quédate con esa.',
        'Asustarte por la antigüedad y los kilómetros. Van juntas, pero no llegan a 5: cada una todavía aporta algo.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una empresa de alquiler de **bicis** decide cuántas saca cada día. Su programa dice que la temperatura no importa y que los días de lluvia son los mejores. Mañana dan tormenta, y piensan sacarlas todas. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje, pero hay **dos** errores.\n• El sensor escribe un **-99** cuando falla. Es "no hay dato", no una temperatura.\n• La correlación de la lluvia compara cosas que no son del mismo día.\nCorrígelo para que `r_temperatura` y `r_lluvia` sean las correlaciones de verdad con los `alquileres`. No borres ningún día de `dias`: los de sensor roto sí tienen bien la lluvia.',
      codigoConError: `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "temperatura": [14, 22, -99, 9, 25, 18, 28, 12, 20, -99, 16, 24, 11, 27],
    "lluvia": [6, 0, 9, 12, 1, 3, 0, 8, 2, 0, 5, 1, 10, 0],
    "alquileres": [150, 230, 85, 90, 310, 185, 290, 80, 260, 330, 140, 250, 110, 340]
})

r_temperatura = dias["temperatura"].corr(dias["alquileres"])

lluvia = pd.Series(sorted(dias["lluvia"]))
alquileres = pd.Series(sorted(dias["alquileres"]))
r_lluvia = lluvia.corr(alquileres)

print("Temperatura:", round(r_temperatura, 2))
print("Lluvia:", round(r_lluvia, 2))`,
      solucion: `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "temperatura": [14, 22, -99, 9, 25, 18, 28, 12, 20, -99, 16, 24, 11, 27],
    "lluvia": [6, 0, 9, 12, 1, 3, 0, 8, 2, 0, 5, 1, 10, 0],
    "alquileres": [150, 230, 85, 90, 310, 185, 290, 80, 260, 330, 140, 250, 110, 340]
})

dias["temperatura"] = dias["temperatura"].replace(-99, np.nan)
r_temperatura = dias["temperatura"].corr(dias["alquileres"])

r_lluvia = dias["lluvia"].corr(dias["alquileres"])

print("Temperatura:", round(r_temperatura, 2))
print("Lluvia:", round(r_lluvia, 2))`,
      salida: `Temperatura: 0.96
Lluvia: -0.91`,
      tambienValen: [
        `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "temperatura": [14, 22, -99, 9, 25, 18, 28, 12, 20, -99, 16, 24, 11, 27],
    "lluvia": [6, 0, 9, 12, 1, 3, 0, 8, 2, 0, 5, 1, 10, 0],
    "alquileres": [150, 230, 85, 90, 310, 185, 290, 80, 260, 330, 140, 250, 110, 340]
})

con_dato = dias[dias["temperatura"] != -99]
r_temperatura = con_dato["temperatura"].corr(con_dato["alquileres"])

lluvia = dias["lluvia"]
alquileres = dias["alquileres"]
r_lluvia = lluvia.corr(alquileres)

print("Temperatura:", round(r_temperatura, 2))
print("Lluvia:", round(r_lluvia, 2))`,
      ],
      pruebas: [
        ["dias.shape[0] == 14", 'En `dias` tienen que seguir los 14 días. Los dos del sensor roto sí tienen la lluvia y los alquileres: si los borras, los pierdes.'],
        ["not (dias['temperatura'] == 0).any()", 'Has cambiado el -99 por un 0, y un 0 es una temperatura: dos días de helada que no existieron. Tiene que ser un hueco: `np.nan`.'],
        ["round(float(r_temperatura), 2) != 0.1", 'En `r_temperatura` siguen contando los días de **-99 grados**. Cámbialos por un hueco antes de calcular: `dias["temperatura"].replace(-99, np.nan)`. `corr` se salta los huecos.'],
        ["round(float(r_temperatura), 2) == 0.96", '`r_temperatura` tendría que valer 0.96: la correlación con los `alquileres`, sin los dos días del sensor roto. No los rellenes con la media: serían dos temperaturas inventadas.'],
        ["round(float(r_lluvia), 2) != 0.96", '`r_lluvia` sigue saliendo positiva. Al ordenar cada columna **por su lado**, el día más seco se empareja con el de menos alquileres, y ya no son el mismo día. Usa las columnas como están: `dias["lluvia"].corr(dias["alquileres"])`.'],
        ["round(float(r_lluvia), 2) == -0.91", '`r_lluvia` tendría que valer -0.91: `dias["lluvia"].corr(dias["alquileres"])`, con los 14 días.'],
      ],
      pistas: [
        'Mira la tabla. ¿Qué día se alquilan más bicis, uno de lluvia o uno seco? Ahora mira qué le hace `sorted` a cada columna: ¿sigue estando cada lluvia al lado de los alquileres de **su** día?',
        'Uno: `dias["temperatura"] = dias["temperatura"].replace(-99, np.nan)`, antes de la correlación. Dos: borra las líneas de los `sorted` y escribe `dias["lluvia"].corr(dias["alquileres"])`.',
      ],
      explicacion: [
        ['dias["temperatura"] = dias["temperatura"].replace(-99, np.nan)', 'Dos puntos a −99 grados mandaban más que los otros doce. Como huecos, `corr` se los salta.'],
        ['r_lluvia = dias["lluvia"].corr(dias["alquileres"])', 'Cada lluvia, con los alquileres de su mismo día. La correlación va de **parejas**: si las rompes, ya no mide nada.'],
      ],
      errores: [
        'Sacar todas las bicis con tormenta: la correlación de la lluvia es **−0,91**. Con 8 litros o más no se ha pasado de 110 alquileres; sin lluvia, nunca se ha bajado de 230.',
        'No extrañarte del primer resultado. "Cuanto más llueve, más bicis" va contra el sentido común. Cuando un número te sorprende, primero se revisa el **código** y luego la teoría.',
        'Ordenar dos columnas por separado antes de compararlas. Dos listas ordenadas de menor a mayor **siempre** suben juntas: saldría una correlación alta hasta con números al azar.',
        'Pensar que temperatura y lluvia son dos razones distintas. Van muy juntas entre ellas: los días de lluvia son los fríos. Con estos datos no puedes separar cuánto es de cada una.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Un portal de alquileres quiere un modelo que diga a los propietarios **cuánto suma cada zona**: "por estar en la playa, tanto más". Antes, revisan el VIF. El programa falla, y nadie sabe por qué. (Datos inventados.)',
      enunciado: 'Hay **dos** errores, los dos en la misma línea. El primero da un mensaje: las columnas de zona no son números. El segundo se ve cuando arregles el primero: mira qué VIF tienen las tres zonas.\nCorrígelo para que en `tabla` **no** esté `zona_Centro`, que será la zona de referencia, y `altas` cuente las variables con un VIF de más de 5.',
      codigoConError: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

pisos = pd.DataFrame({
    "zona": ["Centro", "Playa", "Norte", "Centro", "Norte", "Playa",
             "Centro", "Playa", "Norte", "Centro", "Norte", "Playa"],
    "metros": [55, 80, 90, 85, 110, 65, 60, 95, 70, 75, 100, 72],
    "planta": [3, 1, 2, 5, 4, 2, 1, 3, 1, 4, 3, 5],
    "alquiler": [890, 1080, 760, 1150, 850, 960, 930, 1190, 640, 1090, 790, 1010]
})

tabla = pd.get_dummies(pisos, columns=["zona"])

X = add_constant(tabla.drop(columns="alquiler"))
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
vif = vif[vif["Variable"] != "const"]
print(vif.round(1))

altas = (vif["VIF"] > 5).sum()
print("Con un VIF de más de 5:", altas)`,
      solucion: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

pisos = pd.DataFrame({
    "zona": ["Centro", "Playa", "Norte", "Centro", "Norte", "Playa",
             "Centro", "Playa", "Norte", "Centro", "Norte", "Playa"],
    "metros": [55, 80, 90, 85, 110, 65, 60, 95, 70, 75, 100, 72],
    "planta": [3, 1, 2, 5, 4, 2, 1, 3, 1, 4, 3, 5],
    "alquiler": [890, 1080, 760, 1150, 850, 960, 930, 1190, 640, 1090, 790, 1010]
})

tabla = pd.get_dummies(pisos, columns=["zona"], drop_first=True, dtype=int)

X = add_constant(tabla.drop(columns="alquiler"))
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
vif = vif[vif["Variable"] != "const"]
print(vif.round(1))

altas = (vif["VIF"] > 5).sum()
print("Con un VIF de más de 5:", altas)`,
      salida: `     Variable  VIF
1      metros  2.3
2      planta  1.5
3  zona_Norte  2.9
4  zona_Playa  1.6
Con un VIF de más de 5: 0`,
      tambienValen: [
        `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

pisos = pd.DataFrame({
    "zona": ["Centro", "Playa", "Norte", "Centro", "Norte", "Playa",
             "Centro", "Playa", "Norte", "Centro", "Norte", "Playa"],
    "metros": [55, 80, 90, 85, 110, 65, 60, 95, 70, 75, 100, 72],
    "planta": [3, 1, 2, 5, 4, 2, 1, 3, 1, 4, 3, 5],
    "alquiler": [890, 1080, 760, 1150, 850, 960, 930, 1190, 640, 1090, 790, 1010]
})

tabla = pd.get_dummies(pisos, columns=["zona"])
de_zona = ["zona_Centro", "zona_Norte", "zona_Playa"]
tabla[de_zona] = tabla[de_zona].astype(int)
tabla = tabla.drop(columns="zona_Centro")

X = add_constant(tabla.drop(columns="alquiler"))
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
vif = vif[vif["Variable"] != "const"]
print(vif.round(1))

altas = (vif["VIF"] > 5).sum()
print("Con un VIF de más de 5:", altas)`,
      ],
      pruebas: [
        ["'zona_Playa' in tabla.columns", 'En `tabla` tendría que estar `zona_Playa`. No quites el `get_dummies`: cambia lo que lleva dentro.'],
        ["'zona_Centro' not in tabla.columns", 'El programa ya funciona, pero las tres zonas tienen un VIF **infinito** (`inf`). Si un piso no es de Norte ni de Playa, es del Centro: esa columna sobra. Añade `drop_first=True` al `get_dummies`.'],
        ["'zona_Norte' in tabla.columns", 'Has quitado una zona de más. Con `drop_first=True` se va solo la primera, `zona_Centro`.'],
        ["'metros' in tabla.columns and 'planta' in tabla.columns", 'En `tabla` faltan los metros o la planta. Solo sobra una de las columnas de zona.'],
        ["dict(zip(vif['Variable'], [round(float(v), 1) for v in vif['VIF']])) == {'metros': 2.3, 'planta': 1.5, 'zona_Norte': 2.9, 'zona_Playa': 1.6}", '`vif` tendría que dar 2.3 en `metros`, 1.5 en `planta`, 2.9 en `zona_Norte` y 1.6 en `zona_Playa`. El cálculo estaba bien: déjalo como estaba.'],
        ["altas == 0", '`altas` tendría que valer 0: ninguna variable pasa de 5.'],
      ],
      pistas: [
        'Añade `print(tabla.head())` después del `get_dummies`. ¿Qué hay en las columnas de zona, números o `True` y `False`? Y después: si tapas `zona_Centro` con la mano, ¿puedes saber qué pisos son del Centro?',
        'Los dos arreglos van dentro del `get_dummies`: `dtype=int` para que salgan 0 y 1, y `drop_first=True` para que se quede fuera la primera zona.',
      ],
      explicacion: [
        ['tabla = pd.get_dummies(pisos, columns=["zona"], drop_first=True, dtype=int)', '`dtype=int` pone 0 y 1 en vez de `True` y `False`, que `statsmodels` no sabe mezclar con números. `drop_first=True` quita la columna que se deduce de las otras.'],
        ['X = add_constant(tabla.drop(columns="alquiler"))', 'El alquiler es lo que se quiere explicar: no entra en el VIF.'],
        ['vif = vif[vif["Variable"] != "const"]', 'La constante no es una variable del piso. Su VIF no se mira.'],
      ],
      errores: [
        'Ver el `inf` y quitar **todas** las zonas. Es lo que más importa aquí: en la Playa se paga más que en el Norte por pisos más pequeños. Solo sobra una columna.',
        'Olvidar cuál falta. Cuando el modelo diga "Playa, tanto más", será **más que en el Centro**, no más que la media. Apúntalo al lado del resultado.',
        'Culpar a los datos. Este VIF infinito lo ha creado el `get_dummies`: saldría con cualquier tabla. En Colab puedes ver un número gigantesco en vez de `inf`: quiere decir lo mismo.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un ayuntamiento inspecciona las cocinas de bares y restaurantes. Un concejal enseña un gráfico: "En los barrios con menos renta se suspende más. La correlación es altísima. Propongo **más multas** en esos barrios". Tú tienes las inspecciones, una por local, y los datos de cada barrio. (Ciudad y datos inventados.)',
      enunciado: 'En `locales.csv` hay un local por fila: `cp` (código postal), `riesgo`, `anios_cocina` (años desde la última reforma) y `resultado`. En `barrios.csv`, un barrio por fila, con su `renta` media en miles de euros.\n• Guarda en `union` los locales con los datos de su barrio, solo los que están en las **dos** tablas.\n• Crea en `union` la columna `suspende` (1 si `resultado` es `Suspende` y 0 si no) y convierte `riesgo` en 1 (`Bajo`), 2 (`Medio`) y 3 (`Alto`), en la misma columna.\n• Guarda en `por_barrio` la media de `renta` y de `suspende` de cada `cp`, y en `r_barrios`, la correlación entre las dos: es la del concejal.\n• Guarda en `con_suspende` la correlación de `suspende` con `riesgo`, `anios_cocina`, `renta` y `hogares`, local a local y de más fuerte a más floja, sin mirar el signo.\n• Separa las cocinas **antiguas** (más de 15 años) de las demás. Guarda en `r_antiguas` y `r_nuevas` la correlación entre `renta` y `suspende` de cada grupo, y en `pct_antiguas` y `pct_nuevas`, el porcentaje que suspende.\nLas correlaciones, con dos decimales, y los porcentajes, con uno. Muéstralo como en la salida.',
      archivos: ['locales.csv', 'barrios.csv'],
      codigoInicial: `import pandas as pd

locales = pd.read_csv("locales.csv")
barrios = pd.read_csv("barrios.csv")
`,
      salida: `Locales: 854 de 960
Barrio a barrio: -0.86
anios_cocina    0.32
renta          -0.19
hogares        -0.09
riesgo         -0.01
Name: suspende, dtype: float64
Cocinas antiguas: renta 0.01 · suspende el 46.6 %
Cocinas nuevas: renta 0.02 · suspende el 10.5 %`,
      solucion: `import pandas as pd

locales = pd.read_csv("locales.csv")
barrios = pd.read_csv("barrios.csv")

union = locales.merge(barrios, on="cp")
print("Locales:", union.shape[0], "de", locales.shape[0])

union["suspende"] = (union["resultado"] == "Suspende").astype(int)
union["riesgo"] = union["riesgo"].map({"Bajo": 1, "Medio": 2, "Alto": 3})

por_barrio = union.groupby("cp")[["renta", "suspende"]].mean()
r_barrios = round(por_barrio["renta"].corr(por_barrio["suspende"]), 2)
print("Barrio a barrio:", r_barrios)

columnas = ["suspende", "riesgo", "anios_cocina", "renta", "hogares"]
matriz = union[columnas].corr()
con_suspende = matriz["suspende"].drop("suspende").sort_values(key=abs, ascending=False).round(2)
print(con_suspende)

antiguas = union[union["anios_cocina"] > 15]
nuevas = union[union["anios_cocina"] <= 15]
r_antiguas = round(antiguas["renta"].corr(antiguas["suspende"]), 2)
r_nuevas = round(nuevas["renta"].corr(nuevas["suspende"]), 2)
pct_antiguas = round(antiguas["suspende"].mean() * 100, 1)
pct_nuevas = round(nuevas["suspende"].mean() * 100, 1)
print("Cocinas antiguas: renta", r_antiguas, "· suspende el", pct_antiguas, "%")
print("Cocinas nuevas: renta", r_nuevas, "· suspende el", pct_nuevas, "%")`,
      tambienValen: [
        `import pandas as pd

locales = pd.read_csv("locales.csv")
barrios = pd.read_csv("barrios.csv")
union = pd.merge(barrios, locales, on="cp", how="inner")
print(f"Locales: {len(union)} de {len(locales)}")
union["suspende"] = union["resultado"].map({"Suspende": 1, "Aprueba": 0})
orden = ["Bajo", "Medio", "Alto"]
union["riesgo"] = [orden.index(r) + 1 for r in union["riesgo"]]
por_barrio = union.groupby("cp").agg({"renta": "mean", "suspende": "mean"})
r_barrios = round(por_barrio.corr().loc["renta", "suspende"], 2)
print(f"Barrio a barrio: {r_barrios}")
r = union[["riesgo", "anios_cocina", "renta", "hogares"]].corrwith(union["suspende"])
con_suspende = r.sort_values(key=abs, ascending=False).round(2)
con_suspende.name = "suspende"
print(con_suspende)
resultados = []
for grupo in [union[union["anios_cocina"] > 15], union[~(union["anios_cocina"] > 15)]]:
    resultados.append(round(grupo["suspende"].corr(grupo["renta"]), 2))
    resultados.append(round(grupo["suspende"].sum() / len(grupo) * 100, 1))
r_antiguas, pct_antiguas, r_nuevas, pct_nuevas = resultados
print(f"Cocinas antiguas: renta {r_antiguas} · suspende el {pct_antiguas} %")
print(f"Cocinas nuevas: renta {r_nuevas} · suspende el {pct_nuevas} %")`,
      ],
      pruebas: [
        ["union.shape[0] != 960", 'En `union` están los 960 locales, también los de barrios sin datos. Se piden solo los que están en las dos tablas: `locales.merge(barrios, on="cp")`, que por defecto es `inner`.'],
        ["union.shape[0] == 854", '`union` tendría que tener 854 filas: `locales.merge(barrios, on="cp")`.'],
        ["union['suspende'].sum() == 263", '`suspende` tendría que tener 263 unos: 1 si `resultado` es `"Suspende"`, y 0 si no.'],
        ["not (str(union['riesgo'].dtype)[:3] not in ('int', 'flo'))", '`riesgo` sigue siendo texto. Pásalo a números en su orden: `.map({"Bajo": 1, "Medio": 2, "Alto": 3})`.'],
        ["union['riesgo'].isna().sum() == 0 and union['riesgo'].min() == 1 and union['riesgo'].max() == 3", '`riesgo` tendría que ir de 1 a 3 y sin huecos: `Bajo` 1, `Medio` 2 y `Alto` 3.'],
        ["por_barrio.shape[0] == 24", '`por_barrio` tendría que tener una fila por barrio, 24: `union.groupby("cp")`.'],
        ["r_barrios == -0.86", '`r_barrios` tendría que valer -0.86: la correlación entre `renta` y `suspende` en `por_barrio`, no en `union`.'],
        ["'suspende' not in con_suspende.index", 'En `con_suspende` sigue `suspende` consigo misma, que siempre da 1. Quítala con `.drop("suspende")`.'],
        ["list(con_suspende.index)[0] == 'anios_cocina'", 'La primera de `con_suspende` tendría que ser `anios_cocina`. Ordena de más a menos y sin mirar el signo: `sort_values(key=abs, ascending=False)`.'],
        ["{c: round(float(con_suspende[c]), 2) for c in con_suspende.index} == {'anios_cocina': 0.32, 'renta': -0.19, 'hogares': -0.09, 'riesgo': -0.01}", 'Los números de `con_suspende` no son los que tocan. Es la columna `suspende` de la matriz de `union` con esas cinco columnas, con su signo y dos decimales.'],
        ["antiguas.shape[0] + nuevas.shape[0] == union.shape[0] if 'antiguas' in dir() and 'nuevas' in dir() else True", 'Entre las cocinas antiguas y las demás tienen que salir todos los locales: más de 15 años, y 15 **o menos**.'],
        ["r_antiguas == 0.01 and r_nuevas == 0.02", '`r_antiguas` tendría que valer 0.01 y `r_nuevas`, 0.02: la correlación entre `renta` y `suspende`, solo con las filas de cada grupo.'],
        ["not (0 < pct_antiguas < 1)", 'Los porcentajes van por 100: la media de `suspende` por 100.'],
        ["pct_antiguas == 46.6 and pct_nuevas == 10.5", '`pct_antiguas` tendría que valer 46.6 y `pct_nuevas`, 10.5: la media de `suspende` de cada grupo, por 100.'],
      ],
      pistas: [
        'Es la tercera variable otra vez. Primero, repite la cuenta del concejal. Después, busca en la matriz algo que vaya con los suspensos **más** que la renta. Y, por último, separa por eso y mira si la renta sigue diciendo algo.',
        'Unir: `locales.merge(barrios, on="cp")`. Por barrio: `union.groupby("cp")[["renta", "suspende"]].mean()`. La matriz, con una lista de cinco columnas, y de ella, `matriz["suspende"].drop("suspende").sort_values(key=abs, ascending=False)`. Los grupos: `union[union["anios_cocina"] > 15]` y con `<= 15`.',
      ],
      explicacion: [
        ['union = locales.merge(barrios, on="cp")', 'La columna común es el código postal. Se quedan fuera los locales de tres barrios sin datos: dilo en el informe.'],
        ['r_barrios = round(por_barrio["renta"].corr(por_barrio["suspende"]), 2)', 'El concejal ha calculado bien. Es una correlación entre **24 barrios**, no entre locales: al hacer medias, las excepciones se borran y el número sale mucho más alto.'],
        ['con_suspende = matriz["suspende"].drop("suspende").sort_values(key=abs, ascending=False).round(2)', 'Local a local, la edad de la cocina va por delante de la renta. Son números bajos porque `suspende` solo puede ser 0 o 1.'],
        ['r_antiguas = round(antiguas["renta"].corr(antiguas["suspende"]), 2)', 'Entre cocinas igual de viejas, la renta del barrio ya **no dice nada**.'],
        ['pct_antiguas = round(antiguas["suspende"].mean() * 100, 1)', 'La diferencia de verdad está aquí, entre cocinas antiguas y nuevas.'],
      ],
      errores: [
        'Poner más multas en los barrios con menos renta. Lo que falla son las **cocinas viejas**: suspenden el 46,6 %, frente al 10,5 % de las demás. En esos barrios hay más porque reformar cuesta dinero, y una multa deja todavía menos. Mejor, ayudas para la reforma.',
        'Aplicar a cada local lo que has visto por barrios. "En este barrio se suspende más" no quiere decir "este local suspenderá".',
        'Descartar un 0,32 por bajo. Con una columna de 0 y 1, los coeficientes salen pequeños aunque la diferencia sea enorme. Acompáñalo siempre con los **porcentajes**.',
        'Dar por demostrado que la reforma lo arregla. Quien reforma quizá también limpia más. Reforma unas cuantas con ayudas y vuelve a inspeccionarlas.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una cadena de 240 supermercados quiere explicar sus ventas. Expansión ya tiene un plan: "La correlación entre las **cajas** y las ventas es de 0,39. Ponemos dos cajas más en cada tienda y venderemos más". Son 480 cajas. Tú preparas la tabla para el modelo y compruebas la idea. (Datos inventados.)',
      enunciado: 'Las `ventas` están en miles de euros al mes, y los `habitantes`, en miles.\n• Guarda en `tabla` los datos sin `tienda` y con `zona` en columnas de 0 y 1, **sin** la primera.\n• Crea la función `calcular_vif(tabla)`, que **devuelve** una tabla con `Variable` y `VIF`, sin `const` (es la de los coches).\n• Guarda en `X` las columnas de `tabla` menos `ventas`. Con un `while`, mientras el VIF más alto sea de más de 5, quita de `X` esa variable, apúntala en la lista `quitadas` y vuelve a calcular.\n• Guarda en `con_ventas` la correlación con `ventas` de las columnas que **quedan** en `X`, con dos decimales y de más fuerte a más floja, sin mirar el signo.\n• Crea en `supers` la columna `cajas_1000`: cuántas cajas hay por cada 1.000 metros. Guarda en `r_cajas` su correlación con `ventas`, con dos decimales.\n• Guarda `X` en `supers_modelo.csv`, sin el índice.\nMuéstralo como en la salida.',
      archivos: ['supermercados.csv'],
      codigoInicial: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

supers = pd.read_csv("supermercados.csv")
`,
      salida: `Fuera: ['metros', 'empleados']
        Variable  VIF
1          cajas  2.6
2     habitantes  2.0
3   competidores  1.0
4    zona_Centro  1.7
5  zona_Polígono  2.5
competidores    -0.69
cajas            0.39
zona_Polígono    0.29
zona_Centro     -0.12
habitantes       0.08
Name: ventas, dtype: float64
Cajas por cada 1.000 metros y ventas: -0.03`,
      solucion: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

supers = pd.read_csv("supermercados.csv")

tabla = pd.get_dummies(supers.drop(columns="tienda"), columns=["zona"], drop_first=True, dtype=int)

def calcular_vif(tabla):
    """El VIF de cada columna de la tabla."""
    X = add_constant(tabla)
    vif = pd.DataFrame()
    vif["Variable"] = X.columns
    vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
    return vif[vif["Variable"] != "const"]

X = tabla.drop(columns="ventas")
quitadas = []
vif = calcular_vif(X)
while vif["VIF"].max() > 5:
    peor = vif.loc[vif["VIF"].idxmax(), "Variable"]
    quitadas.append(peor)
    X = X.drop(columns=peor)
    vif = calcular_vif(X)
print("Fuera:", quitadas)
print(vif.round(1))

con_ventas = tabla.corr()["ventas"][list(X.columns)]
con_ventas = con_ventas.sort_values(key=abs, ascending=False).round(2)
print(con_ventas)

supers["cajas_1000"] = supers["cajas"] / supers["metros"] * 1000
r_cajas = round(supers["cajas_1000"].corr(supers["ventas"]), 2)
print("Cajas por cada 1.000 metros y ventas:", r_cajas)

X.to_csv("supers_modelo.csv", index=False)`,
      tambienValen: [
        `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

supers = pd.read_csv("supermercados.csv")
tabla = supers.drop(columns=["tienda"])
tabla = pd.get_dummies(tabla, columns=["zona"], dtype=int).drop(columns="zona_Barrio")
def calcular_vif(datos):
    datos = add_constant(datos)
    vif = pd.DataFrame({"Variable": datos.columns})
    vif["VIF"] = [variance_inflation_factor(datos.values, i) for i in range(len(datos.columns))]
    return vif.drop(0)
X = tabla[[c for c in tabla.columns if c != "ventas"]]
quitadas = []
while calcular_vif(X)["VIF"].max() > 5:
    vif = calcular_vif(X).sort_values("VIF", ascending=False)
    quitadas.append(vif["Variable"].iloc[0])
    X = X.drop(columns=quitadas[-1])
print(f"Fuera: {quitadas}")
print(round(calcular_vif(X), 1))
con_ventas = tabla.drop(columns=quitadas).corr()["ventas"].drop("ventas").sort_values(key=abs, ascending=False).round(2)
print(con_ventas)
supers["cajas_1000"] = supers["cajas"] * 1000 / supers["metros"]
r_cajas = round(supers["ventas"].corr(supers["cajas_1000"]), 2)
print(f"Cajas por cada 1.000 metros y ventas: {r_cajas}")
X.to_csv("supers_modelo.csv", index=False)`,
      ],
      pruebas: [
        ["'tienda' not in tabla.columns and not any(c.startswith('tienda_') for c in tabla.columns)", 'En `tabla` no puede estar `tienda`: es un identificador. Quítala antes del `get_dummies`.'],
        ["'zona_Barrio' not in tabla.columns", 'En `tabla` está `zona_Barrio`, y se deduce de las otras dos zonas. Añade `drop_first=True` al `get_dummies`.'],
        ["'zona_Centro' in tabla.columns and 'zona_Polígono' in tabla.columns", 'En `tabla` tendrían que estar `zona_Centro` y `zona_Polígono`: `pd.get_dummies(…, columns=["zona"], drop_first=True, dtype=int)`.'],
        ["tabla.shape == (240, 8)", '`tabla` tendría que tener 240 filas y 8 columnas: las cinco de números, `ventas` y las dos de zona.'],
        ["'const' not in list(calcular_vif(tabla)['Variable'])", '`calcular_vif` no tendría que devolver la fila `const`. Si se queda, el bucle puede intentar quitar una columna que no existe en `X`.'],
        ["'ventas' not in X.columns and 'ventas' not in quitadas", '`ventas` es lo que se quiere explicar: no va en `X`. Quítala antes de calcular ningún VIF.'],
        ["len(quitadas) > 0", '`quitadas` está vacía: el bucle no ha quitado nada. La condición es `while vif["VIF"].max() > 5:`.'],
        ["list(quitadas) != ['metros', 'empleados', 'cajas'] and list(quitadas) != ['metros', 'cajas', 'empleados']", 'Has quitado las tres de golpe. Después de quitar **una**, hay que volver a calcular: las demás bajan, y quizá ya no sobran.'],
        ["list(quitadas) == ['metros', 'empleados']", '`quitadas` tendría que ser `["metros", "empleados"]`: en cada vuelta, la del VIF más alto, y se para cuando ninguna pasa de 5.'],
        ["list(X.columns) == ['cajas', 'habitantes', 'competidores', 'zona_Centro', 'zona_Polígono']", 'En `X` tendrían que quedar 5 columnas: `cajas`, `habitantes`, `competidores`, `zona_Centro` y `zona_Polígono`. Dentro del bucle, guarda el cambio: `X = X.drop(columns=peor)`.'],
        ["set(con_ventas.index) == set(X.columns)", '`con_ventas` tendría que llevar solo las columnas que quedan en `X`, sin `ventas` ni las quitadas.'],
        ["list(con_ventas.index)[0] == 'competidores'", 'La primera de `con_ventas` tendría que ser `competidores`, que es negativa: `sort_values(key=abs, ascending=False)`.'],
        ["{c: round(float(con_ventas[c]), 2) for c in con_ventas.index} == {'competidores': -0.69, 'cajas': 0.39, 'zona_Polígono': 0.29, 'zona_Centro': -0.12, 'habitantes': 0.08}", 'Los números de `con_ventas` no son los que tocan: son los de la columna `ventas` de `tabla.corr()`, con su signo y dos decimales.'],
        ["abs(float(supers['cajas_1000'].iloc[0]) - float(supers['cajas'].iloc[0]) / float(supers['metros'].iloc[0]) * 1000) < 0.01", '`cajas_1000` tendría que ser las cajas entre los metros, por 1000.'],
        ["r_cajas == -0.03", '`r_cajas` tendría que valer -0.03: la correlación entre `cajas_1000` y `ventas`, no la de `cajas`.'],
        ["pd.read_csv('supers_modelo.csv').shape == (240, 5)", 'En `supers_modelo.csv` tendría que haber 240 filas y 5 columnas: `X.to_csv("supers_modelo.csv", index=False)`.'],
      ],
      pistas: [
        'El bucle repite tres cosas: buscar la peor, quitarla y **volver a calcular**. Sin la última, la condición no cambia nunca y el bucle no se acaba. Para la idea de las cajas, piensa qué tiendas tienen más: ¿las que venden mejor, o las más grandes?',
        'Antes del bucle, `vif = calcular_vif(X)`. Dentro: `peor = vif.loc[vif["VIF"].idxmax(), "Variable"]`, `quitadas.append(peor)`, `X = X.drop(columns=peor)` y otra vez `vif = calcular_vif(X)`. Las correlaciones: `tabla.corr()["ventas"][list(X.columns)]`.',
      ],
      explicacion: [
        ['tabla = pd.get_dummies(supers.drop(columns="tienda"), columns=["zona"], drop_first=True, dtype=int)', 'Fuera el identificador, y una zona de referencia: Barrio.'],
        ['while vif["VIF"].max() > 5:', 'No sabes cuántas vueltas harán falta. Para eso está `while`.'],
        ['    vif = calcular_vif(X)', 'Al quitar los metros, las cajas bajan de unos 16 a poco más de 8. Todo cambia en cada vuelta.'],
        ['con_ventas = tabla.corr()["ventas"][list(X.columns)]', 'De toda la columna, solo las variables que se han quedado.'],
        ['supers["cajas_1000"] = supers["cajas"] / supers["metros"] * 1000', 'Las cajas, comparadas con el tamaño de la tienda. Es la manera de quitar de en medio la tercera variable.'],
      ],
      errores: [
        'Comprar las 480 cajas. Hay más cajas donde hay más **metros**, y son los metros los que van con las ventas. Entre tiendas del mismo tamaño, tener más cajas no va con vender más: la correlación es **−0,03**.',
        'Creer que `cajas` es importante porque ha sobrevivido al VIF. Se ha quedado como **representante** del tamaño. Metros y empleados contaban lo mismo, y si se hubieran quedado ellos, el modelo sería casi igual.',
        'No mirar lo más fuerte de la lista: los **competidores**, con un −0,69. Para la próxima tienda, cuenta más dónde la abres que cuántas cajas le pones.',
        'Tirar las columnas quitadas de los datos originales. Solo se quitan de la tabla del modelo: mañana alguien preguntará por los metros.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Dos columnas: `df["a"].corr(df["b"])`. Va de **−1 a 1**: el signo es la dirección y el tamaño, la fuerza.',
      '**Primero el gráfico** (`plt.scatter`): `r` no ve las curvas, y un solo punto lejano la cambia entera.',
      '**No es causa.** Busca la tercera variable: separa por grupos y repite la cuenta en cada uno.',
      'Todas las parejas: `df.corr(numeric_only=True)` y `sns.heatmap(matriz, annot=True, cmap="coolwarm", vmin=-1, vmax=1)`.',
      'Qué va más con algo: `matriz["ventas"].drop("ventas").sort_values(key=abs, ascending=False)`.',
      '**Redundantes** (0,9 o más, con cualquier signo): quédate con una de las dos.',
      '**VIF** de más de 5: quita **la más alta**, vuelve a calcular y repite. La columna que quieres explicar no entra.',
      '`get_dummies` para un modelo, con `drop_first=True, dtype=int`. Si no, el VIF sale `inf`.',
    ],
    codigo: `import pandas as pd
from statsmodels.stats.outliers_influence import variance_inflation_factor
from statsmodels.tools.tools import add_constant

df = pd.DataFrame({
    "zona": ["Sur", "Norte", "Sur", "Norte", "Sur", "Norte", "Sur", "Norte"],
    "metros": [50, 62, 75, 80, 98, 105, 120, 90],
    "salas": [2, 3, 3, 4, 5, 5, 6, 4],
    "ventas": [20, 31, 28, 39, 40, 52, 47, 45]
})

# 1. Una pareja, y todas
print(round(df["metros"].corr(df["ventas"]), 2))
matriz = df.corr(numeric_only=True)
print(matriz["ventas"].drop("ventas").sort_values(key=abs, ascending=False).round(2))

# 2. ¿Se mantiene dentro de cada grupo?
for zona in ["Norte", "Sur"]:
    grupo = df[df["zona"] == zona]
    print(zona, round(grupo["metros"].corr(grupo["ventas"]), 2))

# 3. ¿Alguna repite lo que dicen las demás?
tabla = pd.get_dummies(df, columns=["zona"], drop_first=True, dtype=int)
X = add_constant(tabla.drop(columns="ventas"))
vif = pd.DataFrame()
vif["Variable"] = X.columns
vif["VIF"] = [variance_inflation_factor(X.values, i) for i in range(X.shape[1])]
print(vif.round(1))`,
  },

  test: [
    {
      pregunta: 'Estas son las correlaciones de cuatro cosas con las bajas de un gimnasio. ¿Cuál tiene la relación **más fuerte**?',
      opciones: ['Visitas al mes: −0,82', 'Precio de la cuota: 0,61', 'Quejas: 0,45', 'Edad: 0,05'],
      correcta: 0,
      explicacion: 'La fuerza es el tamaño **sin el signo**: 0,82 es el mayor. El signo menos dice que van al revés: quien viene mucho se da menos de baja.',
    },
    {
      pregunta: 'Las ciudades con más bomberos tienen más incendios: la correlación es 0,9. ¿Qué concluyes?',
      opciones: [
        'Que las ciudades grandes tienen más de las dos cosas. Compararía bomberos e incendios por cada 1.000 habitantes',
        'Que los bomberos provocan incendios: 0,9 es casi 1',
        'Que está mal calculada, porque no tiene sentido',
        'Que hay un 90 % de incendios más',
      ],
      correcta: 0,
      explicacion: 'Hay una **tercera variable**, el tamaño. Dividir entre los habitantes la quita de en medio. La cuenta está bien hecha; lo que no vale es leerla como causa. Y un coeficiente no es un porcentaje.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `import pandas as pd

ventas = pd.DataFrame({
    "canal": ["Web", "Tienda", "Teléfono", "Web"],
    "importe": [30, 45, 90, 25],
    "unidades": [1, 2, 3, 1]
})
tabla = pd.get_dummies(ventas, columns=["canal"], drop_first=True)
print(tabla.shape[1])`,
      opciones: ['`4`', '`5`', '`3`', '`2`'],
      correcta: 0,
      explicacion: '`importe` y `unidades` siguen: 2. `canal` desaparece y deja sus tres categorías **menos la primera**: otras 2. En total, **4**. Sin `drop_first` serían 5.',
    },
    {
      pregunta: 'Quieres explicar el precio de unas casas y salen estos VIF: `metros` 14,2, `habitaciones` 11,8, `antiguedad` 1,3. ¿Qué haces?',
      opciones: [
        'Quito `metros` y vuelvo a calcular los otros dos',
        'Quito `metros` y `habitaciones`: las dos pasan de 5',
        'Quito `antiguedad`, que es la que menos aporta',
        'Nada: cuanto más alto el VIF, mejor explica el precio',
      ],
      correcta: 0,
      explicacion: 'Se quita **una**, la más alta, y se recalcula: sin los metros, las habitaciones bajarán. Si quitas las dos, te quedas sin el tamaño de la casa. El VIF no habla del precio: dice cuánto se **repiten** las columnas entre ellas. `antiguedad`, con 1,3, no repite nada.',
    },
    {
      pregunta: 'El coeficiente entre las horas de sueño y el rendimiento sale **0,02**. ¿Qué haces antes de escribir "dormir no influye"?',
      opciones: [
        'Dibujo los puntos: puede ser una curva, con mal rendimiento si duermes poco y también si duermes demasiado',
        'Lo escribo: 0,02 es prácticamente 0',
        'Multiplico las horas por 60, para que la correlación salga más alta',
        'Ordeno las dos columnas de menor a mayor y vuelvo a calcular',
      ],
      correcta: 0,
      explicacion: 'Un 0 solo descarta una línea **recta**. Pasar de horas a minutos no cambia el coeficiente. Y si ordenas cada columna por su lado, rompes las parejas: saldrá casi 1 con cualquier cosa.',
    },
  ],
};
