// Tema PY-10 · Pandas: Series, DataFrames y cargar datos
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// `librerias`: se descargan mientras lees, para que el primer "Ejecutar" no tarde tanto.
// `archivos`: los CSV de app/datos/ que lee el código; el enunciado enseña sus primeras líneas.

// El código sin comentarios ni espacios: para comprobar que se usa head(10) o tail(3), con o sin print.
const CODIGO = "''.join(l.split('#')[0] for l in _codigo.splitlines()).replace(' ', '')";
// Todo lo que muestra el código. En e7 y e8 se busca dentro, porque la tabla del final puede ir con print o sin él.
const SALIDA = "_con()['_salida']";

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas'],

  paraQue: 'Te mandan un archivo con 5000 filas y una pregunta: "¿qué ves aquí?". Con listas y diccionarios tardarías media mañana. Con **pandas** lo cargas en una línea y ya tienes una **tabla** en Python, con sus filas y sus columnas. Es la herramienta que más vas a usar para analizar datos, y todo empieza por cargarlos **bien**.',

  explicacion: {
    bullets: [
      '**pandas** es la librería de las tablas. Se importa siempre igual, `import pandas as pd`, y `pd` es su apodo.',
      'Una **Serie** es **una columna**: una lista de datos en la que cada uno lleva una etiqueta.',
      'Un **DataFrame** es **la tabla entera**: varias Series, una al lado de otra, con las mismas etiquetas. Se suele guardar en una variable llamada `df`.',
      'Esas etiquetas son el **índice**: lo que ves a la izquierda, sin título. Si no dices nada, son 0, 1, 2…',
      'Cada columna tiene **un tipo**. Si mezclas números y textos, pandas usa uno que lo admite todo (`object`), y ya no puedes hacer cuentas tranquilo.',
      'Una tabla se crea desde un **diccionario** (vas columna a columna), desde una **lista de listas** (vas fila a fila) o desde un **archivo**.',
      '`df["ventas"]` saca una columna. Es una Serie, y se puede recorrer, sumar con `sum()` o juntar con otra con `zip()`, como una lista.',
      'Un **CSV** es una tabla guardada como texto, con los datos separados por comas. En España, Excel suele separarlos con **punto y coma**.',
      'Nada más cargar un archivo, **mira la tabla**: cuántas filas, qué columnas y qué pinta tienen los datos. Son diez segundos y ahorran muchos disgustos.',
    ],
    sintaxis: [
      { codigo: 'import pandas as pd', nota: 'Una vez, en la primera línea.' },
      { codigo: 'pd.Series([420, 380, 455])', nota: 'Una columna. Con un diccionario, las claves son las etiquetas.' },
      { codigo: 'pd.DataFrame({"tienda": ["T1", "T2"], "ventas": [90, 75]})', nota: 'Desde un diccionario: cada clave es una **columna**.' },
      { codigo: 'pd.DataFrame([["T1", 90], ["T2", 75]], columns=["tienda", "ventas"])', nota: 'Desde una lista de listas: cada lista pequeña es una **fila**. Los nombres van aparte, en `columns`.' },
      { codigo: 'pd.read_csv("ventas.csv")', nota: 'Desde un archivo. Da por hecho que el separador es la coma.' },
      { codigo: 'pd.read_csv("ventas.csv", sep=";", encoding="latin-1")', nota: '`sep`: qué separa los datos. `encoding`: cómo están guardadas las tildes y las eñes, si no es en `utf-8`.' },
      { codigo: 'pd.read_excel("ventas.xlsx", sheet_name="Enero")', nota: 'Una hoja de un Excel. Necesita otra librería instalada, `openpyxl`.' },
    ],
    operadoresTitulo: 'Lo primero que se mira en una tabla',
    operadoresColumnas: ['Escribes', 'Qué te da'],
    operadores: [
      { op: 'df.shape', significa: 'el tamaño: primero las **filas** y después las columnas', ejemplo: '(6, 4)' },
      { op: 'df.shape[0]', significa: 'solo el número de filas', ejemplo: '6' },
      { op: 'df.columns', significa: 'los nombres de las columnas. Con `list(df.columns)` se leen mejor', ejemplo: "['tienda', 'ventas']" },
      { op: 'df.index', significa: 'las etiquetas de las filas', ejemplo: '0, 1, 2…' },
      { op: 'df.head()', significa: 'las 5 primeras filas. Con `df.head(10)`, las 10 primeras', ejemplo: 'df.head(10)' },
      { op: 'df.tail()', significa: 'las últimas. Aquí aparecen los totales que alguien dejó al final', ejemplo: 'df.tail(3)' },
    ],
    ejemplos: [
      {
        titulo: 'Una Serie: una columna con etiquetas',
        codigo: `import pandas as pd

# Desde una lista: las etiquetas son 0, 1, 2…
print(pd.Series([1.5, 3.5, 4.75]))

# Desde un diccionario: las etiquetas son las claves
precios = pd.Series({"pan": 2, "leche": 1, "huevos": 3})
print(precios)

# Un dato, por su etiqueta
print("El pan cuesta", precios["pan"])`,
        comentarios: [
          'A la izquierda, el índice. A la derecha, los datos.',
          'La última línea, `dtype`, es el tipo de toda la columna: `float64` son decimales e `int64`, enteros.',
          '`precios["pan"]` se lee igual que en un diccionario.',
          'La primera vez tarda unos segundos: la app tiene que descargar pandas.',
        ],
        minireto: {
          pregunta: 'Cambia el `3.5` de la lista por `"hola"`. ¿Qué pone ahora en `dtype`?',
          respuesta: '`object`: con números y textos juntos, pandas usa el tipo que admite cualquier cosa. En un archivo de verdad, si una columna de importes sale como `str` (en Colab, `object`) en lugar de `int64` o `float64`, hay algún texto colado.',
        },
      },
      {
        titulo: 'Un DataFrame desde un diccionario',
        codigo: `import pandas as pd

# Cada clave es una columna, y su lista, los datos de arriba abajo
data_museos = {
    "museo": ["Arte", "Arte", "Ciencia", "Ciencia", "Mar", "Mar"],
    "año": [2024, 2025, 2024, 2025, 2024, 2025],
    "visitas": [12.5, 14.1, 8.3, 9.9, 20.4, 18.7]
}

df = pd.DataFrame(data_museos)
print(df)

# Otro orden de columnas y nuestras propias etiquetas
df = pd.DataFrame(data_museos, columns=["año", "museo", "visitas"],
                  index=["A", "A", "C", "C", "M", "M"])
print(df)`,
        comentarios: [
          'Todas las listas tienen que medir lo mismo: es una tabla, no puede haber columnas más cortas.',
          'Con un diccionario, `columns` elige qué columnas quieres y en qué orden.',
          '`index` pone tus etiquetas en lugar de 0, 1, 2… Tiene que haber una por fila.',
        ],
        minireto: {
          pregunta: 'Añade `"precio"` al final de la lista de `columns`. No hay datos para ella: ¿qué pasa?',
          respuesta: 'No da error: crea la columna llena de `NaN`, que es como pandas marca un **hueco**. Ojo con las erratas: `"visitsa"` también daría una columna vacía, sin avisar.',
        },
      },
      {
        titulo: 'Un DataFrame desde una lista de listas',
        codigo: `import pandas as pd

# Cada lista pequeña es una fila
data = [
    ["Kira", 3, "Lugo"],
    ["Toby", 8, "Olot"],
    ["Luna", 4, "Cádiz"]
]

df = pd.DataFrame(data, columns=["Nombre", "Edad", "Ciudad"])
print(df)

# Una columna es una Serie, y se usa como una lista
print("Edad media:", sum(df["Edad"]) / df.shape[0])`,
        comentarios: [
          'Es cómodo cuando los datos te llegan de uno en uno: un registro, una fila.',
          'Aquí `columns` **pone** los nombres, en el mismo orden que los datos de cada fila.',
          '`df.shape[0]` es el número de filas. Dividir entre él sirve también cuando mañana haya más.',
        ],
        minireto: {
          pregunta: 'Borra `columns=[…]` y ejecuta. ¿Cómo se llaman ahora las columnas? ¿Y qué falla?',
          respuesta: 'Se llaman `0`, `1` y `2`. Por eso `df["Edad"]` da un `KeyError`: ya no hay ninguna columna con ese nombre.',
        },
      },
      {
        titulo: 'Cargar un CSV y echarle un vistazo',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

print("Filas y columnas:", world_pop.shape)
print(list(world_pop.columns))
print(world_pop.tail(2))

# En la última línea, sin print: la app la enseña como tabla
world_pop.head()`,
        comentarios: [
          'La primera línea del archivo se convierte en los nombres de las columnas. No cuenta como fila.',
          '`(216, 17)`: 216 países y territorios, con 17 datos de cada uno. Son datos abiertos del **Banco Mundial** (licencia CC BY 4.0), que no publica los de todos: falta Taiwán, por ejemplo.',
          'Con `print`, las tablas anchas salen recortadas: los `…` son columnas que no caben, no datos que falten.',
          'En Colab, primero tienes que subir el archivo o conectar tu Drive. Aquí ya está en su sitio.',
        ],
        minireto: {
          pregunta: 'Cambia el nombre del archivo por `"World_population.csv"`, con mayúscula. ¿Lo encuentra?',
          respuesta: 'No: `FileNotFoundError`. En Colab pasa lo mismo, para él son dos nombres distintos.',
        },
      },
      {
        titulo: 'Cuando el separador no es la coma',
        archivos: ['ventas_tiendas.csv'],
        codigo: `import pandas as pd

# Sin decir nada: pandas busca comas y no encuentra ninguna
mal = pd.read_csv("ventas_tiendas.csv")
print(mal.shape)
print(mal.head(2))

# Diciéndole que el separador es el punto y coma
bien = pd.read_csv("ventas_tiendas.csv", sep=";")
print(bien.shape)
print(bien.head(2))`,
        comentarios: [
          'La primera lectura **no da ningún error**. Solo se nota en el `shape`: una sola columna.',
          'Por eso se mira siempre el tamaño antes de calcular nada.',
          'Para saber qué separador es, abre el archivo con un editor de texto (o mira "por dentro", aquí arriba).',
        ],
        minireto: {
          pregunta: 'Añade al final `print(mal["ventas"])`. ¿Por qué falla, si en el archivo pone `ventas`?',
          respuesta: 'Porque en `mal` solo hay una columna, y se llama `tienda;ciudad;ventas;devoluciones`, todo junto. Un `KeyError` justo después de cargar suele querer decir esto.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `df.shape()` o `df.columns()`: son datos de la tabla y van **sin** paréntesis. `df.head()` es una acción, y los lleva.',
      'Dar por buena la carga porque no ha salido ningún error: con el separador equivocado tampoco sale.',
      'Escribir `DataFrame` con otras mayúsculas (`Dataframe`, `dataframe`): son la D y la F.',
      'Confundir filas y columnas en el `shape`: `shape[0]` son las filas y `shape[1]`, las columnas.',
    ],
  },

  // 22/12/2026: buscados varios de pandas (en español y en inglés), pero no dejaban comprobar el canal y la duración.
  videos: [{ pendiente: true }],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una cadena de gimnasios guarda en una tabla las altas del mes. ¿Qué se muestra?',
      codigo: `import pandas as pd

altas = pd.DataFrame({
    "centro": ["Norte", "Sur", "Este", "Oeste"],
    "altas": [40, 25, 31, 18],
    "bajas": [12, 9, 30, 5]
})

altas.head(2)
print(altas.shape)`,
      opciones: [
        { texto: '`(4, 3)`', porque: '4 filas (los centros) y 3 columnas. Los nombres de las columnas no cuentan como fila, y el índice no cuenta como columna. `head(2)` solo enseña un trozo: no cambia la tabla.' },
        { texto: '`(2, 3)`', porque: '`head(2)` devuelve las dos primeras filas para verlas, pero `altas` sigue entera. Para quedarte solo con esas, tendrías que guardarlas: `altas = altas.head(2)`.' },
        { texto: '`(3, 4)`', porque: 'Está al revés: `shape` da primero las **filas** y después las columnas. En el diccionario hay 3 claves, y cada clave es una columna.' },
        { texto: '`(5, 3)`', porque: 'Los nombres (`centro`, `altas`, `bajas`) son la cabecera de la tabla. No son una fila de datos.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      archivos: ['ventas_tiendas.csv'],
      enunciado: 'Te llega este archivo de una cadena de tiendas y lo cargas. Fíjate en cómo es por dentro. ¿Qué muestra el código?',
      codigo: `import pandas as pd

df = pd.read_csv("ventas_tiendas.csv")
print(df.shape)`,
      opciones: [
        { texto: '`(6, 1)`: cada línea se ha quedado en una sola columna', porque: 'pandas busca **comas**, y aquí los datos van separados por punto y coma. Como no encuentra ninguna, deja la línea entera en una columna. Se arregla con `sep=";"`.' },
        { texto: '`(6, 4)`: 6 tiendas y 4 datos de cada una', porque: 'Es lo que debería salir, pero hace falta decir cuál es el separador: `sep=";"`. pandas no lo adivina.' },
        { texto: 'Un error, porque el separador no es la coma', porque: 'Ojalá: así te enterarías. pandas lee el archivo sin quejarse, y el problema solo se ve al mirar el tamaño.' },
        { texto: '`(7, 1)`: 7 líneas en una sola columna', porque: 'Lo de la columna es verdad, pero la primera línea del archivo es la cabecera: da los nombres y no cuenta como fila.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Atención al cliente apunta sus incidencias de una en una: canal, minutos que ha llevado resolverla y si la persona ha quedado contenta. La responsable quiere verlas **en una tabla** para empezar a buscar patrones.',
      enunciado: 'Completa los huecos: el apodo de la librería, lo que crea la tabla, el parámetro que pone nombre a las columnas y el dato que da el tamaño.',
      plantilla: `import pandas as [[pd]]

incidencias = [
    ["Teléfono", 12, "Sí"],
    ["Email", 45, "No"],
    ["Chat", 6, "Sí"],
    ["Email", 38, "No"]
]

df = pd.[[DataFrame]](incidencias, [[columns]]=["canal", "minutos", "satisfecho"])

print(df)
print("Tamaño:", df.[[shape]])`,
      solucion: `import pandas as pd

incidencias = [
    ["Teléfono", 12, "Sí"],
    ["Email", 45, "No"],
    ["Chat", 6, "Sí"],
    ["Email", 38, "No"]
]

df = pd.DataFrame(incidencias, columns=["canal", "minutos", "satisfecho"])

print(df)
print("Tamaño:", df.shape)`,
      salida: `      canal  minutos satisfecho
0  Teléfono       12         Sí
1     Email       45         No
2      Chat        6         Sí
3     Email       38         No
Tamaño: (4, 3)`,
      pruebas: [
        ["list(df.columns) == ['canal', 'minutos', 'satisfecho']", 'Las columnas tendrían que llamarse `canal`, `minutos` y `satisfecho`. Con una lista de listas, los nombres se ponen con `columns`.'],
        ['df.shape == (4, 3)', 'La tabla tendría que tener 4 filas y 3 columnas.'],
      ],
      pistas: [
        'Son las cuatro palabras que más vas a repetir con pandas: están todas en el recuadro de sintaxis y en la tabla de "lo primero que se mira".',
        'El apodo son dos letras, `pd`. La tabla lleva dos mayúsculas, la D y la F. Los nombres van en `columns`, y el tamaño es `shape`, sin paréntesis.',
      ],
      explicacion: [
        ['import pandas as pd', 'Podrías ponerle otro apodo, pero todo el mundo usa `pd`, y así cualquiera entiende tu código.'],
        ['df = pd.DataFrame(incidencias, columns=["canal", "minutos", "satisfecho"])', 'Cada lista pequeña es una fila. Los nombres van en el mismo orden que los datos.'],
        ['print("Tamaño:", df.shape)', '4 incidencias y 3 datos de cada una.'],
      ],
      errores: [
        'Escribir `Dataframe`, con la f minúscula: Python distingue mayúsculas, y no lo encuentra.',
        'Sacar conclusiones demasiado pronto: las dos incidencias de email han ido mal y han sido lentas, pero son **dos**. Es una pista para mirar más datos, no una prueba.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una cafetería se plantea cerrar un día a la semana. El dueño tiene la caja de cada día en un diccionario y quiere saber qué días quedan **por debajo de la media**, para no decidir de memoria.',
      enunciado: 'A partir de `caja`:\n• Crea la Serie `ventas`, con los días como etiquetas, y muéstrala con `print`.\n• Calcula `total` y `media` (euros por día).\n• Guarda en la lista `flojos` los días que venden **menos** que la media.',
      salida: `Lunes         420
Martes        380
Miércoles     455
Jueves        510
Viernes       890
Sábado       1240
Domingo       655
dtype: int64
Total: 4550 €
Media: 650.0 €
Días flojos: ['Lunes', 'Martes', 'Miércoles', 'Jueves']`,
      codigoInicial: `import pandas as pd

caja = {
    "Lunes": 420, "Martes": 380, "Miércoles": 455, "Jueves": 510,
    "Viernes": 890, "Sábado": 1240, "Domingo": 655
}

`,
      solucion: `import pandas as pd

caja = {
    "Lunes": 420, "Martes": 380, "Miércoles": 455, "Jueves": 510,
    "Viernes": 890, "Sábado": 1240, "Domingo": 655
}

ventas = pd.Series(caja)
print(ventas)

total = sum(ventas)
media = total / len(ventas)

flojos = []
for dia in ventas.index:
    if ventas[dia] < media:
        flojos.append(dia)

print(f"Total: {total} €")
print(f"Media: {media} €")
print(f"Días flojos: {flojos}")`,
      tambienValen: [
        `import pandas as pd
caja = {
    "Lunes": 420, "Martes": 380, "Miércoles": 455, "Jueves": 510,
    "Viernes": 890, "Sábado": 1240, "Domingo": 655
}
ventas = pd.Series(list(caja.values()), index=list(caja.keys()))
print(ventas)
total = ventas.sum()
media = ventas.mean()
flojos = [d for d, v in ventas.items() if v < media]
print("Total:", total, "€")
print("Media:", media, "€")
print("Días flojos:", flojos)`,
      ],
      pruebas: [
        ["type(ventas).__name__ == 'Series'", '`ventas` tiene que ser una Serie de pandas: se crea con `pd.Series(…)`.'],
        ["list(ventas.index)[0] == 'Lunes' and ventas['Viernes'] == 890", '`ventas["Viernes"]` tendría que dar 890: los días van como **etiquetas**. Pásale el diccionario entero a `pd.Series`.'],
        ['total == 4550', '`total` tendría que valer 4550, la suma de los siete días.'],
        ['media == 650', '`media` tendría que valer 650: el total entre los 7 días.'],
        ["flojos == ['Lunes', 'Martes', 'Miércoles', 'Jueves']", '`flojos` tendría que tener los cuatro días que venden menos de 650 €, de lunes a jueves.'],
        ["_con(caja={'A': 10, 'B': 20, 'C': 60})['flojos'] == ['A', 'B']", 'Con otra caja (10, 20 y 60 €, que tienen media 30), los días flojos serían los dos primeros. ¿Has escrito algún número a mano en lugar de calcularlo?'],
      ],
      pistas: [
        'La Serie sale directamente del diccionario: las claves pasan a ser las etiquetas. Después, es como trabajar con el diccionario: total, media y un bucle con un `if`.',
        '`ventas = pd.Series(caja)`. La media es `total / len(ventas)`. Para el bucle, `for dia in ventas.index:` te da cada etiqueta, y `ventas[dia]`, su importe.',
      ],
      explicacion: [
        ['ventas = pd.Series(caja)', 'Con un diccionario no hace falta decir cuáles son las etiquetas: son las claves.'],
        ['total = sum(ventas)', 'Una Serie se suma como una lista. Las etiquetas no molestan.'],
        ['for dia in ventas.index:', 'El índice de la Serie: Lunes, Martes…'],
        ['    if ventas[dia] < media:', 'El dato de ese día, por su etiqueta.'],
      ],
      errores: [
        'Fijarse solo en la media: 650 € no es un día "normal". El viernes y el sábado hacen casi la mitad de la caja (2130 de 4550 €) y suben la media de toda la semana.',
        'Decidir el cierre solo con las ventas: el martes es el que menos vende, pero falta saber cuánto **cuesta** abrir ese día.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda de bicicletas tiene el inventario en tres listas sueltas. La aseguradora le pide la tabla y **cuánto vale lo que hay en el almacén**, para calcular la póliza.',
      enunciado: 'Con las tres listas:\n• Crea el DataFrame `stock`, con las columnas `modelo`, `unidades` y `precio`, **en ese orden**. Muéstralo con `print`.\n• Calcula `valor`: la suma de unidades × precio de todos los modelos.\n• Di cuántos modelos hay, sacándolo de la tabla.',
      salida: `      modelo  unidades  precio
0     Urbana        12     320
1    Montaña         7     540
2  Eléctrica         3    1450
3   Infantil        20     150
Modelos: 4
Valor del almacén: 14970 €`,
      codigoInicial: `import pandas as pd

modelos = ["Urbana", "Montaña", "Eléctrica", "Infantil"]
precios = [320, 540, 1450, 150]
unidades = [12, 7, 3, 20]

`,
      solucion: `import pandas as pd

modelos = ["Urbana", "Montaña", "Eléctrica", "Infantil"]
precios = [320, 540, 1450, 150]
unidades = [12, 7, 3, 20]

stock = pd.DataFrame({
    "modelo": modelos,
    "unidades": unidades,
    "precio": precios
})
print(stock)

valor = 0
for cantidad, precio in zip(stock["unidades"], stock["precio"]):
    valor += cantidad * precio

print(f"Modelos: {stock.shape[0]}")
print(f"Valor del almacén: {valor} €")`,
      tambienValen: [
        `import pandas as pd
modelos = ["Urbana", "Montaña", "Eléctrica", "Infantil"]
precios = [320, 540, 1450, 150]
unidades = [12, 7, 3, 20]
filas = [[m, u, p] for m, u, p in zip(modelos, unidades, precios)]
stock = pd.DataFrame(filas, columns=["modelo", "unidades", "precio"])
print(stock)
valor = sum([u * p for u, p in zip(unidades, precios)])
print("Modelos:", len(stock))
print("Valor del almacén:", valor, "€")`,
        `import pandas as pd
modelos = ["Urbana", "Montaña", "Eléctrica", "Infantil"]
precios = [320, 540, 1450, 150]
unidades = [12, 7, 3, 20]
datos = {"modelo": modelos, "precio": precios, "unidades": unidades}
stock = pd.DataFrame(datos, columns=["modelo", "unidades", "precio"])
print(stock)
valor = (stock["unidades"] * stock["precio"]).sum()
print(f"Modelos: {stock.shape[0]}")
print(f"Valor del almacén: {valor} €")`,
      ],
      pruebas: [
        ["type(stock).__name__ == 'DataFrame'", '`stock` tiene que ser una tabla de pandas: se crea con `pd.DataFrame(…)`.'],
        ["sorted(stock.columns) == ['modelo', 'precio', 'unidades']", 'Las columnas tendrían que llamarse `modelo`, `unidades` y `precio`. En el diccionario, esos nombres son las **claves**.'],
        ["list(stock.columns) == ['modelo', 'unidades', 'precio']", 'Las columnas son correctas, pero en otro orden. Se pide `modelo`, `unidades` y `precio`: el orden es el de las claves del diccionario.'],
        ["stock.shape == (4, 3) and list(stock['precio']) == [320, 540, 1450, 150]", 'La tabla tendría que tener una fila por modelo, con su precio: 320, 540, 1450 y 150.'],
        ['valor == 14970', '`valor` tendría que ser 14970: se multiplica **cada** modelo por su precio, y después se suma todo.'],
        ["_con(unidades=[1, 1, 1, 1])['valor'] == 2460", 'Con una unidad de cada modelo, el valor tendría que ser 2460 (la suma de los precios). ¿Se calcula a partir de los datos?'],
      ],
      pistas: [
        'Tienes los datos por **columnas**: una lista con todos los modelos, otra con todos los precios… ¿Cuál de las dos formas de crear una tabla encaja mejor?',
        'Un diccionario: `pd.DataFrame({"modelo": modelos, …})`. Para el valor, un `for` con `zip(stock["unidades"], stock["precio"])`, que multiplica y va sumando. Las filas son `stock.shape[0]`.',
      ],
      explicacion: [
        ['    "modelo": modelos,', 'La clave es el nombre de la columna, y el valor, la lista con sus datos. El orden de las claves es el de las columnas.'],
        ['for cantidad, precio in zip(stock["unidades"], stock["precio"]):', 'Dos columnas a la vez, fila a fila, como hacías con dos listas.'],
        ['print(f"Modelos: {stock.shape[0]}")', 'Sale de la tabla: si mañana hay un modelo más, el informe sigue siendo correcto.'],
      ],
      errores: [
        'Multiplicar los totales, 42 unidades × 2460 €: daría más de 100 000 €. Cada modelo tiene su precio, así que hay que ir fila a fila.',
        'Mirar solo las unidades: la eléctrica es la que menos tiene (3), y aun así es la que más dinero guarda, 4350 €, casi un tercio del almacén. Es la que hay que vigilar.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una agencia de viajes recibe contactos de personas interesadas (en ventas los llaman **leads**). La directora ve que muchos llegan por Instagram y quiere subir ahí la inversión. Antes, conviene mirar **cuánto piensan gastar**.',
      enunciado: 'Cada contacto es una lista con nombre, canal y presupuesto:\n• Crea el DataFrame `leads`, con las columnas `nombre`, `canal` y `presupuesto`, y con `codigos` como **índice**. Muéstralo con `print`.\n• Calcula `pct_leads`: qué porcentaje de los contactos viene de Instagram.\n• Calcula `pct_dinero`: qué porcentaje del presupuesto total viene de Instagram.\nLos dos, con un decimal.',
      salida: `     nombre      canal  presupuesto
L-01   Nora  Instagram         1200
L-02   Iván        Web          300
L-03  Carla  Instagram          450
L-04   Hugo   Referido         2500
L-05    Lía  Instagram          150
Instagram: 60.0 % de los contactos
Instagram: 39.1 % del presupuesto`,
      codigoInicial: `import pandas as pd

contactos = [
    ["Nora", "Instagram", 1200],
    ["Iván", "Web", 300],
    ["Carla", "Instagram", 450],
    ["Hugo", "Referido", 2500],
    ["Lía", "Instagram", 150]
]
codigos = ["L-01", "L-02", "L-03", "L-04", "L-05"]

`,
      solucion: `import pandas as pd

contactos = [
    ["Nora", "Instagram", 1200],
    ["Iván", "Web", 300],
    ["Carla", "Instagram", 450],
    ["Hugo", "Referido", 2500],
    ["Lía", "Instagram", 150]
]
codigos = ["L-01", "L-02", "L-03", "L-04", "L-05"]

leads = pd.DataFrame(contactos, columns=["nombre", "canal", "presupuesto"], index=codigos)
print(leads)

# Solo los presupuestos de Instagram
instagram = [p for c, p in zip(leads["canal"], leads["presupuesto"]) if c == "Instagram"]

pct_leads = round(len(instagram) / leads.shape[0] * 100, 1)
pct_dinero = round(sum(instagram) / sum(leads["presupuesto"]) * 100, 1)

print(f"Instagram: {pct_leads} % de los contactos")
print(f"Instagram: {pct_dinero} % del presupuesto")`,
      tambienValen: [
        `import pandas as pd
contactos = [
    ["Nora", "Instagram", 1200],
    ["Iván", "Web", 300],
    ["Carla", "Instagram", 450],
    ["Hugo", "Referido", 2500],
    ["Lía", "Instagram", 150]
]
codigos = ["L-01", "L-02", "L-03", "L-04", "L-05"]
leads = pd.DataFrame(contactos, index=codigos, columns=["nombre", "canal", "presupuesto"])
print(leads)
n = 0
dinero = 0
total = 0
for canal, presupuesto in zip(leads["canal"], leads["presupuesto"]):
    total += presupuesto
    if canal == "Instagram":
        n += 1
        dinero += presupuesto
pct_leads = round(100 * n / len(leads), 1)
pct_dinero = round(100 * dinero / total, 1)
print("Instagram:", pct_leads, "% de los contactos")
print("Instagram:", pct_dinero, "% del presupuesto")`,
      ],
      pruebas: [
        ["list(leads.columns) == ['nombre', 'canal', 'presupuesto']", 'Las columnas tendrían que llamarse `nombre`, `canal` y `presupuesto`, en ese orden. Se ponen con `columns=[…]`.'],
        ["list(leads.index) == ['L-01', 'L-02', 'L-03', 'L-04', 'L-05']", 'A la izquierda de la tabla tendrían que salir los códigos (L-01, L-02…) y no 0, 1, 2… Se ponen con `index=codigos`.'],
        ['pct_leads == 60', '`pct_leads` tendría que valer 60.0: 3 de los 5 contactos llegan por Instagram.'],
        ['pct_dinero == 39.1', '`pct_dinero` tendría que valer 39.1: los de Instagram suman 1800 € de un total de 4600 €. Redondea con `round(numero, 1)`.'],
        ["_con(contactos=[['A', 'Web', 100], ['B', 'Instagram', 300], ['C', 'Web', 100], ['D', 'Web', 100], ['E', 'Web', 400]])['pct_dinero'] == 30", 'Con otros contactos (300 € de Instagram de un total de 1000 €), `pct_dinero` tendría que valer 30. ¿Has escrito algún número a mano?'],
      ],
      pistas: [
        'Ahora los datos vienen por **filas**, así que la lista de listas entra tal cual. Después, recorre a la vez las columnas `canal` y `presupuesto`.',
        '`pd.DataFrame(contactos, columns=[…], index=codigos)`. Con `zip(leads["canal"], leads["presupuesto"])`, quédate con los presupuestos cuyo canal es `"Instagram"`: cuántos son te da el primer porcentaje, y su suma, el segundo.',
      ],
      explicacion: [
        ['leads = pd.DataFrame(contactos, columns=["nombre", "canal", "presupuesto"], index=codigos)', '`columns` pone nombre a las columnas, e `index`, a las filas.'],
        ['instagram = [p for c, p in zip(leads["canal"], leads["presupuesto"]) if c == "Instagram"]', 'Una list comprehension con filtro: el presupuesto, solo si el canal es Instagram.'],
        ['pct_leads = round(len(instagram) / leads.shape[0] * 100, 1)', 'Cuántos son, entre cuántas filas tiene la tabla.'],
        ['pct_dinero = round(sum(instagram) / sum(leads["presupuesto"]) * 100, 1)', 'Lo mismo, pero con euros en lugar de personas.'],
      ],
      errores: [
        'Quedarse en el primer porcentaje: el 60 % de los contactos parece un éxito, pero traen el 39 % del dinero. Una sola persona **recomendada** (Hugo) piensa gastar más que las tres de Instagram juntas.',
        'Dar un consejo firme con 5 contactos: si Hugo no estuviera, Instagram tendría el 86 % del presupuesto. La idea es buena para comprobarla con los de varios meses.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Trabajas en un canal de televisión que estudia a la competencia. Te pasan el catálogo de Netflix en un archivo, y en la reunión alguien afirma que "Netflix es **sobre todo series**". Tienes los datos: compruébalo.',
      enunciado: 'Escribe el código entero, desde el `import`:\n• Carga `netflix.csv` en `netflix`.\n• Muestra cuántos títulos hay y la lista con los nombres de las columnas.\n• La columna `type` dice si es película (`MOVIE`) o serie (`SHOW`). Guarda en `peliculas` cuántas hay, y en `pct_peliculas`, qué porcentaje son, con un decimal.\n• Termina enseñando las **10 primeras filas**.',
      salida: `Títulos: 5129
Columnas: ['id', 'title', 'type', 'release_year', 'runtime', 'genres', 'production_countries', 'imdb_id', 'imdb_score', 'imdb_votes', 'tmdb_popularity', 'tmdb_score']
Películas: 3270 (63.8 %)`,
      compararSalida: false,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")

print(f"Títulos: {netflix.shape[0]}")
print(f"Columnas: {list(netflix.columns)}")

peliculas = 0
for tipo in netflix["type"]:
    if tipo == "MOVIE":
        peliculas += 1

pct_peliculas = round(peliculas / netflix.shape[0] * 100, 1)
print(f"Películas: {peliculas} ({pct_peliculas} %)")

netflix.head(10)`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
print("Tamaño: ", netflix.shape)
print("Columnas: ", netflix.columns)
print(netflix.head(10))
peliculas = len([t for t in netflix["type"] if t == "MOVIE"])
pct_peliculas = round(100 * peliculas / len(netflix), 1)
print("Películas:", peliculas, "(", pct_peliculas, "%)")`,
      ],
      pruebas: [
        ['netflix.shape == (5129, 12)', '`netflix` tendría que tener 5129 filas y 12 columnas. Cárgalo con `pd.read_csv("netflix.csv")` y guárdalo entero.'],
        ['peliculas == 3270', '`peliculas` tendría que valer 3270: las filas en las que `type` es `"MOVIE"`, en mayúsculas.'],
        ['pct_peliculas == 63.8', '`pct_peliculas` tendría que valer 63.8: las películas entre todos los títulos, por 100, con un decimal.'],
        [`'5129' in ${SALIDA}`, 'Falta mostrar cuántos títulos hay: el primer número del `shape`.'],
        [`'production_countries' in ${SALIDA}`, 'Falta mostrar los nombres de las columnas: `print(list(netflix.columns))`.'],
        [`'63.8' in ${SALIDA}`, 'Falta mostrar el porcentaje de películas con un `print`.'],
        [`'.head(10)' in ${CODIGO} or '.head(n=10)' in ${CODIGO}`, 'Falta enseñar las 10 primeras filas: `netflix.head(10)`. Sin número, salen 5.'],
      ],
      pistas: [
        'Son cuatro pasos cortos: cargar, mirar el tamaño y las columnas, contar con un `for` y un `if`, y enseñar el principio de la tabla.',
        'Carga con `pd.read_csv("netflix.csv")`. Para contar, `for tipo in netflix["type"]:` y un `if tipo == "MOVIE":`. El total de títulos es `netflix.shape[0]`. En la última línea, `netflix.head(10)`.',
      ],
      explicacion: [
        ['netflix = pd.read_csv("netflix.csv")', 'El separador es la coma, así que no hace falta decir nada más.'],
        ['for tipo in netflix["type"]:', 'Una columna se recorre como una lista: aquí, 5129 vueltas en un momento.'],
        ['pct_peliculas = round(peliculas / netflix.shape[0] * 100, 1)', 'Entre el número de filas, sin escribir 5129 a mano.'],
        ['netflix.head(10)', 'En la última línea y sin `print`, se ve como una tabla.'],
      ],
      errores: [
        'Fiarse de las primeras filas: en las 10 primeras casi todo son películas de los años 60 y 70, porque el archivo empieza por títulos antiguos. No representan el catálogo.',
        'Contestar solo "es mentira, el 63,8 % son películas": se cuentan **títulos**, no horas. Una serie de cinco temporadas cuenta como uno, igual que una película. Di siempre qué estás midiendo.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      archivos: ['linkedin.csv'],
      contexto: 'Buscas trabajo como analista y quieres saber **qué herramientas piden** las ofertas de trabajo. Tienes un archivo con ofertas de LinkedIn: desde la columna `PYTHON` hacia la derecha hay una columna por herramienta, con un **1** si la oferta la pide y un **0** si no.\n\n⚠️ **Ojo con estas columnas:** quien hizo el archivo buscó **letras**, no palabras enteras. Un anuncio con "excellent" cuenta como `EXCEL`, y uno con "JavaScript", como `JAVA`. Aquí sirven para practicar, pero los porcentajes salen inflados: lo demuestras en el caso real de las ofertas de LinkedIn.',
      enunciado: 'Carga `linkedin.csv` en `ofertas` y:\n• Muestra cuántas ofertas y cuántas columnas hay.\n• Por cada herramienta de `herramientas`, muestra en cuántas ofertas se pide y qué porcentaje son, con un decimal. Guarda los porcentajes en el diccionario `pct`: `{"EXCEL": …, "SQL": …}`.\n• Termina enseñando las **3 últimas filas**.',
      salida: `Ofertas: 811
Columnas: 41
EXCEL: 236 ofertas (29.1 %)
SQL: 192 ofertas (23.7 %)
PYTHON: 76 ofertas (9.4 %)
TABLEAU: 15 ofertas (1.8 %)
POWER BI: 15 ofertas (1.8 %)`,
      compararSalida: false,
      codigoInicial: `import pandas as pd

herramientas = ["EXCEL", "SQL", "PYTHON", "TABLEAU", "POWER BI"]

`,
      solucion: `import pandas as pd

herramientas = ["EXCEL", "SQL", "PYTHON", "TABLEAU", "POWER BI"]

ofertas = pd.read_csv("linkedin.csv")

print(f"Ofertas: {ofertas.shape[0]}")
print(f"Columnas: {ofertas.shape[1]}")

pct = {}
for herramienta in herramientas:
    piden = sum(ofertas[herramienta])
    pct[herramienta] = round(piden / ofertas.shape[0] * 100, 1)
    print(f"{herramienta}: {piden} ofertas ({pct[herramienta]} %)")

ofertas.tail(3)`,
      tambienValen: [
        `import pandas as pd
herramientas = ["EXCEL", "SQL", "PYTHON", "TABLEAU", "POWER BI"]
ofertas = pd.read_csv("linkedin.csv")
filas, columnas = ofertas.shape
print("Ofertas:", filas)
print("Columnas:", columnas)
pct = {}
for h in herramientas:
    n = 0
    for x in ofertas[h]:
        if x == 1:
            n += 1
    pct[h] = round(100 * n / filas, 1)
    print(h, n, pct[h], "%")
print(ofertas.tail(3))`,
      ],
      pruebas: [
        ['ofertas.shape == (811, 41)', '`ofertas` tendría que tener 811 filas y 41 columnas. Cárgalo con `pd.read_csv("linkedin.csv")`.'],
        ["pct['SQL'] == 23.7", '`pct["SQL"]` tendría que valer 23.7: 192 ofertas de 811. Como la columna es de unos y ceros, su **suma** es cuántas lo piden.'],
        ["pct == {'EXCEL': 29.1, 'SQL': 23.7, 'PYTHON': 9.4, 'TABLEAU': 1.8, 'POWER BI': 1.8}", '`pct` tendría que tener las cinco herramientas, cada una con su porcentaje redondeado a un decimal.'],
        [`'811' in ${SALIDA} and '41' in ${SALIDA}`, 'Falta mostrar el tamaño: 811 ofertas y 41 columnas.'],
        [`'236' in ${SALIDA} and '29.1' in ${SALIDA}`, 'Falta mostrar, por cada herramienta, en cuántas ofertas se pide y su porcentaje.'],
        ["_con(herramientas=['JAVA'])['pct'] == {'JAVA': 20.6}", 'Si la lista solo tuviera `"JAVA"`, `pct` tendría que ser `{"JAVA": 20.6}`. ¿El bucle recorre `herramientas`?'],
        [`'.tail(3)' in ${CODIGO} or '.tail(n=3)' in ${CODIGO}`, 'Falta enseñar las 3 últimas filas: `ofertas.tail(3)`.'],
      ],
      pistas: [
        'Hazlo primero con una sola herramienta. Si una columna tiene un 1 en cada oferta que la pide, ¿qué te da la suma de toda la columna?',
        'Con `pct = {}` antes del bucle, dentro: `piden = sum(ofertas[herramienta])`, sin comillas porque es la variable del `for`. Después, `pct[herramienta] = round(piden / ofertas.shape[0] * 100, 1)`.',
      ],
      explicacion: [
        ['    piden = sum(ofertas[herramienta])', 'Sumar unos y ceros es contar los unos. Es un truco que usarás mucho.'],
        ['    pct[herramienta] = round(piden / ofertas.shape[0] * 100, 1)', 'Se guarda en el diccionario con el nombre de la herramienta como clave.'],
        ['ofertas.tail(3)', 'El final del archivo: aquí se ven las filas de totales o las líneas rotas, si las hay. En este no hay.'],
      ],
      errores: [
        'Escribir `ofertas["herramienta"]`, con comillas: buscaría una columna que se llama así, y da un `KeyError`.',
        'Pensar "Python no merece la pena, solo sale en el 9 %": aquí hay ofertas de **todo tipo**, no solo de análisis de datos. Habría que mirar primero las de analista.',
        'Creer que es "el mercado": las 811 ofertas son de 11 empresas y todas de la India. Sirve para practicar, no para decidir qué estudiar.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Marketing prepara la tabla de campañas del trimestre. **Instagram todavía no ha mandado su factura**, así que ese gasto no se sabe. El código lo dejó a medias alguien que ya no está.',
      enunciado: 'Hay **tres** errores. Dos dan un mensaje. El tercero no avisa: dice que hay 3 campañas, y son 4.\nEl gasto que falta tiene que quedar como un **hueco** en la fila de Instagram, sin inventarse ningún número.',
      codigoConError: `import pandas

campanas = pd.DataFrame({
    "campaña": ["Email", "Instagram", "Buscador", "TikTok"],
    "gasto": [300, 2100, 800],
    "ventas": [30, 54, 126, 12]
})

n_campanas = campanas.shape[1]

print(campanas)
print(f"Campañas: {n_campanas}")`,
      solucion: `import pandas as pd

campanas = pd.DataFrame({
    "campaña": ["Email", "Instagram", "Buscador", "TikTok"],
    "gasto": [300, None, 2100, 800],
    "ventas": [30, 54, 126, 12]
})

n_campanas = campanas.shape[0]

print(campanas)
print(f"Campañas: {n_campanas}")`,
      salida: `     campaña   gasto  ventas
0      Email   300.0      30
1  Instagram     NaN      54
2   Buscador  2100.0     126
3     TikTok   800.0      12
Campañas: 4`,
      tambienValen: [
        `import pandas as pd
campanas = pd.DataFrame({
    "campaña": ["Email", "Instagram", "Buscador", "TikTok"],
    "gasto": [300, float("nan"), 2100, 800],
    "ventas": [30, 54, 126, 12]
})
n_campanas = len(campanas)
print(campanas)
print("Campañas:", n_campanas)`,
      ],
      pruebas: [
        ["list(campanas['campaña']) == ['Email', 'Instagram', 'Buscador', 'TikTok']", 'Tienen que seguir las cuatro campañas: no quites Instagram para que cuadre.'],
        ["campanas['gasto'][1] != 0", 'Un 0 dice que Instagram **no ha costado nada**, y no es verdad: no se sabe. Usa `None`.'],
        ["campanas['gasto'][0] == 300 and campanas['gasto'][2] == 2100 and campanas['gasto'][3] == 800", 'Los gastos no están en su fila: Email son 300 €, Buscador 2100 € y TikTok 800 €. El hueco va en la **segunda** posición, la de Instagram.'],
        ["campanas['gasto'][1] != campanas['gasto'][1]", 'El gasto de Instagram no se sabe: tiene que quedar vacío, con `None`, y no con un número o un texto.'],
        ['n_campanas == 4', '`n_campanas` tendría que valer 4. En el `shape`, ¿qué va primero, las filas o las columnas?'],
      ],
      pistas: [
        'Arregla lo que dice el primer mensaje, vuelve a ejecutar y lee el siguiente. Para el segundo, cuenta cuántos datos hay en cada lista.',
        'Falta el apodo: `import pandas as pd`. En `gasto` hay 3 datos para 4 campañas: pon `None` en el sitio de Instagram. Y las filas son `shape[0]`.',
      ],
      explicacion: [
        ['import pandas as pd', 'Sin el `as pd`, la librería está cargada, pero se llama `pandas`, y `pd` no existe.'],
        ['    "gasto": [300, None, 2100, 800],', '`None` ocupa el sitio del dato que falta. pandas lo enseña como `NaN`.'],
        ['n_campanas = campanas.shape[0]', '`shape[1]` son las columnas: campaña, gasto y ventas. Casualmente también daba un número creíble.'],
      ],
      errores: [
        'Poner el `None` al final: ya no da error, pero Instagram se queda con los 2100 € del Buscador. Es peor que el error, porque nadie lo ve.',
        'Extrañarse por el `300.0`: con un hueco en la columna, pandas pasa los enteros a decimales. El número es el mismo.',
        'Comparar ya las campañas: sin el gasto de Instagram no se puede saber si sus 54 ventas han salido caras o baratas. La factura es lo primero que hay que pedir.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      archivos: ['clientes_crm.csv'],
      contexto: 'Un distribuidor de café saca sus clientes de un programa de hace veinte años. El archivo se ve bien en Excel, pero **en Python no hay manera**. Es uno de los problemas más habituales con archivos en español.',
      enunciado: 'Hay **tres** errores: cómo están guardadas las letras (la codificación del archivo es `latin-1`), el separador y el nombre de una columna. Mira cómo es el archivo por dentro y corrígelos.',
      codigoConError: `import pandas as pd

clientes = pd.read_csv("clientes_crm.csv")

total = sum(clientes["Pedidos"])
print(f"Clientes: {clientes.shape[0]}")
print(f"Pedidos: {total}")

mejor = max(clientes["Pedidos"])
for cliente, pedidos in zip(clientes["cliente"], clientes["Pedidos"]):
    if pedidos == mejor:
        print(f"Quien más pide: {cliente}, {round(pedidos / total * 100, 1)} % de los pedidos")`,
      solucion: `import pandas as pd

clientes = pd.read_csv("clientes_crm.csv", sep=";", encoding="latin-1")

total = sum(clientes["pedidos"])
print(f"Clientes: {clientes.shape[0]}")
print(f"Pedidos: {total}")

mejor = max(clientes["pedidos"])
for cliente, pedidos in zip(clientes["cliente"], clientes["pedidos"]):
    if pedidos == mejor:
        print(f"Quien más pide: {cliente}, {round(pedidos / total * 100, 1)} % de los pedidos")`,
      salida: `Clientes: 4
Pedidos: 47
Quien más pide: Panadería Íñigo, 44.7 % de los pedidos`,
      pruebas: [
        ['clientes.shape == (4, 3)', '`clientes` tendría que tener 4 filas y 3 columnas. Si solo tiene una columna, falta decir cuál es el separador: `sep=";"`.'],
        ["clientes['cliente'][0] == 'Peña Hostelería'", 'El primer cliente tendría que ser `Peña Hostelería`, con su eñe y su tilde. Revisa el `encoding`: es `"latin-1"`.'],
        ['total == 47', '`total` tendría que valer 47, la suma de la columna `pedidos`.'],
      ],
      pistas: [
        'Cada vez que ejecutes te saldrá un problema distinto. Si aparece un `KeyError`, muestra `clientes.columns`: así ves qué columnas hay **de verdad** y cómo se llaman.',
        'Los dos primeros se arreglan en la misma línea: `pd.read_csv("clientes_crm.csv", sep=";", encoding="latin-1")`. El tercero es una mayúscula: en el archivo pone `pedidos`.',
      ],
      explicacion: [
        ['clientes = pd.read_csv("clientes_crm.csv", sep=";", encoding="latin-1")', '`encoding` va primero en la práctica: sin él, ni siquiera se abre. Con él y sin `sep`, se abre, pero en una sola columna.'],
        ['total = sum(clientes["pedidos"])', 'El nombre de la columna, letra a letra. `Pedidos` y `pedidos` son distintos.'],
        ['    if pedidos == mejor:', 'Esta parte ya estaba bien: solo cambiaba el nombre de la columna.'],
      ],
      errores: [
        'Abrir el archivo en Excel, quitar las tildes y volver a guardarlo: funciona hoy, pero mañana llegará otro igual, y has cambiado los nombres de tus clientes.',
        'Quedarse en el total: un solo cliente hace el **44,7 %** de los pedidos. Si se va la panadería, el negocio pierde casi la mitad. Eso es lo que hay que contar en la reunión.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      archivos: ['ventas_tiendas.csv'],
      contexto: 'Una cadena de ropa ve que las **devoluciones** se comen el margen. La directora de operaciones solo puede visitar unas pocas tiendas este mes y te pregunta a cuáles ir. Te pasa el archivo con las ventas y las devoluciones de cada una, en euros.',
      enunciado: 'Escribe el código entero, desde el `import`:\n• Carga `ventas_tiendas.csv` en `tiendas`. Fíjate en el separador.\n• Crea el DataFrame `informe`, con las columnas `ciudad` y `tasa`: qué porcentaje de sus ventas se devuelve, con un decimal. Muéstralo con `print`.\n• Calcula `tasa_cadena`: el porcentaje de devoluciones **de toda la cadena** (el total devuelto entre el total vendido), con un decimal.\n• Guarda en la lista `visitar` las ciudades con una tasa **mayor** que la de la cadena.',
      salida: `      ciudad  tasa
0  Barcelona   3.4
1     Madrid   7.0
2   Valencia   3.2
3    Sevilla   7.1
4     Bilbao   2.2
5   Zaragoza   5.2
Tasa de la cadena: 4.9 %
A visitar: ['Madrid', 'Sevilla', 'Zaragoza']`,
      solucion: `import pandas as pd

tiendas = pd.read_csv("ventas_tiendas.csv", sep=";")

tasas = []
for ventas, devoluciones in zip(tiendas["ventas"], tiendas["devoluciones"]):
    tasas.append(round(devoluciones / ventas * 100, 1))

informe = pd.DataFrame({"ciudad": tiendas["ciudad"], "tasa": tasas})
print(informe)

tasa_cadena = round(sum(tiendas["devoluciones"]) / sum(tiendas["ventas"]) * 100, 1)

visitar = []
for ciudad, tasa in zip(informe["ciudad"], informe["tasa"]):
    if tasa > tasa_cadena:
        visitar.append(ciudad)

print(f"Tasa de la cadena: {tasa_cadena} %")
print(f"A visitar: {visitar}")`,
      tambienValen: [
        `import pandas as pd
tiendas = pd.read_csv("ventas_tiendas.csv", sep=";")
filas = []
vendido = 0
devuelto = 0
for c, v, d in zip(tiendas["ciudad"], tiendas["ventas"], tiendas["devoluciones"]):
    filas.append([c, round(100 * d / v, 1)])
    vendido += v
    devuelto += d
informe = pd.DataFrame(filas, columns=["ciudad", "tasa"])
print(informe)
tasa_cadena = round(100 * devuelto / vendido, 1)
visitar = [c for c, t in filas if t > tasa_cadena]
print("Tasa de la cadena:", tasa_cadena, "%")
print("A visitar:", visitar)`,
      ],
      pruebas: [
        ['tiendas.shape == (6, 4)', '`tiendas` tendría que tener 6 filas y 4 columnas. Si solo hay una columna, falta el separador: `sep=";"`.'],
        ["list(informe.columns) == ['ciudad', 'tasa'] and informe.shape[0] == 6", '`informe` tendría que ser una tabla con las columnas `ciudad` y `tasa`, y una fila por tienda.'],
        ["list(informe['tasa']) == [3.4, 7.0, 3.2, 7.1, 2.2, 5.2]", 'Las tasas tendrían que ser 3.4, 7.0, 3.2, 7.1, 2.2 y 5.2: devoluciones entre ventas, por 100, con un decimal.'],
        ['tasa_cadena != 4.7', 'Has hecho la media de los seis porcentajes, y así una tienda pequeña cuenta igual que una grande. Suma **todas** las devoluciones y divídelas entre **todas** las ventas.'],
        ['tasa_cadena == 4.9', '`tasa_cadena` tendría que valer 4.9: 3950 € devueltos de 81 000 € vendidos.'],
        ["visitar == ['Madrid', 'Sevilla', 'Zaragoza']", '`visitar` tendría que tener las tres ciudades que pasan del 4.9 %: Madrid, Sevilla y Zaragoza.'],
        ["_con(tiendas=pd.DataFrame({'tienda': ['X', 'Y', 'Z'], 'ciudad': ['A', 'B', 'C'], 'ventas': [1000, 100, 100], 'devoluciones': [10, 10, 4]}))['visitar'] == ['B', 'C']", 'Con otras tiendas, la lista de visitas no es la correcta. ¿Todo se calcula a partir de `tiendas`, sin números ni ciudades escritos a mano?'],
      ],
      pistas: [
        'Por partes, y mirando cada una antes de seguir: cargar (comprueba el `shape`), una lista con las tasas, la tabla con las ciudades y las tasas, y al final la comparación.',
        'Recorre `zip(tiendas["ventas"], tiendas["devoluciones"])` y añade a una lista `round(d / v * 100, 1)`. La tabla: `pd.DataFrame({"ciudad": tiendas["ciudad"], "tasa": tasas})`. La de la cadena usa dos `sum()`: devoluciones entre ventas.',
      ],
      explicacion: [
        ['tiendas = pd.read_csv("ventas_tiendas.csv", sep=";")', 'Se ve en el archivo: los datos van separados por punto y coma.'],
        ['    tasas.append(round(devoluciones / ventas * 100, 1))', 'Una tasa por tienda, en el mismo orden que la tabla.'],
        ['informe = pd.DataFrame({"ciudad": tiendas["ciudad"], "tasa": tasas})', 'Una tabla nueva que mezcla una columna que ya existía y una lista tuya.'],
        ['tasa_cadena = round(sum(tiendas["devoluciones"]) / sum(tiendas["ventas"]) * 100, 1)', 'Total entre total. La media de los porcentajes daría 4.7, porque ignora que Madrid vende mucho más que Zaragoza.'],
        ['    if tasa > tasa_cadena:', 'Comparar con la propia cadena es más justo que con un número elegido a ojo.'],
      ],
      errores: [
        'Contestar solo con la lista de tres ciudades: no están al mismo nivel. Madrid y Sevilla pasan del 7 % y Zaragoza se queda en 5,2 %, casi en la media. Si solo hay tiempo para dos visitas, ya sabes cuáles.',
        'Elegir solo por porcentaje: Sevilla tiene la tasa más alta por muy poco, pero en Madrid se devuelven 1480 €, frente a 890 €. Reducirla allí **ahorra más dinero**.',
        'Dar por hecho que la culpa es de la tienda: puede ser una talla mal etiquetada o un producto que solo se vende allí. La visita es para averiguarlo.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      archivos: ['world_population.csv'],
      contexto: 'Una empresa de telefonía quiere abrir mercado en otro continente. En el comité hay dos bandos: unos dicen que vaya "donde **más crece** la población" y otros, "donde **más gente nueva** hay". Creen que es lo mismo. Tú tienes los datos de 216 países y territorios, de 1970 a 2022.',
      enunciado: 'Carga `world_population.csv` en `mundo` y:\n• Crea `habitantes(tabla, continente, columna)`, que devuelva la suma de esa columna en los países de ese continente (columna `Continent`).\n• Crea el DataFrame `informe`, con una fila por continente y las columnas `continente`, `millones_2022`, `nuevos` (millones de habitantes más que en 1970) y `crecimiento` ((2022 − 1970) / 1970 × 100). Los millones, sin decimales, con `round(numero)`; el crecimiento, con uno. Muéstralo con `print`.\n• Guarda en `mas_crece` el continente con mayor `crecimiento`, y en `mas_suma`, el que tiene más `nuevos`.\nLos datos están en `1970 Population` y `2022 Population`.',
      salida: `      continente  millones_2022  nuevos  crecimiento
0         Africa           1444    1079        295.8
1           Asia           4702    2590        122.6
2         Europe            744      86         13.0
3  North America            596     276         86.4
4        Oceania             45      25        131.4
5  South America            430     238        124.3
Más crece: Africa
Más habitantes suma: Asia`,
      codigoInicial: `import pandas as pd

continentes = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]

`,
      solucion: `import pandas as pd

continentes = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]

mundo = pd.read_csv("world_population.csv")

def habitantes(tabla, continente, columna):
    """Suma una columna de la tabla, solo en los países de un continente."""
    total = 0
    for cont, poblacion in zip(tabla["Continent"], tabla[columna]):
        if cont == continente:
            total += poblacion
    return total

filas = []
for continente in continentes:
    antes = habitantes(mundo, continente, "1970 Population")
    ahora = habitantes(mundo, continente, "2022 Population")
    millones = round(ahora / 1000000)
    nuevos = round((ahora - antes) / 1000000)
    crecimiento = round((ahora - antes) / antes * 100, 1)
    filas.append([continente, millones, nuevos, crecimiento])

informe = pd.DataFrame(filas, columns=["continente", "millones_2022", "nuevos", "crecimiento"])
print(informe)

for continente, nuevos, crecimiento in zip(informe["continente"], informe["nuevos"], informe["crecimiento"]):
    if crecimiento == max(informe["crecimiento"]):
        mas_crece = continente
    if nuevos == max(informe["nuevos"]):
        mas_suma = continente

print(f"Más crece: {mas_crece}")
print(f"Más habitantes suma: {mas_suma}")`,
      tambienValen: [
        `import pandas as pd
continentes = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]
mundo = pd.read_csv("world_population.csv")
def habitantes(tabla, continente, columna):
    return sum([p for c, p in zip(tabla["Continent"], tabla[columna]) if c == continente])
pob70 = [habitantes(mundo, c, "1970 Population") for c in continentes]
pob22 = [habitantes(mundo, c, "2022 Population") for c in continentes]
nuevos = [round((b - a) / 1e6) for a, b in zip(pob70, pob22)]
crec = [round(100 * (b - a) / a, 1) for a, b in zip(pob70, pob22)]
informe = pd.DataFrame({"continente": continentes, "millones_2022": [round(b / 1e6) for b in pob22], "nuevos": nuevos, "crecimiento": crec})
print(informe)
mas_crece = continentes[crec.index(max(crec))]
mas_suma = continentes[nuevos.index(max(nuevos))]
print("Más crece:", mas_crece)
print("Más habitantes suma:", mas_suma)`,
        `import pandas as pd
continentes = ["Africa", "Asia", "Europe", "North America", "Oceania", "South America"]
mundo = pd.read_csv("world_population.csv")
def habitantes(tabla, continente, columna):
    return tabla[tabla["Continent"] == continente][columna].sum()
filas = []
for c in continentes:
    a = habitantes(mundo, c, "1970 Population")
    b = habitantes(mundo, c, "2022 Population")
    filas.append([c, round(b / 1000000), round((b - a) / 1000000), round((b - a) / a * 100, 1)])
informe = pd.DataFrame(filas, columns=["continente", "millones_2022", "nuevos", "crecimiento"])
print(informe)
mas_crece = ""
mas_suma = ""
mayor_c = 0
mayor_n = 0
for f in filas:
    if f[3] > mayor_c:
        mayor_c = f[3]
        mas_crece = f[0]
    if f[2] > mayor_n:
        mayor_n = f[2]
        mas_suma = f[0]
print("Más crece:", mas_crece)
print("Más habitantes suma:", mas_suma)`,
      ],
      pruebas: [
        ['mundo.shape == (216, 17)', '`mundo` tendría que tener 216 filas y 17 columnas. Cárgalo con `pd.read_csv("world_population.csv")`.'],
        ["habitantes(mundo, 'Europe', '2022 Population') == 744025253", '`habitantes(mundo, "Europe", "2022 Population")` tendría que devolver 744025253: la suma de los países de Europa en 2022.'],
        ["habitantes(pd.DataFrame({'Continent': ['X', 'Y', 'X'], 'n': [1, 10, 5]}), 'X', 'n') == 6", 'Con otra tabla y otra columna, `habitantes` no suma bien. ¿Usa los tres datos que recibe (`tabla`, `continente` y `columna`), en lugar de `mundo` o de un nombre fijo?'],
        ["list(informe.columns) == ['continente', 'millones_2022', 'nuevos', 'crecimiento'] and informe.shape[0] == 6", '`informe` tendría que tener 6 filas y las columnas `continente`, `millones_2022`, `nuevos` y `crecimiento`, en ese orden.'],
        ["list(informe['millones_2022']) == [1444, 4702, 744, 596, 45, 430] and list(informe['nuevos']) == [1079, 2590, 86, 276, 25, 238]", 'Los millones no cuadran. Divide entre 1000000 y redondea **al final**: `round((ahora - antes) / 1000000)`.'],
        ["list(informe['crecimiento']) == [295.8, 122.6, 13.0, 86.4, 131.4, 124.3]", 'El `crecimiento` no cuadra. Se divide entre la población de **1970**, que es el punto de partida, y se calcula con los habitantes, no con los millones ya redondeados.'],
        ["mas_crece == 'Africa' and mas_suma == 'Asia'", '`mas_crece` tendría que ser `Africa` (295.8 %) y `mas_suma`, `Asia` (2590 millones más).'],
      ],
      pistas: [
        'Empieza por la función y pruébala con un solo continente. Cuando funcione, el informe es un bucle por `continentes` que prepara **una fila** en cada vuelta, y una lista de listas que se convierte en tabla.',
        'En la función, un `for` con `zip(tabla["Continent"], tabla[columna])` y un `if`. En el bucle, `antes` y `ahora` salen de llamarla dos veces, y `filas.append([continente, …])`. Para el ganador, compara cada fila con `max(informe["crecimiento"])`.',
      ],
      explicacion: [
        ['def habitantes(tabla, continente, columna):', 'Sirve para cualquier año y continente. Sin ella, repetirías el mismo bucle doce veces.'],
        ['    for cont, poblacion in zip(tabla["Continent"], tabla[columna]):', '`columna` va sin comillas: es la variable que trae el nombre.'],
        ['    crecimiento = round((ahora - antes) / antes * 100, 1)', 'Cuánto ha aumentado, comparado con lo que había al principio.'],
        ['    filas.append([continente, millones, nuevos, crecimiento])', 'Una lista por continente: será una fila de la tabla.'],
        ['    if crecimiento == max(informe["crecimiento"]):', '`max()` da el valor más alto. La vuelta en la que coincide te dice de quién es.'],
      ],
      errores: [
        'Presentar un solo ganador: los dos bandos tienen parte de razón. África es la que más crece (casi se ha multiplicado por 4) y Asia la que más gente suma, porque ya partía de más de 2000 millones.',
        'Dejarse llevar por el porcentaje: Oceanía crece más que Asia (131 % frente a 123 %), pero son 25 millones de personas nuevas frente a 2590. Un porcentaje grande sobre un número pequeño sigue siendo poco.',
        'Decidir solo con la población: para vender teléfonos hacen falta también los ingresos, la cobertura y la competencia. Este informe dice **dónde mirar**, no dónde abrir.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`import pandas as pd`, siempre en la primera línea.',
      '**Serie** = una columna. **DataFrame** = la tabla. **Índice** = las etiquetas de las filas.',
      'Datos por columnas → **diccionario**. Datos por filas → **lista de listas** + `columns=[…]`.',
      '`pd.read_csv("x.csv")` espera comas. Si no, `sep=";"`. Si fallan las tildes, `encoding="latin-1"`.',
      'Recién cargada: `df.shape`, `df.columns` y `df.head()`. ¿Una sola columna? Es el separador.',
      '`shape[0]` = filas, `shape[1]` = columnas. `shape` y `columns` van **sin** paréntesis.',
      '`df["ventas"]` es una columna: se recorre, se suma con `sum()` y se junta con `zip()`.',
      'Un dato que falta es `None` **en su sitio**. En la tabla se ve como `NaN`.',
    ],
    codigo: `import pandas as pd

# Por columnas: un diccionario
ventas = pd.DataFrame({"tienda": ["T1", "T2"], "importe": [90, 75]})

# Por filas: una lista de listas
ventas = pd.DataFrame([["T1", 90], ["T2", 75]], columns=["tienda", "importe"])

print(ventas.shape)            # (2, 2)
print(list(ventas.columns))    # ['tienda', 'importe']
print(sum(ventas["importe"]))  # 165

# Desde un archivo
# ventas = pd.read_csv("ventas.csv", sep=";", encoding="latin-1")
ventas.head()`,
  },

  test: [
    {
      pregunta: 'Una API te devuelve los pedidos de uno en uno: `["P1", 30]`, `["P2", 45]`… ¿Cómo los conviertes en una tabla con nombres?',
      opciones: [
        '`pd.DataFrame(pedidos, columns=["id", "importe"])`, con todos dentro de una lista',
        '`pd.Series(pedidos)`',
        '`pd.DataFrame(pedidos)`: los nombres los pone pandas mirando los datos',
        '`pd.read_csv(pedidos)`',
      ],
      correcta: 0,
      explicacion: 'Cada pedido es una **fila**, así que es una lista de listas y los nombres van en `columns`. Sin ellos, las columnas se llamarían 0 y 1. `read_csv` es para archivos.',
    },
    {
      pregunta: 'Cargas un archivo de 3000 clientes, no sale ningún error y `df.shape` da `(3000, 1)`. ¿Qué es lo más probable?',
      opciones: [
        'Que el separador no es la coma: falta indicarlo con `sep`',
        'Que el archivo solo tiene los nombres de los clientes',
        'Que `shape` da primero las columnas',
        'Que hay que usar `df.shape()`, con paréntesis',
      ],
      correcta: 0,
      explicacion: 'Una sola columna suele ser la línea entera sin partir. Mira `df.columns`: si sale algo como `nombre;ciudad;edad`, ya sabes que es el punto y coma.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

visitas = pd.Series({"lunes": 80, "martes": 95, "miércoles": 60})
print(visitas["martes"])`,
      opciones: ['`95`', '`martes`', '`1`', 'Un error: las Series se leen por posición'],
      correcta: 0,
      explicacion: 'Al crear la Serie con un diccionario, las claves pasan a ser las **etiquetas**, y con la etiqueta se saca el dato.',
    },
    {
      pregunta: 'Tienes 5 tiendas, pero solo 4 han mandado sus ventas. Falta la **segunda**. ¿Qué lista pones en la columna `ventas`?',
      opciones: [
        '`[90, None, 75, 60, 82]`',
        '`[90, 75, 60, 82]`',
        '`[90, 75, 60, 82, None]`',
        '`[90, 0, 75, 60, 82]`',
      ],
      correcta: 0,
      explicacion: 'El hueco va en su sitio. Con 4 datos sale un error; con el `None` al final, cada venta pasa a la tienda anterior; y un 0 diría que no ha vendido nada, que no es lo mismo que no saberlo.',
    },
    {
      pregunta: 'En un diccionario solo hay datos de `pais` y `poblacion`. ¿Qué hace `pd.DataFrame(datos, columns=["pais", "poblacion", "superficie"])`?',
      opciones: [
        'Crea la tabla con una columna `superficie` llena de `NaN`',
        'Da un error, porque no hay datos de `superficie`',
        'Crea la tabla sin la columna `superficie`',
        'Pone un 0 en toda la columna `superficie`',
      ],
      correcta: 0,
      explicacion: '`NaN` es la marca de "aquí falta un dato". No hay error, así que una errata en un nombre de `columns` también te deja una columna vacía: por eso se mira la tabla después de crearla.',
    },
  ],
};
