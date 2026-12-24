// Tema PY-20 · EDA: de categorías a números
// `sklearn` (scikit-learn) se descarga mientras lees, como pandas: de ahí sale LabelEncoder.
// Datos: inspecciones.csv es una muestra real de Chicago (CC0). bebidas.csv y reservas_hotel.csv son inventados (py notas/hacer_datos_py20.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'sklearn'],

  paraQue: 'Un hotel quiere saber qué reservas se van a cancelar. Tiene el canal ("Web", "Agencia"), la habitación ("Doble", "Suite") y el desayuno ("Sí", "No"). Con textos no se hacen medias, ni correlaciones, ni modelos: hay que pasarlos a **números**. Pero si los numeras de cualquier manera, el ordenador creerá que "Web" vale el doble que "Agencia". En este tema aprendes a hacerlo **sin inventarte nada**.',

  explicacion: {
    bullets: [
      'Una **variable categórica** guarda etiquetas, no cantidades: un color, una talla, un sí o un no.',
      'Hay tres tipos. **Nominal**: sin orden (la ciudad). **Ordinal**: con orden (bajo, medio, alto). **Binaria**: solo dos valores (sí o no).',
      '**Codificar** es pasar esas etiquetas a números, para poder calcular con ellas o dárselas a un modelo.',
      'Binaria → una columna de **0 y 1**. Su media, por 100, es el porcentaje de unos.',
      'Ordinal → **0, 1, 2…** en el orden que tú dices. En inglés, **Label Encoding**.',
      'Nominal → **una columna de 0 y 1 por cada categoría**. En inglés, **One-Hot Encoding**. Lo hace `pd.get_dummies`.',
      'Si a una nominal le pones 1, 2, 3, te inventas un orden: que Reus es "más" que Lleida.',
      'Un número también puede ser una etiqueta: un código postal, un dorsal, un número de cliente. Haz la prueba: ¿tiene sentido su **media**?',
    ],
    sintaxis: [
      { codigo: 'df["talla"].unique()', nota: 'Siempre lo primero: qué categorías hay y cómo están escritas.' },
      { codigo: 'df["socio_num"] = df["socio"].map({"Sí": 1, "No": 0})', nota: '`map` cambia cada valor por su pareja del diccionario. Lo que **no** está en el diccionario se queda en hueco.' },
      { codigo: 'df["es_web"] = (df["canal"] == "Web").astype(int)', nota: 'Otra forma para dos valores: la comparación da `True` o `False`, y `astype(int)` lo pasa a 1 o 0.' },
      { codigo: 'orden = {"S": 0, "M": 1, "L": 2}', nota: 'Para una ordinal, **tú** escribes el orden. Después, `df["talla"].map(orden)`.' },
      { codigo: 'tabla = pd.get_dummies(df, columns=["canal"], prefix="canal", dtype=int)', nota: 'Una columna por canal: `canal_Agencia`, `canal_Web`… La columna `canal` **desaparece**. Sin `dtype=int` salen `True` y `False`.' },
      { codigo: 'from sklearn.preprocessing import LabelEncoder', nota: '`sklearn` es la librería de los modelos. `LabelEncoder` numera solo, pero **por orden alfabético**.' },
      { codigo: 'df["codigo"] = LabelEncoder().fit_transform(df["talla"])', nota: '`fit` mira qué categorías hay; `transform` pone los números. Aquí, las dos cosas de una vez.' },
    ],
    operadoresTitulo: 'Qué hacer con cada columna',
    operadoresColumnas: ['Columna', 'Cómo se codifica'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Binaria', significa: '0 y 1, con `map` o con `==`', ejemplo: 'Con o sin leche' },
      { op: 'Ordinal', significa: '0, 1, 2… en **su** orden, con `map`', ejemplo: 'La talla' },
      { op: 'Nominal, pocas categorías', significa: 'Una columna para cada una, con `get_dummies`', ejemplo: 'El canal' },
      { op: 'Nominal, muchas categorías', significa: 'Primero **junta** las parecidas y las raras ("Otros"); después, `get_dummies`', ejemplo: 'El país' },
      { op: 'Identificador', significa: 'No se codifica: se **quita**. Solo dice qué fila es', ejemplo: 'N.º de pedido' },
      { op: 'Número que es etiqueta', significa: 'Trátalo como nominal', ejemplo: 'Código postal' },
    ],
    ejemplos: [
      {
        titulo: '¿De qué tipo es cada columna?',
        codigo: `import pandas as pd

carta = pd.DataFrame({
    "bebida": ["Café", "Té", "Zumo", "Café", "Batido", "Té"],
    "tamano": ["Mediano", "Pequeño", "Grande", "Grande", "Mediano", "Pequeño"],
    "leche": ["Sí", "No", "No", "No", "Sí", "No"],
    "cp": [8001, 17001, 8001, 25001, 17001, 8001]
})

for columna in ["bebida", "tamano", "leche"]:
    print(columna, "→", carta[columna].nunique(), "categorías:", list(carta[columna].unique()))

print("Código postal medio:", round(carta["cp"].mean()))`,
        comentarios: [
          '`bebida` es **nominal**: un té no va antes ni después que un zumo.',
          '`tamano` es **ordinal**: todo el mundo los pondría en el mismo orden.',
          '`leche` es **binaria**: dos valores y ninguno más.',
          '`cp` parece un número y es una etiqueta. Su media, 13834, no es de ningún sitio. Es nominal.',
        ],
        minireto: {
          pregunta: 'Cambia el último `"Té"` por `"té"`. ¿Cuántas bebidas hay ahora?',
          respuesta: '**Cinco**. Para Python, `"Té"` y `"té"` son dos cosas distintas, y al codificar tendrías dos columnas. Por eso primero se mira `unique()`.',
        },
      },
      {
        titulo: 'Binaria: de "Sí" y "No" a 1 y 0',
        codigo: `import pandas as pd

socios = pd.DataFrame({
    "socio": ["Ana", "Blas", "Carla", "Dani", "Eva", "Fran", "Gala", "Hugo"],
    "renueva": ["Sí", "No", "Sí", "Sí", "No", "Sí", "Sí", "Sí"]
})

# Forma 1: todos a 0, y a 1 los que cumplen
socios["forma_1"] = 0
socios.loc[socios["renueva"] == "Sí", "forma_1"] = 1

# Forma 2: un diccionario con las parejas
socios["forma_2"] = socios["renueva"].map({"Sí": 1, "No": 0})
print(socios)

print("Renuevan:", socios["forma_2"].sum())
print("Porcentaje:", socios["forma_2"].mean() * 100)`,
        comentarios: [
          'Las dos formas dan lo mismo. La primera es la que más verás por ahí; `map` es más corta.',
          'La **suma** de una columna de 0 y 1 cuenta los unos. Su **media** es la parte de unos: 6 de 8, un 75 %.',
          'Pon el 1 en lo que te interesa contar. Así, "la media de `renueva`" se lee sola.',
          '`replace({"Sí": 1, "No": 0})` también cambia los valores, pero pandas deja la columna marcada como **objeto**, no como número. Con `map` sale numérica.',
        ],
        minireto: {
          pregunta: 'Cambia el primer `"No"` por `"no"`, en minúscula. ¿Qué pone cada forma en esa fila?',
          respuesta: 'La forma 1 pone un **0**, que aquí acierta de casualidad. `map` deja un **hueco**, porque `"no"` no está en el diccionario: te está avisando. Y el porcentaje sube al 85,7 %, porque la media se salta los huecos.',
        },
      },
      {
        titulo: 'LabelEncoder numera por orden alfabético',
        codigo: `import pandas as pd
from sklearn.preprocessing import LabelEncoder

encuesta = pd.DataFrame({"nivel": ["Bajo", "Alto", "Medio", "Bajo", "Alto"]})

le = LabelEncoder()
encuesta["codigo"] = le.fit_transform(encuesta["nivel"])
print(encuesta)

# ¿Qué número le ha tocado a cada uno? El primero es el 0
print(list(le.classes_))`,
        comentarios: [
          '`le` es el codificador. Primero se crea, con sus paréntesis, y después se usa.',
          'No sabe qué quiere decir "Alto". Solo ve letras: A, B, M. Así que Alto es 0, **menos que Bajo**.',
          '`le.classes_` es la lista de categorías en el orden de sus números. Míralo siempre.',
          'No sale ningún error. La tabla parece perfecta, y todas las medias que calcules después estarán mal.',
        ],
        minireto: {
          pregunta: 'Cambia los dos `"Alto"` por `"Muy alto"`. ¿Está bien ahora el orden?',
          respuesta: 'Sí: Bajo 0, Medio 1, Muy alto 2. Pero es **pura suerte**: coincide con el abecedario. No puedes dejar tu análisis en manos de cómo se llama cada nivel.',
        },
      },
      {
        titulo: 'Ordinal: el orden lo pones tú',
        codigo: `import pandas as pd

cafes = pd.DataFrame({
    "tamano": ["Grande", "Pequeño", "Extra", "Mediano"],
    "precio": [3.2, 2.1, 3.9, 2.6]
})
orden = ["Pequeño", "Mediano", "Grande", "Extra"]

# Con un bucle: la posición en la lista es el número
cafes["con_bucle"] = 0
for i, tamano in enumerate(orden):
    cafes.loc[cafes["tamano"] == tamano, "con_bucle"] = i

# Con map: las parejas, escritas a mano
cafes["con_map"] = cafes["tamano"].map({"Pequeño": 0, "Mediano": 1, "Grande": 2, "Extra": 3})

print(cafes.sort_values("con_map"))
print("Posición de Grande en la lista:", orden.index("Grande"))`,
        comentarios: [
          '`enumerate` da la posición y el valor: en la primera vuelta, 0 y "Pequeño".',
          'Ahora puedes ordenar por tamaño, o filtrar "de Mediano para arriba" con `>= 1`.',
          '`lista.index(valor)` dice en qué posición está un valor. Es la misma idea, para un solo dato.',
          'Los números dicen el **orden**, no la distancia. De 0 a 1 y de 1 a 2 hay un paso, pero no tiene por qué ser el mismo salto de precio.',
        ],
        minireto: {
          pregunta: 'Cambia `"Extra"` por `"XL"` solo en la tabla, no en `orden`. ¿Qué pone cada forma?',
          respuesta: 'El bucle deja un **0**: tu café más grande pasa a ser "Pequeño", sin avisar. `map` deja un hueco (`NaN`). Por eso, después de un `map`, se mira `isna().sum()`.',
        },
      },
      {
        titulo: 'Nominal: una columna para cada categoría',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": [1, 2, 3, 4, 5],
    "canal": ["Web", "Tienda", "Teléfono", "Web", "Tienda"],
    "importe": [30, 45, 90, 25, 50]
})

tabla = pd.get_dummies(pedidos, columns=["canal"], prefix="canal", dtype=int)
print(tabla)

# Cada columna sirve para filtrar, contar o sacar un porcentaje
print("Pedidos por la web:", tabla["canal_Web"].sum())
print("Importe medio en la web:", tabla[tabla["canal_Web"] == 1]["importe"].mean())`,
        comentarios: [
          'En cada fila hay **un solo 1**: el de su canal. Ningún canal vale más que otro.',
          'La columna `canal` ya no está: la han sustituido tres. La tabla pasa de 3 columnas a 5.',
          '`columns` lleva **corchetes**, aunque sea una sola. Si no lo pones, codifica todos los textos de la tabla.',
          '`prefix` es lo que va delante del nombre. Sin él, usa el de la columna original.',
        ],
        minireto: {
          pregunta: 'Quita el `, dtype=int`. ¿Qué cambia en la tabla? ¿Y en la suma?',
          respuesta: 'Salen `True` y `False`, pero la suma sigue siendo 2: para Python, `True` cuenta como 1. Algunas herramientas sí piden números; se pasan con `astype(int)`.',
        },
      },
      {
        titulo: 'Demasiadas categorías: primero, simplifica',
        codigo: `import pandas as pd

visitas = pd.DataFrame({
    "pais": ["España", "Francia", "ESPAÑA", "Malta", "Francia", "España",
             "Perú", "Francia", "España", "Islandia", "España", "Francia"]
})
print("Columnas sin simplificar:", pd.get_dummies(visitas, columns=["pais"]).shape[1])

# 1. El mismo país, escrito igual
visitas["pais"] = visitas["pais"].replace("ESPAÑA", "España")

# 2. Los que salen menos de 2 veces, juntos en "Otros"
cuenta = visitas["pais"].value_counts()
raros = cuenta[cuenta < 2].index
visitas.loc[visitas["pais"].isin(raros), "pais"] = "Otros"

print(visitas["pais"].value_counts())
print("Columnas después:", pd.get_dummies(visitas, columns=["pais"]).shape[1])`,
        comentarios: [
          'Cada categoría es una columna nueva. Con 80 países tendrías 80 columnas, casi todas llenas de ceros.',
          '`cuenta` tiene los países en el índice. `raros` son los nombres de los que salen menos de 2 veces.',
          'Una categoría con una sola fila no enseña nada: no sabes si es así el país o esa visita.',
          'Juntar es **decidir**. "Otros" mezcla Malta y Perú, que no se parecen: escribe en el informe qué has metido dentro.',
        ],
        minireto: {
          pregunta: 'Cambia `cuenta < 2` por `cuenta < 5`. ¿Qué pierdes?',
          respuesta: 'Francia, que tiene 4 visitas, se va a "Otros": quedan España con 5 y Otros con 7. Cuando "Otros" es lo más grande de la tabla, te has pasado.',
        },
      },
      {
        titulo: 'La tabla entera, lista para un modelo',
        codigo: `import pandas as pd

pisos = pd.DataFrame({
    "ref": ["P1", "P2", "P3", "P4"],
    "barrio": ["Centro", "Playa", "Centro", "Norte"],
    "estado": ["Reformar", "Bueno", "Nuevo", "Bueno"],
    "ascensor": ["Sí", "No", "Sí", "Sí"],
    "precio": [210, 260, 340, 190]
})

pisos["estado_num"] = pisos["estado"].map({"Reformar": 0, "Bueno": 1, "Nuevo": 2})
pisos["ascensor_num"] = pisos["ascensor"].map({"Sí": 1, "No": 0})

# get_dummies con una sola columna da solo las nuevas. concat las pega al lado
barrios = pd.get_dummies(pisos["barrio"], prefix="barrio", dtype=int)
lista = pd.concat([pisos, barrios], axis=1)

# Fuera los textos originales y la referencia
lista = lista.drop(columns=["ref", "barrio", "estado", "ascensor"])
print(lista)`,
        comentarios: [
          'Cada columna, según su tipo: `estado` es ordinal; `ascensor`, binaria, y `barrio`, nominal.',
          '`axis=1` pega las tablas una **al lado** de otra. Las filas se emparejan por su número.',
          '`ref` se quita: es un identificador. No dice nada del precio.',
          'No borres los textos hasta el final. Los necesitas para comprobar que cada número está en su sitio.',
        ],
        minireto: {
          pregunta: 'Quita `"barrio"` de la lista del `drop`. ¿Funciona el código? ¿Qué tiene de malo?',
          respuesta: 'Funciona, pero en la tabla queda una columna de **texto**. En cuanto se la des a un modelo, fallará con "no puedo convertir Centro en un número".',
        },
      },
    ],
    erroresTipicos: [
      'Usar `LabelEncoder` con una ordinal. Pone "Alto" antes que "Bajo", porque va por el abecedario.',
      'Numerar una nominal (Web 1, Tienda 2, Teléfono 3) y calcular su media. El canal medio no existe.',
      'Tapar con `fillna(0)` los huecos que deja un `map`. Un hueco ahí quiere decir "esta categoría no estaba en tu diccionario".',
      'Codificar antes de limpiar: `"Web"`, `"web"` y `"WEB"` se convierten en tres columnas.',
    ],
  },

  videos: [
    {
      titulo: 'Machine Learning Tutorial Python - 6: Dummy Variables & One Hot Encoding',
      canal: 'codebasics',
      url: 'https://www.youtube.com/watch?v=9yl6-HEY7_s&t=98s',
      duracion: '22 min (bastan 6, desde el 1:38)',
      idioma: 'Inglés',
      nota: 'De 1:38 a 7:48: nominal y ordinal, y `get_dummies`. `LabelEncoder` sale en el 12:45. Lo demás ya es un modelo, que llega más adelante.',
      comprobado: '2026-12-23',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Un gimnasio prepara una tabla para predecir qué socios se darán de baja. Tiene la `ciudad` (Girona, Lleida o Reus), el `nivel` (principiante, intermedio o avanzado), si tiene `entrenador` (sí o no) y el `codigo_postal`. Cuatro personas proponen cómo pasarla a números. ¿Qué propuesta es buena?',
      opciones: [
        { texto: '"Una columna de 0 y 1 para cada ciudad; el nivel, 0, 1 y 2 en su orden; y el entrenador, 1 o 0"', porque: 'Cada columna, según su tipo: nominal, ordinal y binaria. Ningún número dice algo que no estuviera ya en el texto.' },
        { texto: '"Girona 1, Lleida 2 y Reus 3: así ocupa una sola columna"', porque: 'Ocupa menos, pero dice que Reus es **el triple** que Girona. El modelo se lo cree y buscará una relación que no existe.' },
        { texto: '"El código postal se queda como está, que ya es un número"', porque: 'Es una etiqueta escrita con cifras. El 25001 no es "más" que el 8001. Se trata como una nominal y, como hay muchos, primero se agrupan por zona.' },
        { texto: '"LabelEncoder a todo, y así no hay que pensar"', porque: 'Pondría avanzado 0, intermedio 1 y principiante 2: el orden, **al revés**. Y a las ciudades les inventaría uno.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda de ropa calcula el tamaño de la caja según la talla: a más número, caja más grande. Este es el código que pone los números. ¿Qué se muestra?',
      codigo: `from sklearn.preprocessing import LabelEncoder

tallas = ["S", "L", "M", "S"]
le = LabelEncoder()
print(le.fit_transform(tallas))`,
      opciones: [
        { texto: '`[2 0 1 2]`', porque: 'Va por el abecedario: L es 0, M es 1 y S es 2. La tienda mandaría las camisetas pequeñas en la caja más grande, y las grandes **no cabrían** en la suya. Y sin ningún mensaje de error.' },
        { texto: '`[0 2 1 0]`', porque: 'Es lo que querían: S, M y L en su orden. Pero `LabelEncoder` no sabe de tallas. Ese orden hay que escribirlo a mano: `{"S": 0, "M": 1, "L": 2}`.' },
        { texto: '`[0 1 2 0]`', porque: 'Sería numerar según van apareciendo. `LabelEncoder` primero mira todas las categorías y las **ordena alfabéticamente**.' },
        { texto: '`[1 0 0 1]`', porque: 'Son tres tallas, así que hacen falta tres números. Una columna de 0 y 1 es para dos categorías, o para una sola columna de `get_dummies`.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una escuela de cocina online decide dónde anunciarse. "**Instagram** nos trae la mitad de los alumnos: todo el presupuesto ahí". Tú tienes una columna que nadie ha mirado: si el alumno **sigue** a los tres meses. (Datos inventados.)',
      enunciado: 'Completa los huecos para pasar la tabla a números: `sigue` es binaria (1 si sigue), `plan` es ordinal (de menos a más tiempo) y `canal`, nominal (una columna de 0 y 1 para cada uno).',
      plantilla: `import pandas as pd

alumnos = pd.DataFrame({
    "canal": ["Instagram", "Amigos", "Instagram", "Google", "Instagram", "Amigos", "Instagram",
              "Instagram", "Google", "Amigos", "Instagram", "Amigos", "Instagram", "Google"],
    "plan": ["Mes", "Año", "Mes", "Trimestre", "Trimestre", "Año", "Mes",
             "Mes", "Mes", "Trimestre", "Mes", "Mes", "Año", "Año"],
    "sigue": ["No", "Sí", "No", "Sí", "Sí", "Sí", "No",
              "No", "No", "Sí", "No", "No", "Sí", "Sí"]
})

alumnos["sigue_num"] = alumnos["sigue"].[[map]]({"Sí": 1, "No": [[0]]})

orden = {"Mes": 0, "Trimestre": [[1]], "Año": 2}
alumnos["plan_num"] = alumnos["plan"].map([[orden]])

nominales = ["canal"]
tabla = pd.[[get_dummies]](alumnos, columns=nominales, dtype=[[int]])
ver = ["sigue_num", "plan_num", "canal_Amigos", "canal_Google", "canal_Instagram"]
print(tabla[ver].head(4))

print("Alumnos de Instagram:", tabla["canal_Instagram"].[[sum]]())
siguen = (alumnos.groupby("canal")["sigue_num"].mean() * 100).round(1)
print(siguen)`,
      solucion: `import pandas as pd

alumnos = pd.DataFrame({
    "canal": ["Instagram", "Amigos", "Instagram", "Google", "Instagram", "Amigos", "Instagram",
              "Instagram", "Google", "Amigos", "Instagram", "Amigos", "Instagram", "Google"],
    "plan": ["Mes", "Año", "Mes", "Trimestre", "Trimestre", "Año", "Mes",
             "Mes", "Mes", "Trimestre", "Mes", "Mes", "Año", "Año"],
    "sigue": ["No", "Sí", "No", "Sí", "Sí", "Sí", "No",
              "No", "No", "Sí", "No", "No", "Sí", "Sí"]
})

alumnos["sigue_num"] = alumnos["sigue"].map({"Sí": 1, "No": 0})

orden = {"Mes": 0, "Trimestre": 1, "Año": 2}
alumnos["plan_num"] = alumnos["plan"].map(orden)

nominales = ["canal"]
tabla = pd.get_dummies(alumnos, columns=nominales, dtype=int)
ver = ["sigue_num", "plan_num", "canal_Amigos", "canal_Google", "canal_Instagram"]
print(tabla[ver].head(4))

print("Alumnos de Instagram:", tabla["canal_Instagram"].sum())
siguen = (alumnos.groupby("canal")["sigue_num"].mean() * 100).round(1)
print(siguen)`,
      salida: `   sigue_num  plan_num  canal_Amigos  canal_Google  canal_Instagram
0          0         0             0             0                1
1          1         2             1             0                0
2          0         0             0             0                1
3          1         1             0             1                0
Alumnos de Instagram: 7
canal
Amigos       75.0
Google       66.7
Instagram    28.6
Name: sigue_num, dtype: float64`,
      pistas: [
        'Hay una herramienta para cada tipo: con un diccionario (binaria y ordinal) o con una función de pandas que crea columnas (nominal). El trimestre va entre el mes y el año.',
        'El método que usa un diccionario es `map`. Al segundo le das el que ya está guardado en `orden`. La función es `get_dummies`, y para que salgan 0 y 1 en vez de `True` y `False`, `dtype=int`. Los unos se cuentan con `sum`.',
      ],
      explicacion: [
        ['alumnos["sigue_num"] = alumnos["sigue"].map({"Sí": 1, "No": 0})', 'Binaria. El 1 va en lo que quieres contar: los que siguen.'],
        ['orden = {"Mes": 0, "Trimestre": 1, "Año": 2}', 'Ordinal. Por el abecedario, el año iría el primero.'],
        ['tabla = pd.get_dummies(alumnos, columns=nominales, dtype=int)', 'Nominal. `canal` desaparece y llegan tres columnas.'],
        ['siguen = (alumnos.groupby("canal")["sigue_num"].mean() * 100).round(1)', 'La media de una columna de 0 y 1 es la parte de unos: aquí, el porcentaje que sigue.'],
      ],
      errores: [
        'Poner todo en Instagram: trae a la mitad, 7 de 14, pero solo sigue el **28,6 %**. De los que llegan por un amigo se queda el 75 %. Un canal se mide por los que se quedan.',
        'Echarle toda la culpa a Instagram: mira la columna `plan`. De los 7 que pagaron un solo mes no sigue **ninguno**, y 5 venían de Instagram. A lo mejor el problema no es el anuncio, sino el plan que ofrece.',
        'Decidir con 14 alumnos. Sirve para saber qué preguntar, no para mover el presupuesto de un año.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una academia de inglés pregunta a sus alumnos si la recomendarían. El director ha contado los `"Sí"`: "Solo el **33,3 %**. Cancelad la campaña de trae a un amigo". Pero cada uno contestó escribiendo a mano. (Datos inventados.)',
      enunciado: 'En `respuesta` hay `"Sí"`, `"si"`, `"SI"`, `"s"`, `"No"`, `"NO"`, `"n"`… y un `"ns/nc"` (no sabe, no contesta), que **no** es un no.\n• Guarda en `pct_director` el porcentaje de respuestas que son exactamente `"Sí"`.\n• Crea `recomienda`: 1 si es un sí, 0 si es un no y un hueco si no contesta. Pasa antes el texto a minúsculas con `.str.lower()`.\n• Guarda en `sin_respuesta` cuántos huecos tiene.\n• Guarda en `pct_real` el porcentaje de `recomienda`, y en `por_turno`, el de cada turno.\nTodos los porcentajes, con un decimal. Muéstralo como en la salida.',
      codigoInicial: `import pandas as pd

encuesta = pd.DataFrame({
    "turno": ["Mañana", "Tarde"] * 9,
    "respuesta": ["Sí", "No", "si", "Sí", "Sí", "no", "SI", "NO", "No",
                  "si", "s", "No", "ns/nc", "Sí", "Sí", "n", "no", "Sí"]
})
`,
      salida: `Según el director: 33.3 %
No contestan: 1
La recomiendan: 58.8 %
turno
Mañana    75.0
Tarde     44.4
Name: recomienda, dtype: float64`,
      solucion: `import pandas as pd

encuesta = pd.DataFrame({
    "turno": ["Mañana", "Tarde"] * 9,
    "respuesta": ["Sí", "No", "si", "Sí", "Sí", "no", "SI", "NO", "No",
                  "si", "s", "No", "ns/nc", "Sí", "Sí", "n", "no", "Sí"]
})

pct_director = round((encuesta["respuesta"] == "Sí").mean() * 100, 1)
print("Según el director:", pct_director, "%")

parejas = {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0}
encuesta["recomienda"] = encuesta["respuesta"].str.lower().map(parejas)

sin_respuesta = encuesta["recomienda"].isna().sum()
print("No contestan:", sin_respuesta)

pct_real = round(encuesta["recomienda"].mean() * 100, 1)
print("La recomiendan:", pct_real, "%")

por_turno = (encuesta.groupby("turno")["recomienda"].mean() * 100).round(1)
print(por_turno)`,
      tambienValen: [
        `import pandas as pd
import numpy as np

encuesta = pd.DataFrame({
    "turno": ["Mañana", "Tarde"] * 9,
    "respuesta": ["Sí", "No", "si", "Sí", "Sí", "no", "SI", "NO", "No",
                  "si", "s", "No", "ns/nc", "Sí", "Sí", "n", "no", "Sí"]
})
pct_director = round(encuesta[encuesta["respuesta"] == "Sí"].shape[0] / len(encuesta) * 100, 1)
print(f"Según el director: {pct_director} %")
encuesta["respuesta"] = encuesta["respuesta"].str.lower()
encuesta["recomienda"] = np.nan
encuesta.loc[encuesta["respuesta"].isin(["sí", "si", "s"]), "recomienda"] = 1
encuesta.loc[encuesta["respuesta"].isin(["no", "n"]), "recomienda"] = 0
sin_respuesta = encuesta["recomienda"].isnull().sum()
print(f"No contestan: {sin_respuesta}")
pct_real = round(encuesta["recomienda"].sum() / encuesta["recomienda"].count() * 100, 1)
print(f"La recomiendan: {pct_real} %")
por_turno = round(encuesta.groupby("turno")["recomienda"].mean() * 100, 1)
print(por_turno)`,
      ],
      pruebas: [
        ['pct_director != 0.3 and round(float(pct_director), 1) != 6', '`pct_director` es un porcentaje: la media de `encuesta["respuesta"] == "Sí"`, por 100.'],
        ['pct_director == 33.3', '`pct_director` tendría que valer 33.3: la parte de respuestas que son exactamente `"Sí"`. Calcúlalo con la columna como venía, antes de pasarla a minúsculas.'],
        ['encuesta.shape[0] == 18', 'En `encuesta` tienen que seguir las 18 respuestas. El `"ns/nc"` se queda, con un hueco en `recomienda`.'],
        ["encuesta['recomienda'].isna().sum() != 0", 'El `"ns/nc"` tiene un número en `recomienda`. No contestar no es un no: déjalo fuera del diccionario, y `map` pondrá un hueco.'],
        ["encuesta['recomienda'].isna().sum() == 1", 'En `recomienda` hay huecos de más: alguna forma de escribir sí o no falta en el diccionario. Después del `.str.lower()` quedan `"sí"`, `"si"`, `"s"`, `"no"` y `"n"`.'],
        ["encuesta['recomienda'].sum() == 10", '`recomienda` tendría que tener 10 unos y 7 ceros. El 1 es para los que **sí** la recomiendan.'],
        ['sin_respuesta == 1', '`sin_respuesta` tendría que valer 1: los huecos de `recomienda`.'],
        ['pct_real != 55.6', 'En `pct_real` has dividido entre las 18 respuestas. El que no contesta no cuenta: `mean()` ya se lo salta.'],
        ['pct_real == 58.8', '`pct_real` tendría que valer 58.8: la media de `recomienda`, por 100.'],
        ["[round(float(v), 1) for v in por_turno] == [75, 44.4]", '`por_turno` tendría que dar 75.0 por la mañana y 44.4 por la tarde: agrupa por `turno` y calcula la media de `recomienda`, por 100.'],
      ],
      pistas: [
        'Mira primero `encuesta["respuesta"].str.lower().unique()`: ¿cuántas formas de escribirlo quedan? Cada una necesita su pareja en el diccionario, menos la que no quieres contar.',
        '`parejas = {"sí": 1, "si": 1, "s": 1, "no": 0, "n": 0}` y `encuesta["recomienda"] = encuesta["respuesta"].str.lower().map(parejas)`. El porcentaje es la media por 100: `round(encuesta["recomienda"].mean() * 100, 1)`.',
      ],
      explicacion: [
        ['pct_director = round((encuesta["respuesta"] == "Sí").mean() * 100, 1)', 'Lo que hizo el director: 6 de 18. Para Python, `"si"` y `"SI"` no son `"Sí"`.'],
        ['encuesta["recomienda"] = encuesta["respuesta"].str.lower().map(parejas)', 'Las minúsculas juntan `"No"`, `"NO"` y `"no"`. El diccionario se encarga del resto.'],
        ['sin_respuesta = encuesta["recomienda"].isna().sum()', 'La comprobación después de un `map`. Hay un hueco, y sabes cuál es. Si salieran cinco, faltaría alguna pareja.'],
        ['por_turno = (encuesta.groupby("turno")["recomienda"].mean() * 100).round(1)', 'La media de unos y ceros, turno a turno.'],
      ],
      errores: [
        'Cancelar la campaña: la recomienda el **58,8 %**, no el 33,3 %. Cuatro alumnos contentos no contaban por una tilde o una mayúscula.',
        'Quedarte con la media de todos: por la mañana la recomiendan 3 de cada 4; por la tarde, ni la mitad. La pregunta buena es **qué pasa por la tarde**: ¿otro profesor, grupos más grandes?',
        'Contar el `"ns/nc"` como un no. Bajas el porcentaje con alguien que no ha dicho nada. Se cuenta aparte.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una cadena de restaurantes da **1.000 €** al equipo del local mejor valorado. El programa ha pasado las opiniones a números y dice: "Puerto tiene un 2,8 de media, y Centro, un 1,2. Gana **Puerto**". El equipo de Centro no se lo cree. (Datos inventados.)',
      enunciado: 'Repite lo que hizo el programa y hazlo bien después:\n• Crea `codigo` con `LabelEncoder`, y guarda en `media_mala` la media de `codigo` de cada `local`.\n• Crea `nota`, del 1 al 5, con el orden de verdad: `Muy mala`, `Mala`, `Normal`, `Buena` y `Muy buena`.\n• Guarda en `media` la `nota` media de cada local, y en `premio`, el nombre del local que gana.\n• Crea `queja`: 1 si la `nota` es 1 o 2, y 0 si no. Guarda en `pct_quejas` su porcentaje en cada local.\nMuestra qué categorías ha numerado `LabelEncoder`, en orden, y lo demás, como en la salida.',
      codigoInicial: `import pandas as pd
from sklearn.preprocessing import LabelEncoder

opiniones = pd.DataFrame({
    "local": ["Centro"] * 10 + ["Puerto"] * 10,
    "opinion": ["Buena", "Muy buena", "Buena", "Normal", "Buena",
                "Mala", "Buena", "Muy buena", "Muy mala", "Buena",
                "Normal", "Muy mala", "Normal", "Buena", "Muy mala",
                "Normal", "Mala", "Muy buena", "Normal", "Muy mala"]
})
`,
      salida: `Orden del programa: ['Buena', 'Mala', 'Muy buena', 'Muy mala', 'Normal']
local
Centro    1.2
Puerto    2.8
Name: codigo, dtype: float64
local
Centro    3.6
Puerto    2.6
Name: nota, dtype: float64
El premio es para Centro
local
Centro    20.0
Puerto    40.0
Name: queja, dtype: float64`,
      solucion: `import pandas as pd
from sklearn.preprocessing import LabelEncoder

opiniones = pd.DataFrame({
    "local": ["Centro"] * 10 + ["Puerto"] * 10,
    "opinion": ["Buena", "Muy buena", "Buena", "Normal", "Buena",
                "Mala", "Buena", "Muy buena", "Muy mala", "Buena",
                "Normal", "Muy mala", "Normal", "Buena", "Muy mala",
                "Normal", "Mala", "Muy buena", "Normal", "Muy mala"]
})

le = LabelEncoder()
opiniones["codigo"] = le.fit_transform(opiniones["opinion"])
print("Orden del programa:", list(le.classes_))
media_mala = opiniones.groupby("local")["codigo"].mean()
print(media_mala)

orden = {"Muy mala": 1, "Mala": 2, "Normal": 3, "Buena": 4, "Muy buena": 5}
opiniones["nota"] = opiniones["opinion"].map(orden)
media = opiniones.groupby("local")["nota"].mean()
print(media)

premio = media.idxmax()
print("El premio es para", premio)

opiniones["queja"] = (opiniones["nota"] <= 2).astype(int)
pct_quejas = opiniones.groupby("local")["queja"].mean() * 100
print(pct_quejas)`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import LabelEncoder

opiniones = pd.DataFrame({
    "local": ["Centro"] * 10 + ["Puerto"] * 10,
    "opinion": ["Buena", "Muy buena", "Buena", "Normal", "Buena",
                "Mala", "Buena", "Muy buena", "Muy mala", "Buena",
                "Normal", "Muy mala", "Normal", "Buena", "Muy mala",
                "Normal", "Mala", "Muy buena", "Normal", "Muy mala"]
})
codificador = LabelEncoder()
codificador.fit(opiniones.opinion)
opiniones["codigo"] = codificador.transform(opiniones.opinion)
print(f"Orden del programa: {list(codificador.classes_)}")
media_mala = opiniones.groupby("local")["codigo"].mean()
print(media_mala)
lista_orden = ["Muy mala", "Mala", "Normal", "Buena", "Muy buena"]
opiniones["nota"] = 0
for i, elem in enumerate(lista_orden):
    opiniones.loc[opiniones.opinion == elem, "nota"] = i + 1
media = opiniones.groupby("local")["nota"].mean()
print(media)
premio = media.sort_values(ascending=False).index[0]
print("El premio es para", premio)
opiniones["queja"] = 0
opiniones.loc[opiniones["nota"] < 3, "queja"] = 1
pct_quejas = opiniones.groupby("local")["queja"].mean() * 100
print(pct_quejas)`,
      ],
      pruebas: [
        ["opiniones['codigo'].max() == 4 and opiniones['codigo'].min() == 0", '`codigo` tendría que ir de 0 a 4: `opiniones["codigo"] = le.fit_transform(opiniones["opinion"])`, con `le = LabelEncoder()` antes.'],
        ["[round(float(v), 1) for v in media_mala] == [1.2, 2.8]", '`media_mala` tendría que dar 1.2 en Centro y 2.8 en Puerto: la media de `codigo`, agrupando por `local`.'],
        ["opiniones['nota'].isna().sum() == 0", 'En `nota` hay huecos: alguna opinión no está en tu diccionario, o está escrita de otra forma. Son `Muy mala`, `Mala`, `Normal`, `Buena` y `Muy buena`.'],
        ["not (opiniones['nota'].min() == 0 and opiniones['nota'].max() == 4)", 'El orden puede estar bien, pero la `nota` va del 1 al 5, y la tuya empieza en 0.'],
        ["not (opiniones[opiniones['opinion'] == 'Muy mala']['nota'] == 5).all()", 'La `nota` está al revés: `Muy mala` es un 1 y `Muy buena`, un 5.'],
        ["dict(zip(opiniones['opinion'], opiniones['nota'])) == {'Muy mala': 1, 'Mala': 2, 'Normal': 3, 'Buena': 4, 'Muy buena': 5}", 'Alguna `nota` no está en su sitio. De peor a mejor: `Muy mala` 1, `Mala` 2, `Normal` 3, `Buena` 4 y `Muy buena` 5.'],
        ["[round(float(v), 1) for v in media] == [3.6, 2.6]", '`media` tendría que dar 3.6 en Centro y 2.6 en Puerto: la media de `nota`, no la de `codigo`.'],
        ["premio == 'Centro'", '`premio` tendría que ser el **nombre** del local: `media.idxmax()`.'],
        ["opiniones['queja'].sum() == 6", '`queja` tendría que tener 6 unos: las opiniones con una `nota` de 1 o de 2.'],
        ["[round(float(v)) for v in pct_quejas] == [20, 40]", '`pct_quejas` tendría que dar 20.0 en Centro y 40.0 en Puerto: la media de `queja` de cada local, por 100.'],
      ],
      pistas: [
        'Son dos codificaciones de la misma columna: una la hace la librería sola y la otra la decides tú con un diccionario. Compara los dos órdenes: ¿dónde ha puesto el programa `Muy mala`?',
        '`le = LabelEncoder()` y `le.fit_transform(opiniones["opinion"])`; el orden está en `le.classes_`. La buena: `opiniones["opinion"].map({"Muy mala": 1, "Mala": 2, …})`. Las quejas: `(opiniones["nota"] <= 2).astype(int)`.',
      ],
      explicacion: [
        ['opiniones["codigo"] = le.fit_transform(opiniones["opinion"])', 'Los números van por el abecedario: `Buena` es 0 y `Normal`, 4. No tienen nada que ver con lo buena que es la opinión.'],
        ['opiniones["nota"] = opiniones["opinion"].map(orden)', 'La misma columna, con el orden que entendería un cliente.'],
        ['premio = media.idxmax()', '`idxmax` da el nombre del índice donde está el máximo: aquí, el local.'],
        ['opiniones["queja"] = (opiniones["nota"] <= 2).astype(int)', 'Ahora que hay un orden, se puede preguntar "de aquí para abajo". Con los textos no se podía.'],
      ],
      errores: [
        'Pagar el premio a Puerto: le das 1.000 € al local con **el doble de quejas** (40 % frente a 20 %). El programa no ha fallado; sus números querían decir otra cosa.',
        'Tomarte el 3,6 como si fueran metros. El paso de `Muy mala` a `Mala` no tiene por qué valer lo mismo que el de `Buena` a `Muy buena`. Por eso ayuda dar también el porcentaje de quejas, que no depende de los números que elijas.',
        'Decidir un premio con 10 opiniones por local: cada cliente mueve el porcentaje de quejas 10 puntos. Mira más meses, y que nadie pueda pedir reseñas a sus amigos.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda online regala **un paquete de filtros** para que la gente que compra café empiece a comprárselos. Marketing propone: "Se lo mandamos a todos los que hayan comprado café alguna vez". Cada envío cuesta dinero. (Datos inventados.)',
      enunciado: 'Cada fila es un producto de un pedido, así que un cliente sale varias veces. Necesitas **una fila por cliente**.\n• Crea `tabla` con `get_dummies`: una columna de 0 y 1 por cada `producto`, con el prefijo `compra`.\n• Guarda en `por_cliente` la **suma** de esas columnas para cada `cliente`: cuántas veces ha comprado cada cosa. Muéstralo.\n• Guarda en `de_cafe` cuántos clientes han comprado café alguna vez.\n• Guarda en la lista `objetivo` los que han comprado café **2 veces o más** y **ningún** filtro.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

compras = pd.DataFrame({
    "cliente": ["C1", "C2", "C3", "C1", "C5", "C4", "C6", "C2", "C5", "C7",
                "C8", "C1", "C3", "C6", "C5", "C8", "C4", "C6", "C5", "C8"],
    "producto": ["Café", "Café", "Té", "Filtros", "Café", "Café", "Filtros", "Café", "Taza", "Café",
                 "Té", "Café", "Té", "Café", "Café", "Café", "Té", "Café", "Café", "Café"]
})
`,
      salida: `         compra_Café  compra_Filtros  compra_Taza  compra_Té
cliente                                                     
C1                 2               1            0          0
C2                 2               0            0          0
C3                 0               0            0          2
C4                 1               0            0          1
C5                 3               0            1          0
C6                 2               1            0          0
C7                 1               0            0          0
C8                 2               0            0          1
Han comprado café: 7
Enviar a: ['C2', 'C5', 'C8']`,
      solucion: `import pandas as pd

compras = pd.DataFrame({
    "cliente": ["C1", "C2", "C3", "C1", "C5", "C4", "C6", "C2", "C5", "C7",
                "C8", "C1", "C3", "C6", "C5", "C8", "C4", "C6", "C5", "C8"],
    "producto": ["Café", "Café", "Té", "Filtros", "Café", "Café", "Filtros", "Café", "Taza", "Café",
                 "Té", "Café", "Té", "Café", "Café", "Café", "Té", "Café", "Café", "Café"]
})

tabla = pd.get_dummies(compras, columns=["producto"], prefix="compra", dtype=int)

por_cliente = tabla.groupby("cliente").sum()
print(por_cliente)

de_cafe = (por_cliente["compra_Café"] > 0).sum()
print("Han comprado café:", de_cafe)

elegidos = por_cliente[(por_cliente["compra_Café"] >= 2) & (por_cliente["compra_Filtros"] == 0)]
objetivo = list(elegidos.index)
print("Enviar a:", objetivo)`,
      tambienValen: [
        `import pandas as pd

compras = pd.DataFrame({
    "cliente": ["C1", "C2", "C3", "C1", "C5", "C4", "C6", "C2", "C5", "C7",
                "C8", "C1", "C3", "C6", "C5", "C8", "C4", "C6", "C5", "C8"],
    "producto": ["Café", "Café", "Té", "Filtros", "Café", "Café", "Filtros", "Café", "Taza", "Café",
                 "Té", "Café", "Té", "Café", "Café", "Café", "Té", "Café", "Café", "Café"]
})
nuevas = pd.get_dummies(compras["producto"], prefix="compra")
tabla = pd.concat([compras[["cliente"]], nuevas], axis=1)
por_cliente = tabla.groupby("cliente").sum()
print(por_cliente)
de_cafe = compras[compras["producto"] == "Café"]["cliente"].nunique()
print(f"Han comprado café: {de_cafe}")
objetivo = [c for c in por_cliente.index if por_cliente.loc[c, "compra_Café"] > 1 and por_cliente.loc[c, "compra_Filtros"] == 0]
print("Enviar a:", objetivo)`,
      ],
      pruebas: [
        ["not any(c.startswith('producto_') for c in tabla.columns)", 'Las columnas nuevas se llaman `producto_…`. Se pide el prefijo `compra`: `prefix="compra"`.'],
        ["'cliente' in tabla.columns", 'En `tabla` ya no está `cliente`, y sin él no puedes agrupar. Si no dices nada, `get_dummies` codifica **todos** los textos. Dile cuál quieres: `columns=["producto"]`.'],
        ["'compra_Café' in tabla.columns and 'compra_Filtros' in tabla.columns", 'En `tabla` tendría que haber columnas como `compra_Café` y `compra_Filtros`: `pd.get_dummies(compras, columns=["producto"], prefix="compra", dtype=int)`.'],
        ['tabla.shape[0] == 20', 'En `tabla` tienen que seguir las 20 compras. Se juntan después, en `por_cliente`.'],
        ['por_cliente.shape[0] == 8', '`por_cliente` tendría que tener una fila por cliente, 8 en total: `tabla.groupby("cliente")`.'],
        ["por_cliente['compra_Café'].max() != 1", 'En `por_cliente` no pasa de 1: con `max()` sabes **si** ha comprado, pero no cuántas veces. Es `sum()`.'],
        ["[int(v) for v in por_cliente['compra_Café']] == [2, 2, 0, 1, 3, 2, 1, 2]", '`compra_Café` tendría que sumar 2, 2, 0, 1, 3, 2, 1 y 2, de C1 a C8: `tabla.groupby("cliente").sum()`.'],
        ['de_cafe != 13', '`de_cafe` cuenta **clientes**, no compras: los que tienen más de 0 en `compra_Café`.'],
        ['de_cafe == 7', '`de_cafe` tendría que valer 7: todos menos C3.'],
        ["'C1' not in list(objetivo) and 'C6' not in list(objetivo)", 'En `objetivo` hay alguien que **ya** compra filtros. Falta la segunda condición: `compra_Filtros` igual a 0.'],
        ["list(objetivo) == ['C2', 'C5', 'C8']", '`objetivo` tendría que ser la lista `["C2", "C5", "C8"]`: el `.index` de los que cumplen las dos condiciones.'],
      ],
      pistas: [
        'Son dos pasos: primero, una columna por producto, con un 1 en cada compra. Después, al sumar esos unos por cliente, tienes cuántas veces ha comprado cada cosa.',
        '`tabla = pd.get_dummies(compras, columns=["producto"], prefix="compra", dtype=int)` y `por_cliente = tabla.groupby("cliente").sum()`. El filtro lleva dos condiciones con `&`, cada una entre paréntesis, y los nombres están en `.index`.',
      ],
      explicacion: [
        ['tabla = pd.get_dummies(compras, columns=["producto"], prefix="compra", dtype=int)', 'De una columna de textos a cuatro de unos y ceros. Todavía hay una fila por compra.'],
        ['por_cliente = tabla.groupby("cliente").sum()', 'Aquí está el truco: sumar unos es contar. Sale una **ficha por cliente**, lo que necesita cualquier campaña.'],
        ['de_cafe = (por_cliente["compra_Café"] > 0).sum()', 'La propuesta de marketing: 7 de los 8 clientes.'],
        ['objetivo = list(elegidos.index)', 'Después de agrupar, el cliente es el índice de la tabla, no una columna.'],
      ],
      errores: [
        'Enviarlo a los 7: C1 y C6 **ya compran** filtros. Les regalas lo que iban a pagar. C4 y C7 solo han comprado café una vez: puede que fuera para otra persona.',
        'Pensar que 3 paquetes en lugar de 7 no es nada. En una tienda con 40.000 clientes y las mismas proporciones, son **20.000 envíos menos**.',
        'No medir después: guarda a quién se lo mandas y deja a unos cuantos sin regalo. Si al mes compran filtros los dos grupos por igual, el regalo no sirve.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una cafetería quiere tener menos bebidas con **más de 25 gramos de azúcar**. La primera idea: "Quitamos los frappés de la carta, y arreglado". Son lo que más se vende en verano. (Datos y límite inventados.)',
      enunciado: 'Prepara `bebidas.csv` y compara dos ideas:\n• En `categoria` hay tres `Frappé®` (`de café`, `light` y `de crema`) y dos `Espresso` (`clásico` y `especial`). Déjalas en `Frappé` y `Espresso`. Muestra cuántas categorías había y cuántas quedan.\n• Crea `con_leche`: 1 si `leche` es `Con leche` y 0 si no.\n• Crea `tamano_num`: `Pequeño` 0, `Mediano` 1, `Grande` 2 y `Extra` 3.\n• Guarda en `tabla` el resultado de pasar `categoria` a columnas de 0 y 1, con el prefijo `cat`.\n• Guarda en `pasan` las filas de `tabla` con más de 25 de `azucar`.\n• Guarda en `sin_frappe` cuántas de esas quedarían si se quitan los frappés, y en `sin_grandes`, cuántas si solo se sirven los tamaños `Pequeño` y `Mediano`.\nMuéstralo como en la salida.',
      archivos: ['bebidas.csv'],
      codigoInicial: `import pandas as pd

bebidas = pd.read_csv("bebidas.csv")
`,
      salida: `Categorías: de 9 a 6
Pasan de 25 g: 26 de 80
Si quitamos los frappés, quedan: 11
Si quitamos Grande y Extra, quedan: 5`,
      solucion: `import pandas as pd

bebidas = pd.read_csv("bebidas.csv")
antes = bebidas["categoria"].nunique()

bebidas["categoria"] = bebidas["categoria"].replace(["Frappé® de café", "Frappé® light", "Frappé® de crema"], "Frappé")
bebidas["categoria"] = bebidas["categoria"].replace(["Espresso clásico", "Espresso especial"], "Espresso")
print("Categorías: de", antes, "a", bebidas["categoria"].nunique())

bebidas["con_leche"] = (bebidas["leche"] == "Con leche").astype(int)
bebidas["tamano_num"] = bebidas["tamano"].map({"Pequeño": 0, "Mediano": 1, "Grande": 2, "Extra": 3})

tabla = pd.get_dummies(bebidas, columns=["categoria"], prefix="cat", dtype=int)

pasan = tabla[tabla["azucar"] > 25]
print("Pasan de 25 g:", pasan.shape[0], "de", tabla.shape[0])

sin_frappe = (pasan["cat_Frappé"] == 0).sum()
sin_grandes = (pasan["tamano_num"] <= 1).sum()
print("Si quitamos los frappés, quedan:", sin_frappe)
print("Si quitamos Grande y Extra, quedan:", sin_grandes)`,
      tambienValen: [
        `import pandas as pd

bebidas = pd.read_csv("bebidas.csv")
antes = len(bebidas["categoria"].unique())
bebidas.loc[bebidas["categoria"].str.contains("Frapp"), "categoria"] = "Frappé"
bebidas.loc[bebidas["categoria"].str.contains("Espresso"), "categoria"] = "Espresso"
print(f"Categorías: de {antes} a {bebidas.categoria.nunique()}")
bebidas["con_leche"] = bebidas["leche"].map({"Con leche": 1, "Sin leche": 0})
lista_orden = ["Pequeño", "Mediano", "Grande", "Extra"]
bebidas["tamano_num"] = 0
for i, elem in enumerate(lista_orden):
    bebidas.loc[bebidas.tamano == elem, "tamano_num"] = i
columnas = pd.get_dummies(bebidas["categoria"], prefix="cat")
tabla = pd.concat([bebidas, columnas], axis=1)
pasan = tabla[tabla.azucar > 25]
print(f"Pasan de 25 g: {len(pasan)} de {len(tabla)}")
sin_frappe = len(pasan) - pasan["cat_Frappé"].sum()
sin_grandes = len(pasan[pasan["tamano_num"] < 2])
print(f"Si quitamos los frappés, quedan: {sin_frappe}")
print(f"Si quitamos Grande y Extra, quedan: {sin_grandes}")`,
      ],
      pruebas: [
        ["bebidas.shape[0] == 80", 'En `bebidas` tienen que seguir las 80 filas. Aquí no se borra nada: se cambian nombres y se añaden columnas.'],
        ["not any('®' in c for c in bebidas['categoria'])", 'Todavía queda algún `Frappé®` en `categoria`. Mira cómo se llaman con `unique()`: los tres pasan a ser `"Frappé"`.'],
        ["bebidas['categoria'].nunique() == 6", '`categoria` tendría que quedarse con 6 valores: los tres frappés en `"Frappé"` y los dos espressos en `"Espresso"`. Recuerda guardar el `replace` en la columna.'],
        ["bebidas['con_leche'].sum() == 56", '`con_leche` tendría que tener 56 unos: `(bebidas["leche"] == "Con leche").astype(int)`.'],
        ["bebidas['tamano_num'].isna().sum() == 0", 'En `tamano_num` hay huecos: algún tamaño no está en tu diccionario. Son `Pequeño`, `Mediano`, `Grande` y `Extra`.'],
        ["dict(zip(bebidas['tamano'], bebidas['tamano_num'])) == {'Pequeño': 0, 'Mediano': 1, 'Grande': 2, 'Extra': 3}", '`tamano_num` no sigue el orden de los tamaños: `Pequeño` 0, `Mediano` 1, `Grande` 2 y `Extra` 3.'],
        ["'cat_Frappé' in tabla.columns and 'cat_Espresso' in tabla.columns", 'En `tabla` tendría que haber columnas como `cat_Frappé` y `cat_Espresso`: `pd.get_dummies(bebidas, columns=["categoria"], prefix="cat", dtype=int)`.'],
        ["sum(c.startswith('cat_') for c in tabla.columns) == 6", 'Tendría que haber 6 columnas `cat_`. Simplifica `categoria` **antes** del `get_dummies`.'],
        ["pasan.shape[0] == 26",'`pasan` tendría que tener 26 filas: las de `tabla` con **más** de 25 de `azucar`.'],
        ['sin_frappe != 15', 'En `sin_frappe` has contado los frappés. Se piden las que **quedarían** sin ellos: las que tienen un 0 en `cat_Frappé`.'],
        ['sin_frappe == 11', '`sin_frappe` tendría que valer 11: las filas de `pasan` con un 0 en `cat_Frappé`.'],
        ['sin_grandes == 5', '`sin_grandes` tendría que valer 5: las filas de `pasan` con un `tamano_num` de 0 o de 1.'],
      ],
      pistas: [
        'Va por orden: limpiar, codificar y, al final, preguntar. Las dos preguntas del final son dos filtros sobre `pasan`, y cada uno usa una columna que acabas de crear.',
        '`replace` admite una lista: `.replace(["Frappé® de café", "Frappé® light", "Frappé® de crema"], "Frappé")`. El final: `(pasan["cat_Frappé"] == 0).sum()` y `(pasan["tamano_num"] <= 1).sum()`.',
      ],
      explicacion: [
        ['bebidas["categoria"] = bebidas["categoria"].replace(["Espresso clásico", "Espresso especial"], "Espresso")', 'Primero, simplificar. Con 9 categorías habría 9 columnas, y tres de ellas serían frappés.'],
        ['bebidas["tamano_num"] = bebidas["tamano"].map({"Pequeño": 0, "Mediano": 1, "Grande": 2, "Extra": 3})', 'Ordinal: por eso después puedes preguntar `<= 1`, "de Mediano para abajo".'],
        ['tabla = pd.get_dummies(bebidas, columns=["categoria"], prefix="cat", dtype=int)', 'Nominal: seis columnas, y ningún orden inventado.'],
        ['sin_grandes = (pasan["tamano_num"] <= 1).sum()', 'De las que pasan del límite, solo 5 son pequeñas o medianas.'],
      ],
      errores: [
        'Quitar los frappés: pierdes lo que más se vende y aún quedan **11** bebidas por encima del límite. Si quitas los dos tamaños grandes, quedan **5**, y en la carta siguen estando todas las bebidas.',
        'Mirar solo la categoría porque es lo que salta a la vista. Aquí manda el **tamaño**, que en la tabla original era un texto y nadie lo había podido ordenar.',
        'Olvidar el dinero: los tamaños grandes suelen dejar más margen. Antes de decidir, falta cruzar esto con las **ventas**, que en esta tabla no están.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una pastelería elige quién le hará las **cajas**. El dueño quiere firmar con Norpan: "Es el más barato". Pero las cajas flojas del año pasado le costaron 60 tartas aplastadas, así que la calidad cuenta **el doble**. (Datos inventados.)',
      enunciado: 'Las tres columnas son ordinales, y en cada una "mejor" es una cosa distinta: en `precio`, lo mejor es `Barato`; en `plazo`, lo mejor es `48 horas`.\n• Crea la función `a_puntos(columna, orden)`. Recibe una columna y una lista **de peor a mejor**, y **devuelve** una lista con los puntos de cada valor: 0 el peor, 1 el siguiente…\n• Úsala para crear `p_calidad`, `p_plazo` y `p_precio`.\n• Crea `total`: dos veces `p_calidad`, más `p_plazo`, más `p_precio`.\n• Guarda en `mejor` el proveedor con más `total`.\nMuestra el proveedor y sus puntos, y el mejor, como en la salida.',
      codigoInicial: `import pandas as pd

ofertas = pd.DataFrame({
    "proveedor": ["Norpan", "Cajas Ruiz", "EcoBox", "Papelva", "Envaplus"],
    "calidad": ["Baja", "Alta", "Media", "Alta", "Media"],
    "plazo": ["Un mes", "15 días", "48 horas", "Un mes", "15 días"],
    "precio": ["Barato", "Normal", "Caro", "Caro", "Barato"]
})
`,
      salida: `    proveedor  p_calidad  p_plazo  p_precio  total
0      Norpan          0        0         2      2
1  Cajas Ruiz          2        1         1      6
2      EcoBox          1        2         0      4
3     Papelva          2        0         0      4
4    Envaplus          1        1         2      5
El mejor: Cajas Ruiz`,
      solucion: `import pandas as pd

ofertas = pd.DataFrame({
    "proveedor": ["Norpan", "Cajas Ruiz", "EcoBox", "Papelva", "Envaplus"],
    "calidad": ["Baja", "Alta", "Media", "Alta", "Media"],
    "plazo": ["Un mes", "15 días", "48 horas", "Un mes", "15 días"],
    "precio": ["Barato", "Normal", "Caro", "Caro", "Barato"]
})

def a_puntos(columna, orden):
    """Los puntos de cada valor: su posición en la lista, de peor a mejor."""
    return [orden.index(valor) for valor in columna]

ofertas["p_calidad"] = a_puntos(ofertas["calidad"], ["Baja", "Media", "Alta"])
ofertas["p_plazo"] = a_puntos(ofertas["plazo"], ["Un mes", "15 días", "48 horas"])
ofertas["p_precio"] = a_puntos(ofertas["precio"], ["Caro", "Normal", "Barato"])

ofertas["total"] = 2 * ofertas["p_calidad"] + ofertas["p_plazo"] + ofertas["p_precio"]
print(ofertas[["proveedor", "p_calidad", "p_plazo", "p_precio", "total"]])

mejor = ofertas.loc[ofertas["total"].idxmax(), "proveedor"]
print("El mejor:", mejor)`,
      tambienValen: [
        `import pandas as pd

ofertas = pd.DataFrame({
    "proveedor": ["Norpan", "Cajas Ruiz", "EcoBox", "Papelva", "Envaplus"],
    "calidad": ["Baja", "Alta", "Media", "Alta", "Media"],
    "plazo": ["Un mes", "15 días", "48 horas", "Un mes", "15 días"],
    "precio": ["Barato", "Normal", "Caro", "Caro", "Barato"]
})
def a_puntos(columna, orden):
    puntos = []
    for valor in columna:
        for i, elem in enumerate(orden):
            if valor == elem:
                puntos.append(i)
    return puntos
ofertas["p_calidad"] = a_puntos(ofertas.calidad, ["Baja", "Media", "Alta"])
ofertas["p_plazo"] = a_puntos(ofertas.plazo, ["Un mes", "15 días", "48 horas"])
ofertas["p_precio"] = a_puntos(ofertas.precio, ["Caro", "Normal", "Barato"])
ofertas["total"] = ofertas.p_calidad * 2 + ofertas.p_plazo + ofertas.p_precio
ver = ofertas[["proveedor", "p_calidad", "p_plazo", "p_precio", "total"]]
print(ver)
mejor = ofertas.sort_values("total", ascending=False).iloc[0]["proveedor"]
print(f"El mejor: {mejor}")`,
        `import pandas as pd

ofertas = pd.DataFrame({
    "proveedor": ["Norpan", "Cajas Ruiz", "EcoBox", "Papelva", "Envaplus"],
    "calidad": ["Baja", "Alta", "Media", "Alta", "Media"],
    "plazo": ["Un mes", "15 días", "48 horas", "Un mes", "15 días"],
    "precio": ["Barato", "Normal", "Caro", "Caro", "Barato"]
})
def a_puntos(columna, orden):
    parejas = {}
    for i, elem in enumerate(orden):
        parejas[elem] = i
    return pd.Series(columna).map(parejas)
ofertas["p_calidad"] = a_puntos(ofertas["calidad"], ["Baja", "Media", "Alta"])
ofertas["p_plazo"] = a_puntos(ofertas["plazo"], ["Un mes", "15 días", "48 horas"])
ofertas["p_precio"] = a_puntos(ofertas["precio"], ["Caro", "Normal", "Barato"])
ofertas["total"] = 2 * ofertas["p_calidad"] + ofertas["p_plazo"] + ofertas["p_precio"]
print(ofertas[["proveedor", "p_calidad", "p_plazo", "p_precio", "total"]])
mejor = ofertas[ofertas["total"] == ofertas["total"].max()]["proveedor"].values[0]
print("El mejor:", mejor)`,
      ],
      pruebas: [
        ["[int(v) for v in a_puntos(pd.Series(['M', 'S', 'L', 'M']), ['S', 'M', 'L'])] != [2, 1, 3, 2]", 'Los puntos empiezan en 0: el peor, un 0. Ahora le das un 1.'],
        ["[int(v) for v in a_puntos(pd.Series(['M', 'S', 'L', 'M']), ['S', 'M', 'L'])] == [1, 0, 2, 1]", 'Con los valores M, S, L y M y el orden `["S", "M", "L"]`, `a_puntos` tendría que devolver `[1, 0, 2, 1]`. Dentro usa `columna` y `orden`, lo que recibe la función.'],
        ["[int(v) for v in ofertas['p_calidad']] == [0, 2, 1, 2, 1]", '`p_calidad` tendría que ser 0, 2, 1, 2 y 1. La lista va de peor a mejor: `["Baja", "Media", "Alta"]`.'],
        ["[int(v) for v in ofertas['p_plazo']] != [2, 1, 0, 2, 1]", '`p_plazo` está al revés: das más puntos a quien tarda un mes. De peor a mejor: `["Un mes", "15 días", "48 horas"]`.'],
        ["[int(v) for v in ofertas['p_plazo']] == [0, 1, 2, 0, 1]", '`p_plazo` tendría que ser 0, 1, 2, 0 y 1, con la lista `["Un mes", "15 días", "48 horas"]`.'],
        ["[int(v) for v in ofertas['p_precio']] != [0, 1, 2, 2, 0]", '`p_precio` está al revés: das más puntos al más caro. De peor a mejor: `["Caro", "Normal", "Barato"]`.'],
        ["[int(v) for v in ofertas['p_precio']] == [2, 1, 0, 0, 2]", '`p_precio` tendría que ser 2, 1, 0, 0 y 2, con la lista `["Caro", "Normal", "Barato"]`.'],
        ["[int(v) for v in ofertas['total']] != [2, 4, 3, 2, 4]", 'En `total`, la calidad cuenta **el doble**: `2 * ofertas["p_calidad"]`.'],
        ["[int(v) for v in ofertas['total']] == [2, 6, 4, 4, 5]", '`total` tendría que ser 2, 6, 4, 4 y 5: dos veces la calidad, más el plazo, más el precio.'],
        ["mejor == 'Cajas Ruiz'", '`mejor` tendría que ser el nombre: `ofertas.loc[ofertas["total"].idxmax(), "proveedor"]`.'],
      ],
      pistas: [
        'Los puntos de un valor son su **posición** en la lista: en `["Baja", "Media", "Alta"]`, `Alta` está en la 2. Hay un método de las listas que dice en qué posición está algo. Repítelo para cada valor de la columna.',
        'Dentro de la función: `return [orden.index(valor) for valor in columna]`. Y al llamarla, cuidado con el orden: `a_puntos(ofertas["plazo"], ["Un mes", "15 días", "48 horas"])`.',
      ],
      explicacion: [
        ['    return [orden.index(valor) for valor in columna]', 'Recorre la columna y, para cada valor, mira en qué posición de la lista está. Si no está, salta un error: mejor que un 0 inventado.'],
        ['ofertas["p_precio"] = a_puntos(ofertas["precio"], ["Caro", "Normal", "Barato"])', 'La misma función para las tres. Lo que cambia es qué significa "mejor", y eso lo decides tú en la lista.'],
        ['ofertas["total"] = 2 * ofertas["p_calidad"] + ofertas["p_plazo"] + ofertas["p_precio"]', 'El 2 es el **peso**: lo que más duele es una caja que se hunde.'],
        ['mejor = ofertas.loc[ofertas["total"].idxmax(), "proveedor"]', '`idxmax` da la fila con más puntos, y `loc`, el nombre que hay en ella.'],
      ],
      errores: [
        'Firmar con Norpan: es barato y nada más. Calidad baja y un mes de espera: 2 puntos, **el último**. Gana Cajas Ruiz, con 6.',
        'Enseñar solo al ganador. Si la calidad contara igual que lo demás, Cajas Ruiz y Envaplus **empatarían** a 4. El resultado depende del peso que has elegido tú: dilo.',
        'Creer que los puntos son euros. Entre `Caro` y `Normal` puede haber 5 céntimos o 50. Con los dos primeros, pide el precio exacto antes de firmar.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una empresa repara **ascensores**. Un programa lee los avisos y decide a dónde van hoy los técnicos. Esta mañana ha mandado a uno a la calle Río y ha dicho que no hay nadie encerrado. En la calle Mar llevan dos horas pidiendo ayuda. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje, pero hay **dos** errores al pasar los textos a números. Mira la tabla y compárala con los avisos.\n• `nivel` tiene que ir de 0 (`Baja`) a 3 (`Crítica`). Y si mañana llega una urgencia que no conoces, tiene que quedar un **hueco**, no un número inventado.\n• `con_gente` es 1 si hay alguien dentro.\nCorrígelo para que `encerrados` cuente los avisos con gente y `salen_hoy` tenga los de nivel 2 o más.',
      codigoConError: `import pandas as pd

avisos = pd.DataFrame({
    "edificio": ["Sol 4", "Luna 12", "Mar 7", "Río 3", "Pino 21", "Roble 9", "Olmo 15", "Cedro 2"],
    "urgencia": ["Media", "Baja", "Crítica", "Alta", "Media", "Baja", "Crítica", "Media"],
    "gente": ["No", "No", "Sí", "No", "No", "No", "Sí", "No"]
})

orden = {"Baja": 0, "Media": 1, "Alta": 2}
avisos["nivel"] = avisos["urgencia"].map(orden).fillna(0)
avisos["con_gente"] = (avisos["gente"] == "Si").astype(int)
print(avisos)

encerrados = avisos["con_gente"].sum()
salen_hoy = list(avisos[avisos["nivel"] >= 2]["edificio"])
print("Con gente dentro:", encerrados)
print("Salen hoy:", salen_hoy)`,
      solucion: `import pandas as pd

avisos = pd.DataFrame({
    "edificio": ["Sol 4", "Luna 12", "Mar 7", "Río 3", "Pino 21", "Roble 9", "Olmo 15", "Cedro 2"],
    "urgencia": ["Media", "Baja", "Crítica", "Alta", "Media", "Baja", "Crítica", "Media"],
    "gente": ["No", "No", "Sí", "No", "No", "No", "Sí", "No"]
})

orden = {"Baja": 0, "Media": 1, "Alta": 2, "Crítica": 3}
avisos["nivel"] = avisos["urgencia"].map(orden)
avisos["con_gente"] = (avisos["gente"] == "Sí").astype(int)
print(avisos)

encerrados = avisos["con_gente"].sum()
salen_hoy = list(avisos[avisos["nivel"] >= 2]["edificio"])
print("Con gente dentro:", encerrados)
print("Salen hoy:", salen_hoy)`,
      salida: `  edificio urgencia gente  nivel  con_gente
0    Sol 4    Media    No      1          0
1  Luna 12     Baja    No      0          0
2    Mar 7  Crítica    Sí      3          1
3    Río 3     Alta    No      2          0
4  Pino 21    Media    No      1          0
5  Roble 9     Baja    No      0          0
6  Olmo 15  Crítica    Sí      3          1
7  Cedro 2    Media    No      1          0
Con gente dentro: 2
Salen hoy: ['Mar 7', 'Río 3', 'Olmo 15']`,
      tambienValen: [
        `import pandas as pd

avisos = pd.DataFrame({
    "edificio": ["Sol 4", "Luna 12", "Mar 7", "Río 3", "Pino 21", "Roble 9", "Olmo 15", "Cedro 2"],
    "urgencia": ["Media", "Baja", "Crítica", "Alta", "Media", "Baja", "Crítica", "Media"],
    "gente": ["No", "No", "Sí", "No", "No", "No", "Sí", "No"]
})

orden = {"Baja": 0, "Media": 1, "Alta": 2, "Crítica": 3}
avisos["nivel"] = avisos["urgencia"].map(orden)
avisos["con_gente"] = avisos["gente"].map({"Sí": 1, "No": 0})
print(avisos)

encerrados = avisos["con_gente"].sum()
salen_hoy = list(avisos[avisos["nivel"] >= 2]["edificio"])
print("Con gente dentro:", encerrados)
print("Salen hoy:", salen_hoy)`,
      ],
      pruebas: [
        ['avisos.shape[0] == 8', 'En `avisos` tienen que seguir los 8 avisos.'],
        ["not (avisos[avisos['urgencia'] == 'Crítica']['nivel'] == 0).any()", 'Los avisos con `Crítica` tienen un 0, como los de `Baja`. Esa palabra no está en el diccionario: `map` deja un hueco y el `fillna(0)` lo tapa. Añádela, con un 3.'],
        ["avisos['nivel'].isna().sum() == 0", 'En `nivel` hay huecos: falta alguna urgencia en el diccionario. Mira `avisos["urgencia"].unique()`.'],
        ["[int(v) for v in avisos['nivel']] == [1, 0, 3, 2, 1, 0, 3, 1]", '`nivel` tendría que ser 0 en `Baja`, 1 en `Media`, 2 en `Alta` y 3 en `Crítica`.'],
        ["avisos['con_gente'].sum() != 0", 'Sigue sin haber nadie encerrado. Compara letra a letra lo que busca el código con lo que pone en la tabla: `"Si"` y `"Sí"` no son iguales.'],
        ['encerrados == 2', '`encerrados` tendría que valer 2: los avisos con un `"Sí"` en `gente`.'],
        ["'fillna' not in _codigo", 'Hoy ya funciona, pero el `fillna` sigue ahí. El día que llegue una urgencia nueva, volverá a ponerle un número sin avisar. Quítalo.'],
        ["salen_hoy == ['Mar 7', 'Río 3', 'Olmo 15']", '`salen_hoy` tendría que ser `["Mar 7", "Río 3", "Olmo 15"]`: los de nivel 2 o más.'],
      ],
      pistas: [
        'Busca Mar 7 en la tabla que enseña el programa: ¿qué urgencia tiene, y qué nivel le ha puesto? Sigue el camino: qué hace `map` con una palabra que no está en el diccionario, y qué hace después el `fillna`.',
        'Uno: añade `"Crítica": 3` al diccionario y quita el `.fillna(0)`. Dos: en la comparación, `"Si"` va con tilde, como en los datos.',
      ],
      explicacion: [
        ['orden = {"Baja": 0, "Media": 1, "Alta": 2, "Crítica": 3}', 'Faltaba justo la urgencia más alta. Seguramente se añadió después de escribir el programa.'],
        ['avisos["nivel"] = avisos["urgencia"].map(orden)', 'Sin `fillna`. Un hueco es la forma que tiene `map` de decir "esto no lo conozco".'],
        ['avisos["con_gente"] = (avisos["gente"] == "Sí").astype(int)', 'Sin la tilde, la comparación era `False` en todas las filas, y `astype(int)` ponía ceros. Nada fallaba.'],
      ],
      errores: [
        'Añadir `Crítica` y dejar el `fillna(0)`: funciona hoy. Cuando alguien escriba `Urgentísima`, esa persona se quedará **la última** de la lista otra vez.',
        'Arreglar solo un error. Con el nivel bien, los técnicos llegan, pero el programa sigue diciendo que no hay nadie dentro, y nadie llama a los bomberos.',
        'No comprobar nada después de codificar. Dos líneas lo habrían avisado: `avisos["nivel"].isna().sum()` antes de tapar los huecos, y un `value_counts()` para ver si **falta algún número**.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una floristería paga **90 € al mes** por atender pedidos por teléfono: "Casi nadie llama. Lo quitamos". Antes, el dueño ha pedido una tabla con el canal en columnas de 0 y 1, para un programa que admite **8 columnas** como mucho. (Datos inventados.)',
      enunciado: 'Hay **dos** errores. El primero da un mensaje: después del `get_dummies`, `tabla` ya no tiene lo que buscas. El segundo no avisa: cuando arregles el primero, mira cuántas columnas salen.\nCorrígelo para que en `tabla` solo se codifique `canal`, y `media` sea el importe medio de cada canal.',
      codigoConError: `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10"],
    "canal": ["Web", "Tienda", "Web", "Teléfono", "Web", "Tienda", "Web", "Teléfono", "Tienda", "Web"],
    "importe": [25, 40, 30, 85, 28, 38, 22, 95, 45, 35]
})

tabla = pd.get_dummies(pedidos, dtype=int)
columnas = tabla.shape[1]

media = tabla.groupby("canal")["importe"].mean()
por_telefono = pedidos[pedidos["canal"] == "Teléfono"]["importe"].sum()
pct_telefono = round(por_telefono / pedidos["importe"].sum() * 100, 1)

print("Columnas de la tabla:", columnas)
print(media)
print("El teléfono trae el", pct_telefono, "% del dinero")`,
      solucion: `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10"],
    "canal": ["Web", "Tienda", "Web", "Teléfono", "Web", "Tienda", "Web", "Teléfono", "Tienda", "Web"],
    "importe": [25, 40, 30, 85, 28, 38, 22, 95, 45, 35]
})

tabla = pd.get_dummies(pedidos, columns=["canal"], dtype=int)
columnas = tabla.shape[1]

media = pedidos.groupby("canal")["importe"].mean()
por_telefono = pedidos[pedidos["canal"] == "Teléfono"]["importe"].sum()
pct_telefono = round(por_telefono / pedidos["importe"].sum() * 100, 1)

print("Columnas de la tabla:", columnas)
print(media)
print("El teléfono trae el", pct_telefono, "% del dinero")`,
      salida: `Columnas de la tabla: 5
canal
Teléfono    90.0
Tienda      41.0
Web         28.0
Name: importe, dtype: float64
El teléfono trae el 40.6 % del dinero`,
      tambienValen: [
        `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10"],
    "canal": ["Web", "Tienda", "Web", "Teléfono", "Web", "Tienda", "Web", "Teléfono", "Tienda", "Web"],
    "importe": [25, 40, 30, 85, 28, 38, 22, 95, 45, 35]
})

nuevas = pd.get_dummies(pedidos["canal"], prefix="canal", dtype=int)
tabla = pd.concat([pedidos[["pedido", "importe"]], nuevas], axis=1)
columnas = tabla.shape[1]

media = pedidos.groupby("canal")["importe"].mean()
por_telefono = pedidos[pedidos["canal"] == "Teléfono"]["importe"].sum()
pct_telefono = round(por_telefono / pedidos["importe"].sum() * 100, 1)

print("Columnas de la tabla:", columnas)
print(media)
print("El teléfono trae el", pct_telefono, "% del dinero")`,
      ],
      pruebas: [
        ["'canal_Web' in tabla.columns", 'En `tabla` tendría que haber una columna `canal_Web`. No quites el `get_dummies`: dile qué columna tiene que codificar.'],
        ["not any(c.startswith('pedido_') for c in tabla.columns)", 'La tabla tiene 14 columnas: hay una por cada **número de pedido** (`pedido_P01`, `pedido_P02`…). Si no dices nada, `get_dummies` codifica todos los textos. Añade `columns=["canal"]`.'],
        ['columnas == 5', '`columnas` tendría que valer 5: `pedido`, `importe` y una por cada canal.'],
        ["[round(float(v), 1) for v in media] == [90, 41, 28]", '`media` tendría que dar 90.0 por teléfono, 41.0 en la tienda y 28.0 en la web. La columna `canal` sigue entera en `pedidos`.'],
        ['pct_telefono == 40.6', '`pct_telefono` tendría que valer 40.6. Esa parte ya estaba bien: déjala como estaba.'],
      ],
      pistas: [
        'Escribe `print(list(tabla.columns))` justo después del `get_dummies`. ¿Dónde está `canal`? ¿Y qué son todas esas otras columnas que no habías pedido?',
        'Uno: agrupa en `pedidos`, que conserva la columna `canal`. Dos: `pd.get_dummies(pedidos, columns=["canal"], dtype=int)`.',
      ],
      explicacion: [
        ['tabla = pd.get_dummies(pedidos, columns=["canal"], dtype=int)', 'Solo se codifica el canal. El número de pedido es un identificador: diez pedidos serían diez columnas; diez mil, diez mil.'],
        ['media = pedidos.groupby("canal")["importe"].mean()', 'Para agrupar va mejor el texto original. Las columnas de 0 y 1 son para el modelo; la etiqueta, para ti.'],
        ['pct_telefono = round(por_telefono / pedidos["importe"].sum() * 100, 1)', 'Dinero entre dinero, no pedidos entre pedidos.'],
      ],
      errores: [
        'Quitar el teléfono porque "casi nadie llama": son 2 pedidos de 10, pero traen el **40,6 %** del dinero. Cada llamada son 90 € de media, más del doble que en la tienda. Antes de decidir, mira cuánto **margen** queda de esos 90 €.',
        'Arreglar solo el mensaje de error. El programa funciona y crea una tabla de 14 columnas, que el otro programa no admite. Con los pedidos de un año, serían **miles**.',
        'Pensar que quien llama compraría lo mismo en la web. Quizá son encargos para bodas o funerales, que se explican hablando. Pregunta qué pedían antes de cerrar la línea.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'El ayuntamiento de Chicago reparte a sus inspectores de comida. Un informe dice: "Los locales de riesgo **3** suspenden el 25 %, más que nadie. A más riesgo, más suspensos: mandad allí a los inspectores". Son 5.000 inspecciones reales, y hay algo raro en ese 3.',
      enunciado: 'Mira primero los valores de `Risk` y de `Results`: están en inglés (`High` es alto; `Low`, bajo; `Fail`, suspende).\n• Guarda en `hechas` solo las inspecciones que se llegaron a hacer: `Results` es `Pass`, `Pass w/ Conditions` o `Fail`. En las demás, el local estaba cerrado.\n• Crea en `hechas` la columna `riesgo`: 1 el bajo, 2 el medio y 3 el alto.\n• Crea en `hechas` la columna `restaurante`: 1 si `Facility Type` es `Restaurant` y 0 si es un colegio (`School`).\n• Guarda en `tabla` el resultado de pasar `Results` a columnas de 0 y 1, con el prefijo `res`.\n• Guarda en `pct_riesgo` el porcentaje de suspensos de cada `riesgo`, y en `pct_local`, el de cada valor de `restaurante`. Con un decimal.\n• Guarda en `suspensos` cuántos suspensos hay de cada `riesgo`, y en `pct_alto`, qué porcentaje de todos los suspensos son de riesgo alto, con un decimal.\nMuéstralo como en la salida.',
      archivos: ['inspecciones.csv'],
      codigoInicial: `import pandas as pd

inspecciones = pd.read_csv("inspecciones.csv")
`,
      salida: `Se hicieron 4402 de 5000
riesgo
1    25.0
2    20.3
3    22.3
Name: res_Fail, dtype: float64
restaurante
0    21.5
1    22.0
Name: res_Fail, dtype: float64
riesgo
3    788
2    164
1     14
Name: count, dtype: int64
De riesgo alto: 81.6 % de los suspensos`,
      solucion: `import pandas as pd

inspecciones = pd.read_csv("inspecciones.csv")

hechas = inspecciones[inspecciones["Results"].isin(["Pass", "Pass w/ Conditions", "Fail"])].copy()
print("Se hicieron", hechas.shape[0], "de", inspecciones.shape[0])

hechas["riesgo"] = hechas["Risk"].map({"Risk 3 (Low)": 1, "Risk 2 (Medium)": 2, "Risk 1 (High)": 3})
hechas["restaurante"] = (hechas["Facility Type"] == "Restaurant").astype(int)

tabla = pd.get_dummies(hechas, columns=["Results"], prefix="res", dtype=int)

pct_riesgo = (tabla.groupby("riesgo")["res_Fail"].mean() * 100).round(1)
print(pct_riesgo)
pct_local = (tabla.groupby("restaurante")["res_Fail"].mean() * 100).round(1)
print(pct_local)

suspensos = tabla[tabla["res_Fail"] == 1]["riesgo"].value_counts()
print(suspensos)

pct_alto = round(suspensos[3] / suspensos.sum() * 100, 1)
print("De riesgo alto:", pct_alto, "% de los suspensos")`,
      tambienValen: [
        `import pandas as pd

inspecciones = pd.read_csv("inspecciones.csv")
r = inspecciones["Results"]
hechas = inspecciones[(r == "Pass") | (r == "Pass w/ Conditions") | (r == "Fail")].copy()
print(f"Se hicieron {len(hechas)} de {len(inspecciones)}")
hechas["riesgo"] = 1
hechas.loc[hechas["Risk"] == "Risk 2 (Medium)", "riesgo"] = 2
hechas.loc[hechas["Risk"] == "Risk 1 (High)", "riesgo"] = 3
hechas["restaurante"] = 0
hechas.loc[hechas["Facility Type"] == "Restaurant", "restaurante"] = 1
tabla = pd.get_dummies(hechas, columns=["Results"], prefix="res")
pct_riesgo = round(tabla.groupby("riesgo")["res_Fail"].mean() * 100, 1)
print(pct_riesgo)
pct_local = round(tabla.groupby("restaurante")["res_Fail"].mean() * 100, 1)
print(pct_local)
suspensos = hechas[hechas["Results"] == "Fail"]["riesgo"].value_counts()
print(suspensos)
pct_alto = round(suspensos.loc[3] / len(hechas[hechas["Results"] == "Fail"]) * 100, 1)
print(f"De riesgo alto: {pct_alto} % de los suspensos")`,
      ],
      pruebas: [
        ['hechas.shape[0] != 3584', 'En `hechas` faltan las de `Pass w/ Conditions`: aprobaron con condiciones, así que la inspección se hizo.'],
        ['hechas.shape[0] == 4402', '`hechas` tendría que tener 4402 filas: las que tienen `Pass`, `Pass w/ Conditions` o `Fail` en `Results`. Con `isin` y una lista, en una línea.'],
        ["hechas['riesgo'].isna().sum() == 0", 'En `riesgo` hay huecos: los textos tienen que ir enteros, como en los datos: `"Risk 1 (High)"`.'],
        ["not (hechas[hechas['Risk'] == 'Risk 3 (Low)']['riesgo'] == 3).all()", 'Has caído en la trampa del informe: `Risk 3` es el riesgo **bajo** (`Low`), aunque lleve un 3. En `riesgo`, el alto tiene que ser el 3.'],
        ["dict(zip(hechas['Risk'], hechas['riesgo'])) == {'Risk 1 (High)': 3, 'Risk 2 (Medium)': 2, 'Risk 3 (Low)': 1}", '`riesgo` tendría que ser 3 en `Risk 1 (High)`, 2 en `Risk 2 (Medium)` y 1 en `Risk 3 (Low)`.'],
        ["hechas['restaurante'].sum() == 4006", '`restaurante` tendría que tener 4006 unos: las filas con `Restaurant` en `Facility Type`.'],
        ["'res_Fail' in tabla.columns and 'res_Pass' in tabla.columns", 'En `tabla` tendría que haber columnas como `res_Fail` y `res_Pass`: `pd.get_dummies(hechas, columns=["Results"], prefix="res", dtype=int)`.'],
        ["tabla.shape[0] == 4402", '`tabla` sale de `hechas`, no de `inspecciones`: si no, cuentas como aprobado un local que estaba cerrado.'],
        ["[round(float(v), 1) for v in pct_riesgo] == [25, 20.3, 22.3]", '`pct_riesgo` tendría que dar 25.0, 20.3 y 22.3 en los riesgos 1, 2 y 3: la media de `res_Fail` de cada `riesgo`, por 100.'],
        ["[round(float(v), 1) for v in pct_local] == [21.5, 22]", '`pct_local` tendría que dar 21.5 en los colegios (0) y 22.0 en los restaurantes (1).'],
        ["[int(suspensos[n]) for n in (1, 2, 3)] == [14, 164, 788]", '`suspensos` tendría que decir 14 de riesgo bajo, 164 de medio y 788 de alto: filtra `tabla` por `res_Fail` igual a 1 y cuenta los valores de `riesgo`.'],
        ['pct_alto == 81.6', '`pct_alto` tendría que valer 81.6: los suspensos de riesgo 3 entre todos los suspensos, por 100.'],
      ],
      pistas: [
        'Hay una columna de cada tipo. `Risk` es ordinal, pero su número va al revés: escribe tú el orden. `Facility Type` tiene dos valores. `Results`, varios sin orden. Y una columna de 0 y 1 ya la sabes convertir en porcentaje.',
        'El filtro: `inspecciones[inspecciones["Results"].isin([…])].copy()`. El riesgo: `.map({"Risk 3 (Low)": 1, "Risk 2 (Medium)": 2, "Risk 1 (High)": 3})`. El porcentaje: `(tabla.groupby("riesgo")["res_Fail"].mean() * 100).round(1)`. Los suspensos: `tabla[tabla["res_Fail"] == 1]["riesgo"].value_counts()`.',
      ],
      explicacion: [
        ['hechas = inspecciones[inspecciones["Results"].isin(["Pass", "Pass w/ Conditions", "Fail"])].copy()', 'Un local cerrado no aprueba ni suspende. Si lo dejas, baja el porcentaje de suspensos sin motivo. `.copy()` hace una tabla nueva, a la que puedes añadir columnas.'],
        ['hechas["riesgo"] = hechas["Risk"].map({"Risk 3 (Low)": 1, "Risk 2 (Medium)": 2, "Risk 1 (High)": 3})', 'La etiqueta lleva un número, y engaña: en los datos, el 1 es el más peligroso.'],
        ['pct_riesgo = (tabla.groupby("riesgo")["res_Fail"].mean() * 100).round(1)', 'Los tres suspenden parecido, entre el 20 y el 25 %. El riesgo **no** dice quién va a suspender.'],
        ['pct_alto = round(suspensos[3] / suspensos.sum() * 100, 1)', '`suspensos[3]` es el recuento del riesgo 3. Ocho de cada diez suspensos están ahí.'],
      ],
      errores: [
        'Mandar a los inspectores a los de `Risk 3`: es el grupo de riesgo **bajo**, con 14 suspensos en toda la muestra. Dejarías de mirar donde hay 788.',
        'Creerte el 25 %: sale de 56 inspecciones. Con 3 suspensos menos sería un 20 %. En los otros grupos hay 806 y 3.540: ahí el porcentaje sí es de fiar.',
        'Leer "riesgo alto" como "suspende más". Suspenden igual. El riesgo mide **qué pasa si algo va mal**: no es lo mismo un bar que abre bolsas de patatas que una cocina con carne cruda. Por eso se visitan más.',
        'Separar colegios y restaurantes para decidir: 21,5 % y 22,0 %. Esa diferencia no es nada.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'A un hotel le cancelan 54 de sus 480 reservas. La directora quiere cobrar **por adelantado a todo el mundo**. Comercial avisa: "Si lo hacemos, perderemos a los clientes de empresa". Tú preparas la tabla para un modelo y, de paso, miras quién cancela. (Datos inventados.)',
      enunciado: 'En `canal` está el mismo nombre escrito de varias formas (`Web`, `web`, `WEB`).\n• Déjalo igual en todas con `.str.capitalize()`, que convierte `WEB` y `web` en `Web`.\n• Convierte `desayuno` y `cancela` en 1 (`Sí`) y 0 (`No`), y `habitacion`, en 0 (`Individual`), 1 (`Doble`) y 2 (`Suite`), en las mismas columnas.\n• Guarda en `tabla` el resultado de quitar `reserva` y pasar `canal` a columnas de 0 y 1, con el prefijo `canal`. No tiene que quedar ningún texto.\n• Guarda en el diccionario `pct_canal` el porcentaje de cancelaciones de cada columna de canal, con un decimal: `{"canal_Agencia": …}`. Recórrelas con un bucle.\n• Guarda en `lejos` las reservas de agencia hechas con **más de 60 días** de `antelacion`; en `pct_lejos`, qué porcentaje de ellas se cancela, y en `pct_total`, qué porcentaje de **todas** las cancelaciones son suyas. Con un decimal.\n• Guarda `tabla` en `reservas_modelo.csv`, sin el índice.\nMuéstralo como en la salida.',
      archivos: ['reservas_hotel.csv'],
      codigoInicial: `import pandas as pd

reservas = pd.read_csv("reservas_hotel.csv")
`,
      salida: `['habitacion', 'desayuno', 'antelacion', 'cancela', 'canal_Agencia', 'canal_Empresa', 'canal_Teléfono', 'canal_Web']
canal_Agencia → 38.1 %
canal_Empresa → 0.0 %
canal_Teléfono → 1.2 %
canal_Web → 5.9 %
Agencia con más de 60 días: 52 reservas
Se cancela el 53.8 %: son el 51.9 % de las cancelaciones`,
      solucion: `import pandas as pd

reservas = pd.read_csv("reservas_hotel.csv")

reservas["canal"] = reservas["canal"].str.capitalize()
reservas["desayuno"] = reservas["desayuno"].map({"Sí": 1, "No": 0})
reservas["cancela"] = reservas["cancela"].map({"Sí": 1, "No": 0})
reservas["habitacion"] = reservas["habitacion"].map({"Individual": 0, "Doble": 1, "Suite": 2})

tabla = reservas.drop(columns="reserva")
tabla = pd.get_dummies(tabla, columns=["canal"], prefix="canal", dtype=int)
print(list(tabla.columns))

pct_canal = {}
for columna in ["canal_Agencia", "canal_Empresa", "canal_Teléfono", "canal_Web"]:
    grupo = tabla[tabla[columna] == 1]
    pct_canal[columna] = round(float(grupo["cancela"].mean() * 100), 1)
    print(columna, "→", pct_canal[columna], "%")

lejos = tabla[(tabla["canal_Agencia"] == 1) & (tabla["antelacion"] > 60)]
pct_lejos = round(lejos["cancela"].mean() * 100, 1)
pct_total = round(lejos["cancela"].sum() / tabla["cancela"].sum() * 100, 1)
print("Agencia con más de 60 días:", lejos.shape[0], "reservas")
print("Se cancela el", pct_lejos, "%: son el", pct_total, "% de las cancelaciones")

tabla.to_csv("reservas_modelo.csv", index=False)`,
      tambienValen: [
        `import pandas as pd

reservas = pd.read_csv("reservas_hotel.csv")
reservas["canal"] = [c.capitalize() for c in reservas["canal"]]
for col in ["desayuno", "cancela"]:
    reservas[col] = (reservas[col] == "Sí").astype(int)
orden = ["Individual", "Doble", "Suite"]
reservas["habitacion"] = [orden.index(h) for h in reservas["habitacion"]]
nuevas = pd.get_dummies(reservas["canal"], prefix="canal", dtype=int)
tabla = pd.concat([reservas, nuevas], axis=1).drop(columns=["reserva", "canal"])
print(list(tabla.columns))
pct_canal = {}
for c in tabla.columns:
    if "canal_" in c:
        pct_canal[c] = round(float(tabla[tabla[c] == 1]["cancela"].sum() / tabla[c].sum() * 100), 1)
        print(f"{c} → {pct_canal[c]} %")
lejos = tabla[(tabla.canal_Agencia == 1) & (tabla.antelacion > 60)]
pct_lejos = round(lejos.cancela.sum() / len(lejos) * 100, 1)
pct_total = round(100 * lejos.cancela.sum() / tabla.cancela.sum(), 1)
print(f"Agencia con más de 60 días: {len(lejos)} reservas")
print(f"Se cancela el {pct_lejos} %: son el {pct_total} % de las cancelaciones")
tabla.to_csv("reservas_modelo.csv", index=False)`,
      ],
      pruebas: [
        ["reservas['canal'].nunique() == 4", 'En `canal` tendrían que quedar 4 valores, y hay más: el mismo canal sigue escrito de varias formas. `reservas["canal"] = reservas["canal"].str.capitalize()`.'],
        ['tabla.shape[0] == 480', 'En `tabla` tienen que seguir las 480 reservas.'],
        ["'reserva' not in tabla.columns", 'En `tabla` sigue `reserva`. Es un identificador: no ayuda a saber quién cancela. Quítala con `drop(columns="reserva")`.'],
        ["'canal_Web' in tabla.columns and 'canal_Agencia' in tabla.columns", 'En `tabla` tendría que haber columnas como `canal_Web` y `canal_Agencia`: `pd.get_dummies(…, columns=["canal"], prefix="canal", dtype=int)`, después de arreglar los nombres.'],
        ["all(c in tabla.columns for c in ('habitacion', 'desayuno', 'cancela'))", 'En `tabla` falta `habitacion`, `desayuno` o `cancela`. Si se han convertido en columnas como `cancela_Sí`, el `get_dummies` las ha codificado: pásalas antes a números con `map`, y a él dile solo `columns=["canal"]`.'],
        ["not any(tabla[c].isna().any() for c in tabla.columns)",'En `tabla` hay huecos: a algún diccionario le falta una categoría, o está escrita de otra forma (`"Sí"` lleva tilde).'],
        ["all(str(tabla[c].dtype)[:3] in ('int', 'flo', 'boo') for c in tabla.columns)", 'En `tabla` queda alguna columna de texto. Míralo con `tabla.dtypes`: todas tienen que ser números.'],
        ["tabla['cancela'].sum() == 54 and tabla['desayuno'].sum() == 273", '`cancela` tendría que tener 54 unos y `desayuno`, 273: 1 es `Sí` y 0 es `No`.'],
        ["[int((tabla['habitacion'] == n).sum()) for n in (0, 1, 2)] == [144, 260, 76]", '`habitacion` tendría que ser 0 en las individuales, 1 en las dobles y 2 en las suites.'],
        ["len(tabla.columns) == 8", '`tabla` tendría que tener 8 columnas: `habitacion`, `desayuno`, `antelacion`, `cancela` y una por cada canal.'],
        ["not any(0 < v < 0.5 for v in pct_canal.values())", 'En `pct_canal` falta multiplicar por 100: un 0.38 es el 38 %.'],
        ["pct_canal == {'canal_Agencia': 38.1, 'canal_Empresa': 0, 'canal_Teléfono': 1.2, 'canal_Web': 5.9}", '`pct_canal` tendría que ser 38.1 en la agencia, 0.0 en las empresas, 1.2 por teléfono y 5.9 en la web. Para cada columna, filtra las filas con un 1 y calcula la media de `cancela`, por 100.'],
        ['lejos.shape[0] == 52', '`lejos` tendría que tener 52 reservas: un 1 en `canal_Agencia` **y** más de 60 en `antelacion`.'],
        ['pct_lejos == 53.8', '`pct_lejos` tendría que valer 53.8: la media de `cancela` en `lejos`, por 100.'],
        ['pct_total != 53.8 and pct_total == 51.9', '`pct_total` tendría que valer 51.9: las cancelaciones de `lejos` entre **todas** las cancelaciones (54), por 100.'],
        ["pd.read_csv('reservas_modelo.csv').shape == (480, 8)", 'En `reservas_modelo.csv` tendría que haber 480 filas y 8 columnas. Se guarda con `tabla.to_csv("reservas_modelo.csv", index=False)`.'],
      ],
      pistas: [
        'Ve columna a columna y decide de qué tipo es: hay dos binarias, una ordinal, una nominal, una que ya es un número y un identificador. Las preguntas del final son filtros sobre los unos que acabas de crear.',
        'Los textos: `.map({"Sí": 1, "No": 0})` y `.map({"Individual": 0, "Doble": 1, "Suite": 2})`. El bucle recorre los nombres de las columnas: `grupo = tabla[tabla[columna] == 1]` y `pct_canal[columna] = round(float(grupo["cancela"].mean() * 100), 1)`.',
      ],
      explicacion: [
        ['reservas["canal"] = reservas["canal"].str.capitalize()', 'Primero, limpiar: sin esta línea saldrían 12 columnas de canal en vez de 4.'],
        ['tabla = reservas.drop(columns="reserva")', 'El número de reserva solo dice qué fila es. Un modelo podría encontrarle una relación por casualidad.'],
        ['    grupo = tabla[tabla[columna] == 1]', 'Cada columna de 0 y 1 es también un filtro: las reservas de ese canal.'],
        ['pct_total = round(lejos["cancela"].sum() / tabla["cancela"].sum() * 100, 1)', 'La suma de unos cuenta cancelaciones: 28 de las 54.'],
      ],
      errores: [
        'Cobrar por adelantado a todos: molestas a 480 clientes por un problema que está en **52**. Esas reservas de agencia, hechas con más de dos meses, son la mitad de las cancelaciones (51,9 %). Empieza por ahí.',
        'Quedarte en "la culpa es de la agencia". La que reserva con poca antelación cancela bastante menos. Lo que falla es la **mezcla** de las dos cosas, y se arregla con una fianza solo en esos casos.',
        'Dar por seguro el 0 % de las empresas: son 73 reservas. Es muy buena señal, pero algún día cancelará una. Lo que sí está claro es que cobrarles por adelantado no arregla nada.',
        'Guardar solo la tabla de números. Apunta también qué significa cada uno (`Suite` es 2): dentro de tres meses, nadie se acordará.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '**Primero, mira**: `df["x"].unique()`. ¿Está todo escrito igual? ¿Es nominal, ordinal o binaria?',
      '**Binaria** → 0 y 1: `df["x"].map({"Sí": 1, "No": 0})` o `(df["x"] == "Sí").astype(int)`.',
      '**Ordinal** → 0, 1, 2 en **tu** orden: `df["talla"].map({"S": 0, "M": 1, "L": 2})`.',
      '**Nominal** → una columna por categoría: `pd.get_dummies(df, columns=["canal"], prefix="canal", dtype=int)`.',
      '`LabelEncoder` numera por **orden alfabético**: comprueba `le.classes_`. Para una ordinal, mejor `map`.',
      'Después de un `map`, `isna().sum()`: un hueco es una categoría que **no estaba** en el diccionario. No lo tapes con un 0.',
      'Con 0 y 1: la **suma** cuenta y la **media** por 100 es el porcentaje.',
      'Muchas categorías → junta las parecidas con `replace` y las raras en "Otros". Los identificadores, fuera con `drop`.',
    ],
    codigo: `import pandas as pd

df = pd.DataFrame({
    "id": [1, 2, 3, 4, 5, 6],
    "canal": ["Web", "WEB", "Tienda", "Web", "Teléfono", "Tienda"],
    "talla": ["S", "L", "M", "S", "L", "M"],
    "vuelve": ["Sí", "No", "Sí", "No", "No", "Sí"]
})

# 1. Limpiar los nombres
df["canal"] = df["canal"].str.capitalize()

# 2. Binaria y ordinal, con un diccionario
df["vuelve"] = df["vuelve"].map({"Sí": 1, "No": 0})
df["talla"] = df["talla"].map({"S": 0, "M": 1, "L": 2})
print("Huecos:", df.isna().sum().sum())

# 3. Fuera el identificador; la nominal, en columnas de 0 y 1
tabla = pd.get_dummies(df.drop(columns="id"), columns=["canal"], dtype=int)
print(tabla)

# 4. Ya se puede preguntar
print("Vuelve el", round(tabla["vuelve"].mean() * 100), "%")
print("De la web, el", round(tabla[tabla["canal_Web"] == 1]["vuelve"].mean() * 100), "%")`,
  },

  test: [
    {
      pregunta: 'En la carta de un restaurante, `picante` puede ser `"Suave"`, `"Medio"` o `"Fuerte"`. ¿Qué línea la pasa bien a números?',
      codigo: true,
      opciones: [
        'df["picante"].map({"Suave": 0, "Medio": 1, "Fuerte": 2})',
        'LabelEncoder().fit_transform(df["picante"])',
        'df["picante"].astype(int)',
        'df["picante"].map({"Suave": 1, "Medio": 1, "Fuerte": 0})',
      ],
      correcta: 0,
      explicacion: 'Es **ordinal**: el orden lo escribes tú. `LabelEncoder` pondría Fuerte 0, Medio 1 y Suave 2, justo al revés. `astype(int)` da un error: `"Suave"` no es un número. Y la última junta Suave y Medio en uno solo.',
    },
    {
      pregunta: 'Una tabla de 200 clientes tiene 4 columnas: `edad`, `gasto`, `visitas` y `ciudad`, con 3 ciudades distintas. ¿Cuántas columnas tiene después de `pd.get_dummies(df, columns=["ciudad"])`?',
      opciones: ['6', '7', '4', '203'],
      correcta: 0,
      explicacion: '`ciudad` **desaparece** y llegan tres: 4 − 1 + 3 = **6**. Las filas siguen siendo 200: al codificar no se añade ni se quita ningún cliente.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `import pandas as pd

prioridad = pd.Series(["Alta", "Baja", "alta", "Baja"])
numeros = prioridad.map({"Baja": 0, "Alta": 1})
print(numeros.isna().sum())`,
      opciones: ['`1`', '`0`', '`2`', 'Un error: `"alta"` no está en el diccionario'],
      correcta: 0,
      explicacion: '`"alta"`, en minúscula, no está en el diccionario. `map` no da ningún error: deja un **hueco**. Por eso se cuenta con `isna().sum()` justo después. Se arregla con `.str.capitalize()` antes del `map`.',
    },
    {
      pregunta: 'Un informe dice: "Hemos numerado las ciudades (Bilbao 1, Madrid 2, Sevilla 3). La ciudad media de los clientes es **2,4**, así que nos movemos hacia el sur". ¿Qué le contestas?',
      opciones: [
        'Que los números de las ciudades son etiquetas: su media no significa nada. Mejor, el porcentaje de clientes de cada una',
        'Que tiene razón: 2,4 está entre Madrid y Sevilla',
        'Que tendría que numerarlas por orden alfabético',
        'Que use la mediana, por si hay valores atípicos',
      ],
      correcta: 0,
      explicacion: 'La ciudad es **nominal**. Si Sevilla fuera la 1, la "media" sería otra, y los clientes serían los mismos. Y ya están en orden alfabético. Con una columna de 0 y 1 por ciudad, la media de cada una sí dice algo: qué parte de los clientes vive allí.',
    },
    {
      pregunta: 'Quieres predecir cuánto se vende. La columna `producto` tiene **1.900** nombres distintos en 2.500 filas. ¿Qué haces antes de codificarla?',
      opciones: [
        'La agrupo en unas pocas familias (bebidas, limpieza…) y codifico la familia',
        'Un `get_dummies` directo: para eso está',
        'Un `LabelEncoder`: así es una sola columna del 0 al 1899',
        'Borro los productos que salgan una sola vez',
      ],
      correcta: 0,
      explicacion: 'Con `get_dummies` tendrías 1.900 columnas, casi todas con uno o dos unos: no se aprende nada de ellas. `LabelEncoder` diría que el producto 1899 vale más que el 3. Y borrar los que salen una vez se lleva más de la mitad de la tabla. **Agrupar** primero mantiene la información y deja pocas columnas.',
    },
  ],
};
