// Caso real PY-E · Detección de cáncer de mama
// El hilo del caso: una empresa vende a un hospital un programa que "detecta el 100 %" y propone no mirar lo que dé por benigno.
// Revisar el archivo → limpiarlo → qué medidas separan → 30 medidas que son muchas menos → la regla de siempre → un examen para los tres
// → el 100 % de la empresa → ordenar la cola → lo que costaría no mirar → qué decirle a la jefa del laboratorio.
// Datos reales (UCI, CC BY 4.0). muestras_lab.csv es cancer_mama.csv ensuciado a propósito (py notas/hacer_datos_py_caso_e.py),
// y la solución del paso 2 vuelve exactamente a cancer_mama.csv, que es lo que leen los demás pasos.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn', 'sklearn'],
  aviso: 'Las medidas y los diagnósticos son **reales y anónimos** (Breast Cancer Wisconsin, UCI, licencia CC BY 4.0). El hospital, la empresa, los precios y los fallos del archivo del paso 1 son **inventados**. Es un ejercicio para aprender a analizar datos: ningún modelo así sustituye un diagnóstico médico.',

  paraQue: 'Trabajas con los datos de un hospital. Al laboratorio llegan **4.000 muestras** de bultos de mama al año, y el equipo las mira todas al microscopio, por orden de llegada. Una empresa vende un programa que "detecta el **100 %** de los tumores malignos". Y propone algo más: "Lo que el programa dé por benigno, **ya no hace falta que lo miréis**".',

  encargo: {
    quien: 'la **jefa del laboratorio**, que tiene la oferta encima de la mesa.',
    pide: 'saber si se puede fiar del programa, **y para qué**.',
    decision: 'si paga **48.000 € al año**, y si su equipo deja de mirar una parte de las muestras.',
  },

  explicacion: {
    bullets: [
      '**1. Revisa y limpia el archivo** (pasos 1 y 2): 569 muestras de las que ya se sabe el resultado.',
      '**2. Busca qué distingue a un maligno** (pasos 3 y 4): 30 medidas, y muchas dicen lo mismo.',
      '**3. Mide lo que hay ahora** (paso 5): la regla que usa el equipo. Sin eso no sabes si algo mejora.',
      '**4. Examina a todos igual** (pasos 6 y 7): la regla, tu modelo y el "100 %" de la empresa.',
      '**5. Prueba para qué sirve** (pasos 8 y 9): para **ordenar** la cola, o para **no mirar** una parte.',
      '**6. Decide** (paso 10): qué le dices a la jefa.',
      '**La regla de todo el caso:** los dos fallos no valen lo mismo. Una falsa alarma es repetir una prueba. Un maligno que se escapa es una persona que se va a casa tranquila.',
    ],
    operadoresTitulo: 'Qué guarda cada columna',
    operadoresColumnas: ['Columna', 'Qué es', 'Valores'],
    operadores: [
      { op: 'id', significa: 'El código de la muestra.', ejemplo: '842302' },
      { op: 'diagnostico', significa: 'Lo que se supo al final: `M`, maligno; `B`, benigno.', ejemplo: 'M' },
      { op: 'radio, perimetro, area', significa: 'El **tamaño** de los núcleos de las células.', ejemplo: '17.99' },
      { op: 'concavidad, puntos_concavos', significa: 'La **forma**: cuánto se hunde el borde y cuántos "bocados" tiene. Un borde liso es un 0.', ejemplo: '0.1471' },
      { op: 'textura, suavidad…', significa: 'Otras cinco medidas del núcleo y de su borde.', ejemplo: '10.38' },
      { op: '…_media', significa: 'La media de todos los núcleos de la muestra.', ejemplo: 'radio_media' },
      { op: '…_error', significa: 'Cuánto puede bailar esa media.', ejemplo: 'radio_error' },
      { op: '…_peor', significa: 'La media de los **tres núcleos más grandes**.', ejemplo: 'radio_peor' },
    ],
    ejemplos: [
      {
        titulo: 'Comparar medidas que no se parecen',
        codigo: `import pandas as pd

# ¿Qué distingue a un tomate maduro: el peso o el azúcar?
tomates = pd.DataFrame({
    "estado": ["Verde", "Verde", "Verde", "Maduro", "Maduro", "Maduro"],
    "peso": [110, 150, 121, 128, 160, 117],
    "azucar": [2.1, 2.6, 2.4, 4.2, 4.6, 3.9]
})
numeros = tomates[["peso", "azucar"]]
maduros = numeros[tomates["estado"] == "Maduro"]
verdes = numeros[tomates["estado"] == "Verde"]

resta = maduros.mean() - verdes.mean()
print(resta)
print((resta / numeros.std()).round(2))`,
        comentarios: [
          'La resta dice 8 en el peso y 1,9 en el azúcar. Parece que manda el peso, pero son **gramos** contra otra cosa.',
          'Al dividir entre `std()`, la desviación típica, cada resta se mide con "lo que suele variar esa columna". Ahora sí se comparan.',
          'Gana el azúcar: 1,76 frente a 0,41. Todo se hace **columna a columna**, sin ningún bucle.',
        ],
        minireto: {
          pregunta: 'Pasa el peso a kilos: `numeros = tomates[["peso", "azucar"]] / [1000, 1]`. ¿Cambia el último resultado?',
          respuesta: 'No: sigue en **0,41**. La resta es mil veces más pequeña, y la desviación, también. Por eso sirve para comparar.',
        },
      },
      {
        titulo: 'No solo sí o no: cuánta sospecha',
        codigo: `import pandas as pd
from sklearn.tree import DecisionTreeClassifier

# Repartos de otros días: ¿llegaron tarde?
antes = pd.DataFrame({
    "km": [3, 5, 8, 9, 12, 20, 25, 30, 32, 40],
    "tarde": ["No", "No", "No", "Sí", "No", "Sí", "No", "Sí", "Sí", "Sí"]
})
modelo = DecisionTreeClassifier(max_depth=1, random_state=42)
modelo.fit(antes[["km"]], antes["tarde"])

hoy = pd.DataFrame({"llegada": [1, 2, 3, 4], "km": [6, 28, 10, 35]})
print(modelo.classes_)
print(modelo.predict_proba(hoy[["km"]]))

hoy["sospecha"] = modelo.predict_proba(hoy[["km"]])[:, 1]
print(hoy.sort_values(["sospecha", "llegada"], ascending=[False, True]))`,
        comentarios: [
          '`predict` contesta "Sí" o "No". `predict_proba` da un número de 0 a 1 **por cada respuesta**, en el orden de `classes_`: primero "No" y después "Sí".',
          '`[:, 1]` quiere decir "todas las filas, la columna 1": la del "Sí", porque se cuenta desde 0.',
          'El número sale de los ejemplos: en esa casilla del árbol había 7 repartos y 5 llegaron tarde. 5 entre 7 es 0,71.',
          'Hay tres empatados. Al ordenar por **dos** columnas, el empate lo gana quien llegó antes. En `ascending` va un valor por cada columna.',
        ],
        minireto: {
          pregunta: 'Cambia `[:, 1]` por `[:, 0]`. ¿Quién sale ahora el primero?',
          respuesta: 'El de 6 km, con un 1. Has ordenado por la probabilidad del "**No**": la lista está al revés y nada te avisa. Mira siempre `classes_`.',
        },
      },
      {
        titulo: 'Un examen puede salir bien por suerte',
        codigo: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)

notas = []
for semilla in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
    modelo.fit(X_train, y_train)
    notas.append(accuracy_score(y_test, modelo.predict(X_test)) * 100)

print("Peor:", round(np.min(notas), 1))
print("Media:", round(np.mean(notas), 1))
print("Mejor:", round(np.max(notas), 1))`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Cada `random_state` reparte los socios de otra manera. Son 20 exámenes distintos para el **mismo** tipo de modelo.',
          'La nota va del 86,2 al 96,2 %. Quien solo te enseñe una puede haber elegido la que más le gusta.',
          'La que se cuenta es la **media**, y al lado, la peor: es lo que puede pasar un mal mes.',
        ],
        minireto: {
          pregunta: 'Si alguien te dice "mi modelo acierta el 96 %", ¿qué le preguntas?',
          respuesta: '"¿En **cuántos** exámenes, y cuál fue el peor?". Y después: "¿Cuánto acierta quien no usa ningún modelo?".',
        },
      },
    ],
    erroresTipicos: [
      'Mirar solo el **porcentaje de aciertos**. Mezcla los dos fallos, y aquí uno es muchísimo más grave que el otro.',
      'Creerse una nota sin saber **de qué examen** sale, ni de qué grupo: "detecta el 100 %", ¿de los malignos o de los benignos?',
      'Comparar el modelo con la perfección, o con nada. Se compara con **lo que se hace hoy**.',
      'Pasar de "acierta mucho" a "ya no hace falta mirar". Ordenar una lista y tachar gente de ella son dos usos muy distintos.',
    ],
  },

  ejercicios: [
    {
      id: 'e1', nivel: 3, tipo: 'escribir', titulo: 'Un núcleo de otro planeta',
      contexto: 'El laboratorio te pasa las muestras de otros años, con el diagnóstico que se confirmó después. Alguien juntó las hojas a mano. Antes de hablar de modelos, haz la lista de problemas. Una pista de geometría: en algo más o menos redondo, el perímetro es **unas 6 veces el radio**. Si no cuadra, uno de los dos está mal.',
      enunciado: 'El archivo ya está leído en `df`. Solo se mira, no se arregla nada:\n• `repetidas`: cuántas filas repiten otra anterior, idéntica\n• `vacias`: la **lista** de columnas que están vacías en **todas** las filas\n• `escritos`: cuántas filas hay de cada forma de escribir el `diagnostico`\n• `vuelta`: una columna nueva de `df`, con `perimetro_media` entre `radio_media`\n• `raras`: las filas con menos de 3 en `vuelta`, solo con `id`, `radio_media` y `perimetro_media`\n• `ceros`: cuántas filas tienen un 0 en `concavidad_media`. ¿Serán huecos disfrazados?\nMuéstralo como en la salida.',
      archivos: ['muestras_lab.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("muestras_lab.csv")
print("Filas y columnas:", df.shape)
`,
      salida: `Filas y columnas: (584, 33)
Repetidas: 15 · Columnas vacías: ['notas']
diagnostico
B     361
M     215
b       6
 B      1
B       1
Name: count, dtype: int64
           id  radio_media  perimetro_media
38     855133       149.90            95.54
59     858477        86.18            54.34
88     861597       123.60            79.78
219  88119002       195.30           128.00
444   9110127       180.30           117.50
519    917080       127.50            82.51
Con concavidad 0: 13 · diagnósticos: ['B']`,
      solucion: `import pandas as pd

df = pd.read_csv("muestras_lab.csv")
print("Filas y columnas:", df.shape)

repetidas = df.duplicated().sum()
huecos = df.isnull().sum()
vacias = list(huecos[huecos == len(df)].index)
print("Repetidas:", repetidas, "· Columnas vacías:", vacias)

escritos = df["diagnostico"].value_counts()
print(escritos)

df["vuelta"] = df["perimetro_media"] / df["radio_media"]
raras = df[df["vuelta"] < 3][["id", "radio_media", "perimetro_media"]]
print(raras)

ceros = (df["concavidad_media"] == 0).sum()
lisos = list(df[df["concavidad_media"] == 0]["diagnostico"].unique())
print("Con concavidad 0:", ceros, "· diagnósticos:", lisos)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("muestras_lab.csv")
print("Filas y columnas:", df.shape)
repetidas = len(df) - len(df.drop_duplicates())
vacias = []
for columna in df.columns:
    if df[columna].isna().sum() == df.shape[0]:
        vacias.append(columna)
print(f"Repetidas: {repetidas} · Columnas vacías: {vacias}")
escritos = df.groupby("diagnostico")["id"].count()
print(escritos)
df["vuelta"] = df["perimetro_media"] / df["radio_media"]
raras = df.loc[df["vuelta"] < 3, ["id", "radio_media", "perimetro_media"]]
print(raras)
ceros = len(df[df["concavidad_media"] == 0])
print("Con concavidad 0:", ceros)`,
      ],
      compararSalida: false,
      pruebas: [
        ['len(df) == 584', '`df` tendría que seguir con sus 584 filas. En este paso solo se mira: no borres nada.'],
        ['repetidas == 15', '`repetidas` tendría que valer 15: `df.duplicated().sum()`.'],
        ["list(vacias) == ['notas']", '`vacias` tendría que ser una lista con un solo nombre, `"notas"`: la columna que tiene tantos huecos como filas hay.'],
        ["len(escritos) == 5 and int(escritos['B']) == 361", '`escritos` tendría que tener **cinco** formas de escribir lo mismo, con 361 filas la más usada: `df["diagnostico"].value_counts()`.'],
        ["'vuelta' in df.columns and round(float(df['vuelta'].max()), 1) != 1.6", 'La división está al revés: en `vuelta` va el **perímetro** arriba y el radio abajo.'],
        ["'vuelta' in df.columns and round(float(df['vuelta'].median()), 1) == 6.5", 'La columna `vuelta` tendría que rondar el 6,5: `df["perimetro_media"] / df["radio_media"]`.'],
        ['len(raras) == 6', '`raras` tendría que tener 6 filas: las que tienen menos de 3 en `vuelta`.'],
        ["sorted(raras.columns) == ['id', 'perimetro_media', 'radio_media']", '`raras` tendría que tener solo tres columnas: `id`, `radio_media` y `perimetro_media`. Van en una lista, con doble corchete.'],
        ['ceros == 13', '`ceros` tendría que valer 13: cuántas filas cumplen `df["concavidad_media"] == 0`.'],
      ],
      pistas: [
        'Son preguntas sueltas, y ninguna necesita un bucle. Una columna vacía del todo es la que tiene **tantos huecos como filas**. Para las raras, primero creas la columna y después filtras por ella.',
        '`huecos = df.isnull().sum()` y `list(huecos[huecos == len(df)].index)`. Las raras: `df[df["vuelta"] < 3][["id", "radio_media", "perimetro_media"]]`. Los ceros: `(df["concavidad_media"] == 0).sum()`.',
      ],
      explicacion: [
        ['vacias = list(huecos[huecos == len(df)].index)', 'Una Series se filtra como una tabla, y `.index` da los nombres. `notas` no la rellenó nadie.'],
        ['escritos = df["diagnostico"].value_counts()', 'Cinco formas para dos respuestas: hay minúsculas y espacios. El espacio de `" B"` no se ve, pero está.'],
        ['df["vuelta"] = df["perimetro_media"] / df["radio_media"]', 'En una muestra normal ronda el 6,5. Es una forma de **interrogar** a una columna con otra.'],
        ['raras = df[df["vuelta"] < 3][["id", "radio_media", "perimetro_media"]]', 'Seis con un radio de 86 a 195, cuando su perímetro es normal. Alguien movió la coma: son **diez veces** más grandes.'],
        ['ceros = (df["concavidad_media"] == 0).sum()', '**Lo que te llevas:** estos 13 no son huecos. Son núcleos con el borde **liso**, y todos benignos: es justo lo que esperarías. Un 0 raro se investiga antes de tocarlo.'],
      ],
      errores: [
        'Borrar los seis radios "porque son atípicos". No son personas raras: es una coma mal puesta, y sabes cómo arreglarla.',
        'Cambiar los 13 ceros por la media. Les inventarías "bocados" a trece benignos, y estropearías una de las mejores señales que hay.',
      ],
    },
    {
      id: 'e2', nivel: 2, tipo: 'huecos', titulo: 'Arreglar sin perder a nadie',
      contexto: 'En otros casos podías tirar unas filas y no pasaba nada. Aquí cada fila es una persona, y solo hay 569. Lo repetido sobra, pero **lo mal escrito se arregla**.',
      enunciado: 'Completa el programa. Los diagnósticos tienen que acabar siendo solo `"B"` y `"M"`. Y los seis radios se dividen entre 10, sin tocar los demás.',
      archivos: ['muestras_lab.csv'],
      plantilla: `import pandas as pd

df = pd.read_csv("muestras_lab.csv")
print("Al empezar:", df.shape)

df = df.drop("notas", axis=[[1]])
df = df.[[drop_duplicates]]()

# Sin espacios a los lados y en mayúsculas
df["diagnostico"] = df["diagnostico"].str.[[strip]]().str.[[upper]]()

# Solo en las filas malas: el radio, entre 10
mal = df["perimetro_media"] / df["radio_media"] < 3
df.[[loc]][mal, "radio_media"] = df["radio_media"] / 10
df["radio_media"] = df["radio_media"].round(3)

print("Al acabar:", df.shape, "· radios corregidos:", mal.sum())
print(df["diagnostico"].value_counts())
print("Radio más grande:", df["radio_media"].max())

df.to_csv("cancer_mama.csv", index=False)`,
      solucion: `import pandas as pd

df = pd.read_csv("muestras_lab.csv")
print("Al empezar:", df.shape)

df = df.drop("notas", axis=1)
df = df.drop_duplicates()

# Sin espacios a los lados y en mayúsculas
df["diagnostico"] = df["diagnostico"].str.strip().str.upper()

# Solo en las filas malas: el radio, entre 10
mal = df["perimetro_media"] / df["radio_media"] < 3
df.loc[mal, "radio_media"] = df["radio_media"] / 10
df["radio_media"] = df["radio_media"].round(3)

print("Al acabar:", df.shape, "· radios corregidos:", mal.sum())
print(df["diagnostico"].value_counts())
print("Radio más grande:", df["radio_media"].max())

df.to_csv("cancer_mama.csv", index=False)`,
      salida: `Al empezar: (584, 33)
Al acabar: (569, 32) · radios corregidos: 6
diagnostico
B    357
M    212
Name: count, dtype: int64
Radio más grande: 28.11`,
      pruebas: [
        ["pd.read_csv('cancer_mama.csv').shape == (569, 32)", 'El archivo guardado tendría que tener 569 filas y 32 columnas.'],
      ],
      pistas: [
        'El primer hueco dice si `drop` quita una fila (0) o una columna. El último es la forma de cambiar **solo algunas** casillas: primero qué filas, después qué columna.',
        'Van, por orden: el número de las columnas en `axis`, la función que quita las filas repetidas, la que recorta los espacios (`str…`), la que pasa a mayúsculas (`up…`) y `loc`.',
      ],
      explicacion: [
        ['df = df.drop_duplicates()', 'De 584 filas a **569**, una por muestra.'],
        ['df["diagnostico"] = df["diagnostico"].str.strip().str.upper()', 'De cinco formas de escribirlo a dos. Sin esto, tu modelo aprendería cinco respuestas distintas.'],
        ['mal = df["perimetro_media"] / df["radio_media"] < 3', 'Una columna de `True` y `False`. Los `True` son los seis de la coma.'],
        ['df.loc[mal, "radio_media"] = df["radio_media"] / 10', '`loc[filas, columna]` cambia solo esas casillas. Sin `mal`, dividirías todos los radios.'],
        ['df.to_csv("cancer_mama.csv", index=False)', '**Lo que te llevas:** 357 benignos y 212 malignos, y no has perdido **ninguna** muestra. A partir de aquí, cada paso empieza leyendo este archivo.'],
      ],
      errores: [
        'Corregir a ojo, celda a celda. Con una regla escrita, mañana puedes explicar qué cambiaste y repetirlo con otro archivo.',
        'Arreglar datos médicos y no decirlo. Los seis códigos se mandan al laboratorio, para que lo confirmen en sus hojas.',
      ],
    },
    {
      id: 'e3', nivel: 3, tipo: 'escribir', titulo: 'Qué distingue a un maligno',
      contexto: 'Hay 30 medidas por muestra. La jefa pregunta: "¿Cuáles **sirven** de verdad?". No vale restar las medias sin más: el área va por cientos y los puntos cóncavos, por centésimas. Hay que medir cada diferencia con la misma vara.',
      enunciado: 'La lista `medidas` ya tiene los 30 nombres.\n• `separa`: por cada medida, la media de los malignos **menos** la de los benignos, dividida entre la desviación típica (`std`) de **todas** las muestras. Ordenada de más a menos.\n• `no_sirven`: la **lista** de medidas que se quedan a menos de 0.1 de cero, por arriba o por abajo\n• `mezclados`: cuántos malignos tienen un `puntos_concavos_peor` **menor o igual** que el del benigno que más tiene\n• Dibuja con Seaborn dos **cajas** de `puntos_concavos_peor`, una por `diagnostico`. Llama a los ejes `Diagnóstico` y `Puntos cóncavos (peor)`. El título, el que tú quieras.\nMuestra las 5 primeras de `separa`, con dos decimales.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])
`,
      salida: `puntos_concavos_peor     1.64
perimetro_peor           1.62
puntos_concavos_media    1.60
radio_peor               1.60
perimetro_media          1.53
dtype: float64
No distinguen nada: ['simetria_error', 'textura_error', 'dimension_fractal_media']
Malignos mezclados con los benignos: 93 de 212`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])

malignos = df[df["diagnostico"] == "M"]
benignos = df[df["diagnostico"] == "B"]

resta = malignos[medidas].mean() - benignos[medidas].mean()
separa = (resta / df[medidas].std()).sort_values(ascending=False)
print(separa.head(5).round(2))

no_sirven = list(separa[separa.abs() < 0.1].index)
print("No distinguen nada:", no_sirven)

tope = benignos["puntos_concavos_peor"].max()
mezclados = (malignos["puntos_concavos_peor"] <= tope).sum()
print("Malignos mezclados con los benignos:", mezclados, "de", len(malignos))

sns.boxplot(data=df, x="diagnostico", y="puntos_concavos_peor")
plt.title("La mejor medida separa mucho, pero no del todo")
plt.xlabel("Diagnóstico")
plt.ylabel("Puntos cóncavos (peor)")
plt.show()`,
      grafico: { tituloLibre: true, orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])
medias = df.groupby("diagnostico")[medidas].mean()
separa = (medias.loc["M"] - medias.loc["B"]) / df[medidas].std()
separa = separa.sort_values(ascending=False)
print(separa.round(2).head())
no_sirven = []
for medida in separa.index:
    if separa[medida] > -0.1 and separa[medida] < 0.1:
        no_sirven.append(medida)
print("No distinguen nada:", no_sirven)
m = df[df["diagnostico"] == "M"]["puntos_concavos_peor"]
b = df[df["diagnostico"] == "B"]["puntos_concavos_peor"]
mezclados = len(m[m <= b.max()])
print(f"Malignos mezclados con los benignos: {mezclados} de {len(m)}")
sns.boxplot(data=df, x="diagnostico", y="puntos_concavos_peor", order=["B", "M"])
plt.title("Cajas")
plt.xlabel("Diagnóstico")
plt.ylabel("Puntos cóncavos (peor)")
plt.show()`,
      ],
      pruebas: [
        ["hasattr(separa, 'index') and len(separa) == 30", '`separa` tendría que tener 30 números, uno por medida: resta las medias de `malignos[medidas]` y `benignos[medidas]`.'],
        ["separa.index[0] not in ['area_peor', 'area_media']", 'Gana el área solo porque sus números son grandes. Falta dividir entre la desviación típica: `/ df[medidas].std()`.'],
        ["round(float(separa['puntos_concavos_peor']), 2) != -1.64", 'La resta está al revés: primero la media de los **malignos** y después la de los benignos.'],
        ["separa.index[0] == 'puntos_concavos_peor' and round(float(separa.iloc[0]), 2) == 1.64", '`separa` tendría que empezar por `puntos_concavos_peor`, con un 1.64. Se divide entre la desviación de **todas** las muestras, `df[medidas].std()`, y se ordena de más a menos.'],
        ["len(no_sirven) != 4", 'En `no_sirven` se ha colado `suavidad_error`: está a **más** de 0.1 de cero, pero por abajo. Quita el signo antes de comparar, con `.abs()`.'],
        ["sorted(no_sirven) == ['dimension_fractal_media', 'simetria_error', 'textura_error']", '`no_sirven` tendría que ser una lista con tres nombres: `list(separa[separa.abs() < 0.1].index)`.'],
        ['mezclados == 93', '`mezclados` tendría que valer 93: cuántos malignos no pasan del `puntos_concavos_peor` **más alto** de los benignos.'],
      ],
      pistas: [
        'Es el primer ejemplo de «El caso», con 30 columnas en vez de 2. Parte la tabla en dos y pide las medias de todas las `medidas` a la vez. Para `mezclados`: busca el máximo de los benignos y cuenta cuántos malignos no lo superan.',
        '`resta = malignos[medidas].mean() - benignos[medidas].mean()` y `(resta / df[medidas].std()).sort_values(ascending=False)`. Cerca de cero: `separa[separa.abs() < 0.1].index`. Las cajas: `sns.boxplot(data=df, x="diagnostico", y="puntos_concavos_peor")`.',
      ],
      explicacion: [
        ['resta = malignos[medidas].mean() - benignos[medidas].mean()', 'Dos listas de 30 medias. Pandas las empareja por el nombre.'],
        ['separa = (resta / df[medidas].std()).sort_values(ascending=False)', 'Arriba están la forma (puntos cóncavos) y el tamaño (perímetro, radio), casi iguales.'],
        ['no_sirven = list(separa[separa.abs() < 0.1].index)', '`abs` quita el signo. Tres medidas salen iguales en los dos grupos.'],
        ['mezclados = (malignos["puntos_concavos_peor"] <= tope).sum()', '93 de 212: el **44 %** de los malignos está en la misma zona que algún benigno.'],
        ['sns.boxplot(data=df, x="diagnostico", y="puntos_concavos_peor")', '**Lo que te llevas:** las dos cajas ni se tocan, pero los bigotes sí. Ninguna medida, ni la mejor, separa a todos. Quien prometa un 100 % tiene que explicar qué hace con esos 93.'],
      ],
      errores: [
        'Leer "separa mucho" como "causa el cáncer". Los puntos cóncavos son una **señal** de cómo crecen esas células, no el motivo.',
        'Tirar ya las que "no sirven". Solas no distinguen nada, pero junto a otra podrían ayudar. Aquí se decide en el paso siguiente.',
      ],
    },
    {
      id: 'e4', nivel: 4, tipo: 'escribir', titulo: 'Treinta medidas que no son treinta',
      contexto: 'La empresa presume: "Analizamos **30 parámetros**". Pero el radio, el perímetro y el área de un mismo núcleo son casi el mismo dato contado tres veces. Y si coges las seis primeras de tu lista, cuatro son el tamaño y las otras dos, los puntos cóncavos. Quieres pocas medidas y **distintas** entre sí.',
      enunciado: 'La lista `orden` tiene las 30 medidas, de la que más separa a la que menos. Y `corr`, la correlación de cada una con todas las demás.\n• `parecidas`: cuántas de las **otras** medidas tienen una correlación de más de 0.9 con `radio_peor`\n• Crea la función `distintas(orden, tope, cuantas)`. Recorre las medidas en orden y se queda con cada una si su correlación, sin mirar el signo, es de `tope` **o menos** con **todas** las que ya ha elegido. La primera entra siempre. Para cuando tenga `cuantas`. **Devuelve** la lista.\n• `seis`: seis medidas distintas, con un tope de 0.8\nMuestra también las seis primeras de `orden`, para comparar.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])
resta = df[df["diagnostico"] == "M"][medidas].mean() - df[df["diagnostico"] == "B"][medidas].mean()
orden = list((resta / df[medidas].std()).sort_values(ascending=False).index)
corr = df[medidas].corr()
`,
      salida: `Casi iguales que radio_peor: 5
Las seis primeras:
 - puntos_concavos_peor
 - perimetro_peor
 - puntos_concavos_media
 - radio_peor
 - perimetro_media
 - area_peor
Seis distintas:
 - puntos_concavos_peor
 - radio_peor
 - radio_error
 - textura_peor
 - suavidad_peor
 - simetria_peor`,
      solucion: `import pandas as pd

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])
resta = df[df["diagnostico"] == "M"][medidas].mean() - df[df["diagnostico"] == "B"][medidas].mean()
orden = list((resta / df[medidas].std()).sort_values(ascending=False).index)
corr = df[medidas].corr()

parecidas = (corr["radio_peor"] > 0.9).sum() - 1
print("Casi iguales que radio_peor:", parecidas)

def distintas(orden, tope, cuantas):
    """Las primeras medidas que no repiten lo que dicen las ya elegidas."""
    elegidas = []
    for medida in orden:
        repite = False
        for otra in elegidas:
            if abs(corr.loc[medida, otra]) > tope:
                repite = True
        if not repite and len(elegidas) < cuantas:
            elegidas.append(medida)
    return elegidas

seis = distintas(orden, 0.8, 6)
print("Las seis primeras:")
for medida in orden[:6]:
    print(" -", medida)
print("Seis distintas:")
for medida in seis:
    print(" -", medida)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("cancer_mama.csv")
medidas = list(df.columns[2:])
resta = df[df["diagnostico"] == "M"][medidas].mean() - df[df["diagnostico"] == "B"][medidas].mean()
orden = list((resta / df[medidas].std()).sort_values(ascending=False).index)
corr = df[medidas].corr()
parecidas = 0
for medida in medidas:
    if medida != "radio_peor" and corr.loc["radio_peor", medida] > 0.9:
        parecidas += 1
print("Casi iguales que radio_peor:", parecidas)

def distintas(orden, tope, cuantas):
    elegidas = [orden[0]]
    for medida in orden[1:]:
        if len(elegidas) == cuantas:
            break
        if corr.loc[medida, elegidas].abs().max() <= tope:
            elegidas.append(medida)
    return elegidas

seis = distintas(orden, 0.8, 6)
print("Las seis primeras:", orden[:6])
print("Seis distintas:", seis)`,
      ],
      compararSalida: false,
      pruebas: [
        ['parecidas != 6', 'Te has contado `radio_peor` a sí misma: consigo misma, la correlación es siempre 1. Resta 1.'],
        ['parecidas == 5', '`parecidas` tendría que valer 5: cuántas pasan de 0.9 en `corr["radio_peor"]`, sin contar la propia `radio_peor`.'],
        ['distintas(orden, 0.8, 6) is not None', '`distintas` no devuelve nada: le falta el `return`.'],
        ['len(distintas(orden, 1, 4)) == 4', 'Pidiendo 4 y con un tope de 1, `distintas` tendría que dar 4 medidas. Mira que pare al llegar a `cuantas`, y que el `return` esté **fuera** del bucle.'],
        ["list(distintas(orden, 1, 4)) == orden[:4]", 'Con un tope de 1 ninguna repite: `distintas` tendría que dar las 4 primeras de la lista que recibe, en su orden.'],
        ["list(distintas(['radio_peor', 'perimetro_peor', 'textura_peor'], 0.8, 3)) != ['radio_peor']", 'En cuanto una medida repite, tu función ya no deja entrar a **ninguna** más. ¿Vuelves a poner `repite = False` con cada medida nueva? Va dentro del primer bucle.'],
        ["list(distintas(['radio_media', 'dimension_fractal_media', 'radio_error'], 0.2, 3)) != ['radio_media', 'dimension_fractal_media']", 'Falta quitar el signo. Una correlación de −0.31 también es de más de 0.2: usa `abs(…)`.'],
        ["list(distintas(['radio_peor', 'textura_peor', 'perimetro_peor'], 0.8, 3)) == ['radio_peor', 'textura_peor']", '`perimetro_peor` repite a `radio_peor` (0.99), y tu función la deja entrar. Hay que compararla con **todas** las elegidas, no solo con la última.'],
        ["list(seis) == ['puntos_concavos_peor', 'radio_peor', 'radio_error', 'textura_peor', 'suavidad_peor', 'simetria_peor']", '`seis` tendría que empezar por `puntos_concavos_peor`, `radio_peor` y `radio_error`. Llámala así: `distintas(orden, 0.8, 6)`.'],
      ],
      pistas: [
        'Es como elegir a seis personas para un equipo sin repetir perfil. Para cada candidata, pregunta a **cada una** de las ya elegidas: "¿decís lo mismo?". Con un solo sí, se queda fuera. Una variable `repite`, que empieza en `False`, guarda la respuesta.',
        'Un bucle dentro de otro: `for medida in orden:` y dentro `for otra in elegidas:`, con `if abs(corr.loc[medida, otra]) > tope: repite = True`. Al salir del de dentro: `if not repite and len(elegidas) < cuantas:` y el `append`.',
      ],
      explicacion: [
        ['parecidas = (corr["radio_peor"] > 0.9).sum() - 1', 'Cinco: los otros tamaños. Seis de las 30 medidas son, en la práctica, **una**.'],
        ['        repite = False', 'Se pone en `False` con **cada** medida nueva. Si estuviera antes del bucle, en cuanto una repitiera se quedarían fuera todas las siguientes.'],
        ['            if abs(corr.loc[medida, otra]) > tope:', '`corr.loc[fila, columna]` da un solo número. `abs` hace que −0,95 cuente como 0,95: también es decir lo mismo, pero al revés.'],
        ['        if not repite and len(elegidas) < cuantas:', 'Entra si nadie ha dicho que repite y aún queda sitio.'],
        ['seis = distintas(orden, 0.8, 6)', '**Lo que te llevas:** forma, tamaño, cuánto varía el tamaño, textura, suavidad y simetría. Seis ideas distintas. Medir menos es más barato, y más fácil de explicar.'],
      ],
      errores: [
        'Creer que 30 columnas son 30 pruebas a favor. Si cinco repiten a una, es la misma opinión contada seis veces.',
        'Olvidar que has elegido mirando **todas** las muestras, también las que luego harán de examen. Eso sube un poco la nota: conviene confirmarla con muestras nuevas.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir', titulo: 'La regla de siempre',
      contexto: 'Hoy, cuando hay prisa, el equipo mira antes "lo que es grande": las muestras con un `radio_media` de **15 o más**. Nadie ha medido nunca cómo funciona. Es el listón que cualquier programa tiene que saltar. Y el equipo médico pone una condición: como mucho se puede escapar **1 de cada 20** malignos.',
      enunciado: '• Crea la función `regla(corte)`. Son sospechosas las muestras con `radio_media` de `corte` **o más**. **Devuelve** un diccionario con `corte`, `sospechosas` (cuántas son), `escapan` (malignos que **no** son sospechosos) y `alarmas` (benignos que sí lo son).\n• `tabla`: una fila por cada corte, del 11 al 16\n• `limite`: cuántos malignos se pueden escapar como mucho, si es 1 de cada 20\n• `mejor`: el corte **más alto** de la tabla que cumple ese límite\n• `pct`: con ese corte, qué porcentaje de todas las muestras sería sospechoso, con un decimal\nMuéstralo como en la salida.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("cancer_mama.csv")
`,
      salida: `   corte  sospechosas  escapan  alarmas
0     11          484        1      273
1     12          400        6      194
2     13          313       12      113
3     14          232       32       52
4     15          174       51       13
5     16          141       77        6
Se pueden escapar: 10.6 · Corte más alto que cumple: 12
Sospechosas con ese corte: 70.3 %`,
      solucion: `import pandas as pd

df = pd.read_csv("cancer_mama.csv")

def regla(corte):
    """Qué pasa si solo son sospechosas las de ese radio o más."""
    grande = df["radio_media"] >= corte
    maligno = df["diagnostico"] == "M"
    return {
        "corte": corte,
        "sospechosas": grande.sum(),
        "escapan": (maligno & (grande == False)).sum(),
        "alarmas": ((maligno == False) & grande).sum()
    }

tabla = pd.DataFrame([regla(corte) for corte in range(11, 17)])
print(tabla)

limite = (df["diagnostico"] == "M").sum() / 20
cumplen = tabla[tabla["escapan"] <= limite]
mejor = cumplen["corte"].max()
print("Se pueden escapar:", limite, "· Corte más alto que cumple:", mejor)

pct = round(regla(mejor)["sospechosas"] / len(df) * 100, 1)
print("Sospechosas con ese corte:", pct, "%")`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("cancer_mama.csv")

def regla(corte):
    pequenas = df[df["radio_media"] < corte]
    grandes = df[df["radio_media"] >= corte]
    resultado = {"corte": corte, "sospechosas": len(grandes)}
    resultado["escapan"] = len(pequenas[pequenas["diagnostico"] == "M"])
    resultado["alarmas"] = len(grandes[grandes["diagnostico"] == "B"])
    return resultado

filas = []
for corte in [11, 12, 13, 14, 15, 16]:
    filas.append(regla(corte))
tabla = pd.DataFrame(filas)
print(tabla)
limite = len(df[df["diagnostico"] == "M"]) * 0.05
mejor = 0
for corte in tabla["corte"]:
    if regla(corte)["escapan"] <= limite:
        mejor = corte
print("Se pueden escapar:", round(limite, 1), "· Corte más alto que cumple:", mejor)
pct = round((df["radio_media"] >= mejor).mean() * 100, 1)
print("Sospechosas con ese corte:", pct, "%")`,
      ],
      pruebas: [
        ['regla(15) is not None', '`regla` no devuelve nada: le falta el `return`.'],
        ["sorted(regla(15)) == ['alarmas', 'corte', 'escapan', 'sospechosas']", '`regla` tendría que devolver un diccionario con cuatro claves: `corte`, `sospechosas`, `escapan` y `alarmas`.'],
        ["not (int(regla(15)['escapan']) == 13 and int(regla(15)['alarmas']) == 51)", '`escapan` y `alarmas` están cambiadas. Las que **escapan** son malignas y pequeñas; las falsas alarmas, benignas y grandes.'],
        ["int(regla(15)['sospechosas']) == 174", 'Con 15, las sospechosas tendrían que ser 174: `df["radio_media"] >= corte`. El propio corte cuenta, y dentro se usa el número que recibe la función.'],
        ["int(regla(15)['escapan']) == 51 and int(regla(15)['alarmas']) == 13", 'Con 15, tendrían que escaparse 51 malignos y haber 13 falsas alarmas. Son dos condiciones a la vez: ser maligno **y** no llegar al corte; ser benigno **y** llegar.'],
        ["list(tabla['corte']) == [11, 12, 13, 14, 15, 16]", '`tabla` tendría que tener 6 filas, del 11 al 16. Ojo: `range(11, 16)` se queda en el 15.'],
        ['round(float(limite), 1) == 10.6', '`limite` tendría que valer 10.6: los 212 malignos entre 20.'],
        ['mejor != 11', 'El 11 cumple, pero no es el **más alto** que cumple. Cuanto más bajo es el corte, más benignos hay que mirar.'],
        ['mejor == 12', '`mejor` tendría que valer 12: de las filas con `escapan` de `limite` o menos, el `corte` más alto.'],
        ['pct == 70.3', '`pct` tendría que valer 70.3: las sospechosas con ese corte entre las 569 muestras, por 100.'],
      ],
      pistas: [
        'Dentro de la función, crea dos columnas de `True` y `False`: si es grande y si es maligna. Los dos fallos salen de combinarlas. Para el corte, filtra la tabla y quédate con el máximo.',
        '`(maligno & (grande == False)).sum()` son las que escapan, y `((maligno == False) & grande).sum()`, las falsas alarmas. La tabla: `pd.DataFrame([regla(corte) for corte in range(11, 17)])`. El corte: `tabla[tabla["escapan"] <= limite]["corte"].max()`.',
      ],
      explicacion: [
        ['    grande = df["radio_media"] >= corte', 'Una columna de `True` y `False`, que cambia con cada corte.'],
        ['        "escapan": (maligno & (grande == False)).sum(),', 'Maligno **y** pequeño: la regla lo deja para luego. Con el 15 de ahora son 51, uno de cada cuatro.'],
        ['tabla = pd.DataFrame([regla(corte) for corte in range(11, 17)])', 'De una lista de diccionarios sale una tabla: cada diccionario es una fila.'],
        ['mejor = cumplen["corte"].max()', 'Con 12 se escapan 6. Con 13 ya son 12, y no cumple.'],
        ['pct = round(regla(mejor)["sospechosas"] / len(df) * 100, 1)', '**Lo que te llevas:** para cumplir solo con el tamaño habría que dar prioridad al **70 %** de las muestras. Una cola en la que casi todo es urgente no es una cola. Hace falta algo mejor.'],
      ],
      errores: [
        'Elegir el corte con más aciertos. Es el 15 (88,8 %), el que ya usan, y deja escapar a 51 malignos. Los aciertos cuentan igual los dos fallos.',
        'Reírse de la regla. Es gratis, se explica en una frase y encuentra a 3 de cada 4. Un programa de 48.000 € tiene que ganarle **por mucho**.',
      ],
    },
    {
      id: 'e6', nivel: 4, tipo: 'escribir', titulo: 'El mismo examen para todos',
      contexto: 'Ahora entrenas un árbol. La empresa usa las 30 medidas, y tú crees que con tus 6 basta. Para saberlo hay que ponerles **el mismo examen**: 114 muestras que ninguno ha visto. La regla del 15 también se presenta.',
      enunciado: 'Esta vez se reparte la tabla entera, en `entreno` y `examen`: es el mismo reparto de siempre, sin separar antes la `X` y la `y`.\n• Crea la función `examinar(columnas)`. Entrena un árbol (`max_depth=3`, `random_state=42`) con esas columnas de `entreno` y **devuelve** lo que predice para `examen`.\n• Crea la función `contar(dice)`. Recibe una respuesta por cada muestra de `examen` y **devuelve** dos números: los malignos que se escapan y las falsas alarmas.\n• `tabla`: tres filas, `"Regla del 15"`, `"30 medidas"` y `"6 distintas"`, con las columnas `quien`, `escapan` y `alarmas`. Lo que dice la regla ya está en `dice_regla`.\n• `perdidos`: las filas de `examen` que son malignas y que **tu** árbol de 6 medidas da por benignas, solo con `id`, `radio_media` y `puntos_concavos_peor`\n• `radio_normal`: el `radio_media` medio de los malignos de `examen`, con un decimal',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
todas = list(df.columns[2:])
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
dice_regla = ["M" if radio >= 15 else "B" for radio in examen["radio_media"]]
`,
      salida: `          quien  escapan  alarmas
0  Regla del 15        7        1
1    30 medidas        4        2
2   6 distintas        3        3
           id  radio_media  puntos_concavos_peor
73     859983        13.80                0.1383
255    886452        13.96                0.1374
86   86135501        14.48                0.1225
Radio medio de un maligno: 17.6`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
todas = list(df.columns[2:])
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
dice_regla = ["M" if radio >= 15 else "B" for radio in examen["radio_media"]]

def examinar(columnas):
    """Entrena un árbol con esas columnas y contesta el examen."""
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(entreno[columnas], entreno["diagnostico"])
    return modelo.predict(examen[columnas])

def contar(dice):
    """Los dos tipos de fallo, por separado."""
    escapan = 0
    alarmas = 0
    for real, respuesta in zip(examen["diagnostico"], dice):
        if real == "M" and respuesta == "B":
            escapan = escapan + 1
        if real == "B" and respuesta == "M":
            alarmas = alarmas + 1
    return escapan, alarmas

filas = []
for quien, dice in [("Regla del 15", dice_regla), ("30 medidas", examinar(todas)), ("6 distintas", examinar(seis))]:
    escapan, alarmas = contar(dice)
    filas.append([quien, escapan, alarmas])
tabla = pd.DataFrame(filas, columns=["quien", "escapan", "alarmas"])
print(tabla)

fallo = (examen["diagnostico"] == "M") & (examinar(seis) == "B")
perdidos = examen[fallo][["id", "radio_media", "puntos_concavos_peor"]]
print(perdidos)

radio_normal = round(examen[examen["diagnostico"] == "M"]["radio_media"].mean(), 1)
print("Radio medio de un maligno:", radio_normal)`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import confusion_matrix

df = pd.read_csv("cancer_mama.csv")
todas = list(df.columns[2:])
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
dice_regla = ["M" if radio >= 15 else "B" for radio in examen["radio_media"]]

def examinar(columnas):
    arbol = DecisionTreeClassifier(max_depth=3, random_state=42).fit(entreno[columnas], entreno["diagnostico"])
    return list(arbol.predict(examen[columnas]))

def contar(dice):
    matriz = confusion_matrix(examen["diagnostico"], dice)
    return matriz[1, 0], matriz[0, 1]

a, b, c = contar(dice_regla), contar(examinar(todas)), contar(examinar(seis))
tabla = pd.DataFrame({
    "quien": ["Regla del 15", "30 medidas", "6 distintas"],
    "escapan": [a[0], b[0], c[0]],
    "alarmas": [a[1], b[1], c[1]]
})
print(tabla)
copia = examen.copy()
copia["dice"] = examinar(seis)
perdidos = copia[(copia["diagnostico"] == "M") & (copia["dice"] == "B")]
perdidos = perdidos[["id", "radio_media", "puntos_concavos_peor"]]
print(perdidos)
radio_normal = round(examen.groupby("diagnostico")["radio_media"].mean()["M"], 1)
print(f"Radio medio de un maligno: {radio_normal}")`,
      ],
      compararSalida: false,
      pruebas: [
        ['len(examen) == 114', '`examen` tendría que seguir con sus 114 muestras: no cambies el reparto.'],
        ['examinar(seis) is not None and len(examinar(seis)) == 114', '`examinar` tendría que devolver 114 respuestas, una por muestra de `examen`: `return modelo.predict(examen[columnas])`.'],
        ['list(examinar(["radio_media"])) != list(examinar(["textura_media"]))', '`examinar` contesta lo mismo con cualquier columna. Dentro, usa las `columnas` que recibe, al entrenar **y** al predecir.'],
        ['contar(dice_regla) is not None and len(contar(dice_regla)) == 2', '`contar` tendría que devolver dos números en el mismo `return`: `return escapan, alarmas`.'],
        ['[int(n) for n in contar(["B"] * 114)] != [0, 43]', 'Los dos números salen al revés. Si a todo se dice "B", se escapan los 43 malignos y no hay ninguna alarma. Primero, los que **escapan**.'],
        ['[int(n) for n in contar(["B"] * 114)] == [43, 0] and [int(n) for n in contar(["M"] * 114)] == [0, 71]', '`contar` no da lo que toca. Diciendo "B" a todo se escapan 43, y diciendo "M" a todo hay 71 alarmas. Compara `examen["diagnostico"]` con la lista `dice` que recibe.'],
        ["list(tabla.columns) == ['quien', 'escapan', 'alarmas'] and list(tabla['quien']) == ['Regla del 15', '30 medidas', '6 distintas']", '`tabla` tendría que tener las columnas `quien`, `escapan` y `alarmas`, y tres filas: `"Regla del 15"`, `"30 medidas"` y `"6 distintas"`.'],
        ["[int(n) for n in tabla['escapan']] == [7, 4, 3] and [int(n) for n in tabla['alarmas']] == [1, 2, 3]", 'En `tabla`, los que escapan tendrían que ser 7, 4 y 3, y las alarmas, 1, 2 y 3. Revisa el árbol: `max_depth=3` y `random_state=42`, entrenado solo con `entreno`.'],
        ["len(perdidos) == 3 and set(perdidos['id']) == {859983, 886452, 86135501}", '`perdidos` tendría que tener 3 filas: las de `examen` que son `"M"` y a las que `examinar(seis)` dice `"B"`.'],
        ["sorted(perdidos.columns) == ['id', 'puntos_concavos_peor', 'radio_media']", '`perdidos` tendría que tener solo tres columnas: `id`, `radio_media` y `puntos_concavos_peor`.'],
        ['radio_normal == 17.6', '`radio_normal` tendría que valer 17.6: la media de `radio_media` de los malignos de `examen`, no de toda la tabla.'],
      ],
      pistas: [
        'Reparte el trabajo: una función **contesta** el examen y la otra lo **corrige**. Así, la segunda sirve también para la regla, que no es un modelo. Para recorrer dos listas a la vez, `zip`.',
        '`modelo.fit(entreno[columnas], entreno["diagnostico"])` y `return modelo.predict(examen[columnas])`. En `contar`: `for real, respuesta in zip(examen["diagnostico"], dice):`. Los perdidos: `examen[(examen["diagnostico"] == "M") & (examinar(seis) == "B")]`.',
      ],
      explicacion: [
        ['    modelo.fit(entreno[columnas], entreno["diagnostico"])', 'La `X` son esas columnas y la `y`, el diagnóstico. El árbol no ve `examen` hasta la línea siguiente.'],
        ['    for real, respuesta in zip(examen["diagnostico"], dice):', 'Va comparando, una a una, lo que pasó y lo que se dijo. Le da igual quién contesta: un árbol, una regla o una persona.'],
        ['tabla = pd.DataFrame(filas, columns=["quien", "escapan", "alarmas"])', 'A la regla se le escapan 7 de 43. A las 30 medidas, 4. A tus 6, **3**.'],
        ['perdidos = examen[fallo][["id", "radio_media", "puntos_concavos_peor"]]', 'Los tres tienen un radio de 13,8 a 14,5, y lo normal en un maligno es 17,6. Son los **pequeños**, los que aún se parecen a un benigno.'],
        ['print(perdidos)', '**Lo que te llevas:** seis medidas hacen el trabajo de treinta. Y los que se escapan no son mala suerte: son los tumores que más cuesta ver, y a la regla del tamaño también se le escapan los tres.'],
      ],
      errores: [
        'Decir "6 medidas son mejores que 30" por un 3 contra un 4. Es **una** muestra de diferencia en un solo examen. En el paso 7 verás cuánto cambia la nota de un examen a otro.',
        'Quedarse en los números. Mira siempre **quiénes** son los fallos: suelen parecerse entre sí, y eso te dice qué le falta al modelo.',
      ],
    },
    {
      id: 'e7', nivel: 4, tipo: 'corregir', titulo: 'El 100 % de la empresa',
      contexto: 'Pides a la empresa cómo ha calculado sus cifras, y te mandan el código. "Lo hemos probado **veinte veces**", dicen. "Acierta el 96,5 % y detecta el 100 % de los malignos". No hay ningún número inventado. Pero ya sabes que 93 malignos se mezclan con los benignos: algo no cuadra.',
      enunciado: 'El programa no da ningún error, pero engaña **dos veces**.\n• De veinte exámenes, ¿qué nota enseña? Corrige `acierto` y `deteccion` para que digan lo que pasa **normalmente**: la media.\n• ¿De qué grupo es ese 100 %? Corrige el cálculo para que sea el recall de los **malignos**.\nNo cambies el árbol ni los veinte repartos.',
      archivos: ['cancer_mama.csv'],
      codigoConError: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, recall_score

df = pd.read_csv("cancer_mama.csv")
y = df["diagnostico"]
X = df.drop(["id", "diagnostico"], axis=1)

aciertos = []
detectados = []
for semilla in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(X_train, y_train)
    predicciones = modelo.predict(X_test)
    aciertos.append(accuracy_score(y_test, predicciones) * 100)
    detectados.append(recall_score(y_test, predicciones, pos_label="B") * 100)

acierto = round(np.max(aciertos), 1)
deteccion = round(np.max(detectados), 1)
print("Acierta:", acierto, "%")
print("Malignos que detecta:", deteccion, "%")
print("En el peor examen:", round(np.min(detectados), 1), "%")`,
      solucion: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, recall_score

df = pd.read_csv("cancer_mama.csv")
y = df["diagnostico"]
X = df.drop(["id", "diagnostico"], axis=1)

aciertos = []
detectados = []
for semilla in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(X_train, y_train)
    predicciones = modelo.predict(X_test)
    aciertos.append(accuracy_score(y_test, predicciones) * 100)
    detectados.append(recall_score(y_test, predicciones, pos_label="M") * 100)

acierto = round(np.mean(aciertos), 1)
deteccion = round(np.mean(detectados), 1)
print("Acierta:", acierto, "%")
print("Malignos que detecta:", deteccion, "%")
print("En el peor examen:", round(np.min(detectados), 1), "%")`,
      salida: `Acierta: 92.8 %
Malignos que detecta: 88.5 %
En el peor examen: 77.5 %`,
      tambienValen: [
        `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

df = pd.read_csv("cancer_mama.csv")
y = df["diagnostico"]
X = df.drop(["id", "diagnostico"], axis=1)
aciertos = []
detectados = []
for semilla in range(20):
    X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(X_train, y_train)
    predicciones = modelo.predict(X_test)
    aciertos.append(accuracy_score(y_test, predicciones) * 100)
    pillados = ((y_test == "M") & (predicciones == "M")).sum()
    detectados.append(pillados / (y_test == "M").sum() * 100)
acierto = round(sum(aciertos) / len(aciertos), 1)
deteccion = round(sum(detectados) / 20, 1)
print("Acierta:", acierto, "%")
print("Malignos que detecta:", deteccion, "%")
print("En el peor examen:", round(min(detectados), 1), "%")`,
      ],
      pruebas: [
        ['len(aciertos) == 20 and len(detectados) == 20', 'Tienen que seguir siendo 20 exámenes: no cambies el `range(20)`.'],
        ['acierto != 96.5', '`acierto` sigue siendo el **mejor** de los veinte exámenes. Cambia `np.max` por la media.'],
        ['acierto == 92.8', '`acierto` tendría que valer 92.8: la media de `aciertos`, con un decimal. No cambies el árbol ni los repartos.'],
        ['deteccion != 100', 'Sigue saliendo el 100 %: es el mejor examen **y** el grupo que no toca. Mira el `pos_label` y el `np.max`.'],
        ['deteccion != 95.4', 'Ese 95.4 es de los **benignos**: `pos_label="B"` pregunta a cuántos benignos reconoce. Tú quieres los malignos, `"M"`.'],
        ['deteccion != 97.1', 'Ya son los malignos, pero sigue siendo el **mejor** examen. Usa la media.'],
        ['deteccion == 88.5', '`deteccion` tendría que valer 88.5: la media de los 20 recall de los malignos, con un decimal.'],
      ],
      pistas: [
        'Busca las dos líneas que se quedan con **uno** de los veinte resultados. Y después, la palabra que le dice a `recall_score` a quién tiene que buscar.',
        'La media es `np.mean(…)`. Y en `recall_score`, `pos_label` es el grupo que quieres detectar: `"M"`.',
      ],
      explicacion: [
        ['    detectados.append(recall_score(y_test, predicciones, pos_label="M") * 100)', '**Primer arreglo.** `pos_label="B"` medía a cuántos **benignos** reconoce. Es verdad que en un examen reconoció a todos, pero nadie preguntaba eso.'],
        ['acierto = round(np.mean(aciertos), 1)', '**Segundo arreglo.** De 96,5 a **92,8 %**. Probar veinte veces está muy bien. Enseñar solo la mejor, no.'],
        ['deteccion = round(np.mean(detectados), 1)', 'De 100 a **88,5 %**: se escapa más de 1 de cada 10 malignos.'],
        ['print("En el peor examen:", round(np.min(detectados), 1), "%")', '**Lo que te llevas:** en el peor examen se escapa más de 1 de cada 5. Y la condición del equipo médico era 1 de cada **20**. El programa no la cumple ni de media.'],
      ],
      errores: [
        'Acusar a la empresa de mentir. Mejor dos preguntas: "¿Qué sale de **media**?" y "¿el 100 % **de quién**?". Si no saben contestarlas, ya tienes la respuesta.',
        'Creer que esto solo lo hacen los demás. Si pruebas veinte cosas y cuentas la que salió bien, haces lo mismo sin darte cuenta.',
      ],
    },
    {
      id: 'e8', nivel: 5, tipo: 'escribir', titulo: 'Quién va primero',
      contexto: 'El programa no sirve para decidir solo. ¿Y para **ordenar**? Las 114 muestras del examen serán la cola de una semana. El equipo mira **23 al día**, de lunes a viernes, y las mira **todas**. Una semana normal, por orden de llegada; la regla del 15 solo se usa cuando hay prisa. ¿Y si fueran siempre por orden de sospecha?',
      enunciado: 'El árbol de 6 medidas ya está entrenado en `modelo`. Las muestras de `examen` están por orden de llegada.\n• `cola`: una tabla con las columnas `diagnostico` (de `examen`), `llegada` (1, 2, 3… hasta 114) y `sospecha`: la probabilidad de ser **maligno** según el modelo. El segundo ejemplo de «El caso» enseña a sacarla.\n• Ordena `cola` de más a menos `sospecha`. Si empatan, antes quien llegó antes. Después crea la columna `turno`: 1, 2, 3… en ese orden nuevo.\n• Crea la función `dia(turno)`: **devuelve** qué día se mira, del 1 al 5. El turno 23 es del día 1 y el 24, del día 2.\n• `por_dia`: una fila por día, con las columnas `dia`, `llegada` y `modelo`: cuántos malignos se han visto **ya** al acabar ese día, con cada orden\n• `ultimo`: el `turno` del último maligno\n• Dibuja dos líneas con `por_dia`, `"Por llegada"` y `"Con el modelo"` en la leyenda. Llama a los ejes `Día` y `Malignos ya vistos`. El título, el que tú quieras.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]
entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(entreno[seis], entreno["diagnostico"])
`,
      salida: `   dia  llegada  modelo
0    1       11      21
1    2       15      40
2    3       23      41
3    4       34      41
4    5       43      43
El último maligno se mira en el turno 100 · día 5`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]
entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(entreno[seis], entreno["diagnostico"])

cola = examen[["diagnostico"]].copy()
cola["llegada"] = range(1, len(cola) + 1)
cola["sospecha"] = modelo.predict_proba(examen[seis])[:, 1]
cola = cola.sort_values(["sospecha", "llegada"], ascending=[False, True])
cola["turno"] = range(1, len(cola) + 1)

def dia(turno):
    """Qué día se mira, si se miran 23 al día."""
    return (turno - 1) // 23 + 1

malignos = cola[cola["diagnostico"] == "M"]
filas = []
for d in range(1, 6):
    por_llegada = (dia(malignos["llegada"]) <= d).sum()
    con_modelo = (dia(malignos["turno"]) <= d).sum()
    filas.append([d, por_llegada, con_modelo])
por_dia = pd.DataFrame(filas, columns=["dia", "llegada", "modelo"])
print(por_dia)

ultimo = malignos["turno"].max()
print("El último maligno se mira en el turno", ultimo, "· día", dia(ultimo))

plt.figure(figsize=(8, 4))
plt.plot(por_dia["dia"], por_dia["llegada"], marker="X", label="Por llegada")
plt.plot(por_dia["dia"], por_dia["modelo"], marker="X", label="Con el modelo")
plt.title("En dos días se ven 40 de los 43 malignos")
plt.xlabel("Día")
plt.ylabel("Malignos ya vistos")
plt.legend()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]
entreno, examen = train_test_split(df, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(entreno[seis], entreno["diagnostico"])

cola = pd.DataFrame({
    "diagnostico": list(examen["diagnostico"]),
    "llegada": range(1, 115),
    "sospecha": modelo.predict_proba(examen[seis])[:, 1]
})
cola = cola.sort_values(by=["sospecha", "llegada"], ascending=[False, True]).reset_index(drop=True)
cola["turno"] = cola.index + 1

def dia(turno):
    if turno <= 23:
        return 1
    elif turno <= 46:
        return 2
    elif turno <= 69:
        return 3
    elif turno <= 92:
        return 4
    return 5

m = cola[cola["diagnostico"] == "M"]
por_dia = pd.DataFrame({"dia": [1, 2, 3, 4, 5]})
por_dia["llegada"] = [(m["llegada"] <= d * 23).sum() for d in por_dia["dia"]]
por_dia["modelo"] = [(m["turno"].apply(dia) <= d).sum() for d in por_dia["dia"]]
print(por_dia)
ultimo = m["turno"].iloc[-1]
print(f"El último maligno se mira en el turno {ultimo} · día {dia(ultimo)}")
fig, ax = plt.subplots()
ax.plot(por_dia["dia"], por_dia["modelo"], label="Con el modelo")
ax.plot(por_dia["dia"], por_dia["llegada"], label="Por llegada")
ax.set(title="La cola", xlabel="Día", ylabel="Malignos ya vistos")
ax.legend()`,
      ],
      pruebas: [
        ["all(c in cola.columns for c in ['diagnostico', 'llegada', 'sospecha', 'turno'])", 'A `cola` le falta alguna columna. Tiene que tener `diagnostico`, `llegada`, `sospecha` y `turno`.'],
        ["len(cola) == 114 and sorted(cola['llegada']) == list(range(1, 115))", '`llegada` tendría que ir del 1 al 114, una por muestra: `range(1, len(cola) + 1)`.'],
        ["cola['sospecha'].nunique() > 2", 'En `sospecha` solo hay dos valores: eso es lo que da `predict`. Para tener un número entre 0 y 1, `predict_proba`.'],
        ["float(cola[cola['diagnostico'] == 'M']['sospecha'].mean()) > 0.5", 'La `sospecha` está al revés: es la probabilidad de ser **benigno**. Las columnas van en el orden de `modelo.classes_`, `B` y `M`, así que la de maligno es `[:, 1]`.'],
        ["float(cola.sort_values('turno')['sospecha'].iloc[0]) == float(cola['sospecha'].max())", 'El turno 1 tiene que ser para la **más** sospechosa: ordena con `ascending=[False, True]` y crea `turno` después de ordenar.'],
        ["all(g['llegada'].is_monotonic_increasing for _, g in cola.sort_values('turno').groupby('sospecha'))",'Los empates no se resuelven por orden de llegada. Ordena por las **dos** columnas: `["sospecha", "llegada"]`, con `ascending=[False, True]`.'],
        ['dia(1) == 1 and dia(24) == 2', '`dia` tendría que dar 1 para el turno 1 y 2 para el turno 24.'],
        ['dia(23) == 1 and dia(46) == 2', 'El turno 23 aún es del día 1, y el 46, del día 2. Resta 1 **antes** de dividir: `(turno - 1) // 23 + 1`.'],
        ['dia(114) == 5', 'El turno 114 tendría que ser del día 5.'],
        ["list(por_dia.columns) == ['dia', 'llegada', 'modelo'] and len(por_dia) == 5", '`por_dia` tendría que tener 5 filas, una por día, y las columnas `dia`, `llegada` y `modelo`.'],
        ["[int(n) for n in por_dia['llegada']] != [11, 4, 8, 11, 9]", 'Has contado los malignos de **cada** día. Se piden los que ya se han visto al acabar ese día, contando los anteriores: compara con `<=`, no con `==`.'],
        ["[int(n) for n in por_dia['llegada']] == [11, 15, 23, 34, 43]", 'En `por_dia`, la columna `llegada` tendría que ser 11, 15, 23, 34 y 43: los malignos con `dia(llegada)` menor o igual que ese día.'],
        ["[int(n) for n in por_dia['modelo']] == [21, 40, 41, 41, 43]", 'En `por_dia`, la columna `modelo` tendría que ser 21, 40, 41, 41 y 43: los malignos con `dia(turno)` menor o igual que ese día.'],
        ['ultimo == 100', '`ultimo` tendría que valer 100: el `turno` más alto entre los malignos.'],
      ],
      pistas: [
        'Son tres partes. Primero, la tabla con los dos órdenes: el de llegada y el nuevo. Después, la función que pasa de turno a día: `//` divide y se queda con la parte entera. Y al final, un bucle de cinco días que cuenta los malignos con ese día **o antes**.',
        '`modelo.predict_proba(examen[seis])[:, 1]` y `cola.sort_values(["sospecha", "llegada"], ascending=[False, True])`. El día: `(turno - 1) // 23 + 1`. En el bucle: `(dia(malignos["turno"]) <= d).sum()`, y lo mismo con `llegada`.',
      ],
      explicacion: [
        ['cola["sospecha"] = modelo.predict_proba(examen[seis])[:, 1]', 'La columna 1 es la de `M`. El árbol tiene pocas casillas, así que hay muchos empates.'],
        ['cola = cola.sort_values(["sospecha", "llegada"], ascending=[False, True])', 'Primero, lo más sospechoso. A igual sospecha, quien lleva más tiempo esperando.'],
        ['    return (turno - 1) // 23 + 1', 'Con el 23: 22 entre 23 es 0, más 1, día 1. Con el 24: 23 entre 23 es 1, más 1, día 2. Y funciona igual con una columna entera.'],
        ['    con_modelo = (dia(malignos["turno"]) <= d).sum()', 'El `<=` acumula: los de hoy y los de antes.'],
        ['por_dia = pd.DataFrame(filas, columns=["dia", "llegada", "modelo"])', 'El martes por la tarde se habrían visto **40 de 43**. Por orden de llegada, 15. Y sin una sola hora más de trabajo.'],
        ['ultimo = malignos["turno"].max()', '**Lo que te llevas:** ordenar funciona muy bien. Pero mira el final: dos malignos se quedan para el **viernes**, porque el modelo los da por casi seguros. Si se miran todas, llegan tarde. Si no se miran, no llegan.'],
      ],
      errores: [
        'Dejar que alguien espere siempre. Si cada día entran muestras urgentes, las "poco sospechosas" no se mirarían nunca. Pon un tope: a los cinco días, se mira **sea como sea**.',
        'Comparar solo con el orden de llegada. Mirar antes las de radio 15 o más es gratis, y en dos días ya se ven **36** de 43. El modelo ve 40: gana, pero por 4, no por 25.',
        'Pensar que la sospecha es la probabilidad exacta de tener cáncer. Es la parte de malignos que había en esa casilla del árbol, con unas pocas muestras. Sirve para ordenar, no para dar una noticia.',
      ],
    },
    {
      id: 'e9', nivel: 5, tipo: 'escribir', titulo: 'Lo que cuesta no mirar',
      contexto: 'La empresa insiste con su idea: "Lo que tenga una sospecha de **0,05 o menos**, ni lo miréis. Os ahorráis más de la mitad del trabajo". Mirar una muestra cuesta **30 €**, y llegan **4.000 al año**. El ahorro es de verdad. Falta la otra columna, la que no sale en la oferta.',
      enunciado: 'Para no depender de un solo examen, `juntos` ya reúne las respuestas de **20 exámenes**: 2.280 filas, con el diagnóstico `real` y la `sospecha`.\n• Crea la función `saltar(limite)`. No se miran las filas con una sospecha de `limite` **o menos**. **Devuelve** un diccionario con:\n  `limite` · `sin_mirar`: qué porcentaje de las muestras son, con un decimal · `ahorro`: los euros al año, sin decimales · `malignos`: cuántos malignos se quedarían **sin mirar** al año, sin decimales\n• `tabla`: una fila por límite: 0.05, 0.02 y 0.01\n• `por_maligno`: con el límite de la empresa, cuántos euros se ahorra el hospital **por cada maligno** que se queda sin mirar, sin decimales\nPara pasar de los exámenes a un año: la parte de las 2.280 filas, por 4.000.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

trozos = []
for semilla in range(20):
    entreno, examen = train_test_split(df, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(entreno[seis], entreno["diagnostico"])
    trozos.append(pd.DataFrame({
        "real": examen["diagnostico"],
        "sospecha": modelo.predict_proba(examen[seis])[:, 1]
    }))
juntos = pd.concat(trozos, ignore_index=True)
`,
      salida: `   limite  sin_mirar  ahorro  malignos
0    0.05       59.6   71579        88
1    0.02       50.4   60526        70
2    0.01       12.4   14895        32
Euros ahorrados por cada maligno sin mirar: 813`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

trozos = []
for semilla in range(20):
    entreno, examen = train_test_split(df, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(entreno[seis], entreno["diagnostico"])
    trozos.append(pd.DataFrame({
        "real": examen["diagnostico"],
        "sospecha": modelo.predict_proba(examen[seis])[:, 1]
    }))
juntos = pd.concat(trozos, ignore_index=True)

def saltar(limite):
    """Qué se ahorra y qué se pierde al año si no se mira lo poco sospechoso."""
    fuera = juntos[juntos["sospecha"] <= limite]
    parte = len(fuera) / len(juntos)
    parte_malignos = (fuera["real"] == "M").sum() / len(juntos)
    return {
        "limite": limite,
        "sin_mirar": round(parte * 100, 1),
        "ahorro": round(parte * 4000 * 30),
        "malignos": round(parte_malignos * 4000)
    }

tabla = pd.DataFrame([saltar(limite) for limite in [0.05, 0.02, 0.01]])
print(tabla)

empresa = saltar(0.05)
por_maligno = round(empresa["ahorro"] / empresa["malignos"])
print("Euros ahorrados por cada maligno sin mirar:", por_maligno)`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv("cancer_mama.csv")
seis = ["puntos_concavos_peor", "radio_peor", "radio_error", "textura_peor", "suavidad_peor", "simetria_peor"]

trozos = []
for semilla in range(20):
    entreno, examen = train_test_split(df, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(entreno[seis], entreno["diagnostico"])
    trozos.append(pd.DataFrame({
        "real": examen["diagnostico"],
        "sospecha": modelo.predict_proba(examen[seis])[:, 1]
    }))
juntos = pd.concat(trozos, ignore_index=True)

def saltar(limite):
    poca = juntos["sospecha"] <= limite
    malos = juntos[poca & (juntos["real"] == "M")]
    al_anio = 4000 / 2280
    resultado = {"limite": limite}
    resultado["sin_mirar"] = round(poca.mean() * 100, 1)
    resultado["ahorro"] = int(round(poca.sum() * al_anio * 30, 0))
    resultado["malignos"] = int(round(len(malos) * al_anio, 0))
    return resultado

filas = []
for limite in [0.05, 0.02, 0.01]:
    filas.append(saltar(limite))
tabla = pd.DataFrame(filas)
print(tabla)
por_maligno = round(tabla.loc[0, "ahorro"] / tabla.loc[0, "malignos"])
print("Euros ahorrados por cada maligno sin mirar:", por_maligno)`,
      ],
      pruebas: [
        ['len(juntos) == 2280', '`juntos` tendría que seguir con sus 2280 filas. Filtra dentro de la función, y guarda el resultado con otro nombre.'],
        ['saltar(0.05) is not None', '`saltar` no devuelve nada: le falta el `return`.'],
        ["sorted(saltar(0.05)) == ['ahorro', 'limite', 'malignos', 'sin_mirar']", '`saltar` tendría que devolver un diccionario con cuatro claves: `limite`, `sin_mirar`, `ahorro` y `malignos`.'],
        ["round(float(saltar(0.05)['sin_mirar']), 1) != 40.4", 'Estás contando las que **sí** se miran. Las que se saltan son las de sospecha de `limite` o menos.'],
        ["round(float(saltar(1)['sin_mirar'])) == 100 and round(float(saltar(1)['ahorro'])) == 120000", 'Con un límite de 1 no se miraría ninguna: `sin_mirar` tendría que dar 100, y `ahorro`, 120000 (4.000 muestras a 30 €). Es `<=`, y dentro se usa el `limite` que recibe.'],
        ["float(saltar(0.05)['malignos']) != 50", 'Esos 50 son los de los 20 exámenes, 2.280 filas. Para pasarlos a un año, divide entre `len(juntos)` y multiplica por 4000.'],
        ["float(saltar(0.05)['malignos']) != 147", 'Has dividido entre las que no se miran. Se quiere la parte de **todas** las muestras: divide entre `len(juntos)`.'],
        ["float(saltar(0.05)['sin_mirar']) == 59.6 and float(saltar(0.05)['ahorro']) == 71579 and float(saltar(0.05)['malignos']) == 88", 'Con 0.05, `saltar` tendría que dar un 59.6 % sin mirar, 71579 € de ahorro y 88 malignos. Redondea solo al final, no la parte de en medio.'],
        ["list(tabla['limite']) == [0.05, 0.02, 0.01] and [int(n) for n in tabla['malignos']] == [88, 70, 32]", '`tabla` tendría que tener tres filas, con los límites 0.05, 0.02 y 0.01, y 88, 70 y 32 malignos.'],
        ['por_maligno == 813', '`por_maligno` tendría que valer 813: el `ahorro` con 0.05 entre los `malignos` con 0.05.'],
      ],
      pistas: [
        'Dentro de la función, primero quédate con las filas que no se mirarían. Casi todo sale de una sola pregunta: ¿qué **parte** del total son? Esa parte, por 4.000, son las de un año.',
        '`fuera = juntos[juntos["sospecha"] <= limite]` y `parte = len(fuera) / len(juntos)`. El ahorro: `round(parte * 4000 * 30)`. Los malignos: `(fuera["real"] == "M").sum() / len(juntos) * 4000`. La tabla, con una lista de diccionarios, como en el paso 5.',
      ],
      explicacion: [
        ['    fuera = juntos[juntos["sospecha"] <= limite]', 'Las que irían directas a "benigno" sin que nadie las viera.'],
        ['    parte = len(fuera) / len(juntos)', 'De 2.280 respuestas, 1.360. Es una **parte**, y por eso se puede llevar a las 4.000 de un año.'],
        ['    parte_malignos = (fuera["real"] == "M").sum() / len(juntos)', 'Lo que la oferta no cuenta: malignos dentro de "lo que no hace falta mirar".'],
        ['tabla = pd.DataFrame([saltar(limite) for limite in [0.05, 0.02, 0.01]])', 'Bajar el límite no lo arregla. Con 0,01 ya casi no se ahorra nada (14.895 €, menos de lo que cuesta el programa) y aún quedan **32** malignos sin mirar.'],
        ['por_maligno = round(empresa["ahorro"] / empresa["malignos"])', '**Lo que te llevas:** 71.579 € al año, y unas **88 personas** con un tumor maligno a las que nadie mira: 813 € por cada una. Y falta pagar el programa, 48.000 €: el ahorro de verdad son 23.579 €, unos **268 €** por cada una.'],
      ],
      errores: [
        'Presentar solo el ahorro, o solo los malignos. Quien decide necesita **las dos columnas**, una al lado de la otra.',
        'Dar el 88 por exacto. Sale de tu árbol de 6 medidas: con las 30 de la empresa serían unos 109. Además, las muestras de este archivo tienen un 37 % de malignos. Si en tu hospital son menos, saldrán menos. Dilo, y repite la cuenta con sus datos.',
      ],
    },
    {
      id: 'e10', nivel: 5, tipo: 'test', titulo: '¿Qué le dirías a la jefa del laboratorio?',
      contexto: 'La empresa espera respuesta esta semana. Tienes esto:\n• Su "100 %" era de los benignos, y en el mejor de 20 exámenes. De media detecta el **88,5 %** de los malignos.\n• La regla que usa hoy el equipo, radio de 15 o más, encuentra al **76 %**.\n• Un árbol tuyo, con 6 medidas y sin pagar licencia, falla lo mismo o menos que el de 30.\n• Para **ordenar** la cola: en dos días se ven 40 de 43 malignos. Por llegada, 15, y con la regla del 15 delante, 36. Pero dos quedan para el viernes.\n• Para **no mirar** las poco sospechosas: 71.579 € de ahorro al año (23.579 después de pagar el programa) y unos **88 malignos** sin ver.\n• Lo que nadie sabe todavía: cómo funciona con las muestras de **este** hospital.',
      enunciado: 'La jefa pregunta: "Entonces, ¿lo compro o no?". ¿Qué le recomiendas?',
      opciones: [
        { texto: 'No comprarlo, y no dejar ninguna muestra sin mirar. Probar unos meses un árbol propio solo para **ordenar** la cola, con un máximo de días de espera, y apuntar cada maligno que el modelo ponga al final.', porque: 'Usa el modelo para lo que hace bien, y si se equivoca, alguien lo ve igualmente. El tope de días protege a los que da por seguros. Y la prueba mide lo único que falta: cómo va con **sus** muestras.' },
        { texto: 'Comprarlo y no mirar solo lo que tenga una sospecha de 0,01 o menos: así el riesgo es pequeño.', porque: 'Con ese límite se ahorran 14.895 €, y el programa cuesta 48.000. Pierde dinero, y aun así unos 32 malignos al año se quedarían sin mirar. Ni ahorra ni protege.' },
        { texto: 'Comprarlo: detecta el 88,5 %, bastante más que el 76 % de la regla de ahora.', porque: 'Es verdad que gana a la regla, pero la regla solo decide qué se mira **antes**: después se mira todo. La oferta es dejar de mirar. Y para ordenar, tu árbol de 6 medidas hace lo mismo sin los 48.000 €.' },
        { texto: 'No usar ningún modelo. Si se le escapa aunque sea uno, no es de fiar.', porque: 'Por orden de llegada, el martes por la tarde quedan 28 malignos por ver. Con el modelo, 3. Rechazarlo **también** tiene un coste: la espera de 25 personas, o de 4 si se usa siempre la regla del 15. Lo que no es de fiar es dejarlo decidir solo.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Una columna interroga a otra:** si el perímetro no es unas 6 veces el radio, algo está mal escrito.',
      '**¿Qué medida distingue más?** `(media_a - media_b) / df.std()`: sin unidades, se pueden comparar.',
      '**Muchas columnas no son mucha información:** si dos tienen una correlación de más de 0,8, elige una.',
      '**Cuenta los dos fallos por separado:** los que se escapan y las falsas alarmas. No valen lo mismo.',
      '**Pon el mismo examen a todos,** también a la regla que se usa hoy. Es el listón.',
      '**Un examen puede ser suerte:** repite con `random_state` del 0 al 19 y cuenta la **media** y el peor.',
      '**`recall_score(…, pos_label="M")`:** ¿el 100 % **de quién**?',
      '**`predict_proba(X)[:, 1]`** da la sospecha, para **ordenar**. Ordenar no es lo mismo que dejar de mirar.',
    ],
    codigo: `import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import recall_score

df = pd.DataFrame({
    "radio": [9, 10, 11, 12, 12, 13, 14, 15, 16, 17] * 4,
    "bocados": [1, 0, 2, 1, 3, 2, 6, 5, 7, 8] * 4,
    "real": ["B", "B", "B", "B", "M", "B", "M", "B", "M", "M"] * 4
})
medidas = ["radio", "bocados"]

# Varios exámenes, y no solo uno
notas = []
for semilla in range(20):
    entreno, examen = train_test_split(df, train_size=0.8, random_state=semilla)
    modelo = DecisionTreeClassifier(max_depth=1, random_state=42)
    modelo.fit(entreno[medidas], entreno["real"])
    notas.append(recall_score(examen["real"], modelo.predict(examen[medidas]), pos_label="M"))
print("Media:", round(np.mean(notas), 2), "· Peor:", round(np.min(notas), 2))

# La cola, de más a menos sospecha
cola = examen.copy()
cola["sospecha"] = modelo.predict_proba(examen[medidas])[:, 1]
print(cola.sort_values(["sospecha", "bocados"], ascending=[False, False]))`,
  },

  test: [
    {
      pregunta: 'Un informe dice: "Nuestro filtro de spam detecta el **99 %**". Miras el código y pone `recall_score(real, dice, pos_label="normal")`. ¿Qué significa ese 99 %?',
      opciones: [
        'Que reconoce al 99 % de los correos normales. Del spam no dice nada',
        'Que detecta el 99 % del spam',
        'Que acierta en el 99 % de los correos',
        'Que de cada 100 avisos de spam, 99 son buenos',
      ],
      correcta: 0,
      explicacion: '`pos_label` es el grupo que se busca. Aquí se han buscado los **normales**, que son casi todos y los más fáciles. Para el spam hay que poner `pos_label="spam"`.',
    },
    {
      pregunta: 'El recall de un modelo en cinco exámenes con repartos distintos. ¿Qué se muestra?',
      codigoPregunta: `import numpy as np

recall = [0.90, 0.80, 1.00, 0.70, 0.85]
print(round(np.mean(recall), 2), np.min(recall))`,
      opciones: ['`0.85 0.7`', '`1.0 0.7`', '`0.85 1.0`', '`0.9 0.7`'],
      correcta: 0,
      explicacion: 'La media es 4,25 entre 5: **0,85**. Y el peor examen, 0,7. Si alguien te enseña solo el 1,0, te está contando su mejor día.',
    },
    {
      pregunta: '`modelo.classes_` es `["No", "Sí"]`. Quieres llamar antes a los clientes con más probabilidad de irse (`"Sí"`). ¿Qué columna guardas?',
      opciones: [
        '`modelo.predict_proba(X)[:, 1]`, y ordenas de más a menos',
        '`modelo.predict_proba(X)[:, 0]`, y ordenas de más a menos',
        '`modelo.predict(X)`, y ordenas de más a menos',
        '`modelo.predict_proba(X)`, entera',
      ],
      correcta: 0,
      explicacion: 'Las columnas van en el orden de `classes_`, y se cuenta desde 0: la del "Sí" es la **1**. Con la 0 llamarías primero a los más fieles. Y `predict` solo da "Sí" o "No": no dice quién va antes.',
    },
    {
      pregunta: 'Para predecir el precio de un piso tienes `metros`, `pies_cuadrados` y `anio`. Las dos primeras tienen una correlación de 0,99. ¿Qué haces?',
      opciones: [
        'Me quedo con `metros` y con `anio`: la otra repite lo mismo',
        'Uso las tres: cuantas más columnas, más información',
        'Quito `anio`, porque no se parece a las demás',
        'Quito `metros` y `pies_cuadrados`, porque están repetidas',
      ],
      correcta: 0,
      explicacion: 'Es el mismo dato en dos unidades. `anio` es la que aporta algo **distinto**. Y si quitas las dos repetidas, te quedas sin el tamaño, que es lo que más pesa en el precio.',
    },
    {
      pregunta: 'Un aeropuerto tiene un modelo que da a cada maleta una sospecha. Encuentra el 90 % de las peligrosas. Proponen **no revisar** las de sospecha baja, para ahorrar. ¿Qué contestas?',
      opciones: [
        'Que sirva para decidir cuáles se miran antes o con más cuidado, y que se sigan revisando todas',
        'Que adelante: un 90 % es una nota muy alta',
        'Que se tire el modelo: si no llega al 100 %, no sirve',
        'Que se suba el límite, para ahorrar aún más',
      ],
      correcta: 0,
      explicacion: '1 de cada 10 maletas peligrosas estaría entre las que **no se miran**. Para ordenar, ese fallo solo cuesta un retraso. Para saltárselas, cuesta que nadie la vea. El mismo modelo puede ser bueno para una cosa y malo para la otra.',
    },
  ],
};
