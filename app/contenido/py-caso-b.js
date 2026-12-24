// Caso real PY-B · Ofertas de LinkedIn
// El hilo del caso: una academia va a gastarse el presupuesto en un curso de IA porque "el 87 % de los anuncios la pide".
// Revisar el archivo → un anuncio, una fila → el ranking que sostiene el titular → anuncios donde no puede ser (un cajero de banco)
// → la prueba: el archivo busca letras, no palabras → contar bien en los títulos → qué se pide de verdad → qué se pide a quien empieza
// → qué pasa si falla una empresa → qué decirle a la directora.
// Datos reales: linkedin.csv (LinkedIn Tech Jobs, ODbL). ofertas_unicas.csv es exactamente lo que guarda la solución del paso 2
// (py notas/hacer_datos_py_caso_b.py). La academia, la directora y su presupuesto son inventados.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn'],
  aviso: 'Los anuncios son **reales**: 811 ofertas de LinkedIn de 11 empresas de la **India**. La academia, su directora y su presupuesto son **inventados**. Las conclusiones valen para este archivo, no para el mercado de aquí.',

  paraQue: 'Trabajas en una **academia online** que prepara a gente de la India para su **primer empleo**. Hay dinero para un solo curso nuevo: 60.000 €. La directora ha visto un archivo con ofertas de LinkedIn y ya lo tiene claro: "**El 87 % de los anuncios pide IA**. Hacemos un curso de IA". Antes de firmar, te pasa el archivo.',

  encargo: {
    quien: 'la **directora de la academia**, que reserva a los profesores esta semana.',
    pide: 'saber **qué piden de verdad** los anuncios a quien busca su primer trabajo.',
    decision: 'a qué **curso** van los 60.000 €. Solo hay para uno.',
  },

  explicacion: {
    bullets: [
      '**1. Revisa el archivo** (pasos 1 y 2): parece perfecto, y hay anuncios repetidos.',
      '**2. Repite la cuenta del titular** (paso 3): de dónde sale ese 87 %.',
      '**3. Busca un caso imposible** (paso 4): ¿piden IA para ser cajero de un banco?',
      '**4. Demuestra el fallo** (pasos 5 y 6): el archivo busca **letras**, no palabras.',
      '**5. Cuenta de otra forma** (pasos 7 y 8): con el nombre del puesto, y solo para quien empieza.',
      '**6. Decide** (pasos 9 y 10): qué pasa si falla una empresa y qué le dices a la directora.',
      '**La regla de todo el caso:** antes de usar una columna, pregúntate **cómo se ha rellenado**.',
    ],
    operadoresTitulo: 'Qué guarda cada columna que vas a usar',
    operadoresColumnas: ['Columna', 'Qué es', 'Valores'],
    operadores: [
      { op: 'Company_Name', significa: 'La empresa que publica el anuncio.', ejemplo: 'LTIMindtree' },
      { op: 'Designation', significa: 'El **nombre del puesto**, tal como lo escribió la empresa.', ejemplo: 'Java Developer' },
      { op: 'Location', significa: 'La zona de la India.', ejemplo: 'Telangana' },
      { op: 'Total_applicants', significa: 'Cuántas **solicitudes** tenía el día en que se copió.', ejemplo: '0 a 196' },
      { op: 'Involvement', significa: 'La experiencia que piden. `Entry level` es para **empezar**.', ejemplo: 'Entry level' },
      { op: 'PYTHON … ML', significa: 'Las 31 últimas columnas, una por **herramienta**: 1 si dicen que la pide y 0 si no.', ejemplo: '1, 0' },
      { op: 'AI', significa: 'Inteligencia artificial, en inglés. `ML` es machine learning.', ejemplo: '1, 0' },
      { op: 'UI', significa: 'El diseño de pantallas: botones, menús…', ejemplo: '1, 0' },
    ],
    ejemplos: [
      {
        titulo: '¿Buscas letras o palabras?',
        codigo: `productos = ["Sal fina", "Salmón ahumado", "Pan sin sal", "Ensalada César"]

letras = []
palabras = []
for producto in productos:
    texto = producto.lower()
    if "sal" in texto:
        letras.append(producto)
    if "sal" in texto.split():
        palabras.append(producto)

print("Con las letras:", letras)
print("Con la palabra:", palabras)`,
        comentarios: [
          '`"sal" in texto` pregunta si esas **letras** salen seguidas en algún sitio. En "salmón" y en "ensalada" también salen.',
          '`texto.split()` corta el texto por los espacios y hace una **lista de palabras**.',
          '`"sal" in lista` pregunta si hay un elemento **exactamente** igual. Es la misma palabra, `in`, y otra pregunta.',
        ],
        minireto: {
          pregunta: 'Añade `"Mezcla de sal/pimienta"` a la lista. ¿La encuentra la segunda forma?',
          respuesta: 'No: `split()` solo corta por los espacios, y la palabra que queda es `"sal/pimienta"`. Antes hay que cambiar la barra: `texto.replace("/", " ").split()`.',
        },
      },
      {
        titulo: 'Repetidos en todo menos en una columna',
        codigo: `import pandas as pd

# Una inmobiliaria: el mismo piso, anunciado dos veces
pisos = pd.DataFrame({
    "calle": ["Mar 3", "Sol 8", "Mar 3", "Luna 1"],
    "precio": [900, 750, 900, 820],
    "visitas": [12, 30, 45, 8]
})
print("Idénticos:", pisos.duplicated().sum())
print("Iguales sin mirar las visitas:", pisos.duplicated(subset=["calle", "precio"]).sum())

pisos = pisos.sort_values("visitas", ascending=False)
pisos = pisos.drop_duplicates(subset=["calle", "precio"])
print(pisos)`,
        comentarios: [
          'Las visitas cambian cada día, así que dos copias del mismo anuncio **nunca** son idénticas.',
          '`subset` dice en qué columnas hay que fijarse. Lo demás no cuenta.',
          '`drop_duplicates` se queda con la **primera** de cada grupo. Por eso se ordena antes: así se queda la que tiene más visitas.',
        ],
        minireto: {
          pregunta: 'Quita la línea de `sort_values`. ¿Cuántas visitas tiene ahora el piso de Mar 3?',
          respuesta: '12, en vez de 45: se queda la que salía antes en la tabla. No hay ningún error, solo un dato peor.',
        },
      },
      {
        titulo: 'apply: tu función, en cada casilla de una columna',
        codigo: `import pandas as pd

claves = {"taxi": "Transporte", "metro": "Transporte", "cena": "Comida"}

def tipo_gasto(concepto):
    concepto = concepto.lower()
    for clave in claves:
        if clave in concepto:
            return claves[clave]
    return "Otros"

gastos = pd.DataFrame({
    "concepto": ["Taxi aeropuerto", "Cena con cliente", "Bono METRO", "Hotel"],
    "euros": [32, 58, 12, 140]
})
gastos["tipo"] = gastos["concepto"].apply(tipo_gasto)
print(gastos)
print(gastos.groupby("tipo")["euros"].sum())`,
        comentarios: [
          'La función trabaja con **un solo** texto. Recorre el diccionario y, en cuanto encuentra una clave, devuelve su valor.',
          'El `return "Otros"` va **fuera** del bucle: solo se llega si no ha aparecido ninguna clave.',
          '`.apply(tipo_gasto)` pasa la función por cada casilla. Va **sin paréntesis**: le das la función, no la usas tú.',
        ],
        minireto: {
          pregunta: 'Mete `return "Otros"` dentro del `for`, a la altura del `if`. ¿Qué le pasa a la cena?',
          respuesta: 'Pasa a "Otros", y el metro también: la función acaba en la primera vuelta, después de mirar solo "taxi".',
        },
      },
    ],
    erroresTipicos: [
      'Dar un archivo por bueno porque no tiene huecos ni filas idénticas. Eso dice que está **lleno**, no que sea verdad.',
      'Buscar una palabra corta con `in` o con `str.contains`: `"ai"` también está en "Jaipur", en "retail" y en "email".',
      'Contar solo lo que tiene columna. Lo que nadie apuntó **no se ve**, y puede ser lo más importante.',
      'Leer "muchas solicitudes" como "muchos puestos". Es al revés: es **competencia** para quien busca.',
    ],
  },

  ejercicios: [
    {
      id: 'e1', nivel: 3, tipo: 'escribir', titulo: 'Un archivo sospechosamente limpio',
      contexto: 'La directora te lo ha dicho al pasártelo: "Está perfecto, ya lo hemos mirado: ni un hueco, ni una fila repetida". Es verdad. Pero las solicitudes cambian cada hora, así que un anuncio copiado **dos veces** no sale como repetido. Y nadie ha mirado cuántas empresas hay detrás.',
      enunciado: 'El archivo ya está leído en `df`. Solo se cuenta, no se arregla nada:\n• `identicas`: cuántas filas repiten otra anterior, idéntica\n• `huecos`: cuántas casillas vacías hay en **toda** la tabla\n• `repetidos`: cuántas filas repiten otra anterior en todo **menos** en `Total_applicants`\n• `empresas`: cuántos anuncios tiene cada `Company_Name`, de más a menos. Muestra las 5 primeras.\n• `pct_cinco`: qué porcentaje de los anuncios es de esas cinco, con un decimal\nMuéstralo como en la salida.',
      archivos: ['linkedin.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("linkedin.csv")
`,
      salida: `Filas y columnas: (811, 41)
Filas idénticas: 0 · Huecos: 0
Repetidos, sin mirar las solicitudes: 105
Company_Name
IDESLABS PRIVATE LIMITED    265
LTIMindtree                 187
Uplers                      122
Wipro                       102
ACURA SOLUTIONS LTD          97
Name: count, dtype: int64
Entre las cinco: 95.3 %`,
      solucion: `import pandas as pd

df = pd.read_csv("linkedin.csv")

print("Filas y columnas:", df.shape)

identicas = df.duplicated().sum()
huecos = df.isnull().sum().sum()
print("Filas idénticas:", identicas, "· Huecos:", huecos)

otras = list(df.columns)
otras.remove("Total_applicants")
repetidos = df.duplicated(subset=otras).sum()
print("Repetidos, sin mirar las solicitudes:", repetidos)

empresas = df["Company_Name"].value_counts()
print(empresas.head(5))
pct_cinco = round(empresas.head(5).sum() / df.shape[0] * 100, 1)
print("Entre las cinco:", pct_cinco, "%")`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("linkedin.csv")
print("Filas y columnas:", df.shape)
identicas = len(df) - len(df.drop_duplicates())
huecos = df.isna().sum().sum()
print(f"Filas idénticas: {identicas} · Huecos: {huecos}")
repetidos = df.drop(columns="Total_applicants").duplicated().sum()
print(f"Repetidos, sin mirar las solicitudes: {repetidos}")
empresas = df.groupby("Company_Name")["Designation"].count().sort_values(ascending=False)
print(empresas.head(5))
pct_cinco = round(sum(empresas.iloc[:5]) / len(df) * 100, 1)
print(f"Entre las cinco: {pct_cinco} %")`,
      ],
      compararSalida: false,
      pruebas: [
        ['df.shape == (811, 41)', '`df` tendría que seguir con sus 811 filas y 41 columnas. En este paso solo se cuenta: no borres nada.'],
        ['identicas == 0', '`identicas` tendría que valer 0: `df.duplicated().sum()`, sin decirle ninguna columna.'],
        ["hasattr(huecos, 'index') == False", '`huecos` tiene que ser **un** número, y te sale uno por columna. El primer `.sum()` suma cada columna; añade otro para sumarlas todas: `df.isnull().sum().sum()`.'],
        ['huecos == 0', '`huecos` tendría que valer 0: `df.isnull().sum().sum()`.'],
        ["globals().get('otras', 1) is not None", '`otras` se ha quedado vacía (`None`): `remove` cambia la lista y **no devuelve nada**. Primero `otras = list(df.columns)` y, en otra línea, `otras.remove("Total_applicants")`.'],
        ['repetidos != 0', 'En `repetidos` te sale 0 porque sigue contando la columna de las solicitudes. Dile en qué columnas fijarse con `subset`: todas menos `Total_applicants`.'],
        ['repetidos == 105', '`repetidos` tendría que valer 105. En `subset` van las otras 40 columnas: haz una lista con todas y quítale `Total_applicants`.'],
        ["len(empresas) == 11 and int(empresas.iloc[0]) == 265", '`empresas` tendría que tener las 11 empresas, de más a menos, con 265 anuncios en la primera: `df["Company_Name"].value_counts()`. El `head(5)`, solo al mostrarlas.'],
        ['pct_cinco == 95.3', '`pct_cinco` tendría que valer 95.3: los anuncios de las cinco primeras, entre los 811, por 100.'],
      ],
      pistas: [
        'Son tres maneras de preguntar "¿hay algo raro?". Para la tercera, mira el segundo ejemplo de «El caso»: hay que decir en qué columnas te fijas. Son 40, así que no las escribas: sácalas de `df.columns`.',
        '`otras = list(df.columns)` y `otras.remove("Total_applicants")`. Después, `df.duplicated(subset=otras).sum()`. Las empresas: `df["Company_Name"].value_counts()`, y su `.head(5).sum()` entre `df.shape[0]`.',
      ],
      explicacion: [
        ['identicas = df.duplicated().sum()', 'Cero. Aquí es donde se paró todo el mundo.'],
        ['huecos = df.isnull().sum().sum()', 'Dos sumas: una por columna y otra de todas. También cero.'],
        ['otras.remove("Total_applicants")', 'De la lista de 41 nombres se quita uno. Con `remove` no hace falta escribir los otros 40.'],
        ['repetidos = df.duplicated(subset=otras).sum()', '**105** anuncios son iguales a otro en empresa, puesto, zona y herramientas. Solo cambian las solicitudes.'],
        ['pct_cinco = round(empresas.head(5).sum() / df.shape[0] * 100, 1)', '**Lo que te llevas:** cinco empresas publican el **95,3 %** de los anuncios. Esto no es "el mercado": es lo que buscan cinco empresas. Dilo siempre junto a cualquier porcentaje.'],
      ],
      errores: [
        'Quedarte tranquilo con los dos ceros. Un archivo sin huecos también puede estar lleno de datos falsos, y es justo lo que vas a encontrar.',
        'Quitar los repetidos mirando solo empresa y puesto: `Java Developer` en Delhi y en Karnataka son dos anuncios distintos.',
      ],
    },
    {
      id: 'e2', nivel: 2, tipo: 'huecos', titulo: 'Un anuncio, una fila',
      contexto: 'Si un anuncio se copia cuatro veces, sus herramientas cuentan por cuatro. Hay que dejar **una fila por anuncio**. ¿Con cuál de las copias te quedas? Con la que tiene más solicitudes, que es la más completa.',
      enunciado: 'Completa el programa: prepara la lista de columnas, ordena para que la mejor copia quede la primera, quita las demás y guarda el resultado en un archivo nuevo.',
      archivos: ['linkedin.csv'],
      plantilla: `import pandas as pd

df = pd.read_csv("linkedin.csv")

# Todas las columnas menos las solicitudes
otras = list(df.columns)
otras.[[remove]]("Total_applicants")

# La copia con más solicitudes, arriba: es la que se queda
df = df.sort_values("Total_applicants", ascending=[[False]])
df = df.drop_duplicates([[subset]]=otras)
df = df.sort_index()  # vuelve al orden del archivo

print("Anuncios:", df.shape[0])
print("Quedan repetidos:", df.duplicated(subset=otras).sum())
print(df["Company_Name"].value_counts().head(3))
df.[[to_csv]]("ofertas_unicas.csv", index=False)`,
      solucion: `import pandas as pd

df = pd.read_csv("linkedin.csv")

# Todas las columnas menos las solicitudes
otras = list(df.columns)
otras.remove("Total_applicants")

# La copia con más solicitudes, arriba: es la que se queda
df = df.sort_values("Total_applicants", ascending=False)
df = df.drop_duplicates(subset=otras)
df = df.sort_index()  # vuelve al orden del archivo

print("Anuncios:", df.shape[0])
print("Quedan repetidos:", df.duplicated(subset=otras).sum())
print(df["Company_Name"].value_counts().head(3))
df.to_csv("ofertas_unicas.csv", index=False)`,
      salida: `Anuncios: 706
Quedan repetidos: 0
Company_Name
IDESLABS PRIVATE LIMITED    223
LTIMindtree                 163
Uplers                      114
Name: count, dtype: int64`,
      pistas: [
        'El primer hueco quita un elemento de una lista. El segundo es `True` o `False`: ¿qué tiene que quedar arriba? El tercero dice en qué columnas fijarse, y el último guarda un archivo.',
        'Van, por orden: el contrario de `append`, el valor que ordena de **más a menos**, el nombre del dato que viste en el paso 1 (`sub…`) y la función que escribe un CSV (`to_…`).',
      ],
      explicacion: [
        ['otras.remove("Total_applicants")', '`remove` busca ese valor en la lista y lo quita. Cambia la propia lista, así que va sin `otras =` delante.'],
        ['df = df.sort_values("Total_applicants", ascending=False)', '`drop_duplicates` se queda con la **primera** que encuentra. Ordenar antes es elegir cuál.'],
        ['df = df.drop_duplicates(subset=otras)', 'De 811 filas a **706**.'],
        ['df = df.sort_index()', 'Cada fila conserva su número de antes. Al ordenar por él, vuelven a su sitio.'],
        ['df.to_csv("ofertas_unicas.csv", index=False)', '**Lo que te llevas:** no se ha perdido ningún anuncio distinto. A partir de aquí, cada paso empieza leyendo este archivo.'],
      ],
      errores: [
        'Poner `True` en el orden: te quedarías con la copia que tiene **menos** solicitudes, y muchos anuncios parecerían vacíos.',
        'Decir que eran un error seguro. Podrían ser dos plazas iguales. Para saber **qué se pide** se cuentan una vez; para saber cuántas plazas hay, habría que preguntar.',
      ],
    },
    {
      id: 'e3', nivel: 3, tipo: 'escribir', titulo: 'La cuenta de la directora',
      contexto: 'Antes de discutir un dato, **repítelo**. Si no te sale lo mismo, ya sabes dónde mirar, y si te sale, la discusión es otra. El 87 % se calculó con las 811 filas. Hazlo con los 706 anuncios y pon todas las herramientas en fila.',
      enunciado: 'La lista `herramientas` ya tiene los nombres de las 31 columnas.\n• `pct`: qué porcentaje de los anuncios pide **cada** herramienta, con un decimal, de más a menos\n• `top`: las 8 primeras. Muéstralas.\n• `puesto_python`: en qué puesto de `pct` queda `PYTHON`, contando desde 1\n• Dibuja `top` en **barras tumbadas** (`plt.barh`). Llama a los ejes `% de anuncios` (abajo) y `Herramienta` (a la izquierda). El título, el que tú quieras.',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
`,
      salida: `AI       85.7
UI       81.0
EXCEL    27.6
SQL      24.5
JAVA     22.2
ML       19.5
SCALA    16.1
HTML     12.0
dtype: float64
Python queda en el puesto 10`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])

pct = (df[herramientas].mean() * 100).round(1)
pct = pct.sort_values(ascending=False)
top = pct.head(8)
print(top)

puesto_python = list(pct.index).index("PYTHON") + 1
print("Python queda en el puesto", puesto_python)

plt.figure(figsize=(8, 4))
plt.barh(top.index, top, color="steelblue")
plt.title("IA y diseño de pantallas, en casi todos los anuncios. ¿Seguro?")
plt.xlabel("% de anuncios")
plt.ylabel("Herramienta")
plt.tight_layout()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
import seaborn as sns
cuentas = {}
for h in herramientas:
    cuentas[h] = round(df[h].sum() / len(df) * 100, 1)
pct = pd.Series(cuentas).sort_values(ascending=False)
top = pct[:8]
print(top)
puesto_python = 1
for nombre in pct.index:
    if nombre == "PYTHON":
        break
    puesto_python += 1
print("Python queda en el puesto", puesto_python)
sns.barplot(x=top.values, y=top.index)
plt.title("Lo que dicen las columnas")
plt.xlabel("% de anuncios")
plt.ylabel("Herramienta")
plt.show()`,
      ],
      pruebas: [
        ['len(pct) == 31', '`pct` tendría que tener las 31 herramientas. El `head(8)` se guarda aparte, en `top`.'],
        ["float(pct['AI']) != 0.9", 'Es un porcentaje: multiplica por 100 **antes** de redondear.'],
        ["float(pct['AI']) == 85.7 and float(pct['SQL']) == 24.5", 'En `pct`, `AI` tendría que valer 85.7, y `SQL`, 24.5. La media de una columna de unos y ceros es la parte de unos: `df[herramientas].mean() * 100`.'],
        ["list(top.index) == ['AI', 'UI', 'EXCEL', 'SQL', 'JAVA', 'ML', 'SCALA', 'HTML']", '`top` tendría que tener las 8 más pedidas, con `AI` la primera. ¿Has guardado el resultado de `sort_values(ascending=False)`?'],
        ['puesto_python != 9', 'Las listas cuentan desde 0, y los puestos, desde 1: súmale uno.'],
        ['puesto_python == 10', '`puesto_python` tendría que valer 10: el sitio de `"PYTHON"` en `list(pct.index)`, más uno.'],
      ],
      pistas: [
        'No hace falta un bucle: si le pides la media a varias columnas a la vez, sale una por columna. Para el puesto de Python, acuérdate de que una lista sabe decirte en qué posición está un elemento.',
        '`(df[herramientas].mean() * 100).round(1)`, y después `sort_values(ascending=False)`, guardándolo. El puesto: `list(pct.index).index("PYTHON") + 1`. El gráfico: `plt.barh(top.index, top)`.',
      ],
      explicacion: [
        ['pct = (df[herramientas].mean() * 100).round(1)', 'Con una lista de columnas, la media sale para cada una. Son 31 porcentajes en una línea.'],
        ['top = pct.head(8)', 'La IA, en el **85,7 %**. La cuenta de la directora era correcta, y sin repetidos casi no cambia.'],
        ['puesto_python = list(pct.index).index("PYTHON") + 1', '`index` da la posición empezando en 0, por eso se suma 1. Python es el **décimo**.'],
        ['plt.barh(top.index, top, color="steelblue")', '**Lo que te llevas:** el dibujo es raro. Dos barras enormes y las demás pequeñas. ¿De verdad siete de cada diez anuncios buscan a alguien que sepa de IA **y** de diseño de pantallas? Cuando un resultado sorprende tanto, primero se duda del dato.'],
      ],
      errores: [
        'Dar la cuenta por buena porque has llegado al mismo número. Has comprobado que la **suma** está bien, no que los unos y los ceros digan la verdad.',
        'Callarte que te extraña. "Me sale lo mismo, pero no me lo creo, y voy a comprobarlo" es una respuesta profesional.',
      ],
    },
    {
      id: 'e4', nivel: 4, tipo: 'escribir', titulo: '¿IA para ser cajero?',
      contexto: 'La mejor manera de probar una columna es buscar un caso en el que **ya sabes la respuesta**. En el archivo hay anuncios de banca: directores de oficina, comerciales, cajeros (en inglés, teller). A un cajero no le piden inteligencia artificial. ¿Qué dice el archivo?',
      enunciado: '• Guarda en `banca` los anuncios con `Bank`, `Branch` (oficina) o `Teller` (cajero) en `Designation`.\n• `ia_banca`: qué porcentaje de ellos pide `AI`, con un decimal\n• Crea la función `piden(fila)`, que **devuelva la lista** de herramientas que tienen un 1 en esa fila.\n• `cajero`: la fila del anuncio de `Teller` con más solicitudes\n• `estrella`: la fila del anuncio con más solicitudes de **todo** el archivo\nDe esas dos filas, muestra el puesto y lo que piden.',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
puesto = df["Designation"]
`,
      salida: `Banca: 26 anuncios · piden IA: 88.5 %
Teller Authorizer → ['AI']
Node JS → ['JAVA', 'JAVASCRIPT', 'AI', 'UI']`,
      solucion: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
puesto = df["Designation"]

banca = df[puesto.str.contains("Bank") | puesto.str.contains("Branch") | puesto.str.contains("Teller")]
ia_banca = round(banca["AI"].mean() * 100, 1)
print("Banca:", banca.shape[0], "anuncios · piden IA:", ia_banca, "%")

def piden(fila):
    """Devuelve la lista de herramientas que tienen un 1 en esa fila."""
    lista = []
    for herramienta in herramientas:
        if fila[herramienta] == 1:
            lista.append(herramienta)
    return lista

cajeros = df[puesto.str.contains("Teller")]
cajero = cajeros.loc[cajeros["Total_applicants"].idxmax()]
print(cajero["Designation"], "→", piden(cajero))

estrella = df.loc[df["Total_applicants"].idxmax()]
print(estrella["Designation"], "→", piden(estrella))`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
puesto = df["Designation"]
banca = df[puesto.str.contains("Bank|Branch|Teller")]
ia_banca = round(banca["AI"].sum() / len(banca) * 100, 1)
print(f"Banca: {len(banca)} anuncios · piden IA: {ia_banca} %")
def piden(fila):
    solo = fila[herramientas]
    return list(solo[solo == 1].index)
orden = df.sort_values("Total_applicants", ascending=False)
cajero = orden[orden["Designation"].str.contains("Teller")].iloc[0]
estrella = orden.iloc[0]
for fila in [cajero, estrella]:
    print(fila["Designation"], "→", piden(fila))`,
      ],
      pruebas: [
        ['banca.shape[0] != 0', '`banca` está vacía: con `&` pides un puesto que lleve las **tres** palabras a la vez. Basta con una: el símbolo es `|`.'],
        ['banca.shape[0] == 26', '`banca` tendría que tener 26 anuncios: los que llevan `Bank`, `Branch` o `Teller` en el puesto, con la primera en mayúscula.'],
        ['ia_banca == 88.5', '`ia_banca` tendría que valer 88.5: la media de la columna `AI` de `banca`, por 100 y con un decimal.'],
        ["piden(df.loc[0]) is not None", '`piden` no devuelve nada: le falta el `return`. Con `print` se ve, pero no se puede guardar.'],
        ["type(piden(df.loc[0])).__name__ == 'list'", '`piden` tiene que devolver una **lista**: empieza con `lista = []`, añade con `append` y acaba con `return lista`.'],
        ["all(list(piden(df.loc[i])) == [h for h in herramientas if df.loc[i, h] == 1] for i in [0, 100, 300, 600])", '`piden` no da lo que toca con otras filas. Dentro usa `fila`, lo que recibe, y pon el `return` **fuera** del bucle: si no, acaba en la primera vuelta.'],
        ["cajero['Designation'] == 'Teller Authorizer' and int(cajero['Total_applicants']) == 3", '`cajero` tendría que ser la fila del `Teller Authorizer` que tiene 3 solicitudes: la del `idxmax()` entre los anuncios de `Teller`.'],
        ["estrella['Designation'] == 'Node JS' and int(estrella['Total_applicants']) == 196", '`estrella` tendría que ser el anuncio de `Node JS`, con 196 solicitudes: `df.loc[df["Total_applicants"].idxmax()]`.'],
      ],
      pistas: [
        'Una fila se usa como un diccionario: `fila["AI"]` te da su 1 o su 0. La función recorre los nombres de las herramientas y apunta los que tengan un 1.',
        'El filtro: `puesto.str.contains("Bank") | puesto.str.contains("Branch") | …`. La función: `for herramienta in herramientas:` y dentro, `if fila[herramienta] == 1:`. Las filas: `tabla.loc[tabla["Total_applicants"].idxmax()]`.',
      ],
      explicacion: [
        ['banca = df[puesto.str.contains("Bank") | puesto.str.contains("Branch") | puesto.str.contains("Teller")]', 'Tres condiciones unidas con "o". Son 26 anuncios.'],
        ['ia_banca = round(banca["AI"].mean() * 100, 1)', 'Según el archivo, el **88,5 %** de los puestos de banca pide IA. Más que la media.'],
        ['        if fila[herramienta] == 1:', '`herramienta` va sin comillas: es la variable del bucle, y cambia en cada vuelta.'],
        ['cajero = cajeros.loc[cajeros["Total_applicants"].idxmax()]', 'A un cajero de banco le piden **una sola cosa**: inteligencia artificial. No puede ser.'],
        ['estrella = df.loc[df["Total_applicants"].idxmax()]', '**Lo que te llevas:** el anuncio con más solicitudes es de `Node JS`, que se programa en JavaScript. El archivo dice que pide **Java**, que es otro lenguaje, y su columna `NODEJS` tiene un 0. Todo apunta a que no falla una columna, sino la **forma de rellenarlas**.'],
      ],
      errores: [
        'Pensar "será que los bancos están muy modernos". Puede pasar en un anuncio. En casi todos los de cajero, comercial y director de oficina, no.',
        'Tirar el archivo entero a la basura. El puesto, la empresa o las solicitudes no tienen este problema. Hay que averiguar **qué** parte falla.',
      ],
    },
    {
      id: 'e5', nivel: 5, tipo: 'escribir', titulo: 'El nombre dentro del nombre',
      contexto: 'Tienes una sospecha. El anuncio de Node JS salía con JAVA **y** con JAVASCRIPT. ¿Y si quien hizo el archivo buscó las letras `java` en el texto del anuncio? Entonces cada anuncio con "JavaScript" tendría también un 1 en `JAVA`. **Siempre**. Eso se puede comprobar.',
      enunciado: 'Busca las herramientas que están escritas **dentro** de otra, como `JAVA` en `JAVASCRIPT`:\n• Con dos bucles, compara cada herramienta (`corta`) con todas las demás (`larga`). Si las letras de `corta` están dentro de `larga`, apunta una fila.\n• `pares`: un DataFrame con esas filas y las columnas `corta`, `larga`, `anuncios` (cuántos piden la larga) y `pct` (de esos, qué porcentaje pide también la corta, con un decimal). Ordénalo de más a menos `anuncios`.\n• Crea la función `solo(corta, larga)`: devuelve qué porcentaje de **todos** los anuncios pide la corta y **no** la larga, con un decimal.\nMuestra `pares` y, para `JAVA` y para `ML`, el porcentaje de antes y el de `solo`.',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
`,
      salida: `   corta       larga  anuncios    pct
3     ML        HTML        85  100.0
0   JAVA  JAVASCRIPT        72  100.0
1    SQL       MYSQL        26  100.0
2  REACT     REACTJS        10  100.0
JAVA: 22.2 % · sin JAVASCRIPT: 12.0 %
ML: 19.5 % · sin HTML: 7.5 %`,
      solucion: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])

filas = []
for corta in herramientas:
    for larga in herramientas:
        if corta in larga and corta != larga:
            con_larga = df[df[larga] == 1]
            pct = round(con_larga[corta].mean() * 100, 1)
            filas.append([corta, larga, con_larga.shape[0], pct])

pares = pd.DataFrame(filas, columns=["corta", "larga", "anuncios", "pct"])
pares = pares.sort_values("anuncios", ascending=False)
print(pares)

def solo(corta, larga):
    """% de anuncios que piden la corta y no la larga."""
    sin_larga = df[(df[corta] == 1) & (df[larga] == 0)]
    return round(sin_larga.shape[0] / df.shape[0] * 100, 1)

print("JAVA:", round(df["JAVA"].mean() * 100, 1), "% · sin JAVASCRIPT:", solo("JAVA", "JAVASCRIPT"), "%")
print("ML:", round(df["ML"].mean() * 100, 1), "% · sin HTML:", solo("ML", "HTML"), "%")`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
herramientas = list(df.columns[10:])
filas = []
for larga in herramientas:
    for corta in herramientas:
        if corta == larga:
            continue
        if corta in larga:
            n = df[larga].sum()
            las_dos = ((df[larga] == 1) & (df[corta] == 1)).sum()
            filas.append({"corta": corta, "larga": larga, "anuncios": n, "pct": round(las_dos / n * 100, 1)})
pares = pd.DataFrame(filas).sort_values(by="anuncios", ascending=False)
print(pares)
def solo(corta, larga):
    return round((df[corta] > df[larga]).mean() * 100, 1)
for corta, larga in [("JAVA", "JAVASCRIPT"), ("ML", "HTML")]:
    print(f"{corta}: {round(df[corta].mean() * 100, 1)} % · sin {larga}: {solo(corta, larga)} %")`,
      ],
      compararSalida: false,
      pruebas: [
        ['pares.shape[0] != 35', 'En `pares` está cada herramienta consigo misma: `"SQL"` también está dentro de `"SQL"`. Pide además que sean distintas: `and corta != larga`.'],
        ['pares.shape[0] == 4', '`pares` tendría que tener 4 filas. La pregunta es `if corta in larga`, con los **nombres**, y el `append` va dentro de ese `if`.'],
        ["list(pares.columns) == ['corta', 'larga', 'anuncios', 'pct']", 'Las columnas de `pares` tendrían que ser `corta`, `larga`, `anuncios` y `pct`, en ese orden.'],
        ["list(pares['larga']) == ['HTML', 'JAVASCRIPT', 'MYSQL', 'REACTJS']", 'En `pares`, la columna `larga` tendría que ser HTML, JAVASCRIPT, MYSQL y REACTJS, de más a menos anuncios. Guarda el resultado de `sort_values`.'],
        ["[int(n) for n in pares['anuncios']] == [85, 72, 26, 10]", '`anuncios` cuenta los que piden la **larga**: 85, 72, 26 y 10.'],
        ["[float(p) for p in pares['pct']] == [100.0, 100.0, 100.0, 100.0]", '`pct` tendría que ser 100 en los cuatro: filtra los anuncios que piden la **larga** y, entre esos, haz la media de la columna **corta**.'],
        ["solo('JAVA', 'JAVASCRIPT') is not None", '`solo` no devuelve nada: le falta el `return`.'],
        ["solo('JAVA', 'JAVASCRIPT') != 54.1", 'En `solo` has dividido entre los anuncios de la corta. Se pide sobre **todos** los anuncios: `df.shape[0]`.'],
        ["solo('JAVA', 'JAVASCRIPT') == 12.0 and solo('ML', 'HTML') == 7.5", '`solo("JAVA", "JAVASCRIPT")` tendría que dar 12.0, y `solo("ML", "HTML")`, 7.5: un 1 en la corta **y** un 0 en la larga, entre todos los anuncios.'],
        ["solo('SQL', 'MYSQL') == 20.8", 'Con otro par no sale lo que toca. Dentro de `solo` usa `corta` y `larga`, sin comillas.'],
      ],
      pistas: [
        '`in` también funciona con dos textos: `"JAVA" in "JAVASCRIPT"` es `True`. Un bucle dentro de otro compara cada nombre con todos los demás. Cuidado: cada nombre también está dentro de sí mismo.',
        '`if corta in larga and corta != larga:`. Dentro: `con_larga = df[df[larga] == 1]`, y el porcentaje, `con_larga[corta].mean() * 100`. En la función: `df[(df[corta] == 1) & (df[larga] == 0)]`.',
      ],
      explicacion: [
        ['        if corta in larga and corta != larga:', 'Aquí se comparan **nombres**, no anuncios. De las 930 parejas posibles salen cuatro.'],
        ['            con_larga = df[df[larga] == 1]', 'Ahora sí, los anuncios: solo los que piden la larga.'],
        ['            pct = round(con_larga[corta].mean() * 100, 1)', 'Un **100 %** en las cuatro. Que quien pide MySQL pida SQL es normal. Que los 85 anuncios de HTML, que es para hacer webs, pidan **todos** machine learning, no: es que `HTML` acaba en `ML`.'],
        ['    sin_larga = df[(df[corta] == 1) & (df[larga] == 0)]', 'Quita los que podrían venir solo de la palabra larga. Java baja del 22,2 al **12 %**, y ML, del 19,5 al **7,5 %**.'],
        ['print(pares)', '**Lo que te llevas:** el archivo busca **letras**. Con `AI` y `UI`, que son solo dos, cae casi cualquier texto en inglés: "em**ai**l", "tr**ai**ning", "req**ui**rements", "b**ui**ld". Seguramente a `EXCEL` le pasa con "excellent" y a `SCALA`, con "scalable": tiene 114 anuncios y ningún puesto lleva su nombre.'],
      ],
      errores: [
        'Presentar el 12 % de Java como el bueno: también has quitado los anuncios que piden Java **y** JavaScript. Lo honrado es decir "entre el 12 y el 22 %".',
        'Decir que está demostrado que `AI` sale de "email". El texto de los anuncios no está en el archivo. Lo demostrado son las cuatro parejas; lo demás es la explicación más probable, y se dice así.',
      ],
    },
    {
      id: 'e6', nivel: 4, tipo: 'corregir', titulo: 'Contar la IA de otra manera',
      contexto: 'Si las columnas no valen, queda el **nombre del puesto**, que lo escribió una persona. Un compañero ya lo ha contado: "Son **31** anuncios de IA, un 4,4 %. Menos, pero da para un curso". La directora quiere verlos. En la lista hay un `Mainframe Developer`, que programa los grandes ordenadores de los bancos.',
      enunciado: 'El programa no da ningún error, pero ha caído en la **misma trampa** que el archivo.\nCorrige `es_ia` para que busque la **palabra** `AI` o la palabra `INTELLIGENCE`, y no esas letras sueltas. Comprueba la lista que sale: tiene que seguir dentro el puesto `AI/ML - Data Scientist`.',
      archivos: ['ofertas_unicas.csv'],
      codigoConError: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")

def es_ia(titulo):
    """Dice si el nombre del puesto habla de inteligencia artificial."""
    titulo = titulo.upper()
    return "AI" in titulo or "INTELLIGENCE" in titulo

de_ia = df[df["Designation"].apply(es_ia)]
cuantos = de_ia.shape[0]
pct = round(cuantos / df.shape[0] * 100, 1)

print("Puestos de IA:", cuantos, "de", df.shape[0], "·", pct, "%")
for titulo in de_ia["Designation"].unique():
    print("-", titulo)`,
      solucion: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")

def es_ia(titulo):
    """Dice si el nombre del puesto habla de inteligencia artificial."""
    palabras = titulo.upper().replace("/", " ").split()
    return "AI" in palabras or "INTELLIGENCE" in palabras

de_ia = df[df["Designation"].apply(es_ia)]
cuantos = de_ia.shape[0]
pct = round(cuantos / df.shape[0] * 100, 1)

print("Puestos de IA:", cuantos, "de", df.shape[0], "·", pct, "%")
for titulo in de_ia["Designation"].unique():
    print("-", titulo)`,
      salida: `Puestos de IA: 4 de 706 · 0.6 %
- ArtificiaI Intelligence Lead
- AI/ML - Data Scientist
- Artificial Intelligence Engineer - WFH
- AI Engineer - WFH`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")

def es_ia(titulo):
    for signo in ["/", "-", ",", "(", ")"]:
        titulo = titulo.replace(signo, " ")
    for palabra in titulo.split():
        if palabra.upper() in ["AI", "INTELLIGENCE"]:
            return True
    return False

de_ia = df[df["Designation"].apply(es_ia)]
cuantos = len(de_ia)
pct = round(cuantos / len(df) * 100, 1)
print(f"Puestos de IA: {cuantos} de {len(df)} · {pct} %")
for titulo in de_ia["Designation"].unique():
    print("-", titulo)`,
      ],
      pruebas: [
        ["es_ia('Mainframe Developer') == False", '`es_ia("Mainframe Developer")` sigue dando `True`: en M**AI**NFRAME están las letras. Corta el título en palabras con `.split()` y busca en esa **lista**.'],
        ["es_ia('Project Manager- JAIPUR') == False and es_ia('Retail Banker') == False", 'Todavía se cuelan puestos como `Project Manager- Jaipur`, que es una ciudad. Busca en la lista de palabras, no en el texto.'],
        ["es_ia('AI Engineer - WFH') == True", '`es_ia("AI Engineer - WFH")` tendría que dar `True`. ¿Pasas a mayúsculas antes de cortar en palabras?'],
        ["es_ia('Artificial Intelligence Engineer') == True", '`es_ia("Artificial Intelligence Engineer")` tendría que dar `True`. La lista está en mayúsculas, así que se busca `"INTELLIGENCE"`.'],
        ["es_ia('AI/ML - Data Scientist') == True", 'Has perdido `AI/ML - Data Scientist`: `split()` solo corta por los espacios, y la palabra que queda es `"AI/ML"`. Antes, cambia la barra por un espacio: `.replace("/", " ")`.'],
        ['cuantos == 4', '`cuantos` tendría que valer 4.'],
        ['pct == 0.6', '`pct` tendría que valer 0.6: los 4 puestos entre los 706 anuncios, por 100.'],
      ],
      pistas: [
        'Lee los títulos de la lista y busca dónde están las letras "ai" en cada uno. Después, mira el primer ejemplo de «El caso»: la diferencia entre buscar en un texto y buscar en una lista de palabras.',
        'La línea que falta es `palabras = titulo.upper().split()`, y el `return` busca en `palabras`. Si te quedan 3, falta el de la barra: `.replace("/", " ")` antes de `.split()`.',
      ],
      explicacion: [
        ['    palabras = titulo.upper().replace("/", " ").split()', '**El arreglo.** De izquierda a derecha: a mayúsculas, la barra por un espacio y a cortar en palabras.'],
        ['    return "AI" in palabras or "INTELLIGENCE" in palabras', 'Es casi la misma línea, pero ahora `in` mira una **lista**: tiene que haber una palabra igual, entera.'],
        ['de_ia = df[df["Designation"].apply(es_ia)]', '`apply` da un `True` o un `False` por anuncio, y con eso se filtra.'],
        ['pct = round(cuantos / df.shape[0] * 100, 1)', '**Lo que te llevas:** del 85,7 % al **0,6 %**. Los otros 27 eran Jaipur, Mumbai, "Mainframe", "Blockchain", "Retail"… Con 4 anuncios no se llena un curso.'],
      ],
      errores: [
        'Buscar `"AI "`, con un espacio detrás: quita casi todos los malos, pero pierde `AI/ML` y cualquier título que **acabe** en AI.',
        'Decir "solo hay 4 trabajos de IA". Hay 4 que lo dicen **en el nombre**. Un `Data Scientist` o un `ML Engineer` también la usan: contándolos serían 7. Sigue sin llegar al 1 %.',
      ],
    },
    {
      id: 'e7', nivel: 5, tipo: 'escribir', titulo: 'Lo que se pide de verdad',
      contexto: 'La IA ya no es el curso. ¿Cuál es, entonces? El nombre del puesto casi siempre dice la tecnología: `Java Developer`, `SAP FICO`, `Oracle Apps Technical`… (SAP y Oracle son programas de gestión para empresas grandes, y .NET, una herramienta de Microsoft para programar). Ahora sí puedes buscar letras: en los nombres de los puestos, estas claves no salen dentro de otra palabra. (`java` sí está en "JavaScript", pero aquí ningún puesto lo lleva: está comprobado.)',
      enunciado: 'El diccionario `claves` dice qué letras buscar (en minúsculas) y a qué familia van.\n• Crea la función `familia(titulo)`: devuelve la familia de la **primera** clave que aparezca en el título, sin distinguir mayúsculas. Si no aparece ninguna, `"Otras"`.\n• Crea la columna `familia` de `df` con esa función.\n• `resumen`: por cada familia, **menos** `"Otras"`, las columnas `anuncios` (cuántos), `empresas` (cuántas distintas) y `solicitudes` (la **mediana** de `Total_applicants`). De más a menos anuncios.\n• `pct_otras`: qué porcentaje de los anuncios se queda en `"Otras"`, con un decimal\n• `sin_columna`: la lista de familias de `resumen` que **no** tienen columna en el archivo. Los nombres de las columnas están en mayúsculas.',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}
`,
      salida: `         anuncios  empresas  solicitudes
familia                                 
SAP            66         3          1.0
Java           31         4          7.0
.NET           28         4         26.0
Python         25         3         47.0
Oracle         21         2          3.0
Sin familia: 75.8 %
No tienen columna: ['SAP', '.NET', 'Oracle']`,
      solucion: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}

def familia(titulo):
    """Devuelve la familia de la primera clave que sale en el título."""
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"

df["familia"] = df["Designation"].apply(familia)

con_familia = df[df["familia"] != "Otras"]
resumen = con_familia.groupby("familia").agg(
    anuncios=("Designation", "count"),
    empresas=("Company_Name", "nunique"),
    solicitudes=("Total_applicants", "median")
).sort_values("anuncios", ascending=False)
print(resumen)

pct_otras = round((df["familia"] == "Otras").mean() * 100, 1)
print("Sin familia:", pct_otras, "%")

sin_columna = []
for nombre in resumen.index:
    if nombre.upper() not in df.columns:
        sin_columna.append(nombre)
print("No tienen columna:", sin_columna)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}
def familia(titulo):
    resultado = "Otras"
    for clave, nombre in claves.items():
        if resultado == "Otras" and clave in titulo.lower():
            resultado = nombre
    return resultado
df["familia"] = [familia(t) for t in df["Designation"]]
grupos = df.groupby("familia")
resumen = pd.DataFrame({
    "anuncios": grupos["Designation"].count(),
    "empresas": grupos["Company_Name"].nunique(),
    "solicitudes": grupos["Total_applicants"].median()
})
otras = resumen.loc["Otras", "anuncios"]
resumen = resumen.drop("Otras").sort_values(by="anuncios", ascending=False)
print(resumen)
pct_otras = round(otras / len(df) * 100, 1)
print(f"Sin familia: {pct_otras} %")
sin_columna = [f for f in resumen.index if f.upper() not in list(df.columns)]
print(f"No tienen columna: {sin_columna}")`,
      ],
      pruebas: [
        ["familia('Java Developer') is not None", '`familia` no devuelve nada: le falta el `return`.'],
        ["familia('Python Developer') == 'Python'", '`familia("Python Developer")` tendría que dar `"Python"`. Si te da `"Otras"`, el `return "Otras"` está **dentro** del bucle: solo mira la primera clave.'],
        ["familia('SENIOR JAVA DEVELOPER') == 'Java' and familia('Dot Net Lead') == '.NET'", 'Con mayúsculas no funciona. Las claves están en minúsculas: pasa el título con `.lower()` antes de buscar.'],
        ["familia('Oracle IAM with Java Developer') == 'Oracle'", 'Si aparecen dos claves, vale la **primera** del diccionario: en cuanto encuentres una, `return`.'],
        ["familia('Cocinero') == 'Otras'", 'Si no aparece ninguna clave, `familia` tendría que devolver `"Otras"`, después del bucle.'],
        ["'familia' in df.columns and (df['familia'] == 'SAP').sum() == 66", 'La columna `familia` tendría que tener 66 anuncios de SAP: `df["Designation"].apply(familia)`, sin paréntesis detrás de `familia`.'],
        ["'Otras' not in resumen.index", 'En `resumen` sobra la fila `"Otras"`: es un cajón de sastre, no una familia. Filtra antes de agrupar.'],
        ["list(resumen.columns) == ['anuncios', 'empresas', 'solicitudes']", '`resumen` tendría que tener las columnas `anuncios`, `empresas` y `solicitudes`, en ese orden. Dentro de `agg`: `anuncios=("Designation", "count")`.'],
        ["list(resumen.index) == ['SAP', 'Java', '.NET', 'Python', 'Oracle'] and [int(n) for n in resumen['anuncios']] == [66, 31, 28, 25, 21]", 'En `resumen` tendría que salir SAP (66), Java (31), .NET (28), Python (25) y Oracle (21), en ese orden.'],
        ["[int(n) for n in resumen['empresas']] == [3, 4, 4, 3, 2]", '`empresas` cuenta las **distintas**, con `"nunique"`: 3, 4, 4, 3 y 2. Con `"count"` salen otra vez los anuncios.'],
        ["[float(n) for n in resumen['solicitudes']] == [1.0, 7.0, 26.0, 47.0, 3.0]", '`solicitudes` tendría que ser la **mediana** (`"median"`): 1, 7, 26, 47 y 3.'],
        ['pct_otras == 75.8', '`pct_otras` tendría que valer 75.8: los anuncios con `"Otras"`, entre los 706, por 100.'],
        ["list(sin_columna) == ['SAP', '.NET', 'Oracle']", '`sin_columna` tendría que ser `["SAP", ".NET", "Oracle"]`. Pasa cada familia a mayúsculas y mira si **no** está en `df.columns`.'],
      ],
      pistas: [
        'La función es la del tercer ejemplo de «El caso», con otras claves. El resumen es un `agg` con nombres, después de quitar "Otras". Para lo último, recorre `resumen.index` y pregunta por cada nombre.',
        'En la función: `for clave in claves:`, `if clave in titulo:`, `return claves[clave]`. En `agg`: `empresas=("Company_Name", "nunique")` y `solicitudes=("Total_applicants", "median")`. Y `if nombre.upper() not in df.columns:`.',
      ],
      explicacion: [
        ['            return claves[clave]', 'En cuanto encuentra una clave, acaba. Por eso el orden del diccionario importa.'],
        ['df["familia"] = df["Designation"].apply(familia)', 'La misma función, 706 veces.'],
        ['    solicitudes=("Total_applicants", "median")', 'La mediana aguanta mejor unos pocos anuncios con muchísimas solicitudes. En Python hay **47** personas por anuncio, y en SAP, **1**.'],
        ['pct_otras = round((df["familia"] == "Otras").mean() * 100, 1)', 'Tres de cada cuatro no dicen la tecnología en el nombre: `Project Manager`, `Test Engineer`, `Team Lead`… Hay que contarlo, porque el resumen habla del resto.'],
        ['    if nombre.upper() not in df.columns:', '**Lo que te llevas:** SAP, la familia **con más anuncios**, no tiene columna. Mirando solo las 31 herramientas no se habría visto nunca. Un archivo solo contesta a lo que a alguien se le ocurrió preguntar.'],
      ],
      errores: [
        'Proponer SAP porque es la primera: 66 anuncios y casi nadie se presenta. Aún no has mirado **a quién** buscan. Es el paso siguiente.',
        'Elegir Python porque "es lo que quiere la gente". 47 solicitudes por anuncio es lo que quiere la gente que **busca**, no las empresas: es competencia.',
      ],
    },
    {
      id: 'e8', nivel: 4, tipo: 'escribir', titulo: 'Para quien empieza',
      contexto: 'La academia prepara para el **primer empleo**. Un puesto que pide diez años de experiencia no sirve, por muchos anuncios que haya. La columna `Involvement` lo dice, y esta la elige la empresa al publicar. Aun así, compruébala: ya sabes lo que pasa por fiarse.',
      enunciado: 'La columna `familia` ya está hecha.\n• `inicio`: los anuncios de `Entry level`\n• `jefes`: cuántos de ellos llevan `Manager` en el puesto. Un jefe no es un primer empleo: **quítalos** de `inicio`.\n• `plan`: por cada familia de `inicio`, **menos** `"Otras"`, las columnas `anuncios`, `empresas` (distintas) y `solicitudes` (mediana). De más a menos anuncios.\n• Dibuja los `anuncios` de `plan` en **barras**. Llama a los ejes `Familia` y `Anuncios para empezar`. El título, el que tú quieras: que diga cuál gana.',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}

def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"

df["familia"] = df["Designation"].apply(familia)
`,
      salida: `Con Manager en el puesto: 19 · Quedan: 240
         anuncios  empresas  solicitudes
familia                                 
Java           26         2          5.5
Oracle         14         2          3.0
SAP            11         3          4.0
.NET            6         2          5.0
Python          2         1          6.5`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}

def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"

df["familia"] = df["Designation"].apply(familia)

inicio = df[df["Involvement"] == "Entry level"]
es_jefe = inicio["Designation"].str.contains("Manager")
jefes = es_jefe.sum()
inicio = inicio[es_jefe == False]
print("Con Manager en el puesto:", jefes, "· Quedan:", inicio.shape[0])

plan = inicio[inicio["familia"] != "Otras"].groupby("familia").agg(
    anuncios=("Designation", "count"),
    empresas=("Company_Name", "nunique"),
    solicitudes=("Total_applicants", "median")
).sort_values("anuncios", ascending=False)
print(plan)

plt.figure(figsize=(7, 4))
plt.bar(plan.index, plan["anuncios"], color="steelblue")
plt.title("Para empezar, lo que más se pide es Java")
plt.xlabel("Familia")
plt.ylabel("Anuncios para empezar")
plt.show()`,
      grafico: { tituloLibre: true, orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}
def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"
df["familia"] = df["Designation"].apply(familia)
import seaborn as sns
inicio = df[df["Involvement"] == "Entry level"]
total = len(inicio)
inicio = inicio[~inicio["Designation"].str.contains("Manager")]
jefes = total - len(inicio)
print(f"Con Manager en el puesto: {jefes} · Quedan: {len(inicio)}")
plan = inicio.groupby("familia").agg(
    anuncios=("familia", "count"),
    empresas=("Company_Name", "nunique"),
    solicitudes=("Total_applicants", "median")
).drop("Otras").sort_values(by="anuncios", ascending=False)
print(plan)
sns.barplot(x=plan.index, y=plan["anuncios"])
plt.title("Java, el primero")
plt.xlabel("Familia")
plt.ylabel("Anuncios para empezar")
plt.show()`,
      ],
      pruebas: [
        ['jefes == 19', '`jefes` tendría que valer 19: los anuncios de `Entry level` que llevan `Manager` en `Designation`. Cuéntalos **antes** de quitarlos.'],
        ['inicio.shape[0] != 259', 'Has contado los `Manager`, pero siguen dentro. Quédate con los que **no** lo llevan: `inicio = inicio[es_jefe == False]`.'],
        ['inicio.shape[0] == 240', '`inicio` tendría que quedarse con 240 anuncios: los 259 de `Entry level` menos los 19 que llevan `Manager`.'],
        ["'Otras' not in plan.index", 'En `plan` sobra la fila `"Otras"`: fíltrala antes de agrupar.'],
        ["list(plan.columns) == ['anuncios', 'empresas', 'solicitudes']", '`plan` tendría que tener las columnas `anuncios`, `empresas` y `solicitudes`, en ese orden.'],
        ["list(plan.index) == ['Java', 'Oracle', 'SAP', '.NET', 'Python'] and [int(n) for n in plan['anuncios']] == [26, 14, 11, 6, 2]", 'En `plan` tendría que salir Java (26), Oracle (14), SAP (11), .NET (6) y Python (2). ¿Agrupas `inicio`, y no `df`?'],
        ["[int(n) for n in plan['empresas']] == [2, 2, 3, 2, 1] and [float(n) for n in plan['solicitudes']] == [5.5, 3.0, 4.0, 5.0, 6.5]", 'En `plan`, las empresas distintas tendrían que ser 2, 2, 3, 2 y 1, y las medianas de solicitudes, 5.5, 3, 4, 5 y 6.5.'],
      ],
      pistas: [
        'Filtra, mira si el filtro se ha colado y vuelve a filtrar. Después, el resumen es el mismo del paso 7, con otra tabla.',
        '`es_jefe = inicio["Designation"].str.contains("Manager")`, `jefes = es_jefe.sum()` y `inicio = inicio[es_jefe == False]`. El gráfico: `plt.bar(plan.index, plan["anuncios"])`.',
      ],
      explicacion: [
        ['es_jefe = inicio["Designation"].str.contains("Manager")', 'Una columna de `True` y `False`. Sumada, cuenta: **19** "primeros empleos" de jefe.'],
        ['inicio = inicio[es_jefe == False]', 'Se quedan los que no lo son: 240 anuncios.'],
        ['plan = inicio[inicio["familia"] != "Otras"].groupby("familia").agg(', 'La misma cuenta que antes, con otro resultado: el orden ha cambiado **entero**.'],
        ['plt.bar(plan.index, plan["anuncios"], color="steelblue")', '**Lo que te llevas:** Java pasa a ser el primero: 26 de sus 31 anuncios son para empezar. SAP cae de 66 a 11, porque busca gente con experiencia, y Python, de 25 a **2**. La pregunta "¿qué se pide?" no tenía respuesta hasta que dijiste **a quién**.'],
      ],
      errores: [
        'Quitar también los que contienen `Lead`: te llevarías por delante `Leading Fintech Company`, que habla de la empresa. Otra vez las letras dentro de una palabra.',
        'Leer las 5,5 solicitudes como "poca competencia, plaza segura": es una foto de un día. Un anuncio publicado esa mañana también tiene cero.',
      ],
    },
    {
      id: 'e9', nivel: 5, tipo: 'escribir', titulo: '¿Y si falla una empresa?',
      contexto: 'Ya casi puedes escribir "Java". Pero en el paso 1 viste que muy pocas empresas publican casi todo, y los 26 anuncios de Java para empezar son de **dos**. Si una deja de contratar, ¿sigue ganando Java? Es una prueba rápida: quita una empresa, repite la cuenta y mira si cambia la conclusión.',
      enunciado: 'La tabla `inicio` ya está preparada, sin los jefes.\n• Crea la función `contar(tabla, nombre)`, que devuelva cuántos anuncios de `tabla` son de esa familia.\n• `sin_una`: un DataFrame con una fila por cada empresa de `quitar` y las columnas `sin`, `java` y `oracle`: el nombre de la empresa que quitas y cuántos anuncios de cada familia quedan **sin ella**.\n• `java`: los anuncios de `inicio` de la familia Java. Y `contactos`: por cada `Company_Name` de `java`, las columnas `anuncios`, `zonas` (cuántas `Location` distintas) y `solicitudes` (la **suma**). De más a menos anuncios.\n• `pct_tres`: qué porcentaje de los anuncios de `java` está en las tres zonas que más tienen, con un decimal',
      archivos: ['ofertas_unicas.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}

def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"

df["familia"] = df["Designation"].apply(familia)
inicio = df[df["Involvement"] == "Entry level"]
inicio = inicio[inicio["Designation"].str.contains("Manager") == False]
quitar = ["LTIMindtree", "IDESLABS PRIVATE LIMITED"]
`,
      salida: `Con todas: Java 26 · Oracle 14
                        sin  java  oracle
0               LTIMindtree    14       2
1  IDESLABS PRIVATE LIMITED    12      12
                          anuncios  zonas  solicitudes
Company_Name                                          
IDESLABS PRIVATE LIMITED        14      4          236
LTIMindtree                     12      5          178
En tres zonas: 80.8 %`,
      solucion: `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}

def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"

df["familia"] = df["Designation"].apply(familia)
inicio = df[df["Involvement"] == "Entry level"]
inicio = inicio[inicio["Designation"].str.contains("Manager") == False]
quitar = ["LTIMindtree", "IDESLABS PRIVATE LIMITED"]

def contar(tabla, nombre):
    """Cuántos anuncios de la tabla son de esa familia."""
    return tabla[tabla["familia"] == nombre].shape[0]

print("Con todas: Java", contar(inicio, "Java"), "· Oracle", contar(inicio, "Oracle"))

filas = []
for empresa in quitar:
    quedan = inicio[inicio["Company_Name"] != empresa]
    filas.append([empresa, contar(quedan, "Java"), contar(quedan, "Oracle")])
sin_una = pd.DataFrame(filas, columns=["sin", "java", "oracle"])
print(sin_una)

java = inicio[inicio["familia"] == "Java"]
contactos = java.groupby("Company_Name").agg(
    anuncios=("Designation", "count"),
    zonas=("Location", "nunique"),
    solicitudes=("Total_applicants", "sum")
).sort_values("anuncios", ascending=False)
print(contactos)

por_zona = java["Location"].value_counts()
pct_tres = round(por_zona.head(3).sum() / java.shape[0] * 100, 1)
print("En tres zonas:", pct_tres, "%")`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("ofertas_unicas.csv")
claves = {"sap": "SAP", "oracle": "Oracle", "java": "Java", "python": "Python",
          "dotnet": ".NET", "dot net": ".NET", ".net": ".NET"}
def familia(titulo):
    titulo = titulo.lower()
    for clave in claves:
        if clave in titulo:
            return claves[clave]
    return "Otras"
df["familia"] = df["Designation"].apply(familia)
inicio = df[df["Involvement"] == "Entry level"]
inicio = inicio[inicio["Designation"].str.contains("Manager") == False]
quitar = ["LTIMindtree", "IDESLABS PRIVATE LIMITED"]
def contar(tabla, nombre):
    return (tabla["familia"] == nombre).sum()
print(f"Con todas: Java {contar(inicio, 'Java')} · Oracle {contar(inicio, 'Oracle')}")
sin_una = pd.DataFrame({
    "sin": quitar,
    "java": [contar(inicio[inicio["Company_Name"] != e], "Java") for e in quitar],
    "oracle": [contar(inicio[inicio["Company_Name"] != e], "Oracle") for e in quitar]
})
print(sin_una)
java = inicio[inicio["familia"] == "Java"]
g = java.groupby("Company_Name")
contactos = pd.DataFrame({
    "anuncios": g["Location"].count(),
    "zonas": g["Location"].nunique(),
    "solicitudes": g["Total_applicants"].sum()
}).sort_values(by="anuncios", ascending=False)
print(contactos)
tres = java.groupby("Location")["familia"].count().sort_values(ascending=False).iloc[:3]
pct_tres = round(tres.sum() / len(java) * 100, 1)
print(f"En tres zonas: {pct_tres} %")`,
      ],
      pruebas: [
        ['inicio.shape[0] == 240', '`inicio` ya no tiene sus 240 anuncios: la has cambiado dentro del bucle, y en la segunda vuelta faltan las dos empresas. Guarda lo que queda con otro nombre, como `quedan`.'],
        ["contar(inicio, 'Java') is not None", '`contar` no devuelve nada: le falta el `return`.'],
        ["int(contar(inicio, 'Java')) == 26 and int(contar(inicio, 'Oracle')) == 14", '`contar(inicio, "Java")` tendría que dar 26, y con `"Oracle"`, 14.'],
        ["int(contar(df, 'SAP')) == 66", 'Con otra tabla, `contar` no da lo que toca. Dentro usa `tabla` y `nombre`, lo que recibe, y no `inicio`.'],
        ["list(sin_una.columns) == ['sin', 'java', 'oracle'] and sin_una.shape[0] == 2", '`sin_una` tendría que tener dos filas y las columnas `sin`, `java` y `oracle`.'],
        ["[int(n) for n in sin_una['java']] != [12, 14]", 'Lo has hecho al revés: has contado los anuncios **de** cada empresa. Se trata de quitarla y contar los que quedan: `!=` en vez de `==`.'],
        ["[int(n) for n in sin_una['java']] == [14, 12] and [int(n) for n in sin_una['oracle']] == [2, 12]", 'En `sin_una` tendría que quedar: sin LTIMindtree, 14 de Java y 2 de Oracle; sin IDESLABS, 12 y 12. Quita la empresa de `inicio`, que tiene todas, en cada vuelta.'],
        ["java.shape[0] == 26", '`java` tendría que tener 26 anuncios: los de `inicio` con la familia `"Java"`.'],
        ["list(contactos.columns) == ['anuncios', 'zonas', 'solicitudes'] and [int(n) for n in contactos['anuncios']] == [14, 12]", '`contactos` tendría que tener dos empresas, con 14 y 12 anuncios, y las columnas `anuncios`, `zonas` y `solicitudes`.'],
        ["[int(n) for n in contactos['zonas']] == [4, 5]", '`zonas` cuenta las `Location` **distintas**, con `"nunique"`: 4 y 5.'],
        ["[int(n) for n in contactos['solicitudes']] == [236, 178]", '`solicitudes` tendría que ser la **suma** de `Total_applicants`: 236 y 178.'],
        ['pct_tres == 80.8', '`pct_tres` tendría que valer 80.8: los anuncios de las tres zonas con más, entre los 26 de `java`, por 100.'],
      ],
      pistas: [
        'En cada vuelta del bucle, parte de `inicio` y quédate con las empresas **distintas** de la que toca. Con lo que queda, usa tu función dos veces y apunta una fila.',
        '`quedan = inicio[inicio["Company_Name"] != empresa]` y `filas.append([empresa, contar(quedan, "Java"), contar(quedan, "Oracle")])`. Las zonas: `java["Location"].value_counts().head(3).sum()`.',
      ],
      explicacion: [
        ['    quedan = inicio[inicio["Company_Name"] != empresa]', 'Se parte siempre de `inicio`. Si guardaras el resultado en `inicio`, en la segunda vuelta faltarían **las dos**.'],
        ['    filas.append([empresa, contar(quedan, "Java"), contar(quedan, "Oracle")])', 'La función ahorra escribir el mismo filtro cuatro veces.'],
        ['print(sin_una)', 'Sin LTIMindtree, Java gana de sobra, 14 a 2. Sin IDESLABS, **empatan a 12**. Java aguanta bien; Oracle depende casi por completo de una sola empresa.'],
        ['contactos = java.groupby("Company_Name").agg(', 'Dos llamadas, y las dos por hacer **antes** de pagar a nadie.'],
        ['pct_tres = round(por_zona.head(3).sum() / java.shape[0] * 100, 1)', '**Lo que te llevas:** Telangana, Maharashtra y Karnataka tienen el 80,8 %. Una conclusión que has intentado romper y ha aguantado vale mucho más que una que solo has calculado.'],
      ],
      errores: [
        'Esconder el empate. Si la directora se entera por otro, deja de fiarse de todo lo demás. Se dice, y se explica qué lo resuelve: preguntar a IDESLABS cuánta gente va a contratar.',
        'Tomar 26 anuncios como 26 empleos: no sabes cuántas plazas hay en cada uno, ni si ya están cubiertas.',
      ],
    },
    {
      id: 'e10', nivel: 5, tipo: 'test', titulo: '¿Qué le dirías a la directora?',
      contexto: 'Tiene que reservar a los profesores esta semana. Tienes esto:\n• El 85,7 % que "pide IA" no vale: el archivo busca **letras**. En el nombre del puesto, la IA sale en 4 de 706 anuncios.\n• La familia con más anuncios es **SAP** (66), pero solo 11 son para empezar.\n• **Python** tiene 47 solicitudes por anuncio, y solo 2 anuncios para empezar.\n• Para empezar gana **Java**: 26 anuncios de 2 empresas. Sin una de ellas, empata con Oracle a 12.\n• Todo sale de 11 empresas de la India, y tres de cada cuatro puestos no dicen la tecnología en el nombre.',
      enunciado: 'La directora pregunta: "Entonces, ¿en qué curso me gasto los 60.000 €?". ¿Qué le recomiendas?',
      opciones: [
        { texto: 'Java para principiantes, pero llamando antes a las dos empresas para saber cuánta gente van a contratar. Y explicarle por qué el 87 % no se puede usar.', porque: 'Es lo que más se pide **a sus alumnos**, y la conclusión aguanta casi todas las pruebas. Las dos llamadas son gratis y resuelven la única duda grande. Y si no le cuentas lo del 87 %, volverá a salir en otra reunión.' },
        { texto: 'IA: aunque el dato esté inflado, un 85,7 % es tan alto que algo de verdad habrá.', porque: 'No es un dato inflado, es un dato **que no mide eso**: también lo tiene un cajero de banco. Que sea alto solo dice que "ai" es muy común en inglés.' },
        { texto: 'SAP: es lo que más anuncios tiene, y casi nadie se presenta.', porque: 'Es verdad, pero 55 de los 66 anuncios piden experiencia, y 25 son de `Manager`. Alguien que acaba de salir de un curso no entra ahí. Quizá por eso casi nadie se presenta.' },
        { texto: 'Python: con 47 solicitudes por anuncio, está claro que es lo que más interesa.', porque: 'Interesa a quien **busca** trabajo. Para tus alumnos serían 2 anuncios de primer empleo, y en los demás, competir con gente que ya tiene experiencia.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Antes de usar una columna:** ¿cómo se ha rellenado? Sin huecos ni repetidos no quiere decir que sea **verdad**.',
      '**Repetidos menos en una columna:** `df.duplicated(subset=otras)`. Ordena antes, porque `drop_duplicates` se queda con la **primera**.',
      '**Letras o palabras:** `"ai" in texto` encuentra "Jaipur". `"ai" in texto.split()` busca la palabra entera.',
      '**Prueba con un caso conocido:** busca filas de las que ya sabes la respuesta y mira qué dice el dato.',
      '**Clasificar textos:** una función con un diccionario y `df["puesto"].apply(funcion)`, sin paréntesis detrás.',
      '**Una fila es como un diccionario:** `fila = df.loc[df["x"].idxmax()]` y después `fila["puesto"]`.',
      '**Pon el grupo que te importa:** el ganador de "todos" puede no ser el de "quien empieza".',
      '**Intenta romper tu conclusión:** quita la empresa más grande y repite la cuenta. Si cambia, dilo.',
    ],
    codigo: `import pandas as pd

anuncios = pd.DataFrame({
    "puesto": ["AI Engineer", "Project Manager Jaipur", "Java Developer", "Java Developer"],
    "zona": ["Delhi", "Jaipur", "Pune", "Pune"],
    "solicitudes": [40, 12, 5, 9]
})

# Una fila por anuncio: se queda la que tiene más solicitudes
anuncios = anuncios.sort_values("solicitudes", ascending=False)
anuncios = anuncios.drop_duplicates(subset=["puesto", "zona"])

# Letras y palabras
def con_palabra(texto):
    return "ai" in texto.lower().split()

letras = anuncios["puesto"].str.lower().str.contains("ai").sum()
palabras = anuncios["puesto"].apply(con_palabra).sum()
print("Con las letras:", letras, "· Con la palabra:", palabras)

# La fila del máximo
fila = anuncios.loc[anuncios["solicitudes"].idxmax()]
print(fila["puesto"], fila["solicitudes"])`,
  },

  test: [
    {
      pregunta: 'Una clínica busca los pacientes que toman "sal" con `notas.str.contains("sal")`. Le salen muchos más de los que esperaba. ¿Por qué?',
      opciones: [
        'Porque también encuentra "salud", "sala" o "salir"',
        'Porque `str.contains` cuenta cada paciente dos veces',
        'Porque no distingue las mayúsculas de las minúsculas',
        'Porque faltan los que tienen la nota vacía',
      ],
      correcta: 0,
      explicacion: '`str.contains` busca esas letras seguidas, **en cualquier sitio**. Para buscar la palabra, corta el texto con `split()` y mira en la lista. Y sí distingue mayúsculas: "Sal" no la encontraría.',
    },
    {
      pregunta: 'Te dan una tabla sin huecos y sin filas repetidas. ¿Qué puedes decir de ella?',
      opciones: [
        'Que está completa. Si los datos son **verdad**, todavía no lo sabes',
        'Que está limpia y ya se puede analizar',
        'Que alguien ha borrado las filas malas',
        'Que las columnas de unos y ceros son fiables, y las de texto, no',
      ],
      correcta: 0,
      explicacion: 'Una casilla puede estar llena y ser falsa. Busca un caso del que **ya sepas la respuesta**, como el del cajero, y mira qué dice la tabla.',
    },
    {
      pregunta: 'La tabla `visitas` tiene la misma web apuntada varias veces, con distinto número de clics. Quieres una fila por web, la que tiene **más** clics. ¿Qué escribes?',
      opciones: [
        '`visitas.sort_values("clics", ascending=False).drop_duplicates(subset=["web"])`',
        '`visitas.drop_duplicates(subset=["web"]).sort_values("clics", ascending=False)`',
        '`visitas.drop_duplicates()`',
        '`visitas.sort_values("clics").drop_duplicates(subset=["web"])`',
      ],
      correcta: 0,
      explicacion: '`drop_duplicates` se queda con la **primera** de cada web: hay que ordenar antes, de más a menos. En la segunda opción se ordena cuando ya se ha elegido. En la cuarta se quedaría la de **menos** clics.',
    },
    {
      pregunta: '¿Qué pone en la columna `tipo`?\n`def tipo(texto):`\n`    if "pan" in texto.lower():`\n`        return "Panadería"`\n`    return "Otros"`\nSe usa con `["Pan integral", "Pantalla", "Leche"]`.',
      opciones: [
        '`Panadería`, `Panadería`, `Otros`',
        '`Panadería`, `Otros`, `Otros`',
        '`Otros`, `Otros`, `Otros`',
        '`Panadería`, `Panadería`, `Panadería`',
      ],
      correcta: 0,
      explicacion: '"**Pan**talla" lleva las mismas letras, y acaba en la panadería. Con una clave corta, compara palabras enteras: `"pan" in texto.lower().split()`.',
    },
    {
      pregunta: 'Un informe dice: "Zona Norte es la mejor: vende 500.000 €". Descubres que 420.000 son de **un solo cliente**. Sin él, la zona queda la última. ¿Qué haces?',
      opciones: [
        'Dar los dos datos, con y sin ese cliente, y avisar de que la conclusión depende de él',
        'Quitar al cliente del informe, porque estropea la media',
        'No decir nada: la cifra de 500.000 € es correcta',
        'Cambiar la suma por la mediana y no explicarlo',
      ],
      correcta: 0,
      explicacion: 'La cifra es verdad y el cliente también. Lo que hay que saber es que la conclusión **se sostiene en una sola pata**. Es la prueba del paso 9: quitar uno y repetir la cuenta.',
    },
  ],
};
