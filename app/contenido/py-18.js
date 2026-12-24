// Tema PY-18 · EDA: análisis descriptivo
// `grafico` y `dibujo` funcionan como en py-15.js. SciPy (skew y kurtosis) viene con Pyodide y se descarga al importarlo.
// Datos: coursera.csv y coursera_skills.csv son el mismo archivo, en dos partes. Todos los demás son inventados (py notas/hacer_datos_py18.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn', 'scipy'],

  paraQue: 'Dos máquinas llenan botellas de medio litro y las dos echan 500 ml **de media**. Una clava siempre los 500; la otra va de 486 a 514. Con la media sola parecen iguales, y una de las dos te va a costar un cliente. El **análisis descriptivo** resume una columna con unos pocos números bien elegidos: dónde está el centro, cuánto se alejan los datos y qué forma tienen.',

  explicacion: {
    bullets: [
      '**Centro**: ¿qué es lo normal? La media, la mediana y la **moda** (el valor que más se repite).',
      '**Dispersión**: ¿cuánto cambian los datos? El **rango** (máximo menos mínimo) y la **desviación estándar** (cuánto se suelen alejar de la media).',
      '**Posición**: ¿qué parte queda por debajo? Los **percentiles**. El 90 es el valor que deja por debajo al 90 % de los datos.',
      'Los **cuartiles** son los percentiles 25, 50 y 75. Entre el primero (Q1) y el tercero (Q3) está la mitad central de los datos. Esa distancia se llama **IQR**.',
      '**Forma**: ¿hay cola? La **asimetría** dice hacia qué lado, y la **curtosis**, si hay más valores extremos de lo normal.',
      'La media, el rango y la desviación se mueven con **un solo** dato malo. La mediana y el IQR, casi nada.',
      'Los números resumen y los gráficos enseñan. Usa siempre `describe()` **y** un gráfico.',
      'Antes de calcular nada, mira los **tipos** con `df.dtypes`. Un número guardado como texto da errores o, peor, resultados falsos.',
    ],
    sintaxis: [
      { codigo: 'df.describe()', nota: 'El resumen de todas las columnas **numéricas**: cuántos datos, media, desviación (`std`), mínimo, cuartiles y máximo.' },
      { codigo: 'df["precio"].std()', nota: 'Cuánto varían los datos. Se lee en su misma unidad: euros, minutos…' },
      { codigo: 'df["precio"].quantile(0.75)', nota: 'El percentil 75. Se escribe entre 0 y 1: `0.75`, no `75`.' },
      { codigo: 'df["talla"].mode()[0]', nota: 'La moda. Puede haber empate, así que `mode()` da una lista de valores: con `[0]` coges el primero.' },
      { codigo: 'skew(df["precio"].dropna())', nota: 'La asimetría. Antes: `from scipy.stats import skew, kurtosis`. Con un solo hueco da `nan`: por eso el `dropna()`.' },
      { codigo: 'kurtosis(df["precio"].dropna())', nota: 'La curtosis. Una campana normal da más o menos 0.' },
      { codigo: 'df["visitas"].str.replace("k", "").astype(float)', nota: 'De texto a número: primero quitas lo que sobra y después conviertes.' },
      { codigo: 'datetime.strptime("25/03/2026", "%d/%m/%Y")', nota: 'De texto a fecha. El segundo dato dice **en qué orden** viene. Antes: `from datetime import datetime`.' },
    ],
    operadoresTitulo: 'El tipo de dato decide qué puedes calcular',
    operadoresColumnas: ['Tipo', 'Cómo se resume'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Numérica continua', significa: 'Admite decimales. Media, mediana, desviación, histograma y caja', ejemplo: 'Un precio' },
      { op: 'Numérica discreta', significa: 'Va de uno en uno. Lo mismo, y también la moda', ejemplo: 'Hijos: 0, 1, 2' },
      { op: 'Categórica nominal', significa: 'Nombres **sin orden**. Cuenta cuántos hay de cada uno, y la moda', ejemplo: 'La ciudad' },
      { op: 'Categórica ordinal', significa: 'Nombres **con orden**. Lo mismo, pero enséñalos en su orden', ejemplo: 'S, M, L' },
      { op: 'Binaria', significa: 'Solo dos valores. Si son 0 y 1, la media es **la parte de unos**', ejemplo: '¿Repite? 0/1' },
      { op: 'Fecha', significa: 'Diferencias en días y evolución en el tiempo. Tiene que ser `datetime`, no texto', ejemplo: '25/03/2026' },
      { op: 'Texto libre', significa: 'No se resume tal cual: hay que limpiarlo o partirlo antes', ejemplo: 'Una reseña' },
    ],
    ejemplos: [
      {
        titulo: 'Leer un describe() buscando lo imposible',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Los ocho episodios de una serie
serie = pd.DataFrame({
    "minutos": [52, 55, 48, 61, 5400, 57, 54, 50],
    "aprobacion": [91, 88, 94, -35, 90, 96, 93, 89]      # en %
})
print(serie.describe().round(1))

fig, axes = plt.subplots(1, 2, figsize=(9, 3))
sns.histplot(serie["minutos"], ax=axes[0])
axes[0].set_title("Minutos por episodio")
sns.boxplot(y=serie["aprobacion"], ax=axes[1])
axes[1].set_title("Aprobación (%)")
plt.show()`,
        comentarios: [
          'Ve directo a `min` y `max`: un episodio de 5400 minutos y una aprobación del −35 %. Ninguno de los dos **puede existir**.',
          'Otra pista: la media de `minutos` (722) no se parece en nada a la mediana, que es la fila `50%` (54,5).',
          'Los gráficos avisan de lo mismo: una barra sola a la derecha y un punto suelto por debajo de la caja.',
        ],
        minireto: {
          pregunta: 'Añade la columna `"temporada": ["1", "1", "1", "1", "2", "2", "2", "2"]` (con comillas). ¿Sale en el `describe()`?',
          respuesta: 'No. Son textos, y `describe()` solo resume los números. Si **falta** una columna que esperabas, es la señal de que está mal guardada.',
        },
      },
      {
        titulo: 'Un dato malo mueve la media, no la mediana',
        codigo: `import pandas as pd
import numpy as np

serie = pd.DataFrame({
    "minutos": [52, 55, 48, 61, 5400, 57, 54, 50]
})

media = serie["minutos"].mean()
mediana = serie["minutos"].median()
print(f"Antes: media {media:.1f} y mediana {mediana:.1f}")

# Donde se cumpla la condición, un hueco
serie.loc[serie["minutos"] > 300, "minutos"] = np.nan

media2 = serie["minutos"].mean()
mediana2 = serie["minutos"].median()
print(f"Después: media {media2:.1f} y mediana {mediana2:.1f}")`,
        comentarios: [
          'Se lee: "en las filas con más de 300 minutos, cambia la columna `minutos` por un hueco". `np.nan` es la forma de escribir un hueco.',
          'La media baja de 722,1 a 53,9. La mediana pasa de 54,5 a 54,0: casi ni se entera.',
          'Poner un hueco es más honesto que inventar un número. `mean()` y `median()` se saltan los huecos.',
          '`{media:.1f}` dentro de un f-string enseña el número con un decimal, sin cambiar el que está guardado.',
        ],
        minireto: {
          pregunta: 'Cambia 5400 por 54000. ¿Cuánto cambia la mediana de "Antes"?',
          respuesta: 'Nada: 54,5. A la mediana solo le importa **el orden**, y ese dato ya era el más alto. La media, en cambio, sube a casi 6800.',
        },
      },
      {
        titulo: 'La misma media, dos vidas distintas',
        codigo: `import pandas as pd

# Minutos de espera en la parada, ocho días
linea_12 = pd.Series([9, 10, 11, 10, 10, 9, 11, 10])
linea_40 = pd.Series([2, 19, 4, 17, 10, 1, 18, 9])

for nombre, espera in [("Línea 12", linea_12), ("Línea 40", linea_40)]:
    rango = espera.max() - espera.min()
    print(nombre)
    print("  media:", espera.mean())
    print("  rango:", rango)
    print("  varianza:", round(espera.var(), 1))
    print("  desviación:", round(espera.std(), 1))`,
        comentarios: [
          'Las dos esperan 10 minutos de media. En la 12 puedes confiar; en la 40, sales sin saber si será 1 o 19.',
          'La desviación se lee en minutos: en la línea 40, un día cualquiera se aleja unos 7 de la media.',
          'La **varianza** es la desviación al cuadrado. Sale en minutos "al cuadrado", que no dicen nada: para contarlo, usa la desviación.',
        ],
        minireto: {
          pregunta: 'Suma 5 minutos a cada espera de la línea 12: `linea_12 = linea_12 + 5`. ¿Qué cambia, la media o la desviación?',
          respuesta: 'Solo la media, que pasa a 15. Todos los días tardan más, pero siguen siendo **igual de parecidos** entre sí.',
        },
      },
      {
        titulo: 'Percentiles, y cómo se ven en la caja',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Lo que gasta cada mesa de un restaurante, en euros
mesas = pd.Series([18, 22, 24, 25, 27, 28, 30, 31, 33, 35, 38, 41, 96])

print(mesas.quantile([0.25, 0.50, 0.75, 0.90]))

q1 = mesas.quantile(0.25)
q3 = mesas.quantile(0.75)
print("La mitad central gasta entre", q1, "y", q3, "€")
print("IQR:", q3 - q1)

plt.figure(figsize=(7, 2.5))
sns.boxplot(x=mesas)
plt.title("Gasto por mesa")
plt.xlabel("Euros")
plt.show()`,
        comentarios: [
          'La **caja** va de Q1 a Q3 (25 y 35 €), y la raya de dentro es la mediana (30).',
          'Los **bigotes** llegan hasta el último dato que está a menos de 1,5 veces el IQR de la caja. Más allá, puntos sueltos: los raros.',
          'El percentil 90 responde a "¿cuánto gasta una mesa de las buenas?". Se usa mucho para poner objetivos y prometer plazos.',
          'La mesa de 96 € puede ser una celebración. Raro **no es lo mismo** que imposible.',
        ],
        minireto: {
          pregunta: 'Escribe `mesas.quantile(90)` en la última línea. ¿Qué pasa?',
          respuesta: 'Un error: los percentiles van **entre 0 y 1**. El 90 se escribe `0.90`.',
        },
      },
      {
        titulo: 'Poner número a la forma: asimetría y curtosis',
        codigo: `import numpy as np
import matplotlib.pyplot as plt
from scipy.stats import skew, kurtosis

np.random.seed(18)      # para que salgan siempre los mismos números
formas = {
    "Campana": np.random.normal(50, 10, 2000),
    "Cola a la derecha": np.random.exponential(20, 2000),
    "Cola a la izquierda": 100 - np.random.exponential(20, 2000),
    "Plana": np.random.uniform(0, 100, 2000)
}

fig, axes = plt.subplots(1, 4, figsize=(14, 3))
for ax, nombre in zip(axes, formas):
    datos = formas[nombre]
    asimetria = round(skew(datos), 1)
    curtosis = round(kurtosis(datos), 1)
    print(f"{nombre}: asimetría {asimetria}, curtosis {curtosis}")
    ax.hist(datos, bins=30, color="skyblue", edgecolor="black")
    ax.set_title(nombre)
plt.show()`,
        comentarios: [
          '**Asimetría**: 0, igual por los dos lados. Positiva, cola hacia los valores **altos**. Negativa, cola hacia los **bajos**.',
          '**Curtosis**: 0, como una campana. Positiva, un pico alto y **más valores extremos**. Negativa, más aplanada.',
          'Son un resumen para cuando tienes 40 columnas y no puedes mirar 40 histogramas. Con una sola, mira el gráfico.',
          'SciPy es una librería de cálculo científico. De ella solo usamos estas dos funciones.',
        ],
        minireto: {
          pregunta: 'Cambia `np.random.normal(50, 10, 2000)` por `np.random.normal(50, 30, 2000)`. La campana se ensancha. ¿Cambian su asimetría y su curtosis?',
          respuesta: 'No: siguen siendo casi 0. Miden la **forma**, no el ancho. Del ancho se encarga la desviación estándar.',
        },
      },
      {
        titulo: 'Que sea un número no quiere decir que se pueda sumar',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "codigo_postal": [8001, 28004, 8001, 41002, 8001, 28004],
    "talla": ["M", "S", "M", "L", "S", "M"],
    "devuelto": [0, 1, 0, 0, 1, 0],
    "importe": [35.0, 20.5, 42.0, 38.5, 19.0, 45.0]
})
print(pedidos.dtypes)

print("Código postal más habitual:", pedidos["codigo_postal"].mode()[0])
print("Parte de devoluciones:", round(pedidos["devuelto"].mean() * 100, 1), "%")

tallas = pedidos["talla"].value_counts(normalize=True)
print(tallas.loc[["S", "M", "L"]].round(2))`,
        comentarios: [
          'El código postal es un número por fuera y un **nombre** por dentro. Su media (20.169) no es ningún sitio: se usa la moda.',
          'Con ceros y unos, la media es la parte de unos: 2 de 6 pedidos se devuelven.',
          '`normalize=True` da la parte de cada talla en vez de cuántas hay.',
          'La talla es **ordinal**: `value_counts` ordena por cantidad, y con `.loc[["S", "M", "L"]]` las pones en su orden.',
        ],
        minireto: {
          pregunta: 'Muestra `pedidos["codigo_postal"].mean()`. ¿Sale algún error?',
          respuesta: 'Ninguno, y ese es el peligro: sale 20168,8, tan tranquilo. Python no sabe qué significa cada columna. **Tú sí.**',
        },
      },
      {
        titulo: 'De "1.2k" a 1200',
        codigo: `import pandas as pd

videos = pd.DataFrame({
    "video": ["Receta", "Viaje", "Reseña", "Directo"],
    "visitas": ["950", "1.2k", "15k", "87"]
})
print("El máximo, en texto:", videos["visitas"].max())

# 1. ¿Cuáles llevan la k? Hay que apuntarlo ANTES de quitarla
videos["es_k"] = videos["visitas"].str.contains("k")

# 2. Fuera la k, y a número
videos["visitas"] = videos["visitas"].str.replace("k", "").astype(float)

# 3. Solo esas filas, por 1000
videos.loc[videos["es_k"], "visitas"] *= 1000

print(videos)
print("El máximo, en número:", videos["visitas"].max())`,
        comentarios: [
          'Como textos, se ordenan **letra a letra**: "950" va detrás de "87" y de "15k" porque empieza por 9. El máximo sale mal, y sin avisar.',
          '`.str.replace(viejo, nuevo)` cambia un trozo en todas las filas. Con `""` lo borra.',
          '`.astype(float)` convierte la columna entera. Si queda una sola letra, da error.',
          '`*= 1000` es "multiplica lo que hay por 1000 y guárdalo". Con `loc`, solo en las filas elegidas.',
        ],
        minireto: {
          pregunta: 'Cambia el orden: pon el paso 2 antes que el 1, quitando el `.astype(float)`. ¿Cuántas filas salen con `es_k` a `True`?',
          respuesta: 'Ninguna: cuando preguntas por la "k", **ya la has borrado**. Y no salta ningún error.',
        },
      },
      {
        titulo: 'De texto a fecha, para poder restar',
        codigo: `import pandas as pd
from datetime import datetime

# Una sola fecha: el texto y cómo está escrito
print(datetime.strptime("March 2, 2026", "%B %d, %Y"))
print(datetime.strptime("2026/12/03 15:30", "%Y/%m/%d %H:%M"))

obras = pd.DataFrame({
    "obra": ["Cocina", "Baño", "Fachada"],
    "inicio": ["02/03/2026", "16/03/2026", "07/04/2026"],
    "fin": ["20/03/2026", "25/03/2026", "19/06/2026"]
})

# Toda la columna, con una list comprehension
obras["inicio"] = [datetime.strptime(t, "%d/%m/%Y") for t in obras["inicio"]]
obras["fin"] = [datetime.strptime(t, "%d/%m/%Y") for t in obras["fin"]]
print(obras.dtypes)

obras["dias"] = (obras["fin"] - obras["inicio"]).dt.days
print(obras[["obra", "dias"]])`,
        comentarios: [
          '`%d` es el día, `%m` el mes en número, `%B` el mes en letras (en inglés), `%Y` el año con cuatro cifras, `%H` la hora y `%M` los minutos.',
          'Lo demás se copia igual que en el texto: las barras, la coma, los espacios y los dos puntos.',
          'Al restar dos columnas de fechas salen duraciones, y con `.dt.days` te quedas con los días.',
          'Cuidado con el orden: "02/03/2026" es el 2 de marzo aquí y el 3 de febrero en Estados Unidos.',
        ],
        minireto: {
          pregunta: 'En la columna `inicio`, cambia el formato por `"%m/%d/%Y"`. ¿Qué fila hace saltar el error?',
          respuesta: 'La del baño: busca el mes 16 y no existe. La cocina, en cambio, se habría leído como 3 de febrero **sin protestar**.',
        },
      },
    ],
    erroresTipicos: [
      'Dar la media sola. Al lado va siempre algo que diga cuánto varían los datos: la desviación, o Q1 y Q3.',
      'Calcular con una columna de texto. `max()` y `min()` no dan error: ordenan **letra a letra**, y "9" gana a "100".',
      'Escribir el percentil como `quantile(90)`. Va entre 0 y 1: `quantile(0.90)`.',
      'Que `skew` o `kurtosis` den `nan`: la columna tiene algún hueco. Quítalos antes con `dropna()`.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Tienes una panadería y tu harina llega por mensajero. Si se retrasa, ese día no hay pan. Solo puedes guardar harina para **7 días**, así que, entre pedido y entrega, no puede pasar más de una semana. Esto es lo que han tardado dos proveedores en sus últimas 50 entregas, en días:\n• **Molinos Sur**: media 4 · desviación 3,1 · mínimo 1 · máximo 13\n• **Harinas Vega**: media 5 · desviación 0,6 · mínimo 4 · máximo 6\n¿Con cuál te quedas?',
      opciones: [
        { texto: 'Harinas Vega: tarda un día más de media, pero nunca ha pasado de 6', porque: 'Lo que te hace daño no es esperar un día más, es **no saber** cuándo llega. Con una desviación de 0,6 puedes planificar. Con 3,1 hay entregas de 1 día y de 13, y la de 13 te deja sin pan casi una semana.' },
        { texto: 'Molinos Sur: su media es más baja', porque: 'De media es más rápido, sí. Pero su máximo es 13 días y tu almacén aguanta 7. La media esconde justo las entregas que te cierran la tienda.' },
        { texto: 'Molinos Sur: su mínimo es de 1 día', porque: 'Una entrega de 1 día está muy bien, pero no te sirve de nada si no sabes cuándo va a tocar. Para esta decisión, lo que manda es el **máximo**.' },
        { texto: 'Da igual: un día de diferencia no es nada', porque: 'En la media, casi nada. En la desviación, uno varía cinco veces más que el otro, y ese es el dato que importa cuando hay un límite que no puedes pasar.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una compañera ha preparado cuatro frases para el informe de una tienda online, usando esta tabla. Todas salen de una cuenta que Python hace **sin dar error**. ¿Cuál es la única que se puede poner en el informe?',
      codigo: `import pandas as pd

clientes = pd.DataFrame({
    "id_cliente": [1040, 1041, 1042, 1043],
    "codigo_postal": [8001, 28004, 41002, 8001],
    "gasto": ["95", "120", "310", "80"],
    "repite": [1, 0, 1, 1]
})

print(clientes["repite"].mean())
print(clientes["codigo_postal"].mean())
print(clientes["gasto"].max())
print(clientes["id_cliente"].std())`,
      opciones: [
        { texto: '"El 75 % de los clientes repite"', porque: '`repite` es **binaria**: con ceros y unos, la media es la parte de unos. Tres de cuatro, 0,75.' },
        { texto: '"El código postal medio es el 21.252"', porque: 'La cuenta sale, pero un código postal es el **nombre** de una zona escrito con cifras. La media de dos zonas no es otra zona. Aquí se usa la moda: el 8001.' },
        { texto: '"El cliente que más gasta se ha dejado 95 €"', porque: 'Mira las comillas: `gasto` es **texto**. El máximo se busca letra a letra, y "95" gana a "310" porque empieza por 9. El de verdad es 310.' },
        { texto: '"Los clientes varían 1,3 entre sí"', porque: 'Es la desviación de `id_cliente`, que solo es un número de orden. Dice que los identificadores van seguidos, nada sobre los clientes.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una pizzería quiere anunciar: **"En 30 minutos, o te sale gratis"**. El dueño lo ha mirado: "De media tardamos 30 justos, así que no hay riesgo". Cada pizza regalada le cuesta 12 €, y sirve unas 1.000 al mes. Tienes los minutos de 20 pedidos. (Datos inventados.)',
      enunciado: 'Completa los huecos: el centro (**media** y **mediana**), cuánto varían los tiempos (**desviación**), el **percentil 90** y qué parte de los pedidos pasa **de más** de 30 minutos.',
      plantilla: `import pandas as pd

pedidos = pd.DataFrame({
    "minutos": [24, 31, 20, 42, 27, 22, 35, 29, 18, 46,
                25, 33, 21, 28, 39, 23, 30, 44, 26, 37]
})
minutos = pedidos["minutos"]

print("Media:", minutos.[[mean]]())
print("Mediana:", minutos.[[median]]())
print("Desviación:", round(minutos.[[std]](), 1))

p90 = minutos.[[quantile]]([[0.90]])
print("Percentil 90:", round(p90, 1))

gratis = (minutos [[>]] 30).mean() * 100
print("Saldrían gratis:", gratis, "%")`,
      solucion: `import pandas as pd

pedidos = pd.DataFrame({
    "minutos": [24, 31, 20, 42, 27, 22, 35, 29, 18, 46,
                25, 33, 21, 28, 39, 23, 30, 44, 26, 37]
})
minutos = pedidos["minutos"]

print("Media:", minutos.mean())
print("Mediana:", minutos.median())
print("Desviación:", round(minutos.std(), 1))

p90 = minutos.quantile(0.90)
print("Percentil 90:", round(p90, 1))

gratis = (minutos > 30).mean() * 100
print("Saldrían gratis:", gratis, "%")`,
      salida: `Media: 30.0
Mediana: 28.5
Desviación: 8.2
Percentil 90: 42.2
Saldrían gratis: 40.0 %`,
      pistas: [
        'Los tres primeros son los nombres en inglés, y todos están en "La estructura". Para el percentil hacen falta dos cosas: el método y el número, que va entre 0 y 1. Un pedido de 30 minutos justos llega a tiempo.',
        '`mean`, `median`, `std`. El percentil 90 es `quantile(0.90)`. Y "más de 30" es `>`, sin el igual.',
      ],
      explicacion: [
        ['print("Desviación:", round(minutos.std(), 1))', 'Un pedido cualquiera se aleja unos 8 minutos de la media. Prometer justo la media es prometer demasiado.'],
        ['p90 = minutos.quantile(0.90)', '9 de cada 10 pedidos llegan antes de este tiempo. Los plazos se prometen con esto, no con la media.'],
        ['gratis = (minutos > 30).mean() * 100', 'La comparación da `True` o `False` por pedido, y la media de eso es la parte de `True`. Por 100, el porcentaje.'],
      ],
      errores: [
        'Firmar el anuncio: que la media sea 30 quiere decir que muchos pedidos **pasan** de 30. Son el 40 %: unas 400 pizzas al mes, 4.800 € regalados.',
        'Descartar la idea entera: con "En 45 minutos, o gratis" solo fallaría 1 de estos 20 pedidos. Serían unos 600 € al mes, que como publicidad puede salir a cuenta.',
        'Darlo por seguro con 20 pedidos: si son todos de martes, el sábado será otra cosa. Antes de imprimir los carteles, repite la cuenta con un mes entero.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'El equipo de atención al cliente cobra un **plus de 200 € por persona** si tarda 30 minutos o menos, de media, en contestar. Este mes el programa dice 468 minutos y Recursos Humanos ya ha escrito el correo: "Este mes no hay plus". El equipo jura que ha ido como siempre. (Datos inventados.)',
      enunciado: 'Un aviso se cierra solo a las 8 horas, así que **por encima de 480 minutos es imposible**, y por debajo de 0 también. Haz lo siguiente:\n• Guarda en `media_antes` y `mediana_antes` las de `minutos`, con un decimal. Muéstralas.\n• Con `loc`, cambia por un hueco (`np.nan`) los tiempos imposibles de `avisos`.\n• Guarda en `quitados` cuántos huecos hay ahora.\n• Guarda en `media` y `mediana` las nuevas, con un decimal, y muéstralo todo como en la salida.',
      codigoInicial: `import pandas as pd
import numpy as np

avisos = pd.DataFrame({
    "aviso": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "A12"],
    "minutos": [22, 18, 35, 27, 5400, 24, 31, 19, -35, 26, 29, 21]
})
`,
      salida: `Antes: media 468.1 y mediana 25.0
Tiempos imposibles: 2
Después: media 25.2 y mediana 25.0`,
      solucion: `import pandas as pd
import numpy as np

avisos = pd.DataFrame({
    "aviso": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "A12"],
    "minutos": [22, 18, 35, 27, 5400, 24, 31, 19, -35, 26, 29, 21]
})

media_antes = round(avisos["minutos"].mean(), 1)
mediana_antes = round(avisos["minutos"].median(), 1)
print("Antes: media", media_antes, "y mediana", mediana_antes)

avisos.loc[(avisos["minutos"] > 480) | (avisos["minutos"] < 0), "minutos"] = np.nan
quitados = avisos["minutos"].isnull().sum()

media = round(avisos["minutos"].mean(), 1)
mediana = round(avisos["minutos"].median(), 1)
print("Tiempos imposibles:", quitados)
print("Después: media", media, "y mediana", mediana)`,
      tambienValen: [
        `import pandas as pd
import numpy as np

avisos = pd.DataFrame({
    "aviso": ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "A12"],
    "minutos": [22, 18, 35, 27, 5400, 24, 31, 19, -35, 26, 29, 21]
})
def centro(columna):
    return round(columna.mean(), 1), round(columna.median(), 1)
media_antes, mediana_antes = centro(avisos["minutos"])
print(f"Antes: media {media_antes} y mediana {mediana_antes}")
avisos.loc[avisos["minutos"] > 480, "minutos"] = np.nan
avisos.loc[avisos["minutos"] < 0, "minutos"] = np.nan
quitados = avisos.minutos.isna().sum()
media, mediana = centro(avisos["minutos"])
print(f"Tiempos imposibles: {quitados}")
print(f"Después: media {media} y mediana {mediana}")`,
      ],
      pruebas: [
        ['media_antes == 468.1 and mediana_antes == 25', '`media_antes` tendría que valer 468.1 y `mediana_antes`, 25.0. Calcúlalas **antes** de cambiar nada.'],
        ['avisos.shape[0] == 12', 'En `avisos` tienen que seguir las 12 filas: se cambia el tiempo por un hueco, no se borra el aviso.'],
        ["avisos['minutos'].max() <= 480", 'El 5400 sigue en la tabla. La forma es `avisos.loc[condición, "minutos"] = np.nan`.'],
        ["avisos['minutos'].min() >= 0", 'El −35 sigue en la tabla: un tiempo negativo tampoco puede existir. Las dos condiciones se juntan con `|` (una **o** la otra), cada una entre paréntesis.'],
        ["avisos['aviso'].isnull().sum() == 0", 'Has puesto huecos también en `aviso`. Después de la condición, tras la coma, va el nombre de la columna que cambias: `"minutos"`.'],
        ['quitados == 2', '`quitados` tendría que valer 2: `avisos["minutos"].isnull().sum()`, después del cambio.'],
        ['media == 25.2 and mediana == 25', '`media` tendría que valer 25.2 y `mediana`, 25.0, ya sin los dos tiempos imposibles.'],
      ],
      pistas: [
        'Es el segundo ejemplo de la explicación, con dos límites en vez de uno. ¿Un tiempo imposible cumple las dos condiciones a la vez, o le basta con una?',
        '`avisos.loc[(avisos["minutos"] > 480) | (avisos["minutos"] < 0), "minutos"] = np.nan`. Los huecos: `avisos["minutos"].isnull().sum()`. Y después repites la media y la mediana.',
      ],
      explicacion: [
        ['media_antes = round(avisos["minutos"].mean(), 1)', 'La cuenta de Recursos Humanos: 468,1. La mediana, al lado, dice 25. Cuando se llevan tanto, hay que mirar los datos.'],
        ['avisos.loc[(avisos["minutos"] > 480) | (avisos["minutos"] < 0), "minutos"] = np.nan', '`|` es "o": fuera los que pasan de 8 horas y los negativos. El aviso se queda, solo se borra su tiempo.'],
        ['quitados = avisos["minutos"].isnull().sum()', 'Cuántos datos has tocado. Eso se cuenta siempre en el informe.'],
        ['media = round(avisos["minutos"].mean(), 1)', 'La media de los 10 avisos que tienen un tiempo creíble. `mean()` se salta los huecos.'],
      ],
      errores: [
        'Enviar el correo: el equipo tarda **25,2 minutos** y cumple. Dos datos mal guardados de doce iban a dejar sin plus a todo el mundo.',
        'Borrar solo el 5400, que es el que perjudica, y callarte el −35. Los dos son imposibles, y se quitan los dos. Si limpias solo lo que te conviene, ya no es limpiar.',
        'Quitar también el 35 porque "es alto": es un tiempo posible. Aquí solo se va lo que **no puede existir**, y el límite de 480 sale de una norma del programa, no de tu opinión.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Tu academia subió un curso a Coursera y tiene **2.000 opiniones**. El director ha leído que la media de la plataforma son casi 8.000: "Estamos cuatro veces por debajo. Es un fracaso, lo retiramos". Antes de borrar el trabajo de un año, mira cómo se reparten las opiniones.',
      enunciado: 'La columna `reviewcount` es **texto**: unas veces pone `"188"` y otras, `"16.4k"`. `cursos` ya está sin repetidos. Haz lo siguiente:\n• Crea `es_k`: `True` si lleva una `k`. Con `.str.contains("k", na=False)`, los huecos cuentan como `False`.\n• Crea `opiniones`: ese texto sin la `k`, convertido en número decimal, y **por 1000** en las filas que la llevaban.\n• Guarda en `con_dato` la columna `opiniones` sin huecos, y de ahí saca `media` y `mediana`, sin decimales. Muéstralas.\n• Guarda en `asimetria` la de `con_dato`, con dos decimales, y en `por_debajo`, qué porcentaje tiene **menos** de 2.000 opiniones, con un decimal. Muéstralas.\n• Muestra el nombre del curso (`course`) con más opiniones, guardado en `lider`.\n• Dibuja el **histograma** de `con_dato` con 30 tramos. Ejes: `Opiniones` y `Cursos`. El título, el que tú quieras.',
      archivos: ['coursera.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import skew

cursos = pd.read_csv("coursera.csv").drop_duplicates()
nuestras = 2000
`,
      salida: `Media: 7828 · Mediana: 1900
Asimetría: 6.45
Cursos con menos opiniones que el nuestro: 50.2 %
El que más tiene: Python for Everybody`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import skew

cursos = pd.read_csv("coursera.csv").drop_duplicates()
nuestras = 2000

cursos["es_k"] = cursos["reviewcount"].str.contains("k", na=False)
cursos["opiniones"] = cursos["reviewcount"].str.replace("k", "").astype(float)
cursos.loc[cursos["es_k"], "opiniones"] *= 1000

con_dato = cursos["opiniones"].dropna()
media = round(con_dato.mean())
mediana = round(con_dato.median())
print("Media:", media, "· Mediana:", mediana)

asimetria = round(skew(con_dato), 2)
por_debajo = round((con_dato < nuestras).mean() * 100, 1)
print("Asimetría:", asimetria)
print("Cursos con menos opiniones que el nuestro:", por_debajo, "%")

lider = cursos.loc[cursos["opiniones"].idxmax(), "course"]
print("El que más tiene:", lider)

plt.figure(figsize=(7, 4))
plt.hist(con_dato, bins=30, color="skyblue", edgecolor="black")
plt.title("Casi todos tienen pocas; unos pocos, muchísimas")
plt.xlabel("Opiniones")
plt.ylabel("Cursos")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import skew

cursos = pd.read_csv("coursera.csv").drop_duplicates()
nuestras = 2000
import numpy as np
import seaborn as sns
def a_numero(texto):
    if pd.isna(texto):
        return np.nan
    if "k" in texto:
        return float(texto.replace("k", "")) * 1000
    return float(texto)
cursos["es_k"] = ["k" in str(t) for t in cursos["reviewcount"]]
cursos["opiniones"] = [a_numero(t) for t in cursos["reviewcount"]]
con_dato = cursos[cursos["opiniones"].notnull()]["opiniones"]
media, mediana = int(round(con_dato.mean(), 0)), int(con_dato.median())
print(f"Media: {media} · Mediana: {mediana}")
asimetria = round(float(skew(con_dato)), 2)
por_debajo = round(len(con_dato[con_dato < 2000]) / len(con_dato) * 100, 1)
print("Asimetría:", asimetria)
print(f"Cursos con menos opiniones que el nuestro: {por_debajo} %")
lider = cursos[cursos.opiniones == con_dato.max()]["course"].values[0]
print("El que más tiene:", lider)
sns.histplot(con_dato, bins=30)
plt.title("Estamos en la mitad")
plt.xlabel("Opiniones")
plt.ylabel("Cursos")
plt.show()`,
      ],
      pruebas: [
        ["cursos['es_k'].sum() != 0", '`es_k` es `False` en todas las filas. ¿Has quitado la `k` antes de preguntar por ella? Primero se apunta quién la lleva.'],
        ["cursos['es_k'].sum() == 623", '`es_k` tendría que ser `True` en 623 cursos: `cursos["reviewcount"].str.contains("k", na=False)`.'],
        ["cursos['opiniones'].min() != 1", 'Falta multiplicar por 1000 las que llevaban la `k`: ahora mismo, `"1k"` cuenta como **una** opinión. Es `cursos.loc[cursos["es_k"], "opiniones"] *= 1000`.'],
        ["cursos['opiniones'].min() == 6", 'El curso con menos opiniones tiene 6, y a ti te sale otro número. El × 1000 va **solo** en las filas con `es_k`: `cursos.loc[cursos["es_k"], "opiniones"] *= 1000`.'],
        ["round(float(cursos['opiniones'].max())) == 268600", 'El máximo de `opiniones` tendría que ser 268600.'],
        ['len(con_dato) == 993', '`con_dato` tendría que tener 993 valores: la columna `opiniones` sin los huecos, con `dropna()`.'],
        ['media == 7828 and mediana == 1900', '`media` tendría que valer 7828 y `mediana`, 1900, sin decimales: `round(…)`.'],
        ['asimetria == 6.45', '`asimetria` tendría que valer 6.45: `round(skew(con_dato), 2)`. Si te da `nan`, es que quedan huecos.'],
        ['por_debajo != 44.1', 'Has dividido entre todos los cursos, y de 136 no se sabe cuántas opiniones tienen. Divide entre los que hay en `con_dato`.'],
        ['por_debajo == 50.2', '`por_debajo` tendría que valer 50.2: los de `con_dato` que son **menores** que 2000.'],
        ["lider == 'Python for Everybody'", '`lider` es el **nombre** del curso con más opiniones: con `idxmax()` sabes la fila, y con `loc` sacas su `course`.'],
      ],
      pistas: [
        'Son los tres pasos del ejemplo de las visitas: apuntar quién lleva la `k`, quitarla y convertir, y multiplicar solo esas filas. Para el porcentaje, recuerda que la media de una comparación es la parte de `True`.',
        '`cursos["reviewcount"].str.replace("k", "").astype(float)`, y después `cursos.loc[cursos["es_k"], "opiniones"] *= 1000`. El porcentaje: `(con_dato < nuestras).mean() * 100`. El líder: `cursos.loc[cursos["opiniones"].idxmax(), "course"]`.',
      ],
      explicacion: [
        ['cursos["es_k"] = cursos["reviewcount"].str.contains("k", na=False)', 'Se apunta antes de borrar la `k`. Después ya no se podría saber.'],
        ['cursos.loc[cursos["es_k"], "opiniones"] *= 1000', '16,4 pasa a 16.400. Las que no llevaban `k` se quedan como están.'],
        ['asimetria = round(skew(con_dato), 2)', 'Una campana da 0. Esto es una cola a la derecha **larguísima**: unos pocos cursos se llevan casi todas las opiniones.'],
        ['por_debajo = round((con_dato < nuestras).mean() * 100, 1)', 'Tu posición en la lista. Dice mucho más que compararte con la media.'],
        ['lider = cursos.loc[cursos["opiniones"].idxmax(), "course"]', 'La fila del máximo y, de esa fila, solo el nombre.'],
      ],
      errores: [
        'Retirar el curso: la mediana es de **1.900 opiniones**. Con 2.000 estás justo en la mitad de la plataforma, no a la cola. La media la suben unos pocos gigantes, como Python for Everybody, con 268.600.',
        'Creer que "por encima de la media" es lo normal: aquí solo lo consigue uno de cada cinco cursos. Con tanta asimetría, la media es una meta, no un punto medio.',
        'Rellenar con la media los 136 cursos sin dato: les pondrías 7.828 opiniones a cursos que seguramente no tienen casi ninguna. Si no se sabe, se deja el hueco y se dice.',
        'Quedarte tranquilo: esto dice cómo estás **frente a los demás**, no si el curso gana dinero. Un curso nuevo con 2.000 opiniones no es igual que uno de hace seis años. Falta la fecha.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una embotelladora tiene dos máquinas que llenan botellas de **500 ml**. El cliente devuelve el lote si encuentra botellas por debajo de **490 ml**. La jefa de planta tiene presupuesto para cambiar una: "La A se queda corta, no llega a 500 de media. La B está perfecta. Cambiamos la A". (Datos inventados.)',
      enunciado: 'Compara las dos máquinas:\n• Crea `resumir(columna)`, que **devuelva un diccionario** con cuatro claves: `"media"` y `"desviacion"` (con `.mean()` y `.std()`, a un decimal), `"rango"` (máximo menos mínimo) e `"iqr"` (cuartil 3 menos cuartil 1).\n• Guarda en `ml_a` y `ml_b` los mililitros de cada máquina.\n• Guarda en `tabla` los dos resúmenes juntos: `pd.DataFrame({"A": resumir(ml_a), "B": resumir(ml_b)})`. Muéstrala.\n• Guarda en `cortas_a` y `cortas_b` cuántas botellas de cada una tienen **menos** de 490 ml. Muéstralo.\n• Dibuja un **diagrama de caja** de `ml` por cada `maquina`. Título: `Llenado por máquina`. Ejes: `Máquina` y `Mililitros`.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

botellas = pd.DataFrame({
    "maquina": ["A"] * 15 + ["B"] * 15,
    "ml": [498, 499, 498, 500, 497, 499, 498, 499, 500, 498, 497, 499, 498, 499, 500,
           512, 489, 503, 487, 510, 495, 508, 486, 514, 491, 506, 500, 488, 511, 502]
})
`,
      salida: `                A      B
media       498.6  500.1
desviacion    1.0   10.0
rango         3.0   28.0
iqr           1.0   19.0
Por debajo de 490 ml: 0 de la A y 4 de la B`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

botellas = pd.DataFrame({
    "maquina": ["A"] * 15 + ["B"] * 15,
    "ml": [498, 499, 498, 500, 497, 499, 498, 499, 500, 498, 497, 499, 498, 499, 500,
           512, 489, 503, 487, 510, 495, 508, 486, 514, 491, 506, 500, 488, 511, 502]
})

def resumir(columna):
    """El centro y la dispersión de una columna de números."""
    return {
        "media": round(columna.mean(), 1),
        "desviacion": round(columna.std(), 1),
        "rango": columna.max() - columna.min(),
        "iqr": columna.quantile(0.75) - columna.quantile(0.25)
    }

ml_a = botellas[botellas["maquina"] == "A"]["ml"]
ml_b = botellas[botellas["maquina"] == "B"]["ml"]

tabla = pd.DataFrame({"A": resumir(ml_a), "B": resumir(ml_b)})
print(tabla)

cortas_a = (ml_a < 490).sum()
cortas_b = (ml_b < 490).sum()
print("Por debajo de 490 ml:", cortas_a, "de la A y", cortas_b, "de la B")

plt.figure(figsize=(6, 4))
sns.boxplot(data=botellas, x="maquina", y="ml")
plt.title("Llenado por máquina")
plt.xlabel("Máquina")
plt.ylabel("Mililitros")
plt.show()`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

botellas = pd.DataFrame({
    "maquina": ["A"] * 15 + ["B"] * 15,
    "ml": [498, 499, 498, 500, 497, 499, 498, 499, 500, 498, 497, 499, 498, 499, 500,
           512, 489, 503, 487, 510, 495, 508, 486, 514, 491, 506, 500, 488, 511, 502]
})
def resumir(columna):
    d = columna.describe()
    resumen = {}
    resumen["media"] = round(d["mean"], 1)
    resumen["desviacion"] = round(d["std"], 1)
    resumen["rango"] = d["max"] - d["min"]
    resumen["iqr"] = d["75%"] - d["25%"]
    return resumen
ml_a = botellas.loc[botellas.maquina == "A", "ml"]
ml_b = botellas.loc[botellas.maquina == "B", "ml"]
tabla = pd.DataFrame({"A": resumir(ml_a), "B": resumir(ml_b)})
print(tabla)
cortas_a, cortas_b = len(ml_a[ml_a < 490]), len(ml_b[ml_b < 490])
print(f"Por debajo de 490 ml: {cortas_a} de la A y {cortas_b} de la B")
plt.boxplot([ml_a, ml_b], tick_labels=["A", "B"])
plt.title("Llenado por máquina")
plt.xlabel("Máquina")
plt.ylabel("Mililitros")
plt.show()`,
      ],
      pruebas: [
        ["set(resumir(ml_a)) == {'media', 'desviacion', 'rango', 'iqr'}", '`resumir` tendría que devolver un diccionario con cuatro claves: `"media"`, `"desviacion"`, `"rango"` e `"iqr"`, escritas así.'],
        ['len(ml_a) == 15 and len(ml_b) == 15', '`ml_a` y `ml_b` tendrían que tener 15 números cada una: `botellas[botellas["maquina"] == "A"]["ml"]`.'],
        ["resumir(pd.Series([0, 10, 20, 30, 40]))['media'] == 20", 'Con otros números, la media no sale bien. Dentro de la función usa `columna`, lo que recibe, y no `botellas`.'],
        ["resumir(pd.Series([0, 10, 20, 30, 40]))['rango'] == 40", 'El `rango` es el máximo menos el mínimo de `columna`: un solo número.'],
        ["resumir(pd.Series([0, 10, 20, 30, 40]))['iqr'] == 20", 'El `iqr` es `columna.quantile(0.75) - columna.quantile(0.25)`.'],
        ["resumir(pd.Series([0, 10, 20, 30, 40]))['desviacion'] != 14.1", 'Has usado `np.std`, que divide de otra forma y da un poco menos. Aquí se pide la de pandas: `columna.std()`.'],
        ["resumir(pd.Series([0, 10, 20, 30, 40]))['desviacion'] == 15.8", 'La `desviacion` es `round(columna.std(), 1)`.'],
        ["list(tabla.columns) == ['A', 'B'] and float(tabla.loc['media', 'A']) == 498.6", '`tabla` tendría que tener una columna por máquina, `A` y `B`, y una fila por cada clave.'],
        ['cortas_a == 0 and cortas_b == 4', '`cortas_a` tendría que valer 0 y `cortas_b`, 4: las botellas con **menos** de 490 ml, no cuánto miden.'],
      ],
      pistas: [
        'La función recibe una columna de números y no sabe nada de máquinas: por eso sirve para las dos. Escribe primero el diccionario con las cuatro cuentas y, cuando funcione, llámala dos veces.',
        '`return {"media": round(columna.mean(), 1), "desviacion": round(columna.std(), 1), …}`. El IQR: `columna.quantile(0.75) - columna.quantile(0.25)`. Las cortas: `(ml_a < 490).sum()`.',
      ],
      explicacion: [
        ['        "desviacion": round(columna.std(), 1),', 'La A se mueve 1 ml arriba o abajo. La B, unos 10.'],
        ['        "iqr": columna.quantile(0.75) - columna.quantile(0.25)', 'Lo que ocupa la mitad central de las botellas: lo mismo que mide la caja del gráfico.'],
        ['tabla = pd.DataFrame({"A": resumir(ml_a), "B": resumir(ml_b)})', 'Cada diccionario se convierte en una columna, y sus claves, en los nombres de las filas.'],
        ['cortas_b = (ml_b < 490).sum()', 'La pregunta del cliente, tal cual. La media de la B no la contesta.'],
      ],
      errores: [
        'Cambiar la A: es la **buena**. Se queda corta 1,4 ml, pero siempre igual, y ninguna botella baja de 490. Eso se arregla girando un ajuste, gratis.',
        'Dar por buena la B porque su media es 500,1: llega ahí mezclando botellas de 486 con otras de 514. **4 de 15** están por debajo del límite, y el lote vuelve.',
        'Subir el ajuste de la B "para que no falle ninguna": tendrías que echar al menos 4 ml más en todas. Regalas producto en cada botella y sigue igual de descontrolada. Primero, que un técnico mire por qué varía tanto.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una fundación guarda **200.000 €** en un fondo y paga con él las nóminas de cada mes. Si un mes pierde más de **12.000 €**, no puede pagar. El banco le ofrece dos fondos: "Son iguales. Los dos ganan un 0,5 % de media al mes y los dos tienen la misma desviación, un 2 %. Elija el que quiera". (Datos inventados.)',
      enunciado: 'Cada fila es un mes, con lo que ganó o perdió cada fondo, en %. Haz lo siguiente:\n• Guarda en `resumen` la media (`mean`), la desviación (`std`) y el mínimo (`min`) de las dos columnas de `columnas`, con dos decimales. Muéstralo.\n• Guarda en `curtosis_a` y `curtosis_b` la de cada fondo, con `kurtosis` de SciPy y dos decimales. Muéstralas.\n• Guarda en `perdida_a` y `perdida_b` cuántos **euros** habría perdido la fundación en el peor mes de cada fondo, en positivo y sin decimales. Muéstralas.\n• Dibuja los dos **histogramas** en la misma hoja, con 25 tramos y la misma escala abajo (`sharex=True`). Títulos: `Fondo A` y `Fondo B`. Ejes: `Resultado del mes (%)` y `Meses`.',
      archivos: ['fondos.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import kurtosis

fondos = pd.read_csv("fondos.csv")
columnas = ["fondo_a", "fondo_b"]
dinero = 200000
`,
      salida: `      fondo_a  fondo_b
mean      0.5     0.50
std       2.0     2.00
min      -5.0    -9.18
Curtosis · A: -0.25 · B: 11.27
Peor mes · A: 10000 € · B: 18360 €`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import kurtosis

fondos = pd.read_csv("fondos.csv")
columnas = ["fondo_a", "fondo_b"]
dinero = 200000

resumen = fondos[columnas].agg(["mean", "std", "min"]).round(2)
print(resumen)

curtosis_a = round(kurtosis(fondos["fondo_a"]), 2)
curtosis_b = round(kurtosis(fondos["fondo_b"]), 2)
print("Curtosis · A:", curtosis_a, "· B:", curtosis_b)

perdida_a = round(-fondos["fondo_a"].min() / 100 * dinero)
perdida_b = round(-fondos["fondo_b"].min() / 100 * dinero)
print("Peor mes · A:", perdida_a, "€ · B:", perdida_b, "€")

fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharex=True)
axes[0].hist(fondos["fondo_a"], bins=25, color="skyblue", edgecolor="black")
axes[0].set_title("Fondo A")
axes[1].hist(fondos["fondo_b"], bins=25, color="orange", edgecolor="black")
axes[1].set_title("Fondo B")
for ax in axes:
    ax.set_xlabel("Resultado del mes (%)")
    ax.set_ylabel("Meses")
plt.show()`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
from scipy.stats import kurtosis

fondos = pd.read_csv("fondos.csv")
columnas = ["fondo_a", "fondo_b"]
dinero = 200000
import seaborn as sns
resumen = fondos[columnas].describe().loc[["mean", "std", "min"]].round(2)
print(resumen)
curtosis_a, curtosis_b = [round(float(kurtosis(fondos[c])), 2) for c in columnas]
print(f"Curtosis · A: {curtosis_a} · B: {curtosis_b}")
perdida_a = int(round(abs(dinero * fondos.fondo_a.min() / 100), 0))
perdida_b = int(round(abs(dinero * fondos.fondo_b.min() / 100), 0))
print(f"Peor mes · A: {perdida_a} € · B: {perdida_b} €")
plt.figure(figsize=(11, 4))
for i, c in enumerate(columnas):
    plt.subplot(1, 2, i + 1)
    sns.histplot(fondos[c], bins=25)
    plt.xlim(-10, 10)
    plt.title(["Fondo A", "Fondo B"][i])
    plt.xlabel("Resultado del mes (%)")
    plt.ylabel("Meses")
plt.show()`,
      ],
      pruebas: [
        ["list(resumen.index) == ['mean', 'std', 'min'] and list(resumen.columns) == columnas", '`resumen` tendría que tener tres filas (`mean`, `std` y `min`) y dos columnas: `fondos[columnas].agg(["mean", "std", "min"])`.'],
        ["float(resumen.loc['min', 'fondo_b']) == -9.18", 'El mínimo del fondo B tendría que ser −9.18.'],
        ['curtosis_b != round(fondos["fondo_b"].kurt(), 2)', 'Has usado el `.kurt()` de pandas, que tiene otra fórmula y da un poco más. Aquí se pide la de SciPy: `kurtosis(fondos["fondo_b"])`.'],
        ['curtosis_a == -0.25 and curtosis_b == 11.27', '`curtosis_a` tendría que valer -0.25 y `curtosis_b`, 11.27: `round(kurtosis(fondos["fondo_a"]), 2)`, y lo mismo con el otro.'],
        ['perdida_a != 1000000 and perdida_b != 1836000', 'Los datos están en %: un −5 es un 5 %, así que hay que dividir entre 100 antes de multiplicar por el dinero.'],
        ['perdida_a > 0 and perdida_b > 0', 'Las pérdidas se piden en **positivo**: pon un `-` delante del mínimo, o usa `abs()`.'],
        ['perdida_a == 10000 and perdida_b == 18360', '`perdida_a` tendría que valer 10000 y `perdida_b`, 18360: el mínimo de cada fondo, entre 100, por `dinero`.'],
        ['_g(0).lim_x == _g(1).lim_x', 'Los dos histogramas tienen escalas distintas, y así parecen igual de anchos. Añade `sharex=True` en `plt.subplots`.'],
      ],
      pistas: [
        'El banco no miente: la media y la desviación son iguales. Lo que cambia es la forma, y para verla tienes la curtosis, el mínimo y el histograma. Un −5 en la tabla quiere decir "perdió un 5 %".',
        '`fondos[columnas].agg(["mean", "std", "min"]).round(2)`. La pérdida: `round(-fondos["fondo_a"].min() / 100 * dinero)`. Los huecos: `fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharex=True)` y `axes[0].hist(fondos["fondo_a"], bins=25)`.',
      ],
      explicacion: [
        ['resumen = fondos[columnas].agg(["mean", "std", "min"]).round(2)', 'Las dos primeras filas son idénticas: eso es lo que enseña el banco. La tercera ya no.'],
        ['curtosis_b = round(kurtosis(fondos["fondo_b"]), 2)', 'Una campana da 0. Un 11 avisa de que hay meses **mucho** más extremos de lo que hace pensar la desviación.'],
        ['perdida_b = round(-fondos["fondo_b"].min() / 100 * dinero)', 'De porcentaje a euros: así lo entiende quien tiene que decidir.'],
        ['fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharex=True)', 'Con la misma escala se ve: el B es una aguja con unos pocos meses sueltos muy lejos.'],
      ],
      errores: [
        'Elegir a cara o cruz: en su peor mes, el A pierde 10.000 € y la fundación paga. El B pierde **18.360 €**, y ese mes no hay nóminas. Para ellos, el A.',
        'Decir que el B es "más arriesgado siempre": la mayoría de los meses es más **tranquilo** que el A, se mueve menos de un punto. Por eso engaña: pasan años sin un susto. Alguien que no toque el dinero en 20 años podría elegir el B.',
        'Creer que en el A es imposible perder más de 10.000 €: es lo peor que ha pasado en 120 meses, no lo peor que puede pasar. Aconséjales guardar aparte un par de meses de nóminas.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un distribuidor de café cobra sus facturas **a 30 días**. El director financiero está tranquilo: "Tardan en pagarnos 30 días de media, justo lo pactado". Pero cada dos por tres falta dinero en la cuenta para pagar a los proveedores. (Datos inventados.)',
      enunciado: 'Las dos fechas son **texto**, y cada una viene de un programa: `emitida` se escribe `"January 12, 2026"` y `cobrada`, `"17/03/2026"` (día, mes y año). Haz lo siguiente:\n• Convierte las dos columnas en fechas, con `datetime.strptime` y una list comprehension.\n• Crea `dias`: los días que pasan desde que se emite hasta que se cobra.\n• Guarda en `media` y `mediana` las de `dias`, con un decimal. Muéstralas.\n• Guarda en `por_cliente` la **mediana** de `dias` de cada cliente, de mayor a menor. Muéstrala.\n• Guarda en `tarde` las filas que pasan de 30 días. Muestra cuántas son.',
      codigoInicial: `import pandas as pd
from datetime import datetime

facturas = pd.DataFrame({
    "cliente": ["Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco",
                "Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco"],
    "emitida": ["January 12, 2026", "January 15, 2026", "January 20, 2026", "February 3, 2026",
                "February 5, 2026", "February 17, 2026", "March 2, 2026", "March 9, 2026",
                "March 16, 2026", "April 7, 2026", "April 13, 2026", "April 21, 2026"],
    "cobrada": ["17/03/2026", "23/01/2026", "03/02/2026", "13/02/2026", "17/04/2026", "28/02/2026",
                "07/05/2026", "18/03/2026", "01/04/2026", "19/04/2026", "27/06/2026", "04/05/2026"]
})
`,
      salida: `Media: 30.8 días · Mediana: 13.5 días
cliente
Hotel Sol       68.5
Librería Eco    13.5
Café Luna        9.5
Name: dias, dtype: float64
Facturas cobradas tarde: 4 de 12`,
      solucion: `import pandas as pd
from datetime import datetime

facturas = pd.DataFrame({
    "cliente": ["Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco",
                "Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco"],
    "emitida": ["January 12, 2026", "January 15, 2026", "January 20, 2026", "February 3, 2026",
                "February 5, 2026", "February 17, 2026", "March 2, 2026", "March 9, 2026",
                "March 16, 2026", "April 7, 2026", "April 13, 2026", "April 21, 2026"],
    "cobrada": ["17/03/2026", "23/01/2026", "03/02/2026", "13/02/2026", "17/04/2026", "28/02/2026",
                "07/05/2026", "18/03/2026", "01/04/2026", "19/04/2026", "27/06/2026", "04/05/2026"]
})

facturas["emitida"] = [datetime.strptime(t, "%B %d, %Y") for t in facturas["emitida"]]
facturas["cobrada"] = [datetime.strptime(t, "%d/%m/%Y") for t in facturas["cobrada"]]
facturas["dias"] = (facturas["cobrada"] - facturas["emitida"]).dt.days

media = round(facturas["dias"].mean(), 1)
mediana = round(facturas["dias"].median(), 1)
print("Media:", media, "días · Mediana:", mediana, "días")

por_cliente = facturas.groupby("cliente")["dias"].median().sort_values(ascending=False)
print(por_cliente)

tarde = facturas[facturas["dias"] > 30]
print("Facturas cobradas tarde:", tarde.shape[0], "de", facturas.shape[0])`,
      tambienValen: [
        `import pandas as pd
from datetime import datetime

facturas = pd.DataFrame({
    "cliente": ["Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco",
                "Hotel Sol", "Café Luna", "Librería Eco", "Café Luna", "Hotel Sol", "Librería Eco"],
    "emitida": ["January 12, 2026", "January 15, 2026", "January 20, 2026", "February 3, 2026",
                "February 5, 2026", "February 17, 2026", "March 2, 2026", "March 9, 2026",
                "March 16, 2026", "April 7, 2026", "April 13, 2026", "April 21, 2026"],
    "cobrada": ["17/03/2026", "23/01/2026", "03/02/2026", "13/02/2026", "17/04/2026", "28/02/2026",
                "07/05/2026", "18/03/2026", "01/04/2026", "19/04/2026", "27/06/2026", "04/05/2026"]
})
facturas["emitida"] = pd.to_datetime(facturas["emitida"], format="%B %d, %Y")
facturas["cobrada"] = pd.to_datetime(facturas["cobrada"], dayfirst=True)
facturas["dias"] = [(c - e).days for e, c in zip(facturas["emitida"], facturas["cobrada"])]
media, mediana = round(facturas["dias"].mean(), 1), facturas["dias"].median()
print(f"Media: {media} días · Mediana: {mediana} días")
por_cliente = facturas.groupby("cliente").dias.median()
por_cliente = por_cliente.sort_values(ascending=False)
print(por_cliente)
tarde = facturas[facturas.dias > 30]
print(f"Facturas cobradas tarde: {len(tarde)} de {len(facturas)}")`,
      ],
      pruebas: [
        ["'datetime' in str(facturas['emitida'].dtype) and 'datetime' in str(facturas['cobrada'].dtype)", '`emitida` y `cobrada` tendrían que quedar como fechas (`datetime`), en la misma columna: `facturas["emitida"] = [datetime.strptime(t, …) for t in facturas["emitida"]]`.'],
        ["facturas['dias'].max() > 0", 'Los días salen en negativo: la resta es la fecha más reciente menos la más antigua, `cobrada - emitida`.'],
        ["list(facturas['dias']) == [64, 8, 14, 10, 71, 11, 66, 9, 16, 12, 75, 13]", '`dias` tendría que empezar por 64, 8, 14… Es `(facturas["cobrada"] - facturas["emitida"]).dt.days`: números, no duraciones.'],
        ['media == 30.8 and mediana == 13.5', '`media` tendría que valer 30.8 y `mediana`, 13.5.'],
        ['[round(float(v), 2) for v in por_cliente] != [69, 13.5, 9.75]', 'En `por_cliente` se pide la **mediana**, y has calculado la media.'],
        ["list(por_cliente.index) == ['Hotel Sol', 'Librería Eco', 'Café Luna']", '`por_cliente` tendría que ir de más días a menos: `sort_values(ascending=False)`.'],
        ['[float(v) for v in por_cliente] == [68.5, 13.5, 9.5]', '`por_cliente` tendría que valer 68.5, 13.5 y 9.5: agrupa por `cliente` y calcula la mediana de `dias`.'],
        ['tarde.shape[0] == 4', '`tarde` tendría que tener 4 filas: las de más de 30 días.'],
      ],
      pistas: [
        'Cada columna necesita **su** formato, porque están escritas de forma distinta. Mira el texto y ve sustituyendo: el mes en letras, el día, la coma, el año. Los códigos están en el último ejemplo de la explicación.',
        '`"January 12, 2026"` es `"%B %d, %Y"`, y `"17/03/2026"`, `"%d/%m/%Y"`. Los días: `(facturas["cobrada"] - facturas["emitida"]).dt.days`. Por cliente: `groupby("cliente")["dias"].median().sort_values(ascending=False)`.',
      ],
      explicacion: [
        ['facturas["emitida"] = [datetime.strptime(t, "%B %d, %Y") for t in facturas["emitida"]]', 'Texto a texto, toda la columna. La coma y los espacios del formato son los mismos que los del texto.'],
        ['facturas["dias"] = (facturas["cobrada"] - facturas["emitida"]).dt.days', 'Con textos no se puede restar; con fechas, sí. `.dt.days` se queda con el número de días.'],
        ['mediana = round(facturas["dias"].median(), 1)', '13,5 frente a los 30,8 de la media. Esa distancia dice que hay dos grupos o una cola.'],
        ['por_cliente = facturas.groupby("cliente")["dias"].median().sort_values(ascending=False)', 'Aquí aparece el motivo: un cliente en 68,5 días y los otros dos, en menos de dos semanas.'],
      ],
      errores: [
        'Seguir tranquilo: **nadie** paga a los 30 días. Café Luna y Librería Eco pagan en unas dos semanas o menos, y Hotel Sol, en más de dos meses. La media cae en medio, donde no hay ninguna factura.',
        'Apretar a todos los clientes por igual: los dos que cumplen de sobra se molestarían. El problema tiene un nombre, y las 4 facturas tardías son **las 4 de Hotel Sol**.',
        'Dejar de venderle al hotel sin mirar cuánto compra: puede ser el mejor cliente. Antes hay más opciones: pedirle una parte por adelantado, un descuento si paga a 30 días o contar con esos 70 al planificar los pagos.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Un gimnasio pierde socios y ha decidido llamarlos **a los 90 días** del alta, para preguntarles si están contentos. Antes quiere comprobar que no llega tarde: ¿cuánto dura un socio de los que se van? Las altas y las bajas se apuntan a mano, y la oficina solo las tramita del día 1 al 12 de cada mes. (Datos inventados.)',
      enunciado: 'Las fechas están escritas como aquí: **día, mes y año**. Hay **dos** errores. Uno salta con un mensaje. Cuando lo arregles, mira la duración mínima: ¿puede alguien darse de baja **antes** de apuntarse?\nCorrígelo para que `dias` sean los días de cada socio y `primer_cuarto`, los días en los que ya se ha ido **uno de cada cuatro**.',
      codigoConError: `import pandas as pd
from datetime import datetime

bajas = pd.DataFrame({
    "alta": ["05/01/2026", "08/01/2026", "12/01/2026", "03/02/2026", "10/02/2026",
             "04/03/2026", "02/02/2026", "09/03/2026", "07/01/2026", "11/01/2026"],
    "baja": ["02/02/2026", "06/02/2026", "10/02/2026", "07/03/2026", "09/04/2026",
             "05/05/2026", "08/05/2026", "11/06/2026", "04/06/2026", "12/08/2026"]
})

formato = "%m/%d/%Y"
bajas["alta"] = [datetime.strptime(t, formato) for t in bajas["alta"]]
bajas["baja"] = [datetime.strptime(t, formato) for t in bajas["baja"]]
bajas["dias"] = (bajas["baja"] - bajas["alta"]).dt.days

primer_cuarto = bajas["dias"].quantile(25)
antes_de_90 = (bajas["dias"] < 90).sum()

print("El que menos duró:", bajas["dias"].min(), "días")
print("Uno de cada cuatro se va antes del día", round(primer_cuarto))
print("Ya no estaban el día 90:", antes_de_90, "de", bajas.shape[0])`,
      solucion: `import pandas as pd
from datetime import datetime

bajas = pd.DataFrame({
    "alta": ["05/01/2026", "08/01/2026", "12/01/2026", "03/02/2026", "10/02/2026",
             "04/03/2026", "02/02/2026", "09/03/2026", "07/01/2026", "11/01/2026"],
    "baja": ["02/02/2026", "06/02/2026", "10/02/2026", "07/03/2026", "09/04/2026",
             "05/05/2026", "08/05/2026", "11/06/2026", "04/06/2026", "12/08/2026"]
})

formato = "%d/%m/%Y"
bajas["alta"] = [datetime.strptime(t, formato) for t in bajas["alta"]]
bajas["baja"] = [datetime.strptime(t, formato) for t in bajas["baja"]]
bajas["dias"] = (bajas["baja"] - bajas["alta"]).dt.days

primer_cuarto = bajas["dias"].quantile(0.25)
antes_de_90 = (bajas["dias"] < 90).sum()

print("El que menos duró:", bajas["dias"].min(), "días")
print("Uno de cada cuatro se va antes del día", round(primer_cuarto))
print("Ya no estaban el día 90:", antes_de_90, "de", bajas.shape[0])`,
      salida: `El que menos duró: 28 días
Uno de cada cuatro se va antes del día 30
Ya no estaban el día 90: 6 de 10`,
      tambienValen: [
        `import pandas as pd
from datetime import datetime

bajas = pd.DataFrame({
    "alta": ["05/01/2026", "08/01/2026", "12/01/2026", "03/02/2026", "10/02/2026",
             "04/03/2026", "02/02/2026", "09/03/2026", "07/01/2026", "11/01/2026"],
    "baja": ["02/02/2026", "06/02/2026", "10/02/2026", "07/03/2026", "09/04/2026",
             "05/05/2026", "08/05/2026", "11/06/2026", "04/06/2026", "12/08/2026"]
})
for columna in ["alta", "baja"]:
    bajas[columna] = pd.to_datetime(bajas[columna], format="%d/%m/%Y")
bajas["dias"] = (bajas["baja"] - bajas["alta"]).dt.days
primer_cuarto = bajas["dias"].describe()["25%"]
antes_de_90 = len(bajas[bajas["dias"] < 90])
print("El que menos duró:", bajas["dias"].min(), "días")
print("Uno de cada cuatro se va antes del día", round(primer_cuarto))
print("Ya no estaban el día 90:", antes_de_90, "de", len(bajas))`,
      ],
      pruebas: [
        ["bajas['dias'].min() >= 0", 'Hay socios que duran días **negativos**: se habrían ido antes de apuntarse. El formato lee primero el mes, y las fechas están escritas con el día delante.'],
        ["list(bajas['dias']) == [28, 29, 29, 32, 58, 62, 95, 94, 148, 213]", '`dias` tendría que empezar por 28, 29, 29, 32… Las dos columnas se leen con día, mes y año: `"%d/%m/%Y"`.'],
        ['primer_cuarto == 29.75', '`primer_cuarto` tendría que valer 29.75: el percentil 25 de `dias`, `quantile(0.25)`.'],
        ['antes_de_90 == 6', '`antes_de_90` tendría que valer 6: los socios que duraron menos de 90 días.'],
      ],
      pistas: [
        'El del mensaje: los percentiles se escriben entre 0 y 1. Para el otro, coge la primera fila y léela en voz alta: alta el 05/01, baja el 02/02. ¿Qué meses entiende Python con ese formato?',
        'Uno: `quantile(0.25)`. Dos: `formato = "%d/%m/%Y"`. `%d` es el día y `%m`, el mes, y van en el mismo orden que en el texto.',
      ],
      explicacion: [
        ['formato = "%d/%m/%Y"', 'Con el mes delante, "05/01/2026" se leía como 1 de mayo. No daba error porque ningún día pasa de 12: **todos sirven también como mes**.'],
        ['primer_cuarto = bajas["dias"].quantile(0.25)', 'El primer cuartil: a esa altura ya se ha ido uno de cada cuatro.'],
        ['print("El que menos duró:", bajas["dias"].min(), "días")', 'Esta línea ya estaba, y es la que delata el fallo. Mirar el mínimo cuesta un segundo.'],
      ],
      errores: [
        'Mantener la llamada a los 90 días: para entonces ya se han ido **6 de 10**. Uno de cada cuatro no pasa del día 30, justo cuando llega el segundo recibo. Hay que llamar antes, hacia la tercera semana.',
        'Arreglar solo lo que da error: el programa ya funcionaría, y diría que hay socios que duran −88 días. Un código que termina **no es** un código que acierta.',
        'Creer que lo normal es que un socio dure 60 días: aquí solo están los que se han ido. Los que siguen, que son los que más duran, no salen en la tabla.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una cadena de tiendas da cada mes un premio a la que más vende y estudia **cerrar** la que menos. Los datos llegan de un panel que abrevia los miles con una `k`. Según este programa, el premio es para el Barrio y hay que cerrar la Estación. El encargado de la Estación no se lo puede creer. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje, pero hay **dos** errores. Uno está en el orden de los pasos: pregunta por la `k` cuando ya no queda ninguna. El otro está en el tipo de la columna `ventas`: mira qué dice `dtypes`.\nCorrígelo para que `ventas` sean números, en euros, y para que `mejor` y `peor` sean las tiendas que tocan.',
      codigoConError: `import pandas as pd

tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Barrio", "Estación", "Puerto", "Mercado"],
    "ventas": ["15.3k", "9.8k", "950", "12.1k", "8.7k", "720"]
})

tiendas["ventas"] = tiendas["ventas"].str.replace("k", "")
tiendas["es_k"] = tiendas["ventas"].str.contains("k")
tiendas.loc[tiendas["es_k"], "ventas"] *= 1000

print(tiendas.dtypes)

ordenadas = tiendas.sort_values("ventas", ascending=False)
mejor = ordenadas.iloc[0]["tienda"]
peor = ordenadas.iloc[-1]["tienda"]
print("Premio para:", mejor)
print("En estudio para cerrar:", peor)`,
      solucion: `import pandas as pd

tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Barrio", "Estación", "Puerto", "Mercado"],
    "ventas": ["15.3k", "9.8k", "950", "12.1k", "8.7k", "720"]
})

tiendas["es_k"] = tiendas["ventas"].str.contains("k")
tiendas["ventas"] = tiendas["ventas"].str.replace("k", "").astype(float)
tiendas.loc[tiendas["es_k"], "ventas"] *= 1000

print(tiendas.dtypes)

ordenadas = tiendas.sort_values("ventas", ascending=False)
mejor = ordenadas.iloc[0]["tienda"]
peor = ordenadas.iloc[-1]["tienda"]
print("Premio para:", mejor)
print("En estudio para cerrar:", peor)`,
      compararSalida: false,
      tambienValen: [
        `import pandas as pd

tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Barrio", "Estación", "Puerto", "Mercado"],
    "ventas": ["15.3k", "9.8k", "950", "12.1k", "8.7k", "720"]
})
tiendas["ventas"] = [float(v.replace("k", "")) * 1000 if "k" in v else float(v) for v in tiendas["ventas"]]
print(tiendas.dtypes)
mejor = tiendas.loc[tiendas["ventas"].idxmax(), "tienda"]
peor = tiendas.loc[tiendas["ventas"].idxmin(), "tienda"]
print("Premio para:", mejor)
print("En estudio para cerrar:", peor)`,
      ],
      pruebas: [
        ["str(tiendas['ventas'].dtype) in ('float64', 'int64')", '`ventas` sigue siendo texto, y así se ordena **letra a letra**: "950" gana a "15.3" porque empieza por 9. Después de quitar la `k`, añade `.astype(float)`.'],
        ["tiendas['ventas'].max() != 950", 'El Centro cuenta como 15,3 € en vez de 15.300. La columna `es_k` es `False` en todas las filas: se calcula **antes** de quitar la `k`.'],
        ["[round(float(v)) for v in tiendas['ventas']] == [15300, 9800, 950, 12100, 8700, 720]", '`ventas` tendría que ser 15300, 9800, 950, 12100, 8700 y 720. El × 1000 va solo en las que llevaban la `k`.'],
        ["mejor == 'Centro' and peor == 'Mercado'", 'La mejor tendría que ser Centro (15.300 €) y la peor, Mercado (720 €).'],
      ],
      pistas: [
        'Ejecútalo y mira el tipo de `ventas`. ¿Con cuál de estos dos ganaría "950" a "15.3", con números o con letras? Después, sigue el camino de una `k`: ¿en qué línea desaparece y en cuál se busca?',
        'Cambia de sitio las dos primeras líneas: primero `es_k` y después el `replace`. Y termina el `replace` con `.astype(float)`.',
      ],
      explicacion: [
        ['tiendas["es_k"] = tiendas["ventas"].str.contains("k")', 'Sube una línea. Es el mismo código, pero ahora la `k` todavía está.'],
        ['tiendas["ventas"] = tiendas["ventas"].str.replace("k", "").astype(float)', 'Quitar la letra no convierte nada: `"15.3"` seguía siendo un texto. El número lo hace `astype`.'],
        ['tiendas.loc[tiendas["es_k"], "ventas"] *= 1000', 'Esta línea estaba bien, pero no se aplicaba a ninguna fila.'],
      ],
      errores: [
        'Cerrar la Estación: es la **segunda que más vende**, 12.100 €. Y el premio se lo llevaba el Barrio, la segunda que menos. Todo, sin un solo mensaje de error.',
        'Arreglar solo el tipo: con números de verdad, el Barrio (950) seguiría ganando al Centro (15,3). Un resultado "raro" puede tener **dos** causas; vuelve a mirarlo después de cada arreglo.',
        'Cerrar el Mercado porque sale el último: vende menos, pero ¿cuánto gasta? Un puesto pequeño con una persona puede ganar dinero con 720 €. Para cerrar una tienda hacen falta las ventas **y** los costes, y más de un mes.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una academia prepara un curso de analista de datos y solo le queda sitio para **un** módulo más. El coordinador quiere NoSQL, otra forma de guardar datos sin tablas: "**El SQL ya no se lleva**, ahora todo el mundo enseña NoSQL". Tú tienes las habilidades que se trabajan en más de mil cursos de Coursera.',
      enunciado: 'En `skills`, cada curso lleva todas sus habilidades en **un solo texto**, con llaves y comillas: `{" SQL"," Python Programming"}`. Haz lo siguiente:\n• Guarda en `con_skills` la tabla sin las filas con huecos.\n• Quita de la columna `skills` los caracteres `{`, `}` y `"`.\n• Guarda en la lista `todas` todas las habilidades de todos los cursos, una a una y **sin espacios** a los lados.\n• Guarda en `conteo` cuántas veces sale cada una, con `Counter(todas)`. Muestra las 5 primeras: `conteo.most_common(5)` da parejas de nombre y cantidad.\n• Guarda en `de_sql` los nombres **distintos** que contienen `sql`, en mayúsculas o minúsculas, por orden alfabético. Muestra cuántas veces sale cada uno.\n• Guarda en `veces` cuántas veces más sale `SQL` que `NoSQL`, con un decimal. Muéstralo.',
      archivos: ['coursera_skills.csv'],
      codigoInicial: `import pandas as pd
from collections import Counter

cursos = pd.read_csv("coursera_skills.csv")
`,
      salida: `Las 5 que más salen:
- Leadership and Management 357
- Data Analysis 263
- Computer Programming 215
- Strategy 214
- Communication 211
Relacionadas con SQL:
- NoSQL 21
- PostgreSQL 13
- SQL 93
SQL sale 4.4 veces más que NoSQL`,
      solucion: `import pandas as pd
from collections import Counter

cursos = pd.read_csv("coursera_skills.csv")

con_skills = cursos.dropna()
limpias = con_skills["skills"].str.replace("{", "").str.replace("}", "").str.replace('"', "")

todas = []
for texto in limpias:
    for skill in texto.split(","):
        todas.append(skill.strip())

conteo = Counter(todas)
print("Las 5 que más salen:")
for skill, cantidad in conteo.most_common(5):
    print("-", skill, cantidad)

de_sql = sorted([skill for skill in conteo if "sql" in skill.lower()])
print("Relacionadas con SQL:")
for skill in de_sql:
    print("-", skill, conteo[skill])

veces = round(conteo["SQL"] / conteo["NoSQL"], 1)
print("SQL sale", veces, "veces más que NoSQL")`,
      tambienValen: [
        `import pandas as pd
from collections import Counter

cursos = pd.read_csv("coursera_skills.csv")
con_skills = cursos.dropna(subset=["skills"]).copy()
for simbolo in ["{", "}", '"']:
    con_skills["skills"] = con_skills["skills"].str.replace(simbolo, "")
todas = [s.strip() for lista in con_skills["skills"].str.split(",") for s in lista]
conteo = pd.Series(todas).value_counts()
print("Las 5 que más salen:")
for skill in conteo.index[:5]:
    print("-", skill, conteo[skill])
de_sql = sorted(set([s for s in todas if "sql" in s.lower()]))
print("Relacionadas con SQL:")
for s in de_sql:
    print("-", s, conteo[s])
veces = round(conteo["SQL"] / conteo["NoSQL"], 1)
print(f"SQL sale {veces} veces más que NoSQL")`,
      ],
      pruebas: [
        ['con_skills.shape[0] == 1078', '`con_skills` tendría que tener 1078 cursos: los que tienen algo escrito en `skills`.'],
        ['len(todas) != 1078', 'En `todas` hay un texto por curso, y tendría que haber uno **por habilidad**. Parte cada texto por las comas con `split(",")` y recorre los trozos.'],
        ['not any("{" in s or "}" in s or chr(34) in s for s in todas)', 'En `todas` quedan llaves o comillas. Quítalas con un `.str.replace` por cada símbolo; el de las comillas se escribe entre comillas simples: `.str.replace(\'"\', "")`.'],
        ["' SQL' not in todas", 'Las habilidades llevan un espacio delante: `" SQL"` y `"SQL"` contarían como dos distintas. Límpialas una a una con `.strip()`.'],
        ['len(todas) == 12754', '`todas` tendría que tener 12754 habilidades, contando las que se repiten.'],
        ["conteo['Leadership and Management'] == 357", 'En `conteo`, "Leadership and Management" tendría que salir 357 veces: `Counter(todas)`.'],
        ["len(de_sql) != 127", '`de_sql` lleva cada nombre **una sola vez**. Recorre `conteo`, que no repite, en lugar de `todas`.'],
        ["list(de_sql) == ['NoSQL', 'PostgreSQL', 'SQL']", '`de_sql` tendría que ser `["NoSQL", "PostgreSQL", "SQL"]`: los que contienen "sql" al pasarlos a minúsculas con `.lower()`, ordenados con `sorted`.'],
        ['veces == 4.4', '`veces` tendría que valer 4.4: las veces que sale `SQL` entre las que sale `NoSQL`.'],
      ],
      pistas: [
        'Coge un solo curso y piensa qué le harías a mano: quitar símbolos, partir por las comas, limpiar espacios. Eso es un bucle dentro de otro: por cada texto, por cada trozo. Las listas grandes se llenan con `append`.',
        '`con_skills["skills"].str.replace("{", "")`, y dos más detrás. Después, `for texto in limpias:`, y dentro, `for skill in texto.split(","):` con `todas.append(skill.strip())`. Las de SQL: `sorted([s for s in conteo if "sql" in s.lower()])`.',
      ],
      explicacion: [
        ['limpias = con_skills["skills"].str.replace("{", "").str.replace("}", "").str.replace(\'"\', "")', 'Tres limpiezas seguidas, una por símbolo. Los datos originales no se tocan.'],
        ['    for skill in texto.split(","):', 'El bucle de fuera va curso a curso; el de dentro, habilidad a habilidad.'],
        ['conteo = Counter(todas)', '`Counter` recorre la lista y cuenta. Se usa como un diccionario: `conteo["SQL"]`. Con `pd.Series(todas).value_counts()` sale lo mismo.'],
        ['de_sql = sorted([skill for skill in conteo if "sql" in skill.lower()])', 'Al pasarlo a minúsculas encuentra `SQL`, `NoSQL` y `PostgreSQL` con una sola condición.'],
      ],
      errores: [
        'Darle la razón al coordinador: SQL sale en 93 cursos y NoSQL, en **21**. Y PostgreSQL, con 13, también es SQL. Para alguien que empieza de analista, el módulo es SQL.',
        'Mirar solo la lista de las 5 primeras y proponer "liderazgo": gana porque aparecen cursos de **todos** los temas. Tu pregunta era qué poner en un curso de datos, no qué se enseña más en general.',
        'Confundir lo que se **enseña** con lo que se **pide**: esto cuenta cursos, no ofertas de trabajo. Para saber qué buscan las empresas, hay que repetir la cuenta con ofertas de empleo.',
        'Fiarte de los nombres sin mirarlos: entre las habilidades se han colado textos como `(36.9k reviews)` y alguno vacío. Aquí no cambian la conclusión, pero se comprueba.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una empresa traslada a 40 personas a otra ciudad y les va a pagar una **ayuda para el alquiler**. Dirección ha mirado los anuncios: "La media son 1.420 €. Damos eso a todos y cualquiera encuentra un piso normal donde quiera". Son casi 57.000 € al mes. Los anuncios los ha copiado alguien a mano. (Datos inventados.)',
      enunciado: 'En `precio` hay textos como `"1.250 €"`: el punto separa los miles. Haz lo siguiente:\n• Crea `euros`: el precio como número, sin el punto ni ` €`.\n• Cambia por un hueco los precios **por debajo de 300 o por encima de 6000**: son errores al copiar. Guarda en `errores` cuántos hay.\n• Guarda en `media` y `mediana` las de `euros` ya limpio, sin decimales. Muéstralo todo.\n• Crea `cubre(tabla, ayuda)`, que **devuelva** qué porcentaje de los pisos **con precio** cuesta como mucho `ayuda`, con un decimal.\n• Muestra, para cada barrio de `barrios`, cuánto cubre la `ayuda` de 1420.\n• Guarda en `propuesta` el percentil 75 de `euros` de cada barrio (`groupby` y `quantile`). Muéstrala.\n• Dibuja un **diagrama de caja** de `euros` por cada `barrio`. Ejes: `Barrio` y `Alquiler (€)`. El título, el que tú quieras.',
      archivos: ['pisos.csv'],
      codigoInicial: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

pisos = pd.read_csv("pisos.csv")
barrios = ["Centro", "Puerto", "Universidad"]
ayuda = 1420
`,
      salida: `Precios imposibles: 4
Media: 1269 € · Mediana: 1160 €
Centro -> 40.0 %
Puerto -> 95.0 %
Universidad -> 100.0 %
barrio
Centro         1715.0
Puerto         1262.5
Universidad    1010.0
Name: euros, dtype: float64`,
      solucion: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

pisos = pd.read_csv("pisos.csv")
barrios = ["Centro", "Puerto", "Universidad"]
ayuda = 1420

pisos["euros"] = pisos["precio"].str.replace(" €", "").str.replace(".", "").astype(float)
pisos.loc[(pisos["euros"] < 300) | (pisos["euros"] > 6000), "euros"] = np.nan
errores = pisos["euros"].isnull().sum()

media = round(pisos["euros"].mean())
mediana = round(pisos["euros"].median())
print("Precios imposibles:", errores)
print("Media:", media, "€ · Mediana:", mediana, "€")

def cubre(tabla, ayuda):
    """Qué % de los pisos con precio se puede pagar con esa ayuda."""
    precios = tabla["euros"].dropna()
    return round((precios <= ayuda).mean() * 100, 1)

for barrio in barrios:
    print(barrio, "->", cubre(pisos[pisos["barrio"] == barrio], ayuda), "%")

propuesta = pisos.groupby("barrio")["euros"].quantile(0.75)
print(propuesta)

plt.figure(figsize=(7, 4))
sns.boxplot(data=pisos, x="barrio", y="euros")
plt.title("Una sola ayuda no sirve para tres barrios")
plt.xlabel("Barrio")
plt.ylabel("Alquiler (€)")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

pisos = pd.read_csv("pisos.csv")
barrios = ["Centro", "Puerto", "Universidad"]
ayuda = 1420
pisos["euros"] = [int(p.replace("€", "").replace(".", "").strip()) for p in pisos["precio"]]
pisos["euros"] = [e if 300 <= e <= 6000 else np.nan for e in pisos["euros"]]
errores = pisos.euros.isna().sum()
media, mediana = int(round(pisos["euros"].mean(), 0)), int(pisos["euros"].median())
print(f"Precios imposibles: {errores}")
print(f"Media: {media} € · Mediana: {mediana} €")
def cubre(tabla, ayuda):
    con_precio = tabla[tabla["euros"].notnull()]
    llegan = con_precio[con_precio["euros"] <= ayuda]
    return round(len(llegan) / len(con_precio) * 100, 1)
for b in barrios:
    print(f"{b} -> {cubre(pisos[pisos.barrio == b], ayuda)} %")
propuesta = pisos.groupby("barrio").euros.quantile(0.75)
print(propuesta)
sns.boxplot(data=pisos, x="barrio", y="euros", hue="barrio", order=barrios)
plt.title("Cada barrio, su precio")
plt.xlabel("Barrio")
plt.ylabel("Alquiler (€)")
plt.show()`,
      ],
      pruebas: [
        ["(pisos['euros'] < 10).sum() == 0 and pisos['euros'].count() > 150", 'Los precios salen en miles: el punto de `"1.250 €"` separa los miles, y Python lo lee como un decimal. Quítalo con `.str.replace(".", "")` antes de convertir.'],
        ['pisos.shape[0] == 204', 'En `pisos` tienen que seguir las 204 filas: los precios imposibles se cambian por un hueco, no se borra el anuncio.'],
        ['errores == 4', '`errores` tendría que valer 4: tres precios con un cero de más y uno de 92 €. Son los que están por debajo de 300 **o** por encima de 6000.'],
        ['media != 1420', '`media` todavía cuenta los precios imposibles. Pon los huecos **antes** de calcularla.'],
        ['media == 1269 and mediana == 1160', '`media` tendría que valer 1269 y `mediana`, 1160, sin decimales.'],
        ["cubre(pd.DataFrame({'euros': [500, 600, 700, 800]}), 700) != 50", 'Un piso que cuesta justo lo mismo que la ayuda también se puede pagar: es `<=`.'],
        ["cubre(pd.DataFrame({'euros': [500, 600, 700, 800]}), 700) == 75", 'Con cuatro pisos de 500, 600, 700 y 800 € y una ayuda de 700, `cubre` tendría que dar 75. Dentro usa `tabla` y `ayuda`, lo que recibe la función.'],
        ["cubre(pd.DataFrame({'euros': [500, 900, None, None]}), 700) == 50", 'Los pisos sin precio no cuentan: de esos no se sabe si se pueden pagar. Quítalos dentro de la función, con `dropna()`, antes de calcular el porcentaje.'],
        ["[round(float(v), 1) for v in propuesta] == [1715, 1262.5, 1010]", '`propuesta` tendría que ser 1715 en el Centro, 1262.5 en el Puerto y 1010 en la Universidad: `pisos.groupby("barrio")["euros"].quantile(0.75)`.'],
      ],
      pistas: [
        'Son cuatro trabajos seguidos: convertir, limpiar, comparar y proponer. Todos han salido ya en este tema. La función es corta: se queda con los pisos que tienen precio y mira qué parte cuesta como mucho la ayuda.',
        '`pisos["precio"].str.replace(" €", "").str.replace(".", "").astype(float)`. En `cubre`: `precios = tabla["euros"].dropna()` y `return round((precios <= ayuda).mean() * 100, 1)`. Se llama con cada barrio: `cubre(pisos[pisos["barrio"] == barrio], ayuda)`.',
      ],
      explicacion: [
        ['pisos["euros"] = pisos["precio"].str.replace(" €", "").str.replace(".", "").astype(float)', 'El punto se borra porque aquí separa los miles. Si fuera un decimal, borrarlo sería un desastre: mira siempre unos cuantos valores antes.'],
        ['pisos.loc[(pisos["euros"] < 300) | (pisos["euros"] > 6000), "euros"] = np.nan', 'Fuera 92, 9.100, 11.500 y 15.200 €. Los pisos de 4.500 se quedan: son caros, pero **existen**.'],
        ['    return round((precios <= ayuda).mean() * 100, 1)', 'La parte de pisos a los que llega la ayuda. Esta es la pregunta de verdad, y la media no la contesta.'],
        ['propuesta = pisos.groupby("barrio")["euros"].quantile(0.75)', 'Con esa cantidad, en cada barrio se pueden pagar 3 de cada 4 pisos.'],
      ],
      errores: [
        'Aprobar los 1.420 €: esa media sale de **4 precios mal copiados**. La de verdad es 1.269, y la mediana, 1.160.',
        'Corregir la media y dar 1.269 € a todos: seguiría siendo un número para tres sitios distintos. Con 1.420, en la Universidad se pagan todos los pisos y sobra dinero, y en el Centro, ni la mitad.',
        'Quitar los pisos de lujo del Centro para que "quede mejor": son anuncios reales. Con la mediana y los percentiles no molestan, así que no hace falta tocarlos.',
        'Presentar la ayuda por barrio como la única salida: es más justa, pero anima a irse al barrio caro, que paga la empresa. Otra opción es una sola ayuda, pensada para el barrio donde está la oficina. **Los datos ponen el precio a cada opción; elige dirección.**',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Primero, los tipos: `df.dtypes`. Después, `df.describe()` y un gráfico. Mira `min` y `max`: ¿son posibles?',
      '**Centro**: `mean()`, `median()`, `mode()[0]`. Si la media y la mediana se separan, hay cola o un dato malo.',
      '**Dispersión**: `std()`, `max() - min()`, y el IQR: `quantile(0.75) - quantile(0.25)`.',
      '**Percentil 90**: `quantile(0.90)`. Para prometer plazos y poner límites, mejor que la media.',
      '**Forma**: `skew` (+ cola a la derecha, − a la izquierda) y `kurtosis` (alta: más valores extremos). Sin huecos: `dropna()`.',
      'Dato imposible → hueco: `df.loc[df["x"] > 480, "x"] = np.nan`. Raro pero posible → se queda.',
      'Texto a número: apunta la `k`, `.str.replace("k", "")`, `.astype(float)` y `df.loc[df["es_k"], "x"] *= 1000`.',
      'Texto a fecha: `datetime.strptime(t, "%d/%m/%Y")`. Los días entre dos columnas: `(fin - inicio).dt.days`.',
    ],
    codigo: `import pandas as pd
import numpy as np
from datetime import datetime
from scipy.stats import skew, kurtosis

df = pd.DataFrame({
    "alta": ["05/01/2026", "20/02/2026", "13/03/2026", "02/04/2026"],
    "visitas": ["950", "1.2k", "3k", "870"],
    "minutos": [22, 31, 5400, 27]
})

# 1. ¿De qué tipo es cada columna?
print(df.dtypes)

# 2. De texto a número y a fecha
df["es_k"] = df["visitas"].str.contains("k")
df["visitas"] = df["visitas"].str.replace("k", "").astype(float)
df.loc[df["es_k"], "visitas"] *= 1000
df["alta"] = [datetime.strptime(t, "%d/%m/%Y") for t in df["alta"]]

# 3. Lo imposible, fuera
df.loc[df["minutos"] > 480, "minutos"] = np.nan

# 4. Centro, dispersión y forma
print(df[["visitas", "minutos"]].describe().round(1))
print("Percentil 90:", round(df["visitas"].quantile(0.90)))
print("Asimetría:", round(skew(df["visitas"].dropna()), 2))
print("Curtosis:", round(kurtosis(df["visitas"].dropna()), 2))`,
  },

  test: [
    {
      pregunta: 'Una zapatería puede tener en el escaparate **un solo número** de cada modelo. Tiene la lista de números vendidos el último año: 38, 41, 39, 41, 36, 41, 44… ¿Qué calculas?',
      opciones: [
        'La moda: el número que más se vende',
        'La media: el centro de todas las ventas',
        'El percentil 90: así les vale a casi todos',
        'La desviación estándar',
      ],
      correcta: 0,
      explicacion: 'Un número de zapato funciona como un **nombre**: el que lleva un 41 no se apaña con un 39,7. La media podría dar un número que ni existe. Con un percentil alto tendrías un zapato en el que le baila el pie a casi todo el mundo.',
    },
    {
      pregunta: 'Mil personas han hecho el examen de conducir. La asimetría de las notas es **−1,6**. ¿Qué quiere decir?',
      opciones: [
        'Casi todos sacan buena nota y unos pocos sacan notas muy bajas',
        'Casi todos sacan mala nota y unos pocos sacan notas muy altas',
        'La nota media es negativa',
        'Las notas forman una campana casi perfecta',
      ],
      correcta: 0,
      explicacion: 'El signo dice **hacia dónde va la cola**: negativo, hacia los valores bajos. El montón está arriba, y esos pocos suspensos bajan la media por debajo de la mediana. Una campana daría más o menos 0.',
    },
    {
      pregunta: 'Un transportista quiere prometer un plazo de entrega que cumpla **con 95 de cada 100** clientes. ¿Qué línea se lo da?',
      codigo: true,
      opciones: [
        'envios["dias"].quantile(0.95)',
        'envios["dias"].mean() * 0.95',
        'envios["dias"].quantile(95)',
        'envios["dias"].max() - 5',
      ],
      correcta: 0,
      explicacion: 'El percentil 95 deja por debajo al 95 % de los envíos. Se escribe entre 0 y 1: con `95` salta un error. El 95 % de la media no tiene nada que ver, y daría un plazo que se incumple casi la mitad de las veces.',
    },
    {
      pregunta: 'Has cargado un CSV con los puntos de cada equipo. ¿Qué se muestra, y por qué?',
      codigoPregunta: `import pandas as pd

liga = pd.DataFrame({
    "equipo": ["Lobos", "Osos", "Linces"],
    "puntos": ["9", "85", "120"]
})
print(liga["puntos"].max())`,
      opciones: [
        '`9`: son textos, y se comparan letra a letra',
        '`120`: es el más alto',
        'Un error: no se puede buscar el máximo de unos textos',
        '`85`: es el segundo en la lista',
      ],
      correcta: 0,
      explicacion: 'Las comillas lo cambian todo: `"9"` empieza por 9, `"85"`, por 8, y `"120"`, por 1. Como en un diccionario, manda la primera letra. No da error, así que **mira los tipos antes**: `liga.dtypes`. Se arregla con `.astype(int)`.',
    },
    {
      pregunta: 'En una columna hay fechas como `"2026-07-04 09:15"`: año, mes, día, hora y minutos. ¿Con qué formato las lees?',
      codigo: true,
      opciones: [
        '"%Y-%m-%d %H:%M"',
        '"%Y-%d-%m %H:%M"',
        '"%d/%m/%Y %H:%M"',
        '"%Y-%M-%d %H:%m"',
      ],
      correcta: 0,
      explicacion: '`%m` minúscula es el **mes** y `%M` mayúscula, los **minutos**: es muy fácil cambiarlos. Con el día antes que el mes, esta fecha se leería como 7 de abril y no saltaría ningún error. El que lleva barras sí fallaría: en el texto hay guiones.',
    },
  ],
};
