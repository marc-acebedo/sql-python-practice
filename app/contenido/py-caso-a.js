// Caso real PY-A · EDA completo: Telco Customer Churn
// El hilo del caso: la directora comercial cree que los clientes se van por el precio y quiere bajar la cuota a todos.
// Revisar el archivo → arreglar los textos → huecos y cuotas imposibles → cuánto se pierde (y el precio parece culpable)
// → los sospechosos por correlación → contrato y antigüedad → el precio, comparando el mismo internet → el soporte técnico
// → a quién llamar y cuánto cuesta cada idea → qué decirle a la directora.
// Datos inventados (py notas/hacer_datos_py_caso_a.py): telco_clientes.csv es el archivo sucio
// y telco_limpio.csv, exactamente lo que guarda la solución del paso 3.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn'],
  aviso: 'La empresa, los clientes y todos los números de este caso son **inventados**. Solo la estructura (qué columnas hay y qué guarda cada una) es la de un dataset muy usado para aprender: Telco Customer Churn.',

  paraQue: 'Trabajas en una empresa de **teléfono e internet**. Este año se ha ido uno de cada cuatro clientes, y los que se van pagaban más que los que se quedan. La directora comercial lo ve claro: "Somos caros. **Bajamos la cuota un 20 % a todo el mundo**". Son casi 13.000 € al mes. Antes de firmarlo, te da el archivo de clientes.',

  encargo: {
    quien: 'la **directora comercial**, que presenta su plan al consejo el lunes.',
    pide: 'saber **por qué se van** los clientes y si el precio es la causa.',
    decision: 'si se baja la cuota **a todos** o si se hace algo más barato con **unos pocos**.',
  },

  explicacion: {
    bullets: [
      '**1. Revisa el archivo** (paso 1): qué está repetido, vacío o mal escrito. Todavía no se arregla nada.',
      '**2. Límpialo** (pasos 2 y 3): los textos, los huecos y las cuotas imposibles.',
      '**3. Mide el problema** (paso 4): cuántos se van y cuánto dinero se llevan.',
      '**4. Busca sospechosos** (pasos 5 y 6): qué va junto con irse. El contrato, la antigüedad, el precio…',
      '**5. Pon a prueba a cada uno** (pasos 7 y 8): compara clientes **iguales en todo lo demás**.',
      '**6. Decide** (pasos 9 y 10): a quién llamar, cuánto cuesta y qué le dices a la directora.',
      '**La regla de todo el caso:** que dos cosas vayan juntas no dice cuál empuja a la otra.',
      'En inglés, que un cliente se vaya se llama **churn**. Es una de las cosas que más se miden en una empresa con cuotas.',
    ],
    operadoresTitulo: 'Qué guarda cada columna que vas a usar',
    operadoresColumnas: ['Columna', 'Qué es', 'Valores'],
    operadores: [
      { op: 'customerID', significa: 'El código del cliente. No se puede repetir.', ejemplo: '6384-RQDQJ' },
      { op: 'tenure', significa: 'Cuántos **meses** lleva de cliente. Un 0 es un alta de este mes.', ejemplo: '0 a 72' },
      { op: 'Contract', significa: 'El contrato: mes a mes, de un año o de dos.', ejemplo: 'Month-to-month' },
      { op: 'InternetService', significa: 'El tipo de internet. Con `No`, solo tiene teléfono.', ejemplo: 'Fiber optic, DSL, No' },
      { op: 'TechSupport', significa: 'Si tiene **soporte técnico**: alguien que le ayuda cuando algo falla.', ejemplo: 'Yes, No' },
      { op: 'MonthlyCharges', significa: 'La **cuota** de cada mes, en euros. En esta empresa no cambia.', ejemplo: '74.9' },
      { op: 'TotalCharges', significa: 'Todo lo que ha pagado: los meses por la cuota.', ejemplo: '4255.2' },
      { op: 'Churn', significa: '**Si se ha ido** este año. Es lo que queremos explicar.', ejemplo: 'Yes, No' },
    ],
    ejemplos: [
      {
        titulo: 'pd.cut: de un número a tramos',
        codigo: `import pandas as pd

# Un gimnasio: meses que lleva cada socio y si se ha ido
socios = pd.DataFrame({
    "meses": [0, 2, 5, 6, 7, 11, 12, 15, 20, 24],
    "se_fue": [0, 1, 1, 1, 0, 1, 0, 0, 1, 0]
})
socios["tramo"] = pd.cut(socios["meses"], bins=[-1, 6, 12, 24],
                         labels=["0-6", "7-12", "13-24"])
print(socios.head(5))
print(socios.groupby("tramo", observed=True)["se_fue"].mean().round(2))`,
        comentarios: [
          '`pd.cut` reparte una columna de números en **cajones**. `bins` son los cortes y `labels`, el nombre de cada cajón.',
          'Cuatro cortes hacen **tres** cajones: siempre hay un nombre menos que cortes.',
          'Cada cajón incluye su número de la derecha y **no** el de la izquierda: el 6 va en "0-6". Por eso el primer corte es −1: así entra el 0.',
          '`observed=True` le dice a `groupby` que solo enseñe los cajones que tienen a alguien.',
        ],
        minireto: {
          pregunta: 'Cambia el −1 por un 0. ¿Qué le pasa al socio de 0 meses, y a la media del primer tramo?',
          respuesta: 'Se queda **sin tramo** y sale de la cuenta sin ningún aviso. La media sube de 0,75 a 1: parece que se van todos los nuevos.',
        },
      },
      {
        titulo: 'agg con nombres: un resumen con las columnas que tú elijas',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "cliente": ["Ana", "Biel", "Carla", "Dani", "Eva", "Fina"],
    "canal": ["Web", "Web", "Tienda", "Web", "Tienda", "Tienda"],
    "importe": [30, 50, 120, 40, 80, 100],
    "devuelto": [1, 0, 0, 1, 0, 0]
})
resumen = pedidos.groupby("canal").agg(
    clientes=("cliente", "count"),
    importe_medio=("importe", "mean"),
    devoluciones=("devuelto", "sum")
).round(1)
print(resumen)`,
        comentarios: [
          'Ya conoces `.agg(["count", "mean"])`, con **una** columna. Así puedes mezclar varias, cada una con su cuenta.',
          'Cada línea se lee: `nombre_nuevo=("columna", "cuenta")`.',
          'Los nombres nuevos van **sin comillas**, y la columna y la cuenta, con comillas y entre paréntesis.',
        ],
        minireto: {
          pregunta: 'Añade una línea: `mayor=("importe", "max")`. ¿Qué te dice de la web?',
          respuesta: 'Que su pedido más grande es de 50 €. El más pequeño de la tienda es de 80: son dos negocios distintos.',
        },
      },
      {
        titulo: '¿Es el precio, o lo que va con el precio?',
        codigo: `import pandas as pd

# Una academia: precio del curso y si el alumno lo deja a medias
alumnos = pd.DataFrame({
    "curso": ["Online"] * 6 + ["Presencial"] * 6,
    "precio": [100, 110, 120, 110, 100, 120, 300, 320, 340, 320, 300, 340],
    "abandona": ["No", "Sí", "No", "No", "No", "No",
                 "Sí", "No", "Sí", "Sí", "No", "No"]
})
print(alumnos.groupby("abandona")["precio"].mean())

tabla = pd.crosstab(alumnos["curso"], alumnos["abandona"],
                    values=alumnos["precio"], aggfunc="mean")
print(tabla)`,
        comentarios: [
          'La primera tabla acusa al precio: quien abandona pagaba 267,5 €, y quien sigue, 188,75.',
          'La segunda compara **lo mismo con lo mismo**. En online pagan 110 los dos, y en presencial, 320.',
          'Lo que pasa es que el curso presencial es más caro **y además** se abandona más. El precio solo iba de acompañante.',
        ],
        minireto: {
          pregunta: 'La academia baja el precio del curso presencial a 200 €. ¿Dejarán de abandonarlo?',
          respuesta: 'Con estos datos, no hay motivo para creerlo: dentro del presencial, quien abandona paga **igual** que quien sigue. Habría que mirar los horarios o lo que tardan en llegar.',
        },
      },
    ],
    erroresTipicos: [
      'Calcular con el archivo tal como llega: `"Yes"`, `"yes"` y `"1"` quieren decir lo mismo, pero para Python son **tres** cosas.',
      'Rellenar los huecos sin preguntarse a quién le faltan. A veces el hueco **es** la respuesta.',
      'Escribir `!= "Yes"` creyendo que es lo mismo que `== "No"`. Si hay un tercer valor, se cuela.',
      'Ver que los que se van pagan más y decir que se van **por** pagar más.',
    ],
  },

  ejercicios: [
    {
      id: 'e1', nivel: 3, tipo: 'escribir', titulo: 'Qué te han dado',
      contexto: 'El archivo sale directo del programa de clientes y nadie lo ha revisado. Si ahora calculas el porcentaje de `"Yes"`, sale un 23,5 %, y la directora ya lo ha puesto en su presentación. Antes de creértelo, haz la **lista de problemas**.',
      enunciado: 'No arregles nada todavía: solo cuenta. El archivo ya está leído en `df`.\n• `identicas`: cuántas **filas** repiten otra anterior, idéntica\n• `repetidos`: cuántas veces se repite un `customerID` que ya había salido\n• `huecos`: cuántos vacíos tiene cada columna, solo de las columnas que tienen **alguno**\n• `imposibles`: cuántas filas tienen una `MonthlyCharges` **negativa** o de **más de 1000 €**\n• `formas`: un diccionario con cuántos valores distintos hay en cada columna de `textos`\nMuéstralo todo como en la salida.',
      archivos: ['telco_clientes.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
textos = ["gender", "InternetService", "Contract", "Churn"]
`,
      salida: `Filas y columnas: (1514, 13)
Filas idénticas: 9 · Clientes repetidos: 14
OnlineSecurity    308
TechSupport       308
dtype: int64
Cuotas imposibles: 8
Formas de escribir: {'gender': 6, 'InternetService': 6, 'Contract': 10, 'Churn': 6}`,
      solucion: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
textos = ["gender", "InternetService", "Contract", "Churn"]

print("Filas y columnas:", df.shape)

identicas = df.duplicated().sum()
repetidos = df["customerID"].duplicated().sum()
print("Filas idénticas:", identicas, "· Clientes repetidos:", repetidos)

nulos = df.isnull().sum()
huecos = nulos[nulos > 0]
print(huecos)

malas = df[(df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)]
imposibles = malas.shape[0]
print("Cuotas imposibles:", imposibles)

formas = {}
for columna in textos:
    formas[columna] = df[columna].nunique()
print("Formas de escribir:", formas)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
textos = ["gender", "InternetService", "Contract", "Churn"]
print("Filas y columnas:", df.shape)
identicas = len(df) - len(df.drop_duplicates())
repetidos = df.shape[0] - df["customerID"].nunique()
print(f"Filas idénticas: {identicas} · Clientes repetidos: {repetidos}")
huecos = df.isna().sum()
huecos = huecos[huecos != 0]
print(huecos)
imposibles = ((df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)).sum()
print("Cuotas imposibles:", imposibles)
formas = {c: len(df[c].unique()) for c in textos}
print("Formas de escribir:", formas)`,
      ],
      pruebas: [
        ['df.shape == (1514, 13)', '`df` tendría que seguir con sus 1514 filas. En este paso solo se cuenta: no borres nada.'],
        ['identicas == 9', '`identicas` tendría que valer 9: `df.duplicated().sum()`, sin decirle ninguna columna.'],
        ['repetidos != 9', 'Has contado filas idénticas en las dos. Para `repetidos`, mira solo el código del cliente: `df["customerID"].duplicated()`.'],
        ['repetidos == 14', '`repetidos` tendría que valer 14: las veces que un `customerID` ya había salido antes.'],
        ["dict(huecos) == {'OnlineSecurity': 308, 'TechSupport': 308}", '`huecos` tendría que tener solo dos columnas, `OnlineSecurity` y `TechSupport`, con 308 vacíos cada una. Cuenta con `df.isnull().sum()` y quédate con las que pasan de 0.'],
        ['imposibles != 6', 'Te has dejado las cuotas de más de 1000 €. Son dos condiciones, y basta con que se cumpla **una**: el símbolo es `|`.'],
        ['imposibles == 8', '`imposibles` tendría que valer 8: seis negativas y dos de más de 1000 €. Cada condición va entre paréntesis, con `|` en medio.'],
        ["formas == {'gender': 6, 'InternetService': 6, 'Contract': 10, 'Churn': 6}", '`formas` tendría que ser un diccionario con el nombre de cada columna y su `df[columna].nunique()`.'],
      ],
      pistas: [
        'Son cinco cuentas que no dependen unas de otras: hazlas de una en una. Para los repetidos, fíjate en que la misma pregunta se puede hacer a la tabla entera o a una sola columna.',
        '`df.duplicated().sum()` y `df["customerID"].duplicated().sum()`. Los huecos: `nulos = df.isnull().sum()` y después `nulos[nulos > 0]`. El diccionario se llena en un `for columna in textos:` con `formas[columna] = df[columna].nunique()`.',
      ],
      explicacion: [
        ['identicas = df.duplicated().sum()', 'Nueve filas que son una copia exacta de otra.'],
        ['repetidos = df["customerID"].duplicated().sum()', 'Pero hay **14** clientes repetidos. En cinco casos, la copia tiene algo escrito de otra forma, y ya no es "idéntica".'],
        ['huecos = nulos[nulos > 0]', 'De 13 columnas, solo enseña las que tienen algo que contar: dos, y con el mismo número. No parece casualidad.'],
        ['malas = df[(df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)]', 'Una cuota de −59 € o de 10.120 € no existe. Son 8.'],
        ['    formas[columna] = df[columna].nunique()', 'El contrato solo puede ser de tres tipos y está escrito de **diez** formas. **Lo que te llevas:** `Churn` tendría que tener dos valores y tiene seis. Ese 23,5 % solo cuenta a quien se escribió `"Yes"`.'],
      ],
      errores: [
        'Quedarte tranquilo con las 9 filas idénticas: te dejas 5 clientes que contarían dos veces. Los repetidos se buscan por lo que **identifica** a cada fila, aquí `customerID`.',
        'Usar `&` en las cuotas imposibles: ninguna cuota es negativa y mayor que 1000 a la vez, así que saldría 0 y parecería que todo está bien.',
      ],
    },
    {
      id: 'e2', nivel: 2, tipo: 'huecos', titulo: 'Una sola forma de escribir cada cosa',
      contexto: 'Cada oficina rellena la ficha a su manera: `"Month-to-month"`, `"Monthly"`, `"M2M"`… Para una persona es lo mismo, y para Python no. Hay que dejar **una sola forma** de cada cosa antes de contar nada.',
      enunciado: 'Completa el programa: cambia cada forma rara por la buena y, al final, quita los clientes repetidos. Fíjate en cómo cambia el porcentaje de bajas de antes a después.',
      archivos: ['telco_clientes.csv'],
      plantilla: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
antes = (df["Churn"] == "Yes").mean() * 100

df["gender"] = df["gender"].[[replace]]({
    "male": "Male", "M": "Male", "female": "Female", "F": "Female"})
df["InternetService"] = df["InternetService"].replace({
    "dsl": "DSL", "fiber optic": "Fiber optic", "Fiber Optic": "Fiber optic"})
df["Contract"] = df["Contract"].replace({
    "month-to-month": "Month-to-month", "Monthly": "Month-to-month",
    "M2M": [["Month-to-month"]],
    "one year": "One year", "1 year": "One year",
    "two year": "Two year", "2 year": "Two year"})
df["Churn"] = df["Churn"].replace({
    "yes": "Yes", "1": [["Yes"]], "no": "No", "0": "No"})

# Ahora que todo está escrito igual, los 14 repetidos ya son idénticos
df = df.[[drop_duplicates]]()

despues = (df["Churn"] == "Yes").[[mean]]() * 100
print("Clientes:", df.shape[0])
print("Bajas antes:", round(antes, 1), "% · después:", round(despues, 1), "%")
print(df["Contract"].value_counts())`,
      solucion: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
antes = (df["Churn"] == "Yes").mean() * 100

df["gender"] = df["gender"].replace({
    "male": "Male", "M": "Male", "female": "Female", "F": "Female"})
df["InternetService"] = df["InternetService"].replace({
    "dsl": "DSL", "fiber optic": "Fiber optic", "Fiber Optic": "Fiber optic"})
df["Contract"] = df["Contract"].replace({
    "month-to-month": "Month-to-month", "Monthly": "Month-to-month",
    "M2M": "Month-to-month",
    "one year": "One year", "1 year": "One year",
    "two year": "Two year", "2 year": "Two year"})
df["Churn"] = df["Churn"].replace({
    "yes": "Yes", "1": "Yes", "no": "No", "0": "No"})

# Ahora que todo está escrito igual, los 14 repetidos ya son idénticos
df = df.drop_duplicates()

despues = (df["Churn"] == "Yes").mean() * 100
print("Clientes:", df.shape[0])
print("Bajas antes:", round(antes, 1), "% · después:", round(despues, 1), "%")
print(df["Contract"].value_counts())`,
      salida: `Clientes: 1500
Bajas antes: 23.5 % · después: 26.3 %
Contract
Month-to-month    807
Two year          368
One year          325
Name: count, dtype: int64`,
      pistas: [
        'El primer hueco es la función que cambia unos valores por otros a partir de un diccionario. Los dos siguientes son **textos**: con comillas y escritos igual que los buenos.',
        'Van, por orden: la función `replace`, el contrato mes a mes, el "sí" en inglés, la función que quita filas repetidas (`drop_…`) y la que hace la media.',
      ],
      explicacion: [
        ['df["gender"] = df["gender"].replace({', 'El diccionario se lee "lo malo: lo bueno". Lo que no está en la lista se queda como estaba.'],
        ['    "M2M": "Month-to-month",', 'Alguien que no conozca la empresa no sabría qué es M2M. Ante la duda, se pregunta.'],
        ['    "yes": "Yes", "1": "Yes", "no": "No", "0": "No"})', 'El 1 y el 0 van **entre comillas**: en una columna que mezcla textos y números, pandas lo lee todo como texto.'],
        ['df = df.drop_duplicates()', 'El orden importa. Antes de arreglar los textos, solo habría encontrado 9 de los 14. Quedan **1500** clientes, uno por fila.'],
        ['despues = (df["Churn"] == "Yes").mean() * 100', '**Lo que te llevas:** no se ha ido el 23,5 %, sino el **26,3 %**. La cifra de la presentación se dejaba fuera a uno de cada diez clientes que se fueron.'],
      ],
      errores: [
        'Escribir `"month-to-month"` en el hueco: vuelves a crear una forma que acabas de quitar.',
        'Poner el 1 sin comillas: el número 1 no está en la columna, así que no cambia nada y tampoco sale ningún error.',
      ],
    },
    {
      id: 'e3', nivel: 4, tipo: 'escribir', titulo: 'Huecos y cuotas imposibles',
      contexto: 'Quedan dos problemas. Hay 305 clientes sin dato de soporte, y alguien propone borrarlos. Y hay 8 cuotas imposibles, y alguien propone cambiarlas por la mediana. Antes de borrar o inventar, mira si el propio archivo te da la **respuesta**.',
      enunciado: 'Los textos y los repetidos ya están arreglados.\n• Guarda en `sin_dato` las filas con `TechSupport` vacío. Muestra qué `InternetService` tienen (`value_counts`).\n• Rellena los huecos de `OnlineSecurity` y de `TechSupport` con `"No internet service"`.\n• Guarda en `mala` la **condición** de las cuotas imposibles: negativas o de más de 1000 €. Muestra `tenure`, `MonthlyCharges` y `TotalCharges` de esas filas.\n• Arregla la `MonthlyCharges` **solo de esas filas**: es lo que han pagado en total entre sus meses, con dos decimales.\n• Muestra la cuota más baja y la más alta que quedan.\n• Guarda la tabla en `telco_limpio.csv`, sin los números de fila.',
      archivos: ['telco_clientes.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
df["gender"] = df["gender"].replace({
    "male": "Male", "M": "Male", "female": "Female", "F": "Female"})
df["InternetService"] = df["InternetService"].replace({
    "dsl": "DSL", "fiber optic": "Fiber optic", "Fiber Optic": "Fiber optic"})
df["Contract"] = df["Contract"].replace({
    "month-to-month": "Month-to-month", "Monthly": "Month-to-month",
    "M2M": "Month-to-month", "one year": "One year", "1 year": "One year",
    "two year": "Two year", "2 year": "Two year"})
df["Churn"] = df["Churn"].replace({
    "yes": "Yes", "1": "Yes", "no": "No", "0": "No"})
df = df.drop_duplicates()
`,
      salida: `InternetService
No    305
Name: count, dtype: int64
      tenure  MonthlyCharges  TotalCharges
40        72          -59.10        4255.2
258       68          -78.20        5317.6
559       48          -88.60        4252.8
561       43        10120.00        4351.6
739       60          -46.70        2802.0
1193      59          -85.20        5026.8
1390      72          -81.35        5857.2
1413       4         4845.00         193.8
Cuotas: de 19.0 a 104.65 €`,
      solucion: `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
df["gender"] = df["gender"].replace({
    "male": "Male", "M": "Male", "female": "Female", "F": "Female"})
df["InternetService"] = df["InternetService"].replace({
    "dsl": "DSL", "fiber optic": "Fiber optic", "Fiber Optic": "Fiber optic"})
df["Contract"] = df["Contract"].replace({
    "month-to-month": "Month-to-month", "Monthly": "Month-to-month",
    "M2M": "Month-to-month", "one year": "One year", "1 year": "One year",
    "two year": "Two year", "2 year": "Two year"})
df["Churn"] = df["Churn"].replace({
    "yes": "Yes", "1": "Yes", "no": "No", "0": "No"})
df = df.drop_duplicates()

sin_dato = df[df["TechSupport"].isnull()]
print(sin_dato["InternetService"].value_counts())
for columna in ["OnlineSecurity", "TechSupport"]:
    df[columna] = df[columna].fillna("No internet service")

mala = (df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)
print(df[mala][["tenure", "MonthlyCharges", "TotalCharges"]])

df.loc[mala, "MonthlyCharges"] = (df["TotalCharges"] / df["tenure"]).round(2)
print("Cuotas: de", df["MonthlyCharges"].min(), "a", df["MonthlyCharges"].max(), "€")

df.to_csv("telco_limpio.csv", index=False)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("telco_clientes.csv", sep=";")
df["gender"] = df["gender"].replace({
    "male": "Male", "M": "Male", "female": "Female", "F": "Female"})
df["InternetService"] = df["InternetService"].replace({
    "dsl": "DSL", "fiber optic": "Fiber optic", "Fiber Optic": "Fiber optic"})
df["Contract"] = df["Contract"].replace({
    "month-to-month": "Month-to-month", "Monthly": "Month-to-month",
    "M2M": "Month-to-month", "one year": "One year", "1 year": "One year",
    "two year": "Two year", "2 year": "Two year"})
df["Churn"] = df["Churn"].replace({
    "yes": "Yes", "1": "Yes", "no": "No", "0": "No"})
df = df.drop_duplicates()
sin_dato = df[df["TechSupport"].isna()]
print(sin_dato["InternetService"].value_counts())
df["OnlineSecurity"] = df["OnlineSecurity"].fillna("No internet service")
df["TechSupport"] = df["TechSupport"].fillna("No internet service")
mala = (df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)
print(df.loc[mala, ["tenure", "MonthlyCharges", "TotalCharges"]])
df["MonthlyCharges"] = df["MonthlyCharges"].abs()
df.loc[df["MonthlyCharges"] > 1000, "MonthlyCharges"] = round(df["MonthlyCharges"] / 100, 2)
print("Cuotas: de", df["MonthlyCharges"].min(), "a", df["MonthlyCharges"].max(), "€")
df.to_csv("telco_limpio.csv", index=False)`,
      ],
      pruebas: [
        ['df.shape == (1500, 13)', '`df` tendría que seguir con 1500 filas y 13 columnas: aquí no se borra a nadie. Un cliente sin soporte también cuenta.'],
        ["sin_dato.shape[0] == 305", '`sin_dato` tendría que tener 305 filas: las que tienen `TechSupport` vacío, `df[df["TechSupport"].isnull()]`. Se mira **antes** de rellenar.'],
        ["df.isnull().sum().sum() == 0", 'Todavía quedan huecos. Hay que rellenar **las dos** columnas, y guardar el resultado: `df[columna] = df[columna].fillna(…)`.'],
        ["(df['TechSupport'] == 'No internet service').sum() == 305 and (df['OnlineSecurity'] == 'No internet service').sum() == 305", 'Los huecos se rellenan con `"No internet service"`, escrito exactamente así. Con `"No"` se mezclarían con quien sí podría tener soporte.'],
        ['mala.sum() == 8', '`mala` tendría que marcar 8 filas. Es solo la condición, sin `df[…]` alrededor: `(cuota < 0) | (cuota > 1000)`.'],
        ["df['MonthlyCharges'].min() == 19 and df['MonthlyCharges'].max() == 104.65", 'Las cuotas tendrían que ir de 19 a 104.65 €. ¿Has arreglado las negativas **y** las de más de 1000?'],
        ["bool((abs(df['MonthlyCharges'] * df['tenure'] - df['TotalCharges'])[df['tenure'] > 0] < 0.02).all())", 'En alguna fila, la cuota por los meses no da lo que ha pagado. La cuota buena es `TotalCharges` entre `tenure`: ni la media ni la mediana de los demás.'],
        ["pd.read_csv('telco_limpio.csv').shape == (1500, 13)", 'Falta guardar `telco_limpio.csv`, o lleva una columna de más con los números de fila: `df.to_csv("telco_limpio.csv", index=False)`.'],
        ["pd.read_csv('telco_limpio.csv')['MonthlyCharges'].max() < 1000 and pd.read_csv('telco_limpio.csv').isnull().sum().sum() == 0", 'Has guardado el archivo **antes** de arreglarlo todo. El `to_csv` va al final.'],
      ],
      pistas: [
        'Para los huecos: ¿puede tener soporte de internet alguien que no tiene internet? Para las cuotas: mira la tabla de las 8 filas y divide a mano lo pagado entre los meses en una de ellas.',
        '`mala = (df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)`. Para cambiar solo esas filas: `df.loc[mala, "MonthlyCharges"] = (df["TotalCharges"] / df["tenure"]).round(2)`.',
      ],
      explicacion: [
        ['sin_dato = df[df["TechSupport"].isnull()]', 'Primero se mira a quién le falta: los 305 tienen `"No"` en `InternetService`.'],
        ['    df[columna] = df[columna].fillna("No internet service")', 'No era un olvido: no se puede tener soporte de internet **sin internet**. El hueco era la respuesta, y ahora está escrita.'],
        ['mala = (df["MonthlyCharges"] < 0) | (df["MonthlyCharges"] > 1000)', 'Una columna de `True` y `False`. Sirve para enseñar las filas y para cambiarlas.'],
        ['df.loc[mala, "MonthlyCharges"] = (df["TotalCharges"] / df["tenure"]).round(2)', 'En las filas marcadas, la cuota sale de la división. A la primera le tocan 4255,2 / 72 = **59,10 €**: era un signo cambiado. Las dos enormes habían perdido la coma.'],
        ['df.to_csv("telco_limpio.csv", index=False)', '**Lo que te llevas:** no se ha borrado a nadie ni se ha inventado un número. A partir de aquí, cada paso empieza leyendo este archivo.'],
      ],
      errores: [
        'Borrar las 305 filas: perderías a uno de cada cinco clientes, y justo a los que **menos** se van (un 8,2 %). El porcentaje de bajas subiría sin que nada hubiera empeorado.',
        'Poner la mediana en las cuotas malas, como se hace cuando no hay nada mejor. Aquí sí lo hay: lo que ha pagado cada uno y sus meses.',
      ],
    },
    {
      id: 'e4', nivel: 3, tipo: 'escribir', titulo: 'Cuánto se pierde',
      contexto: 'Ya puedes medir. La directora no quiere oír "se van muchos": quiere saber **cuántos**, **cuánto dinero** se llevan y **cómo eran**. De aquí sale también su argumento, así que mira bien la cuota.',
      enunciado: 'La columna `baja` ya está hecha: 1 si se ha ido y 0 si sigue.\n• `tasa`: qué porcentaje de los clientes se ha ido, con un decimal\n• `perfil`: una tabla con una fila por cada valor de `Churn` y tres columnas, `clientes` (cuántos son), `antiguedad` (media de `tenure`) y `cuota` (media de `MonthlyCharges`), con un decimal\n• `perdido`: cuánto suman al mes las cuotas de los que se han ido, en euros y sin decimales\n• `parte`: qué porcentaje es de las cuotas de **todos**, con un decimal\nMuéstralo como en la salida.',
      archivos: ['telco_limpio.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
`,
      salida: `Se han ido: 26.3 %
       clientes  antiguedad  cuota
Churn                             
No         1106        38.7   58.4
Yes         394        18.8   74.9
Cuotas perdidas: 29515 € al mes, el 31.4 %`,
      solucion: `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)

tasa = round(df["baja"].mean() * 100, 1)
print("Se han ido:", tasa, "%")

perfil = df.groupby("Churn").agg(
    clientes=("customerID", "count"),
    antiguedad=("tenure", "mean"),
    cuota=("MonthlyCharges", "mean")
).round(1)
print(perfil)

se_van = df[df["baja"] == 1]
suma = se_van["MonthlyCharges"].sum()
perdido = round(suma)
parte = round(suma / df["MonthlyCharges"].sum() * 100, 1)
print("Cuotas perdidas:", perdido, "€ al mes, el", parte, "%")`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
tasa = round(df["baja"].sum() / len(df) * 100, 1)
print(f"Se han ido: {tasa} %")
grupos = df.groupby("Churn")
perfil = pd.DataFrame({
    "clientes": grupos["customerID"].count(),
    "antiguedad": grupos["tenure"].mean().round(1),
    "cuota": grupos["MonthlyCharges"].mean().round(1)
})
print(perfil)
por_grupo = grupos["MonthlyCharges"].sum()
perdido = int(por_grupo["Yes"].round())
parte = round(por_grupo["Yes"] / por_grupo.sum() * 100, 1)
print(f"Cuotas perdidas: {perdido} € al mes, el {parte} %")`,
      ],
      pruebas: [
        ['tasa != 0.3', 'Es un porcentaje: multiplica por 100 **antes** de redondear.'],
        ['tasa == 26.3', '`tasa` tendría que valer 26.3. La media de una columna de unos y ceros es la parte de unos: `df["baja"].mean() * 100`.'],
        ["list(perfil.columns) == ['clientes', 'antiguedad', 'cuota']", '`perfil` tendría que tener las columnas `clientes`, `antiguedad` y `cuota`, en ese orden. Dentro de `agg`: `clientes=("customerID", "count")`.'],
        ["list(perfil['clientes']) == [1106, 394]", 'En `perfil`, los clientes tendrían que ser 1106 (`No`) y 394 (`Yes`). Agrupa por `Churn`.'],
        ["list(perfil['antiguedad']) == [38.7, 18.8] and list(perfil['cuota']) == [58.4, 74.9]", 'Las medias de `perfil` tendrían que ser 38.7 y 18.8 meses, y 58.4 y 74.9 €, con un decimal.'],
        ['round(perdido) != 94112', 'Has sumado las cuotas de todos. Quédate antes con los que se han ido: `df[df["baja"] == 1]`.'],
        ['round(perdido) == 29515', '`perdido` tendría que valer 29515: la suma de `MonthlyCharges` de los que se han ido.'],
        ['parte == 31.4', '`parte` tendría que valer 31.4: lo perdido entre la suma de las cuotas de **todos** los clientes, por 100.'],
      ],
      pistas: [
        'Son tres preguntas: cuántos, cómo son y cuánto dinero. Para la tabla, mira el segundo ejemplo de «El caso»: `agg` con un nombre para cada columna.',
        '`df.groupby("Churn").agg(clientes=("customerID", "count"), antiguedad=("tenure", "mean"), cuota=("MonthlyCharges", "mean")).round(1)`. El dinero: filtra `df["baja"] == 1` y suma `MonthlyCharges`.',
      ],
      explicacion: [
        ['tasa = round(df["baja"].mean() * 100, 1)', 'Uno de cada cuatro, y un poco más.'],
        ['perfil = df.groupby("Churn").agg(', 'Una fila para los que siguen (`No`) y otra para los que se han ido (`Yes`).'],
        ['    cuota=("MonthlyCharges", "mean")', 'Aquí está el argumento de la directora: los que se van pagaban **74,9 €**, y los que siguen, 58,4.'],
        ['parte = round(suma / df["MonthlyCharges"].sum() * 100, 1)', '**Lo que te llevas:** se ha ido el 26,3 % de los clientes, pero el **31,4 %** de las cuotas. El problema es serio. Y hay otra diferencia de la que nadie ha hablado: llevaban la mitad de tiempo, 18,8 meses frente a 38,7.'],
      ],
      errores: [
        'Parar aquí y darle la razón a la directora. La tabla dice que los que se van **pagan más**. No dice que se vayan **por** eso.',
        'Sumar `TotalCharges`: es lo que ya han pagado, y ese dinero no se pierde. Lo que se pierde es la cuota de los meses que vienen.',
      ],
    },
    {
      id: 'e5', nivel: 4, tipo: 'escribir', titulo: 'La lista de sospechosos',
      contexto: 'El precio es un sospechoso, pero no el único. En vez de mirar las columnas de una en una, ponlas **en fila**: ¿cuáles van más junto con irse? Para eso hace falta que todo sean números.',
      enunciado: 'Prepara la tabla y ordena a los sospechosos:\n• Guarda en `tabla` las columnas de la lista, y pasa a 1 y 0 `gender` (1 es `"Male"`) y `Partner` (si tiene pareja; 1 es `"Yes"`). `SeniorCitizen` ya viene en 1 y 0: el 1 es para quien ha cumplido los 65.\n• Convierte `InternetService`, `TechSupport` y `Contract` en columnas de 0 y 1, una por categoría.\n• Guarda en `ranking` las **6** características con más correlación con `baja`, sin mirar el signo y sin la propia `baja`. Ordena primero, con todos los decimales, y muéstralo con dos.\n• Dibuja `ranking` en **barras tumbadas** (`plt.barh`). Llama a los ejes `Correlación con irse` (abajo) y `Característica` (a la izquierda). El título, el que tú quieras.',
      archivos: ['telco_limpio.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
columnas = ["gender", "SeniorCitizen", "Partner", "tenure", "InternetService",
            "TechSupport", "Contract", "MonthlyCharges", "baja"]
`,
      salida: `Contract_Month-to-month        0.44
tenure                        -0.39
TechSupport_No                 0.31
Contract_Two year             -0.30
InternetService_Fiber optic    0.30
MonthlyCharges                 0.27
Name: baja, dtype: float64`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
columnas = ["gender", "SeniorCitizen", "Partner", "tenure", "InternetService",
            "TechSupport", "Contract", "MonthlyCharges", "baja"]

tabla = df[columnas].copy()
tabla["gender"] = (tabla["gender"] == "Male").astype(int)
tabla["Partner"] = (tabla["Partner"] == "Yes").astype(int)
tabla = pd.get_dummies(tabla, columns=["InternetService", "TechSupport", "Contract"], dtype=int)

relacion = tabla.corr()["baja"].drop("baja")
ranking = relacion.sort_values(key=abs, ascending=False).head(6)
print(ranking.round(2))

plt.figure(figsize=(8, 4))
plt.barh(ranking.index, ranking, color="steelblue")
plt.title("El contrato va delante, y la cuota, la sexta")
plt.xlabel("Correlación con irse")
plt.ylabel("Característica")
plt.tight_layout()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
columnas = ["gender", "SeniorCitizen", "Partner", "tenure", "InternetService",
            "TechSupport", "Contract", "MonthlyCharges", "baja"]
import seaborn as sns
tabla = df[columnas].copy()
tabla["gender"] = tabla["gender"].map({"Male": 1, "Female": 0})
tabla["Partner"] = tabla["Partner"].map({"Yes": 1, "No": 0})
tabla = pd.get_dummies(tabla, dtype=int)
relacion = tabla.corr()["baja"].drop("baja")
orden = relacion.abs().sort_values(ascending=False).index
ranking = relacion[orden[:6]]
print(ranking.round(2))
sns.barplot(x=ranking.values, y=ranking.index)
plt.title("Lo que va junto con irse")
plt.xlabel("Correlación con irse")
plt.ylabel("Característica")
plt.show()`,
      ],
      pruebas: [
        ["'baja' not in ranking.index", 'En `ranking` está la propia `baja`: consigo misma siempre da 1. Quítala con `.drop("baja")`.'],
        ["'Contract_Two year' in ranking.index and 'tenure' in ranking.index", 'Faltan las que tienen el signo **negativo**, como `tenure`: también van junto con irse, pero al revés. Ordena sin mirar el signo: `sort_values(key=abs, ascending=False)`.'],
        ['len(ranking) == 6', '`ranking` tendría que tener 6 características: `.head(6)` después de ordenar.'],
        ["set(ranking.index) == {'Contract_Month-to-month', 'tenure', 'TechSupport_No', 'Contract_Two year', 'InternetService_Fiber optic', 'MonthlyCharges'}", 'En `ranking` no están las seis que tocan. Crea una columna por categoría con `pd.get_dummies(tabla, columns=[…], dtype=int)`, sin `drop_first`, para no perder ninguna.'],
        ["float(ranking['tenure']) < 0", 'En `ranking` tienen que verse los signos: `tenure` es negativa. `key=abs` ordena por el tamaño y **no** cambia los números.'],
        ["abs(float(ranking['Contract_Month-to-month']) - 0.4407) < 0.006 and abs(float(ranking['MonthlyCharges']) - 0.2711) < 0.006", 'La correlación del contrato mensual tendría que ser 0.44, y la de la cuota, 0.27. ¿Es la columna `baja` de `tabla.corr()`?'],
      ],
      pistas: [
        'Tres pasos: dejarlo todo en números, sacar la matriz de correlaciones y quedarte con **una** columna de esa matriz, la de `baja`. Cuidado al ordenar: un −0,39 es más fuerte que un 0,31.',
        '`(tabla["gender"] == "Male").astype(int)`, `pd.get_dummies(tabla, columns=[…], dtype=int)` y `tabla.corr()["baja"].drop("baja")`. Después, `.sort_values(key=abs, ascending=False).head(6)` y `plt.barh(ranking.index, ranking)`.',
      ],
      explicacion: [
        ['tabla["gender"] = (tabla["gender"] == "Male").astype(int)', 'Con dos valores basta una columna. Que el 1 sea uno u otro da igual, pero hay que saber cuál es.'],
        ['tabla = pd.get_dummies(tabla, columns=["InternetService", "TechSupport", "Contract"], dtype=int)', 'Con tres valores sin orden, una columna por cada uno.'],
        ['relacion = tabla.corr()["baja"].drop("baja")', 'De toda la matriz solo interesa una columna: cómo va cada cosa con irse.'],
        ['ranking = relacion.sort_values(key=abs, ascending=False).head(6)', 'Gana el **contrato mensual** (0,44). Después, la antigüedad, en negativo: a más meses, menos se van (−0,39).'],
        ['plt.barh(ranking.index, ranking, color="steelblue")', 'Hacia la derecha, lo que va con irse, y hacia la izquierda, lo que va con quedarse. **Lo que te llevas:** la cuota está en la lista, pero la **sexta**. Por delante hay cinco sospechosos que nadie había nombrado. Y ser hombre o mujer no importa nada: da 0,00.'],
      ],
      errores: [
        'Ordenar de mayor a menor sin `key=abs`: la antigüedad, que es la segunda más fuerte, saldría la última.',
        'Tomar el ranking como una sentencia. La correlación señala dónde mirar. Dice qué va junto, no qué provoca qué.',
      ],
    },
    {
      id: 'e6', nivel: 4, tipo: 'escribir', titulo: 'El contrato y el primer año',
      contexto: 'Los dos primeros sospechosos son el contrato y la antigüedad. Una correlación de 0,44 no se puede llevar a una reunión: nadie sabe qué hacer con ella. "Se van **tantos de cada cien**" sí.',
      enunciado: 'Pasa los dos sospechosos a porcentajes de bajas, con un decimal:\n• `media`: el de todos los clientes\n• `por_contrato`: el de cada `Contract`\n• Crea la columna `tramo` con `pd.cut` a partir de `tenure`: `"0-12"`, `"13-24"`, `"25-48"` y `"49-72"`. Que no se quede fuera **nadie**, tampoco los que llevan 0 meses.\n• `por_tramo`: el de cada tramo\n• Dibuja las **barras** de `por_tramo`, con una línea **horizontal** en `media`. Llama a los ejes `Meses de cliente` y `% de bajas`. El título, el que tú quieras.',
      archivos: ['telco_limpio.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
nombres = ["0-12", "13-24", "25-48", "49-72"]
`,
      salida: `Media: 26.3 %
Contract
Month-to-month    44.2
One year           8.0
Two year           3.0
Name: baja, dtype: float64
tramo
0-12     55.5
13-24    30.3
25-48    16.3
49-72     8.8
Name: baja, dtype: float64`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
nombres = ["0-12", "13-24", "25-48", "49-72"]

media = round(df["baja"].mean() * 100, 1)
print("Media:", media, "%")

por_contrato = (df.groupby("Contract")["baja"].mean() * 100).round(1)
print(por_contrato)

df["tramo"] = pd.cut(df["tenure"], bins=[-1, 12, 24, 48, 72], labels=nombres)
por_tramo = (df.groupby("tramo", observed=True)["baja"].mean() * 100).round(1)
print(por_tramo)

plt.figure(figsize=(7, 4))
plt.bar(por_tramo.index, por_tramo, color="steelblue")
plt.axhline(y=media, color="red", linestyle="--")
plt.title("En el primer año se va más de la mitad")
plt.xlabel("Meses de cliente")
plt.ylabel("% de bajas")
plt.show()`,
      grafico: { tituloLibre: true, orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
nombres = ["0-12", "13-24", "25-48", "49-72"]
import seaborn as sns
def poner_tramo(meses):
    if meses <= 12:
        return nombres[0]
    elif meses <= 24:
        return nombres[1]
    elif meses <= 48:
        return nombres[2]
    return nombres[3]
df["pct"] = df["baja"] * 100
media = df["pct"].mean().round(1)
print("Media:", media, "%")
por_contrato = df.groupby("Contract")["pct"].mean().round(1).rename("baja")
print(por_contrato)
df["tramo"] = df["tenure"].apply(poner_tramo)
por_tramo = df.groupby("tramo")["pct"].mean().round(1).rename("baja")
print(por_tramo)
sns.barplot(x=por_tramo.index, y=por_tramo.values)
plt.axhline(media)
plt.title("Los nuevos se van")
plt.xlabel("Meses de cliente")
plt.ylabel("% de bajas")
plt.show()`,
      ],
      pruebas: [
        ['media == 26.3', '`media` tendría que valer 26.3: la media de `baja`, por 100 y con un decimal.'],
        ["dict(por_contrato) == {'Month-to-month': 44.2, 'One year': 8.0, 'Two year': 3.0}", '`por_contrato` tendría que ser 44.2, 8.0 y 3.0. Es la **media** de `baja` en cada contrato, por 100: con `sum` cuentas personas, no porcentajes.'],
        ["df['tramo'].isnull().sum() != 9", 'Hay 9 clientes sin tramo: los que llevan **0 meses**. Cada cajón deja fuera su número de la izquierda, así que el primer corte tiene que ir por debajo del 0: `bins=[-1, 12, …]`.'],
        ["df['tramo'].isnull().sum() == 0", 'Hay clientes sin tramo. Los cortes tienen que ir de −1 a 72: `bins=[-1, 12, 24, 48, 72]`.'],
        ["list((df['tramo'].value_counts())[['0-12', '13-24', '25-48', '49-72']]) == [380, 251, 412, 457]", 'En los tramos tendría que haber 380, 251, 412 y 457 clientes. Quien lleva 12 meses justos va en `"0-12"`, y quien lleva 24, en `"13-24"`.'],
        ['list(por_tramo) == [55.5, 30.3, 16.3, 8.8]', '`por_tramo` tendría que ser 55.5, 30.3, 16.3 y 8.8: la media de `baja` en cada tramo, por 100 y con un decimal.'],
        ["any(eje == 'y' and abs(v - 26.3) < 0.05 for eje, v in _g(0).referencias)", 'Falta la línea horizontal de la media: `plt.axhline(y=media)`, antes de `plt.show()`.'],
      ],
      pistas: [
        'Los dos porcentajes son la misma cuenta: agrupar y hacer la media de `baja`. Lo nuevo son los tramos: mira el primer ejemplo de «El caso» y piensa qué pasa con el 0.',
        '`pd.cut(df["tenure"], bins=[-1, 12, 24, 48, 72], labels=nombres)`. Después, `(df.groupby("tramo", observed=True)["baja"].mean() * 100).round(1)`. La línea: `plt.axhline(y=media)`.',
      ],
      explicacion: [
        ['por_contrato = (df.groupby("Contract")["baja"].mean() * 100).round(1)', 'Con contrato mensual se va el **44,2 %**. Con el de un año, el 8, y con el de dos, el 3.'],
        ['df["tramo"] = pd.cut(df["tenure"], bins=[-1, 12, 24, 48, 72], labels=nombres)', 'Cinco cortes, cuatro tramos. El −1 está para que entren los 9 clientes que acaban de llegar.'],
        ['por_tramo = (df.groupby("tramo", observed=True)["baja"].mean() * 100).round(1)', 'Baja tramo a tramo: 55,5, 30,3, 16,3 y 8,8 %.'],
        ['plt.axhline(y=media, color="red", linestyle="--")', 'Sin la línea, un 30 % no dice si es mucho. Con ella se ve quién está **por encima** de lo normal. **Lo que te llevas:** 211 de las 394 bajas son del primer año. La empresa no pierde a sus clientes de siempre: no consigue **quedarse** con los nuevos.'],
      ],
      errores: [
        'Empezar los cortes en 0: pierdes a 9 clientes sin ningún aviso. Aquí son pocos, pero son justo los más nuevos, los que más interesan.',
        'Proponer "todos a contrato de dos años, y arreglado". Quien firma dos años ya pensaba quedarse. No se sabe qué haría quien hoy paga mes a mes si lo **obligas** a firmar.',
      ],
    },
    {
      id: 'e7', nivel: 5, tipo: 'escribir', titulo: 'El precio, a examen',
      contexto: 'Toca el sospechoso de la directora. Los que se van pagan 16,5 € más. Pero la **fibra** es mucho más cara que el DSL (el internet por el cable del teléfono), y en fibra se va el 40,9 % de los clientes. ¿Se van por pagar más, o por algo que pasa con la fibra?',
      enunciado: 'Compara clientes con **el mismo internet**:\n• `general`: la cuota media de cada valor de `Churn`, con un decimal\n• `iguales`: la cuota media de cada `InternetService` (filas) y cada `Churn` (columnas), con un decimal. Es un `pd.crosstab` con `values` y `aggfunc`.\n• Guarda en `fibra` solo los clientes de `"Fiber optic"` y en `corte`, la mediana de su cuota.\n• `barata`: qué porcentaje se va de los que pagan **hasta** esa mediana, incluida. `cara`: el de los que pagan más. Con un decimal.\n• Dibuja `iguales` en un **mapa de calor**, con los números dentro. Llama a los ejes `¿Se ha ido?` (abajo) e `Internet`. El título, el que tú quieras: que conteste a la directora.',
      archivos: ['telco_limpio.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
`,
      salida: `Churn
No     58.4
Yes    74.9
Name: MonthlyCharges, dtype: float64
Churn              No   Yes
InternetService            
DSL              56.3  54.7
Fiber optic      88.1  87.3
No               20.0  20.0
Con fibra · la mitad barata: 41.1 % · la mitad cara: 40.6 %`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)

general = df.groupby("Churn")["MonthlyCharges"].mean().round(1)
print(general)

iguales = pd.crosstab(df["InternetService"], df["Churn"], values=df["MonthlyCharges"], aggfunc="mean").round(1)
print(iguales)

fibra = df[df["InternetService"] == "Fiber optic"]
corte = fibra["MonthlyCharges"].median()
barata = round(fibra[fibra["MonthlyCharges"] <= corte]["baja"].mean() * 100, 1)
cara = round(fibra[fibra["MonthlyCharges"] > corte]["baja"].mean() * 100, 1)
print("Con fibra · la mitad barata:", barata, "% · la mitad cara:", cara, "%")

plt.figure(figsize=(6, 4))
sns.heatmap(iguales, annot=True, fmt=".1f", cmap="Reds")
plt.title("Con el mismo internet, pagan lo mismo (€)")
plt.xlabel("¿Se ha ido?")
plt.ylabel("Internet")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
general = round(df.groupby("Churn")["MonthlyCharges"].mean(), 1)
print(general)
iguales = df.groupby(["InternetService", "Churn"])["MonthlyCharges"].mean().unstack().round(1)
print(iguales)
fibra = df[df["InternetService"] == "Fiber optic"]
corte = fibra["MonthlyCharges"].quantile(0.5)
es_cara = fibra["MonthlyCharges"] > corte
bajas = (fibra.groupby(es_cara)["baja"].mean() * 100).round(1)
barata, cara = bajas[False], bajas[True]
print(f"Con fibra · la mitad barata: {barata} % · la mitad cara: {cara} %")
sns.heatmap(iguales, annot=True)
plt.title("No es el precio")
plt.xlabel("¿Se ha ido?")
plt.ylabel("Internet")
plt.show()`,
      ],
      pruebas: [
        ['list(general) == [58.4, 74.9]', '`general` tendría que ser 58.4 (`No`) y 74.9 (`Yes`): la media de `MonthlyCharges` agrupando por `Churn`.'],
        ["list(iguales.columns) == ['No', 'Yes']", 'En `iguales`, las filas son el internet y las columnas, `Churn`. En `crosstab` van primero las filas.'],
        ["float(iguales.loc['DSL', 'No']) != 434", '`iguales` está **contando** clientes. Para que haga la media de la cuota, añade `values=df["MonthlyCharges"], aggfunc="mean"`.'],
        ["[float(v) for v in iguales.values.flatten()] == [56.3, 54.7, 88.1, 87.3, 20.0, 20.0]", '`iguales` tendría que ser 56.3 y 54.7 en DSL, 88.1 y 87.3 en fibra, y 20.0 y 20.0 sin internet, con un decimal.'],
        ["fibra.shape[0] == 663", '`fibra` tendría que tener 663 filas: `df[df["InternetService"] == "Fiber optic"]`.'],
        ["abs(corte - 88.65) < 0.001", '`corte` tendría que valer 88.65: la mediana de la cuota de `fibra`, no la de todos los clientes.'],
        ['cara != 40.7', 'Quien paga **justo** la mediana va en `barata`: usa `<=` en una y `>` en la otra.'],
        ['barata == 41.1 and cara == 40.6', '`barata` tendría que valer 41.1, y `cara`, 40.6. Es la media de `baja`, por 100, de los clientes de `fibra` a cada lado del corte.'],
      ],
      pistas: [
        'Es la misma cuenta dos veces: primero con todos mezclados y después **dentro de cada tipo** de internet. El tercer ejemplo de «El caso» hace justo eso.',
        '`pd.crosstab(df["InternetService"], df["Churn"], values=df["MonthlyCharges"], aggfunc="mean").round(1)`. En la fibra: `fibra[fibra["MonthlyCharges"] <= corte]["baja"].mean() * 100`, y lo mismo con `>`.',
      ],
      explicacion: [
        ['general = df.groupby("Churn")["MonthlyCharges"].mean().round(1)', 'El argumento de la directora: 74,9 frente a 58,4 €. Es verdad.'],
        ['iguales = pd.crosstab(df["InternetService"], df["Churn"], values=df["MonthlyCharges"], aggfunc="mean").round(1)', 'Con el mismo internet, la diferencia **desaparece**: 88,1 y 87,3 € en fibra. Quien se va paga incluso un poco menos.'],
        ['corte = fibra["MonthlyCharges"].median()', 'Parte a los clientes de fibra en dos mitades: hasta 88,65 € y más de 88,65.'],
        ['cara = round(fibra[fibra["MonthlyCharges"] > corte]["baja"].mean() * 100, 1)', 'De los que más pagan se va el 40,6 %, y de los que menos, el 41,1. Pagar más **no** hace que se vayan más.'],
        ['sns.heatmap(iguales, annot=True, fmt=".1f", cmap="Reds")', 'El color cambia de fila a fila y no de columna a columna. **Lo que te llevas:** el precio era un acompañante. Los que se van pagan más porque muchos tienen **fibra**, que es más cara. Bajarla un 20 % no toca la causa.'],
      ],
      errores: [
        'Decir que el precio no importa **nunca**: aquí todos los clientes de fibra pagan entre 71 y 105 €. No sabes qué pasaría si la fibra costara 40.',
        'Cambiar un culpable por otro y decir "es la fibra": seguramente tampoco es la fibra, sino algo que les pasa a quienes la tienen. Es la pregunta del paso siguiente.',
      ],
    },
    {
      id: 'e8', nivel: 4, tipo: 'corregir', titulo: '¿Sirve de algo el soporte?',
      contexto: 'Otro sospechoso era no tener **soporte técnico**. Un compañero ya ha hecho la cuenta: "Sin soporte se va el 30,9 %, y con soporte, el 15,8. Hay que ofrecérselo a **718 clientes**". El equipo de llamadas está listo para empezar mañana.',
      enunciado: 'El programa no da ningún error, pero en `TechSupport` hay **tres** valores: `"Yes"`, `"No"` y `"No internet service"`. El compañero ha cometido el mismo fallo **dos veces**.\nCorrígelo para que "sin soporte" sean solo los que **podrían tenerlo** y no lo tienen.',
      archivos: ['telco_limpio.csv'],
      codigoConError: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)

def comparar(tabla):
    """Devuelve el % de bajas con soporte y sin soporte."""
    con = tabla[tabla["TechSupport"] == "Yes"]
    sin = tabla[tabla["TechSupport"] != "Yes"]
    return round(con["baja"].mean() * 100, 1), round(sin["baja"].mean() * 100, 1)

con, sin = comparar(df)
print("Todos · con soporte:", con, "% · sin soporte:", sin, "%")

mensuales = df[df["Contract"] == "Month-to-month"]
con_mes, sin_mes = comparar(mensuales)
print("Contrato mensual · con soporte:", con_mes, "% · sin soporte:", sin_mes, "%")

ofrecer = df[(df["TechSupport"] != "Yes") & (df["baja"] == 0)].shape[0]
print("Clientes a los que ofrecerlo:", ofrecer)

plt.figure(figsize=(5, 4))
plt.bar(["Con soporte", "Sin soporte"], [con_mes, sin_mes], color=["steelblue", "salmon"])
plt.title("Bajas con contrato mensual")
plt.xlabel("Soporte técnico")
plt.ylabel("% de bajas")
plt.show()`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)

def comparar(tabla):
    """Devuelve el % de bajas con soporte y sin soporte."""
    con = tabla[tabla["TechSupport"] == "Yes"]
    sin = tabla[tabla["TechSupport"] == "No"]
    return round(con["baja"].mean() * 100, 1), round(sin["baja"].mean() * 100, 1)

con, sin = comparar(df)
print("Todos · con soporte:", con, "% · sin soporte:", sin, "%")

mensuales = df[df["Contract"] == "Month-to-month"]
con_mes, sin_mes = comparar(mensuales)
print("Contrato mensual · con soporte:", con_mes, "% · sin soporte:", sin_mes, "%")

ofrecer = df[(df["TechSupport"] == "No") & (df["baja"] == 0)].shape[0]
print("Clientes a los que ofrecerlo:", ofrecer)

plt.figure(figsize=(5, 4))
plt.bar(["Con soporte", "Sin soporte"], [con_mes, sin_mes], color=["steelblue", "salmon"])
plt.title("Bajas con contrato mensual")
plt.xlabel("Soporte técnico")
plt.ylabel("% de bajas")
plt.show()`,
      salida: `Todos · con soporte: 15.8 % · sin soporte: 40.3 %
Contrato mensual · con soporte: 32.6 % · sin soporte: 53.0 %
Clientes a los que ofrecerlo: 438`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
con_internet = df[df["InternetService"] != "No"]
def comparar(tabla):
    tabla = tabla[tabla["InternetService"] != "No"]
    con = tabla[tabla["TechSupport"] == "Yes"]
    sin = tabla[tabla["TechSupport"] != "Yes"]
    return round(con["baja"].mean() * 100, 1), round(sin["baja"].mean() * 100, 1)
con, sin = comparar(df)
print("Todos · con soporte:", con, "% · sin soporte:", sin, "%")
mensuales = df[df["Contract"] == "Month-to-month"]
con_mes, sin_mes = comparar(mensuales)
print("Contrato mensual · con soporte:", con_mes, "% · sin soporte:", sin_mes, "%")
ofrecer = con_internet[(con_internet["TechSupport"] != "Yes") & (con_internet["baja"] == 0)].shape[0]
print("Clientes a los que ofrecerlo:", ofrecer)
plt.bar(["Con soporte", "Sin soporte"], [con_mes, sin_mes])
plt.title("Bajas con contrato mensual")
plt.xlabel("Soporte técnico")
plt.ylabel("% de bajas")
plt.show()`,
      ],
      pruebas: [
        ['sin != 30.9', 'En `comparar` siguen los que no tienen internet. `!= "Yes"` quiere decir "cualquier otra cosa", y ahí entran dos valores. Pide exactamente el que quieres: `== "No"`.'],
        ['con == 15.8 and sin == 40.3', 'Con todos los clientes tendría que salir 15.8 con soporte y 40.3 sin él.'],
        ['con_mes == 32.6 and sin_mes == 53.0', 'Con contrato mensual tendría que salir 32.6 con soporte y 53.0 sin él. Dentro de la función se usa `tabla`, y no `df`.'],
        ['ofrecer != 718', 'La función ya está bien, pero falta el segundo sitio: `ofrecer` sigue contando a 280 clientes **sin internet**. No se les puede ofrecer.'],
        ['ofrecer == 438', '`ofrecer` tendría que valer 438: los que tienen `"No"` en `TechSupport` y siguen siendo clientes (`baja` es 0).'],
      ],
      pistas: [
        'Lee el filtro en voz alta: "los que no tienen un Yes". ¿Quién entra ahí, además de los que tienen un `"No"`? Acuérdate de lo que escribiste en los huecos en el paso 3.',
        'Cambia `!= "Yes"` por `== "No"` en los **dos** sitios: dentro de `comparar` y en `ofrecer`.',
      ],
      explicacion: [
        ['    sin = tabla[tabla["TechSupport"] == "No"]', '**El arreglo.** Antes entraban también 305 clientes sin internet. Casi no se van (8,2 %), y tapaban el problema de los demás.'],
        ['con, sin = comparar(df)', 'Sin soporte se va el **40,3 %**, no el 30,9. Dos veces y media más que con él.'],
        ['con_mes, sin_mes = comparar(mensuales)', 'La función sirve para cualquier tabla. Aquí comprueba una duda buena: ¿no será que el soporte lo cogen quienes firman dos años? No es solo eso: con el **mismo contrato**, 32,6 frente a 53 %.'],
        ['ofrecer = df[(df["TechSupport"] == "No") & (df["baja"] == 0)].shape[0]', '**Lo que te llevas:** son 438 clientes, no 718. El equipo iba a hacer 280 llamadas para ofrecer soporte de internet a gente **sin internet**.'],
      ],
      errores: [
        'Arreglar solo la función: los porcentajes ya salen bien, pero la lista de llamadas sigue mal. Cuando encuentres un fallo, busca si se ha copiado en otro sitio.',
        'Prometer que el soporte bajará las bajas del 53 al 32,6 %. Quizá quien lo contrata ya era más fiel. Para saberlo hay que **probarlo**.',
      ],
    },
    {
      id: 'e9', nivel: 5, tipo: 'escribir', titulo: 'A quién llamar y cuánto cuesta',
      contexto: 'Hay dos planes. El de la directora: un **20 % menos** de cuota a todos los clientes que quedan. El tuyo: soporte técnico **gratis** a los que tienen más riesgo, que le cuesta a la empresa **5 € al mes** por cliente. Falta decidir a quiénes, y poner los dos precios uno al lado del otro.',
      enunciado: '• Crea la función `medir(grupo)`, que **devuelve** dos cosas: qué porcentaje de ese grupo se ha ido, con un decimal, y cuántos **siguen** siendo clientes.\n• Guarda en `riesgo` los clientes con contrato `"Month-to-month"` y `TechSupport` igual a `"No"`. En `nuevos`, los de `riesgo` con **12 meses o menos**. Mide los dos grupos.\n• `coste_descuento`: el 20 % de las cuotas de todos los que **siguen**, en euros al mes y sin decimales.\n• `coste_soporte`: 5 € por cada cliente de `riesgo` que sigue.\n• Guarda en `llamar` los clientes de `riesgo` que siguen, ordenados de más a menos cuota, y escribe sus columnas `customerID`, `tenure` y `MonthlyCharges` en `llamar.csv`, sin los números de fila.',
      archivos: ['telco_limpio.csv'],
      codigoInicial: `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
`,
      salida: `Mensual y sin soporte: se va el 53.0 % · siguen 241
Y en su primer año: se va el 70.5 % · siguen 64
Descuento a todos: 12919 € al mes · Soporte: 1205 €`,
      solucion: `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)

def medir(grupo):
    """Devuelve el % que se ha ido y cuántos siguen."""
    tasa = round(grupo["baja"].mean() * 100, 1)
    siguen = grupo[grupo["baja"] == 0].shape[0]
    return tasa, siguen

riesgo = df[(df["Contract"] == "Month-to-month") & (df["TechSupport"] == "No")]
nuevos = riesgo[riesgo["tenure"] <= 12]
tasa, siguen = medir(riesgo)
print("Mensual y sin soporte: se va el", tasa, "% · siguen", siguen)
tasa_nuevos, siguen_nuevos = medir(nuevos)
print("Y en su primer año: se va el", tasa_nuevos, "% · siguen", siguen_nuevos)

quedan = df[df["baja"] == 0]
coste_descuento = round(quedan["MonthlyCharges"].sum() * 0.20)
coste_soporte = siguen * 5
print("Descuento a todos:", coste_descuento, "€ al mes · Soporte:", coste_soporte, "€")

llamar = riesgo[riesgo["baja"] == 0].sort_values("MonthlyCharges", ascending=False)
llamar[["customerID", "tenure", "MonthlyCharges"]].to_csv("llamar.csv", index=False)`,
      tambienValen: [
        `import pandas as pd

df = pd.read_csv("telco_limpio.csv")
df["baja"] = (df["Churn"] == "Yes").astype(int)
def medir(grupo):
    se_van = grupo["baja"].sum()
    return round(se_van / len(grupo) * 100, 1), len(grupo) - se_van
riesgo = df[df["Contract"] == "Month-to-month"]
riesgo = riesgo[riesgo["TechSupport"] == "No"]
nuevos = riesgo[riesgo["tenure"] < 13]
for texto, g in [("Mensual y sin soporte", riesgo), ("Y en su primer año", nuevos)]:
    print(f"{texto}: se va el {medir(g)[0]} % · siguen {medir(g)[1]}")
coste_descuento = int(round(df.loc[df["Churn"] == "No", "MonthlyCharges"].sum() / 5, 0))
coste_soporte = 5 * medir(riesgo)[1]
print(f"Descuento a todos: {coste_descuento} € al mes · Soporte: {coste_soporte} €")
llamar = riesgo[riesgo["Churn"] == "No"][["customerID", "tenure", "MonthlyCharges"]]
llamar = llamar.sort_values(by="MonthlyCharges", ascending=False)
llamar.to_csv("llamar.csv", index=False)`,
      ],
      pruebas: [
        ['medir(df) is not None', '`medir` no devuelve nada: le falta el `return`. Con `print` se ve el resultado, pero no se puede guardar.'],
        ['tuple(medir(df)) == (26.3, 1106)', '`medir(df)` tendría que devolver 26.3 y 1106: el porcentaje que se ha ido y cuántos siguen, en ese orden. Dentro usa `grupo`, lo que recibe.'],
        ["riesgo.shape[0] == 513", '`riesgo` tendría que tener 513 clientes: contrato `"Month-to-month"` **y** `TechSupport` igual a `"No"`. Incluye también a los que ya se han ido: si no, no puedes medir cuántos se van.'],
        ["nuevos.shape[0] == 217", '`nuevos` tendría que tener 217 clientes: los de `riesgo` con 12 meses **o menos** (`<=`).'],
        ['round(coste_descuento) != 18822', 'Has incluido las cuotas de los que ya se han ido. El descuento lo cobrarían solo los que **siguen**.'],
        ['round(coste_descuento) == 12919', '`coste_descuento` tendría que valer 12919: la suma de `MonthlyCharges` de los que siguen, por 0.20.'],
        ['coste_soporte != 2565', 'A los que ya se han ido no les vas a dar soporte. Multiplica 5 por los que **siguen** en `riesgo`.'],
        ['coste_soporte == 1205', '`coste_soporte` tendría que valer 1205: 5 € por 241 clientes.'],
        ["llamar.shape[0] == 241 and llamar['MonthlyCharges'].is_monotonic_decreasing", '`llamar` tendría que tener 241 clientes, los de `riesgo` que siguen, con la cuota más alta arriba: `sort_values("MonthlyCharges", ascending=False)`.'],
        ["list(pd.read_csv('llamar.csv').columns) == ['customerID', 'tenure', 'MonthlyCharges'] and pd.read_csv('llamar.csv').shape[0] == 241", 'Falta `llamar.csv`, o no lleva solo las tres columnas que se piden: `llamar[["customerID", "tenure", "MonthlyCharges"]].to_csv("llamar.csv", index=False)`.'],
      ],
      pistas: [
        'Para saber cuánto riesgo tiene un grupo necesitas a **todos**, los que se fueron y los que no. Para gastar dinero o llamar por teléfono, solo a los que siguen. Ten claro en cada línea cuál de los dos grupos usas.',
        'La función acaba en `return tasa, siguen`, y se usa así: `tasa, siguen = medir(riesgo)`. El descuento: `df[df["baja"] == 0]["MonthlyCharges"].sum() * 0.20`. El archivo: elige las tres columnas y, después, `.to_csv("llamar.csv", index=False)`.',
      ],
      explicacion: [
        ['    return tasa, siguen', 'Devuelve dos cosas a la vez, separadas por una coma. Al usarla, se guardan en dos variables.'],
        ['riesgo = df[(df["Contract"] == "Month-to-month") & (df["TechSupport"] == "No")]', 'Se va más de la mitad (53 %). Aquí están 272 de las 394 bajas: **siete de cada diez**.'],
        ['nuevos = riesgo[riesgo["tenure"] <= 12]', 'En su primer año, el 70,5 %. Son pocos, 64: por ellos se empieza a llamar.'],
        ['coste_descuento = round(quedan["MonthlyCharges"].sum() * 0.20)', '12.919 € **cada mes**. La mayor parte iría a gente que no pensaba irse.'],
        ['coste_soporte = siguen * 5', '1.205 € al mes, once veces menos. En ese grupo la cuota media es de 71,9 €: con **17** clientes que se queden gracias a esto, ya está pagado.'],
        ['llamar = riesgo[riesgo["baja"] == 0].sort_values("MonthlyCharges", ascending=False)', 'Solo quien sigue. **Lo que te llevas:** un análisis útil acaba en algo que alguien puede hacer mañana. Aquí, una lista de 241 personas.'],
      ],
      errores: [
        'Quitar de `riesgo` a los que se han ido antes de medir: el porcentaje de bajas saldría 0.',
        'Dar por hecho que el descuento "al menos ayuda". Para pagarse, tendría que retener a unos 277 clientes, y si el año que viene se repite este, se irían unos 290. Tendría que funcionar con **casi todos**.',
      ],
    },
    {
      id: 'e10', nivel: 5, tipo: 'test', titulo: '¿Qué le dirías a la directora?',
      contexto: 'Mañana presenta su plan al consejo. Tienes esto:\n• Se ha ido el **26,3 %** de los clientes, con el 31,4 % de las cuotas.\n• Los que se van pagan más (74,9 frente a 58,4 €), pero **con el mismo internet pagan igual**.\n• Con contrato mensual se va el 44,2 %, y en el primer año, el 55,5 %.\n• Con contrato mensual y sin soporte se va el **53 %**. Con soporte, el 32,6 %.\n• El descuento a todos cuesta 12.919 € al mes. El soporte gratis a los 241 clientes con más riesgo, 1.205 €.',
      enunciado: 'La directora pregunta: "Entonces, ¿bajo la cuota o no?". ¿Qué le recomiendas?',
      opciones: [
        { texto: 'No bajarla todavía. Probar tres meses el soporte gratis con la mitad de esos 241 clientes, elegida al azar, y comparar sus bajas con las de la otra mitad.', porque: 'Va a donde está el problema, cuesta poco y **comprueba** lo único que los datos no dicen: si el soporte retiene, o si quien lo contrata ya era más fiel. Si las dos mitades se van igual, lo sabrás por poco más de 600 € al mes.' },
        { texto: 'Bajar la cuota un 20 % a todos: los que se van pagan 16,5 € más, y eso es un hecho.', porque: 'El hecho es verdad, pero la causa no. Con el mismo internet pagan igual, y en fibra se van lo mismo los de cuota barata que los de cara. Serían 12.919 € al mes para no tocar el problema.' },
        { texto: 'Dar el soporte gratis a todos ya: está demostrado que reduce las bajas del 53 al 32,6 %.', porque: 'No está demostrado: es una comparación entre clientes que **eligieron** tener soporte y clientes que no. Y "a todos" incluye a 280 que no tienen internet.' },
        { texto: 'Quitar el contrato mensual y obligar a firmar dos años, porque ahí solo se va el 3 %.', porque: 'Ese 3 % es de gente que **quiso** firmar dos años. Si obligas, muchos de los que hoy entran mes a mes no entrarían, y eso no se ve en estos datos.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Repetidos:** búscalos por lo que identifica la fila, `df["id"].duplicated()`. Si los textos no están unificados, `drop_duplicates()` se deja algunos.',
      '**Textos:** cuenta las formas con `nunique()` y unifícalas con `.replace({"malo": "bueno"})`.',
      '**Huecos:** antes de rellenar, mira **a quién** le falta el dato. A veces el hueco es la respuesta.',
      '**Arreglar solo unas filas:** `df.loc[condición, "columna"] = valor`.',
      '**% de bajas:** una columna de 1 y 0, y su media por 100. Por grupos: `df.groupby("x")["baja"].mean() * 100`.',
      '**Tramos:** `pd.cut(df["meses"], bins=[-1, 12, 24], labels=["0-12", "13-24"])`. El número de la izquierda no entra.',
      '**¿Es la causa?** Compara dentro de grupos iguales. Si la diferencia desaparece, solo iba de acompañante.',
      '**Antes de gastar:** cuánto cuesta, a quién le toca y cómo sabrás si ha funcionado (una mitad sí y la otra no).',
    ],
    codigo: `import pandas as pd

clientes = pd.DataFrame({
    "id": [1, 2, 3, 4, 5, 6],
    "meses": [0, 5, 14, 20, 8, 23],
    "plan": ["Pro", "Pro", "Base", "Base", "Pro", "Base"],
    "cuota": [30, 32, 10, 12, 31, 11],
    "baja": [0, 1, 0, 0, 1, 1]
})

# Un resumen con nombres
print(clientes.groupby("plan").agg(
    clientes=("id", "count"),
    bajas=("baja", "mean")
).round(2))

# De un número a tramos
clientes["tramo"] = pd.cut(clientes["meses"], bins=[-1, 12, 24],
                           labels=["0-12", "13-24"])
print(clientes.groupby("tramo", observed=True)["baja"].mean().round(2))

# La cuota, comparando el mismo plan
print(pd.crosstab(clientes["plan"], clientes["baja"],
                  values=clientes["cuota"], aggfunc="mean"))`,
  },

  test: [
    {
      pregunta: 'Una columna `pagado` tiene los valores `"Sí"`, `"si"`, `"SÍ"` y `"No"`. Calculas `(df["pagado"] == "Sí").mean()`. ¿Qué pasa?',
      opciones: [
        'Sale un porcentaje más bajo que el real, y sin ningún aviso',
        'Sale bien: Python no distingue mayúsculas de minúsculas',
        'Da un error, porque hay más de dos valores distintos',
        'Sale un porcentaje más alto que el real',
      ],
      correcta: 0,
      explicacion: 'Para Python, `"si"` y `"SÍ"` son textos distintos de `"Sí"`: cuentan como si no hubieran pagado. Por eso se mira `nunique()` antes que ninguna media.',
    },
    {
      pregunta: 'Usas `pd.cut(edad, bins=[18, 30, 45, 65], labels=["Joven", "Media", "Mayor"])`. ¿Dónde va alguien de 30 años, y alguien de 18?',
      opciones: [
        'El de 30, en "Joven". El de 18 se queda sin tramo',
        'El de 30, en "Media". El de 18, en "Joven"',
        'Los dos, en "Joven"',
        'El de 30, en "Media". El de 18 se queda sin tramo',
      ],
      correcta: 0,
      explicacion: 'Cada cajón incluye el número de la **derecha** y no el de la izquierda. El 30 cierra "Joven", y el 18 queda fuera de todo. Con `bins=[17, 30, 45, 65]` entraría.',
    },
    {
      pregunta: 'En una tienda, la columna `talla` está vacía en 400 productos. Miras cuáles son y todos son tazas y libros. ¿Qué haces?',
      opciones: [
        'Escribir `"Sin talla"`: no falta el dato, es que no tienen',
        'Rellenar con la talla más repetida, que es la M',
        'Borrar los 400 productos, porque están incompletos',
        'Dejar de usar la columna `talla`',
      ],
      correcta: 0,
      explicacion: 'El hueco **era** la respuesta. Si pones una M, tendrás tazas de la talla M, y si los borras, pierdes medio catálogo.',
    },
    {
      pregunta: 'En un hospital, la gente que llega en ambulancia muere más que la que llega andando. ¿Qué cuenta harías antes de culpar a las ambulancias?',
      opciones: [
        'Comparar pacientes con la **misma gravedad**, unos en ambulancia y otros andando',
        'Calcular la correlación con más decimales',
        'Repetir la cuenta con más hospitales, sin cambiar nada más',
        'Quitar a los pacientes más graves de los dos grupos y dar el resultado por bueno para todos',
      ],
      correcta: 0,
      explicacion: 'La ambulancia recoge a los más graves: la gravedad empuja las dos cosas. Es lo mismo que la cuota y la fibra. Con más datos o más decimales, el error seguiría siendo **el mismo**.',
    },
    {
      pregunta: 'La columna `seguro` puede ser `"Sí"`, `"No"` o `"No tiene coche"`. Quieres llamar a quien tiene coche y le falta el seguro. ¿Qué filtro usas?',
      opciones: [
        '`df[df["seguro"] == "No"]`',
        '`df[df["seguro"] != "Sí"]`',
        '`df[df["seguro"].isnull()]`',
        '`df[(df["seguro"] == "No") & (df["seguro"] == "No tiene coche")]`',
      ],
      correcta: 0,
      explicacion: 'Con `!= "Sí"` llamarías también a quien **no tiene coche**. El último filtro sale siempre vacío: una casilla no puede tener dos valores a la vez.',
    },
  ],
};
