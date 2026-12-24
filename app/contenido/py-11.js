// Tema PY-11 · Pandas: explorar y seleccionar
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// `librerias`: se descargan mientras lees. `archivos`: los CSV de app/datos/ que lee el código.
// Ojo con la plantilla de e3: los huecos se escriben [[así]], de modo que no puede llevar el doble corchete de pandas.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas'],

  paraQue: 'Ya sabes cargar una tabla. Ahora toca **hacerle preguntas**: "¿qué ofertas piden Python y SQL?", "¿cuál es la serie peor valorada?", "¿en qué zona hay más trabajo?". Es lo mismo que hacías en SQL con `WHERE`, `ORDER BY` y `COUNT`, pero en Python. La mayor parte del día a día de un analista es esto: **filtrar, ordenar y contar**.',

  explicacion: {
    bullets: [
      'Antes de preguntar, **explora**: `df.info()` dice qué columnas hay y de qué tipo son, y `df.describe()` resume los números.',
      '**Una columna** va con un corchete: `df["ventas"]`. **Varias**, con dos: `df[["tienda", "ventas"]]`. El de dentro es una lista.',
      '`loc` busca por **etiqueta** (el nombre de la fila y de la columna). `iloc`, por **posición**, contando desde 0.',
      'Un **filtro** es una pregunta que se hace a cada fila: `df["ventas"] > 100` da un `True` o un `False` por fila. Al ponerlo dentro de `df[…]`, te quedas con las que tienen `True`.',
      'Con dos condiciones se usa `&` (las dos) o `|` (al menos una). Cada condición, **entre paréntesis**. Aquí no valen `and` ni `or`.',
      'Filtrar **no borra nada**: sale una tabla nueva y la original sigue entera. Si la quieres usar después, guárdala en una variable.',
      'Al filtrar u ordenar, cada fila **conserva su etiqueta**. Por eso la primera que ves puede llevar el número 160.',
      '`value_counts()` cuenta cuántas veces sale cada valor, de más a menos. Es el `GROUP BY` con `COUNT(*)` más rápido que vas a escribir.',
      'Para saber **quién** tiene el máximo, `idxmax()` te da la etiqueta de su fila, y `loc` te da la fila entera.',
    ],
    sintaxis: [
      { codigo: 'df[["tienda", "ventas"]]', nota: 'Solo esas columnas. Es el `SELECT` de SQL.' },
      { codigo: 'df[df["ventas"] > 100]', nota: 'Solo esas filas. Es el `WHERE`.' },
      { codigo: 'df[(df["pais"] == "ES") & (df["ventas"] > 100)]', nota: 'Dos condiciones: cada una entre paréntesis y un `&` en medio.' },
      { codigo: 'df.loc[df["pais"] == "ES", ["tienda", "ventas"]]', nota: 'Filas y columnas a la vez: primero las filas, una coma, y las columnas.' },
      { codigo: 'df.sort_values(by="ventas", ascending=False)', nota: 'De mayor a menor. Sin `ascending=False`, de menor a mayor.' },
      { codigo: 'df["pais"].value_counts()', nota: 'Cuántas filas hay de cada país.' },
      { codigo: 'df.loc[df["ventas"].idxmax()]', nota: 'La fila entera de quien más vende.' },
    ],
    operadoresTitulo: 'La pregunta y cómo se escribe',
    operadoresColumnas: ['Escribes', 'Qué te da'],
    operadores: [
      { op: 'df.info()', significa: 'columnas, tipos y cuántos datos hay en cada una', ejemplo: '216 non-null' },
      { op: 'df["x"].dtype', significa: 'el tipo de una columna. Con `df.dtypes`, el de todas', ejemplo: 'int64' },
      { op: 'df.describe()', significa: 'media, mínimo, máximo y cuartiles de los números', ejemplo: 'mean, 50%…' },
      { op: 'df["x"].unique()', significa: 'los valores distintos, sin repetir. Es el `DISTINCT`', ejemplo: 'Asia, Europe…' },
      { op: 'df["x"].nunique()', significa: 'cuántos valores distintos hay', ejemplo: '6' },
      { op: 'df["x"].max()', significa: 'el mayor. También `min()`, `mean()` (media) y `sum()`', ejemplo: '196' },
      { op: 'df["x"].idxmax()', significa: 'la **etiqueta** de la fila del mayor. Y `idxmin()`, la del menor', ejemplo: '160' },
    ],
    ejemplos: [
      {
        titulo: 'Explorar: qué hay en la tabla',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Columnas, tipos y datos que hay en cada una
world_pop.info()

# El tipo de una sola columna
print(world_pop["Capital"].dtype)

# Resumen de los números de dos columnas
cols = ["2022 Population", "Density (per km²)"]
world_pop[cols].describe()`,
        comentarios: [
          '`info()` ya escribe en pantalla: no hace falta `print`. Si una columna tuviera menos de 216 datos (`non-null`), habría huecos.',
          'Las columnas de texto salen como `str`. En Colab, con una versión anterior de pandas, verás `object`: es lo mismo.',
          'En `describe()`, `mean` es la media, `min` y `max` los extremos, y `50%` es la **mediana**: la mitad está por debajo.',
          'Un número como `3.685714e+07` son casi 37 millones: `e+07` quiere decir "mueve la coma 7 sitios a la derecha".',
        ],
        minireto: {
          pregunta: 'Mira la media y la mediana (`50%`) de la población. ¿Cuál describe mejor un país "normal"?',
          respuesta: 'La mediana, unos 6,7 millones. La media son casi 37 millones porque China y la India tiran de ella hacia arriba. Cuando las dos están muy lejos, es que hay unos pocos valores enormes.',
        },
      },
      {
        titulo: 'Seleccionar: columnas, loc e iloc',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Una columna: es una Serie
print(world_pop["Capital"].head(3))

# Varias columnas: doble corchete, y sale una tabla
print(world_pop[["Capital", "2022 Population"]].head(3))

# loc: por etiqueta. Fila 0, columna "2022 Population"
print(world_pop.loc[0, "2022 Population"])

# iloc: por posición. Fila 0, columna 3 (la cuarta)
print(world_pop.iloc[0, 3])

# iloc: las filas 1 y 2 (la 3 no entra), columna 1
print(world_pop.iloc[1:3, 1])`,
        comentarios: [
          'En `loc` e `iloc` van siempre primero las **filas** y después las columnas, separadas por una coma.',
          'Los trozos de `iloc` funcionan como en las listas: `1:3` coge la 1 y la 2.',
          'También verás `world_pop.Capital`, con un punto. Es lo mismo, pero no sirve si el nombre lleva espacios.',
        ],
        minireto: {
          pregunta: 'Cambia `iloc[0, 3]` por `iloc[0, "Capital"]`. ¿Qué pasa?',
          respuesta: 'Da un error: `iloc` solo entiende números. Para usar el nombre de la columna, `loc[0, "Capital"]`.',
        },
      },
      {
        titulo: 'Filtrar: quedarse con algunas filas',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Una condición: un True o un False por fila
es_paris = world_pop["Capital"] == "Paris"
print(es_paris.head(3))

# Filas que la cumplen, y solo dos columnas
print(world_pop.loc[es_paris, ["2022 Population", "Growth Rate"]])

# Dos condiciones, cada una entre paréntesis
grandes = world_pop[(world_pop["Continent"] == "Europe") & (world_pop["2022 Population"] > 60000000)]
print(grandes[["Country/Territory", "2022 Population"]])
print("Países:", grandes.shape[0], "de", world_pop.shape[0])`,
        comentarios: [
          'La condición se puede guardar en una variable o escribirla directamente dentro de los corchetes.',
          'A la izquierda siguen las etiquetas de la tabla completa (67, 72, 160…): dicen de qué fila viene cada una.',
          '`world_pop` no ha cambiado: sigue teniendo 216 filas.',
        ],
        minireto: {
          pregunta: 'Cambia el `&` por `|`. ¿Saldrán más países o menos?',
          respuesta: 'Más: con `|` basta con cumplir **una** de las dos. Entran todos los europeos, aunque sean pequeños, y todos los que pasan de 60 millones, aunque sean de otro continente.',
        },
      },
      {
        titulo: 'Contar: unique, nunique y value_counts',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Qué valores hay y cuántos son
print(list(world_pop["Continent"].unique()))
print(world_pop["Continent"].nunique())

# Cuántas filas tiene cada uno
por_continente = world_pop["Continent"].value_counts()
print(por_continente)

# El resultado es una Serie: se lee por etiqueta
print("En Europa hay", por_continente["Europe"])
print("El que más tiene es", por_continente.index[0])`,
        comentarios: [
          '`list(…)` es solo para que se lea mejor.',
          '`value_counts()` ya viene ordenado, así que `index[0]` es el valor más repetido.',
          'Cuenta **filas**. Aquí cada fila es un país o territorio, y por eso el resultado son países.',
        ],
        minireto: {
          pregunta: 'Prueba `world_pop["Country/Territory"].nunique()`. ¿Por qué interesa que dé 216?',
          respuesta: 'Porque es el mismo número que las filas: ningún país está repetido. Es una comprobación rápida antes de sumar nada.',
        },
      },
      {
        titulo: 'Ordenar y encontrar el primero',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")
cols = ["Country/Territory", "Area (km²)"]

# De mayor a menor, y los 3 primeros
ordenado = world_pop.sort_values(by="Area (km²)", ascending=False)
print(ordenado[cols].head(3))

# El primero que ves: por posición
print(ordenado.iloc[0]["Country/Territory"])

# Lo mismo sin ordenar: la etiqueta del máximo, y su fila
posicion = world_pop["Area (km²)"].idxmax()
mayor = world_pop.loc[posicion]
print(posicion, mayor["Country/Territory"])`,
        comentarios: [
          '`sort_values` no cambia la tabla: devuelve otra ordenada, y hay que **guardarla**.',
          '`max()` te da el valor más alto; `idxmax()`, en qué fila está. Con la fila ya puedes sacar cualquier otro dato.',
          'Si hay un empate, `idxmax()` solo te da el primero.',
        ],
        minireto: {
          pregunta: 'Cambia `ordenado.iloc[0]` por `ordenado.loc[0]`. ¿Qué país sale?',
          respuesta: 'Afganistán: `loc[0]` busca la fila que lleva la **etiqueta** 0, esté donde esté. Y no da ningún error, por eso es un fallo tan traicionero.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `and` u `or` en un filtro, o dejarse los paréntesis de cada condición.',
      'Un solo corchete para varias columnas: `df["a", "b"]` busca **una** columna que se llame así.',
      'Usar `loc[0]` después de filtrar u ordenar: es la fila con la etiqueta 0, no la primera que ves. Para esa, `iloc[0]`.',
      'Ordenar o filtrar y no guardar el resultado: la tabla de siempre sigue igual.',
    ],
  },

  videos: [
    {
      titulo: 'Python Pandas Tutorial (Part 4): Filtering - Using Conditionals to Filter Rows and Columns',
      canal: 'Corey Schafer',
      url: 'https://www.youtube.com/watch?v=Lw2rlcxScZY',
      duracion: '23 min',
      idioma: 'Inglés',
      nota: 'Todo sobre filtrar: guardar la condición, `&`, `|` y `loc`. Es la parte que más cuesta de este tema.',
      comprobado: '2026-12-23',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Un gimnasio quiere saber cuántas personas pagan más de 40 € al mes. ¿Qué se muestra?',
      codigo: `import pandas as pd

socios = pd.DataFrame({
    "nombre": ["Ana", "Luis", "Marta", "Jorge"],
    "centro": ["Norte", "Sur", "Norte", "Sur"],
    "cuota": [30, 45, 40, 60]
})

premium = socios[socios["cuota"] > 40]
print(premium.shape[0], socios.shape[0])`,
      opciones: [
        { texto: '`2 4`', porque: 'Pasan el filtro Luis (45) y Jorge (60). Marta paga 40 justos, y `>` no incluye el 40. `socios` sigue con sus 4 filas: filtrar crea otra tabla, no recorta la que tenías.' },
        { texto: '`3 4`', porque: 'Has contado a Marta, que paga exactamente 40. Con `>` se queda fuera; para incluirla haría falta `>=`.' },
        { texto: '`2 2`', porque: 'El filtro no quita filas de `socios`: devuelve una tabla nueva, que aquí se guarda en `premium`.' },
        { texto: '`2 3`', porque: 'El segundo número también es un `shape[0]`, o sea, filas. Las 3 columnas serían `shape[1]`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      archivos: ['linkedin.csv'],
      enunciado: 'Tienes 811 ofertas de trabajo y miras cuántas solicitudes recibe cada una:\n• `mean` (media): 23.4\n• `50%` (mediana): 8\n• `75%`: 31\n• `max`: 196\nEn un titular quieren poner "Lo normal es competir con 23 personas". ¿Qué les dices?',
      codigo: `import pandas as pd

ofertas = pd.read_csv("linkedin.csv")
print(ofertas["Total_applicants"].describe())`,
      opciones: [
        { texto: 'Que no: la mitad de las ofertas tienen 8 solicitudes o menos', porque: 'Eso es lo que dice el `50%`. Unas pocas ofertas con más de 100 solicitudes suben la media hasta 23, pero no son lo habitual.' },
        { texto: 'Que sí: la media es 23.4', porque: 'La cuenta está bien, pero la media no es "lo normal" cuando hay valores muy altos. Aquí, la media es casi el triple que la mediana: es el aviso de que unas pocas ofertas tiran de ella.' },
        { texto: 'Que lo normal son 31, porque es el 75 %', porque: 'El `75%` dice que tres de cada cuatro ofertas tienen 31 solicitudes **o menos**. Es un valor más bien alto, no el habitual.' },
        { texto: 'Que hay un error: la media y la mediana tendrían que coincidir', porque: 'Solo coinciden si los datos están repartidos por igual a los dos lados. Con sueldos, ventas o solicitudes casi nunca pasa.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una empresa de ascensores promete arreglar las averías en **24 horas**. La jefa del servicio técnico quiere ver cada mañana las que ya se han pasado de plazo, con la más atrasada arriba.',
      enunciado: 'Completa los huecos: el símbolo que une las dos condiciones, el método que ordena, el parámetro que decide el sentido y el dato que da el tamaño de la tabla.',
      plantilla: `import pandas as pd

avisos = pd.DataFrame({
    "cliente": ["Hotel Mar", "Bar Pepe", "Clínica Sol", "Gimnasio Uno", "Hotel Río"],
    "tipo": ["Avería", "Consulta", "Avería", "Avería", "Consulta"],
    "horas": [30, 52, 75, 12, 4]
})

tarde = avisos[(avisos["tipo"] == "Avería") [[&]] (avisos["horas"] > 24)]
tarde = tarde.[[sort_values]](by="horas", [[ascending]]=False)

columnas = ["cliente", "horas"]
print(tarde[columnas])
print("Averías fuera de plazo:", tarde.[[shape]][0])`,
      solucion: `import pandas as pd

avisos = pd.DataFrame({
    "cliente": ["Hotel Mar", "Bar Pepe", "Clínica Sol", "Gimnasio Uno", "Hotel Río"],
    "tipo": ["Avería", "Consulta", "Avería", "Avería", "Consulta"],
    "horas": [30, 52, 75, 12, 4]
})

tarde = avisos[(avisos["tipo"] == "Avería") & (avisos["horas"] > 24)]
tarde = tarde.sort_values(by="horas", ascending=False)

columnas = ["cliente", "horas"]
print(tarde[columnas])
print("Averías fuera de plazo:", tarde.shape[0])`,
      salida: `       cliente  horas
2  Clínica Sol     75
0    Hotel Mar     30
Averías fuera de plazo: 2`,
      pruebas: [
        ["sorted(tarde['cliente']) == ['Clínica Sol', 'Hotel Mar']", 'Tendrían que quedar dos avisos: los que son una avería **y además** pasan de 24 horas. Para que se cumplan las dos condiciones, `&`.'],
        ["list(tarde['horas']) == [75, 30]", 'La más atrasada va arriba: de mayor a menor, con `ascending=False`.'],
      ],
      pistas: [
        'Los cuatro están en el recuadro de sintaxis y en la tabla de "la pregunta y cómo se escribe". El primero es un símbolo, no una palabra.',
        'Para "las dos a la vez" se usa `&`. Ordenar es `sort_values`, el sentido es `ascending`, y el tamaño, `shape`.',
      ],
      explicacion: [
        ['tarde = avisos[(avisos["tipo"] == "Avería") & (avisos["horas"] > 24)]', 'Dos preguntas a cada fila. Solo se quedan las que contestan que sí a las dos.'],
        ['tarde = tarde.sort_values(by="horas", ascending=False)', 'Se guarda en la misma variable. Sin el `tarde =`, el orden se perdería.'],
        ['print(tarde[columnas])', 'La lista con los nombres está en una variable, y por eso basta un corchete.'],
      ],
      errores: [
        'Usar `|` en lugar de `&`: entraría Bar Pepe, que lleva 52 horas pero solo ha hecho una consulta, y Gimnasio Uno, que aún está en plazo.',
        'Ordenar solo por horas y salir corriendo: una **clínica** con el ascensor parado 75 horas es urgente por dos motivos. El dato ordena; la prioridad la decide alguien que conoce al cliente.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Un club de aficionados a los **documentales** duda si contratar Netflix para todos sus socios. Antes de pagar, quieren saber cuánto pesan los documentales en el catálogo. La columna `genres` dice el género de cada título, y `documentation` es "documental".',
      enunciado: 'Carga `netflix.csv` en `netflix` y muestra, con `print`:\n• `n_generos`: cuántos géneros distintos hay en `genres`.\n• `generos`: cuántos títulos hay de cada género, de más a menos. Muestra solo los **5 primeros**.\n• `pct_docu`: qué porcentaje de los títulos son `documentation`, con un decimal. Sácalo de `generos`.\n• `max_minutos`: la duración más larga del catálogo (`runtime`, en minutos).',
      salida: `Géneros distintos: 18
genres
drama            1261
comedy           1192
documentation     547
thriller          343
action            328
Name: count, dtype: int64
Documentales: 10.7 %
El más largo: 225 minutos`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

n_generos = netflix["genres"].nunique()
print(f"Géneros distintos: {n_generos}")

generos = netflix["genres"].value_counts()
print(generos.head(5))

pct_docu = round(generos["documentation"] / netflix.shape[0] * 100, 1)
print(f"Documentales: {pct_docu} %")

max_minutos = netflix["runtime"].max()
print(f"El más largo: {max_minutos} minutos")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
n_generos = len(netflix["genres"].dropna().unique())
generos = netflix.genres.value_counts()
pct_docu = round(100 * generos.loc["documentation"] / len(netflix), 1)
max_minutos = max(netflix["runtime"])
print("Géneros distintos:", n_generos)
print(generos.head())
print("Documentales:", pct_docu, "%")
print("El más largo:", max_minutos, "minutos")`,
      ],
      pruebas: [
        ['netflix.shape == (5129, 12)', '`netflix` tendría que tener 5129 filas y 12 columnas. Cárgalo con `pd.read_csv("netflix.csv")`.'],
        ["str(n_generos) != '19'", 'Te sale uno de más: `unique()` cuenta también el hueco (`nan`) de los títulos sin género. `nunique()` no lo cuenta.'],
        ["str(n_generos) == '18'", '`n_generos` tendría que valer 18. `nunique()` da **cuántos** valores distintos hay en `genres`; `unique()`, la lista.'],
        ["type(generos).__name__ == 'Series' and generos['documentation'] == 547", '`generos` tendría que ser el recuento de cada valor de `genres`: `value_counts()`.'],
        ['pct_docu == 10.7', '`pct_docu` tendría que valer 10.7: los 547 títulos `documentation` entre los 5129 que hay, por 100.'],
        ['max_minutos == 225', '`max_minutos` tendría que valer 225: el valor más alto de `runtime`.'],
        ["_con(netflix=pd.DataFrame({'genres': ['documentation', 'drama', 'documentation', 'documentation'], 'runtime': [1, 9, 2, 3]}))['pct_docu'] == 75", 'Con otro archivo (3 documentales de 4 títulos), `pct_docu` tendría que valer 75. ¿Has escrito algún número a mano?'],
      ],
      pistas: [
        'Cada punto es un método sobre una sola columna: contar los distintos, contar las veces que sale cada uno y buscar el mayor. El resultado de `value_counts()` se lee por su etiqueta, como un diccionario.',
        '`netflix["genres"].nunique()`, `netflix["genres"].value_counts()` y `netflix["runtime"].max()`. Los documentales: `generos["documentation"]`. El total de títulos: `netflix.shape[0]`.',
      ],
      explicacion: [
        ['n_generos = netflix["genres"].nunique()', 'La `n` del principio es de "número": cuántos distintos. Sin ella, `unique()` te da la lista.'],
        ['generos = netflix["genres"].value_counts()', 'Una Serie con los géneros como etiquetas y el recuento como dato.'],
        ['pct_docu = round(generos["documentation"] / netflix.shape[0] * 100, 1)', 'La parte (547) entre el total (5129). Los dos números salen de los datos.'],
        ['max_minutos = netflix["runtime"].max()', 'El mayor de toda la columna.'],
      ],
      errores: [
        'Contestar "sí, es el tercer género": es el tercero, pero solo **1 de cada 10** títulos. Son 547 documentales. Que sean muchos o pocos depende de lo que ofrezcan las demás plataformas, y de eso aquí no hay datos.',
        'Mezclar cosas distintas: de los 547, 225 son **series**, y en una serie `runtime` es lo que dura un capítulo. Para una noche de cine en el club habría que quedarse antes con las películas.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una app que recomienda películas enseña la nota de cada título. Tiene dos fuentes, IMDb y TMDB, y el equipo quiere **mezclarlas**: usar una y, si falta, la otra. Tú sospechas que un 7 no significa lo mismo en las dos.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Guarda en `resumen` el `describe()` de las columnas `imdb_score` y `tmdb_score`, en ese orden, y muéstralo.\n• Saca de `resumen` las dos medias: `media_imdb` y `media_tmdb`, con dos decimales.\n• Calcula `pct_tmdb`: en qué porcentaje de los títulos la nota de TMDB es **mayor** que la de IMDb, con un decimal.',
      salida: `        imdb_score   tmdb_score
count  5129.000000  5129.000000
mean      6.515715     6.824850
std       1.152605     1.146167
min       1.600000     1.000000
25%       5.800000     6.100000
50%       6.600000     6.900000
75%       7.300000     7.500000
max       9.500000    10.000000
Media IMDb: 6.52
Media TMDB: 6.82
TMDB puntúa más alto en el 56.7 % de los títulos`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

resumen = netflix[["imdb_score", "tmdb_score"]].describe()
print(resumen)

media_imdb = round(resumen.loc["mean", "imdb_score"], 2)
media_tmdb = round(resumen.loc["mean", "tmdb_score"], 2)

mas_en_tmdb = netflix[netflix["tmdb_score"] > netflix["imdb_score"]]
pct_tmdb = round(mas_en_tmdb.shape[0] / netflix.shape[0] * 100, 1)

print(f"Media IMDb: {media_imdb}")
print(f"Media TMDB: {media_tmdb}")
print(f"TMDB puntúa más alto en el {pct_tmdb} % de los títulos")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
cols_scores = ["imdb_score", "tmdb_score"]
resumen = netflix[cols_scores].describe()
print(resumen)
media_imdb = round(netflix["imdb_score"].mean(), 2)
media_tmdb = round(netflix["tmdb_score"].mean(), 2)
pct_tmdb = round((netflix["tmdb_score"] > netflix["imdb_score"]).mean() * 100, 1)
print("Media IMDb:", media_imdb)
print("Media TMDB:", media_tmdb)
print("TMDB puntúa más alto en el", pct_tmdb, "% de los títulos")`,
      ],
      pruebas: [
        ["list(resumen.columns) == ['imdb_score', 'tmdb_score']", '`resumen` tendría que tener solo dos columnas, `imdb_score` y `tmdb_score`. Elígelas con doble corchete **antes** del `describe()`.'],
        ["resumen.loc['count', 'imdb_score'] == 5129", '`resumen` tendría que salir de la tabla entera: 5129 títulos.'],
        ['media_imdb == 6.52 and media_tmdb == 6.82', 'Las medias tendrían que ser 6.52 (IMDb) y 6.82 (TMDB). Están en la fila `mean` de `resumen`: `resumen.loc["mean", "imdb_score"]`.'],
        ['pct_tmdb != 62.1', 'Has contado también los títulos con la **misma** nota en las dos. Se piden solo aquellos en los que TMDB es mayor: `>`, no `>=`.'],
        ['pct_tmdb not in (37.9, 43.3)', 'Has comparado al revés: esos son los títulos en los que gana IMDb. TMDB va a la izquierda del `>`.'],
        ['pct_tmdb == 56.7', '`pct_tmdb` tendría que valer 56.7: 2909 títulos de 5129. Se filtra comparando las dos columnas entre sí.'],
      ],
      pistas: [
        'Primero elige las dos columnas y luego pide el resumen. `resumen` también es una tabla: sus filas se llaman `count`, `mean`, `min`… y se leen con `loc`. Para el último punto, en un filtro también se pueden comparar dos columnas.',
        '`netflix[["imdb_score", "tmdb_score"]].describe()`. La media: `resumen.loc["mean", "imdb_score"]`. El filtro: `netflix[netflix["tmdb_score"] > netflix["imdb_score"]]`, y sus filas, con `shape[0]`.',
      ],
      explicacion: [
        ['resumen = netflix[["imdb_score", "tmdb_score"]].describe()', 'Sin elegir columnas, `describe()` resumiría todas las que son números, también el año de estreno.'],
        ['media_imdb = round(resumen.loc["mean", "imdb_score"], 2)', 'Fila `mean`, columna `imdb_score`: aquí las etiquetas son palabras.'],
        ['mas_en_tmdb = netflix[netflix["tmdb_score"] > netflix["imdb_score"]]', 'Compara las dos notas **de cada fila**.'],
      ],
      errores: [
        'Quedarse en "se parecen mucho": son 0,3 puntos de media, y la diferencia se repite en la mediana y en los cuartiles. Si se mezclan, los títulos con nota de TMDB saldrán favorecidos sin merecerlo.',
        'Decir "TMDB siempre puntúa más alto": pasa en el 57 % de los títulos, no en todos. Es una tendencia, no una regla.',
        'No fijarse en el `max`: un 10 redondo es raro. Hay 59 títulos con esa nota en TMDB, y casi todos son poco conocidos: 57 no llegan a 1000 votos en IMDb.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      archivos: ['world_population.csv'],
      contexto: 'Una empresa de reparto de comida a domicilio va a entrar en Europa. El plan es empezar "por los cinco países más grandes". Dirección quiere verlos en una tabla, con su **densidad** (habitantes por km²): si la gente vive muy separada, repartir sale caro.',
      enunciado: 'Carga `world_population.csv` en `mundo` y:\n• Guarda en `europa` las filas con `Continent` igual a `Europe`, y muestra cuántas son.\n• Crea `top5`: los 5 países de Europa con más `2022 Population`, de más a menos, solo con las columnas `Country/Territory`, `2022 Population` y `Density (per km²)`. Muéstralo.\n• Guarda en `primero` el nombre del país más poblado, sacándolo de `top5`.\n• Calcula `pct_top5`: qué porcentaje de la población de Europa vive en esos cinco, con un decimal.',
      salida: `Países: 49
    Country/Territory  2022 Population  Density (per km²)
160            Russia        144236933             8.8074
72            Germany         83177813           238.0658
67             France         68263853           126.6608
205    United Kingdom         67636000           279.5685
95              Italy         59013667           199.5613
El más poblado: Russia
Los cinco suman el 56.8 % de la población`,
      solucion: `import pandas as pd

mundo = pd.read_csv("world_population.csv")

europa = mundo[mundo["Continent"] == "Europe"]
print(f"Países: {europa.shape[0]}")

columnas = ["Country/Territory", "2022 Population", "Density (per km²)"]
ordenados = europa.sort_values(by="2022 Population", ascending=False)
top5 = ordenados[columnas].head(5)
print(top5)

primero = top5.iloc[0]["Country/Territory"]
pct_top5 = round(top5["2022 Population"].sum() / europa["2022 Population"].sum() * 100, 1)

print(f"El más poblado: {primero}")
print(f"Los cinco suman el {pct_top5} % de la población")`,
      tambienValen: [
        `import pandas as pd
mundo = pd.read_csv("world_population.csv")
europa = mundo.loc[mundo["Continent"] == "Europe", ["Country/Territory", "2022 Population", "Density (per km²)"]]
print("Países:", len(europa))
top5 = europa.sort_values("2022 Population", ascending=False).iloc[0:5]
print(top5)
primero = top5["Country/Territory"].values[0]
pct_top5 = round(100 * sum(top5["2022 Population"]) / sum(europa["2022 Population"]), 1)
print("El más poblado:", primero)
print("Los cinco suman el", pct_top5, "% de la población")`,
      ],
      pruebas: [
        ["europa.shape[0] == 49 and set(europa['Continent'] if 'Continent' in europa.columns else ['Europe']) == {'Europe'}", '`europa` tendría que tener 49 filas: las que cumplen `mundo["Continent"] == "Europe"`.'],
        ["list(top5.columns) == ['Country/Territory', '2022 Population', 'Density (per km²)']", '`top5` tendría que tener solo tres columnas, en ese orden: `Country/Territory`, `2022 Population` y `Density (per km²)`. Van en una lista, dentro de los corchetes.'],
        ["list(top5['Country/Territory']) == ['Russia', 'Germany', 'France', 'United Kingdom', 'Italy']", 'Los cinco más poblados son Rusia, Alemania, Francia, Reino Unido e Italia, en ese orden. ¿Has ordenado de mayor a menor (`ascending=False`) antes del `head(5)`?'],
        ["primero == 'Russia'", '`primero` tendría que ser el texto `Russia`: la primera fila de `top5`, por **posición**, y solo su columna `Country/Territory`.'],
        ['pct_top5 == 56.8', '`pct_top5` tendría que valer 56.8: la población de los cinco entre la de los 49 países de `europa`, por 100. Ojo, entre la de Europa, no la del mundo.'],
      ],
      pistas: [
        'Cuatro pasos, y cada uno usa la tabla del anterior: filtrar el continente, ordenar, elegir columnas y quedarte con 5. Para "el primero que se ve", ¿`loc` o `iloc`?',
        '`europa.sort_values(by="2022 Population", ascending=False)`, después `[columnas]` y `.head(5)`. El primero: `top5.iloc[0]["Country/Territory"]`. El porcentaje divide dos `sum()` de la columna `2022 Population`: la de `top5` y la de `europa`.',
      ],
      explicacion: [
        ['europa = mundo[mundo["Continent"] == "Europe"]', 'Se guarda porque se usa tres veces: para contar, para ordenar y para el total.'],
        ['ordenados = europa.sort_values(by="2022 Population", ascending=False)', 'Es el `ORDER BY … DESC` de SQL. Y el `head(5)` de después, el `LIMIT 5`.'],
        ['primero = top5.iloc[0]["Country/Territory"]', 'La primera fila por posición. `top5.loc[0]` daría un error: ninguna de las cinco lleva la etiqueta 0.'],
        ['pct_top5 = round(top5["2022 Population"].sum() / europa["2022 Population"].sum() * 100, 1)', 'La parte entre el total, las dos con el mismo `sum()`.'],
      ],
      errores: [
        'Presentar la lista sin mirar la última columna: Rusia es la más poblada, pero tiene 9 habitantes por km², frente a los 280 del Reino Unido. Para repartir comida es, con diferencia, la peor de las cinco.',
        'Buscar "los más grandes" cuando la pregunta es "dónde es rentable repartir": con la densidad en la mano, los Países Bajos (526) o Bélgica (383) merecen estar en la conversación, aunque no salgan en el top 5.',
        'Olvidar qué cuenta el archivo: a Rusia le suma toda su población, también la que vive en Asia.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      archivos: ['linkedin.csv'],
      contexto: 'Una academia da un curso de **Excel** y duda si añadir un módulo de **SQL**. El director cree que las empresas que piden una cosa suelen pedir también la otra, pero quiere verlo con datos antes de pagar a otro profesor.\n\n⚠️ **Ojo con estas columnas:** el archivo busca **letras**, no palabras enteras (un anuncio con "excellent" cuenta como `EXCEL`). Los números sirven para practicar los filtros, no para decidir de verdad: por qué fallan lo ves en el caso real de las ofertas de LinkedIn.',
      enunciado: 'En `linkedin.csv`, las columnas `EXCEL` y `SQL` tienen un 1 si la oferta lo pide. Cárgalo en `ofertas` y:\n• Guarda en `con_excel` las ofertas que piden Excel, y muestra cuántas son.\n• Guarda en `con_ambos` las que piden Excel **y** SQL.\n• Calcula `pct_sql`: de las que piden Excel, qué porcentaje pide también SQL, con un decimal.\n• Muestra cuántas ofertas de Excel hay de cada nivel de experiencia (`Involvement`).',
      salida: `Piden Excel: 236
Piden Excel y SQL: 49 (20.8 %)
Involvement
Mid-Senior level    126
Entry level         104
Associate             6
Name: count, dtype: int64`,
      solucion: `import pandas as pd

ofertas = pd.read_csv("linkedin.csv")

con_excel = ofertas[ofertas["EXCEL"] == 1]
con_ambos = ofertas[(ofertas["EXCEL"] == 1) & (ofertas["SQL"] == 1)]

pct_sql = round(con_ambos.shape[0] / con_excel.shape[0] * 100, 1)

print(f"Piden Excel: {con_excel.shape[0]}")
print(f"Piden Excel y SQL: {con_ambos.shape[0]} ({pct_sql} %)")
print(con_excel["Involvement"].value_counts())`,
      tambienValen: [
        `import pandas as pd
ofertas = pd.read_csv("linkedin.csv")
con_excel = ofertas[ofertas.EXCEL == 1]
con_ambos = con_excel[con_excel.SQL == 1]
pct_sql = round(100 * len(con_ambos) / len(con_excel), 1)
print("Piden Excel:", len(con_excel))
print(f"Piden Excel y SQL: {len(con_ambos)} ({pct_sql} %)")
niveles = con_excel.Involvement.value_counts()
print(niveles)`,
      ],
      pruebas: [
        ['con_excel.shape == (236, 41)', '`con_excel` tendría que tener 236 filas: las que tienen un 1 en `EXCEL`. Se comparan con el número 1, sin comillas.'],
        ['con_ambos.shape[0] != 379', 'Has usado `|`, que se queda con las ofertas que piden **alguna** de las dos. Para las que piden las dos, `&`.'],
        ['con_ambos.shape == (49, 41)', '`con_ambos` tendría que tener 49 filas: las que tienen un 1 en `EXCEL` **y** un 1 en `SQL`.'],
        ['pct_sql != 6.0', 'Has dividido entre las 811 ofertas. La pregunta es "**de las que piden Excel**", así que el total son esas 236.'],
        ['pct_sql != 25.5', 'Has dividido entre las que piden SQL. La pregunta es "**de las que piden Excel**": el total son esas 236.'],
        ['pct_sql == 20.8', '`pct_sql` tendría que valer 20.8: las 49 que piden las dos, entre las 236 que piden Excel.'],
        ["_con(ofertas=pd.DataFrame({'EXCEL': [1, 1, 0, 1, 1], 'SQL': [1, 0, 1, 0, 0], 'Involvement': ['A', 'B', 'A', 'B', 'B']}))['pct_sql'] == 25", 'Con otras ofertas (4 piden Excel, y 1 de ellas también SQL), `pct_sql` tendría que valer 25. ¿Has escrito algún número a mano?'],
      ],
      pistas: [
        'Son dos filtros y una división. Piensa bien el divisor: la pregunta no es sobre todas las ofertas, sino sobre las de Excel.',
        '`ofertas[(ofertas["EXCEL"] == 1) & (ofertas["SQL"] == 1)]`, con los paréntesis. El porcentaje: `con_ambos.shape[0] / con_excel.shape[0] * 100`. Y para los niveles, `con_excel["Involvement"].value_counts()`.',
      ],
      explicacion: [
        ['con_excel = ofertas[ofertas["EXCEL"] == 1]', 'Una tabla más pequeña, con las mismas 41 columnas.'],
        ['con_ambos = ofertas[(ofertas["EXCEL"] == 1) & (ofertas["SQL"] == 1)]', 'También podrías filtrar `con_excel`, que ya tiene hecha la mitad del trabajo.'],
        ['pct_sql = round(con_ambos.shape[0] / con_excel.shape[0] * 100, 1)', 'El divisor es el grupo por el que se pregunta.'],
        ['print(con_excel["Involvement"].value_counts())', 'Un recuento, pero solo de las ofertas filtradas.'],
      ],
      errores: [
        'Equivocarse de divisor: 49 entre 811 da un 6 %, que contesta a otra pregunta. De las que piden Excel, **1 de cada 5** pide también SQL: "suelen pedir las dos" no se sostiene con estos datos.',
        'Dar el 20,8 % por bueno sin pensar de dónde sale: si en las 236 "de Excel" hay anuncios que solo dicen *excellent*, el divisor está hinchado y el porcentaje real puede ser más alto. Un filtro bien escrito no arregla una columna mal hecha.',
        'Presentarlo como "el mercado": son ofertas de la India, de 11 empresas. Antes de decidir, habría que repetirlo con ofertas de aquí.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Un canal de televisión quiere comprar los derechos de **una** película para la noche del sábado. El director pide "la que tenga mejor nota, y que no sea antigua". Le vas a llevar esa, pero también una alternativa: la mejor de las que **ha votado mucha gente**.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Guarda en `peliculas` las películas (`type` igual a `MOVIE`) con `release_year` de 2000 o posterior, y muestra cuántas son.\n• Guarda en `mejor` el **título** de la que tiene la nota más alta en `imdb_score`.\n• Guarda en `conocidas` las de `peliculas` que tienen 100000 votos o más (`imdb_votes`), y en `segura`, el título de la mejor de ellas.\n• Muestra las dos con su nota y sus votos. Los votos, sin decimales, con `int()`.',
      salida: `Películas desde 2000: 3110
Mejor nota: Major (9.1), con 7576 votos
Con 100000 votos o más: 168
Apuesta segura: Inception (8.8), con 2294231 votos`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

peliculas = netflix[(netflix["type"] == "MOVIE") & (netflix["release_year"] >= 2000)]
print(f"Películas desde 2000: {peliculas.shape[0]}")

fila = peliculas.loc[peliculas["imdb_score"].idxmax()]
mejor = fila["title"]
print(f"Mejor nota: {mejor} ({fila['imdb_score']}), con {int(fila['imdb_votes'])} votos")

conocidas = peliculas[peliculas["imdb_votes"] >= 100000]
print(f"Con 100000 votos o más: {conocidas.shape[0]}")

fila = conocidas.loc[conocidas["imdb_score"].idxmax()]
segura = fila["title"]
print(f"Apuesta segura: {segura} ({fila['imdb_score']}), con {int(fila['imdb_votes'])} votos")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
peliculas = netflix[(netflix.type == "MOVIE") & (netflix.release_year >= 2000)]
print("Películas desde 2000:", len(peliculas))
orden = peliculas.sort_values(by="imdb_score", ascending=False)
mejor = orden.iloc[0]["title"]
print(f"Mejor nota: {mejor} ({orden.iloc[0]['imdb_score']}), con {int(orden.iloc[0]['imdb_votes'])} votos")
conocidas = peliculas[peliculas.imdb_votes >= 100000]
print("Con 100000 votos o más:", len(conocidas))
top = conocidas[conocidas.imdb_score == conocidas["imdb_score"].max()]
segura = top["title"].values[0]
print(f"Apuesta segura: {segura} ({top['imdb_score'].values[0]}), con {int(top['imdb_votes'].values[0])} votos")`,
      ],
      pruebas: [
        ["set(peliculas['type']) == {'MOVIE'}", 'En `peliculas` se han colado series. Hacen falta las dos condiciones: que `type` sea `"MOVIE"` y que el año sea 2000 o más, unidas con `&`.'],
        ['peliculas.shape[0] == 3110', '`peliculas` tendría que tener 3110 filas. El año 2000 también entra: `>= 2000`.'],
        ["str(mejor) == 'Major'", '`mejor` tendría que ser el texto `Major`: solo el `title` de la fila con el `imdb_score` más alto de `peliculas`.'],
        ['conocidas.shape[0] == 168', '`conocidas` tendría que tener 168 filas: las de `peliculas` con 100000 votos o más.'],
        ["str(segura) == 'Inception'", '`segura` tendría que ser el texto `Inception`: la mejor nota dentro de `conocidas`, no de toda la tabla.'],
      ],
      pistas: [
        'Haz primero la mitad: filtrar y encontrar la mejor. La segunda mitad es lo mismo, con una tabla más pequeña. Para saber **quién** tiene el máximo no basta con `max()`.',
        '`peliculas["imdb_score"].idxmax()` da la etiqueta, y `peliculas.loc[…]` con esa etiqueta da la fila. De la fila sacas lo que quieras: `fila["title"]`, `fila["imdb_votes"]`. Después repítelo con `conocidas = peliculas[peliculas["imdb_votes"] >= 100000]`.',
      ],
      explicacion: [
        ['peliculas = netflix[(netflix["type"] == "MOVIE") & (netflix["release_year"] >= 2000)]', 'Un texto y un número en el mismo filtro: cada condición, en su paréntesis.'],
        ['fila = peliculas.loc[peliculas["imdb_score"].idxmax()]', 'De dentro hacia fuera: `idxmax()` dice en qué fila está el máximo, y `loc` trae esa fila entera.'],
        ['mejor = fila["title"]', '`fila` es una Serie con los datos de una sola película: se lee por el nombre de la columna.'],
        ['conocidas = peliculas[peliculas["imdb_votes"] >= 100000]', 'Se filtra lo que ya estaba filtrado, así que siguen siendo películas desde 2000.'],
      ],
      errores: [
        'Llevar solo `Major` porque "es la que tiene más nota": su 9,1 sale de 7576 votos, y el 8,8 de Inception, de más de dos millones. Con pocos votos, una nota alta puede ser cosa de sus fans.',
        'Ocultar el criterio: los 100000 votos los has elegido tú. Dilo en la reunión, porque con otro límite podría ganar otra película.',
        'Usar `max()` y buscar a ojo el título: funciona hoy, pero mañana, con el archivo actualizado, tendrías que volver a buscarlo.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      archivos: ['netflix.csv'],
      contexto: 'Un cineclub prepara un **maratón de cine francés** y quiere las tres películas más largas que tenga Netflix. Quien lo ha programado no consigue que funcione.',
      enunciado: 'Hay **tres** errores. Dos dan un mensaje. El tercero no avisa: cuando por fin funciona, salen las tres **más cortas** en lugar de las tres más largas.',
      codigoConError: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

francesas = netflix[(netflix["type"] == "MOVIE") and (netflix["production_countries"] == "FR")]
print(f"Películas francesas: {francesas.shape[0]}")

largas = francesas.sort_values(by="runtime").head(3)
print(largas["title", "release_year", "runtime"])`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

francesas = netflix[(netflix["type"] == "MOVIE") & (netflix["production_countries"] == "FR")]
print(f"Películas francesas: {francesas.shape[0]}")

largas = francesas.sort_values(by="runtime", ascending=False).head(3)
print(largas[["title", "release_year", "runtime"]])`,
      salida: `Películas francesas: 101
             title  release_year  runtime
174        Destiny          1997      136
197   The Emigrant          1994      129
1349       Belgica          2016      127`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
francesas = netflix[(netflix["type"] == "MOVIE") & (netflix["production_countries"] == "FR")]
print(f"Películas francesas: {francesas.shape[0]}")
columnas = ["title", "release_year", "runtime"]
largas = francesas.sort_values(by="runtime", ascending=False)[columnas].head(3)
print(largas)`,
      ],
      pruebas: [
        ['francesas.shape[0] == 101', '`francesas` tendría que tener 101 filas: las que son película **y** de Francia. En un filtro, las dos condiciones se unen con `&`.'],
        ["max(largas['runtime']) > 100", 'Estas son las tres **más cortas**. Para ver las más largas arriba, hay que ordenar de mayor a menor.'],
        ["list(largas['title']) == ['Destiny', 'The Emigrant', 'Belgica']", '`largas` tendría que tener Destiny, The Emigrant y Belgica, de más a menos minutos.'],
      ],
      pistas: [
        'Ve de arriba abajo: arregla lo que dice el primer mensaje, vuelve a ejecutar y lee el siguiente. Cuando ya no haya mensajes, mira los minutos que salen: ¿son películas largas?',
        'En un filtro no se usa `and`, sino `&`. Varias columnas llevan doble corchete: `[["title", …]]`. Y `sort_values` ordena de menor a mayor si no le dices nada: falta `ascending=False`.',
      ],
      explicacion: [
        ['francesas = netflix[(netflix["type"] == "MOVIE") & (netflix["production_countries"] == "FR")]', '`and` compara un solo `True` con otro. Aquí hay 5129 de cada lado, y para eso está `&`.'],
        ['largas = francesas.sort_values(by="runtime", ascending=False).head(3)', 'De mayor a menor, las que más duran quedan arriba.'],
        ['print(largas[["title", "release_year", "runtime"]])', 'El corchete de fuera es el de elegir; el de dentro, el de la lista.'],
      ],
      errores: [
        'Dar el trabajo por acabado cuando desaparecen los mensajes: el fallo más grave era el que no avisaba. Una película "larga" de 54 minutos tendría que hacerte sospechar.',
        'Imprimir el cartel sin mirar los títulos: Destiny y The Emigrant son de un director egipcio, Youssef Chahine, y están rodadas en árabe. La columna dice qué país **la produce**, no de dónde es la historia ni en qué idioma está.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Cada trimestre, quien más vende en la delegación de **Madrid** se lleva un incentivo. El programa que lo decide nunca ha dado un error… y Nuria acaba de reclamar, porque dice que ha vendido más que Rosa.',
      enunciado: 'Hay **tres** errores y **ninguno** da un mensaje: el programa funciona, pero premia a quien no toca y la media no es la de Madrid. Compara lo que sale con la tabla y corrígelos.',
      codigoConError: `import pandas as pd

comerciales = pd.DataFrame({
    "nombre": ["Rosa", "Iker", "Nuria", "Pau", "Leo", "Marta"],
    "ciudad": ["Madrid", "Bilbao", "Madrid", "Valencia", "Madrid", "Bilbao"],
    "ventas": [41000, 52000, 58500, 39000, 47200, 62300]
})

madrid = comerciales[comerciales["ciudad"] == "Madrid"]
madrid.sort_values(by="ventas", ascending=False)

ganador = madrid.loc[0]
media = comerciales["ventas"].mean()

print(f"Incentivo para {ganador['nombre']}, con {ganador['ventas']} €")
print(f"Media de Madrid: {media} €")`,
      solucion: `import pandas as pd

comerciales = pd.DataFrame({
    "nombre": ["Rosa", "Iker", "Nuria", "Pau", "Leo", "Marta"],
    "ciudad": ["Madrid", "Bilbao", "Madrid", "Valencia", "Madrid", "Bilbao"],
    "ventas": [41000, 52000, 58500, 39000, 47200, 62300]
})

madrid = comerciales[comerciales["ciudad"] == "Madrid"]
madrid = madrid.sort_values(by="ventas", ascending=False)

ganador = madrid.iloc[0]
media = madrid["ventas"].mean()

print(f"Incentivo para {ganador['nombre']}, con {ganador['ventas']} €")
print(f"Media de Madrid: {media} €")`,
      salida: `Incentivo para Nuria, con 58500 €
Media de Madrid: 48900.0 €`,
      tambienValen: [
        `import pandas as pd
comerciales = pd.DataFrame({
    "nombre": ["Rosa", "Iker", "Nuria", "Pau", "Leo", "Marta"],
    "ciudad": ["Madrid", "Bilbao", "Madrid", "Valencia", "Madrid", "Bilbao"],
    "ventas": [41000, 52000, 58500, 39000, 47200, 62300]
})
madrid = comerciales[comerciales["ciudad"] == "Madrid"]
ganador = madrid.loc[madrid["ventas"].idxmax()]
media = madrid["ventas"].mean()
print(f"Incentivo para {ganador['nombre']}, con {ganador['ventas']} €")
print(f"Media de Madrid: {media} €")`,
      ],
      pruebas: [
        ["ganador['nombre'] != 'Rosa'", 'Sigue ganando Rosa, que es la fila con la **etiqueta** 0. Tras ordenar (¡y guardar el orden!), la primera por **posición** es `iloc[0]`.'],
        ["ganador['nombre'] != 'Marta'", 'Marta es quien más vende de toda la empresa, pero es de Bilbao. El incentivo es para Madrid.'],
        ["ganador['nombre'] == 'Nuria'", 'El incentivo es para Nuria, con 58500 €: la que más vende de las tres personas de Madrid.'],
        ['media == 48900', '`media` tendría que valer 48900, la de las tres personas de Madrid. ¿De qué tabla estás sacando las ventas?'],
        ["_con(comerciales=pd.DataFrame({'nombre': ['A', 'B', 'C'], 'ciudad': ['Bilbao', 'Madrid', 'Madrid'], 'ventas': [90, 30, 10]}))['ganador']['nombre'] == 'B'", 'Con otros comerciales, el programa no premia a quien más vende en Madrid. Tiene que decidirlo con los datos, sin nombres ni posiciones fijas.'],
      ],
      pistas: [
        'Pon un `print(madrid)` justo antes de elegir a quien gana. ¿Está ordenada la tabla? ¿Qué número lleva a la izquierda cada fila?',
        '`sort_values` devuelve otra tabla: guárdala con `madrid = …`. La primera fila que ves es `iloc[0]`; `loc[0]` es la que lleva la etiqueta 0. Y la media tiene que salir de `madrid`.',
      ],
      explicacion: [
        ['madrid = madrid.sort_values(by="ventas", ascending=False)', 'Sin el `madrid =`, la tabla se ordena, nadie la guarda y se pierde.'],
        ['ganador = madrid.iloc[0]', 'Por posición. Con `loc[0]` salía siempre Rosa, por ser la primera de la lista original.'],
        ['media = madrid["ventas"].mean()', 'La media de las tres personas de Madrid, no la de las seis.'],
      ],
      errores: [
        'Arreglar solo uno: si guardas el orden pero dejas `loc[0]`, sigue ganando Rosa. Y con `iloc[0]` sin guardar el orden, también. Los dos fallos se tapaban entre ellos.',
        'Pensar que si no hay error, está bien: este programa ha podido pagar mal varios trimestres. Con dinero de por medio, comprueba un caso a mano antes de fiarte.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      archivos: ['linkedin.csv'],
      contexto: 'Entras en una consultora y cada semana te llega un archivo distinto. Siempre empiezas igual: mirar, columna a columna, cuántos valores hay y cuál es el que más se repite. Tu jefa quiere que lo conviertas en **una herramienta** que sirva para cualquier archivo, y que diga qué columnas no aportan nada porque **casi siempre ponen lo mismo**.',
      enunciado: 'Carga `linkedin.csv` en `ofertas` y:\n• Crea `perfil(tabla, columnas)`, que **devuelva** un DataFrame con una fila por cada columna de la lista y estas columnas: `columna` (su nombre), `distintos` (cuántos valores distintos tiene), `mas_comun` (el valor que más se repite) y `pct` (qué porcentaje de las filas lo tiene, con un decimal).\n• Guarda en `informe` el perfil de las seis columnas de `columnas` y muéstralo.\n• Guarda en `utiles` las filas de `informe` con un `pct` **menor que 80**, y muestra la lista con sus nombres.',
      salida: `        columna  distintos                      mas_comun   pct
0  Company_Name         11       IDESLABS PRIVATE LIMITED  32.7
1         Class          4                        Class 4  44.6
2      Location         16                    Maharashtra  25.3
3         Level          2                      Full-time  97.9
4   Involvement          4               Mid-Senior level  59.8
5      Industry          4  IT Services and IT Consulting  87.4
Para analizar: ['Company_Name', 'Class', 'Location', 'Involvement']`,
      codigoInicial: `import pandas as pd

columnas = ["Company_Name", "Class", "Location", "Level", "Involvement", "Industry"]

`,
      solucion: `import pandas as pd

columnas = ["Company_Name", "Class", "Location", "Level", "Involvement", "Industry"]

def perfil(tabla, columnas):
    """Por cada columna: cuántos valores tiene, cuál es el más común y su peso."""
    filas = []
    for columna in columnas:
        recuento = tabla[columna].value_counts()
        pct = round(recuento.iloc[0] / tabla.shape[0] * 100, 1)
        filas.append([columna, tabla[columna].nunique(), recuento.index[0], pct])
    return pd.DataFrame(filas, columns=["columna", "distintos", "mas_comun", "pct"])

ofertas = pd.read_csv("linkedin.csv")

informe = perfil(ofertas, columnas)
print(informe)

utiles = informe[informe["pct"] < 80]
print(f"Para analizar: {list(utiles['columna'])}")`,
      tambienValen: [
        `import pandas as pd
columnas = ["Company_Name", "Class", "Location", "Level", "Involvement", "Industry"]
ofertas = pd.read_csv("linkedin.csv")
def perfil(tabla, columnas):
    distintos = []
    comunes = []
    pcts = []
    for col in columnas:
        distintos.append(tabla[col].nunique())
        comun = tabla[col].value_counts().idxmax()
        comunes.append(comun)
        iguales = tabla[tabla[col] == comun]
        pcts.append(round(100 * len(iguales) / len(tabla), 1))
    return pd.DataFrame({"columna": columnas, "distintos": distintos, "mas_comun": comunes, "pct": pcts})
informe = perfil(ofertas, columnas)
print(informe)
utiles = informe[informe.pct < 80]
print("Para analizar:", utiles["columna"].tolist())`,
      ],
      pruebas: [
        ["type(perfil(ofertas, ['Level'])).__name__ == 'DataFrame'", '`perfil` tiene que **devolver** una tabla: termina con `return pd.DataFrame(…)`.'],
        ["list(perfil(ofertas, ['Level']).columns) == ['columna', 'distintos', 'mas_comun', 'pct']", 'Las columnas del perfil tendrían que ser `columna`, `distintos`, `mas_comun` y `pct`, en ese orden.'],
        ["perfil(ofertas, ['Level']).values.tolist() == [['Level', 2, 'Full-time', 97.9]]", '`perfil(ofertas, ["Level"])` tendría que dar una sola fila: Level, 2, Full-time y 97.9. ¿El bucle recorre la lista que recibe la función?'],
        ["perfil(ofertas, ['Level', 'Class']).shape[0] == 2", 'Con dos columnas, el perfil tendría que tener dos filas. ¿El `return` está **dentro** del bucle? Ahí la función acaba en la primera vuelta: va con la misma sangría que el `for`.'],
        ["perfil(pd.DataFrame({'x': ['a', 'b', 'b', 'b'], 'y': [1, 2, 3, 3]}), ['x', 'y']).values.tolist() == [['x', 2, 'b', 75.0], ['y', 3, 3, 50.0]]", 'Con otra tabla y otras columnas, `perfil` no da lo que toca. Dentro de la función usa `tabla`, no `ofertas`.'],
        ['informe.shape == (6, 4)', '`informe` tendría que tener 6 filas, una por cada nombre de `columnas`.'],
        ["type(utiles).__name__ == 'DataFrame' and list(utiles['columna']) == ['Company_Name', 'Class', 'Location', 'Involvement']", '`utiles` tendría que ser una tabla con las cuatro filas de `informe` que tienen un `pct` menor que 80.'],
      ],
      pistas: [
        'Empieza sin función y con una sola columna, `"Level"`: consigue sus cuatro datos. Cuando salgan, mételo en un bucle que prepare una fila en cada vuelta, y todo eso, en la función. `value_counts()` ya trae el valor más repetido **arriba del todo**.',
        'Con `recuento = tabla[columna].value_counts()`, el valor más común es `recuento.index[0]`, y las veces que sale, `recuento.iloc[0]`. Después, `filas.append([columna, …])` y, al salir del bucle, `return pd.DataFrame(filas, columns=[…])`. El filtro del final es como cualquier otro: `informe[informe["pct"] < 80]`.',
      ],
      explicacion: [
        ['def perfil(tabla, columnas):', 'Recibe la tabla y la lista, así que sirve para cualquier archivo.'],
        ['        recuento = tabla[columna].value_counts()', '`columna` va sin comillas: es la variable del bucle.'],
        ['        pct = round(recuento.iloc[0] / tabla.shape[0] * 100, 1)', 'El recuento viene de más a menos: la posición 0 es la del valor más repetido.'],
        ['        filas.append([columna, tabla[columna].nunique(), recuento.index[0], pct])', 'Una fila del informe. En `index` están los valores, y con `iloc`, los números.'],
        ['    return pd.DataFrame(filas, columns=["columna", "distintos", "mas_comun", "pct"])', 'Con la misma sangría que el `for`: se devuelve al acabar todas las columnas, no en la primera.'],
        ['utiles = informe[informe["pct"] < 80]', 'El informe es una tabla más, y se filtra igual que las otras.'],
      ],
      errores: [
        'Tirar `Level` a la basura sin más: que el 97,9 % sea a tiempo completo no sirve para **comparar** ofertas, pero es un dato que contar. Quien busque media jornada no la va a encontrar aquí.',
        'Tomar el 80 % como una ley: es un límite elegido para empezar. Con otro archivo, una columna con un 95 % de "no" y un 5 % de "fraude" sería la más importante de todas.',
        'Escribir `return` dentro del bucle: el informe saldría con una sola fila.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una productora de Barcelona va a presentar una serie a Netflix. En la reunión le van a preguntar **cómo puntúan las series españolas** frente a las de otros países, y qué serie española **reciente y conocida** pone como referencia. Te piden los datos para no ir a ciegas.',
      enunciado: 'Carga `netflix.csv` en `netflix` y quédate con las series (`type` igual a `SHOW`) en `series`. Después:\n• Crea `ficha(tabla, pais)`, que devuelva una **lista** con tres datos: el país, cuántas filas tiene en `production_countries` y la media de su `imdb_score`, con dos decimales.\n• Crea el DataFrame `informe`, con una fila por cada país de `paises` y las columnas `pais`, `series` y `nota`, **ordenado de mejor a peor nota**. Muéstralo.\n• Guarda en `referente` el **título** de la serie española (`ES`) con mejor `imdb_score`, solo entre las de **2018 o después** (`release_year`) que tienen **5000 votos o más** (`imdb_votes`).',
      salida: `  pais  series  nota
2   KR     146  7.52
1   JP     151  7.23
3   GB     124  7.21
0   US     743  6.90
5   CA      55  6.88
6   FR      55  6.87
4   ES      67  6.68
Serie de referencia: The Innocent`,
      codigoInicial: `import pandas as pd

paises = ["US", "JP", "KR", "GB", "ES", "CA", "FR"]

`,
      solucion: `import pandas as pd

paises = ["US", "JP", "KR", "GB", "ES", "CA", "FR"]

netflix = pd.read_csv("netflix.csv")
series = netflix[netflix["type"] == "SHOW"]

def ficha(tabla, pais):
    """El país, cuántos títulos tiene en la tabla y su nota media."""
    del_pais = tabla[tabla["production_countries"] == pais]
    nota = round(del_pais["imdb_score"].mean(), 2)
    return [pais, del_pais.shape[0], nota]

filas = []
for pais in paises:
    filas.append(ficha(series, pais))

informe = pd.DataFrame(filas, columns=["pais", "series", "nota"])
informe = informe.sort_values(by="nota", ascending=False)
print(informe)

espanolas = series[series["production_countries"] == "ES"]
conocidas = espanolas[(espanolas["release_year"] >= 2018) & (espanolas["imdb_votes"] >= 5000)]
referente = conocidas.loc[conocidas["imdb_score"].idxmax(), "title"]
print(f"Serie de referencia: {referente}")`,
      tambienValen: [
        `import pandas as pd
paises = ["US", "JP", "KR", "GB", "ES", "CA", "FR"]
netflix = pd.read_csv("netflix.csv")
series = netflix[netflix.type == "SHOW"]
def ficha(tabla, pais):
    notas = tabla.loc[tabla["production_countries"] == pais, "imdb_score"]
    return [pais, len(notas), round(sum(notas) / len(notas), 2)]
informe = pd.DataFrame([ficha(series, p) for p in paises], columns=["pais", "series", "nota"]).sort_values("nota", ascending=False)
print(informe)
es = series[(series["production_countries"] == "ES") & (series["release_year"] >= 2018) & (series["imdb_votes"] >= 5000)]
es = es.sort_values(by="imdb_score", ascending=False)
referente = es.iloc[0]["title"]
print("Serie de referencia:", referente)`,
      ],
      pruebas: [
        ["series.shape[0] == 1859 and set(series['type']) == {'SHOW'}", '`series` tendría que tener 1859 filas: las que tienen `SHOW` en `type`.'],
        ["list(ficha(series, 'ES')) == ['ES', 67, 6.68]", '`ficha(series, "ES")` tendría que devolver `["ES", 67, 6.68]`: el país, sus series y su nota media con dos decimales.'],
        ["list(ficha(pd.DataFrame({'production_countries': ['X', 'Y', 'X'], 'imdb_score': [6.0, 1.0, 9.0]}), 'X')) == ['X', 2, 7.5]", 'Con otra tabla, `ficha` no calcula bien. Dentro de la función usa `tabla` y `pais`, no `series` ni un país fijo.'],
        ["list(informe.columns) == ['pais', 'series', 'nota'] and informe.shape[0] == 7", '`informe` tendría que tener 7 filas y las columnas `pais`, `series` y `nota`, en ese orden.'],
        ["list(informe['pais']) == ['KR', 'JP', 'GB', 'US', 'CA', 'FR', 'ES']", '`informe` tendría que ir de mejor a peor nota: Corea (KR) arriba y España (ES) abajo. ¿Has guardado la tabla después de ordenarla?'],
        ["str(referente) != 'Cleo & Cuquin'", 'Has elegido una serie que solo tiene 98 votos. Falta la condición de los 5000 votos.'],
        ["str(referente) != 'Locked Up'", 'Locked Up es la mejor de todas, pero es de 2015. Falta la condición del año: 2018 o después.'],
        ["str(referente) == 'The Innocent'", '`referente` tendría que ser el texto `The Innocent`: la mejor nota entre las españolas de 2018 o después con 5000 votos o más.'],
      ],
      pistas: [
        'Divide el trabajo: primero la función, probada con `ficha(series, "ES")`. Después, un bucle por `paises` que guarda cada ficha en una lista de listas. La serie de referencia es otra pregunta distinta: un filtro con tres condiciones (país, año y votos) y un máximo.',
        'En la función: `del_pais = tabla[tabla["production_countries"] == pais]`, y `return [pais, del_pais.shape[0], round(del_pais["imdb_score"].mean(), 2)]`. El informe: `pd.DataFrame(filas, columns=[…])` y luego `sort_values`. La referencia: `idxmax()` sobre las filtradas, y `loc[esa_etiqueta, "title"]`.',
      ],
      explicacion: [
        ['series = netflix[netflix["type"] == "SHOW"]', 'Lo primero, quitar las películas. A partir de aquí, todo sale de `series`.'],
        ['    del_pais = tabla[tabla["production_countries"] == pais]', 'El filtro de siempre, con el país que llega como dato.'],
        ['    return [pais, del_pais.shape[0], nota]', 'Una lista con tres datos: será una fila del informe.'],
        ['informe = informe.sort_values(by="nota", ascending=False)', 'Se ordena y se guarda. Los números de la izquierda son el orden de `paises`.'],
        ['conocidas = espanolas[(espanolas["release_year"] >= 2018) & (espanolas["imdb_votes"] >= 5000)]', 'Tres condiciones repartidas en dos pasos, para que se lea mejor. También caben en un solo filtro, con dos `&`.'],
        ['referente = conocidas.loc[conocidas["imdb_score"].idxmax(), "title"]', 'La fila del máximo y, después de la coma, solo la columna `title`.'],
      ],
      errores: [
        'Leer "España, la última" y venirse abajo: entre Estados Unidos y España hay 0,22 puntos sobre 10. La diferencia de verdad es la de **Corea**, que saca más de medio punto a los americanos.',
        'Defender la media sin mirar qué hay dentro: en las 67 españolas están también los realities y siete episodios especiales de Elite, que cuentan como siete series. La productora puede decir que se mide con The Innocent (7,8), no con la media.',
        'Presentar la nota como si fuera audiencia: Netflix compra lo que se ve. La nota ayuda, pero ese dato no está en el archivo, y lo honesto es decirlo antes de que te lo pregunten.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Explorar: `df.info()`, `df.dtypes` y `df.describe()`. Si la media y la mediana (`50%`) están lejos, hay valores enormes.',
      'Una columna, `df["a"]`. Varias, `df[["a", "b"]]`.',
      'Filtrar: `df[df["a"] > 10]`. Con dos condiciones, **paréntesis** y `&` (y) o `|` (o).',
      '`loc[fila, columna]` va por **etiqueta**; `iloc[fila, columna]`, por **posición**.',
      'La primera fila que ves, tras filtrar u ordenar: `iloc[0]`, nunca `loc[0]`.',
      'Contar: `nunique()` (cuántos distintos), `unique()` (cuáles) y `value_counts()` (cuántas veces cada uno).',
      'Ordenar: `sort_values(by="a", ascending=False)`, y **guarda** el resultado.',
      'Quién tiene el máximo: `df.loc[df["a"].idxmax()]`.',
    ],
    codigo: `import pandas as pd

df = pd.DataFrame({
    "tienda": ["T1", "T2", "T3", "T4"],
    "pais": ["ES", "FR", "ES", "ES"],
    "ventas": [90, 200, 150, 40]
})

# WHERE pais = 'ES' AND ventas > 50
buenas = df[(df["pais"] == "ES") & (df["ventas"] > 50)]

# ORDER BY ventas DESC
buenas = buenas.sort_values(by="ventas", ascending=False)

print(buenas[["tienda", "ventas"]])   # T3 y T1
print(buenas.iloc[0]["tienda"])       # T3
print(df["pais"].value_counts())      # ES 3, FR 1
print(df.loc[df["ventas"].idxmax(), "tienda"])   # T2`,
  },

  test: [
    {
      pregunta: 'Quieres los clientes de Sevilla que gastan más de 500 €. ¿Qué filtro es correcto?',
      opciones: [
        '`df[(df["ciudad"] == "Sevilla") & (df["gasto"] > 500)]`',
        '`df[(df["ciudad"] == "Sevilla") and (df["gasto"] > 500)]`',
        '`df[df["ciudad"] == "Sevilla" & df["gasto"] > 500]`',
        '`df[(df["ciudad"] == "Sevilla") | (df["gasto"] > 500)]`',
      ],
      correcta: 0,
      explicacion: 'Cada condición entre paréntesis y un `&` en medio. Con `and` sale un error, sin paréntesis también, y con `|` entrarían los de Sevilla que gastan poco y los de fuera que gastan mucho.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

df = pd.DataFrame({"tienda": ["A", "B", "C"], "ventas": [10, 30, 20]})
orden = df.sort_values(by="ventas", ascending=False)
print(orden.loc[0]["tienda"], orden.iloc[0]["tienda"])`,
      opciones: ['`A B`', '`B B`', '`A A`', '`B A`'],
      correcta: 0,
      explicacion: 'Al ordenar, cada fila conserva su etiqueta. `loc[0]` busca la etiqueta 0, que es la tienda A. `iloc[0]` coge la primera posición, y ahí está B, la que más vende.',
    },
    {
      pregunta: 'En una tabla de incidencias, quieres saber cuántas hay **de cada tipo**, de más a menos. ¿Qué usas?',
      opciones: [
        '`df["tipo"].value_counts()`',
        '`df["tipo"].nunique()`',
        '`df["tipo"].unique()`',
        '`df["tipo"].max()`',
      ],
      correcta: 0,
      explicacion: '`value_counts()` da el recuento de cada valor, ya ordenado. `nunique()` solo dice cuántos tipos hay, y `unique()`, cuáles son.',
    },
    {
      pregunta: 'Miras el `describe()` de los sueldos de una empresa: `mean` 3100 y `50%` 1900. ¿Qué te está diciendo?',
      opciones: [
        'La mitad cobra 1900 € o menos, y unos pocos sueldos muy altos suben la media',
        'La mayoría cobra unos 3100 €',
        'La mitad de la plantilla cobra más de 3100 €',
        'Hay un error en los datos: tendrían que dar lo mismo',
      ],
      correcta: 0,
      explicacion: 'El `50%` es la mediana: parte la plantilla en dos mitades. Cuando la media queda muy por encima, es por unos pocos valores muy altos. Para hablar del sueldo "normal", mejor la mediana.',
    },
    {
      pregunta: 'Necesitas el **nombre** del producto más caro. ¿Cuál lo da?',
      opciones: [
        '`df.loc[df["precio"].idxmax(), "producto"]`',
        '`df["precio"].max()`',
        '`df["producto"].max()`',
        '`df["precio"].idxmax()`',
      ],
      correcta: 0,
      explicacion: '`idxmax()` dice en qué fila está el precio más alto, y `loc` saca de esa fila la columna `producto`. `max()` da solo el precio, y `df["producto"].max()`, el último nombre por orden alfabético.',
    },
  ],
};
