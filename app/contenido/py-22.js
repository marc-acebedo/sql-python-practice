// Tema PY-22 · EDA: normalización y estandarización
// `sklearn` (scikit-learn) se descarga mientras lees, como pandas: de ahí salen MinMaxScaler, StandardScaler y KMeans.
// pinguinos.csv son datos reales (CC0); el resto, inventados (py notas/hacer_datos_py22.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn', 'sklearn'],

  paraQue: 'Compras tiene que elegir proveedor y suma tres cosas: el precio (miles de euros), la calidad (de 0 a 10) y los días de entrega. En esa suma, el precio lo decide **todo**, solo porque sus números son más grandes. **Escalar** es poner todas las columnas en la misma regla, para que cuente lo que tú decidas y no la unidad en la que se mide. Lo necesitas para hacer rankings, para buscar clientes o tiendas parecidos y para preparar los datos de muchos modelos.',

  explicacion: {
    bullets: [
      '**Escalar** cambia la regla con la que mides, no los datos: el primero sigue siendo el primero.',
      '**Normalizar** (Min-Max): el más bajo pasa a ser **0**, el más alto, **1**, y los demás quedan en medio.',
      '**Estandarizar**: cada número pasa a ser **a cuántas desviaciones está de la media**. La media queda en 0 y la desviación, en 1.',
      'Un estandarizado de 2 es "muy por encima de lo normal". Uno de −0,3, "del montón".',
      'Hace falta cuando se **suman** columnas distintas o se miden **distancias** entre filas (quién se parece a quién).',
      'Los modelos que son **árboles** de decisiones no lo necesitan: miran las columnas de una en una.',
      'Un **atípico** estropea la normalización: él es el 1 y aplasta a todos los demás cerca del 0. La estandarización aguanta mejor, pero tampoco se libra. Primero se limpia y después se escala.',
      'Con datos **nuevos** se usa la regla de siempre: se aprende una vez (`fit`) y se aplica las que haga falta (`transform`).',
    ],
    sintaxis: [
      { codigo: '(x - x.min()) / (x.max() - x.min())', nota: 'Normalizar a mano una columna. Los **dos** paréntesis hacen falta.' },
      { codigo: '(x - x.mean()) / x.std(ddof=0)', nota: 'Estandarizar a mano. `ddof=0` hace que la desviación se calcule como en scikit-learn.' },
      { codigo: 'from sklearn.preprocessing import MinMaxScaler, StandardScaler', nota: 'Los dos escaladores están en **scikit-learn**, la librería de modelos más usada en Python. Al importarla se llama `sklearn`.' },
      { codigo: 'scaler = StandardScaler()', nota: 'Crea el escalador, con sus paréntesis. Todavía no sabe nada de tus datos.' },
      { codigo: 'X = scaler.fit_transform(df[var_num])', nota: '`var_num` es una lista con las columnas de números. Aprende y transforma a la vez. Con una sola columna, doble corchete: `df[["precio"]]`.' },
      { codigo: 'norm = pd.DataFrame(data=X, columns=var_num, index=df.index)', nota: 'Lo que sale es un array sin nombres. Así vuelve a ser una tabla. `index` conserva el número de cada fila.' },
      { codigo: 'scaler.fit(antes[var_num])', nota: 'Solo **aprende**: apunta el mínimo y el máximo, o la media y la desviación.' },
      { codigo: 'scaler.transform(nuevos[var_num])', nota: 'Solo **aplica** lo aprendido, a otros datos con las mismas columnas.' },
    ],
    operadoresTitulo: 'Cuál uso',
    operadoresColumnas: ['Situación', 'Qué va mejor'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Un ranking de 0 a 100', significa: '**Normalizar**: el resultado tiene un suelo y un techo', ejemplo: 'Puntuar proveedores' },
      { op: 'Hay que estar entre 0 y 1', significa: '**Normalizar**', ejemplo: 'Lo pide el modelo' },
      { op: 'Los datos no tienen forma de campana', significa: '**Normalizar** es lo habitual', ejemplo: 'Reparto muy desigual' },
      { op: 'El modelo espera una campana', significa: '**Estandarizar**', ejemplo: 'Modelos lineales' },
      { op: 'Hay atípicos de verdad', significa: '**Estandarizar**: los aguanta mejor', ejemplo: 'Un cliente enorme' },
      { op: 'Quieres saber quién es raro', significa: '**Estandarizar**: el número ya lo dice', ejemplo: 'Más de 3, muy raro' },
      { op: 'No lo sabes', significa: '**Estandarizar**: es lo más usado', ejemplo: 'Buscar parecidos' },
      { op: 'Árboles de decisión', significa: '**Ninguna**: no cambia nada', ejemplo: 'Random forest' },
    ],
    ejemplos: [
      {
        titulo: 'El número más grande manda',
        codigo: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": ["Ana", "Bea", "Carlos", "Dani", "Eva"],
    "edad": [25, 61, 27, 48, 35],
    "ingresos": [30000, 30200, 31500, 52000, 24000]
}).set_index("cliente")

# ¿Quién se parece más a Ana? El que esté a menos distancia
resta = clientes - clientes.loc["Ana"]
print(((resta ** 2).sum(axis=1) ** 0.5).round(1))

# Lo mismo, con las dos columnas de 0 a 1
norm = (clientes - clientes.min()) / (clientes.max() - clientes.min())
resta = norm - norm.loc["Ana"]
print(((resta ** 2).sum(axis=1) ** 0.5).round(2))`,
        comentarios: [
          'La **distancia** entre dos filas: resta columna a columna, eleva al cuadrado, suma y saca la raíz (`** 0.5`). Cuanto más pequeña, más se parecen. `sum(axis=1)` suma cada fila.',
          'Sin escalar, la más parecida a Ana (25 años) es Bea, de **61**. Sus 36 años de diferencia no cuentan nada al lado de 200 €.',
          'Escalado, es **Carlos**: 27 años y casi los mismos ingresos.',
          '`set_index("cliente")` pone los nombres como etiqueta de cada fila. Así, `loc["Ana"]` es la fila de Ana y en la tabla solo quedan números.',
        ],
        minireto: {
          pregunta: 'Pon los ingresos en miles: `"ingresos": [30, 30.2, 31.5, 52, 24]`. ¿Quién se parece más a Ana ahora, sin escalar? ¿Y escalando?',
          respuesta: 'Sin escalar, ahora sale **Carlos**: el resultado depende de la unidad en la que alguien apuntó los datos. Escalando no cambia nada, y esa es la gracia.',
        },
      },
      {
        titulo: 'Normalizar a mano, y darle la vuelta',
        codigo: `import pandas as pd

hoteles = pd.DataFrame({
    "hotel": ["Mar", "Sol", "Luna", "Río"],
    "nota": [7.0, 9.0, 8.0, 8.5],
    "precio": [60, 160, 85, 110]
})

def normalizar(columna):
    """Pone una columna de 0 a 1."""
    return (columna - columna.min()) / (columna.max() - columna.min())

hoteles["nota_norm"] = normalizar(hoteles["nota"])
# En el precio, lo bueno es lo bajo: se le da la vuelta
hoteles["precio_norm"] = 1 - normalizar(hoteles["precio"])
hoteles["puntos"] = 0.6 * hoteles["nota_norm"] + 0.4 * hoteles["precio_norm"]
print(hoteles.round(2))`,
        comentarios: [
          'Arriba, lo que cada uno supera al mínimo. Abajo, el recorrido entero, del mínimo al máximo.',
          '`1 - …` cambia el 0 por el 1: el hotel más barato pasa a tener un 1, que es lo bueno.',
          'Con las dos columnas en la misma regla, los **pesos** quieren decir lo que dicen: 60 % la nota y 40 % el precio.',
          'Sale primero Río, que no es ni el mejor ni el más barato.',
        ],
        minireto: {
          pregunta: 'Quita el `1 -` del precio. ¿Qué hotel gana, y por qué es un disparate?',
          respuesta: 'Gana **Sol**, con un 1 redondo: el mejor valorado y también el **más caro**. Sin la vuelta, estás premiando que cobren más.',
        },
      },
      {
        titulo: 'MinMaxScaler: varias columnas de una vez',
        archivos: ['bebidas.csv'],
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.preprocessing import MinMaxScaler

bebidas = pd.read_csv("bebidas.csv")
var_num = ["calorias", "azucar"]

norm_scaler = MinMaxScaler()
X = norm_scaler.fit_transform(bebidas[var_num])
bebidas_norm = pd.DataFrame(data=X, columns=var_num)

print(bebidas[var_num].head(3))
print(bebidas_norm.head(3).round(2))
print(bebidas_norm.describe().round(2))

f, axes = plt.subplots(1, 2, figsize=(9, 3))
sns.histplot(data=bebidas, x="calorias", bins=7, kde=True, ax=axes[0])
sns.histplot(data=bebidas_norm, x="calorias", bins=7, kde=True, ax=axes[1])
plt.show()`,
        comentarios: [
          '`bebidas[var_num]` deja fuera los textos: el nombre, el tamaño…',
          'Compruébalo siempre con `describe()`: el `min` tiene que ser 0 y el `max`, 1, en **todas** las columnas.',
          'En los gráficos, la silueta es la misma. Solo cambian los números de abajo.',
        ],
        minireto: {
          pregunta: 'Cambia `MinMaxScaler` por `StandardScaler` en los dos sitios. ¿Cambia la silueta?',
          respuesta: 'Tampoco: resta y divide igual en todas las filas, así que las barras miden lo mismo. Que quede con media 0 **no** la convierte en una campana.',
        },
      },
      {
        titulo: 'StandardScaler: a cuántas desviaciones estás',
        codigo: `import pandas as pd
from sklearn.preprocessing import StandardScaler

notas = pd.DataFrame({
    "alumno": ["Ana", "Luis", "Marta", "Pau", "Iris"],
    "mates": [4, 5, 6, 7, 8],
    "historia": [7, 7, 8, 9, 9]
})
var_num = ["mates", "historia"]

scaler = StandardScaler()
X = scaler.fit_transform(notas[var_num])
estand = pd.DataFrame(data=X, columns=var_num, index=notas["alumno"])
print(estand.round(2))

# Lo mismo, a mano, con una columna
mates = notas["mates"]
print(((mates - mates.mean()) / mates.std(ddof=0)).round(2).tolist())
print(((mates - mates.mean()) / mates.std()).round(2).tolist())`,
        comentarios: [
          'Pau tiene un 7 en mates y un 9 en historia, y destaca más en **historia** (1,12 frente a 0,71): está más lejos de lo normal en su clase.',
          'Con `index=notas["alumno"]` se ve de quién es cada fila.',
          'La última línea no da lo mismo: `std()` de pandas divide entre **uno menos** que el número de filas, y scikit-learn, entre todas. Con `ddof=0` coinciden. Con cientos de filas, ni se nota.',
          'En NumPy hiciste esta misma cuenta y la llamaste "normalizar". Mucha gente usa las dos palabras para todo: mira siempre la **fórmula**.',
        ],
        minireto: {
          pregunta: 'Añade 10 puntos a todas las notas de mates: `[14, 15, 16, 17, 18]`. ¿Qué pasa con los números estandarizados?',
          respuesta: 'Nada: son los mismos. La media también sube 10, así que cada uno sigue **igual de lejos** de ella.',
        },
      },
      {
        titulo: 'Un dato imposible lo aplasta todo',
        archivos: ['bebidas.csv'],
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.preprocessing import MinMaxScaler, StandardScaler

bebidas = pd.read_csv("bebidas.csv")
con_error = bebidas.copy()
con_error.loc[10, "calorias"] = 3000  # eran 150

for scaler in [MinMaxScaler(), StandardScaler()]:
    for nombre, tabla in [("bien", bebidas), ("con error", con_error)]:
        X = scaler.fit_transform(tabla[["calorias"]])
        resto = pd.Series(X[:, 0]).drop(10)  # las otras 79 bebidas
        print(scaler, nombre, "→ de", round(resto.min(), 2), "a", round(resto.max(), 2))

f, axes = plt.subplots(1, 2, figsize=(9, 3))
for ax, tabla, titulo in [(axes[0], bebidas, "Bien"), (axes[1], con_error, "Con un error")]:
    X = MinMaxScaler().fit_transform(tabla[["calorias"]])
    sns.histplot(x=X[:, 0], bins=20, ax=ax)
    ax.set_title(titulo)
plt.show()`,
        comentarios: [
          'Al normalizar, las 79 bebidas buenas ocupaban de 0 a 1. Con **un** error, se quedan entre 0 y 0,13: ya no se distinguen.',
          'Al estandarizar también se encogen, porque el error sube la media y la desviación. "Aguanta mejor" no quiere decir "da igual".',
          'Si es un error, corrígelo **antes** de escalar. Si es real (un cliente enorme), estandariza y dilo.',
          '`X[:, 0]` es la primera columna del array: todas las filas, columna 0.',
        ],
        minireto: {
          pregunta: 'Pon 400 en vez de 3000. ¿Se nota?',
          respuesta: 'Casi nada: el máximo era 390. No molesta cualquier error, sino el que se sale mucho del **recorrido** de los demás.',
        },
      },
      {
        titulo: 'fit y transform: la misma regla para los nuevos',
        codigo: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

antes = pd.DataFrame({"gasto": [100, 150, 200, 300]})
nuevos = pd.DataFrame({"gasto": [150, 180]})

scaler = MinMaxScaler()
scaler.fit(antes[["gasto"]])
print("Bien:", scaler.transform(nuevos[["gasto"]]).round(2).tolist())

# Mal: aprende otra vez, solo con los nuevos
print("Mal:", MinMaxScaler().fit_transform(nuevos[["gasto"]]).round(2).tolist())`,
        comentarios: [
          '`fit` apunta que el mínimo es 100 y el máximo, 300. Con esa regla, 150 € son siempre un 0,25.',
          'Si vuelves a hacer `fit` con los nuevos, los mismos 150 € valen **0**, y 180 €, un **1**. Ya no se pueden comparar con los de antes.',
          'Con los modelos pasa igual: se hace `fit` con los datos de **entrenamiento** y solo `transform` con los de **test** (los que guardas para examinarlo). Si no, el modelo ha visto pistas del examen. Se llama **data leakage**, fuga de datos.',
        ],
        minireto: {
          pregunta: 'Llega un cliente nuevo que gasta 400 €. ¿Qué número le tocará con el `transform`?',
          respuesta: '**1,5**. Puede salir más de 1 (o menos de 0), y no es un error: te avisa de que se sale de todo lo visto hasta ahora.',
        },
      },
      {
        titulo: 'K-Means: que los grupos salgan solos',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

clientes = pd.DataFrame({
    "gasto": [310, 420, 550, 380, 640, 480, 760, 590, 2300, 2700, 2450, 2900],
    "visitas": [3, 5, 4, 6, 31, 36, 33, 38, 9, 12, 7, 10]
})
var_num = ["gasto", "visitas"]
X = StandardScaler().fit_transform(clientes[var_num])

modelo = KMeans(n_clusters=3, random_state=0, n_init=10)
clientes["sin_escalar"] = modelo.fit_predict(clientes[var_num])
clientes["grupo"] = modelo.fit_predict(X)
print(clientes)

# ¿Cuántos grupos? El método del codo
inercias = []
for k in range(1, 7):
    inercias.append(KMeans(n_clusters=k, random_state=0, n_init=10).fit(X).inertia_)
plt.figure(figsize=(6, 3))
plt.plot(range(1, 7), inercias, marker="o")
plt.title("El codo está en 3")
plt.xlabel("Número de grupos")
plt.show()`,
        comentarios: [
          '**K-Means** reparte las filas en grupos parecidos, sin que nadie le diga cuáles son. Lo hace midiendo distancias: por eso hay que escalar.',
          'Hay tres tipos de cliente: gasta poco y viene poco, gasta poco y viene **mucho**, y gasta mucho. Sin escalar, junta a los ocho primeros y parte en dos a los que gastan mucho: solo ha mirado los euros.',
          'El número del grupo es solo una **etiqueta**: el 2 no es más que el 0. `random_state=0` hace que salga siempre igual, y `n_init=10` lo intenta diez veces y se queda con la mejor.',
          '**El codo**: la inercia mide lo desperdigados que están los grupos, y siempre baja. Se elige donde deja de bajar de golpe: aquí, en 3.',
        ],
        minireto: {
          pregunta: 'Cambia `n_clusters=3` por `2`. ¿Qué grupos salen en la columna `grupo`?',
          respuesta: 'Los que vienen mucho por un lado, y **todos** los demás juntos, aunque unos gasten 400 € y otros 2.700. Pides dos grupos y te da dos, tengan sentido o no: mirarlos es cosa tuya.',
        },
      },
    ],
    erroresTipicos: [
      'Escalar **antes** de limpiar. Un error de tecleo se convierte en el 1, y los demás dejan de contar.',
      'Escalar un número de cliente, un código postal o la columna que quieres explicar.',
      'Pegar el resultado a una tabla **filtrada** sin decirle el `index`: cada número acaba en la fila de otro, y no avisa nadie.',
      'Enseñar los números escalados al jefe. "Un 0,73" no le dice nada: el ranking se hace escalado y se cuenta en euros, días y kilos.',
    ],
  },

  videos: [{ pendiente: true }],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Un centro de atención al cliente puntúa a tres equipos por los minutos que hacen esperar. ¿Qué se muestra?',
      codigo: `import pandas as pd

espera = pd.Series([10, 20, 50])
norm = (espera - espera.min()) / (espera.max() - espera.min())
print(norm.tolist())`,
      opciones: [
        { texto: '`[0.0, 0.25, 1.0]`', porque: 'De 10 a 50 hay un recorrido de 40 minutos, y el segundo equipo lleva 10 hechos: 10 / 40 = **0,25**. Ojo al leerlo: aquí el 1 es el **peor**, porque esperar más es malo. Para dar puntos habría que darle la vuelta: `1 - norm`.' },
        { texto: '`[0.0, 0.5, 1.0]`', porque: 'Sería así si solo contara el orden (primero, segundo y tercero). Normalizar también guarda las **distancias**: 20 está mucho más cerca de 10 que de 50.' },
        { texto: '`[0.2, 0.4, 1.0]`', porque: 'Eso es dividir entre el máximo. Falta restar el mínimo, arriba y abajo: el más bajo tiene que quedar en 0.' },
        { texto: '`[-0.98, -0.39, 1.37]`', porque: 'Eso es **estandarizar**: restar la media y dividir entre la desviación. Al normalizar nunca salen negativos.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una empresa da **un** premio al comercial que más destaca en su zona. Quedan dos:\n• **Nadia**, en Madrid: ha vendido 52.000 €. Allí la media es de 40.000 €, con una desviación de 8.000 €.\n• **Óscar**, en Soria: ha vendido 31.000 €. Allí la media es de 22.000 €, con una desviación de 3.000 €.\n¿A quién se lo das?',
      opciones: [
        { texto: 'A Óscar: está a 3 desviaciones de su media, y Nadia, a 1,5', porque: '(31.000 − 22.000) / 3.000 = **3**, y (52.000 − 40.000) / 8.000 = **1,5**. En Soria casi todos venden parecido, así que sacar 9.000 € de ventaja es rarísimo. En Madrid, sacar 12.000 € pasa de vez en cuando.' },
        { texto: 'A Nadia: ha vendido 21.000 € más', porque: 'Eso mide sobre todo la zona. Con ese criterio, el premio se quedaría siempre en Madrid.' },
        { texto: 'A Nadia: supera su media en 12.000 €, y Óscar, solo en 9.000 €', porque: 'Vas bien al compararlos con su media, pero falta la otra mitad: **cuánto varían** las ventas en cada zona. En Madrid, una diferencia de 8.000 € es lo normal.' },
        { texto: 'A ninguno: con monedas y zonas distintas no se pueden comparar', porque: 'Justo para eso se estandariza: los dos números pasan a contar desviaciones, y ya hablan el mismo idioma.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una cadena da **3.000 €** al equipo de su mejor gimnasio. Hasta ahora sumaba los socios, la nota de los clientes y el porcentaje que renueva, y ganaba siempre Sants, el más grande, aunque tiene la peor nota. (Datos inventados.)',
      enunciado: 'Completa los huecos para que las tres cosas cuenten **lo mismo**: normaliza con scikit-learn, vuelve a montar la tabla con sus nombres y haz la media de cada fila.',
      plantilla: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

gimnasios = pd.DataFrame({
    "gimnasio": ["Sants", "Gràcia", "Born", "Clot", "Horta"],
    "socios": [3200, 1150, 1800, 2400, 900],
    "nota": [3.4, 4.8, 4.5, 3.9, 4.6],
    "renuevan": [58, 88, 84, 71, 76]
})
var_num = ["socios", "nota", "renuevan"]

scaler = [[MinMaxScaler]]()
X = scaler.[[fit_transform]](gimnasios[var_num])
norm = pd.DataFrame(data=X, columns=[[var_num]])

gimnasios["puntos"] = norm.mean(axis=[[1]]).round(2)
columnas = ["gimnasio", "socios", "puntos"]
print(gimnasios[columnas].sort_values("puntos", ascending=[[False]]))`,
      solucion: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

gimnasios = pd.DataFrame({
    "gimnasio": ["Sants", "Gràcia", "Born", "Clot", "Horta"],
    "socios": [3200, 1150, 1800, 2400, 900],
    "nota": [3.4, 4.8, 4.5, 3.9, 4.6],
    "renuevan": [58, 88, 84, 71, 76]
})
var_num = ["socios", "nota", "renuevan"]

scaler = MinMaxScaler()
X = scaler.fit_transform(gimnasios[var_num])
norm = pd.DataFrame(data=X, columns=var_num)

gimnasios["puntos"] = norm.mean(axis=1).round(2)
columnas = ["gimnasio", "socios", "puntos"]
print(gimnasios[columnas].sort_values("puntos", ascending=False))`,
      salida: `  gimnasio  socios  puntos
1   Gràcia    1150    0.70
2     Born    1800    0.68
4    Horta     900    0.49
3     Clot    2400    0.48
0    Sants    3200    0.33`,
      pistas: [
        'El escalador que deja todo entre 0 y 1 ya está importado arriba. Los nombres de las columnas los tienes guardados en una lista. Y para la media de cada **fila**, piensa qué número lleva `axis`.',
        'Por orden: `MinMaxScaler`, `fit_transform`, `var_num`, `1` y `False`.',
      ],
      explicacion: [
        ['X = scaler.fit_transform(gimnasios[var_num])', 'Aprende el mínimo y el máximo de cada columna, y la pone de 0 a 1.'],
        ['norm = pd.DataFrame(data=X, columns=var_num)', '`X` son solo números. Aquí recuperan su nombre.'],
        ['gimnasios["puntos"] = norm.mean(axis=1).round(2)', '`axis=1` hace la media de lado a lado: las tres notas de cada gimnasio. Sin él, saldría la media de cada columna.'],
      ],
      errores: [
        'Dar los 3.000 € a Sants. En la suma de antes, 3.200 socios tapaban un 3,4 de nota. Contando igual las tres cosas, es el **último**, y gana Gràcia, con un tercio de los socios.',
        'Creer que ahora el ranking es "objetivo". Que las tres cuenten lo mismo también es una decisión. Gràcia (0,70) y Born (0,68) están casi empatados: con otros pesos, cambian. Acuérdalos **antes** de ver quién gana.',
        'Leer el 0 de Horta en socios como "no tiene socios". Es el más pequeño **de los cinco**. Si mañana cierra Horta, el 0 será de otro.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Compras va a firmar **200.000 € al año** con un solo proveedor de envases. El director quiere al más barato. La de Calidad, al mejor. Tú propones poner puntos con unos pesos que han aceptado los dos: 50 % la calidad, 30 % el precio y 20 % el plazo. (Datos inventados.)',
      enunciado: 'Cada fila es un proveedor, con su `calidad` (de 0 a 10), su `precio` por caja y los `dias` que tarda.\n• Crea la función `normalizar(columna)`, que **devuelve** la columna de 0 a 1.\n• Crea en `proveedores` la columna `puntos`, de **0 a 100** y con un decimal, con los pesos de arriba. Más calidad es mejor; más precio y más días, peor.\n• Guarda en `ranking` las columnas `proveedor` y `puntos`, de más a menos puntos.\n• Guarda en `ganador` el nombre del primero.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

proveedores = pd.DataFrame({
    "proveedor": ["Aldaba", "Brisa", "Cobre", "Duero", "Esparto", "Fresno"],
    "calidad": [6.2, 9.2, 8.8, 7.1, 9.5, 8.0],
    "precio": [11.5, 16.0, 12.8, 10.9, 18.4, 14.0],
    "dias": [4, 12, 6, 3, 21, 9]
})
`,
      salida: `  proveedor  puntos
2     Cobre    78.5
1     Brisa    65.1
3     Duero    63.6
5    Fresno    58.2
4   Esparto    50.0
0    Aldaba    46.5
Firmamos con: Cobre`,
      solucion: `import pandas as pd

proveedores = pd.DataFrame({
    "proveedor": ["Aldaba", "Brisa", "Cobre", "Duero", "Esparto", "Fresno"],
    "calidad": [6.2, 9.2, 8.8, 7.1, 9.5, 8.0],
    "precio": [11.5, 16.0, 12.8, 10.9, 18.4, 14.0],
    "dias": [4, 12, 6, 3, 21, 9]
})

def normalizar(columna):
    """Pone una columna de 0 a 1."""
    return (columna - columna.min()) / (columna.max() - columna.min())

calidad = normalizar(proveedores["calidad"])
precio = 1 - normalizar(proveedores["precio"])
dias = 1 - normalizar(proveedores["dias"])
proveedores["puntos"] = ((0.5 * calidad + 0.3 * precio + 0.2 * dias) * 100).round(1)

ranking = proveedores[["proveedor", "puntos"]].sort_values("puntos", ascending=False)
print(ranking)
ganador = ranking["proveedor"].iloc[0]
print("Firmamos con:", ganador)`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

proveedores = pd.DataFrame({
    "proveedor": ["Aldaba", "Brisa", "Cobre", "Duero", "Esparto", "Fresno"],
    "calidad": [6.2, 9.2, 8.8, 7.1, 9.5, 8.0],
    "precio": [11.5, 16.0, 12.8, 10.9, 18.4, 14.0],
    "dias": [4, 12, 6, 3, 21, 9]
})
def normalizar(columna):
    minimo = columna.min()
    recorrido = columna.max() - minimo
    return (columna - minimo) / recorrido
def al_reves(columna):
    return (columna.max() - columna) / (columna.max() - columna.min())
proveedores["puntos"] = round(50 * normalizar(proveedores["calidad"]) + 30 * al_reves(proveedores["precio"]) + 20 * al_reves(proveedores["dias"]), 1)
ranking = proveedores.sort_values(by="puntos", ascending=False)[["proveedor", "puntos"]]
print(ranking)
ganador = proveedores.loc[proveedores["puntos"].idxmax(), "proveedor"]
print(f"Firmamos con: {ganador}")`,
      ],
      pruebas: [
        ["normalizar(pd.Series([10, 20, 50])) is not None", '`normalizar` no devuelve nada: termina con `return`.'],
        ["round(float(normalizar(pd.Series([10, 20, 50])).max()), 2) != -9.2 and round(float(normalizar(pd.Series([10, 20, 50])).min()), 2) != -10", 'En `normalizar` falta el paréntesis de abajo. Sin él, se divide solo entre el máximo y **después** se resta el mínimo: `(…) / (columna.max() - columna.min())`.'],
        ["[round(float(v), 2) for v in normalizar(pd.Series([10, 20, 50]))] == [0, 0.25, 1]", '`normalizar` de 10, 20 y 50 tendría que dar 0, 0.25 y 1: lo que cada uno supera al mínimo, entre lo que hay del mínimo al máximo.'],
        ["proveedores['puntos'].max() > 1", '`puntos` va de 0 a 100. Multiplica el resultado por 100.'],
        ["[round(float(v), 1) for v in proveedores['puntos']] != [3.5, 75.9, 50.3, 13.6, 100.0, 46.3]", 'Gana Esparto, con 100 puntos: el más caro y el más lento. En el precio y en los días, lo bueno es lo **bajo**. Dales la vuelta: `1 - normalizar(…)`.'],
        ["[round(float(v), 1) for v in proveedores['puntos']] == [46.5, 65.1, 78.5, 63.6, 50, 58.2]", 'Los `puntos` no son los que tocan. Son 0.5 por la calidad normalizada, 0.3 por el precio y 0.2 por los días (estos dos, con el `1 - …`), todo por 100 y con un decimal.'],
        ["list(ranking.columns) == ['proveedor', 'puntos']", '`ranking` tendría que tener solo dos columnas: `proveedor` y `puntos`.'],
        ["list(ranking['proveedor']) == ['Cobre', 'Brisa', 'Duero', 'Fresno', 'Esparto', 'Aldaba']", '`ranking` tendría que ir de más a menos puntos: `sort_values("puntos", ascending=False)`.'],
        ["ganador == 'Cobre'", '`ganador` tendría que ser `"Cobre"`: el **nombre** del primero del ranking, `ranking["proveedor"].iloc[0]`.'],
      ],
      pistas: [
        'Escribe la función como si la columna fuera un número: pandas hace la cuenta con todas las filas. Y antes de sumar, pregúntate en cada columna: ¿un 1 es bueno o es malo?',
        '`return (columna - columna.min()) / (columna.max() - columna.min())`. El precio, `1 - normalizar(proveedores["precio"])`, y los días igual. Después, `(0.5 * … + 0.3 * … + 0.2 * …) * 100`, con `.round(1)`.',
      ],
      explicacion: [
        ['    return (columna - columna.min()) / (columna.max() - columna.min())', 'El mínimo y el máximo son los de la columna que recibe. Por eso la misma función sirve para las tres.'],
        ['precio = 1 - normalizar(proveedores["precio"])', 'El más barato pasa de 0 a 1. Ahora, en las tres, **más es mejor**.'],
        ['proveedores["puntos"] = ((0.5 * calidad + 0.3 * precio + 0.2 * dias) * 100).round(1)', 'Los pesos suman 1. Un proveedor que fuera el mejor en todo tendría 100 puntos.'],
        ['ganador = ranking["proveedor"].iloc[0]', '`iloc[0]` es la primera fila que ves. Con `loc[0]` saldría Aldaba, que conserva la etiqueta 0.'],
      ],
      errores: [
        'Firmar con el más barato, Duero, o con el mejor, Esparto. Gana **Cobre**, que no es el primero en nada: tiene un 8,8 de calidad por 12,80 €, y Esparto cobra 18,40 € por siete décimas más.',
        'Presentar solo el 78,5. Da también los datos de verdad: "7 décimas menos de calidad que el mejor, un 30 % más barato y 15 días antes".',
        'Olvidar que los puntos dependen de **quién participa**. Si Esparto se retira, cambian el máximo de calidad, el de precio y el de días, y con ellos los puntos de todos. Guarda la lista con la que has hecho la cuenta.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'La auditora solo tiene tiempo de visitar **una** de las diez tiendas. El director propone Mataró: "Es donde se mueve más dinero". Ella busca otra cosa: la tienda que más se sale de lo normal, en la medida que sea. (Datos inventados.)',
      enunciado: 'Cada fila es una tienda, con sus `ventas` del mes (en euros), sus `devoluciones` (en % de las ventas) y el `descuadre` de la caja (en euros).\n• Guarda en `var_num` la lista con las tres columnas de números.\n• Guarda en `z` la tabla **estandarizada** con `StandardScaler`, con los nombres de las columnas y con las tiendas como índice.\n• Guarda en `rara` el nombre de la tienda con el valor más alejado de 0 de toda la tabla, sin mirar el signo.\n• Guarda en `medida` en cuál de las tres columnas pasa.\nMuéstralo como en la salida, con dos decimales.',
      codigoInicial: `import pandas as pd
from sklearn.preprocessing import StandardScaler

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls",
               "Girona", "Manresa", "Berga", "Mataró"],
    "ventas": [42000, 58000, 61000, 39000, 77000, 45000, 52000, 49000, 36000, 95000],
    "devoluciones": [2.1, 2.4, 1.9, 2.2, 2.6, 2.0, 2.3, 5.9, 2.5, 2.8],
    "descuadre": [15, 22, 30, 12, 41, 25, 18, 20, 28, 45]
})
`,
      salida: `         ventas  devoluciones  descuadre
tienda                                  
Vic       -0.77         -0.51      -1.04
Reus       0.15         -0.24      -0.35
Lleida     0.32         -0.69       0.43
Olot      -0.94         -0.42      -1.33
Salou      1.24         -0.06       1.51
Valls     -0.59         -0.60      -0.06
Girona    -0.19         -0.33      -0.75
Manresa   -0.37          2.91      -0.55
Berga     -1.11         -0.15       0.24
Mataró     2.26          0.12       1.90
Visitar: Manresa por devoluciones → 2.91`,
      solucion: `import pandas as pd
from sklearn.preprocessing import StandardScaler

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls",
               "Girona", "Manresa", "Berga", "Mataró"],
    "ventas": [42000, 58000, 61000, 39000, 77000, 45000, 52000, 49000, 36000, 95000],
    "devoluciones": [2.1, 2.4, 1.9, 2.2, 2.6, 2.0, 2.3, 5.9, 2.5, 2.8],
    "descuadre": [15, 22, 30, 12, 41, 25, 18, 20, 28, 45]
})

var_num = ["ventas", "devoluciones", "descuadre"]
scaler = StandardScaler()
X = scaler.fit_transform(tiendas[var_num])
z = pd.DataFrame(data=X, columns=var_num, index=tiendas["tienda"])
print(z.round(2))

rara = z.abs().max(axis=1).idxmax()
medida = z.loc[rara].abs().idxmax()
print("Visitar:", rara, "por", medida, "→", round(z.loc[rara, medida], 2))`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import StandardScaler

tiendas = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Lleida", "Olot", "Salou", "Valls",
               "Girona", "Manresa", "Berga", "Mataró"],
    "ventas": [42000, 58000, 61000, 39000, 77000, 45000, 52000, 49000, 36000, 95000],
    "devoluciones": [2.1, 2.4, 1.9, 2.2, 2.6, 2.0, 2.3, 5.9, 2.5, 2.8],
    "descuadre": [15, 22, 30, 12, 41, 25, 18, 20, 28, 45]
})
var_num = ["ventas", "devoluciones", "descuadre"]
datos = tiendas.set_index("tienda")[var_num]
z = (datos - datos.mean()) / datos.std(ddof=0)
print(z.round(2))
mayor = 0
for columna in var_num:
    for tienda in z.index:
        if abs(z.loc[tienda, columna]) > mayor:
            mayor = abs(z.loc[tienda, columna])
            rara = tienda
            medida = columna
print(f"Visitar: {rara} por {medida} → {mayor:.2f}")`,
      ],
      pruebas: [
        ["list(var_num) == ['ventas', 'devoluciones', 'descuadre']", '`var_num` tendría que ser la lista `["ventas", "devoluciones", "descuadre"]`.'],
        ["hasattr(z, 'columns')", '`z` es un array sin nombres. Conviértelo en tabla: `pd.DataFrame(data=X, columns=var_num, index=tiendas["tienda"])`.'],
        ["list(z.columns) == ['ventas', 'devoluciones', 'descuadre']", 'Las columnas de `z` tendrían que llamarse como en `tiendas`: `columns=var_num`.'],
        ["list(z.index)[0] == 'Vic'", 'En `z` no se ve de qué tienda es cada fila. Añade `index=tiendas["tienda"]` al crear la tabla.'],
        ["float(z.min().min()) < 0", 'En `z` no hay negativos: has **normalizado** (de 0 a 1). Se pide estandarizar, con `StandardScaler`.'],
        ["round(float(z.loc['Manresa', 'devoluciones']), 2) != 2.77", 'Casi: has dividido entre `std()` de pandas, que cuenta una fila menos. Usa `StandardScaler`, o `std(ddof=0)`.'],
        ["round(float(z.loc['Manresa', 'devoluciones']), 2) == 2.91 and round(float(z.loc['Mataró', 'ventas']), 2) == 2.26", 'Los números de `z` no son los que tocan. Se estandarizan las tres columnas de `tiendas[var_num]`, sin cambiar nada antes.'],
        ["rara != 'Mataró'", 'Mataró es la que más vende, pero no la que más se sale. Busca el máximo en `z`, no en `tiendas`.'],
        ["rara == 'Manresa'", '`rara` tendría que ser `"Manresa"`, el **nombre**. `z.abs().max(axis=1)` da el número más extremo de cada tienda, e `idxmax()`, en cuál está el mayor.'],
        ["medida == 'devoluciones'", '`medida` tendría que ser `"devoluciones"`: en la fila de Manresa, la columna con el número más alejado de 0. `z.loc[rara].abs().idxmax()`.'],
      ],
      pistas: [
        'Un estandarizado dice cuánto se sale cada tienda en cada cosa, y ya puedes comparar euros con porcentajes. Primero, el más extremo de cada **fila**. Después, en qué tienda está el mayor de todos.',
        '`X = StandardScaler().fit_transform(tiendas[var_num])` y `z = pd.DataFrame(data=X, columns=var_num, index=tiendas["tienda"])`. La tienda: `z.abs().max(axis=1).idxmax()`. La medida: `z.loc[rara].abs().idxmax()`.',
      ],
      explicacion: [
        ['z = pd.DataFrame(data=X, columns=var_num, index=tiendas["tienda"])', 'Con las tiendas en el índice, `idxmax` da directamente un nombre.'],
        ['rara = z.abs().max(axis=1).idxmax()', 'De dentro a fuera: sin signo, el mayor de cada fila (`axis=1`) y la tienda donde está el más alto.'],
        ['medida = z.loc[rara].abs().idxmax()', '`z.loc[rara]` es una sola fila, con las columnas como índice. Aquí `idxmax` da el nombre de la columna.'],
      ],
      errores: [
        'Ir a Mataró. Es la que más vende (2,26 desviaciones), y su descuadre también es alto (1,90): 45 € de 95.000. Las dos cosas van con el **tamaño**. Lo de Manresa no tiene esa explicación: vende como la media y le devuelven un **5,9 %**, más del doble que a cualquier otra.',
        'Llegar a Manresa acusando a alguien. Que sea raro no dice **por qué**: puede ser fraude, un lote defectuoso o que apunten mal los cambios. Es dónde mirar primero, nada más.',
        'Buscar solo valores altos. Una tienda con 0 devoluciones también sería sospechosa: a lo mejor no las apunta. Por eso se quita el signo con `abs`.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una empresa de reparto da un bonus de **50 €** a los más rápidos. La regla: se normalizan los minutos por entrega (0 es el más rápido y 1, el más lento), y cobra quien tiene **0,25 o menos**. Este mes, Nóminas pregunta si está bien: les sale que cobran 23 de los 24. (Datos inventados.)',
      enunciado: 'Cada fila es un repartidor, con sus `minutos` por entrega de media.\n• Crea la función `normalizar(columna)`, que **devuelve** la columna de 0 a 1.\n• Crea la función `con_bonus(columna)`, que **devuelve** cuántos tienen un 0.25 o menos al normalizarla.\n• Guarda en `limite` el límite de arriba de la regla del IQR para `minutos`, y en `limpios`, los repartidores que **no** lo pasan.\n• Guarda en `antes` y `despues` cuántos cobran con todos y solo con `limpios`, y en `ahorro`, los euros que se pagarían de más.\n• Dibuja en una figura con dos huecos, uno al lado del otro, el histograma de los minutos **normalizados**: a la izquierda, con todos ("Con el error"), y a la derecha, con `limpios` ("Sin el error"). Los dos, con `bins=10`.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

reparto = pd.DataFrame({
    "repartidor": [f"R{n:02}" for n in range(1, 25)],
    "minutos": [38, 45, 29, 52, 41, 33, 60, 47, 36, 55, 31, 43,
                2880, 49, 27, 58, 40, 35, 51, 44, 30, 62, 39, 48]
})
`,
      salida: `Límite: 74.5 minutos
Cobran con el error: 23
Cobran sin el error: 6
De más: 850 €`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

reparto = pd.DataFrame({
    "repartidor": [f"R{n:02}" for n in range(1, 25)],
    "minutos": [38, 45, 29, 52, 41, 33, 60, 47, 36, 55, 31, 43,
                2880, 49, 27, 58, 40, 35, 51, 44, 30, 62, 39, 48]
})

def normalizar(columna):
    """Pone una columna de 0 a 1."""
    return (columna - columna.min()) / (columna.max() - columna.min())

def con_bonus(columna):
    """Cuántos cobran: los que tienen 0.25 o menos."""
    return (normalizar(columna) <= 0.25).sum()

q1 = reparto["minutos"].quantile(0.25)
q3 = reparto["minutos"].quantile(0.75)
limite = q3 + 1.5 * (q3 - q1)
limpios = reparto[reparto["minutos"] <= limite]
print("Límite:", limite, "minutos")

antes = con_bonus(reparto["minutos"])
despues = con_bonus(limpios["minutos"])
ahorro = (antes - despues) * 50
print("Cobran con el error:", antes)
print("Cobran sin el error:", despues)
print("De más:", ahorro, "€")

fig, axes = plt.subplots(1, 2, figsize=(9, 3))
axes[0].hist(normalizar(reparto["minutos"]), bins=10)
axes[0].set_title("Con el error")
axes[1].hist(normalizar(limpios["minutos"]), bins=10)
axes[1].set_title("Sin el error")
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.preprocessing import MinMaxScaler

reparto = pd.DataFrame({
    "repartidor": [f"R{n:02}" for n in range(1, 25)],
    "minutos": [38, 45, 29, 52, 41, 33, 60, 47, 36, 55, 31, 43,
                2880, 49, 27, 58, 40, 35, 51, 44, 30, 62, 39, 48]
})
def normalizar(columna):
    X = MinMaxScaler().fit_transform(columna.to_frame())
    return pd.Series(X[:, 0], index=columna.index)
def con_bonus(columna):
    norm = normalizar(columna)
    return len(norm[norm <= 0.25])
iqr = reparto["minutos"].quantile(0.75) - reparto["minutos"].quantile(0.25)
limite = reparto["minutos"].quantile(0.75) + iqr * 1.5
limpios = reparto[~(reparto["minutos"] > limite)]
antes, despues = con_bonus(reparto["minutos"]), con_bonus(limpios["minutos"])
ahorro = antes * 50 - despues * 50
print(f"Límite: {limite} minutos")
print(f"Cobran con el error: {antes}")
print(f"Cobran sin el error: {despues}")
print(f"De más: {ahorro} €")
plt.figure(figsize=(9, 3))
plt.subplot(1, 2, 1)
sns.histplot(x=normalizar(reparto["minutos"]), bins=10)
plt.title("Con el error")
plt.subplot(1, 2, 2)
sns.histplot(x=normalizar(limpios["minutos"]), bins=10)
plt.title("Sin el error")
plt.show()`,
      ],
      pruebas: [
        ["[round(float(v), 2) for v in normalizar(pd.Series([10, 20, 50]))] == [0, 0.25, 1]", '`normalizar` de 10, 20 y 50 tendría que dar 0, 0.25 y 1: `(columna - columna.min()) / (columna.max() - columna.min())`, con los dos paréntesis.'],
        ["con_bonus(pd.Series([10, 20, 50])) != 1", 'Quien tiene justo un 0.25 también cobra: la condición es `<= 0.25`.'],
        ["con_bonus(pd.Series([10, 20, 50])) == 2", '`con_bonus` de 10, 20 y 50 tendría que dar 2. Normaliza **la columna que recibe**, compara con 0.25 y suma los `True`.'],
        ["limite == 74.5", '`limite` tendría que valer 74.5: el tercer cuartil más 1.5 veces el IQR, `q3 + 1.5 * (q3 - q1)`.'],
        ["limpios.shape[0] == 23", 'En `limpios` tendrían que quedar 23 repartidores: los que tienen `limite` minutos o menos.'],
        ["antes == 23", '`antes` tendría que valer 23: `con_bonus(reparto["minutos"])`.'],
        ["despues != 23 and despues != 22", '`despues` sale casi igual que antes: has quitado el error, pero no has vuelto a normalizar. Llama a la función con la columna limpia: `con_bonus(limpios["minutos"])`.'],
        ["despues == 6", '`despues` tendría que valer 6: `con_bonus(limpios["minutos"])`.'],
        ["ahorro == 850", '`ahorro` tendría que valer 850: los 17 que cobrarían de más, a 50 €.'],
      ],
      pistas: [
        'Busca en la lista un repartidor que tarda dos días por entrega. ¿Qué le hace a la normalización ese máximo? El orden es: límite, limpiar y **volver a normalizar** con los que quedan.',
        '`con_bonus`: `return (normalizar(columna) <= 0.25).sum()`. El límite: `q3 + 1.5 * (q3 - q1)`, con `quantile`. El gráfico: `fig, axes = plt.subplots(1, 2)`, `axes[0].hist(normalizar(reparto["minutos"]), bins=10)` y `axes[0].set_title("Con el error")`.',
      ],
      explicacion: [
        ['    return (normalizar(columna) <= 0.25).sum()', 'Una función puede usar otra. Cada `True` suma 1.'],
        ['limpios = reparto[reparto["minutos"] <= limite]', 'Solo se va R13, con 2.880 minutos: 48 horas. Alguien se olvidó de cerrar la entrega.'],
        ['despues = con_bonus(limpios["minutos"])', 'Al normalizar otra vez, el máximo es 62 minutos y los demás se vuelven a repartir de 0 a 1.'],
        ['axes[0].hist(normalizar(reparto["minutos"]), bins=10)', 'Una barra enorme en el 0 y otra, minúscula, en el 1: así se ve un atípico al normalizar.'],
      ],
      errores: [
        'Pagar los 23 bonus porque "el programa lo dice". Con el error, hasta quien tarda 62 minutos (el más lento de verdad) sale con un 0,01 y **cobra**.',
        'Dejar a R13 sin bonus ni explicación. Su dato está mal, y no sabes si ha sido rápido: pide el bueno antes de cerrar la nómina.',
        'Cambiar el 0,25 por otro número para que cuadre. La regla no fallaba: fallaba un dato. Aun así, una regla que se rompe con **una** fila es frágil. Mejor el percentil 25, "el cuarto más rápido", que ni se entera.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'En un portal de pisos, a quien mira el P07 le salen debajo tres "pisos parecidos". Casi nadie los pulsa: el P07 tiene 3 habitaciones y está a 2 km del centro, y le enseñan pisos de 41 m² o a 10 km. El equipo cree que faltan datos. Tú crees que falta **escalar**. (Datos inventados.)',
      enunciado: 'La tabla `pisos` ya lleva el nombre de cada piso en el índice.\n• Crea la función `parecidos(tabla, piso, cuantos)`. **Devuelve** una lista con los nombres de los más parecidos, del más cercano al más lejano, sin contar el propio `piso`. La distancia es la de la explicación: resta, cuadrado, suma de cada fila y raíz.\n• Guarda en `crudos` los 3 más parecidos al P07 con los datos sin escalar.\n• Guarda en `z` la tabla estandarizada, con las mismas columnas y el mismo índice.\n• Guarda en `buenos` los 3 más parecidos con `z`.\nMuestra las dos listas y, después, los datos **de verdad** de los `buenos`.',
      codigoInicial: `import pandas as pd
from sklearn.preprocessing import StandardScaler

pisos = pd.DataFrame({
    "piso": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10", "P11", "P12"],
    "precio": [248000, 310000, 251500, 199000, 239000, 262000,
               250000, 405000, 249000, 228000, 252000, 275000],
    "metros": [41, 105, 118, 55, 78, 84, 80, 140, 62, 76, 135, 95],
    "habitaciones": [1, 4, 5, 2, 3, 3, 3, 5, 1, 3, 4, 4],
    "km_centro": [0.4, 3.5, 9.8, 5.0, 2.4, 1.8, 2.0, 2.2, 0.6, 2.9, 11.5, 4.1]
}).set_index("piso")
`,
      salida: `Sin escalar: ['P09', 'P03', 'P01']
Escalando: ['P05', 'P06', 'P10']
      precio  metros  habitaciones  km_centro
piso                                         
P05   239000      78             3        2.4
P06   262000      84             3        1.8
P10   228000      76             3        2.9`,
      solucion: `import pandas as pd
from sklearn.preprocessing import StandardScaler

pisos = pd.DataFrame({
    "piso": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10", "P11", "P12"],
    "precio": [248000, 310000, 251500, 199000, 239000, 262000,
               250000, 405000, 249000, 228000, 252000, 275000],
    "metros": [41, 105, 118, 55, 78, 84, 80, 140, 62, 76, 135, 95],
    "habitaciones": [1, 4, 5, 2, 3, 3, 3, 5, 1, 3, 4, 4],
    "km_centro": [0.4, 3.5, 9.8, 5.0, 2.4, 1.8, 2.0, 2.2, 0.6, 2.9, 11.5, 4.1]
}).set_index("piso")

def parecidos(tabla, piso, cuantos):
    """Los pisos que están a menos distancia del que se mira."""
    resta = tabla - tabla.loc[piso]
    distancia = (resta ** 2).sum(axis=1) ** 0.5
    distancia = distancia.drop(piso).sort_values()
    return list(distancia.index[:cuantos])

crudos = parecidos(pisos, "P07", 3)
print("Sin escalar:", crudos)

X = StandardScaler().fit_transform(pisos)
z = pd.DataFrame(data=X, columns=pisos.columns, index=pisos.index)
buenos = parecidos(z, "P07", 3)
print("Escalando:", buenos)
print(pisos.loc[buenos])`,
      tambienValen: [
        `import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

pisos = pd.DataFrame({
    "piso": ["P01", "P02", "P03", "P04", "P05", "P06", "P07", "P08", "P09", "P10", "P11", "P12"],
    "precio": [248000, 310000, 251500, 199000, 239000, 262000,
               250000, 405000, 249000, 228000, 252000, 275000],
    "metros": [41, 105, 118, 55, 78, 84, 80, 140, 62, 76, 135, 95],
    "habitaciones": [1, 4, 5, 2, 3, 3, 3, 5, 1, 3, 4, 4],
    "km_centro": [0.4, 3.5, 9.8, 5.0, 2.4, 1.8, 2.0, 2.2, 0.6, 2.9, 11.5, 4.1]
}).set_index("piso")
def parecidos(tabla, piso, cuantos):
    distancias = {}
    for otro in tabla.index:
        if otro != piso:
            distancias[otro] = np.sqrt(np.sum((tabla.loc[otro] - tabla.loc[piso]) ** 2))
    return sorted(distancias, key=distancias.get)[:cuantos]
crudos = parecidos(pisos, "P07", 3)
z = (pisos - pisos.mean()) / pisos.std(ddof=0)
buenos = parecidos(z, "P07", 3)
print(f"Sin escalar: {crudos}")
print(f"Escalando: {buenos}")
print(pisos.loc[buenos])`,
      ],
      pruebas: [
        ["isinstance(parecidos(pisos, 'P07', 3), list)", '`parecidos` tendría que **devolver** una lista de nombres: `return list(distancia.index[:cuantos])`.'],
        ["'P07' not in parecidos(pisos, 'P07', 3)", 'En la lista sale el propio P07: claro, está a distancia 0 de sí mismo. Quítalo antes de ordenar: `distancia.drop(piso)`.'],
        ["parecidos(pisos, 'P07', 3) != ['P08', 'P02', 'P04']", 'Has cogido los **menos** parecidos. Ordena de menor a mayor distancia: `sort_values()`, sin `ascending=False`.'],
        ["len(parecidos(pisos, 'P07', 5)) == 5", 'La función tiene que dar tantos nombres como diga `cuantos`: si se piden 5, 5.'],
        ["parecidos(pd.DataFrame({'a': [0, 3, 1, 9], 'b': [0, 4, 1, 9]}, index=['w', 'x', 'y', 'v']), 'w', 2) == ['y', 'x']", 'Con otra tabla, la función no acierta. Dentro usa `tabla` y `piso`, lo que recibe, y no `pisos` ni `"P07"`.'],
        ["parecidos(pd.DataFrame({'a': [0, 5, 3], 'b': [0, -5, 3]}, index=['w', 'x', 'y']), 'w', 1) == ['y']", 'Las diferencias negativas se compensan con las positivas, y salen parecidos pisos que no lo son. Eleva cada resta **al cuadrado** antes de sumar.'],
        ["crudos == ['P09', 'P03', 'P01']", '`crudos` tendría que ser `["P09", "P03", "P01"]`: `parecidos(pisos, "P07", 3)`.'],
        ["hasattr(z, 'index') and list(z.index) == list(pisos.index)", '`z` tendría que ser una tabla con los pisos en el índice: `pd.DataFrame(data=X, columns=pisos.columns, index=pisos.index)`.'],
        ["abs(float(z['precio'].mean())) < 0.001 and abs(float(z['precio'].std(ddof=0)) - 1) < 0.001", '`z` tendría que tener media 0 y desviación 1 en cada columna: `StandardScaler().fit_transform(pisos)`.'],
        ["buenos == ['P05', 'P06', 'P10']", '`buenos` tendría que ser `["P05", "P06", "P10"]`: la misma función, con `z`.'],
      ],
      pistas: [
        'La función es la del primer ejemplo, con `tabla` y `piso` en lugar de los nombres fijos. Al final quita el propio piso, ordena de menos a más distancia y quédate con los primeros nombres del índice.',
        '`resta = tabla - tabla.loc[piso]`, `distancia = (resta ** 2).sum(axis=1) ** 0.5`, `distancia.drop(piso).sort_values()` y `list(distancia.index[:cuantos])`. La tabla escalada, con `columns=pisos.columns, index=pisos.index`.',
      ],
      explicacion: [
        ['    resta = tabla - tabla.loc[piso]', 'A todas las filas se les resta la del piso elegido, columna a columna.'],
        ['    distancia = (resta ** 2).sum(axis=1) ** 0.5', 'Al cuadrado para que no se compensen los signos, suma de cada fila y raíz. Un solo número por piso.'],
        ['    distancia = distancia.drop(piso).sort_values()', 'Los nombres siguen en el índice, así que se ordenan junto con sus distancias.'],
        ['print(pisos.loc[buenos])', 'Se busca en la tabla escalada y se enseña en la original: el cliente quiere ver euros y metros.'],
      ],
      errores: [
        'Pedir más datos. Ya estaban todos, pero 1.000 € de diferencia pesaban más que **dos habitaciones**. Sin escalar, el portal solo comparaba el precio.',
        'Dar por hecho que ahora está perfecto. Las cuatro columnas cuentan igual, y a lo mejor al cliente le importa más el barrio. Eso se decide probando: mira si aumentan los clics.',
        'Enseñar al cliente la tabla `z`. "Piso con −0,31 metros" no lo entiende nadie.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una fábrica vigila un motor de **60.000 €** con dos sensores. Pararlo para revisarlo cuesta 2.000 €. El programa estandariza las lecturas de cada día y avisa si alguna pasa de 3. Ayer el motor se quemó a las 16 h, y no hubo ni un aviso. (Datos inventados.)',
      enunciado: '`normales` son lecturas de cuando el motor iba bien. `ayer`, las del día de la avería, hora a hora.\n• Guarda en `scaler` un `StandardScaler` que haya aprendido **solo** con `normales`.\n• Aplícalo a las lecturas de `ayer`, y guarda en la columna `peor` de `ayer` el valor más alto de cada hora, con un decimal.\n• Guarda en `avisos` cuántas horas tienen un `peor` de más de 3, y en `primera`, la primera de ellas.\n• Repite el error del programa: aprende y transforma con `ayer`. Guarda en `avisos_mal` cuántas horas pasan de 3 así.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd
from sklearn.preprocessing import StandardScaler

normales = pd.DataFrame({
    "temperatura": [64, 66, 63, 65, 67, 62, 65, 64, 68, 66, 63, 67],
    "vibracion": [2.1, 1.9, 2.0, 2.2, 1.8, 2.1, 2.0, 1.9, 2.2, 2.0, 2.1, 1.9]
})
ayer = pd.DataFrame({
    "hora": [8, 9, 10, 11, 12, 13, 14, 15],
    "temperatura": [66, 67, 69, 71, 72, 74, 75, 77],
    "vibracion": [2.0, 2.1, 2.2, 2.3, 2.5, 2.6, 2.8, 2.9]
})
var_num = ["temperatura", "vibracion"]
`,
      salida: `   hora  temperatura  vibracion  peor
0     8           66        2.0   0.6
1     9           67        2.1   1.1
2    10           69        2.2   2.2
3    11           71        2.3   3.4
4    12           72        2.5   4.0
5    13           74        2.6   5.1
6    14           75        2.8   6.5
7    15           77        2.9   7.3
Avisos: 5 · El primero, a las 11
Avisos con el programa de ahora: 0`,
      solucion: `import pandas as pd
from sklearn.preprocessing import StandardScaler

normales = pd.DataFrame({
    "temperatura": [64, 66, 63, 65, 67, 62, 65, 64, 68, 66, 63, 67],
    "vibracion": [2.1, 1.9, 2.0, 2.2, 1.8, 2.1, 2.0, 1.9, 2.2, 2.0, 2.1, 1.9]
})
ayer = pd.DataFrame({
    "hora": [8, 9, 10, 11, 12, 13, 14, 15],
    "temperatura": [66, 67, 69, 71, 72, 74, 75, 77],
    "vibracion": [2.0, 2.1, 2.2, 2.3, 2.5, 2.6, 2.8, 2.9]
})
var_num = ["temperatura", "vibracion"]

scaler = StandardScaler()
scaler.fit(normales[var_num])
z = pd.DataFrame(data=scaler.transform(ayer[var_num]), columns=var_num)
ayer["peor"] = z.max(axis=1).round(1)
print(ayer)

alarma = ayer[ayer["peor"] > 3]
avisos = alarma.shape[0]
primera = alarma["hora"].iloc[0]
print("Avisos:", avisos, "· El primero, a las", primera)

X_mal = StandardScaler().fit_transform(ayer[var_num])
z_mal = pd.DataFrame(data=X_mal, columns=var_num)
avisos_mal = (z_mal.max(axis=1) > 3).sum()
print("Avisos con el programa de ahora:", avisos_mal)`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import StandardScaler

normales = pd.DataFrame({
    "temperatura": [64, 66, 63, 65, 67, 62, 65, 64, 68, 66, 63, 67],
    "vibracion": [2.1, 1.9, 2.0, 2.2, 1.8, 2.1, 2.0, 1.9, 2.2, 2.0, 2.1, 1.9]
})
ayer = pd.DataFrame({
    "hora": [8, 9, 10, 11, 12, 13, 14, 15],
    "temperatura": [66, 67, 69, 71, 72, 74, 75, 77],
    "vibracion": [2.0, 2.1, 2.2, 2.3, 2.5, 2.6, 2.8, 2.9]
})
var_num = ["temperatura", "vibracion"]
scaler = StandardScaler().fit(normales[var_num])
X = scaler.transform(ayer[var_num])
ayer["peor"] = X.max(axis=1).round(1)
print(ayer)
avisos = (ayer["peor"] > 3).sum()
primera = ayer[ayer["peor"] > 3]["hora"].min()
print(f"Avisos: {avisos} · El primero, a las {primera}")
otro = StandardScaler()
avisos_mal = len([fila for fila in otro.fit_transform(ayer[var_num]) if max(fila) > 3])
print(f"Avisos con el programa de ahora: {avisos_mal}")`,
      ],
      pruebas: [
        ["hasattr(scaler, 'mean_')", '`scaler` todavía no ha aprendido nada. Falta `scaler.fit(normales[var_num])`.'],
        ["round(float(scaler.mean_[0]), 1) != 71.4", '`scaler` ha aprendido con `ayer`, y para él un motor a punto de quemarse es lo normal. Tiene que aprender con `normales`. Para repetir el error del programa, crea **otro** escalador.'],
        ["round(float(scaler.mean_[0]), 1) == 65", '`scaler` tendría que haber aprendido con `normales`: su media de temperatura es de 65 grados.'],
        ["'peor' in ayer.columns", 'Falta la columna `peor` en `ayer`.'],
        ["[round(float(v), 1) for v in ayer['peor']] != [0.6, 1.1, 2.2, 3.4, 3.9, 5.1, 5.6, 6.7]", 'En `peor` solo está la temperatura. Es el valor más alto de las **dos** columnas en cada hora: `z.max(axis=1)`.'],
        ["[round(float(v), 1) for v in ayer['peor']] == [0.6, 1.1, 2.2, 3.4, 4.0, 5.1, 6.5, 7.3]", 'Los números de `peor` no son los que tocan. Aplica `scaler.transform(ayer[var_num])`, sin volver a hacer `fit`, y coge el máximo de cada fila.'],
        ["avisos == 5", '`avisos` tendría que valer 5: las horas con un `peor` de más de 3.'],
        ["primera == 11", '`primera` tendría que valer 11: la **hora** del primer aviso, no su posición.'],
        ["avisos_mal == 0", '`avisos_mal` tendría que valer 0: con `fit_transform(ayer[var_num])`, ninguna hora pasa de 3.'],
      ],
      pistas: [
        'El programa compara cada hora de ayer con... ayer. ¿Con qué habría que compararla? Son dos pasos separados: aprender qué es lo normal y aplicarlo al día de la avería.',
        '`scaler.fit(normales[var_num])` y `scaler.transform(ayer[var_num])`. Con el resultado en una tabla, `max(axis=1)`. Para el error, un escalador **nuevo**: `StandardScaler().fit_transform(ayer[var_num])`.',
      ],
      explicacion: [
        ['scaler.fit(normales[var_num])', 'Apunta que lo normal son 65 grados y una vibración de 2, y cuánto se suelen mover.'],
        ['z = pd.DataFrame(data=scaler.transform(ayer[var_num]), columns=var_num)', '`transform`, sin `fit`: mide el día de ayer con la regla de los días buenos.'],
        ['ayer["peor"] = z.max(axis=1).round(1)', 'De los dos sensores, el que más se sale en cada hora.'],
        ['X_mal = StandardScaler().fit_transform(ayer[var_num])', 'Aquí la media es la de ayer, 71 grados. Medido consigo mismo, ningún día parece raro.'],
      ],
      errores: [
        'Bajar el límite de 3 a 1 para que el programa avise más. Avisaría casi todos los días: comparado consigo mismo, **cualquier** día tiene alguna hora bastante por encima de su media. El fallo es con qué se compara.',
        'No decir lo que ha costado. El aviso habría llegado a las **11 h**, cinco horas antes de la avería: 2.000 € de revisión en lugar de 60.000.',
        'Hacer el `fit` una vez y olvidarte. En verano el motor irá más caliente, y saltarán avisos falsos. Hay que volver a aprender cada cierto tiempo, y siempre con días **buenos**.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una tienda online regala un pase de **120 €** a sus tres mejores clientes: los que compraron hace **poco**, compran a menudo y gastan mucho. El programa ha elegido a Marc, Pol y Clara. Pol lleva 210 días sin comprar nada. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje de error, pero hay **dos** fallos.\n• `dias` son los días desde la última compra. ¿Un número alto es bueno?\n• Hay clientes activos que se quedan **sin puntos**, y casi todos los demás tienen los de otro. Mira cuántas filas quedan después del filtro y qué número lleva cada una.\nCorrígelo para que `vip` tenga a los tres clientes buenos. No cambies el filtro: los que no han comprado nunca no participan.',
      codigoConError: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

clientes = pd.DataFrame({
    "cliente": ["Nora", "Biel", "Clara", "Pol", "Rita", "Hugo", "Laia", "Marc", "Júlia", "Omar"],
    "dias": [12, 400, 35, 210, 8, 365, 60, 150, 20, 90],
    "compras": [14, 0, 9, 6, 18, 0, 11, 4, 7, 12],
    "gasto": [620, 0, 910, 480, 700, 0, 390, 1150, 260, 840]
})
var_num = ["dias", "compras", "gasto"]

activos = clientes[clientes["compras"] > 0].copy()
X = MinMaxScaler().fit_transform(activos[var_num])
norm = pd.DataFrame(data=X, columns=var_num)

activos["puntos"] = (norm["dias"] + norm["compras"] + norm["gasto"]).round(2)
orden = activos.sort_values("puntos", ascending=False)
vip = list(orden["cliente"].head(3))

print("Clientes sin puntos:", activos["puntos"].isna().sum())
print("VIP:", vip)`,
      solucion: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

clientes = pd.DataFrame({
    "cliente": ["Nora", "Biel", "Clara", "Pol", "Rita", "Hugo", "Laia", "Marc", "Júlia", "Omar"],
    "dias": [12, 400, 35, 210, 8, 365, 60, 150, 20, 90],
    "compras": [14, 0, 9, 6, 18, 0, 11, 4, 7, 12],
    "gasto": [620, 0, 910, 480, 700, 0, 390, 1150, 260, 840]
})
var_num = ["dias", "compras", "gasto"]

activos = clientes[clientes["compras"] > 0].copy()
X = MinMaxScaler().fit_transform(activos[var_num])
norm = pd.DataFrame(data=X, columns=var_num, index=activos.index)

activos["puntos"] = ((1 - norm["dias"]) + norm["compras"] + norm["gasto"]).round(2)
orden = activos.sort_values("puntos", ascending=False)
vip = list(orden["cliente"].head(3))

print("Clientes sin puntos:", activos["puntos"].isna().sum())
print("VIP:", vip)`,
      salida: `Clientes sin puntos: 0
VIP: ['Rita', 'Nora', 'Clara']`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

clientes = pd.DataFrame({
    "cliente": ["Nora", "Biel", "Clara", "Pol", "Rita", "Hugo", "Laia", "Marc", "Júlia", "Omar"],
    "dias": [12, 400, 35, 210, 8, 365, 60, 150, 20, 90],
    "compras": [14, 0, 9, 6, 18, 0, 11, 4, 7, 12],
    "gasto": [620, 0, 910, 480, 700, 0, 390, 1150, 260, 840]
})
var_num = ["dias", "compras", "gasto"]

activos = clientes[clientes["compras"] > 0].reset_index(drop=True)
X = MinMaxScaler().fit_transform(activos[var_num])
norm = pd.DataFrame(data=X, columns=var_num)
norm["dias"] = 1 - norm["dias"]

activos["puntos"] = norm.sum(axis=1).round(2)
orden = activos.sort_values("puntos", ascending=False)
vip = list(orden["cliente"].head(3))

print("Clientes sin puntos:", activos["puntos"].isna().sum())
print("VIP:", vip)`,
      ],
      pruebas: [
        ["activos.shape[0] == 8", 'En `activos` tienen que seguir los 8 clientes que han comprado alguna vez. No toques el filtro ni borres los huecos: los huecos los crea el programa.'],
        ["activos['puntos'].isna().sum() == 0", 'Sigue habiendo clientes sin puntos. Al filtrar, `activos` conserva los números de fila de antes (0, 2, 3, 4…), y `norm` empieza de cero. Pandas empareja **por ese número**, así que casi todos reciben los puntos de otro. Añade `index=activos.index` al crear `norm`.'],
        ["dict(zip(activos['cliente'], [round(float(v), 2) for v in activos['puntos']])) != {'Nora': 1.14, 'Clara': 1.22, 'Pol': 1.39, 'Rita': 1.49, 'Laia': 0.9, 'Marc': 1.7, 'Júlia': 0.27, 'Omar': 1.63}", 'Ahora cada uno tiene sus puntos, pero `dias` suma al revés: cuanto más tiempo sin comprar, más puntos. Dale la vuelta: `1 - norm["dias"]`.'],
        ["dict(zip(activos['cliente'], [round(float(v), 2) for v in activos['puntos']])) == {'Nora': 2.1, 'Clara': 1.95, 'Pol': 0.39, 'Rita': 2.49, 'Laia': 1.39, 'Marc': 1.3, 'Júlia': 1.15, 'Omar': 1.82}", 'Los puntos no son los que tocan. Son la suma de tres cosas: `1 - norm["dias"]`, `norm["compras"]` y `norm["gasto"]`.'],
        ["list(vip) == ['Rita', 'Nora', 'Clara']", '`vip` tendría que ser `["Rita", "Nora", "Clara"]`: los tres con más puntos.'],
      ],
      pistas: [
        'Añade `print(activos)` y `print(norm)` después de crearlos, y compara los números de la izquierda. ¿La fila 2 de una tabla y la fila 2 de la otra son del mismo cliente?',
        'Uno: `pd.DataFrame(data=X, columns=var_num, index=activos.index)`. Dos: `(1 - norm["dias"])` en la suma.',
      ],
      explicacion: [
        ['norm = pd.DataFrame(data=X, columns=var_num, index=activos.index)', 'Cada fila de `norm` lleva ahora el mismo número que su cliente, y pandas las empareja bien.'],
        ['activos["puntos"] = ((1 - norm["dias"]) + norm["compras"] + norm["gasto"]).round(2)', 'Con la vuelta, quien compró ayer suma casi 1, y quien lleva meses sin venir, casi 0.'],
      ],
      errores: [
        'Mandar los pases. De los tres elegidos, solo Clara lo merecía: ni **Rita**, la que más compra y la que vino hace menos, estaba en la lista. Eran 240 € para quien no tocaba.',
        'Arreglar los huecos con un `fillna(0)` o un `dropna()`. Desaparece el síntoma y queda lo peor: de los otros seis, cinco tienen puntos **ajenos** (solo Nora, la primera fila, tiene los suyos). Un hueco que no esperabas es una pista, no una molestia.',
        'Creer que esto solo pasa al escalar. Ocurre siempre que creas una columna con datos de otra tabla y una de las dos está filtrada u ordenada.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una empresa de mudanzas puede cambiar **dos** de sus seis furgonetas (35.000 € cada una). Quiere cambiar las más gastadas, contando por igual los kilómetros y las averías del último año. El programa da un error, y con prisas alguien propone cambiar las dos con más kilómetros. (Datos inventados.)',
      enunciado: 'Hay **dos** fallos. El primero da un mensaje. El segundo no: cuando arregles el primero, mira los números de `km_norm`. ¿Están entre 0 y 1?\nCorrígelo para que `desgaste` sea la media de las dos columnas normalizadas, y `cambiar`, las dos furgonetas más gastadas.',
      codigoConError: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

flota = pd.DataFrame({
    "furgoneta": ["F1", "F2", "F3", "F4", "F5", "F6"],
    "km": [182000, 95000, 240000, 60000, 151000, 210000],
    "averias": [3, 7, 2, 1, 4, 6]
})

scaler = MinMaxScaler()
flota["averias_norm"] = scaler.fit_transform(flota["averias"])
flota["km_norm"] = (flota["km"] - flota["km"].min()) / flota["km"].max() - flota["km"].min()

flota["desgaste"] = (flota["averias_norm"] + flota["km_norm"]) / 2
orden = flota.sort_values("desgaste", ascending=False)
cambiar = list(orden["furgoneta"].head(2))
print(orden.round(2))
print("Cambiar:", cambiar)`,
      solucion: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

flota = pd.DataFrame({
    "furgoneta": ["F1", "F2", "F3", "F4", "F5", "F6"],
    "km": [182000, 95000, 240000, 60000, 151000, 210000],
    "averias": [3, 7, 2, 1, 4, 6]
})

scaler = MinMaxScaler()
flota["averias_norm"] = scaler.fit_transform(flota[["averias"]])
flota["km_norm"] = (flota["km"] - flota["km"].min()) / (flota["km"].max() - flota["km"].min())

flota["desgaste"] = (flota["averias_norm"] + flota["km_norm"]) / 2
orden = flota.sort_values("desgaste", ascending=False)
cambiar = list(orden["furgoneta"].head(2))
print(orden.round(2))
print("Cambiar:", cambiar)`,
      salida: `  furgoneta      km  averias  averias_norm  km_norm  desgaste
5        F6  210000        6          0.83     0.83      0.83
1        F2   95000        7          1.00     0.19      0.60
2        F3  240000        2          0.17     1.00      0.58
0        F1  182000        3          0.33     0.68      0.51
4        F5  151000        4          0.50     0.51      0.50
3        F4   60000        1          0.00     0.00      0.00
Cambiar: ['F6', 'F2']`,
      tambienValen: [
        `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

flota = pd.DataFrame({
    "furgoneta": ["F1", "F2", "F3", "F4", "F5", "F6"],
    "km": [182000, 95000, 240000, 60000, 151000, 210000],
    "averias": [3, 7, 2, 1, 4, 6]
})

scaler = MinMaxScaler()
X = scaler.fit_transform(flota[["averias", "km"]])
flota["averias_norm"] = X[:, 0]
flota["km_norm"] = X[:, 1]

flota["desgaste"] = (flota["averias_norm"] + flota["km_norm"]) / 2
orden = flota.sort_values("desgaste", ascending=False)
cambiar = list(orden["furgoneta"].head(2))
print(orden.round(2))
print("Cambiar:", cambiar)`,
      ],
      pruebas: [
        ["'averias_norm' in flota.columns and round(float(flota['averias_norm'].max()), 2) == 1 and round(float(flota['averias_norm'].min()), 2) == 0", '`averias_norm` tendría que ir de 0 a 1: `scaler.fit_transform(flota[["averias"]])`, con doble corchete.'],
        ["float(flota['km_norm'].min()) > -1000", 'En `km_norm` salen números de unos −60.000. Falta el paréntesis de abajo: Python divide primero entre el máximo y **después** resta el mínimo. `/ (flota["km"].max() - flota["km"].min())`.'],
        ["[round(float(v), 2) for v in flota['km_norm']] == [0.68, 0.19, 1, 0, 0.51, 0.83]", '`km_norm` tendría que ir de 0 (F4, la de menos kilómetros) a 1 (F3, la de más).'],
        ["[round(float(v), 2) for v in flota['desgaste']] == [0.51, 0.6, 0.58, 0, 0.5, 0.83]", '`desgaste` tendría que ser la media de las dos columnas normalizadas: la suma entre 2, como estaba.'],
        ["list(cambiar) == ['F6', 'F2']", '`cambiar` tendría que ser `["F6", "F2"]`: las dos con más desgaste.'],
      ],
      pistas: [
        'El escalador quiere una tabla, no una columna suelta. Y en la fórmula a mano, piensa en qué orden hace Python las cuentas: ¿la división o la resta?',
        'Uno: `flota[["averias"]]`, con doble corchete. Dos: el paréntesis que falta va alrededor de `flota["km"].max() - flota["km"].min()`.',
      ],
      explicacion: [
        ['flota["averias_norm"] = scaler.fit_transform(flota[["averias"]])', 'Con doble corchete es una tabla de una columna, que es lo que espera scikit-learn.'],
        ['flota["km_norm"] = (flota["km"] - flota["km"].min()) / (flota["km"].max() - flota["km"].min())', 'Primero las dos restas, y después la división. Para eso están los paréntesis.'],
      ],
      errores: [
        'Cambiar las dos con más kilómetros, F3 y F6. La F3 tiene 240.000 km y solo **2 averías**: va muy bien. La F2, con 95.000, se ha averiado **7 veces**. Serían 35.000 € en la furgoneta equivocada.',
        'Arreglar solo el error que da mensaje y parar porque la lista "ya sale". Con el segundo fallo, `cambiar` acierta por **casualidad**, con un desgaste de unos −30.000 que no significa nada. Con otras furgonetas, los kilómetros contarían menos de lo que toca y podría salir otra.',
        'No mirar nunca el mínimo y el máximo después de normalizar. Un `describe()` tarda un segundo.',
        'Olvidar lo ajustado que está el segundo puesto: F2 tiene un 0,60 y F3, un 0,58. Dilo, y pregunta cuánto costaron las averías de cada una.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'En una estación de la Antártida miden pingüinos de dos especies, Adelia (`Adelie`) y papúa (`Gentoo`), y un especialista viaja hasta allí para decir cuál es cada uno. La directora pregunta: "Si solo tuviéramos las cuatro medidas, ¿se separarían **solas** las dos especies? Nos ahorraríamos el viaje". (Datos reales de la estación Palmer; hemos cambiado una medida para que haya un error.)',
      enunciado: 'En `pinguinos.csv` hay un pingüino por fila: el largo y el alto del pico (`culmen_…`), la aleta (`flipper_…`), el peso en gramos (`body_mass_g`), la especie, la isla y el sexo.\n• Guarda en `limpios` los pingüinos con las **cuatro medidas**, y quita el que tiene una aleta de más de 300 mm: casi dos metros es un error. No pierdas a los que solo les falta el sexo, porque no se va a usar.\n• Crea la función `agrupar(tabla)`, que **devuelve** el grupo de cada fila con `KMeans(n_clusters=2, random_state=0, n_init=10)`.\n• Crea la función `mal_puestos(grupos)`. Cruza la especie de `limpios` con los grupos con `pd.crosstab` y **devuelve** cuántos han caído en el grupo que no es el de la mayoría de su especie.\n• Guarda en `fallos_crudo` los mal puestos con las medidas tal cual; en `fallos_peso`, solo con el peso, y en `fallos`, con las cuatro medidas **estandarizadas**.\nMuéstralo como en la salida.',
      archivos: ['pinguinos.csv'],
      codigoInicial: `import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

pinguinos = pd.read_csv("pinguinos.csv")
var_num = ["culmen_length_mm", "culmen_depth_mm", "flipper_length_mm", "body_mass_g"]
`,
      salida: `Pingüinos: 273 de 276
Mal puestos, sin escalar: 23
Mal puestos, solo con el peso: 23
Mal puestos, estandarizando: 0`,
      solucion: `import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

pinguinos = pd.read_csv("pinguinos.csv")
var_num = ["culmen_length_mm", "culmen_depth_mm", "flipper_length_mm", "body_mass_g"]

limpios = pinguinos.dropna(subset=var_num)
limpios = limpios[limpios["flipper_length_mm"] <= 300]
print("Pingüinos:", limpios.shape[0], "de", pinguinos.shape[0])

def agrupar(tabla):
    """Reparte las filas en dos grupos parecidos."""
    modelo = KMeans(n_clusters=2, random_state=0, n_init=10)
    return modelo.fit_predict(tabla)

def mal_puestos(grupos):
    """Cuántos no están en el grupo de la mayoría de su especie."""
    cruce = pd.crosstab(limpios["species"], grupos)
    return cruce.min(axis=1).sum()

fallos_crudo = mal_puestos(agrupar(limpios[var_num]))
fallos_peso = mal_puestos(agrupar(limpios[["body_mass_g"]]))
X = StandardScaler().fit_transform(limpios[var_num])
fallos = mal_puestos(agrupar(X))

print("Mal puestos, sin escalar:", fallos_crudo)
print("Mal puestos, solo con el peso:", fallos_peso)
print("Mal puestos, estandarizando:", fallos)`,
      tambienValen: [
        `import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler

pinguinos = pd.read_csv("pinguinos.csv")
var_num = ["culmen_length_mm", "culmen_depth_mm", "flipper_length_mm", "body_mass_g"]
limpios = pinguinos[pinguinos["flipper_length_mm"] < 300]
print(f"Pingüinos: {len(limpios)} de {len(pinguinos)}")
def agrupar(tabla):
    return KMeans(n_clusters=2, random_state=0, n_init=10).fit(tabla).labels_
def mal_puestos(grupos):
    cruce = pd.crosstab(limpios["species"], grupos)
    total = 0
    for especie in cruce.index:
        total += cruce.loc[especie].sum() - cruce.loc[especie].max()
    return total
fallos_crudo = mal_puestos(agrupar(limpios[var_num]))
fallos_peso = mal_puestos(agrupar(limpios[["body_mass_g"]]))
z = (limpios[var_num] - limpios[var_num].mean()) / limpios[var_num].std()
fallos = mal_puestos(agrupar(z))
print(f"Mal puestos, sin escalar: {fallos_crudo}")
print(f"Mal puestos, solo con el peso: {fallos_peso}")
print(f"Mal puestos, estandarizando: {fallos}")`,
      ],
      pruebas: [
        ["limpios.shape[0] not in (265, 266)", 'Has perdido pingüinos con las cuatro medidas buenas: `dropna()` sin nada quita también a los que solo les falta el **sexo**. Mira solo las medidas: `dropna(subset=var_num)`.'],
        ["not (limpios['flipper_length_mm'] > 300).any()", 'En `limpios` sigue la aleta de 1.900 mm. Filtra: `limpios[limpios["flipper_length_mm"] <= 300]`.'],
        ["limpios.shape[0] == 273", '`limpios` tendría que tener 273 pingüinos: los que tienen las cuatro medidas, menos el de la aleta imposible.'],
        ["len(set(agrupar(limpios[var_num]))) == 2 and len(agrupar(limpios[var_num])) == 273", '`agrupar` tendría que **devolver** un grupo por cada fila, 0 o 1: `return modelo.fit_predict(tabla)`.'],
        ["len(set(agrupar(pd.DataFrame({'a': [1, 2, 90, 91]})))) == 2 and len(agrupar(pd.DataFrame({'a': [1, 2, 90, 91]}))) == 4", '`agrupar` tiene que usar `tabla`, lo que recibe, y no siempre los pingüinos.'],
        ["mal_puestos([0 if e == 'Adelie' else 1 for e in limpios['species']]) == 0 and mal_puestos([1 if e == 'Adelie' else 0 for e in limpios['species']]) == 0", 'Si cada especie tiene su propio grupo, `mal_puestos` tendría que dar 0, sea cual sea el número del grupo: K-Means los numera como quiere. En la tabla del `crosstab`, suma el número **pequeño** de cada fila: `cruce.min(axis=1).sum()`.'],
        ["fallos_crudo == 23", '`fallos_crudo` tendría que valer 23: `mal_puestos(agrupar(limpios[var_num]))`.'],
        ["fallos_peso == 23", '`fallos_peso` tendría que valer 23: lo mismo, solo con `limpios[["body_mass_g"]]` (doble corchete).'],
        ["fallos == 0", '`fallos` tendría que valer 0. ¿Has agrupado con las medidas **estandarizadas**? `X = StandardScaler().fit_transform(limpios[var_num])` y `mal_puestos(agrupar(X))`.'],
      ],
      pistas: [
        'Cruza especie y grupo y mira la tabla: en cada fila hay un número grande (la mayoría de esa especie) y uno pequeño (los que han caído en el otro lado). Los fallos son los pequeños. No busques "el grupo 0 es Adelia": los números los pone K-Means.',
        'Limpiar: `pinguinos.dropna(subset=var_num)` y un filtro con `<= 300`. En `agrupar`, `modelo.fit_predict(tabla)`. En `mal_puestos`, `cruce = pd.crosstab(limpios["species"], grupos)` y `cruce.min(axis=1).sum()`. Para el último, agrupa `StandardScaler().fit_transform(limpios[var_num])`.',
      ],
      explicacion: [
        ['limpios = pinguinos.dropna(subset=var_num)', 'Dos pingüinos sin medir. Los otros huecos son del sexo, y aquí no estorban.'],
        ['    return modelo.fit_predict(tabla)', 'Aprende los dos grupos y dice en cuál cae cada fila. No ha visto la especie en ningún momento.'],
        ['    return cruce.min(axis=1).sum()', 'El número pequeño de cada especie, y la suma de los dos. Funciona aunque los grupos cambien de número.'],
        ['fallos_peso = mal_puestos(agrupar(limpios[["body_mass_g"]]))', 'La prueba del delito: solo con el peso salen los **mismos** 23. Sin escalar, las otras tres medidas no servían para nada.'],
        ['X = StandardScaler().fit_transform(limpios[var_num])', 'El peso varía en cientos de gramos, y el pico, en unos pocos milímetros. Aquí empiezan a contar igual.'],
      ],
      errores: [
        'Decir a la directora que con las medidas no basta porque fallan 23. Los datos ya lo tenían todo: con las mismas cuatro columnas, estandarizadas, no falla **ninguno** de los 273.',
        'Cancelar los viajes mañana mismo. Has comprobado que las medidas separan estas **dos** especies. Si aparece una tercera, K-Means la meterá en uno de los dos grupos sin avisar. Propón un año con las dos cosas, medidas y especialista.',
        'Pensar que siempre sale tan bien. Aquí las especies son muy distintas: el papúa pesa 1,4 kg más y tiene la aleta 27 mm más larga. Con clientes, los grupos se mezclan, y no hay un especialista que te diga si has acertado.',
        'Meter la especie, la isla o el sexo en el modelo. Con la especie dentro, "acertar" no tendría mérito. Y la isla no es una característica del pingüino.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una cadena ha reformado 12 de sus 130 tiendas. El director celebra el resultado: "Las reformadas crecen un 5,4 % y las demás, un 2,4 %. Son **3 puntos** gracias a la reforma. Reformamos las 118 que quedan". Son 45.000 € por tienda: **5,3 millones**. Finanzas dice que solo sale a cuenta si la reforma da al menos 2 puntos. (Datos inventados.)',
      enunciado: 'Las 12 no se eligieron al azar: se buscaron tiendas con bastantes visitas (579 de media, frente a 425 de las demás), y esas quizá ya crecían más. Lo justo es comparar cada una con su **gemela**: la tienda sin reformar que más se le parece.\n• Guarda en `limpias` las tiendas sin huecos, con `tienda` como índice.\n• Guarda en `con` y `sin` las **listas** de nombres de las reformadas y las no reformadas.\n• Crea la función `gemela(tabla, tienda, candidatas)`, que **devuelve** el nombre de la candidata a menos distancia de esa tienda.\n• Crea la función `efecto(tabla)`: para cada tienda de `con`, resta el `crecimiento` de su gemela (buscada en `tabla`, entre las de `sin`) al suyo. **Devuelve** la media de esas diferencias, con un decimal.\n• Guarda en `ef_todas` la media de crecimiento de `con` menos la de `sin`, con un decimal; en `ef_crudo`, el efecto con las cinco columnas de `var_num` tal cual, y en `ef_real`, con ellas **estandarizadas**.\nMuéstralo como en la salida.',
      archivos: ['tiendas_piloto.csv'],
      codigoInicial: `import pandas as pd
from sklearn.preprocessing import StandardScaler

tiendas = pd.read_csv("tiendas_piloto.csv")
var_num = ["metros", "visitas", "ticket", "km_rival", "alquiler"]
`,
      salida: `Reformadas: 12 · Sin reformar: 113
Contra todas las demás: 3.1 puntos
Contra su gemela, sin escalar: 2.9 puntos
Contra su gemela, estandarizando: 0.9 puntos`,
      solucion: `import pandas as pd
from sklearn.preprocessing import StandardScaler

tiendas = pd.read_csv("tiendas_piloto.csv")
var_num = ["metros", "visitas", "ticket", "km_rival", "alquiler"]

limpias = tiendas.dropna().set_index("tienda")
con = list(limpias[limpias["reforma"] == "Sí"].index)
sin = list(limpias[limpias["reforma"] == "No"].index)
print("Reformadas:", len(con), "· Sin reformar:", len(sin))

def gemela(tabla, tienda, candidatas):
    """La candidata que más se parece a esa tienda."""
    resta = tabla.loc[candidatas] - tabla.loc[tienda]
    distancia = (resta ** 2).sum(axis=1) ** 0.5
    return distancia.idxmin()

def efecto(tabla):
    """Cuánto crecen de más las reformadas que su gemela, de media."""
    diferencias = []
    for tienda in con:
        otra = gemela(tabla, tienda, sin)
        diferencias.append(limpias.loc[tienda, "crecimiento"] - limpias.loc[otra, "crecimiento"])
    return round(sum(diferencias) / len(diferencias), 1)

crecimiento = limpias["crecimiento"]
ef_todas = round(crecimiento[con].mean() - crecimiento[sin].mean(), 1)
ef_crudo = efecto(limpias[var_num])

X = StandardScaler().fit_transform(limpias[var_num])
z = pd.DataFrame(data=X, columns=var_num, index=limpias.index)
ef_real = efecto(z)

print("Contra todas las demás:", ef_todas, "puntos")
print("Contra su gemela, sin escalar:", ef_crudo, "puntos")
print("Contra su gemela, estandarizando:", ef_real, "puntos")`,
      tambienValen: [
        `import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler

tiendas = pd.read_csv("tiendas_piloto.csv")
var_num = ["metros", "visitas", "ticket", "km_rival", "alquiler"]
limpias = tiendas.dropna(subset=var_num)
limpias.index = limpias["tienda"]
con = limpias[limpias["reforma"] == "Sí"]["tienda"].tolist()
sin = [t for t in limpias.index if t not in con]
print(f"Reformadas: {len(con)} · Sin reformar: {len(sin)}")
def gemela(tabla, tienda, candidatas):
    mejor, menor = None, None
    for c in candidatas:
        d = np.sqrt(((tabla.loc[c] - tabla.loc[tienda]) ** 2).sum())
        if menor is None or d < menor:
            mejor, menor = c, d
    return mejor
def efecto(tabla):
    suyas = [limpias.loc[t, "crecimiento"] for t in con]
    de_gemelas = [limpias.loc[gemela(tabla, t, sin), "crecimiento"] for t in con]
    return round(np.mean(suyas) - np.mean(de_gemelas), 1)
medias = limpias.groupby("reforma")["crecimiento"].mean()
ef_todas = round(medias["Sí"] - medias["No"], 1)
ef_crudo = efecto(limpias[var_num])
scaler = StandardScaler()
scaler.fit(limpias[var_num])
ef_real = efecto(pd.DataFrame(scaler.transform(limpias[var_num]), columns=var_num, index=limpias.index))
print(f"Contra todas las demás: {ef_todas} puntos")
print(f"Contra su gemela, sin escalar: {ef_crudo} puntos")
print(f"Contra su gemela, estandarizando: {ef_real} puntos")`,
      ],
      pruebas: [
        ["limpias.shape[0] == 125", '`limpias` tendría que tener 125 tiendas: hay 5 con algún hueco. `tiendas.dropna()`.'],
        ["'T001' in limpias.index", 'El índice de `limpias` tendría que ser el nombre de la tienda: `.set_index("tienda")`.'],
        ["len(con) == 12 and len(sin) == 113", '`con` tendría que tener 12 nombres y `sin`, 113. La columna es `reforma`, con `"Sí"` (con tilde) y `"No"`.'],
        ["con[0] in limpias.index and sin[0] in limpias.index", '`con` y `sin` tendrían que ser listas con los **nombres** de las tiendas.'],
        ["gemela(pd.DataFrame({'a': [0, 9, 1, 5]}, index=['w', 'x', 'y', 'v']), 'w', ['x', 'v']) != 'y'", '`gemela` ha elegido una tienda que no era candidata. Quédate solo con ellas: `tabla.loc[candidatas]`.'],
        ["gemela(pd.DataFrame({'a': [0, 9, 1, 5]}, index=['w', 'x', 'y', 'v']), 'w', ['x', 'v']) == 'v'", '`gemela` tendría que devolver el **nombre** de la candidata a menos distancia: `distancia.idxmin()`.'],
        ["gemela(pd.DataFrame({'a': [0, 5, 3], 'b': [0, -5, 3]}, index=['w', 'x', 'y']), 'w', ['x', 'y']) == 'y'", 'En la distancia, las diferencias negativas se compensan con las positivas. Eleva cada resta **al cuadrado** antes de sumar.'],
        ["ef_todas == 3.1", '`ef_todas` tendría que valer 3.1: la media de `crecimiento` de las de `con` menos la de las de `sin`, dentro de `limpias`.'],
        ["ef_crudo == 2.9", '`ef_crudo` tendría que valer 2.9: `efecto(limpias[var_num])`. En `efecto`, el parecido se busca en `tabla`, pero el `crecimiento` se lee en `limpias`.'],
        ["list(z.columns) == var_num if 'z' in dir() and hasattr(z, 'columns') else True", 'Las columnas estandarizadas tendrían que ser solo las cinco de `var_num`, sin `crecimiento`: si buscas la gemela por el resultado, la respuesta sale trucada.'],
        ["ef_real != 2.9", '`ef_real` da lo mismo que sin escalar. Pásale a `efecto` la tabla **estandarizada**, con las tiendas en el índice.'],
        ["ef_real == 0.9", '`ef_real` tendría que valer 0.9: `efecto(z)`, con `z` hecha con `StandardScaler`, `columns=var_num` e `index=limpias.index`.'],
      ],
      pistas: [
        'La función `gemela` es como la de los pisos parecidos, con dos cambios: solo se busca entre las candidatas y solo interesa la primera. `efecto` es un bucle por las 12 reformadas. El parecido se busca en una tabla, y el crecimiento se lee en otra.',
        'En `gemela`: `resta = tabla.loc[candidatas] - tabla.loc[tienda]`, la distancia de siempre y `return distancia.idxmin()`. En `efecto`: `otra = gemela(tabla, tienda, sin)`, y añade a la lista `limpias.loc[tienda, "crecimiento"] - limpias.loc[otra, "crecimiento"]`. La tabla escalada, con `index=limpias.index`.',
      ],
      explicacion: [
        ['limpias = tiendas.dropna().set_index("tienda")', 'Con un hueco no hay distancia. Son 5 tiendas sin reformar: las 12 reformadas están completas.'],
        ['    resta = tabla.loc[candidatas] - tabla.loc[tienda]', '`loc` con una lista da solo esas filas. Así una reformada nunca es gemela de otra reformada.'],
        ['        otra = gemela(tabla, tienda, sin)', 'Una función dentro de otra: `efecto` no sabe cómo se busca, solo pide el nombre.'],
        ['ef_crudo = efecto(limpias[var_num])', 'El alquiler se mide en decenas de miles de euros. Sin escalar, "parecida" quiere decir "paga lo mismo".'],
        ['ef_real = efecto(z)', 'Ahora la gemela se parece en metros, visitas, ticket, competencia y alquiler a la vez.'],
      ],
      errores: [
        'Firmar los 5,3 millones. De los 3 puntos, unos 2 ya los tenían esas tiendas **antes** de la reforma, por ser tiendas con más visitas que la media. La reforma da **0,9**, menos de la mitad de lo que pide Finanzas.',
        'Fiarte de "lo he comparado con tiendas parecidas" sin preguntar **cómo**. Sin escalar también había gemelas, y salía 2,9: se habría aprobado igual, y con pinta de análisis serio.',
        'Meter `crecimiento` entre las columnas para buscar la gemela. Elegirías la tienda que creció lo mismo, y cualquier reforma parecería inútil.',
        'Decir "la reforma no funciona". Funciona, pero poco para lo que cuesta. Con 12 tiendas, el 0,9 no es exacto: propón una reforma más barata, y elegir **por sorteo** las próximas. Así no hará falta buscar gemelas.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '**Normalizar**: `(x - x.min()) / (x.max() - x.min())`. De 0 a 1. Para rankings con pesos.',
      '**Estandarizar**: `(x - x.mean()) / x.std(ddof=0)`. Media 0, desviación 1. En caso de duda, esta.',
      'Si lo bueno es lo **bajo** (precio, días), dale la vuelta: `1 - norm`.',
      'Con scikit-learn: `X = scaler.fit_transform(df[var_num])`. Con una columna, `df[["precio"]]`.',
      'Vuelve a ser tabla con `pd.DataFrame(data=X, columns=var_num, index=df.index)`. Sin el `index`, tras un filtro se mezclan las filas.',
      'Orden: **limpiar → escalar → calcular**. Un atípico aplasta a los demás, sobre todo al normalizar.',
      'Datos nuevos: `scaler.fit(antes)` una vez y `scaler.transform(nuevos)`. Nunca otro `fit`.',
      'Hace falta si sumas columnas o mides **distancias** (parecidos, K-Means). En los árboles, no.',
    ],
    codigo: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler, StandardScaler

df = pd.DataFrame({
    "tienda": ["Vic", "Reus", "Olot", "Salou"],
    "ventas": [42000, 58000, 39000, 77000],
    "nota": [4.6, 3.9, 4.8, 4.1]
}).set_index("tienda")
var_num = ["ventas", "nota"]

# 1. De 0 a 1, y un ranking con pesos
X = MinMaxScaler().fit_transform(df[var_num])
norm = pd.DataFrame(data=X, columns=var_num, index=df.index)
print((0.7 * norm["ventas"] + 0.3 * norm["nota"]).round(2))

# 2. Media 0 y desviación 1
scaler = StandardScaler()
X = scaler.fit_transform(df[var_num])
z = pd.DataFrame(data=X, columns=var_num, index=df.index)
print(z.round(2))

# 3. ¿Quién se parece más a Vic?
distancia = ((z - z.loc["Vic"]) ** 2).sum(axis=1) ** 0.5
print(distancia.drop("Vic").idxmin())

# 4. Una tienda nueva, con la misma regla
nueva = pd.DataFrame({"ventas": [50000], "nota": [4.5]})
print(scaler.transform(nueva[var_num]).round(2))`,
  },

  test: [
    {
      pregunta: 'Vas a agrupar clientes parecidos por su edad (18 a 80) y sus ingresos (15.000 a 90.000 €). Si no escalas, ¿qué pasa?',
      opciones: [
        'Los grupos salen casi solo por los ingresos: sus diferencias son miles de veces más grandes',
        'Da un error, porque las columnas tienen unidades distintas',
        'Los grupos salen casi solo por la edad, porque varía menos',
        'Nada: el modelo se encarga de compensarlo',
      ],
      correcta: 0,
      explicacion: 'Los parecidos se miden con **distancias**, y 1.000 € de diferencia tapan 40 años. No avisa nadie: salen unos grupos que parecen buenos y solo miran los ingresos.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `import pandas as pd
from sklearn.preprocessing import MinMaxScaler

antes = pd.DataFrame({"euros": [100, 200, 300]})
nuevos = pd.DataFrame({"euros": [200, 400]})
scaler = MinMaxScaler()
scaler.fit(antes)
print(scaler.transform(nuevos).tolist())`,
      opciones: ['`[[0.5], [1.5]]`', '`[[0.0], [1.0]]`', '`[[0.5], [1.0]]`', '`[[0.0], [0.5]]`'],
      correcta: 0,
      explicacion: 'La regla es la de `antes`: de 100 a 300. 200 está en la mitad, **0,5**, y 400 se pasa: **1,5**. No se recorta en 1. Con `fit_transform(nuevos)` saldrían 0 y 1, y no se podrían comparar con los de antes.',
    },
    {
      pregunta: 'Normalizas el gasto de 500 clientes, y 499 quedan entre 0 y 0,02. ¿Qué ha pasado, y qué haces?',
      opciones: [
        'Hay un gasto enorme que se ha llevado el 1. Miro si es un error; si es un cliente de verdad, estandarizo',
        'Es lo normal: casi todos gastan poco',
        'Falta multiplicar por 100',
        'Vuelvo a normalizar el resultado, para que se separen',
      ],
      correcta: 0,
      explicacion: 'Un solo atípico fija el máximo y **aplasta** a los demás. Normalizar otra vez no cambia nada: ya van de 0 a 1. Primero se averigua qué es ese dato, y después se decide.',
    },
    {
      pregunta: 'Una clienta tiene un **−2,4** estandarizado en "visitas al mes". ¿Cómo se lo explicas a tu jefa?',
      opciones: [
        'Viene mucho menos que la mayoría: está 2,4 desviaciones por debajo de la media',
        'Ha venido −2,4 veces, así que hay un error en los datos',
        'Viene un 2,4 % menos que la media',
        'Es la clienta que menos viene de todas',
      ],
      correcta: 0,
      explicacion: 'El signo dice de qué lado de la media está, y el número, cuántas **desviaciones**. No es un porcentaje. Tampoco sabes si es la última: podría haber alguien con un −3. Lo que sí sabes es que es poco habitual.',
    },
    {
      pregunta: 'Filtras una tabla, la escalas y creas `norm = pd.DataFrame(data=X, columns=var_num)`. Al hacer `filtrada["nota"] = norm["nota"]` salen huecos. ¿Por qué?',
      opciones: [
        'La tabla filtrada conserva sus números de fila y `norm` empieza de cero: pandas los empareja mal. Falta `index=filtrada.index`',
        'El escalador convierte en huecos los valores más bajos',
        'Había huecos en los datos: hay que hacer un `dropna()` del resultado',
        'Hay que usar `StandardScaler`, que no deja huecos',
      ],
      correcta: 0,
      explicacion: 'Lo peor no son los huecos, sino las filas que sí tienen número: llevan el **de otra**. Un `dropna()` escondería el problema. El arreglo es darle a `norm` el mismo índice que la tabla filtrada.',
    },
  ],
};
