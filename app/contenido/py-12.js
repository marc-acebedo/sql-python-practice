// Tema PY-12 · Pandas: nulos, duplicados y groupby
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// `librerias`: se descargan mientras lees. `archivos`: los CSV de app/datos/ que lee el código.
// `pedidos_online.csv` es inventado: tiene pedidos repetidos y huecos puestos a propósito.
// Ojo con la plantilla de e3: los huecos se escriben [[así]], de modo que no puede llevar el doble corchete de pandas.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas'],

  paraQue: 'Los archivos de verdad llegan **sucios**: pedidos guardados dos veces, casillas vacías, datos a medias. Si sumas sin mirar, el informe sale mal y nadie se entera. En este tema aprendes a **limpiar** la tabla y, con ella limpia, a contestar la pregunta más repetida en cualquier empresa: "¿y eso, **por** zona, **por** canal, **por** mes?". Es el `GROUP BY` de SQL, en Python.',

  explicacion: {
    bullets: [
      'Una casilla vacía es un **nulo**. En pandas se ve como `NaN` y en SQL era `NULL`.',
      '`df.isnull().sum()` cuenta los huecos de cada columna. Es lo **primero** que se mira al recibir un archivo.',
      'Con los huecos tienes tres salidas: borrar esas filas (`dropna`), rellenarlos (`fillna`) o **dejarlos**. Depende de lo que signifique el hueco.',
      '`mean()`, `sum()` y `count()` **se saltan** los nulos. Rellenar con 0 una nota que falta no es neutral: hunde la media.',
      '`df.duplicated()` marca con `True` las filas repetidas **enteras**, a partir de la segunda. `drop_duplicates()` las quita.',
      'Una **columna nueva** se crea dándole nombre: `df["importe"] = df["unidades"] * df["precio"]`. La cuenta se hace fila a fila.',
      '`groupby` va en tres pasos: **por qué** agrupas, **qué columna** miras y **qué cuenta** haces. Sin la cuenta, no sale nada.',
      'Con `agg(["count", "mean"])` sacas varias cuentas a la vez. Pide siempre el `count`: una media de dos filas no es de fiar.',
      'Casi todos estos métodos devuelven una tabla **nueva**. Si no la guardas, la de siempre sigue sucia.',
    ],
    sintaxis: [
      { codigo: 'df.isnull().sum()', nota: 'Huecos de cada columna.' },
      { codigo: 'df = df.dropna(subset=["precio"])', nota: 'Borra solo las filas sin precio. Sin `subset`, borra las que tengan **cualquier** hueco.' },
      { codigo: 'df["ciudad"] = df["ciudad"].fillna("Sin datos")', nota: 'Rellena los huecos de una columna.' },
      { codigo: 'df = df.drop_duplicates()', nota: 'Quita las filas repetidas y deja la primera.' },
      { codigo: 'df["importe"] = df["unidades"] * df["precio"]', nota: 'Columna nueva a partir de otras dos.' },
      { codigo: 'df.groupby("zona")["ventas"].sum()', nota: 'Por zona · la columna ventas · súmala.' },
      { codigo: 'df.groupby("zona")["ventas"].agg(["count", "mean"])', nota: 'Dos cuentas a la vez: sale una tabla.' },
    ],
    operadoresTitulo: 'En SQL y en pandas',
    operadoresColumnas: ['Escribes', 'Qué te da'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'df["x"].isnull()', significa: '`True` donde hay un hueco. Es el `IS NULL`', ejemplo: 'df[df["x"].isnull()]' },
      { op: 'df["x"].count()', significa: 'cuántos datos hay, sin contar los huecos. Es `COUNT(x)`', ejemplo: '52' },
      { op: 'groupby("x")', significa: 'un grupo por cada valor. Es el `GROUP BY x`', ejemplo: 'Norte, Sur…' },
      { op: 'reset_index()', significa: 'convierte el nombre del grupo en una columna normal', ejemplo: '0, 1, 2…' },
      { op: 'df["x"].str.contains("a")', significa: '`True` si el texto lleva eso dentro. Es el `LIKE \'%a%\'`', ejemplo: 'True / False' },
      { op: '.astype(int)', significa: 'convierte `True` en 1 y `False` en 0, para poder sumar', ejemplo: '1 / 0' },
      { op: 'df.drop(columns=["x"])', significa: 'la tabla sin esa columna', ejemplo: 'df sin x' },
    ],
    ejemplos: [
      {
        titulo: 'Nulos: contarlos y decidir',
        codigo: `import pandas as pd

encuesta = pd.DataFrame({
    "cliente": ["Ana", "Luis", "Marta", "Jorge"],
    "ciudad": ["Vic", None, "Reus", "Vic"],
    "nota": [9, 7, None, None]
})

# Cuántos huecos hay en cada columna
print(encuesta.isnull().sum())

# Borrar las filas con algún hueco, o solo las que no tienen nota
print("Sin ningún hueco:", encuesta.dropna().shape[0])
print("Con nota:", encuesta.dropna(subset=["nota"]).shape[0])

# La media ya se salta los huecos: (9 + 7) / 2
print("Nota media:", encuesta["nota"].mean())

# Rellenar los huecos de una columna
encuesta["ciudad"] = encuesta["ciudad"].fillna("Sin datos")
encuesta`,
        comentarios: [
          '`isnull()` da un `True` por cada hueco y `sum()` los cuenta: cada `True` vale 1.',
          '`dropna()` a secas deja **una** fila de cuatro. Por eso casi siempre interesa decirle qué columna te importa, con `subset`.',
          'Al haber huecos, los números de la columna se ven con decimales: `9.0`.',
          'En otros sitios verás `df.dropna(inplace=True)`: cambia la propia tabla, y entonces **no** lleva `df =` delante.',
        ],
        minireto: {
          pregunta: 'Cambia `encuesta["nota"].mean()` por `encuesta["nota"].fillna(0).mean()`. ¿Cuánto da? ¿Es justo?',
          respuesta: 'Da 4.0. Has convertido "no contestó" en "me pareció horrible". Quien no opina no ha puesto un cero, así que la media buena es la de antes: 8.0.',
        },
      },
      {
        titulo: 'Duplicados: encontrarlos y quitarlos',
        codigo: `import pandas as pd

paises = pd.DataFrame({
    "codigo": ["AFG", "ALB", "AFG", "AFG"],
    "pais": ["Afghanistan", "Albania", "Afghanistan", "Afganistán"],
    "poblacion": [41128771, 2842321, 41128771, 41128771]
})

# True en las filas que repiten otra anterior
print(paises.duplicated())
print("Repetidas:", paises.duplicated().sum())

# Verlas antes de borrar nada
print(paises[paises.duplicated()])

# Quitarlas y guardar el resultado
limpio = paises.drop_duplicates()
print(limpio)
print("Códigos distintos:", limpio["codigo"].nunique())`,
        comentarios: [
          'La primera vez que aparece no se marca: solo sus copias.',
          'La última fila **no** cuenta como repetida, porque el nombre está escrito de otra manera. Pandas compara letra a letra.',
          'La pista está en el final: quedan 3 filas, pero solo 2 códigos distintos. Todavía hay un país contado dos veces.',
        ],
        minireto: {
          pregunta: 'Cambia `"Afganistán"` por `"Afghanistan"` y vuelve a ejecutar. ¿Cuántas repetidas salen?',
          respuesta: 'Dos: ahora las tres filas de AFG son idénticas, y se marcan la segunda y la tercera. Un nombre escrito de dos formas esconde duplicados.',
        },
      },
      {
        titulo: 'Copiar, crear columnas y quitarlas',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")
cols = ["Country/Territory", "Capital", "2010 Population", "2022 Population"]

# Una copia, para no tocar la tabla original
copia = world_pop[cols].copy()

# Columna nueva: una resta, fila a fila
copia["Crece"] = copia["2022 Population"] - copia["2010 Population"]

# Columna de 1 y 0 a partir de una condición
copia["Pierde"] = (copia["Crece"] < 0).astype(int)
print("Países que pierden población:", copia["Pierde"].sum())

# Lo mismo con un texto: ¿lleva "Island" en el nombre?
copia["Isla"] = copia["Country/Territory"].str.contains("Island").astype(int)
print("Con Island en el nombre:", copia["Isla"].sum())

# Quitar una columna
copia = copia.drop(columns=["Capital"])
print(world_pop.shape, copia.shape)
copia.head(3)`,
        comentarios: [
          'Una columna de 1 y 0 es muy cómoda: `sum()` dice **cuántos** cumplen, y `mean()`, qué **parte** del total son.',
          'Sin `copy()`, `otra = world_pop` no crea otra tabla: son dos nombres para la misma, y lo que cambies en una se ve en la otra.',
          'Si en Colab te sale un `SettingWithCopyWarning` al crear una columna en una tabla filtrada, añade `.copy()` al filtro.',
          '`str.contains` distingue mayúsculas: `"island"` no encontraría ninguna.',
        ],
        minireto: {
          pregunta: 'Prueba `copia["Pierde"].mean()`. ¿Qué significa el resultado?',
          respuesta: 'Sale 0.17: el 17 % de los países y territorios (36 de 216) tiene hoy menos gente que en 2010.',
        },
      },
      {
        titulo: 'groupby: una cuenta por cada grupo',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Por continente · la población · su media
print(world_pop.groupby("Continent")["2022 Population"].mean())

# Lo mismo con la suma, y ordenado de más a menos
total = world_pop.groupby("Continent")["2022 Population"].sum()
total = total.sort_values(ascending=False)
print(total)

# Los continentes son las etiquetas (index); los números, los datos
print("El más poblado es", total.index[0], "con", total.iloc[0])
print("En Europa:", total["Europe"])`,
        comentarios: [
          'Una sola cuenta da una **Serie**: se ordena con `sort_values(ascending=False)`, sin `by`.',
          'Como en `value_counts()`, `index[0]` es el nombre del primer grupo e `iloc[0]`, su número.',
          'En SQL sería `SELECT continent, SUM(…) FROM world_pop GROUP BY continent ORDER BY 2 DESC`.',
          'Las filas que tengan un hueco en la columna por la que agrupas **desaparecen** del resultado, sin avisar.',
        ],
        minireto: {
          pregunta: 'Asia tiene la media más alta por país. Cambia `mean()` por `median()`: ¿sigue siendo la primera?',
          respuesta: 'No: por muy poco, pasa delante Sudamérica (18,7 millones frente a 18,6). La media de Asia era de 98 millones porque China y la India tiraban de ella.',
        },
      },
      {
        titulo: 'agg: varias cuentas y quedarse con los grupos grandes',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Tres cuentas a la vez: sale una tabla
resumen = world_pop.groupby("Continent")["2022 Population"].agg(["count", "min", "max"])
print(resumen)

# Filtrar los grupos: es el HAVING de SQL
grandes = resumen[resumen["count"] >= 40]
print(grandes)

# Que el continente deje de ser la etiqueta y sea una columna más
tabla = grandes.reset_index()
print(tabla.loc[0, "Continent"])
tabla`,
        comentarios: [
          'Las columnas nuevas se llaman como la cuenta: `count`, `min`, `max`.',
          'El resultado es una tabla normal, así que se filtra y se ordena como siempre (aquí sí, con `by`).',
          'Mientras el continente sea la etiqueta, `resumen["Continent"]` da un error: aún no es una columna. Para eso está `reset_index()`.',
        ],
        minireto: {
          pregunta: 'Agrupa por `Continent`, pero mira `Density (per km²)` con `agg(["count", "mean", "median"])`. ¿Te fías de la media de Asia?',
          respuesta: 'No mucho: sale 985 de media y 125 de mediana. Unos pocos territorios diminutos y abarrotados (el máximo pasa de 20000) la disparan.',
        },
      },
    ],
    erroresTipicos: [
      'Usar `dropna()` a secas: un hueco en una columna que no te importa se lleva la fila entera.',
      'Rellenar con 0 lo que no se sabe. El 0 vale cuando el hueco significa "nada"; si significa "no lo sé", estropea la media.',
      'Escribir `df = df.dropna(inplace=True)`: con `inplace=True` no devuelve nada y te quedas sin tabla. O una cosa o la otra.',
      'Olvidar la cuenta al final: `df.groupby("zona")["ventas"]` solo prepara los grupos. Falta `.sum()`, `.mean()`…',
    ],
  },

  videos: [
    {
      titulo: 'Group By and Aggregate Functions in Pandas | Python Pandas Tutorials',
      canal: 'Alex The Analyst',
      url: 'https://www.youtube.com/watch?v=VRmXto2YA2I',
      duracion: '11 min',
      idioma: 'Inglés',
      nota: 'Solo la parte de agrupar: `groupby` con una cuenta y `agg` con varias. Los nulos y los duplicados no salen.',
      comprobado: '2026-12-23',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Un hotel pregunta a cinco clientes qué nota le ponen. Dos no contestan. ¿Qué se muestra?',
      codigo: `import pandas as pd

encuesta = pd.DataFrame({
    "cliente": ["Ana", "Luis", "Marta", "Jorge", "Eva"],
    "nota": [8, None, 10, 6, None]
})

print(encuesta["nota"].mean(), encuesta["nota"].fillna(0).mean())`,
      opciones: [
        { texto: '`8.0 4.8`', porque: 'La primera media se salta los huecos: 24 entre 3. La segunda los ha convertido en ceros y reparte los mismos 24 entre 5. El hotel no ha empeorado: solo ha cambiado cómo se tratan los huecos.' },
        { texto: '`8.0 8.0`', porque: 'La primera sí. Pero después de `fillna(0)` los huecos ya son notas de verdad, dos ceros, y cuentan al dividir.' },
        { texto: '`4.8 4.8`', porque: '`mean()` no trata un hueco como un 0: lo ignora, y divide solo entre las 3 notas que hay.' },
        { texto: 'Un error: no se puede hacer la media con huecos', porque: 'Pandas está pensado para datos con huecos: `mean()`, `sum()` y `count()` se los saltan sin protestar. Por eso conviene contarlos antes.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una plataforma de cursos guarda la fecha en que cada cliente **se dio de baja**. Esto es lo que enseña el código:\n• `cliente`: 0 huecos\n• `cuota`: 0 huecos\n• `fecha_baja`: 3 huecos\n• Filas después de `dropna()`: 2\nAntes de calcular cuánto ingresan al mes los clientes activos, un compañero quiere "limpiar la tabla con `dropna()`". ¿Qué le dices?',
      codigo: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": ["C1", "C2", "C3", "C4", "C5"],
    "cuota": [20, 35, 20, 50, 35],
    "fecha_baja": [None, "2026-03-01", None, None, "2026-08-15"]
})

print(clientes.isnull().sum())
print(clientes.dropna().shape[0])`,
      opciones: [
        { texto: 'Que no: borraría justo a los clientes activos', porque: 'Aquí el hueco es información: sin fecha de baja, el cliente **sigue**. Con `dropna()` te quedas solo con los dos que se han ido, y el ingreso saldría de quien ya no paga.' },
        { texto: 'Que sí: una tabla con huecos no se puede usar', porque: 'Sí se puede. Un hueco no siempre es un error: a veces quiere decir "todavía no ha pasado".' },
        { texto: 'Que mejor rellene los huecos con 0', porque: 'Una fecha de baja igual a 0 no quiere decir nada, y perderías la forma de saber quién sigue. Aquí los huecos se dejan como están.' },
        { texto: 'Que mejor use `drop_duplicates()`', porque: 'Eso quita filas repetidas, y aquí no hay ninguna: C1 y C3 pagan lo mismo, pero son dos clientes distintos.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una cadena con dos hoteles quiere saber en cuál se gasta más **en extras** (spa, minibar…) por reserva. El programa de reservas ha guardado una dos veces. Y cuando un cliente no gasta nada en extras, deja la casilla **vacía**.',
      enunciado: 'Completa los huecos: el método que quita las filas repetidas, el que rellena las casillas vacías, el que agrupa por hotel y la cuenta que da el **gasto medio**.',
      plantilla: `import pandas as pd

reservas = pd.DataFrame({
    "reserva": [101, 102, 102, 103, 104, 105],
    "hotel": ["Mar", "Río", "Río", "Mar", "Río", "Mar"],
    "extras": [40, 25, 25, None, None, 50]
})

print("Repetidas:", reservas.duplicated().sum())

limpia = reservas.[[drop_duplicates]]()
limpia["extras"] = limpia["extras"].[[fillna]](0)

gasto = limpia.[[groupby]]("hotel")["extras"].[[mean]]()
print("Hotel Mar:", gasto["Mar"])
print("Hotel Río:", gasto["Río"])`,
      solucion: `import pandas as pd

reservas = pd.DataFrame({
    "reserva": [101, 102, 102, 103, 104, 105],
    "hotel": ["Mar", "Río", "Río", "Mar", "Río", "Mar"],
    "extras": [40, 25, 25, None, None, 50]
})

print("Repetidas:", reservas.duplicated().sum())

limpia = reservas.drop_duplicates()
limpia["extras"] = limpia["extras"].fillna(0)

gasto = limpia.groupby("hotel")["extras"].mean()
print("Hotel Mar:", gasto["Mar"])
print("Hotel Río:", gasto["Río"])`,
      salida: `Repetidas: 1
Hotel Mar: 30.0
Hotel Río: 12.5`,
      pruebas: [
        ['limpia.shape[0] == 5', '`limpia` tendría que tener 5 reservas: la 102 está dos veces. El método que quita las repetidas es `drop_duplicates()`.'],
        ["limpia['extras'].isnull().sum() == 0", 'Todavía quedan huecos en `extras`. Se rellenan con `fillna(0)`.'],
        ["gasto['Mar'] == 30 and gasto['Río'] == 12.5", 'El gasto **medio** tendría que ser 30 en el Mar y 12.5 en el Río. ¿Has agrupado por hotel y has usado `mean`?'],
      ],
      pistas: [
        'Los cuatro están en el recuadro de sintaxis. Dos limpian la tabla y los otros dos la resumen.',
        'Quitar repetidas es `drop_duplicates`; rellenar, `fillna`; agrupar, `groupby`; y la media, `mean`.',
      ],
      explicacion: [
        ['limpia = reservas.drop_duplicates()', 'Quedan 5 filas. Se guarda en otra variable, y `reservas` sigue como llegó.'],
        ['limpia["extras"] = limpia["extras"].fillna(0)', 'Aquí el 0 es correcto: la casilla vacía quiere decir "no gastó nada".'],
        ['gasto = limpia.groupby("hotel")["extras"].mean()', 'Por hotel, la columna `extras`, su media.'],
      ],
      errores: [
        'Rellenar con 0 por costumbre: aquí vale porque **sabemos** qué significa el hueco. Si fuera "se nos olvidó apuntarlo", el 0 sería inventarse un dato.',
        'Saltarse el `fillna`: el Río saldría con 25 € de media en lugar de 12,5, porque solo contarían los clientes que gastan. Esa cifra también existe, pero responde a otra pregunta: cuánto gasta **quien gasta**.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Un equipo va a comparar el catálogo de Netflix **por países** y te pide que revises antes el archivo. Alguien ha propuesto borrar todas las filas con huecos y seguir. Antes de hacerlo, quieres saber cuántas se pierden y, sobre todo, si las que se pierden **son como las demás**.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Guarda en `repetidas` cuántas filas duplicadas hay.\n• Guarda en `huecos` el número de nulos de cada columna, y muestra solo las que tienen alguno.\n• Guarda en `completo` la tabla sin las filas que tienen algún hueco, y en `pct_perdido`, qué porcentaje de las filas se pierde, con un decimal.\n• Guarda en `nota_todos` la media de `imdb_score` de toda la tabla, y en `nota_sin_pais`, la de los títulos que no tienen `production_countries`. Las dos, con dos decimales.',
      salida: `Filas repetidas: 0
genres                    2
production_countries    112
dtype: int64
Al borrar se pierden 114 filas (2.2 %)
Nota media: 6.52
Nota media de los que no tienen país: 6.17`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

repetidas = netflix.duplicated().sum()
print(f"Filas repetidas: {repetidas}")

huecos = netflix.isnull().sum()
print(huecos[huecos > 0])

completo = netflix.dropna()
perdidas = netflix.shape[0] - completo.shape[0]
pct_perdido = round(perdidas / netflix.shape[0] * 100, 1)
print(f"Al borrar se pierden {perdidas} filas ({pct_perdido} %)")

sin_pais = netflix[netflix["production_countries"].isnull()]
nota_todos = round(netflix["imdb_score"].mean(), 2)
nota_sin_pais = round(sin_pais["imdb_score"].mean(), 2)
print(f"Nota media: {nota_todos}")
print(f"Nota media de los que no tienen país: {nota_sin_pais}")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
repetidas = len(netflix[netflix.duplicated()])
print("Filas repetidas:", repetidas)
huecos = netflix.isna().sum()
print(huecos[huecos != 0])
completo = netflix.copy()
completo.dropna(inplace=True)
pct_perdido = round(100 - len(completo) / len(netflix) * 100, 1)
print(f"Al borrar se pierden {len(netflix) - len(completo)} filas ({pct_perdido} %)")
nota_todos = round(netflix.imdb_score.mean(), 2)
nota_sin_pais = round(netflix.loc[netflix["production_countries"].isnull(), "imdb_score"].mean(), 2)
print("Nota media:", nota_todos)
print("Nota media de los que no tienen país:", nota_sin_pais)`,
      ],
      pruebas: [
        ['netflix.shape[0] == 5129', '`netflix` tendría que seguir teniendo sus 5129 filas. Si la has recortado, guarda el resultado de `dropna()` en otra variable, `completo`.'],
        ['int(repetidas) == 0', '`repetidas` tendría que valer 0. `duplicated()` marca las filas repetidas y `sum()` las cuenta.'],
        ["type(huecos).__name__ == 'Series' and huecos['production_countries'] == 112 and huecos['genres'] == 2", '`huecos` tendría que tener el número de nulos de cada columna (112 en `production_countries` y 2 en `genres`): `isnull()` y después `sum()`.'],
        ['completo.shape == (5015, 12)', '`completo` tendría que tener 5015 filas: las que no tienen ningún hueco. Es `dropna()`, sin nada dentro.'],
        ['pct_perdido == 2.2', '`pct_perdido` tendría que valer 2.2: las 114 filas que se pierden, entre las 5129 que había, por 100.'],
        ['nota_todos == 6.52', '`nota_todos` tendría que valer 6.52: la media de `imdb_score` en la tabla entera, no en la que has limpiado.'],
        ['nota_sin_pais == 6.17', '`nota_sin_pais` tendría que valer 6.17: la media de los títulos con un hueco en `production_countries`. El filtro es `netflix[netflix["production_countries"].isnull()]`.'],
      ],
      pistas: [
        'Los tres primeros puntos son un método cada uno, más una resta. Para el último, piensa que `isnull()` da un `True` o un `False` por fila: justo lo que se pone dentro de un filtro.',
        '`netflix.duplicated().sum()`, `netflix.isnull().sum()` y `netflix.dropna()`. Las columnas con huecos: `huecos[huecos > 0]`. Las filas sin país: `netflix[netflix["production_countries"].isnull()]`.',
      ],
      explicacion: [
        ['repetidas = netflix.duplicated().sum()', 'Sale 0, y también es un resultado: lo has comprobado y lo puedes decir.'],
        ['print(huecos[huecos > 0])', '`huecos` es una Serie: se filtra igual que una tabla.'],
        ['perdidas = netflix.shape[0] - completo.shape[0]', '`completo` va en otra variable para poder comparar el antes y el después.'],
        ['sin_pais = netflix[netflix["production_countries"].isnull()]', 'El `WHERE … IS NULL` de SQL. Con `== None` no saldría ninguna.'],
      ],
      errores: [
        'Quedarte en "solo es un 2,2 %, borra sin miedo": los títulos sin país tienen **peor nota** que el resto (6,17 frente a 6,52). No faltan al azar, y al quitarlos el catálogo parece un poco mejor de lo que es.',
        'Borrar dos veces lo que solo hacía falta una: dos de esas filas sí tienen país (son de Estados Unidos) y lo que les falta es el género. Para comparar países bastaba con `dropna(subset=["production_countries"])`.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una productora pequeña quiere vender sus **documentales** a Netflix, y también una película de **casi tres horas**. Solo puede pagar un viaje para cada cosa, y quiere empezar por el país que más títulos de ese tipo coloca. Te piden dos países, con los datos que los respaldan.',
      enunciado: 'Carga `netflix.csv` en `netflix` y, usando `groupby`:\n• Guarda en `documentales` los títulos con `genres` igual a `documentation`.\n• Guarda en `por_pais` cuántos títulos de `documentales` tiene cada `production_countries`, **de más a menos**.\n• Saca de ahí `pais` (el nombre del primero) y `pct_pais`: qué porcentaje de los `documentales` son suyos, con un decimal.\n• Haz lo mismo con las películas (`type` igual a `MOVIE`) de **150 minutos o más** (`runtime`): guarda en `pais_largas` el país que más tiene.',
      salida: `Documentales: US, con 308 de 547 (56.3 %)
Películas largas: IN, con 138`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

documentales = netflix[netflix["genres"] == "documentation"]
por_pais = documentales.groupby("production_countries")["title"].count()
por_pais = por_pais.sort_values(ascending=False)

pais = por_pais.index[0]
pct_pais = round(por_pais.iloc[0] / documentales.shape[0] * 100, 1)
print(f"Documentales: {pais}, con {por_pais.iloc[0]} de {documentales.shape[0]} ({pct_pais} %)")

largas = netflix[(netflix["type"] == "MOVIE") & (netflix["runtime"] >= 150)]
largas_pais = largas.groupby("production_countries")["title"].count()
largas_pais = largas_pais.sort_values(ascending=False)

pais_largas = largas_pais.index[0]
print(f"Películas largas: {pais_largas}, con {largas_pais.iloc[0]}")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
documentales = netflix[netflix.genres == "documentation"]
por_pais = documentales.groupby("production_countries").type.count().sort_values(ascending=False)
pais = por_pais.head(1).index[0]
n = por_pais.head(1).values[0]
pct_pais = round(100 * n / len(documentales), 1)
print(f"Documentales: {pais}, con {n} de {len(documentales)} ({pct_pais} %)")
largas = netflix[(netflix.type == "MOVIE") & (netflix.runtime >= 150)].groupby("production_countries").size()
pais_largas = largas.idxmax()
print(f"Películas largas: {pais_largas}, con {largas.max()}")`,
      ],
      pruebas: [
        ['documentales.shape[0] == 547', '`documentales` tendría que tener 547 títulos: los que ponen `documentation` en `genres`.'],
        ["hasattr(por_pais, 'index')", 'A `por_pais` le falta la cuenta: `groupby` solo hace los grupos. Termina con `.count()`.'],
        ["por_pais.shape[0] == 41 and por_pais['US'] == 308", '`por_pais` tendría que tener 41 países, y 308 títulos de US. ¿Has agrupado `documentales`, y no la tabla entera?'],
        ['list(por_pais)[:3] == [308, 50, 22]', '`por_pais` tendría que ir de más a menos: 308, 50, 22… ¿Has guardado el resultado de `sort_values(ascending=False)`?'],
        ["str(pais) == 'US'", '`pais` tendría que ser el **nombre**, no el número. Los nombres de los grupos están en `por_pais.index`.'],
        ['pct_pais != 6.0', 'Has dividido entre los 5129 títulos del archivo. La pregunta es sobre los `documentales`, que son 547.'],
        ['pct_pais != 58.8', 'Has dividido entre la suma de `por_pais`, que son 524: `groupby` deja fuera los 23 documentales **sin país**. El total es `documentales.shape[0]`.'],
        ['pct_pais == 56.3', '`pct_pais` tendría que valer 56.3: sus 308 títulos entre los 547 `documentales`, por 100.'],
        ["str(pais_largas) == 'IN'", '`pais_largas` tendría que ser `IN`: el país con más películas de 150 minutos o más.'],
      ],
      pistas: [
        'Son dos preguntas con la misma receta: filtrar, agrupar, contar, ordenar y mirar el primero. Resuelve la de los documentales y copia los pasos para las películas largas, que llevan un filtro con dos condiciones.',
        '`documentales.groupby("production_countries")["title"].count()` y después `sort_values(ascending=False)`, guardándolo. El nombre del primero es `por_pais.index[0]`, y su número, `por_pais.iloc[0]`.',
      ],
      explicacion: [
        ['por_pais = documentales.groupby("production_countries")["title"].count()', 'Para contar filas sirve cualquier columna sin huecos, como `title`.'],
        ['por_pais = por_pais.sort_values(ascending=False)', 'Es una Serie, así que va sin `by`.'],
        ['pais = por_pais.index[0]', 'Al agrupar, el nombre del grupo pasa a ser la etiqueta.'],
        ['pct_pais = round(por_pais.iloc[0] / documentales.shape[0] * 100, 1)', 'La parte entre el total de documentales, también los que no tienen país.'],
      ],
      errores: [
        'Pensar que "más documentales" quiere decir "más fácil vender": en US (Estados Unidos) está el 56 % de los documentales, pero también la mayor competencia. El dato dice dónde se produce, no dónde los compran.',
        'Usar el mismo país para las dos cosas: en las películas largas gana la India (IN), con 138 de 169. Cada pregunta necesita su propio filtro.',
        'No contar que faltan datos: 23 documentales no tienen país y `groupby` los quita **sin avisar**. Aquí no cambian el resultado, pero hay que saberlo.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      archivos: ['world_population.csv'],
      contexto: 'Una empresa que construye **depuradoras de agua** elige continente para los próximos veinte años. En la reunión hay dos bandos: "hay que ir donde la población crece más deprisa" y "hay que ir donde se suma más gente". Creen que están diciendo lo mismo.',
      enunciado: 'Carga `world_population.csv` en `mundo` y:\n• Crea `continentes`: la **suma** de `1970 Population` y de `2022 Population` de cada `Continent`.\n• Añade a `continentes` la columna `nuevos`: cuántos **millones** de habitantes más hay en 2022 que en 1970, con un decimal.\n• Añade también `veces`: por cuánto se ha multiplicado la población, con dos decimales.\n• Muestra las dos columnas nuevas.\n• Guarda en `suma_mas` el continente que más habitantes ha sumado, y en `mas_rapido`, el que más veces se ha multiplicado.',
      salida: `               nuevos  veces
Continent                   
Africa         1079.2   3.96
Asia           2590.1   2.23
Europe           85.7   1.13
North America   276.3   1.86
Oceania          25.4   2.31
South America   238.4   2.24
Suma más gente: Asia
Crece más deprisa: Africa`,
      solucion: `import pandas as pd

mundo = pd.read_csv("world_population.csv")

columnas = ["1970 Population", "2022 Population"]
continentes = mundo.groupby("Continent")[columnas].sum()

continentes["nuevos"] = round((continentes["2022 Population"] - continentes["1970 Population"]) / 1000000, 1)
continentes["veces"] = round(continentes["2022 Population"] / continentes["1970 Population"], 2)
print(continentes[["nuevos", "veces"]])

suma_mas = continentes["nuevos"].idxmax()
mas_rapido = continentes["veces"].idxmax()
print(f"Suma más gente: {suma_mas}")
print(f"Crece más deprisa: {mas_rapido}")`,
      tambienValen: [
        `import pandas as pd
mundo = pd.read_csv("world_population.csv")
continentes = mundo.groupby("Continent")[["1970 Population", "2022 Population"]].sum()
continentes["nuevos"] = ((continentes["2022 Population"] - continentes["1970 Population"]) / 1e6).round(1)
continentes["veces"] = (continentes["2022 Population"] / continentes["1970 Population"]).round(2)
print(continentes[["nuevos", "veces"]])
suma_mas = continentes.sort_values(by="nuevos", ascending=False).index[0]
mas_rapido = continentes.sort_values(by="veces", ascending=False).index[0]
print("Suma más gente:", suma_mas)
print("Crece más deprisa:", mas_rapido)`,
      ],
      pruebas: [
        ["continentes.shape[0] == 6 and 'nuevos' in continentes.columns and 'veces' in continentes.columns", '`continentes` tendría que tener 6 filas, una por continente, y las columnas nuevas `nuevos` y `veces`. Primero agrupa y suma; después, crea las columnas.'],
        ["continentes.loc['Europe', '2022 Population'] == 744025253", 'La población de Europa en 2022 tendría que ser 744025253: la **suma** de sus países, con `sum()`.'],
        ["continentes.loc['Asia', 'nuevos'] == 2590.1", 'En Asia, `nuevos` tendría que valer 2590.1: la población de 2022 menos la de 1970, entre 1000000, con un decimal.'],
        ["continentes.loc['Africa', 'veces'] == 3.96", 'En África, `veces` tendría que valer 3.96: la población de 2022 **dividida** entre la de 1970.'],
        ["str(suma_mas) == 'Asia' and str(mas_rapido) == 'Africa'", '`suma_mas` tendría que ser `Asia`, y `mas_rapido`, `Africa`. Con `idxmax()` sobre cada columna sale el nombre, porque el continente es la etiqueta.'],
      ],
      pistas: [
        'Primero el resumen y luego las cuentas: agrupa y suma las dos columnas, y sobre esa tabla de 6 filas crea las nuevas. Una se hace restando y la otra, dividiendo.',
        '`mundo.groupby("Continent")[columnas].sum()`, con `columnas` como lista. Después, `continentes["veces"] = round(continentes["2022 Population"] / continentes["1970 Population"], 2)`. El nombre del mayor: `continentes["veces"].idxmax()`.',
      ],
      explicacion: [
        ['continentes = mundo.groupby("Continent")[columnas].sum()', 'Con una lista de columnas, la cuenta se hace en cada una y sale una tabla.'],
        ['continentes["nuevos"] = round((continentes["2022 Population"] - continentes["1970 Population"]) / 1000000, 1)', 'La resta va entre paréntesis para que se haga antes que la división.'],
        ['continentes["veces"] = round(continentes["2022 Population"] / continentes["1970 Population"], 2)', 'Un 2 sería el doble; un 1, igual que estaba.'],
        ['mas_rapido = continentes["veces"].idxmax()', '`idxmax()` da la etiqueta, y aquí la etiqueta es el nombre del continente.'],
      ],
      errores: [
        'Dar la razón a un solo bando: los dos la tienen. **Asia** ha sumado 2590 millones, más del doble que África (1079), pero **África** se ha multiplicado por casi 4. Para un negocio que cuenta personas, Asia; para llegar antes de que esté todo construido, África.',
        'Calcular las veces de cada país y hacer la media: un territorio de 10 000 habitantes, como Tuvalu, pesaría lo mismo que Nigeria. Primero se suma y después se divide.',
        'Dar por hecho que seguirá igual veinte años más: esto cuenta lo que pasó entre 1970 y 2022. Es un buen punto de partida, no una predicción.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una plataforma quiere montar una sección de **Navidad**, pero en el archivo no hay ninguna columna que diga qué títulos son navideños. Alguien propone buscarlos por el nombre: los que llevan la palabra `Christmas`, como `A Christmas Prince`.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Crea la columna `navidad`: un 1 si `title` contiene `Christmas` y un 0 si no.\n• Guarda en `n_navidad` cuántos títulos tienen un 1, y en `pct_navidad`, qué porcentaje son del total, con un decimal.\n• Guarda en `por_genero` cuántos títulos navideños tiene cada género (`genres`), y muestra la **lista** de los géneros que tienen alguno.\n• Guarda en `pct_family` qué porcentaje de los títulos del género `family` son navideños, con un decimal.',
      salida: `Navideños: 62 de 5129 (1.2 %)
Géneros con alguno: ['action', 'animation', 'comedy', 'drama', 'family', 'fantasy', 'reality', 'romance', 'thriller']
En family: 6.0 %`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

netflix["navidad"] = netflix["title"].str.contains("Christmas").astype(int)

n_navidad = netflix["navidad"].sum()
pct_navidad = round(n_navidad / netflix.shape[0] * 100, 1)
print(f"Navideños: {n_navidad} de {netflix.shape[0]} ({pct_navidad} %)")

por_genero = netflix.groupby("genres")["navidad"].sum()
con_navidad = por_genero[por_genero > 0]
print(f"Géneros con alguno: {list(con_navidad.index)}")

family = netflix[netflix["genres"] == "family"]
pct_family = round(family["navidad"].sum() / family.shape[0] * 100, 1)
print(f"En family: {pct_family} %")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
netflix["navidad"] = netflix.title.str.contains("Christmas", na=False).astype(int)
navidenos = netflix[netflix.navidad == 1]
n_navidad = len(navidenos)
pct_navidad = round(netflix["navidad"].mean() * 100, 1)
print(f"Navideños: {n_navidad} de {len(netflix)} ({pct_navidad} %)")
por_genero = navidenos.groupby("genres")["navidad"].count()
print("Géneros con alguno:", list(por_genero.index))
pct_family = round(netflix.groupby("genres")["navidad"].mean()["family"] * 100, 1)
print("En family:", pct_family, "%")`,
      ],
      pruebas: [
        ["'navidad' in netflix.columns", 'Falta la columna nueva. Se crea dándole nombre a la izquierda del igual: `netflix["navidad"] = …`.'],
        ["sorted(set(netflix['navidad'].astype(str))) == ['0', '1']", 'La columna `navidad` tendría que tener unos y ceros. `str.contains` da `True` y `False`: conviértelos con `.astype(int)`.'],
        ["netflix['navidad'].sum() == 62", 'Tendría que haber 62 títulos con un 1. Se busca `Christmas`, con la C mayúscula, dentro de `title`.'],
        ['int(n_navidad) == 62 and pct_navidad == 1.2', '`n_navidad` tendría que valer 62 y `pct_navidad`, 1.2: los 62 entre los 5129 títulos, por 100.'],
        ["por_genero['family'] == 6 and por_genero['comedy'] == 23", '`por_genero` tendría que decir que hay 6 títulos navideños en `family` y 23 en `comedy`. Agrupa por `genres` y **suma** la columna `navidad`.'],
        ['pct_family == 6.0', '`pct_family` tendría que valer 6.0: los 6 navideños, entre los 100 títulos que tiene `family`.'],
      ],
      pistas: [
        'Empieza por la columna: con ella hecha, lo demás son sumas. Si tienes unos y ceros, ¿qué te dice la suma de la columna? ¿Y la de cada género?',
        '`netflix["title"].str.contains("Christmas").astype(int)`. Por género: `groupby("genres")["navidad"].sum()`, y los que tienen alguno, `por_genero[por_genero > 0]`, con sus nombres en `.index`.',
      ],
      explicacion: [
        ['netflix["navidad"] = netflix["title"].str.contains("Christmas").astype(int)', 'De izquierda a derecha: la columna, "trátala como texto" (`.str`), ¿contiene esto?, y a unos y ceros.'],
        ['n_navidad = netflix["navidad"].sum()', 'Sumar unos es contar.'],
        ['por_genero = netflix.groupby("genres")["navidad"].sum()', 'Con `count()` saldrían todos los títulos de cada género, porque un 0 también es un dato.'],
        ['con_navidad = por_genero[por_genero > 0]', 'Se filtran los grupos, no los títulos. Es el `HAVING`.'],
      ],
      errores: [
        'Concluir que "solo hay 62 títulos de Navidad": lo que has medido es cuántos **lo dicen en el nombre** con esa palabra. Una película puede pasar en Navidad y llamarse de cualquier otra forma.',
        'Arreglarlo añadiendo palabras sin mirar: con `Holiday` y `Santa` salen 16 más, pero ahí entra `Mr. Bean\'s Holiday`, que va de unas vacaciones de verano. Antes de publicar la sección, alguien tiene que repasar la lista.',
        'Usar `count()` donde toca `sum()`: parecería que todos los títulos son navideños.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Un periodista prepara un artículo con un titular ya pensado: **"Las series de Netflix son cada vez peores"**. Te pide que lo confirmes con datos. Tú quieres ver la nota media por año de estreno, pero solo de los años con series suficientes para que la media diga algo.',
      enunciado: 'Carga `netflix.csv` en `netflix`, quédate con las series (`type` igual a `SHOW`) y:\n• Crea `por_anio`: por cada `release_year`, cuántas series hay y la media de su `imdb_score`. Una sola tabla, con las columnas `count` y `mean`.\n• Guarda en `con_datos` los años que tienen **100 series o más**, y muéstralo.\n• Guarda en `anio_top` el año con más series.\n• Guarda en `caida` cuántos puntos ha bajado la nota media entre 2016 y 2022, con dos decimales.',
      salida: `              count      mean
release_year                 
2016            125  7.293600
2017            167  7.120359
2018            280  6.955714
2019            275  7.022909
2020            249  6.805221
2021            274  6.727372
2022            154  6.498701
Año con más series: 2018
De 2016 a 2022 la nota baja 0.79 puntos`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")
series = netflix[netflix["type"] == "SHOW"]

por_anio = series.groupby("release_year")["imdb_score"].agg(["count", "mean"])
con_datos = por_anio[por_anio["count"] >= 100]
print(con_datos)

anio_top = por_anio["count"].idxmax()
print(f"Año con más series: {anio_top}")

caida = round(por_anio.loc[2016, "mean"] - por_anio.loc[2022, "mean"], 2)
print(f"De 2016 a 2022 la nota baja {caida} puntos")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
grupos = netflix[netflix.type == "SHOW"].groupby("release_year")
por_anio = grupos.imdb_score.aggregate(["count", "mean"])
con_datos = por_anio[por_anio["count"] > 99]
print(con_datos)
anio_top = por_anio.sort_values(by="count", ascending=False).index[0]
print("Año con más series:", anio_top)
medias = grupos["imdb_score"].mean()
caida = round(medias[2016] - medias[2022], 2)
print(f"De 2016 a 2022 la nota baja {caida} puntos")`,
      ],
      pruebas: [
        ["list(por_anio.columns) == ['count', 'mean']", '`por_anio` tendría que ser una tabla con las columnas `count` y `mean`: `.agg(["count", "mean"])`.'],
        ["por_anio['count'].sum() != 5129", 'Están también las películas. Antes de agrupar, quédate con las series: `type` igual a `SHOW`.'],
        ["por_anio['count'].sum() == 1859", '`por_anio` tendría que repartir 1859 series entre todos los años.'],
        ['list(con_datos.index) == [2016, 2017, 2018, 2019, 2020, 2021, 2022]', '`con_datos` tendría que tener los años de 2016 a 2022: los que tienen un `count` de 100 o más.'],
        ['int(anio_top) == 2018', '`anio_top` tendría que ser 2018, el año con el `count` más alto. `max()` da cuántas series son; `idxmax()`, en qué año.'],
        ['caida == 0.79', '`caida` tendría que valer 0.79: la media de 2016 menos la de 2022. Se leen con `por_anio.loc[2016, "mean"]`, y el año va **sin comillas**.'],
      ],
      pistas: [
        'Dos cuentas sobre la misma columna y un solo `groupby`: es para `agg`. Después, `por_anio` es una tabla más, que se filtra como las otras, y cada año es la etiqueta de su fila.',
        '`series.groupby("release_year")["imdb_score"].agg(["count", "mean"])`. El filtro: `por_anio[por_anio["count"] >= 100]`. Una media suelta: `por_anio.loc[2016, "mean"]`.',
      ],
      explicacion: [
        ['por_anio = series.groupby("release_year")["imdb_score"].agg(["count", "mean"])', 'Cuántas y qué media, en la misma tabla y con un solo `groupby`.'],
        ['con_datos = por_anio[por_anio["count"] >= 100]', 'Se filtra **después** de agrupar: `HAVING COUNT(*) >= 100`.'],
        ['anio_top = por_anio["count"].idxmax()', 'El año es la etiqueta de la fila, y `idxmax()` da etiquetas.'],
        ['caida = round(por_anio.loc[2016, "mean"] - por_anio.loc[2022, "mean"], 2)', 'Los años son números: van sin comillas.'],
      ],
      errores: [
        'Firmar el titular: la nota baja 0,79 puntos, eso es verdad. Pero el archivo es una foto del catálogo: de 2016 solo salen las series que **siguen** en él, y las que se retiraron por el camino no están. Puede que se comparen supervivientes con recién llegadas.',
        'No mirar el `count`: sin el límite, el "mejor año" sería uno antiguo con una o dos series. El 100 lo has elegido tú, así que dilo.',
        'Leer 2022 como un año entero: es el último del archivo y tiene poco más de la mitad de series que 2021 (154 frente a 274). Lo más probable es que esté a medias, y conviene avisarlo.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'El departamento de informática quiere saber **cuántas horas tarda de media** cada equipo en cerrar una incidencia. A veces falta el dato de las horas, y entonces esa incidencia no cuenta. El comentario es opcional: casi nadie lo rellena.',
      enunciado: 'Hay **tres** errores. El primero da un mensaje y el segundo enseña algo muy raro. El tercero no avisa: cuando ya salen las medias, **falta un equipo** y se han contado menos incidencias de las que tocan. Tendrían que ser 5.',
      codigoConError: `import pandas as pd

tickets = pd.DataFrame({
    "equipo": ["Web", "App", "Web", "Datos", "App", "Web"],
    "horas": [5, 12, None, 30, 8, 3],
    "comentario": ["ok", None, None, None, "lento", None]
})

tickets = tickets.dropna(inplace=True)
print("Incidencias contadas:", tickets.shape[0])

media = tickets.groupby("equipo")["horas"]
print(media)`,
      solucion: `import pandas as pd

tickets = pd.DataFrame({
    "equipo": ["Web", "App", "Web", "Datos", "App", "Web"],
    "horas": [5, 12, None, 30, 8, 3],
    "comentario": ["ok", None, None, None, "lento", None]
})

tickets = tickets.dropna(subset=["horas"])
print("Incidencias contadas:", tickets.shape[0])

media = tickets.groupby("equipo")["horas"].mean()
print(media)`,
      salida: `Incidencias contadas: 5
equipo
App      10.0
Datos    30.0
Web       4.0
Name: horas, dtype: float64`,
      tambienValen: [
        `import pandas as pd
tickets = pd.DataFrame({
    "equipo": ["Web", "App", "Web", "Datos", "App", "Web"],
    "horas": [5, 12, None, 30, 8, 3],
    "comentario": ["ok", None, None, None, "lento", None]
})
tickets.dropna(subset=["horas"], inplace=True)
print("Incidencias contadas:", tickets.shape[0])
print(tickets.groupby("equipo")["horas"].mean())
media = tickets.groupby("equipo")["horas"].mean()`,
        `import pandas as pd
tickets = pd.DataFrame({
    "equipo": ["Web", "App", "Web", "Datos", "App", "Web"],
    "horas": [5, 12, None, 30, 8, 3],
    "comentario": ["ok", None, None, None, "lento", None]
})
tickets = tickets[tickets["horas"].isnull() == False]
print("Incidencias contadas:", tickets.shape[0])
media = tickets.groupby("equipo")["horas"].mean()
print(media)`,
      ],
      pruebas: [
        ['tickets.shape[0] != 2', 'Solo quedan 2 incidencias. `dropna()` a secas borra también las que no tienen **comentario**, que es opcional. Dile qué columna importa, con `subset`.'],
        ['tickets.shape[0] == 5', '`tickets` tendría que tener 5 incidencias: todas menos la que no tiene horas.'],
        ["type(media).__name__ == 'Series'", 'A `media` le falta la cuenta: `groupby` solo hace los grupos. Es una media, así que termina con `.mean()`.'],
        ["media['Web'] == 4 and media['App'] == 10 and media['Datos'] == 30", 'Las medias tendrían que ser 4 horas en Web, 10 en App y 30 en Datos. ¿Has usado `mean()`?'],
      ],
      pistas: [
        'Ve de arriba abajo: arregla lo que dice el mensaje, vuelve a ejecutar y mira qué sale. Cuando veas números, cuenta los equipos: en la tabla hay tres.',
        'Con `inplace=True` no se pone `tickets =` delante: elige una de las dos formas. Al `groupby` le falta la cuenta final, `.mean()`. Y para mirar solo los huecos de las horas, `dropna(subset=["horas"])`.',
      ],
      explicacion: [
        ['tickets = tickets.dropna(subset=["horas"])', 'Dos arreglos en una línea: se quita el `inplace=True`, que devolvía `None`, y se dice qué columna importa.'],
        ['media = tickets.groupby("equipo")["horas"].mean()', 'Por equipo, las horas, su media. Sin lo último, solo hay grupos esperando.'],
      ],
      errores: [
        'Parar cuando desaparece el mensaje: el fallo más grave era el que no avisaba. El equipo de Datos, el más lento, se **borraba del informe** porque nadie escribía comentarios.',
        'Señalar a Datos por sus 30 horas: es una sola incidencia. Hasta tener más, es un caso, no una media.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una cadena de restaurantes premia cada mes al local **mejor valorado**. El formulario se envía dos veces si pulsas dos veces, y hay quien deja un comentario **sin poner nota**. Este mes el programa ha premiado a Norte, y en Playa no lo entienden.',
      enunciado: 'Hay **tres** errores y **ninguno** da un mensaje. Compara lo que sale con la tabla y corrígelos para que gane el local con la mejor **nota media**, contando cada opinión una sola vez.',
      codigoConError: `import pandas as pd

opiniones = pd.DataFrame({
    "local": ["Centro", "Centro", "Centro", "Centro", "Playa", "Playa",
              "Playa", "Playa", "Norte", "Norte", "Norte", "Norte"],
    "cliente": [1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 10],
    "nota": [7, 6, 8, 7, 9, 8, None, None, 10, 10, 10, 5]
})

opiniones.drop_duplicates()
opiniones["nota"] = opiniones["nota"].fillna(0)

ranking = opiniones.groupby("local")["nota"].sum()
ganador = ranking.idxmax()

print("Opiniones:", opiniones.shape[0])
print(f"Premio para {ganador}, con un {ranking.max()}")`,
      solucion: `import pandas as pd

opiniones = pd.DataFrame({
    "local": ["Centro", "Centro", "Centro", "Centro", "Playa", "Playa",
              "Playa", "Playa", "Norte", "Norte", "Norte", "Norte"],
    "cliente": [1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 10],
    "nota": [7, 6, 8, 7, 9, 8, None, None, 10, 10, 10, 5]
})

opiniones = opiniones.drop_duplicates()

ranking = opiniones.groupby("local")["nota"].mean()
ganador = ranking.idxmax()

print("Opiniones:", opiniones.shape[0])
print(f"Premio para {ganador}, con un {ranking.max()}")`,
      salida: `Opiniones: 10
Premio para Playa, con un 8.5`,
      tambienValen: [
        `import pandas as pd
opiniones = pd.DataFrame({
    "local": ["Centro", "Centro", "Centro", "Centro", "Playa", "Playa",
              "Playa", "Playa", "Norte", "Norte", "Norte", "Norte"],
    "cliente": [1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 9, 10],
    "nota": [7, 6, 8, 7, 9, 8, None, None, 10, 10, 10, 5]
})
opiniones.drop_duplicates(inplace=True)
con_nota = opiniones.dropna(subset=["nota"])
ranking = con_nota.groupby("local")["nota"].mean().sort_values(ascending=False)
ganador = ranking.index[0]
print("Opiniones:", opiniones.shape[0])
print(f"Premio para {ganador}, con un {ranking.iloc[0]}")`,
      ],
      pruebas: [
        ["opiniones['cliente'].duplicated().sum() == 0", 'El cliente 9 sigue contando tres veces. `drop_duplicates()` devuelve una tabla nueva: hay que **guardarla**.'],
        ["ranking['Centro'] != 28", 'Estás **sumando** las notas, y así gana quien tiene más opiniones, no quien las tiene mejores. Se pide la media.'],
        ["ranking['Playa'] != 4.25", 'La media de Playa sale 4.25 porque dos personas que **no pusieron nota** cuentan como dos ceros. `mean()` ya se salta los huecos.'],
        ["ranking['Playa'] == 8.5 and ranking['Norte'] == 7.5 and ranking['Centro'] == 7", 'Las medias tendrían que ser 8.5 en Playa, 7.5 en Norte y 7 en Centro.'],
        ["str(ganador) == 'Playa'", 'Tendría que ganar Playa, con un 8.5.'],
      ],
      pistas: [
        'Pon un `print(opiniones)` después de limpiar y un `print(ranking)` antes de elegir. ¿Cuántas veces sale el cliente 9? ¿Puede un local tener un 35 de nota?',
        'Uno: guarda la tabla sin duplicados, `opiniones = …`. Dos: quien no puntuó no ha puesto un 0, así que sobra el `fillna`. Tres: la mejor **media** es `mean()`, no `sum()`.',
      ],
      explicacion: [
        ['opiniones = opiniones.drop_duplicates()', 'Sin el `opiniones =`, las copias se quitaban en una tabla que nadie guardaba.'],
        ['ranking = opiniones.groupby("local")["nota"].mean()', 'La media de las notas que **existen**. La línea del `fillna(0)` se borra.'],
        ['ganador = ranking.idxmax()', 'Esta línea estaba bien: elegía el máximo de una cuenta equivocada.'],
      ],
      errores: [
        'Arreglar uno o dos y dar el trabajo por bueno: con cualquier par de arreglos sigue ganando Norte o Centro. Playa solo gana con los tres.',
        'Anunciar el premio sin más: el 8,5 de Playa sale de **dos** notas. El programa ya es correcto, pero la norma es floja. Lo sensato es proponer un mínimo de opiniones para poder ganar.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      archivos: ['pedidos_online.csv'],
      contexto: 'Una tienda de material de montaña vende por la **web**, por la **app** y por **teléfono**. El director dice: "La web es la que más vende, así que ponemos ahí el presupuesto y cerramos el teléfono, que casi no trae pedidos". Una compañera te cuenta que, este mes, el botón de pagar de la web se atascaba y **algunos pedidos se guardaron dos veces**. El archivo es inventado, pero el lío es de los de verdad.',
      enunciado: 'Carga `pedidos_online.csv` en `pedidos` y:\n• Crea `limpiar(tabla)`, que **devuelva** una tabla nueva: sin filas repetidas, sin los pedidos que no tienen `precio`, con `Sin datos` en los huecos de `ciudad`, y con una columna `importe` (`unidades` por `precio`). La `valoracion` se deja como está, y la tabla que recibe **no se cambia**.\n• Guarda en `limpio` los pedidos limpios, y muestra cuántos había y cuántos quedan.\n• Crea `canales`: por cada `canal`, el `count`, la `sum` y la `mean` del `importe`, ordenado por la suma, de más a menos. Muéstralo.\n• Guarda en `lider` el canal que más vende con los datos limpios, y en `lider_sucio`, el que saldría **sin limpiar nada**.',
      salida: `Pedidos: 65 en el archivo, 52 después de limpiar
          count     sum        mean
canal                              
App          22  2206.0  100.272727
Teléfono      9  2010.0  223.333333
Web          21  1955.0   93.095238
Sin limpiar gana Web; con los datos limpios, App`,
      solucion: `import pandas as pd

def limpiar(tabla):
    """Quita repetidos y pedidos sin precio, rellena la ciudad y añade el importe."""
    nueva = tabla.drop_duplicates()
    nueva = nueva.dropna(subset=["precio"])
    nueva["ciudad"] = nueva["ciudad"].fillna("Sin datos")
    nueva["importe"] = nueva["unidades"] * nueva["precio"]
    return nueva

pedidos = pd.read_csv("pedidos_online.csv")

limpio = limpiar(pedidos)
print(f"Pedidos: {pedidos.shape[0]} en el archivo, {limpio.shape[0]} después de limpiar")

canales = limpio.groupby("canal")["importe"].agg(["count", "sum", "mean"])
canales = canales.sort_values(by="sum", ascending=False)
print(canales)
lider = canales.index[0]

sucio = pedidos.copy()
sucio["importe"] = sucio["unidades"] * sucio["precio"]
lider_sucio = sucio.groupby("canal")["importe"].sum().idxmax()

print(f"Sin limpiar gana {lider_sucio}; con los datos limpios, {lider}")`,
      tambienValen: [
        `import pandas as pd
pedidos = pd.read_csv("pedidos_online.csv")
def limpiar(tabla):
    t = tabla.copy()
    t.drop_duplicates(inplace=True)
    t.dropna(subset=["precio"], inplace=True)
    t["ciudad"] = t["ciudad"].fillna("Sin datos")
    t["importe"] = t["precio"] * t["unidades"]
    return t
limpio = limpiar(pedidos)
print(f"Pedidos: {len(pedidos)} en el archivo, {len(limpio)} después de limpiar")
canales = limpio.groupby("canal").importe.agg(["count", "sum", "mean"]).sort_values("sum", ascending=False)
print(canales)
lider = canales["sum"].idxmax()
pedidos["importe"] = pedidos["precio"] * pedidos["unidades"]
lider_sucio = pedidos.groupby("canal")["importe"].sum().sort_values(ascending=False).index[0]
print(f"Sin limpiar gana {lider_sucio}; con los datos limpios, {lider}")`,
      ],
      pruebas: [
        ["type(limpiar(pd.read_csv('pedidos_online.csv'))).__name__ == 'DataFrame'", '`limpiar` tiene que **devolver** la tabla nueva: termina con `return`.'],
        ["limpiar(pd.read_csv('pedidos_online.csv')).shape[0] != 24", '`limpiar` deja solo 24 pedidos. Has usado `dropna()` a secas, y se lleva también los que no tienen valoración o ciudad. Solo sobran los que no tienen `precio`.'],
        ["limpiar(pd.read_csv('pedidos_online.csv')).shape[0] == 52", '`limpiar(pedidos)` tendría que dejar 52 pedidos: se van 9 repetidos y 4 sin precio.'],
        ["limpiar(pd.read_csv('pedidos_online.csv'))['ciudad'].isnull().sum() == 0 and (limpiar(pd.read_csv('pedidos_online.csv'))['ciudad'] == 'Sin datos').sum() == 5", 'En `ciudad` no tendría que quedar ningún hueco: rellénalos con el texto `Sin datos`, y guarda la columna.'],
        ["limpiar(pd.read_csv('pedidos_online.csv'))['valoracion'].isnull().sum() == 25", 'La `valoracion` se deja con sus huecos: quien no ha opinado no ha puesto ninguna nota.'],
        ["limpiar(pd.DataFrame({'pedido': [1, 1, 2, 3], 'ciudad': ['A', 'A', None, 'B'], 'unidades': [2, 2, 1, 3], 'precio': [10, 10, 5, None], 'valoracion': [None, None, None, 4]}))['importe'].tolist() == [20, 5]", 'Con otra tabla, `limpiar` no da lo que toca. Dentro de la función usa `tabla`, no `pedidos`, y calcula `importe` como `unidades` por `precio`.'],
        ["(lambda t: (limpiar(t), t.shape == (3, 5) and t['ciudad'].isnull().sum() == 1)[1])(pd.DataFrame({'pedido': [1, 1, 2], 'ciudad': ['A', 'A', None], 'unidades': [2, 2, 1], 'precio': [10, 10, 5], 'valoracion': [None, None, 3]}))", '`limpiar` cambia la tabla que recibe. Trabaja sobre otra: empieza con `nueva = tabla.drop_duplicates()` o con `tabla.copy()`.'],
        ["list(canales.columns) == ['count', 'sum', 'mean'] and list(canales.index) == ['App', 'Teléfono', 'Web']", '`canales` tendría que tener las columnas `count`, `sum` y `mean`, y el orden App, Teléfono y Web: por la suma, de más a menos.'],
        ["str(lider) == 'App'", '`lider` tendría que ser `App`: el canal con la suma más alta en los datos limpios.'],
        ["str(lider_sucio) == 'Web'", '`lider_sucio` tendría que ser `Web`: el mismo cálculo, pero con los 65 pedidos del archivo, sin quitar ni rellenar nada.'],
      ],
      pistas: [
        'Escribe la limpieza primero sin función, paso a paso, mirando `shape` después de cada uno: 65, 56 y 52. Cuando cuadre, métela en `limpiar` cambiando `pedidos` por `tabla`. Para el líder sin limpiar, haz una copia de `pedidos` y añádele solo el importe.',
        'Dentro: `nueva = tabla.drop_duplicates()`, luego `dropna(subset=["precio"])`, luego el `fillna` de la ciudad y la columna `importe`, y `return nueva`. El resumen: `limpio.groupby("canal")["importe"].agg(["count", "sum", "mean"])` y `sort_values(by="sum", ascending=False)`.',
      ],
      explicacion: [
        ['    nueva = tabla.drop_duplicates()', 'Ya es otra tabla: a partir de aquí se trabaja con `nueva`, y la original queda intacta.'],
        ['    nueva = nueva.dropna(subset=["precio"])', 'Sin precio no hay importe posible. Los otros huecos no molestan.'],
        ['    nueva["ciudad"] = nueva["ciudad"].fillna("Sin datos")', 'Así esos pedidos no desaparecen el día que alguien agrupe por ciudad.'],
        ['    nueva["importe"] = nueva["unidades"] * nueva["precio"]', 'Una multiplicación por fila.'],
        ['canales = canales.sort_values(by="sum", ascending=False)', '`canales` es una tabla, y por eso aquí sí hay que decir `by`.'],
        ['sucio = pedidos.copy()', 'Una copia aparte, para no añadirle una columna al archivo original.'],
      ],
      errores: [
        'Decir solo "gana la App": lo importante es que la Web pasa de **primera a última** al quitar 9 pedidos que no existían. El presupuesto se iba a repartir con una avería, no con ventas.',
        'Dar por buena la idea de cerrar el teléfono: trae solo 9 pedidos, pero cada uno deja 223 €, más del doble que en los otros dos canales. Es el 33 % de lo que se vende.',
        'Olvidar los 4 pedidos sin precio: los has quitado porque no se pueden sumar, pero son ventas reales. Pide el dato a la tienda; mientras tanto, avisa de que el total se queda corto.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una plataforma española quiere comprar contenido **de fuera**, y solo puede negociar con un país. Un becario ha hecho el ranking por nota media y ha vuelto con una sorpresa: "¡El mejor es Cuba!". La directora sospecha que hay truco y quiere una herramienta que sirva para **cualquier columna**, no solo para el país.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Crea `ranking(tabla, columna, minimo)`: agrupa la tabla por esa columna y **devuelve** una tabla con tres columnas (la propia `columna`, `count` y `mean`, calculadas sobre `imdb_score`), solo con los grupos de `minimo` títulos o más, ordenada de mejor a peor media.\n• Guarda en `trampa` el país (`production_countries`) que queda primero si `minimo` es 1.\n• Guarda en `paises` el ranking de países con 100 títulos o más, y muéstralo.\n• Guarda en `elegido` el primero de `paises`. Después, solo con los títulos de ese país, usa otra vez `ranking` para sacar su mejor género (`genres`) con **20 títulos o más**, y guárdalo en `genero`.',
      salida: `Sin mínimo gana: CU
  production_countries  count      mean
0                   KR    190  7.236316
1                   JP    243  7.023045
2                   GB    269  6.862454
3                   US   1908  6.541457
4                   IN    556  6.410612
5                   CA    156  6.403205
6                   FR    156  6.373077
7                   ES    167  6.366467
8                   MX    101  6.358416
Comprar en KR, género drama`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

def ranking(tabla, columna, minimo):
    """Títulos y nota media de cada grupo, solo de los que llegan al mínimo."""
    grupos = tabla.groupby(columna)["imdb_score"].agg(["count", "mean"])
    grupos = grupos[grupos["count"] >= minimo]
    grupos = grupos.sort_values(by="mean", ascending=False)
    return grupos.reset_index()

trampa = ranking(netflix, "production_countries", 1).loc[0, "production_countries"]
print(f"Sin mínimo gana: {trampa}")

paises = ranking(netflix, "production_countries", 100)
print(paises)

elegido = paises.loc[0, "production_countries"]
del_pais = netflix[netflix["production_countries"] == elegido]
genero = ranking(del_pais, "genres", 20).loc[0, "genres"]
print(f"Comprar en {elegido}, género {genero}")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
def ranking(tabla, columna, minimo):
    t = tabla.groupby(columna).imdb_score.agg(["count", "mean"]).reset_index()
    return t[t["count"] >= minimo].sort_values("mean", ascending=False).reset_index(drop=True)
trampa = ranking(netflix, "production_countries", 1)["production_countries"].values[0]
print("Sin mínimo gana:", trampa)
paises = ranking(netflix, "production_countries", 100)
print(paises)
elegido = paises.iloc[0]["production_countries"]
generos = ranking(netflix[netflix.production_countries == elegido], "genres", 20)
genero = generos.iloc[0]["genres"]
print(f"Comprar en {elegido}, género {genero}")`,
      ],
      pruebas: [
        ["type(ranking(netflix, 'genres', 100)).__name__ == 'DataFrame'", '`ranking` tiene que **devolver** una tabla: termina con `return`.'],
        ["list(ranking(netflix, 'genres', 100).columns) != ['count', 'mean']", 'Falta la columna del grupo: tras el `groupby` es la etiqueta de cada fila. Conviértela en columna con `reset_index()`.'],
        ["list(ranking(netflix, 'genres', 100).columns) == ['genres', 'count', 'mean']", 'Las columnas del ranking tendrían que ser la que se le pasa, `count` y `mean`, en ese orden.'],
        ["ranking(netflix, 'genres', 100)['count'].min() == 100", 'Con `minimo` 100 tienen que entrar los grupos de **100 o más**, también los que tienen 100 justos: `>=`.'],
        ["ranking(netflix, 'genres', 100).iloc[0]['genres'] == 'documentation' and ranking(netflix, 'genres', 100).iloc[-1]['genres'] == 'horror'", 'El ranking va de mejor a peor media: en los géneros con 100 títulos o más, primero `documentation` y al final `horror`.'],
        ["ranking(pd.DataFrame({'zona': ['a', 'a', 'b', 'c', 'c'], 'imdb_score': [4.0, 6.0, 9.0, 7.0, 8.0]}), 'zona', 2).values.tolist() == [['c', 2, 7.5], ['a', 2, 5.0]]", 'Con otra tabla y otra columna, `ranking` no da lo que toca. Dentro de la función usa `tabla`, `columna` (sin comillas) y `minimo`.'],
        ["str(trampa) == 'CU'", '`trampa` tendría que ser `CU` (Cuba): el primero del ranking de países cuando basta con 1 título.'],
        ['paises.shape == (9, 3)', '`paises` tendría que tener 9 países: los que llegan a 100 títulos.'],
        ["str(elegido) == 'KR'", '`elegido` tendría que ser `KR` (Corea del Sur): el primero de `paises`.'],
        ["str(genero) != 'romance'", 'El romance coreano tiene la media más alta, pero son solo 3 títulos. Falta el mínimo de 20.'],
        ["str(genero) == 'drama'", '`genero` tendría que ser `drama`: el mejor género de los títulos **de Corea**, con 20 o más. ¿Le has pasado a `ranking` la tabla ya filtrada?'],
      ],
      pistas: [
        'Haz primero el ranking de países sin función: agrupar, dos cuentas, filtrar, ordenar y `reset_index`. Cuando salga, cambia lo fijo por los parámetros. La última parte no necesita nada nuevo: es la misma función con una tabla más pequeña.',
        '`tabla.groupby(columna)["imdb_score"].agg(["count", "mean"])`, después `grupos[grupos["count"] >= minimo]`, `sort_values(by="mean", ascending=False)` y `return grupos.reset_index()`. Como el `reset_index()` va al final, el primero es `.loc[0, "production_countries"]`.',
      ],
      explicacion: [
        ['    grupos = tabla.groupby(columna)["imdb_score"].agg(["count", "mean"])', '`columna` va sin comillas: es el parámetro, y dentro puede llevar `"genres"` o cualquier otra.'],
        ['    grupos = grupos[grupos["count"] >= minimo]', 'El `HAVING`. Es la línea que echa a Cuba del primer puesto.'],
        ['    return grupos.reset_index()', 'Al ir después de ordenar, numera las filas de nuevo: la mejor es la 0.'],
        ['del_pais = netflix[netflix["production_countries"] == elegido]', 'Con la variable, no con `"KR"` escrito a mano: si mañana gana otro país, sigue funcionando.'],
        ['genero = ranking(del_pais, "genres", 20).loc[0, "genres"]', 'La misma función, con otra tabla, otra columna y otro mínimo.'],
      ],
      errores: [
        'Creerse a Cuba: es **un** documental con un 8,2. Más de la mitad de los países del archivo tienen menos de 10 títulos, y con tan pocos cualquiera puede quedar primero o último.',
        'Vender "Corea" a secas: sus series tienen un 7,5 de media, pero sus películas, un 6,3. El consejo útil es más concreto: **drama** coreano, que son 78 títulos con un 7,6.',
        'Esconder los límites: el 100 y el 20 los decide quien analiza. Enséñalos, y comprueba si con otros parecidos gana el mismo. Si cambia el ganador, no estaba tan claro.',
        'Olvidar a los que no salen: 112 títulos no tienen país, y `groupby` los deja fuera sin decir nada.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Al recibir un archivo: `df.isnull().sum()` y `df.duplicated().sum()`.',
      'Borrar filas con huecos: `df = df.dropna(subset=["precio"])`. Sin `subset`, se van todas las que tengan alguno.',
      'Rellenar: `df["x"] = df["x"].fillna(0)`, solo si el hueco significa "nada". `mean()` ya se salta los nulos.',
      'Quitar repetidas: `df = df.drop_duplicates()`. **Guárdalo**.',
      'Columna nueva: `df["importe"] = df["uds"] * df["precio"]`. Con texto: `df["x"].str.contains("a").astype(int)`.',
      'Agrupar: `df.groupby("zona")["ventas"].sum()` → **por** qué, **qué** columna y qué **cuenta**.',
      'Varias cuentas: `.agg(["count", "mean"])`. Después, filtra los grupos con pocos datos (el `HAVING`).',
      '`inplace=True` cambia la propia tabla: entonces **no** lleva `df =` delante.',
    ],
    codigo: `import pandas as pd

df = pd.DataFrame({
    "zona": ["Sur", "Sur", "Norte", "Norte", "Norte"],
    "uds": [2, 2, 1, 4, 3],
    "precio": [10, 10, None, 5, 20]
})

print(df.isnull().sum())            # 1 hueco en precio
df = df.drop_duplicates()           # quedan 4 filas
df = df.dropna(subset=["precio"])   # quedan 3

df["importe"] = df["uds"] * df["precio"]

# SELECT zona, COUNT(importe), SUM(importe) … GROUP BY zona
resumen = df.groupby("zona")["importe"].agg(["count", "sum"])
print(resumen)                      # Norte 2 y 80 · Sur 1 y 20

# HAVING COUNT(importe) >= 2
print(resumen[resumen["count"] >= 2])`,
  },

  test: [
    {
      pregunta: 'En SQL escribirías `SELECT zona, AVG(ventas) FROM df GROUP BY zona`. ¿Cómo es en pandas?',
      opciones: [
        '`df.groupby("zona")["ventas"].mean()`',
        '`df.groupby("ventas")["zona"].mean()`',
        '`df["zona"].mean("ventas")`',
        '`df.groupby("zona")["ventas"]`',
      ],
      correcta: 0,
      explicacion: 'Primero **por** qué agrupas, después **qué** columna miras y al final la cuenta. La última opción se queda a medias: hace los grupos, pero no calcula nada.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

df = pd.DataFrame({"alumno": ["A", "B", "C"], "nota": [7, None, 9]})
print(df["nota"].count(), df.shape[0], df["nota"].mean())`,
      opciones: ['`2 3 8.0`', '`3 3 8.0`', '`2 3 5.33`', '`2 2 8.0`'],
      correcta: 0,
      explicacion: '`count()` cuenta los datos que hay (2) y `shape[0]`, las filas (3). La media se salta el hueco: 16 entre 2.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

ventas = pd.DataFrame({"ticket": [1, 1, 2], "euros": [20, 20, 35]})
ventas.drop_duplicates()
print(ventas["euros"].sum())`,
      opciones: ['`75`', '`55`', '`35`', 'Un error'],
      correcta: 0,
      explicacion: '`drop_duplicates()` devuelve otra tabla, y aquí nadie la guarda: `ventas` sigue con el ticket repetido. Con `ventas = ventas.drop_duplicates()` saldría 55.',
    },
    {
      pregunta: 'Una tabla de productos tiene 500 filas. Al `peso` le faltan 6 datos, y a `comentario`, 430. Quieres el peso medio. ¿Qué haces?',
      opciones: [
        'Calcular `df["peso"].mean()`: ya se salta los 6 huecos',
        'Usar antes `df.dropna()`, para trabajar con filas completas',
        'Rellenar los 6 huecos con 0, para no perder productos',
        'Borrar la columna `peso`, porque está incompleta',
      ],
      correcta: 0,
      explicacion: 'Con `dropna()` perderías al menos 430 filas por culpa de los comentarios, que aquí no pintan nada. Y con ceros, seis productos "sin peso" bajarían la media.',
    },
    {
      pregunta: 'Haces un ranking de comerciales por venta media. Gana alguien con 9000 € de media… y un `count` de 1. ¿Qué es lo más sensato?',
      opciones: [
        'Exigir un mínimo de ventas para entrar en el ranking, y decir cuál es',
        'Dar el premio: la media es la que es',
        'Ordenar por `count` y olvidarse de la media',
        'Borrar esa venta, porque es demasiado alta',
      ],
      correcta: 0,
      explicacion: 'Con una sola venta, la media es esa venta: puede ser suerte. Se filtran los grupos con pocos datos (`resumen[resumen["count"] >= 10]`) y se explica el límite. La venta no se borra: es real.',
    },
  ],
};
