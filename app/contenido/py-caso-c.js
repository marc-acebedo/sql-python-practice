// Caso real PY-C · Canales de YouTube
// El hilo del caso: una app para aprender inglés tiene 60.000 € para patrocinar canales, y su directora quiere "los tres más grandes".
// Revisar el archivo → limpiarlo → ¿subir más vídeos da más suscriptores? → los gigantes dormidos → el gráfico tramposo de la agencia
// → canales en español y vistas por vídeo → lo que cuesta cada mil vistas → un mes no es un canal → gastar el dinero → qué decirle.
// Datos inventados, a partir de youtube.csv (py notas/hacer_datos_py_caso_c.py). canales_limpio.csv es exactamente lo que guarda la
// solución del paso 2, y candidatos.csv son los canales del paso 7 que tienen precio.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn'],
  aviso: 'La empresa, los canales, los precios y todas las cifras de este caso son **inventados**. Solo las columnas se parecen a las de un archivo muy usado para aprender: el de los canales de YouTube con más suscriptores.',

  paraQue: 'Trabajas en una **app española para aprender inglés**. Hay 60.000 € para que varios canales de YouTube la recomienden en un vídeo. La directora de marketing lo ve fácil: "Vamos a **los tres canales más grandes** y ya está". Antes de llamar a nadie, te pasa un archivo con los 800 canales que más suscriptores tienen.',

  encargo: {
    quien: 'la **directora de marketing**, que firma los contratos el viernes.',
    pide: 'saber **en qué canales** conviene anunciarse.',
    decision: 'cómo se reparten **60.000 €**. Cada pago compra una mención en un solo vídeo.',
  },

  explicacion: {
    bullets: [
      '**1. Revisa y limpia el archivo** (pasos 1 y 2): y mira quiénes son esos tres gigantes.',
      '**2. Pon a prueba lo que "todo el mundo sabe"** (pasos 3 y 4): más vídeos, más suscriptores, más vistas.',
      '**3. Revisa el gráfico de otro** (paso 5): una agencia te vende una categoría de moda.',
      '**4. Busca candidatos** (paso 6): que hablen español y que cada vídeo se vea mucho.',
      '**5. Pon un precio que se pueda comparar** (pasos 7 y 8): euros por cada mil vistas, en un mes **normal**.',
      '**6. Decide** (pasos 9 y 10): qué se compra con 60.000 € y qué le dices a la directora.',
      '**La regla de todo el caso:** antes de ordenar una lista, pregúntate si esa columna mide **lo que vas a comprar**.',
    ],
    operadoresTitulo: 'Qué guarda cada columna que vas a usar',
    operadoresColumnas: ['Columna', 'Qué es', 'Valores'],
    operadores: [
      { op: 'Youtuber', significa: 'El nombre del canal.', ejemplo: 'Kopa Viaja' },
      { op: 'subscribers', significa: 'Personas suscritas, sumadas **desde que se creó** el canal.', ejemplo: '13300000' },
      { op: 'uploads', significa: 'Vídeos subidos en toda su vida.', ejemplo: '8196' },
      { op: 'videos_30d', significa: 'Vídeos subidos en los **últimos 30 días**.', ejemplo: '5' },
      { op: 'views_30d', significa: 'Vistas de **todo** el canal en los últimos 30 días.', ejemplo: '13000000' },
      { op: 'Country', significa: 'El país donde está registrado el canal, en inglés.', ejemplo: 'Mexico' },
      { op: 'channel_type', significa: 'La categoría.', ejemplo: 'Education' },
      { op: 'created_year', significa: 'El año en que se creó.', ejemplo: '2013' },
    ],
    ejemplos: [
      {
        titulo: 'Dividir entre cero no da error',
        codigo: `import pandas as pd

# Cuánto deja cada mesa de un bar, de media
bar = pd.DataFrame({
    "zona": ["Barra", "Terraza", "Salón", "Altillo"],
    "euros": [900, 640, 250, 45],
    "mesas": [30, 16, 10, 0]
})
bar["por_mesa"] = bar["euros"] / bar["mesas"]
print(bar.sort_values("por_mesa", ascending=False))

con_mesas = bar[bar["mesas"] >= 1]
print(con_mesas.sort_values("por_mesa", ascending=False))`,
        comentarios: [
          'Una columna entre otra se divide **fila a fila**.',
          'El Altillo tiene 0 mesas. En pandas eso no da un error: sale `inf`, de infinito, y se pone **el primero** de la lista.',
          'Por eso se filtra antes. Primero quién puede jugar, y después quién gana.',
        ],
        minireto: {
          pregunta: 'Cambia los 45 € del Altillo por `0`. ¿Qué sale ahora en `por_mesa`?',
          respuesta: '`NaN`, un hueco: cero entre cero no se sabe cuánto es. Y al ordenar, los huecos van al **final**.',
        },
      },
      {
        titulo: 'Lo normal de cada uno, al lado de su precio',
        codigo: `import pandas as pd

noches = pd.DataFrame({
    "hotel": ["Faro", "Faro", "Faro", "Pinar", "Pinar", "Pinar"],
    "clientes": [40, 44, 310, 80, 75, 90]
})
precios = pd.DataFrame({"hotel": ["Faro", "Pinar"], "cartel": [500, 700]})

normal = noches.groupby("hotel").agg(
    media=("clientes", "mean"),
    mediana=("clientes", "median")
).reset_index()
tabla = pd.merge(precios, normal, on="hotel")
print(tabla.round(1))`,
        comentarios: [
          'Poner un cartel en cada hotel tiene un precio. ¿Cuánta gente lo ve en una noche normal?',
          'El Faro tuvo una boda: 310 clientes. La **media** dice 131 y la **mediana**, 44. Un día raro mueve mucho la primera y casi nada la segunda.',
          '`reset_index()` convierte el nombre del hotel otra vez en una columna, y con ella se une la otra tabla.',
        ],
        minireto: {
          pregunta: 'Cambia el 310 por `3100`. ¿Cuánto vale la mediana del Faro?',
          respuesta: 'Sigue en 44. La media sube a 1061,3. A la mediana solo le importa quién queda en el **medio**.',
        },
      },
      {
        titulo: 'Comprar por orden hasta que no llega el dinero',
        codigo: `productos = ["Mesa", "Sofá", "Lámpara", "Silla"]
precios = [120, 400, 35, 60]

def comprar(nombres, precios, dinero):
    cesta = []
    for nombre, precio in zip(nombres, precios):
        if precio <= dinero:
            cesta.append(nombre)
            dinero = dinero - precio
    return cesta

print(comprar(productos, precios, 200))
print(comprar(productos, precios, 500))`,
        comentarios: [
          '`zip` recorre las dos listas a la vez: en cada vuelta, un nombre con su precio.',
          'Si cabe, se apunta y se **resta**. Si no cabe, no se hace nada y se prueba con el siguiente.',
          '`return` va fuera del bucle: primero se recorren todos.',
        ],
        minireto: {
          pregunta: 'Con 155 €, ¿qué se compra? Piénsalo antes de ejecutarlo.',
          respuesta: 'La mesa y la lámpara: quedan 35 € justos, y `<=` deja gastarlos. Con `<` te quedarías sin lámpara.',
        },
      },
    ],
    erroresTipicos: [
      'Ordenar por la columna más **famosa** (los suscriptores) y no por la que mide lo que compras.',
      'Comparar gráficos que tienen cada uno **su propia escala**: una línea de 2 parece tan alta como una de 25.',
      'Fiarte de **un solo mes**. Si un resultado es ocho veces mejor que los demás, primero se comprueba.',
      'Unir dos tablas por un nombre escrito a mano sin igualarlo antes. No da error: solo salen **huecos**.',
    ],
  },

  ejercicios: [
    {
      id: 'e1', nivel: 3, tipo: 'escribir', titulo: 'Quiénes son los tres gigantes',
      contexto: 'La directora ya ha pedido los teléfonos de los tres canales más grandes. El archivo junta dos descargas distintas y nadie lo ha mirado. Haz la lista de problemas y, de paso, mira **quiénes son** esos tres.',
      enunciado: 'El archivo ya está leído en `df`. Solo se cuenta, no se arregla nada:\n• `repetidas`: cuántas filas repiten otra anterior, idéntica\n• `huecos`: cuántas casillas vacías tiene cada columna, solo de las columnas que **tienen alguna**\n• `antiguos`: cuántos canales dicen haberse creado antes de 2005, el año en que nació YouTube\n• `paises`: cuántas filas hay de cada `Country`, de más a menos. Muestra los 5 primeros.\n• `tres`: las tres filas con más `subscribers`, solo con las columnas `Youtuber`, `Country` y `videos_30d`\nMuéstralo como en la salida.',
      archivos: ['canales.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("canales.csv")
`,
      salida: `Filas y columnas: (814, 8)
Repetidas: 14 · Creados antes de 2005: 1
views_30d       11
Country         60
created_year     5
dtype: int64
Country
United States    294
India            182
Brazil            78
Mexico            49
Indonesia         42
Name: count, dtype: int64
             Youtuber        Country  videos_30d
0       Compás Dorado          India          92
1        Cine en Casa  United States           0
2  Saltimbanqui Viaja    South Korea           1`,
      solucion: `import pandas as pd

df = pd.read_csv("canales.csv")

print("Filas y columnas:", df.shape)

repetidas = df.duplicated().sum()
antiguos = (df["created_year"] < 2005).sum()
print("Repetidas:", repetidas, "· Creados antes de 2005:", antiguos)

huecos = df.isnull().sum()
huecos = huecos[huecos > 0]
print(huecos)

paises = df["Country"].value_counts()
print(paises.head(5))

orden = df.sort_values("subscribers", ascending=False)
tres = orden[["Youtuber", "Country", "videos_30d"]].head(3)
print(tres)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("canales.csv")
print(f"Filas y columnas: {df.shape}")
repetidas = len(df) - len(df.drop_duplicates())
antiguos = len(df[df["created_year"] < 2005])
print(f"Repetidas: {repetidas} · Creados antes de 2005: {antiguos}")
huecos = df.isna().sum().sort_values(ascending=False)
huecos = huecos[huecos != 0]
print(huecos)
paises = df.groupby("Country")["Youtuber"].count().sort_values(ascending=False)
print(paises.head())
tres = df.nlargest(3, "subscribers")[["Youtuber", "Country", "videos_30d"]]
print(tres)`,
      ],
      compararSalida: false,
      pruebas: [
        ['df.shape == (814, 8)', '`df` tendría que seguir con sus 814 filas y 8 columnas. En este paso solo se cuenta: no borres nada.'],
        ['repetidas == 14', '`repetidas` tendría que valer 14: `df.duplicated().sum()`.'],
        ["hasattr(huecos, 'index')", '`huecos` tiene que decir cuántas hay **en cada columna**. Con un solo `.sum()` basta: `df.isnull().sum()`.'],
        ['len(huecos) != 8', 'En `huecos` sobran las columnas que no tienen ninguno. Quédate con las que pasan de 0: `huecos[huecos > 0]`.'],
        ["len(huecos) == 3 and int(huecos['Country']) == 60 and int(huecos['views_30d']) == 11", '`huecos` tendría que tener tres columnas: `Country` (60), `views_30d` (11) y `created_year` (5).'],
        ['antiguos == 1', '`antiguos` tendría que valer 1: cuántas filas cumplen `df["created_year"] < 2005`. El propio 2005 no cuenta.'],
        ["int(paises.iloc[0]) == 294 and paises.index[0] == 'United States' and len(paises) == 10", '`paises` tendría que tener los 10 países, de más a menos, con Estados Unidos (294) el primero: `df["Country"].value_counts()`. El `head(5)`, solo al mostrarlos.'],
        ["list(tres['Youtuber']) == ['Compás Dorado', 'Cine en Casa', 'Saltimbanqui Viaja']", '`tres` tendría que tener Compás Dorado, Cine en Casa y Saltimbanqui Viaja: ordena por `subscribers` de más a menos y quédate con `head(3)`.'],
        ["sorted(tres.columns) == ['Country', 'Youtuber', 'videos_30d']", '`tres` tendría que tener solo tres columnas: `Youtuber`, `Country` y `videos_30d`. Van en una lista, con doble corchete.'],
      ],
      pistas: [
        'Son cinco preguntas sueltas, y ninguna necesita un bucle. Para contar cuántas filas cumplen algo, suma la condición: cada `True` vale 1.',
        '`(df["created_year"] < 2005).sum()` para los antiguos. Los huecos: `huecos = df.isnull().sum()` y, en otra línea, `huecos[huecos > 0]`. Los tres: `df.sort_values("subscribers", ascending=False)`, las columnas entre dobles corchetes y `.head(3)`.',
      ],
      explicacion: [
        ['repetidas = df.duplicated().sum()', '14 filas idénticas: son canales que salían en las dos descargas.'],
        ['antiguos = (df["created_year"] < 2005).sum()', 'Uno, de 1970. Es la fecha que ponen muchos programas cuando **no saben** la de verdad.'],
        ['huecos = huecos[huecos > 0]', 'Una Series se filtra igual que una tabla. Faltan las vistas de 11 canales y el país de 60.'],
        ['paises = df["Country"].value_counts()', 'Estados Unidos, India y Brasil suman más de dos tercios de las filas. España no sale entre los cinco primeros.'],
        ['tres = orden[["Youtuber", "Country", "videos_30d"]].head(3)', '**Lo que te llevas:** India, Estados Unidos y Corea del Sur. Son los tres más grandes, y ninguno es de un país donde se hable español. Además, Cine en Casa **no ha subido nada** en un mes: no hay vídeo en el que anunciarse.'],
      ],
      errores: [
        'Contestar ya "los tres no valen" y cerrar el archivo. La directora te preguntará: "Vale, ¿y entonces cuáles?". Eso es el resto del caso.',
        'Creer que `Country` es el país de **quien mira**. Es donde está registrado el canal: un canal de Estados Unidos puede hablar en español.',
      ],
    },
    {
      id: 'e2', nivel: 2, tipo: 'huecos', titulo: 'Quitar lo justo',
      contexto: 'Hay tres problemas y cada uno se trata distinto. Las repetidas sobran. Un canal sin vistas no se puede valorar. Y el de 1970 es la cuenta de ayuda de la propia plataforma. Pero a cinco canales solo les falta el **año**, que no hace falta para anunciarse: esos se quedan.',
      enunciado: 'Completa el programa. Cuidado con el filtro del año: un hueco no es mayor ni menor que nada, así que hay que pedir **a propósito** que se queden los que no lo tienen.',
      archivos: ['canales.csv'],
      plantilla: `import pandas as pd

df = pd.read_csv("canales.csv")
print("Al empezar:", df.shape[0])

df = df.[[drop_duplicates]]()
print("Sin repetidas:", df.shape[0])

# Sin vistas no se puede valorar
df = df.dropna([[subset]]=["views_30d"])
print("Con vistas:", df.shape[0])

# Se quedan los de 2005 en adelante y los que no tienen año
con_anio = df["created_year"] >= 2005
sin_anio = df["created_year"].[[isnull]]()
df = df[con_anio [[|]] sin_anio]
print("Al acabar:", df.shape[0], "· sin año:", sin_anio.sum())

df.to_csv("canales_limpio.csv", index=False)`,
      solucion: `import pandas as pd

df = pd.read_csv("canales.csv")
print("Al empezar:", df.shape[0])

df = df.drop_duplicates()
print("Sin repetidas:", df.shape[0])

# Sin vistas no se puede valorar
df = df.dropna(subset=["views_30d"])
print("Con vistas:", df.shape[0])

# Se quedan los de 2005 en adelante y los que no tienen año
con_anio = df["created_year"] >= 2005
sin_anio = df["created_year"].isnull()
df = df[con_anio | sin_anio]
print("Al acabar:", df.shape[0], "· sin año:", sin_anio.sum())

df.to_csv("canales_limpio.csv", index=False)`,
      salida: `Al empezar: 814
Sin repetidas: 800
Con vistas: 789
Al acabar: 788 · sin año: 5`,
      pistas: [
        'Los dos primeros huecos son de limpieza: quitar filas repetidas y decir **en qué columna** se miran los huecos. El tercero pregunta si falta el dato, y el último une dos condiciones.',
        'Van, por orden: la función que empieza por `drop_` y habla de duplicados, el dato que también usa `duplicated` para elegir columnas (`sub…`), la pregunta `is…` de los huecos y el símbolo que significa "o" en un filtro.',
      ],
      explicacion: [
        ['df = df.drop_duplicates()', 'De 814 filas a **800**.'],
        ['df = df.dropna(subset=["views_30d"])', 'Solo mira las vistas. Sin `subset` se irían también los 60 canales sin país.'],
        ['sin_anio = df["created_year"].isnull()', 'Una columna de `True` y `False`: aquí, `True` en cinco canales.'],
        ['df = df[con_anio | sin_anio]', 'Con `|` basta con cumplir **una** de las dos. Con `&` no quedaría ninguno: nadie tiene año y a la vez no lo tiene.'],
        ['df.to_csv("canales_limpio.csv", index=False)', '**Lo que te llevas:** quedan **788** canales. Se han ido 12, y sabes decir por qué cada uno. A partir de aquí, cada paso empieza leyendo este archivo.'],
      ],
      errores: [
        'Rellenar las vistas que faltan con un 0. Un hueco es "no lo sé" y un 0 es "no lo ve nadie": esos canales acabarían los últimos sin tener culpa.',
        'Usar `dropna()` a secas: se borrarían más de 70 canales por un dato que no necesitas.',
      ],
    },
    {
      id: 'e3', nivel: 3, tipo: 'escribir', titulo: '¿Más vídeos, más suscriptores?',
      contexto: 'En la reunión, alguien del equipo propone otro criterio: "Busquemos canales que suban **muchísimos** vídeos. Cuanto más subes, más gente te sigue". Suena lógico, y nadie lo ha comprobado. Hazlo con un gráfico y con un número.',
      enunciado: '• `millones`: una columna nueva de `df` con los suscriptores en millones\n• Dibuja un **gráfico de puntos** con `uploads` abajo y `millones` a la izquierda. Llama a los ejes `Vídeos subidos` y `Suscriptores (millones)`. El título, el que tú quieras: que diga lo que se ve.\n• `r`: la correlación entre `uploads` y `subscribers`, con dos decimales\n• `mas_sube`: la **fila** del canal con más `uploads`\n• `por_delante`: cuántos canales tienen **más** suscriptores que él',
      archivos: ['canales_limpio.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
`,
      salida: `Correlación: 0.04
El que más sube: Zigzag Ritmos con 17985 vídeos
Tienen más suscriptores que él: 603 de 788`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
df["millones"] = df["subscribers"] / 1000000

plt.figure(figsize=(8, 4))
plt.scatter(df["uploads"], df["millones"], alpha=0.4)
plt.title("Subir más vídeos no va junto con tener más suscriptores")
plt.xlabel("Vídeos subidos")
plt.ylabel("Suscriptores (millones)")
plt.show()

r = round(df["uploads"].corr(df["subscribers"]), 2)
print("Correlación:", r)

mas_sube = df.loc[df["uploads"].idxmax()]
por_delante = (df["subscribers"] > mas_sube["subscribers"]).sum()
print("El que más sube:", mas_sube["Youtuber"], "con", mas_sube["uploads"], "vídeos")
print("Tienen más suscriptores que él:", por_delante, "de", df.shape[0])`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("canales_limpio.csv")
df["millones"] = df["subscribers"] / 1000000
sns.scatterplot(data=df, x="uploads", y="millones")
plt.title("Una nube sin forma")
plt.xlabel("Vídeos subidos")
plt.ylabel("Suscriptores (millones)")
plt.show()
r = round(df["millones"].corr(df["uploads"]), 2)
print(f"Correlación: {r}")
mas_sube = df.sort_values("uploads", ascending=False).iloc[0]
por_delante = len(df[df["millones"] > mas_sube["millones"]])
print(f"El que más sube: {mas_sube['Youtuber']} con {mas_sube['uploads']} vídeos")
print(f"Tienen más suscriptores que él: {por_delante} de {len(df)}")`,
      ],
      pruebas: [
        ["'millones' in df.columns and float(df['millones'].max()) == 231", 'La columna `millones` tendría que llegar a 231: `df["subscribers"] / 1000000`.'],
        ["r == 0.04", '`r` tendría que valer 0.04: `df["uploads"].corr(df["subscribers"])`, redondeado a dos decimales.'],
        ["not isinstance(mas_sube, str)", '`mas_sube` tiene que ser la fila entera, no solo el nombre: así puedes pedirle también los suscriptores. Es `df.loc[df["uploads"].idxmax()]`.'],
        ["mas_sube['Youtuber'] == 'Zigzag Ritmos'", '`mas_sube` tendría que ser la fila de Zigzag Ritmos: `df.loc[df["uploads"].idxmax()]`.'],
        ['por_delante != 604', 'Te has contado a ti mismo, o a los que empatan: se piden los que tienen **más**, con `>`.'],
        ['por_delante == 603', '`por_delante` tendría que valer 603: cuántas filas tienen más `subscribers` que `mas_sube["subscribers"]`.'],
      ],
      pistas: [
        'Primero el gráfico: lo que crees que **influye** va abajo. Después, el número que resume la nube. Para el último punto, compara toda la columna de suscriptores con un solo valor y suma los `True`.',
        '`plt.scatter(df["uploads"], df["millones"])`. La correlación: `df["uploads"].corr(df["subscribers"])`. La fila: `df.loc[df["uploads"].idxmax()]`, y luego `mas_sube["subscribers"]`.',
      ],
      explicacion: [
        ['plt.scatter(df["uploads"], df["millones"], alpha=0.4)', '`alpha` hace los puntos transparentes: donde se amontonan, se ve más oscuro. No sube hacia la derecha: es una alfombra.'],
        ['r = round(df["uploads"].corr(df["subscribers"]), 2)', '**0,04**, casi cero. Saber cuántos vídeos sube un canal no te dice nada de cuántos le siguen.'],
        ['mas_sube = df.loc[df["uploads"].idxmax()]', 'La fila entera del que más sube. Se usa como un diccionario.'],
        ['por_delante = (df["subscribers"] > mas_sube["subscribers"]).sum()', '**Lo que te llevas:** el canal que más vídeos ha subido, casi 18.000, tiene por delante a **603** de los 788. Subir mucho no sirve como criterio.'],
      ],
      errores: [
        'Concluir "subir vídeos no sirve para crecer". Aquí **solo** están los 800 que ya triunfaron. Para saber eso harían falta también los que fracasaron.',
        'Mirar solo el número. Una correlación de 0 también sale con una curva: por eso primero se dibuja.',
      ],
    },
    {
      id: 'e4', nivel: 4, tipo: 'escribir', titulo: 'Gigantes dormidos',
      contexto: 'La directora insiste: "Vale, vídeos no. Pero **a más suscriptores, más gente nos ve**. Eso no me lo discutas". Un suscriptor le dio a un botón hace años. Una vista es alguien mirando **este mes**. Comprueba si van juntas.',
      enunciado: '• `por_cien`: una columna nueva de `df` con las vistas del mes por cada **100 suscriptores**\n• `dormidos`: los canales con menos de 10. Y `pct_dormidos`: qué porcentaje son del total, con un decimal\n• `grandes`: los 10 canales con más suscriptores. Y `grandes_dormidos`: cuántos de ellos tienen menos de 10 en `por_cien`\n• `coinciden`: de los 20 con más suscriptores, cuántos están también entre los 20 con más `views_30d`\n• Dibuja las vistas del mes de `grandes`, en **millones**, con **barras tumbadas** (`plt.barh`). Llama a los ejes `Vistas del mes (millones)` (abajo) y `Canal` (a la izquierda). El título, el que tú quieras.',
      archivos: ['canales_limpio.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
`,
      salida: `Dormidos: 133 · 16.9 %
Entre los 10 más grandes: 4
En las dos listas de 20: 2`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")

df["por_cien"] = df["views_30d"] / df["subscribers"] * 100
dormidos = df[df["por_cien"] < 10]
pct_dormidos = round(dormidos.shape[0] / df.shape[0] * 100, 1)
print("Dormidos:", dormidos.shape[0], "·", pct_dormidos, "%")

por_subs = df.sort_values("subscribers", ascending=False)
por_vistas = df.sort_values("views_30d", ascending=False)

grandes = por_subs.head(10)
grandes_dormidos = (grandes["por_cien"] < 10).sum()
print("Entre los 10 más grandes:", grandes_dormidos)

coinciden = por_subs.head(20)["Youtuber"].isin(por_vistas.head(20)["Youtuber"]).sum()
print("En las dos listas de 20:", coinciden)

plt.figure(figsize=(8, 4))
plt.barh(grandes["Youtuber"], grandes["views_30d"] / 1000000, color="steelblue")
plt.title("De los diez más grandes, cuatro apenas se ven")
plt.xlabel("Vistas del mes (millones)")
plt.ylabel("Canal")
plt.tight_layout()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("canales_limpio.csv")
df["por_cien"] = 100 * df["views_30d"] / df["subscribers"]
dormidos = df[df["por_cien"] < 10]
pct_dormidos = round((df["por_cien"] < 10).mean() * 100, 1)
print(f"Dormidos: {len(dormidos)} · {pct_dormidos} %")
grandes = df.nlargest(10, "subscribers").copy()
grandes_dormidos = len(grandes[grandes["por_cien"] < 10])
print(f"Entre los 10 más grandes: {grandes_dormidos}")
a = list(df.nlargest(20, "subscribers")["Youtuber"])
coinciden = 0
for canal in df.nlargest(20, "views_30d")["Youtuber"]:
    if canal in a:
        coinciden += 1
print(f"En las dos listas de 20: {coinciden}")
grandes["m"] = grandes["views_30d"] / 1000000
sns.barplot(data=grandes, x="m", y="Youtuber")
plt.title("Grandes y dormidos")
plt.xlabel("Vistas del mes (millones)")
plt.ylabel("Canal")
plt.show()`,
      ],
      pruebas: [
        ["'por_cien' in df.columns", 'Falta la columna `por_cien` en `df`.'],
        ["round(float(df['por_cien'].max())) != 21", 'En `por_cien` falta multiplicar por 100: se piden las vistas por cada **100** suscriptores.'],
        ["round(float(df['por_cien'].max())) == 2114", '`por_cien` no da lo que toca: son las **vistas del mes** entre los suscriptores, por 100. Al revés saldrían los suscriptores por cada vista.'],
        ['dormidos.shape[0] == 133', '`dormidos` tendría que tener 133 canales: los que tienen menos de 10 en `por_cien`.'],
        ['pct_dormidos == 16.9', '`pct_dormidos` tendría que valer 16.9: los 133 dormidos entre los 788 canales, por 100.'],
        ["grandes.shape[0] == 10 and grandes.iloc[0]['Youtuber'] == 'Compás Dorado'", '`grandes` tendría que tener 10 filas, con Compás Dorado la primera: ordena por `subscribers` de más a menos y usa `head(10)`.'],
        ['grandes_dormidos == 4', '`grandes_dormidos` tendría que valer 4: de las 10 filas de `grandes`, las que tienen menos de 10 en `por_cien`.'],
        ['coinciden != 20', 'Te salen los 20 porque estás comparando una lista consigo misma. Una va ordenada por `subscribers` y la otra, por `views_30d`.'],
        ['coinciden == 2', '`coinciden` tendría que valer 2: saca los 20 nombres de cada lista y cuenta con `isin` cuántos de la primera están en la segunda.'],
      ],
      pistas: [
        'Necesitas la tabla ordenada de dos maneras, y guardar las dos. Para saber cuántos nombres están en las dos listas, `isin` da un `True` por cada uno que encuentra.',
        '`por_subs = df.sort_values("subscribers", ascending=False)` y lo mismo con `views_30d`. Después, `por_subs.head(20)["Youtuber"].isin(por_vistas.head(20)["Youtuber"]).sum()`. El gráfico: `plt.barh(grandes["Youtuber"], grandes["views_30d"] / 1000000)`.',
      ],
      explicacion: [
        ['df["por_cien"] = df["views_30d"] / df["subscribers"] * 100', 'Permite comparar un canal enorme con uno mediano. El canal del medio tiene unas 56 vistas por cada 100 suscriptores.'],
        ['dormidos = df[df["por_cien"] < 10]', '133 canales, el **16,9 %**. La mayoría apenas sube vídeos ya, y los suscriptores se quedan ahí.'],
        ['grandes_dormidos = (grandes["por_cien"] < 10).sum()', '**Cuatro** de los diez más grandes. Y dos de ellos, Cine en Casa y Saltimbanqui Viaja, son de los tres de la directora.'],
        ['coinciden = por_subs.head(20)["Youtuber"].isin(por_vistas.head(20)["Youtuber"]).sum()', 'Solo **2** de 20 están en las dos listas. No miden lo mismo.'],
        ['plt.barh(grandes["Youtuber"], grandes["views_30d"] / 1000000, color="steelblue")', '**Lo que te llevas:** los suscriptores son una **suma de años** y las vistas, lo que pasa ahora. Un anuncio se ve ahora. Este gráfico es el que hay que llevar a la reunión.'],
      ],
      errores: [
        'Tratar el 10 como una ley: es un corte que has elegido tú. Dilo, y prueba otro. Con 5 también saldrían dormidos tres de los diez más grandes.',
        'Cambiar "los que más suscriptores" por "los que más vistas" y quedarte tranquilo. Aún falta saber en qué idioma hablan y entre cuántos vídeos se reparten esas vistas.',
      ],
    },
    {
      id: 'e5', nivel: 4, tipo: 'corregir', titulo: 'El gráfico de la agencia',
      contexto: 'Llama una agencia: "Olvidad lo de siempre. **Lo que sube es la tecnología**: mirad el gráfico, llega tan alto como el entretenimiento. Y el **35,3 %** de los canales nuevos ya son de Tech". Venden un paquete de canales de tecnología, claro. Te mandan el código.',
      enunciado: 'No da ningún error, pero engaña **dos veces**. Ejecútalo y mira los números del eje de la izquierda en cada hueco.\n• Corrige el gráfico para que los cuatro huecos usen **la misma escala**. Siguen siendo cuatro, uno por categoría.\n• Corrige `pct_tech`: tiene que decir qué porcentaje de los canales **nuevos** (desde 2019) de estas cuatro categorías es de Tech, con un decimal.',
      archivos: ['canales_limpio.csv'],
      codigoConError: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
categorias = ["Entertainment", "Music", "Games", "Tech"]
cuatro = df[df["channel_type"].isin(categorias)]
por_anio = pd.crosstab(cuatro["created_year"], cuatro["channel_type"])

fig, axes = plt.subplots(1, 4, figsize=(12, 3))
for i in range(4):
    axes[i].plot(por_anio.index, por_anio[categorias[i]], marker="X", markerfacecolor="red")
    axes[i].set_title(categorias[i])
    axes[i].set_xlabel("Año de creación")
    axes[i].set_ylabel("Canales")
plt.tight_layout()
plt.show()

nuevos = cuatro[cuatro["created_year"] >= 2019]
nuevos_tech = (nuevos["channel_type"] == "Tech").sum()
todos_tech = (cuatro["channel_type"] == "Tech").sum()
pct_tech = round(nuevos_tech / todos_tech * 100, 1)
print("Canales nuevos:", nuevos.shape[0], "· de Tech:", nuevos_tech)
print("De los nuevos, son de Tech:", pct_tech, "%")`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
categorias = ["Entertainment", "Music", "Games", "Tech"]
cuatro = df[df["channel_type"].isin(categorias)]
por_anio = pd.crosstab(cuatro["created_year"], cuatro["channel_type"])

fig, axes = plt.subplots(1, 4, figsize=(12, 3), sharey=True)
for i in range(4):
    axes[i].plot(por_anio.index, por_anio[categorias[i]], marker="X", markerfacecolor="red")
    axes[i].set_title(categorias[i])
    axes[i].set_xlabel("Año de creación")
    axes[i].set_ylabel("Canales")
plt.tight_layout()
plt.show()

nuevos = cuatro[cuatro["created_year"] >= 2019]
nuevos_tech = (nuevos["channel_type"] == "Tech").sum()
pct_tech = round(nuevos_tech / nuevos.shape[0] * 100, 1)
print("Canales nuevos:", nuevos.shape[0], "· de Tech:", nuevos_tech)
print("De los nuevos, son de Tech:", pct_tech, "%")`,
      salida: `Canales nuevos: 52 · de Tech: 6
De los nuevos, son de Tech: 11.5 %`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("canales_limpio.csv")
categorias = ["Entertainment", "Music", "Games", "Tech"]
cuatro = df[df["channel_type"].isin(categorias)]
por_anio = pd.crosstab(cuatro["created_year"], cuatro["channel_type"])
fig, axes = plt.subplots(1, 4, figsize=(12, 3))
for i in range(4):
    axes[i].plot(por_anio.index, por_anio[categorias[i]], marker="X", markerfacecolor="red")
    axes[i].set_title(categorias[i])
    axes[i].set_xlabel("Año de creación")
    axes[i].set_ylabel("Canales")
    axes[i].set_ylim(0, 26)
plt.tight_layout()
plt.show()
nuevos = cuatro[cuatro["created_year"] >= 2019]
nuevos_tech = (nuevos["channel_type"] == "Tech").sum()
pct_tech = round((nuevos["channel_type"] == "Tech").mean() * 100, 1)
print("Canales nuevos:", nuevos.shape[0], "· de Tech:", nuevos_tech)
print("De los nuevos, son de Tech:", pct_tech, "%")`,
      ],
      pruebas: [
        ['nuevos.shape[0] == 52', '`nuevos` tendría que seguir con 52 canales: los de estas cuatro categorías creados desde 2019. Ese filtro ya estaba bien.'],
        ['pct_tech != 35.3', '`pct_tech` sigue en 35.3: divide entre **todos los de Tech**, y eso contesta a otra pregunta. "De los canales nuevos" quiere decir que abajo va `nuevos.shape[0]`.'],
        ['pct_tech == 11.5', '`pct_tech` tendría que valer 11.5: los 6 nuevos de Tech entre los 52 nuevos, por 100.'],
        ['all(_g(i).lim_y == _g(0).lim_y for i in range(4))', 'Cada hueco sigue con **su propia escala**. En `plt.subplots`, añade `sharey=True`: los cuatro comparten el eje de la izquierda.'],
        ['_g(0).lim_y[1] >= 25', 'La escala es la misma, pero corta la línea de Entertainment, que llega a 25. Con `sharey=True` se ajusta sola.'],
      ],
      pistas: [
        'En el primer hueco, arriba del todo pone 25. ¿Y en el de Tech? Para el porcentaje, lee la frase despacio: "de los canales nuevos". Lo que va después del "de" es lo que se pone abajo en la división.',
        'El gráfico se arregla con un dato más en `plt.subplots(…)`: el que comparte (`share…`) el eje `y`. El porcentaje, dividiendo `nuevos_tech` entre `nuevos.shape[0]`. La línea de `todos_tech` ya no hace falta.',
      ],
      explicacion: [
        ['fig, axes = plt.subplots(1, 4, figsize=(12, 3), sharey=True)', '**Primer arreglo.** Antes, el 2 de Tech quedaba a la misma altura que el 25 de Entertainment. Con la misma escala, Tech es una línea casi pegada al suelo.'],
        ['por_anio = pd.crosstab(cuatro["created_year"], cuatro["channel_type"])', 'Una fila por año y una columna por categoría. Pone un **0** en los años sin ninguno, y así la línea no se los salta.'],
        ['pct_tech = round(nuevos_tech / nuevos.shape[0] * 100, 1)', '**Segundo arreglo.** Son 6 de 52, el **11,5 %**. El 35,3 % era otra cosa: 6 de los 17 canales de Tech son nuevos.'],
        ['print("De los nuevos, son de Tech:", pct_tech, "%")', '**Lo que te llevas:** la agencia no ha inventado ningún número. Ha elegido una escala y un "de" que le convenían. Para comparar cuatro líneas, lo más claro es ponerlas **en un solo gráfico**.'],
      ],
      errores: [
        'Pasarte al otro lado y decir que Tech "no crece". Entre los nuevos pesa más que antes, pero son **seis** canales: con tan pocos no se puede afirmar gran cosa.',
        'Leer la caída del final como "ya nadie abre canales". Los recientes aún no han tenido tiempo de llegar a esta lista de gigantes.',
      ],
    },
    {
      id: 'e6', nivel: 4, tipo: 'escribir', titulo: 'En español y que se vean',
      contexto: 'Se acabó descartar: toca elegir. La app es para quien habla español, así que quieres canales de España, México, Argentina y Colombia. Y otra cosa: pagas por salir en **un vídeo**, no en todo el canal. Una cadena de noticias que sube 640 vídeos al mes suma muchas vistas, pero ¿cuántas tiene cada uno?',
      enunciado: 'La lista `paises` ya está hecha.\n• `activos`: los canales de esos países que han subido **4 vídeos o más** en 30 días. Un canal parado no te sirve.\n• Crea en `activos` la columna `vistas_video`: las vistas del mes entre los vídeos del mes\n• `lider_mes`: el **nombre** del canal de `activos` con más `views_30d`. Y `lider_video`: el nombre del que tiene más `vistas_video`\n• `candidatos`: los de `activos` con **300.000 o más** en `vistas_video`, de más a menos\nMuestra también cuántos candidatos hay de cada `channel_type`.',
      archivos: ['canales_limpio.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]
`,
      salida: `De esos países: 110 · activos: 95
Más vistas al mes: Tornasol 24 Horas
Más vistas por vídeo: Kopa Viaja
Candidatos: 24
channel_type
Entertainment    6
People           4
Education        4
Games            4
Music            2
Comedy           2
Howto            2
Name: count, dtype: int64`,
      solucion: `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]

en_espanol = df[df["Country"].isin(paises)]
activos = en_espanol[en_espanol["videos_30d"] >= 4].copy()
print("De esos países:", en_espanol.shape[0], "· activos:", activos.shape[0])

activos["vistas_video"] = activos["views_30d"] / activos["videos_30d"]

lider_mes = activos.loc[activos["views_30d"].idxmax()]["Youtuber"]
lider_video = activos.loc[activos["vistas_video"].idxmax()]["Youtuber"]
print("Más vistas al mes:", lider_mes)
print("Más vistas por vídeo:", lider_video)

candidatos = activos[activos["vistas_video"] >= 300000]
candidatos = candidatos.sort_values("vistas_video", ascending=False)
print("Candidatos:", candidatos.shape[0])
print(candidatos["channel_type"].value_counts())`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]
df["vistas_video"] = df["views_30d"] / df["videos_30d"]
en_espanol = df[df["Country"].isin(paises)]
activos = df[(df["Country"].isin(paises)) & (df["videos_30d"] > 3)]
print(f"De esos países: {len(en_espanol)} · activos: {len(activos)}")
lider_mes = activos.sort_values("views_30d", ascending=False).iloc[0]["Youtuber"]
lider_video = activos.sort_values("vistas_video", ascending=False)["Youtuber"].iloc[0]
print("Más vistas al mes:", lider_mes)
print("Más vistas por vídeo:", lider_video)
candidatos = activos.sort_values("vistas_video", ascending=False)
candidatos = candidatos[candidatos["vistas_video"] >= 300000]
print("Candidatos:", len(candidatos))
print(candidatos.groupby("channel_type")["Youtuber"].count().sort_values(ascending=False))`,
      ],
      compararSalida: false,
      pruebas: [
        ["(activos['videos_30d'] >= 4).all()", 'En `activos` quedan canales con menos de 4 vídeos. Los que tienen 0 dan vistas por vídeo **infinitas** (`inf`), y se pondrían los primeros.'],
        ['activos.shape[0] != 221 and activos["Country"].isin(["Spain", "Mexico", "Argentina", "Colombia"]).all()', 'En `activos` hay canales de otros países. Filtra también con `df["Country"].isin(paises)`.'],
        ['activos.shape[0] != 94', 'Te falta un canal: el que ha subido justo 4 vídeos también vale. Es `>=`, no `>`.'],
        ['activos.shape[0] == 95', '`activos` tendría que tener 95 canales: los de los cuatro países con 4 vídeos o más en 30 días.'],
        ["'vistas_video' in activos.columns and float(activos['vistas_video'].max()) == 2600000", '`vistas_video` no da lo que toca: es `views_30d` entre `videos_30d`, las dos del **mes**. `uploads` son los vídeos de toda la vida.'],
        ["lider_mes == 'Tornasol 24 Horas'", '`lider_mes` tendría que ser `"Tornasol 24 Horas"`: el nombre del que tiene más `views_30d` en `activos`.'],
        ["lider_video == 'Kopa Viaja'", '`lider_video` tendría que ser `"Kopa Viaja"`: el nombre del que tiene más `vistas_video` en `activos`.'],
        ['candidatos.shape[0] == 24', '`candidatos` tendría que tener 24 canales: los de `activos` con 300000 o más en `vistas_video`.'],
        ["list(candidatos['vistas_video']) == sorted(candidatos['vistas_video'], reverse=True)", 'A `candidatos` le falta el orden: de más a menos `vistas_video`. Guarda el resultado de `sort_values`.'],
      ],
      pistas: [
        'El orden importa: primero quién puede jugar (país y vídeos), después la división y al final el corte. Mira el primer ejemplo de «El caso»: si divides antes de filtrar, un canal parado se cuela arriba.',
        '`df["Country"].isin(paises)` y `videos_30d >= 4`. Al guardar `activos`, añade `.copy()`, porque le vas a crear una columna. El nombre del líder: `activos.loc[activos["views_30d"].idxmax()]["Youtuber"]`.',
      ],
      explicacion: [
        ['en_espanol = df[df["Country"].isin(paises)]', '110 de 788 canales. Hay 56 sin país que quizá hablen español: se quedan fuera, y se dice.'],
        ['activos = en_espanol[en_espanol["videos_30d"] >= 4].copy()', 'Uno por semana, como poco. `.copy()` deja claro que es una tabla nueva, y así le puedes añadir columnas sin avisos.'],
        ['activos["vistas_video"] = activos["views_30d"] / activos["videos_30d"]', 'Esto es lo que compras: la gente que ve **un** vídeo.'],
        ['lider_mes = activos.loc[activos["views_30d"].idxmax()]["Youtuber"]', 'Tornasol 24 Horas suma casi 95 millones de vistas al mes, pero con 640 vídeos: **148.000** cada uno. No llega ni a candidato.'],
        ['candidatos = activos[activos["vistas_video"] >= 300000]', '**Lo que te llevas:** de 800 canales a **24**. Ninguno es de tecnología y cuatro son de educación, que a una app de idiomas le encaja muy bien.'],
      ],
      errores: [
        'Usar `uploads` en la división: mezclarías las vistas de un mes con los vídeos de diez años.',
        'Olvidar que las vistas del mes también son de vídeos **viejos**. Por eso `vistas_video` es una aproximación. Antes de firmar, pide al canal las cifras de sus últimos vídeos.',
      ],
    },
    {
      id: 'e7', nivel: 5, tipo: 'escribir', titulo: 'Lo que cuesta que te vean',
      contexto: 'Una agencia te manda las tarifas: lo que pide cada canal por mencionar la app en un vídeo. Están escritas a mano, con mayúsculas y espacios donde no toca (`"CAPICÚA BROMAS"`, `"lumbre vlogs"`…). Un canal de 7.000 € y otro de 29.000 € no se comparan por el precio, sino por lo que cuesta llegar a **mil personas**.',
      enunciado: '`candidatos` ya está hecho, y `tarifas` tiene las columnas `canal` y `precio`.\n• Crea en las dos tablas la columna `clave`: el nombre en minúsculas y **sin espacios** delante ni detrás\n• `union`: todos los candidatos, con su precio al lado si lo hay\n• `sin_precio`: la **lista** de nombres (`Youtuber`) que se han quedado sin precio\n• `oferta`: los que sí tienen precio, con la columna `coste_mil`, los euros por cada **mil vistas** de un vídeo, con un decimal. De más barato a más caro.\n• `r_subs` y `r_vistas`: la correlación del `precio` con `subscribers` y con `vistas_video`, en `oferta`, con dos decimales\nMuestra las 5 primeras filas de `oferta`.',
      archivos: ['canales_limpio.csv', 'tarifas.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]
activos = df[(df["Country"].isin(paises)) & (df["videos_30d"] >= 4)].copy()
activos["vistas_video"] = activos["views_30d"] / activos["videos_30d"]
candidatos = activos[activos["vistas_video"] >= 300000].copy()

tarifas = pd.read_csv("tarifas.csv")
`,
      salida: `Candidatos: 24 · sin precio: ['Cucurucho Records', 'Garabato Risas']
              Youtuber  precio  vistas_video  coste_mil
22          Kopa Viaja  6500.0     2600000.0        2.5
16    Vaivén Lecciones  7500.0      720000.0       10.4
18    Pistacho Aprende  7000.0      609000.0       11.5
19  Pentagrama Ciencia  6500.0      510000.0       12.7
12      Capicúa Bromas  8500.0      557000.0       15.3
El precio va con los suscriptores: 0.98 · con las vistas por vídeo: -0.08`,
      solucion: `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]
activos = df[(df["Country"].isin(paises)) & (df["videos_30d"] >= 4)].copy()
activos["vistas_video"] = activos["views_30d"] / activos["videos_30d"]
candidatos = activos[activos["vistas_video"] >= 300000].copy()

tarifas = pd.read_csv("tarifas.csv")

candidatos["clave"] = candidatos["Youtuber"].str.strip().str.lower()
tarifas["clave"] = tarifas["canal"].str.strip().str.lower()
union = pd.merge(candidatos, tarifas, on="clave", how="left")

sin_precio = list(union[union["precio"].isnull()]["Youtuber"])
print("Candidatos:", union.shape[0], "· sin precio:", sin_precio)

oferta = union.dropna(subset=["precio"]).copy()
oferta["coste_mil"] = (oferta["precio"] / oferta["vistas_video"] * 1000).round(1)
oferta = oferta.sort_values("coste_mil")
print(oferta[["Youtuber", "precio", "vistas_video", "coste_mil"]].head(5))

r_subs = round(oferta["precio"].corr(oferta["subscribers"]), 2)
r_vistas = round(oferta["precio"].corr(oferta["vistas_video"]), 2)
print("El precio va con los suscriptores:", r_subs, "· con las vistas por vídeo:", r_vistas)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("canales_limpio.csv")
paises = ["Spain", "Mexico", "Argentina", "Colombia"]
activos = df[(df["Country"].isin(paises)) & (df["videos_30d"] >= 4)].copy()
activos["vistas_video"] = activos["views_30d"] / activos["videos_30d"]
candidatos = activos[activos["vistas_video"] >= 300000].copy()
tarifas = pd.read_csv("tarifas.csv")

def limpiar(nombre):
    return nombre.lower().strip()

candidatos["clave"] = candidatos["Youtuber"].apply(limpiar)
tarifas["clave"] = tarifas["canal"].apply(limpiar)
union = candidatos.merge(tarifas, how="left", on="clave")
sin_precio = []
for i in range(len(union)):
    if pd.isnull(union.loc[i, "precio"]):
        sin_precio.append(union.loc[i, "Youtuber"])
print(f"Candidatos: {len(union)} · sin precio: {sin_precio}")
oferta = union[union["precio"].notnull()].copy()
oferta["coste_mil"] = round(oferta["precio"] / (oferta["vistas_video"] / 1000), 1)
oferta = oferta.sort_values(by="coste_mil")
print(oferta[["Youtuber", "precio", "vistas_video", "coste_mil"]].head())
r_subs = round(oferta["subscribers"].corr(oferta["precio"]), 2)
r_vistas = round(oferta["vistas_video"].corr(oferta["precio"]), 2)
print(f"El precio va con los suscriptores: {r_subs} · con las vistas por vídeo: {r_vistas}")`,
      ],
      compararSalida: false,
      pruebas: [
        ["'clave' in candidatos.columns and 'clave' in tarifas.columns", 'Falta la columna `clave` en alguna de las dos tablas. Tiene que estar en las dos, porque es por donde se unen.'],
        ["not tarifas['clave'].str.contains('[A-ZÁÉÍÓÚÑ]').any()", 'En la `clave` de `tarifas` quedan mayúsculas. Añade `.str.lower()`.'],
        ["(tarifas['clave'] == tarifas['clave'].str.strip()).all()", 'En la `clave` de `tarifas` quedan espacios delante o detrás. No se ven al mostrarla, pero para Python el nombre es otro. Añade `.str.strip()`.'],
        ["candidatos['clave'].isin(tarifas['clave']).sum() == 22", 'Las claves de las dos tablas no coinciden: haz **lo mismo** en las dos, minúsculas y sin espacios.'],
        ['union.shape[0] != 22', 'En `union` faltan los candidatos sin precio: han desaparecido sin avisar. Para que se queden, `how="left"`, con `candidatos` primero.'],
        ['union.shape[0] == 24', '`union` tendría que tener 24 filas, una por candidato: `pd.merge(candidatos, tarifas, on="clave", how="left")`.'],
        ["sorted(sin_precio) == ['Cucurucho Records', 'Garabato Risas']", '`sin_precio` tendría que ser una lista con dos nombres, Cucurucho Records y Garabato Risas: los de `union` con el `precio` vacío.'],
        ['oferta.shape[0] == 22', '`oferta` tendría que tener 22 canales, los que tienen precio: `union.dropna(subset=["precio"])`.'],
        ["'coste_mil' in oferta.columns and float(oferta['coste_mil'].max()) != 0.1", 'Eso es lo que cuesta **una** vista. Multiplica por 1000 antes de redondear.'],
        ["float(oferta['coste_mil'].min()) == 2.5 and float(oferta['coste_mil'].max()) == 59.1", '`coste_mil` tendría que ir de 2.5 a 59.1: el precio entre `vistas_video`, por 1000 y con un decimal.'],
        ["oferta.iloc[0]['Youtuber'] == 'Kopa Viaja' and oferta.iloc[1]['Youtuber'] == 'Vaivén Lecciones'", '`oferta` tendría que empezar por el más **barato**, Kopa Viaja. Guarda el resultado de `sort_values("coste_mil")`.'],
        ['r_subs == 0.98 and r_vistas == -0.08', '`r_subs` tendría que valer 0.98, y `r_vistas`, -0.08: `oferta["precio"].corr(…)` con cada columna, y dos decimales.'],
      ],
      pistas: [
        'Son tres trabajos: igualar los nombres, unir **sin perder** a nadie y calcular. En una columna de textos, los métodos llevan `.str` delante, y se pueden encadenar.',
        '`tarifas["canal"].str.strip().str.lower()`. La unión: `pd.merge(candidatos, tarifas, on="clave", how="left")`. Los que faltan: `union[union["precio"].isnull()]["Youtuber"]`. El coste: `precio / vistas_video * 1000`.',
      ],
      explicacion: [
        ['tarifas["clave"] = tarifas["canal"].str.strip().str.lower()', '`strip` quita los espacios de los lados y `lower` pasa a minúsculas. Sin esto solo coincidirían **3** de los 22.'],
        ['union = pd.merge(candidatos, tarifas, on="clave", how="left")', '`left` conserva a los 24 candidatos. Los canales de la agencia que no son candidatos se quedan fuera.'],
        ['sin_precio = list(union[union["precio"].isnull()]["Youtuber"])', 'Dos. No es un error: es una llamada pendiente. Quizá no hacen publicidad.'],
        ['oferta["coste_mil"] = (oferta["precio"] / oferta["vistas_video"] * 1000).round(1)', 'En publicidad se llama **CPM**, coste por mil. Va de 2,5 a 59,1 €: llegar a la misma gente puede costar más de veinte veces más.'],
        ['r_subs = round(oferta["precio"].corr(oferta["subscribers"]), 2)', '**Lo que te llevas:** los canales cobran por sus **suscriptores** (0,98), no por sus vistas (−0,08). Quien compre por vistas encontrará gangas. Y una, Kopa Viaja, es demasiado buena: 2,5 €. Eso hay que mirarlo.'],
      ],
      errores: [
        'Usar un `inner` y no enterarte de que faltan dos candidatos. Después de cada unión, cuenta las filas.',
        'Firmar con Kopa Viaja esta misma tarde "antes de que suba el precio". Cuando un número es cuatro veces mejor que el segundo, casi siempre hay algo raro **en el dato**.',
      ],
    },
    {
      id: 'e8', nivel: 5, tipo: 'escribir', titulo: 'Un mes no es un canal',
      contexto: 'Kopa Viaja: un vídeo normal de 2,6 millones de vistas por 6.500 €. O es la ganga del año, o el mes que has mirado no fue un mes cualquiera. Has pedido las vistas por vídeo de los **seis últimos meses** de cada canal.',
      enunciado: '`candidatos.csv` tiene los 22 canales con precio del paso 7. `vistas_mes.csv` tiene una fila por canal y mes: `canal`, `mes` y `vistas_video`.\n• `normal`: por cada `canal`, la **mediana** de sus seis meses, en una columna llamada `normal`\n• `tabla`: los candidatos, con su `normal` al lado\n• En `tabla`, la columna `veces`: las `vistas_video` de junio entre `normal`, con un decimal. Y `coste_normal`: los euros por cada mil vistas **normales**, con un decimal\n• `virales`: la **lista** de canales con más de 2 en `veces`\n• Ordena `tabla` de menos a más `coste_normal` y muestra las 5 primeras filas\n• Dibuja en **un solo gráfico** dos líneas, `Kopa Viaja` y `Vaivén Lecciones`: abajo, `mes`, y a la izquierda, `vistas_video`. Con esos nombres en la leyenda. Llama a los ejes `Mes` y `Vistas por vídeo`. El título, el que tú quieras.',
      archivos: ['candidatos.csv', 'vistas_mes.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")
`,
      salida: `Con un mes fuera de lo normal: ['Kopa Viaja']
                canal  coste_mil  veces  coste_normal
1    Vaivén Lecciones       10.4    1.1          11.0
2    Pistacho Aprende       11.5    1.1          13.0
3  Pentagrama Ciencia       12.7    1.1          13.5
4      Capicúa Bromas       15.3    0.9          14.4
5      Zigzag Aprende       16.7    0.9          15.0`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")

normal = meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()
tabla = pd.merge(candidatos, normal, on="canal", how="left")

tabla["veces"] = (tabla["vistas_video"] / tabla["normal"]).round(1)
tabla["coste_normal"] = (tabla["precio"] / tabla["normal"] * 1000).round(1)

virales = list(tabla[tabla["veces"] > 2]["canal"])
print("Con un mes fuera de lo normal:", virales)

tabla = tabla.sort_values("coste_normal")
print(tabla[["canal", "coste_mil", "veces", "coste_normal"]].head(5))

plt.figure(figsize=(8, 4))
for canal in ["Kopa Viaja", "Vaivén Lecciones"]:
    suyo = meses[meses["canal"] == canal]
    plt.plot(suyo["mes"], suyo["vistas_video"], marker="X", label=canal)
plt.title("Kopa Viaja solo gana en junio")
plt.xlabel("Mes")
plt.ylabel("Vistas por vídeo")
plt.legend()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")
normal = meses.groupby("canal")["vistas_video"].median().reset_index()
normal.columns = ["canal", "normal"]
tabla = candidatos.merge(normal, on="canal")
tabla["veces"] = round(tabla["vistas_video"] / tabla["normal"], 1)
tabla["coste_normal"] = round(1000 * tabla["precio"] / tabla["normal"], 1)
tabla = tabla.sort_values(by="coste_normal")
virales = []
for canal, veces in zip(tabla["canal"], tabla["veces"]):
    if veces > 2:
        virales.append(canal)
print("Con un mes fuera de lo normal:", virales)
print(tabla[["canal", "coste_mil", "veces", "coste_normal"]].head())
dos = meses[meses["canal"].isin(["Kopa Viaja", "Vaivén Lecciones"])]
sns.lineplot(data=dos, x="mes", y="vistas_video", hue="canal")
plt.title("Un solo mes")
plt.xlabel("Mes")
plt.ylabel("Vistas por vídeo")
plt.show()`,
      ],
      pruebas: [
        ["'canal' in getattr(normal, 'columns', []) and 'normal' in normal.columns", '`normal` tiene que ser una tabla con dos columnas, `canal` y `normal`. Usa `agg(normal=("vistas_video", "median"))` y acaba con `.reset_index()`, para que `canal` vuelva a ser una columna.'],
        ["round(float(normal.set_index('canal').loc['Kopa Viaja', 'normal'])) != 685000", 'Has usado la **media**, y a Kopa Viaja se la dispara un solo mes. Se pide la mediana: `"median"`.'],
        ["float(normal.set_index('canal').loc['Kopa Viaja', 'normal']) == 310000", 'La mediana de Kopa Viaja tendría que ser 310000. Agrupa `meses` por `canal`.'],
        ['tabla.shape[0] == 22', '`tabla` tendría que tener 22 filas, una por canal. Si te salen 132, has unido los meses sin resumirlos antes.'],
        ["'veces' in tabla.columns and float(tabla['veces'].max()) == 8.4", '`veces` tendría que llegar a 8.4: las `vistas_video` de junio entre `normal`, con un decimal.'],
        ["'coste_normal' in tabla.columns and float(tabla['coste_normal'].min()) == 11.0 and float(tabla['coste_normal'].max()) == 55.8", '`coste_normal` tendría que ir de 11.0 a 55.8: el precio entre `normal`, por 1000 y con un decimal.'],
        ["list(virales) == ['Kopa Viaja']", '`virales` tendría que ser una lista con un solo nombre, `"Kopa Viaja"`: los canales con más de 2 en `veces`.'],
        ["tabla.iloc[0]['canal'] == 'Vaivén Lecciones'", 'Al ordenar `tabla` por `coste_normal`, el primero tendría que ser Vaivén Lecciones. ¿Has guardado el resultado de `sort_values`?'],
      ],
      pistas: [
        'Primero resume los meses, para tener una fila por canal, y después une. Es el segundo ejemplo de «El caso». Para el gráfico, un bucle con los dos nombres: en cada vuelta, filtra y dibuja una línea.',
        '`meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()`. En el bucle: `suyo = meses[meses["canal"] == canal]` y `plt.plot(suyo["mes"], suyo["vistas_video"], label=canal)`. El `plt.legend()`, después del bucle.',
      ],
      explicacion: [
        ['normal = meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()', 'De 132 filas a 22. La mediana es el mes "del medio": un mes disparado no la mueve.'],
        ['tabla["veces"] = (tabla["vistas_video"] / tabla["normal"]).round(1)', 'Un detector de rarezas. En 21 canales sale entre 0,9 y 1,2. En Kopa Viaja, **8,4**.'],
        ['tabla["coste_normal"] = (tabla["precio"] / tabla["normal"] * 1000).round(1)', 'Kopa Viaja pasa de 2,5 a **21 €** y del primer puesto al duodécimo. No era una ganga.'],
        ['    plt.plot(suyo["mes"], suyo["vistas_video"], marker="X", label=canal)', 'Las dos líneas en el mismo gráfico y con la misma escala: así se comparan bien.'],
        ['plt.title("Kopa Viaja solo gana en junio")', '**Lo que te llevas:** el anuncio saldrá en un vídeo **futuro**, y lo más probable es que sea normal. Con la media, Kopa Viaja seguiría la primera (9,5 €): seis meses no arreglan nada si los resumes mal.'],
      ],
      errores: [
        'Tachar a Kopa Viaja de tramposo. Tuvo un mes extraordinario, quizá por un vídeo viral, y es mérito suyo. Solo que no puedes pagar contando con que se repita.',
        'Usar la mediana sin mirar la línea. Si un canal creciera cada mes, la mediana se quedaría **corta**, y si se hundiera, larga.',
      ],
    },
    {
      id: 'e9', nivel: 5, tipo: 'escribir', titulo: 'Gastar 60.000 €',
      contexto: 'La directora ha cedido a medias: "Vale, en español. Pero **los más grandes** en español". Hay dos formas de recorrer la misma lista: por lo que cuesta cada mil vistas o por suscriptores. Con el mismo dinero, ¿cuánta gente te ve en cada una?',
      enunciado: 'La tabla `tabla` ya tiene `normal` y `coste_normal`.\n• Crea la función `elegir(ordenada, dinero)`: recorre los canales **en el orden en que vienen** y se queda con cada uno que quepa en el dinero que queda. Se puede gastar justo. Si uno no cabe, prueba con el siguiente. Devuelve la **lista** de nombres.\n• `por_coste`: lo que elige con 60000 € de más barato a más caro (`coste_normal`)\n• `por_tamano`: lo que elige con 60000 € de más a menos `subscribers`\n• `planes`: un DataFrame con una fila por plan (primero `por_coste`) y las columnas `plan` (`"Por coste"` y `"Por tamaño"`), `canales` (cuántos), `gasto` (en euros), `vistas` (la suma de `normal`) y `coste_mil` (con un decimal)',
      archivos: ['candidatos.csv', 'vistas_mes.csv'],
      codigoInicial: `import pandas as pd

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")
normal = meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()
tabla = pd.merge(candidatos, normal, on="canal", how="left")
tabla["coste_normal"] = (tabla["precio"] / tabla["normal"] * 1000).round(1)
`,
      salida: `Por coste: ['Vaivén Lecciones', 'Pistacho Aprende', 'Pentagrama Ciencia', 'Capicúa Bromas', 'Zigzag Aprende', 'Nébula Partidas', 'Aurora Circo', 'Telaraña Viaja']
Por tamaño: ['Serpentina Sorpresas', 'Pandereta Sesiones', 'Capicúa Bromas']
         plan  canales  gasto     vistas  coste_mil
0   Por coste        8  58800  4000000.0       14.7
1  Por tamaño        3  60000  1750000.0       34.3`,
      solucion: `import pandas as pd

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")
normal = meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()
tabla = pd.merge(candidatos, normal, on="canal", how="left")
tabla["coste_normal"] = (tabla["precio"] / tabla["normal"] * 1000).round(1)

def elegir(ordenada, dinero):
    """Recorre los canales por orden y se queda con los que caben en el dinero."""
    lista = []
    for canal, precio in zip(ordenada["canal"], ordenada["precio"]):
        if precio <= dinero:
            lista.append(canal)
            dinero = dinero - precio
    return lista

por_coste = elegir(tabla.sort_values("coste_normal"), 60000)
por_tamano = elegir(tabla.sort_values("subscribers", ascending=False), 60000)
print("Por coste:", por_coste)
print("Por tamaño:", por_tamano)

filas = []
for nombre, lista in [("Por coste", por_coste), ("Por tamaño", por_tamano)]:
    elegidos = tabla[tabla["canal"].isin(lista)]
    gasto = elegidos["precio"].sum()
    vistas = elegidos["normal"].sum()
    filas.append([nombre, len(lista), gasto, vistas, round(gasto / vistas * 1000, 1)])

planes = pd.DataFrame(filas, columns=["plan", "canales", "gasto", "vistas", "coste_mil"])
print(planes)`,
      tambienValen: [
        `import pandas as pd

candidatos = pd.read_csv("candidatos.csv")
meses = pd.read_csv("vistas_mes.csv")
normal = meses.groupby("canal").agg(normal=("vistas_video", "median")).reset_index()
tabla = pd.merge(candidatos, normal, on="canal", how="left")
tabla["coste_normal"] = (tabla["precio"] / tabla["normal"] * 1000).round(1)

def elegir(ordenada, dinero):
    lista = []
    gastado = 0
    for i in range(len(ordenada)):
        fila = ordenada.iloc[i]
        if gastado + fila["precio"] <= dinero:
            gastado += fila["precio"]
            lista.append(fila["canal"])
    return lista

por_coste = elegir(tabla.sort_values(by="coste_normal"), 60000)
por_tamano = elegir(tabla.sort_values(by="subscribers", ascending=False), 60000)
print("Por coste:", por_coste)
print("Por tamaño:", por_tamano)
a = tabla[tabla["canal"].isin(por_coste)]
b = tabla[tabla["canal"].isin(por_tamano)]
planes = pd.DataFrame({
    "plan": ["Por coste", "Por tamaño"],
    "canales": [len(a), len(b)],
    "gasto": [a["precio"].sum(), b["precio"].sum()],
    "vistas": [a["normal"].sum(), b["normal"].sum()]
})
planes["coste_mil"] = (planes["gasto"] / planes["vistas"] * 1000).round(1)
print(planes)`,
      ],
      compararSalida: false,
      pruebas: [
        ['elegir(pd.DataFrame({"canal": ["a", "b", "c"], "precio": [5, 9, 2]}), 8) is not None', '`elegir` no devuelve nada: le falta el `return`.'],
        ['list(elegir(pd.DataFrame({"canal": ["a", "b", "c"], "precio": [5, 9, 2]}), 8)) != ["a"]', '`elegir` se para demasiado pronto. Si un canal no cabe, hay que **seguir** con el siguiente: sin `break`, y con el `return` fuera del bucle.'],
        ['list(elegir(pd.DataFrame({"canal": ["a", "b", "c"], "precio": [5, 7, 2]}), 8)) != ["a", "b", "c"]', '`elegir` gasta más de lo que hay: cada vez que eliges un canal, **resta** su precio del dinero.'],
        ['list(elegir(pd.DataFrame({"canal": ["a", "b"], "precio": [5, 3]}), 8)) == ["a", "b"]', 'Con 8 €, un canal de 5 y otro de 3 caben justos. Se puede gastar todo: es `<=`, no `<`.'],
        ['list(elegir(pd.DataFrame({"canal": ["a", "b", "c"], "precio": [5, 9, 2]}), 8)) == ["a", "c"]', 'Con otra tabla, `elegir` no da lo que toca. Dentro usa `ordenada` y `dinero`, lo que recibe, y no `tabla` ni 60000.'],
        ["list(por_coste) == ['Vaivén Lecciones', 'Pistacho Aprende', 'Pentagrama Ciencia', 'Capicúa Bromas', 'Zigzag Aprende', 'Nébula Partidas', 'Aurora Circo', 'Telaraña Viaja']", '`por_coste` tendría que tener 8 canales y empezar por Vaivén Lecciones. Pásale la tabla ordenada por `coste_normal`, de menos a más.'],
        ["list(por_tamano) == ['Serpentina Sorpresas', 'Pandereta Sesiones', 'Capicúa Bromas']", '`por_tamano` tendría que ser Serpentina Sorpresas, Pandereta Sesiones y Capicúa Bromas. Pásale la tabla ordenada por `subscribers`, de **más a menos**.'],
        ["list(planes.columns) == ['plan', 'canales', 'gasto', 'vistas', 'coste_mil'] and planes.shape[0] == 2", '`planes` tendría que tener dos filas y las columnas `plan`, `canales`, `gasto`, `vistas` y `coste_mil`, en ese orden.'],
        ["[int(n) for n in planes['canales']] == [8, 3] and [int(n) for n in planes['gasto']] == [58800, 60000]", 'En `planes`, los canales tendrían que ser 8 y 3, y el gasto, 58800 y 60000. Filtra `tabla` con `isin` y suma `precio`.'],
        ["[int(n) for n in planes['vistas']] == [4000000, 1750000]", '`vistas` tendría que ser 4000000 y 1750000: la suma de `normal`, no la de `vistas_video`, que es solo junio.'],
        ["[float(n) for n in planes['coste_mil']] == [14.7, 34.3]", '`coste_mil` tendría que ser 14.7 y 34.3: el gasto del plan entre **sus** vistas, por 1000. No es la media de los costes de cada canal.'],
      ],
      pistas: [
        'La función es la del tercer ejemplo de «El caso», pero recibe una tabla. No ordena nada: el orden se lo das tú al llamarla, y por eso sirve para los dos planes.',
        '`for canal, precio in zip(ordenada["canal"], ordenada["precio"]):`. Dentro: `if precio <= dinero:`, el `append` y la resta. Para los totales de un plan: `tabla[tabla["canal"].isin(lista)]`, y sumas `precio` y `normal`.',
      ],
      explicacion: [
        ['        if precio <= dinero:', '`dinero` es lo que **queda**. Con `<`, el plan por tamaño se dejaría fuera a Capicúa Bromas, que cuesta justo lo que sobra.'],
        ['por_tamano = elegir(tabla.sort_values("subscribers", ascending=False), 60000)', 'La misma función con otro orden. Los dos primeros ya se llevan 51.500 €.'],
        ['    elegidos = tabla[tabla["canal"].isin(lista)]', 'De la lista de nombres se vuelve a la tabla, para poder sumar.'],
        ['    filas.append([nombre, len(lista), gasto, vistas, round(gasto / vistas * 1000, 1)])', 'El coste del plan es el total entre el total.'],
        ['print(planes)', '**Lo que te llevas:** por coste, **4 millones** de vistas en 8 canales. Por tamaño, 1,75 millones en 3. Más del doble de gente y 1.200 € menos. Y si un vídeo sale mal, te quedan otros siete.'],
      ],
      errores: [
        'Presentar los 4 millones como 4 millones de **personas**. Son vistas: quien siga a dos de estos canales cuenta dos veces.',
        'Creer que ir por orden da siempre el mejor plan posible. Es una regla sencilla y casi siempre buena, pero otra combinación podría aprovechar los 1.200 € que sobran.',
      ],
    },
    {
      id: 'e10', nivel: 5, tipo: 'test', titulo: '¿Qué le dirías a la directora?',
      contexto: 'Firma el viernes. Tienes esto:\n• De los tres canales más grandes, ninguno es de un país donde se hable español, y dos están **dormidos**.\n• Los canales cobran según sus suscriptores, no según lo que se ven.\n• Por coste: 8 canales, 58.800 € y **4 millones** de vistas normales. Los tres más baratos por cada mil vistas son de **educación**: 21.000 € y 1,7 millones de vistas.\n• Por tamaño, en español: 3 canales, 60.000 € y 1,75 millones.\n• Kopa Viaja parecía una ganga por **un** mes fuera de lo normal.\n• Lo que nadie sabe todavía: cuánta gente que ve la mención **se descarga** la app.',
      enunciado: 'La directora pregunta: "Muy bien. ¿A quién llamo?". ¿Qué le recomiendas?',
      opciones: [
        { texto: 'A los tres de educación primero, por 21.000 €, y a cada uno con su propio código de descuento. Con las descargas de cada código, decidir si se compran los otros cinco.', porque: 'Son los más baratos por cada mil vistas y su público ya quiere **aprender**. El código mide lo único que falta en los datos, y si sale mal, aún quedan 39.000 € para cambiar de idea.' },
        { texto: 'A los ocho del plan por coste, este viernes: 4 millones de vistas es más del doble que la otra opción.', porque: 'Es el mejor plan en vistas, pero una vista no es una descarga. Si lo gastas todo a la vez, cuando descubras qué canal funciona ya no quedará dinero. Mejor los mismos canales, **en dos tandas**.' },
        { texto: 'A los tres más grandes en español: tienen más suscriptores, y eso da prestigio.', porque: 'Por el mismo dinero te ve menos de la mitad de gente, 1,75 millones frente a 4. El prestigio puede importar, pero hay que saber que cuesta eso.' },
        { texto: 'A Kopa Viaja, y negociar varios vídeos: 2,6 millones de vistas por 6.500 € no se encuentran todos los días.', porque: 'Eso pasó en junio, un solo mes. En los otros cinco meses, uno de sus vídeos no pasó de 330.000 vistas. Pagarías por un golpe de suerte **que ya ha ocurrido**.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**¿Esta columna mide lo que compro?** Los suscriptores se suman durante años. Las vistas pasan ahora.',
      '**Para comparar grandes y pequeños, divide:** vistas por cada 100 suscriptores, vistas por vídeo, euros por cada mil vistas.',
      '**Filtra antes de dividir:** algo entre 0 da `inf` y se pone el primero de la lista.',
      '**¿Cuántos están en las dos listas?** `a.isin(b).sum()`.',
      '**Varios huecos, una escala:** `plt.subplots(1, 4, sharey=True)`. Sin eso, un 2 parece un 25.',
      '**"De los nuevos, cuántos son…":** lo que va después del "de" es lo que se pone abajo en la división.',
      '**Unir por nombres:** antes, `.str.strip().str.lower()` en las dos tablas. Después, cuenta los huecos.',
      '**Un mes raro no es lo normal:** usa la **mediana** de varios meses, y desconfía de lo que sea mucho mejor que el resto.',
    ],
    codigo: `import pandas as pd

canales = pd.DataFrame({
    "canal": ["Ana Cocina", "Leo Juega", "Mar Viaja"],
    "vistas": [900000, 400000, 50000],
    "videos": [30, 4, 0]
})
tarifas = pd.DataFrame({"canal": [" ANA COCINA", "leo juega "], "precio": [600, 900]})

# Filtrar antes de dividir
activos = canales[canales["videos"] >= 1].copy()
activos["por_video"] = activos["vistas"] / activos["videos"]

# Igualar los nombres antes de unir
activos["clave"] = activos["canal"].str.strip().str.lower()
tarifas["clave"] = tarifas["canal"].str.strip().str.lower()
tabla = pd.merge(activos, tarifas[["clave", "precio"]], on="clave", how="left")

# Euros por cada mil vistas de un vídeo
tabla["coste_mil"] = (tabla["precio"] / tabla["por_video"] * 1000).round(1)
print(tabla[["canal", "por_video", "coste_mil"]].sort_values("coste_mil"))`,
  },

  test: [
    {
      pregunta: 'Una tienda calcula las ventas por empleado con `tiendas["ventas"] / tiendas["empleados"]`. En una fila, los empleados son 0 y las ventas, 500. ¿Qué pasa?',
      opciones: [
        'Sale `inf`, y al ordenar de más a menos esa tienda queda la primera',
        'Da un error y el programa se para',
        'Sale 0, porque no hay empleados',
        'pandas quita esa fila',
      ],
      correcta: 0,
      explicacion: 'Con números sueltos, Python sí da un error. En una columna de pandas sale **infinito**, sin avisar. Por eso primero se filtra: `tiendas[tiendas["empleados"] >= 1]`.',
    },
    {
      pregunta: 'Un informe dice: "El 40 % de los clientes nuevos son de Sevilla". Miras la cuenta y es: clientes nuevos de Sevilla entre **todos** los clientes de Sevilla. ¿Qué dice de verdad ese 40 %?',
      opciones: [
        'Que de los clientes de Sevilla, el 40 % son nuevos',
        'Lo mismo que el informe, con otras palabras',
        'Que Sevilla tiene el 40 % de todos los clientes',
        'Nada: hay que multiplicar por 100 otra vez',
      ],
      correcta: 0,
      explicacion: 'Lo que va **abajo** en la división es el grupo del que hablas. Para "de los clientes nuevos", abajo tienen que ir todos los nuevos. Es el truco del 35,3 % de la agencia.',
    },
    {
      pregunta: 'Unes `pedidos` y `clientes` por el nombre con `how="left"`, y casi todos salen con el teléfono vacío. En `clientes`, los nombres son `" ana ruiz"` o `"LUIS GIL"`. ¿Qué haces?',
      opciones: [
        'Crear en las dos tablas una clave con `.str.strip().str.lower()` y unir por ella',
        'Cambiar `how="left"` por `how="inner"`, para que no haya huecos',
        'Rellenar los huecos con `fillna("Sin teléfono")`',
        'Ordenar las dos tablas por el nombre antes de unirlas',
      ],
      correcta: 0,
      explicacion: 'Para Python, `"LUIS GIL"` y `"Luis Gil"` son dos personas. Con `inner` los huecos desaparecen, pero **los pedidos también**: el problema queda escondido.',
    },
    {
      pregunta: 'Las ventas de una heladería, por semana, son `[200, 210, 190, 1500, 205]`. Una semana hubo un festival. ¿Con qué número calculas lo que venderá una semana cualquiera?',
      opciones: [
        'Con la mediana, 205',
        'Con la media, 461',
        'Con el máximo, 1500, para no quedarte corto',
        'Con la última semana, porque es la más reciente',
      ],
      correcta: 0,
      explicacion: 'La media sale 461, y **ninguna** semana normal se le acerca. La mediana, 205, sí parece una semana. La última acierta aquí por casualidad: podría haber sido la del festival.',
    },
    {
      pregunta: '¿Qué devuelve `elegir([30, 50, 20], 60)`?\n`def elegir(precios, dinero):`\n`    lista = []`\n`    for precio in precios:`\n`        if precio <= dinero:`\n`            lista.append(precio)`\n`            dinero = dinero - precio`\n`    return lista`',
      opciones: [
        '`[30, 20]`',
        '`[30, 50, 20]`',
        '`[30]`',
        '`[50]`',
      ],
      correcta: 0,
      explicacion: 'Con 60 entra el de 30 y quedan 30. El de 50 no cabe, pero el bucle **sigue**, y el de 20 sí. Sin la resta entrarían los tres, y con un `break` se quedaría en `[30]`.',
    },
  ],
};
