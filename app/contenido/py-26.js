// Tema PY-26 · Primer modelo de Machine Learning
// El modelo es un árbol de decisión de scikit-learn. `random_state=42` hace que salga siempre lo mismo.
// cancer_mama.csv son datos reales (UCI, CC BY 4.0); el resto, inventados (py notas/hacer_datos_py26.py).
// `grafico: true` también compara árboles (plot_tree), casilla a casilla.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn', 'sklearn'],

  paraQue: 'Un gimnasio tiene los datos de 400 socios y sabe cuáles se dieron de baja. ¿Quién será el siguiente? Hasta ahora explicabas lo que **ya** ha pasado. Con un modelo de Machine Learning, el ordenador busca el patrón en los casos ya resueltos y lo aplica a los nuevos. Aquí entrenas el primero y, sobre todo, aprendes a saber si te puedes fiar de él.',

  explicacion: {
    bullets: [
      'En un programa normal, las reglas las escribes tú. En **Machine Learning** das ejemplos ya resueltos, y el ordenador saca las reglas.',
      'Lo que quieres adivinar es la **variable objetivo**, la `y`. Las columnas que usas para adivinarlo son las **features**, la `X`.',
      'Como en los ejemplos ya se sabe la respuesta, se llama aprendizaje **supervisado**.',
      'Los datos se parten en dos: **train**, para aprender (el 80 %), y **test**, para examinarse (el 20 %). El modelo no ve el test hasta el final.',
      'Un **árbol de decisión** hace preguntas de sí o no, una detrás de otra: "¿viene 5 veces o menos?". Al final de cada camino hay una respuesta.',
      'La nota que vale es la del **test**. La del train solo dice cuánto se acuerda de lo que ya ha visto.',
      'Un árbol sin límite se aprende los ejemplos **de memoria**, y falla con los nuevos: es el **sobreajuste**.',
      'Antes de entrenar, una pregunta por columna: ¿**tendré este dato** el día que haga la predicción? Si no, fuera.',
    ],
    sintaxis: [
      { codigo: 'y = df["baja"]', nota: 'Lo que quieres adivinar. Puede ser texto: `"Sí"` y `"No"`.' },
      { codigo: 'X = df.drop("baja", axis=1)', nota: 'Todo lo demás. `axis=1` quiere decir "quita una **columna**". Quita también los códigos y los nombres.' },
      { codigo: 'X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)', nota: 'Reparte al azar. Da **cuatro** trozos: primero las dos `X` y después las dos `y`. Con `random_state`, el reparto es siempre el mismo.' },
      { codigo: 'modelo = DecisionTreeClassifier(max_depth=3, random_state=42)', nota: 'Crea un árbol de 3 preguntas seguidas como mucho. Sin `max_depth`, crece hasta el final.' },
      { codigo: 'modelo.fit(X_train, y_train)', nota: 'Aprende. Ve las preguntas **y** las respuestas.' },
      { codigo: 'predicciones = modelo.predict(X_test)', nota: 'Contesta. Aquí solo se le dan las preguntas.' },
      { codigo: 'print(classification_report(y_test, predicciones))', nota: 'Una fila por respuesta, con todas sus métricas. Primero lo **real**, como siempre.' },
      { codigo: 'tree.plot_tree(modelo, feature_names=X.columns, class_names=modelo.classes_, filled=True)', nota: 'Dibuja el árbol, con los nombres de tus columnas y de las respuestas.' },
      { codigo: 'modelo.feature_importances_', nota: 'Cuánto ha pesado cada columna. En total suman 1. Acaba en `_`, como todo lo que el modelo sabe **después** del `fit`.' },
    ],
    operadoresTitulo: 'Las cinco fases de un proyecto',
    operadoresColumnas: ['Fase', 'Qué haces', 'En el gimnasio'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: '1 · Hipótesis', significa: 'Escribes qué quieres adivinar y para qué', ejemplo: '¿Quién se irá?' },
      { op: '2 · Datos', significa: 'Juntas casos de los que ya sabes el final', ejemplo: '400 socios' },
      { op: '3 · Exploración', significa: 'El EDA de siempre: huecos, valores raros y qué columnas sobran', ejemplo: '¿Hay edades de 200?' },
      { op: '4 · Modelo', significa: 'Repartes, entrenas y examinas', ejemplo: 'Acierta 9 de 10' },
      { op: '5 · Explotación', significa: 'Lo usas con casos nuevos y mides si sirve', ejemplo: 'Llamar a 12 socios' },
    ],
    ejemplos: [
      {
        titulo: 'De una tabla a los cuatro trozos',
        codigo: `import pandas as pd
from sklearn.model_selection import train_test_split

socios = pd.DataFrame({
    "socio": ["Ana", "Leo", "Eva", "Pau", "Iris", "Hugo", "Noa", "Raúl", "Sara", "Tom"],
    "meses": [3, 20, 5, 31, 8, 2, 14, 40, 6, 11],
    "visitas": [2, 9, 1, 12, 10, 3, 8, 7, 2, 11],
    "baja": ["Sí", "No", "Sí", "No", "No", "Sí", "No", "No", "Sí", "No"]
})

# Qué quiero adivinar y con qué
y = socios["baja"]
X = socios.drop(["socio", "baja"], axis=1)

X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
print("Para aprender:", X_train.shape, "· Para el examen:", X_test.shape)

print(X_test)
print(y_test)`,
        comentarios: [
          'La `y` es una columna. La `X`, la tabla sin esa columna y sin el nombre: llamarse Eva no hace que nadie se vaya.',
          '`train_size=0.8` guarda el 80 % para aprender: 8 socios. Los otros 2 son el examen.',
          'Los elige **al azar**, y por eso los números de fila salen salteados. La fila de `X_test` y la de `y_test` son del mismo socio.',
          'En el examen, al modelo le darás `X_test`. Las respuestas, `y_test`, te las guardas tú para corregirlo.',
        ],
        minireto: {
          pregunta: 'Cambia `train_size=0.8` por `0.5`. ¿Cuántas filas tiene cada trozo?',
          respuesta: '**5 y 5**. Con tan pocos ejemplos, el modelo aprendería peor. Lo normal es dejar entre un 70 y un 80 % para aprender.',
        },
      },
      {
        titulo: 'El modelo completo, en cinco pasos',
        codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

socios = pd.read_csv("bajas_gimnasio.csv")

# 1. Qué quiero adivinar y con qué
y = socios["baja"]
X = socios.drop("baja", axis=1)

# 2. Repartir
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

# 3. Entrenar
modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)

# 4. Predecir
predicciones = modelo.predict(X_test)

# 5. Corregir el examen
print("Acierta:", accuracy_score(y_test, predicciones))
print("Diciendo siempre que no:", (y_test == "No").mean())`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Estos cinco pasos sirven para casi cualquier modelo. Si mañana usas otro, solo cambia la línea del paso 3.',
          '`fit` recibe la `X` **y** la `y`. `predict`, solo la `X`: tiene que adivinar lo demás.',
          'Acierta el **90 %** de 80 socios que no había visto nunca.',
          'La última línea es el listón: decir a todo "no se va" ya acierta un 81 %. El modelo aporta 9 puntos.',
        ],
        minireto: {
          pregunta: 'Quita `max_depth=2`, para que el árbol crezca sin límite. ¿Acierta más?',
          respuesta: 'No: baja al **84 %**. Se ha aprendido detalles de los socios de train que no sirven para los demás. Lo ves en el ejemplo 6.',
        },
      },
      {
        titulo: 'El informe: mirar cada clase por separado',
        codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import classification_report, confusion_matrix

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)
predicciones = modelo.predict(X_test)

print(classification_report(y_test, predicciones))
print(confusion_matrix(y_test, predicciones))`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Una fila por respuesta. Mira la que te importa, `Sí`: **precisión** de 0,82 (de los avisados, cuántos se van) y **recall** de 0,60 (de los que se van, a cuántos pilla).',
          '`support` son los casos que había de verdad: 65 que siguen y 15 que se van.',
          'El 90 % de aciertos escondía esto: se le escapan 6 de los 15 que se van. Están en la segunda fila de la matriz.',
          '`macro avg` es la media de las dos filas. `weighted avg` da más peso a la que tiene más casos.',
        ],
        minireto: {
          pregunta: 'Cambia `max_depth=2` por `max_depth=1`: una sola pregunta. ¿Qué recall tiene ahora la fila `Sí`?',
          respuesta: '**0**. Con una pregunta, en los dos lados ganan los que siguen, así que siempre contesta "No". Y su accuracy sigue siendo de un 81 %.',
        },
      },
      {
        titulo: 'El árbol, dibujado',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn import tree
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)

plt.figure(figsize=(10, 6))
tree.plot_tree(
    modelo,
    feature_names=X.columns,
    class_names=modelo.classes_,
    filled=True,
    rounded=True
)
plt.show()`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Se lee de arriba abajo. Si la pregunta se cumple, vas a la **izquierda** (`True`); si no, a la derecha.',
          'La primera es `visitas_mes <= 5.5`: ¿viene 5 veces o menos? De ellos, los que llevan 12 meses o menos se van. Los demás, no.',
          '`samples` son los socios de train que han llegado ahí, y `value`, cuántos hay de cada respuesta. `class` es la que gana, y es lo que contesta el árbol.',
          '`gini` mide la mezcla: 0 si todos son iguales y 0,5 si hay mitad y mitad. El árbol elige las preguntas que más la bajan.',
        ],
        minireto: {
          pregunta: 'En el dibujo, busca a un socio que viene 3 veces al mes y lleva 20 meses. ¿Qué contesta el árbol?',
          respuesta: '**No** se va. Viene poco, así que a la izquierda; pero 20 meses no es `<= 12.5`, así que a la derecha.',
        },
      },
      {
        titulo: 'Qué columnas han pesado más',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)

importancia = pd.DataFrame({
    "columna": X.columns,
    "importancia": modelo.feature_importances_
}).sort_values(by="importancia", ascending=False)
print(importancia)

sns.barplot(data=importancia, x="importancia", y="columna")
plt.title("Qué mira el modelo")
plt.xlabel("Importancia")
plt.ylabel("Columna")
plt.show()`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          '`feature_importances_` da solo números, en el mismo orden que las columnas de `X`. Por eso se ponen juntos en una tabla.',
          'Mandan las visitas (0,54) y la antigüedad (0,43). La edad no se usa: 0.',
          'Dice **cuánto** pesa una columna, no hacia dónde. Que venir poco sea lo malo se ve en el árbol.',
          'Y no dice que sea la **causa**. A lo mejor viene poco porque ya ha decidido irse.',
        ],
        minireto: {
          pregunta: 'Quita `max_depth=2`. ¿Cuánto pesa ahora la edad?',
          respuesta: 'Un **0,23**, y en estos datos inventados la edad no influye nada. Un árbol que memoriza da importancia al **ruido**.',
        },
      },
      {
        titulo: 'Aprender o memorizar',
        codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

for preguntas in [1, 2, 5, 10]:
    modelo = DecisionTreeClassifier(max_depth=preguntas, random_state=42)
    modelo.fit(X_train, y_train)
    visto = accuracy_score(y_train, modelo.predict(X_train))
    nuevo = accuracy_score(y_test, modelo.predict(X_test))
    print(preguntas, "preguntas → lo visto:", round(visto, 2), "· lo nuevo:", round(nuevo, 2))`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Cuantas más preguntas, mejor le va con lo que **ya ha visto**: llega al 100 %.',
          'Con lo nuevo sube al principio y después **baja**. A partir de ahí ya no aprende: memoriza.',
          'Es como estudiar con los exámenes de otros años. Si te aprendes las respuestas, sacas un 10 en esos y suspendes el tuyo.',
          'Con **una** pregunta pasa lo contrario: es tan simple que no aprende casi nada.',
        ],
        minireto: {
          pregunta: 'Si solo te enseñan la nota de "lo visto", ¿qué árbol comprarías? ¿Y mirando las dos?',
          respuesta: 'Con la primera, el de **10** preguntas, que es el que peor lo hace con gente nueva después del de una. Con las dos, el de **2**.',
        },
      },
      {
        titulo: 'Con alguien nuevo: para esto lo querías',
        codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

socios = pd.read_csv("bajas_gimnasio.csv")
y = socios["baja"]
X = socios.drop("baja", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)

# Los socios de este mes: todavía no se sabe qué harán
nuevos = pd.DataFrame({
    "meses": [4, 30, 4],
    "visitas_mes": [2, 2, 12],
    "edad": [35, 35, 35],
    "cuota": [39, 39, 39]
})
nuevos["prediccion"] = modelo.predict(nuevos)
print(nuevos)`,
        archivos: ['bajas_gimnasio.csv'],
        comentarios: [
          'Una tabla con las **mismas columnas**, en el **mismo orden** que la `X`. Sin la `y`, claro: es lo que no sabes.',
          'Solo avisa del primero: lleva poco tiempo **y** viene poco.',
          'Un aviso no es una certeza. En el examen, de cada 10 avisados se iban unos 8.',
        ],
        minireto: {
          pregunta: 'Ejecuta otra vez la línea del `predict`, escribiéndola también al final. ¿Por qué falla?',
          respuesta: 'Porque `nuevos` ya tiene una columna más, `prediccion`, que el modelo no conoce. Guarda el resultado en una copia, o predice con `nuevos[X.columns]`.',
        },
      },
    ],
    erroresTipicos: [
      'Dejar la respuesta dentro de la `X`, o una columna que solo se rellena **después** (la fecha de baja, la nota final). El modelo saca un 100 % y no sirve para nada.',
      'Poner la nota con los datos de entrenar. Siempre sale mejor de lo que es.',
      'Cambiar el orden de los cuatro trozos. Es `X_train, X_test, y_train, y_test`: primero las dos `X`.',
      'Dejar textos en la `X`. Este modelo solo entiende números: `pd.get_dummies(X, dtype=int)`.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una academia reparte los datos de sus 50 alumnos para entrenar un modelo. ¿Qué se muestra?',
      codigo: `import pandas as pd
from sklearn.model_selection import train_test_split

alumnos = pd.DataFrame({
    "horas": range(50),
    "faltas": [0, 4] * 25,
    "aprueba": ["Sí", "No"] * 25
})
y = alumnos["aprueba"]
X = alumnos.drop("aprueba", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
print(X_train.shape, y_test.shape)`,
      opciones: [
        { texto: '`(40, 2) (10,)`', porque: 'El 80 % de 50 son 40 filas para aprender, con 2 columnas: `aprueba` ya no está en la `X`. Para el examen quedan 10 respuestas, y `(10,)` es una sola columna.' },
        { texto: '`(40, 3) (10,)`', porque: 'Serían 3 columnas si `aprueba` siguiera en la `X`. El `drop` la quita, y menos mal: es justo lo que hay que adivinar.' },
        { texto: '`(40, 2) (40,)`', porque: 'Eso saldría con `y_train`. `y_test` son las respuestas del **examen**, el otro 20 %: 10.' },
        { texto: '`(10, 2) (40,)`', porque: 'Está al revés: `train_size=0.8` es la parte que se usa para **aprender**, la grande.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una empresa de mensajería ha entrenado este árbol para saber qué paquetes llegarán tarde. Mañana sale un pedido a **50 km** con **3 bultos**. ¿Qué dice el árbol, y con cuántos pedidos de train se apoya en esa respuesta?',
      dibujo: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn import tree
from sklearn.tree import DecisionTreeClassifier

pedidos = pd.DataFrame({
    "km": [5, 8, 12, 18, 22, 28, 35, 40, 45, 48, 55, 60],
    "bultos": [9, 8, 3, 7, 8, 6, 9, 1, 8, 3, 2, 7],
    "tarde": ["No"] * 6 + ["Sí", "No", "Sí", "No", "No", "Sí"]
})
X = pedidos.drop("tarde", axis=1)
modelo = DecisionTreeClassifier(random_state=42)
modelo.fit(X, pedidos["tarde"])
plt.figure(figsize=(8, 5))
tree.plot_tree(modelo, feature_names=X.columns, class_names=modelo.classes_, filled=True, rounded=True)
plt.show()`,
      opciones: [
        { texto: 'Que llega a tiempo, y se apoya en 3 pedidos', porque: '50 km no es `<= 31.5`, así que a la derecha. 3 bultos sí es `<= 5.0`, así que a la izquierda: `class = No`, con `samples = 3`. Tres pedidos son **muy pocos** para fiarse.' },
        { texto: 'Que llega tarde, porque está a más de 31,5 km', porque: 'Esa es solo la **primera** pregunta. En esa rama queda otra, la de los bultos, y hay que seguir hasta una casilla sin preguntas.' },
        { texto: 'Que llega a tiempo, y se apoya en 12 pedidos', porque: 'La respuesta es buena, pero 12 son **todos** los pedidos, los de la casilla de arriba. A esta respuesta solo han llegado 3.' },
        { texto: 'Que llega tarde: en la segunda pregunta hay que ir a la derecha', porque: 'A la derecha se va cuando la pregunta **no** se cumple. ¿3 es menor o igual que 5? Sí: a la izquierda.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una tienda envía cestas de fruta por suscripción. Cada cliente que no renueva son **300 €** al año, y quiere saber con tiempo quién renovará. Tiene 300 clientes de otros años: los meses que llevaban, las cestas que se saltaron de las 8 últimas, su valoración y si renovaron. (Datos inventados.)',
      enunciado: 'Completa el modelo: separa la `X`, reparte, entrena con lo que toca, predice el examen y corrígelo. La última línea es el listón: cuánto acierta quien dice que **todos** renuevan.',
      archivos: ['cestas_fruta.csv'],
      plantilla: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

cestas = pd.read_csv("cestas_fruta.csv")
y = cestas["renueva"]
X = cestas.[[drop]]("renueva", axis=1)
X_train, X_test, y_train, y_test = [[train_test_split]](X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.[[fit]](X_train, y_train)
predicciones = modelo.predict([[X_test]])

print("Aprende con", len(X_train), "y se examina con", len(X_test))
print("Acierta:", round(accuracy_score([[y_test]], predicciones) * 100, 1), "%")
print("Diciendo siempre que sí:", round((y_test == "Sí").mean() * 100, 1), "%")`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

cestas = pd.read_csv("cestas_fruta.csv")
y = cestas["renueva"]
X = cestas.drop("renueva", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)
predicciones = modelo.predict(X_test)

print("Aprende con", len(X_train), "y se examina con", len(X_test))
print("Acierta:", round(accuracy_score(y_test, predicciones) * 100, 1), "%")
print("Diciendo siempre que sí:", round((y_test == "Sí").mean() * 100, 1), "%")`,
      salida: `Aprende con 240 y se examina con 60
Acierta: 91.7 %
Diciendo siempre que sí: 70.0 %`,
      pistas: [
        'Son los cinco pasos del ejemplo 2, en el mismo orden. En los dos últimos huecos, piensa en un examen: ¿qué le das al alumno y con qué lo corriges?',
        'Por orden: `drop`, `train_test_split`, `fit`, `X_test` y `y_test`.',
      ],
      explicacion: [
        ['X = cestas.drop("renueva", axis=1)', 'La tabla sin la respuesta. Si se queda dentro, el modelo la copia y saca un 100 %.'],
        ['modelo.fit(X_train, y_train)', 'Aprende con 240 clientes: ve sus datos y si renovaron.'],
        ['predicciones = modelo.predict(X_test)', 'Contesta sobre 60 clientes que no conoce. Solo recibe la `X`.'],
        ['print("Acierta:", round(accuracy_score(y_test, predicciones) * 100, 1), "%")', 'Se compara lo que pasó de verdad con lo que ha dicho.'],
      ],
      errores: [
        'Decir solo "acierta el 91,7 %". Con que todos digan que sí ya se acierta un 70 %: lo que aporta el modelo son unos **22 puntos**.',
        'Entrenar con todos los clientes "para que aprenda más". Entonces no te queda nadie para examinarlo, y no sabrás si funciona.',
        'Olvidar para qué era. El siguiente paso es mirar a los que el modelo dice que **no** renovarán y llamarlos antes de que acabe el año.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una academia de idiomas quiere saber **el día de la matrícula** qué alumnos acabarán abandonando, para ponerles un tutor desde la primera semana. Un proveedor le enseña un modelo que acierta el **100 %** usando todas las columnas del archivo, y pide 12.000 €. (Datos inventados.)',
      enunciado: 'En `matriculas.csv`, cada fila es un alumno del curso pasado, y `abandona` dice cómo acabó. Las demás columnas:\n• `alumno`: su código · `edad` · `cursos_previos`: los que ya hizo en la academia\n• `horas_trabajo`: horas que trabaja a la semana · `minutos_viaje`: lo que tarda en llegar\n• `clases_asistidas`: a cuántas de las 60 clases fue · `nota_final`: la del examen de junio\nTu parte:\n• Guarda en `antes` la lista de columnas que sirven para predecir y que **ya se saben el día de la matrícula**.\n• Crea la función `acierto(columnas)`. Entrena un árbol (`max_depth=3`) usando solo esas columnas y **devuelve** el porcentaje de aciertos en el examen, con un decimal. Reparto del 80 %, y `random_state=42` en el reparto y en el árbol.\n• Compara el modelo del proveedor (todas, menos `alumno` y `abandona`) con el tuyo.\nMuéstralo como en la salida.',
      archivos: ['matriculas.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

matriculas = pd.read_csv("matriculas.csv")
proveedor = ["edad", "cursos_previos", "horas_trabajo", "minutos_viaje", "clases_asistidas", "nota_final"]
`,
      salida: `El del proveedor: 100.0 %
Con lo que se sabe ese día: 85.0 %`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

matriculas = pd.read_csv("matriculas.csv")
proveedor = ["edad", "cursos_previos", "horas_trabajo", "minutos_viaje", "clases_asistidas", "nota_final"]

antes = ["edad", "cursos_previos", "horas_trabajo", "minutos_viaje"]

def acierto(columnas):
    """Entrena con esas columnas y pone nota en el examen."""
    X = matriculas[columnas]
    y = matriculas["abandona"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
    modelo.fit(X_train, y_train)
    predicciones = modelo.predict(X_test)
    return round(accuracy_score(y_test, predicciones) * 100, 1)

print("El del proveedor:", acierto(proveedor), "%")
print("Con lo que se sabe ese día:", acierto(antes), "%")`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

matriculas = pd.read_csv("matriculas.csv")
proveedor = ["edad", "cursos_previos", "horas_trabajo", "minutos_viaje", "clases_asistidas", "nota_final"]
antes = ["horas_trabajo", "cursos_previos", "minutos_viaje", "edad"]
def acierto(columnas):
    a, b, c, d = train_test_split(matriculas[columnas], matriculas["abandona"], test_size=0.2, random_state=42)
    modelo = DecisionTreeClassifier(max_depth=3, random_state=42).fit(a, c)
    return round(modelo.score(b, d) * 100, 1)
print(f"El del proveedor: {acierto(proveedor)} %")
print(f"Con lo que se sabe ese día: {acierto(antes)} %")`,
      ],
      pruebas: [
        ["'nota_final' not in antes", '`nota_final` es la nota de **junio**. El día de la matrícula no existe, y quien abandona tiene un 0: es la respuesta disfrazada.'],
        ["'clases_asistidas' not in antes", '`clases_asistidas` se sabe al **acabar** el curso. El primer día, todos llevan 0.'],
        ["'alumno' not in antes", '`alumno` es un código: se sabe, pero no dice nada de la persona. Y además es texto.'],
        ["'abandona' not in antes", '`abandona` es lo que quieres adivinar. No puede estar entre las columnas de la `X`.'],
        ["sorted(antes) == ['cursos_previos', 'edad', 'horas_trabajo', 'minutos_viaje']", '`antes` tendría que tener cuatro columnas: las que el alumno puede contar al apuntarse. Repasa la lista, una a una.'],
        ["not 0 <= float(acierto(['nota_final'])) <= 1", '`acierto` va de 0 a 100: multiplica por 100 **antes** de redondear.'],
        ["float(acierto(['nota_final'])) == 100", 'Con `nota_final`, `acierto` tendría que dar 100: quien abandona tiene un 0. ¿Entrenas con `X_train` y corriges con `y_test`?'],
        ["float(acierto(['edad'])) != 100", 'La función da 100 con cualquier columna. Dentro, usa las `columnas` que recibe: `X = matriculas[columnas]`.'],
        ["float(acierto(antes)) != 81.2", 'Pones la nota con los datos de **entrenar**. Predice con `X_test` y compara con `y_test`.'],
        ["float(acierto(antes)) == 85", 'Con tus cuatro columnas, `acierto` tendría que dar 85. Revisa el árbol (`max_depth=3`, `random_state=42`) y el reparto (`train_size=0.8`, `random_state=42`).'],
      ],
      pistas: [
        'Imagina que estás en recepción en septiembre y se apunta alguien nuevo. ¿Qué casillas del formulario puedes rellenar **ese día**? Después, mete los cinco pasos de siempre dentro de la función.',
        'Fuera `clases_asistidas` y `nota_final`. En la función: `X = matriculas[columnas]`, `y = matriculas["abandona"]`, reparto, `fit`, `predict` y `return round(accuracy_score(y_test, predicciones) * 100, 1)`.',
      ],
      explicacion: [
        ['antes = ["edad", "cursos_previos", "horas_trabajo", "minutos_viaje"]', 'Lo que se puede preguntar en la matrícula. Es una decisión de **negocio**: ninguna función te lo dice.'],
        ['    X = matriculas[columnas]', 'La lista que recibe la función elige las columnas. Así, el mismo código sirve para los dos modelos.'],
        ['    modelo.fit(X_train, y_train)', 'Un árbol nuevo en cada llamada, que empieza de cero.'],
        ['    return round(accuracy_score(y_test, predicciones) * 100, 1)', 'La nota del examen, en porcentaje.'],
      ],
      errores: [
        'Comprar el del 100 %. Para usarlo necesitas la nota de junio, y en junio ya da igual. Se llama **fuga de datos**, y es el error más caro de un proyecto así.',
        'Pensar que un 85 % es peor que un 100 %. El 85 % se puede **usar** en septiembre. Decir que nadie abandona acertaría un 62,5 %.',
        'Alegrarte cuando un modelo sale perfecto. Con personas, casi nunca lo es: busca qué columna le está contando el final.',
        'Dejar la puerta entreabierta: "quitamos la nota, pero dejamos las clases". Con ellas dentro sube al 95 %. Es la misma trampa.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una empresa mantiene 600 ascensores. Una avería con gente dentro es una urgencia de **1.400 €** y un cliente enfadado. El director ha visto un modelo que "acierta casi 9 de cada 10" y propone dejar de revisar los que el modelo dé por seguros. Te pide un informe antes del lunes. (Datos inventados.)',
      enunciado: 'En `ascensores.csv`, cada fila es un ascensor: sus años, los viajes al día, los meses desde la última revisión, las plantas y si tuvo una `averia` en los tres meses siguientes (`"Sí"` o `"No"`).\n• Entrena un árbol con `max_depth=3`. Reparto del 80 %, y `random_state=42` en los dos sitios.\n• Muestra el `classification_report` del examen.\n• Guarda en `acierto` el porcentaje de aciertos, y en `vago`, el de quien dice siempre `"No"`. Con un decimal.\n• Guarda en `averias` cuántas averías había en el examen, y en `escapan`, a cuántas el modelo les dijo `"No"`.\nMuéstralo como en la salida.',
      archivos: ['ascensores.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report

ascensores = pd.read_csv("ascensores.csv")
`,
      salida: `              precision    recall  f1-score   support

          No       0.88      0.97      0.92        92
          Sí       0.84      0.57      0.68        28

    accuracy                           0.88       120
   macro avg       0.86      0.77      0.80       120
weighted avg       0.87      0.88      0.87       120

Acierta: 87.5 % · Diciendo siempre que no: 76.7 %
Averías que no ve venir: 12 de 28`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report

ascensores = pd.read_csv("ascensores.csv")

y = ascensores["averia"]
X = ascensores.drop("averia", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)
predicciones = modelo.predict(X_test)
print(classification_report(y_test, predicciones))

acierto = round(accuracy_score(y_test, predicciones) * 100, 1)
vago = round((y_test == "No").mean() * 100, 1)
print("Acierta:", acierto, "% · Diciendo siempre que no:", vago, "%")

averias = (y_test == "Sí").sum()
escapan = ((y_test == "Sí") & (predicciones == "No")).sum()
print("Averías que no ve venir:", escapan, "de", averias)`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

ascensores = pd.read_csv("ascensores.csv")
X = ascensores[["anios", "viajes_dia", "meses_revision", "plantas"]]
X_train, X_test, y_train, y_test = train_test_split(X, ascensores["averia"], test_size=0.2, random_state=42)
arbol = DecisionTreeClassifier(max_depth=3, random_state=42)
arbol.fit(X_train, y_train)
dice = arbol.predict(X_test)
print(classification_report(y_test, dice))
matriz = confusion_matrix(y_test, dice)
acierto = round(arbol.score(X_test, y_test) * 100, 1)
vago = round(accuracy_score(y_test, ["No"] * len(y_test)) * 100, 1)
escapan = matriz[1, 0]
averias = matriz[1].sum()
print(f"Acierta: {acierto} % · Diciendo siempre que no: {vago} %")
print(f"Averías que no ve venir: {escapan} de {averias}")`,
      ],
      pruebas: [
        ["len(y_test) == 120", 'En el examen tendría que haber 120 ascensores, el 20 % de 600: `train_size=0.8`.'],
        ["'averia' not in X_test.columns", 'La respuesta sigue dentro de la `X`: el modelo solo tiene que copiarla. Quítala con `drop("averia", axis=1)`.'],
        ["acierto != 88.3", 'Pones la nota con los datos de **entrenar**. Predice con `X_test` y compara con `y_test`.'],
        ["not 0 <= acierto <= 1", '`acierto` va de 0 a 100: multiplica por 100 **antes** de redondear.'],
        ["acierto == 87.5", '`acierto` tendría que valer 87.5. Revisa el árbol (`max_depth=3`, `random_state=42`) y el reparto (`train_size=0.8`, `random_state=42`).'],
        ["vago == 76.7", '`vago` tendría que valer 76.7: la parte de `"No"` que hay en `y_test`, por 100.'],
        ["averias == 28", '`averias` tendría que valer 28: los `"Sí"` que hay en `y_test`.'],
        ["escapan != 3", 'Has contado las falsas alarmas: el modelo dijo `"Sí"` y no pasó nada. Se piden las averías **de verdad** (`y_test == "Sí"`) a las que les dijo `"No"`.'],
        ["escapan != 15", 'Has contado todos los fallos, los de los dos tipos. Se piden solo las averías de verdad a las que el modelo les dijo `"No"`.'],
        ["escapan == 12", '`escapan` tendría que valer 12: `((y_test == "Sí") & (predicciones == "No")).sum()`.'],
      ],
      pistas: [
        'Los cinco pasos de siempre, y después dos preguntas: ¿cuánto acierta quien no mira nada?, y ¿cuántas averías de verdad se quedaron sin aviso? La segunda son dos condiciones a la vez.',
        '`vago = round((y_test == "No").mean() * 100, 1)`. Las que se escapan: `((y_test == "Sí") & (predicciones == "No")).sum()`. El informe: `print(classification_report(y_test, predicciones))`.',
      ],
      explicacion: [
        ['X = ascensores.drop("averia", axis=1)', 'Las cuatro columnas que se saben **antes** de la avería.'],
        ['print(classification_report(y_test, predicciones))', 'Lo importante es la fila `Sí`: su recall es de 0,57.'],
        ['vago = round((y_test == "No").mean() * 100, 1)', 'La parte de ascensores que no se averían. Es lo que acierta quien no mira nada.'],
        ['escapan = ((y_test == "Sí") & (predicciones == "No")).sum()', 'Se averiaron **y** el modelo los dio por seguros. Son las urgencias.'],
      ],
      errores: [
        'Dejar de revisar los que dicen "No". En el examen eran 101, y **12 se averiaron**: casi uno de cada ocho.',
        'Resumirlo como "acierta el 87,5 %". Diciendo a todo que no, se acierta un 76,7 %. Y el informe dice lo que importa: de cada 10 averías, avisa de menos de 6.',
        'Tirar el modelo a la basura. Cuando avisa, acierta 16 de 19 veces. Sirve para decidir **a quién revisar primero**, no a quién dejar de revisar.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'En una clínica dental, casi la mitad de las citas acaban en silla vacía. Un informático ha entrenado un árbol de **14 preguntas** que acierta el 100 % "con los datos de la clínica". Cuando lo probaron un mes, falló más de 1 de cada 4. La gerente quiere saber qué ha pasado y cuántas preguntas tendría que hacer. (Datos inventados.)',
      enunciado: 'En `citas_dentista.csv`, cada fila es una cita, y `falta` dice si el paciente no vino. El reparto ya está hecho.\n• Crea la función `probar(preguntas)`. Entrena un árbol con ese `max_depth` (y `random_state=42`) y **devuelve** dos porcentajes, con un decimal: los aciertos con los datos de entrenar y los aciertos en el examen.\n• Guarda en `tabla` una fila por cada número de preguntas, del 1 al 10, con las columnas `preguntas`, `visto` y `nuevo`.\n• Guarda en `mejor` el número de preguntas que más acierta con **lo nuevo**.\n• Dibuja las dos líneas, con las preguntas abajo. Título, `"Aprender o memorizar"`; ejes, `"Preguntas"` y `"Aciertos (%)"`; leyenda, `"Lo visto"` y `"Lo nuevo"`.\nMuéstralo como en la salida.',
      archivos: ['citas_dentista.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

citas = pd.read_csv("citas_dentista.csv")
y = citas["falta"]
X = citas.drop("falta", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
`,
      salida: `   preguntas  visto  nuevo
0          1   77.0   77.5
1          2   77.0   77.5
2          3   87.5   86.9
3          4   88.1   86.2
4          5   89.1   82.5
5          6   90.3   81.2
6          7   92.2   77.5
7          8   93.9   77.5
8          9   95.9   76.9
9         10   97.8   76.2
Con lo nuevo, el mejor hace 3 preguntas`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

citas = pd.read_csv("citas_dentista.csv")
y = citas["falta"]
X = citas.drop("falta", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

def probar(preguntas):
    """Los aciertos con lo que ya ha visto y con lo nuevo."""
    modelo = DecisionTreeClassifier(max_depth=preguntas, random_state=42)
    modelo.fit(X_train, y_train)
    visto = accuracy_score(y_train, modelo.predict(X_train))
    nuevo = accuracy_score(y_test, modelo.predict(X_test))
    return round(visto * 100, 1), round(nuevo * 100, 1)

filas = []
for preguntas in range(1, 11):
    visto, nuevo = probar(preguntas)
    filas.append([preguntas, visto, nuevo])
tabla = pd.DataFrame(filas, columns=["preguntas", "visto", "nuevo"])
print(tabla)

mejor = tabla.loc[tabla["nuevo"].idxmax(), "preguntas"]
print("Con lo nuevo, el mejor hace", mejor, "preguntas")

plt.plot(tabla["preguntas"], tabla["visto"], label="Lo visto")
plt.plot(tabla["preguntas"], tabla["nuevo"], label="Lo nuevo")
plt.title("Aprender o memorizar")
plt.xlabel("Preguntas")
plt.ylabel("Aciertos (%)")
plt.legend()
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

citas = pd.read_csv("citas_dentista.csv")
y = citas["falta"]
X = citas.drop("falta", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
def probar(preguntas):
    m = DecisionTreeClassifier(max_depth=preguntas, random_state=42).fit(X_train, y_train)
    return [round(m.score(X_train, y_train) * 100, 1), round(m.score(X_test, y_test) * 100, 1)]
tabla = pd.DataFrame({"preguntas": range(1, 11)})
tabla["visto"] = [probar(p)[0] for p in tabla["preguntas"]]
tabla["nuevo"] = [probar(p)[1] for p in tabla["preguntas"]]
print(tabla)
mejor = tabla.sort_values("nuevo", ascending=False)["preguntas"].iloc[0]
print(f"Con lo nuevo, el mejor hace {mejor} preguntas")
fig, ax = plt.subplots()
ax.plot(tabla["preguntas"], tabla["nuevo"], marker="o", label="Lo nuevo")
ax.plot(tabla["preguntas"], tabla["visto"], marker="o", label="Lo visto")
ax.set(title="Aprender o memorizar", xlabel="Preguntas", ylabel="Aciertos (%)")
ax.legend()`,
      ],
      pruebas: [
        ["len(probar(3)) == 2", '`probar` tendría que devolver dos datos en el mismo `return`: primero lo visto y después lo nuevo.'],
        ["not all(0 <= float(v) <= 1 for v in probar(3))", '`probar` da porcentajes, de 0 a 100: multiplica por 100 **antes** de redondear.'],
        ["[float(v) for v in probar(3)] != [86.9, 87.5]", 'Los dos datos salen al revés: primero los aciertos con lo de **entrenar** y después los del examen.'],
        ["float(probar(3)[0]) != float(probar(3)[1])", 'Los dos porcentajes son iguales: mides dos veces los mismos datos. Uno sale de `X_train` y `y_train`, y el otro, de `X_test` y `y_test`.'],
        ["float(probar(14)[0]) == 100", 'Con 14 preguntas, `probar` tendría que dar un 100 en lo visto. ¿Usas el número que recibe? `max_depth=preguntas`.'],
        ["[float(v) for v in probar(3)] == [87.5, 86.9]", 'Con 3 preguntas, `probar` tendría que dar 87.5 y 86.9. El árbol se entrena solo con `X_train` y `y_train`, y con `random_state=42`.'],
        ["list(tabla.columns) == ['preguntas', 'visto', 'nuevo']", '`tabla` tendría que tener tres columnas, en este orden: `preguntas`, `visto` y `nuevo`.'],
        ["list(tabla['preguntas']) == list(range(1, 11))", '`tabla` tendría que tener 10 filas, del 1 al 10. Ojo: `range(1, 10)` se queda en el 9.'],
        ["mejor != 10", 'El 10 es el que más acierta con lo que **ya ha visto**. Se pide el mejor con lo nuevo: el máximo de la columna `nuevo`.'],
        ["mejor == 3", '`mejor` tendría que valer 3, el número de `preguntas` de la fila con más `nuevo`: `tabla.loc[tabla["nuevo"].idxmax(), "preguntas"]`.'],
      ],
      pistas: [
        'La función entrena una vez y pone **dos** notas: una con los datos de entrenar y otra con los del examen. Después, un bucle del 1 al 10 y una lista de filas.',
        '`accuracy_score(y_train, modelo.predict(X_train))` y lo mismo con `test`. La tabla: `pd.DataFrame(filas, columns=["preguntas", "visto", "nuevo"])`. El mejor, con `idxmax()`. El gráfico: dos `plt.plot(…, label="…")` y `plt.legend()`.',
      ],
      explicacion: [
        ['    visto = accuracy_score(y_train, modelo.predict(X_train))', 'Le preguntas por citas que ya ha visto. Es lo que hizo el informático.'],
        ['    nuevo = accuracy_score(y_test, modelo.predict(X_test))', 'Le preguntas por citas que no ha visto nunca. Es lo que pasará el mes que viene.'],
        ['mejor = tabla.loc[tabla["nuevo"].idxmax(), "preguntas"]', '`idxmax` da la fila con más aciertos en lo nuevo, y `loc`, sus preguntas.'],
        ['plt.plot(tabla["preguntas"], tabla["visto"], label="Lo visto")', 'Las dos líneas van juntas hasta el 3. Después se abren: esa boca es el **sobreajuste**.'],
      ],
      errores: [
        'Culpar a los pacientes o a "un mes malo". Con 10 preguntas acierta un 97,8 % de lo visto y un 76,2 % de lo nuevo. El fallo ya estaba ahí, pero nadie miró la segunda columna.',
        'Pedir más preguntas porque "es más completo". Con 3 acierta **10 puntos más** que con 10, y se puede explicar en recepción.',
        'Creer que el 86,9 % está garantizado. Has elegido el número de preguntas mirando el examen, así que la nota sale un poco optimista. Compruébalo con las citas del mes que viene.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda de muebles pierde **85 €** cada vez que el camión llega y no hay nadie. Quien prepara las rutas trabaja con papel y teléfono: no va a abrir un programa. La jefa te pide que conviertas el modelo en una norma **que quepa en una tarjeta**. (Datos inventados.)',
      enunciado: 'En `entregas_muebles.csv`, cada fila es una entrega: las `horas_aviso` (con cuántas horas de antelación se avisó al cliente), las `horas_tramo` (cuánto dura el rato en que puede llegar el camión), el `piso`, el `peso_kg` y si fue `fallida`.\n• Entrena un árbol de **2** preguntas y dibújalo, con los nombres de las columnas y de las respuestas. Reparto del 80 %, y `random_state=42` en los dos sitios.\n• Léelo y escribe la función `norma(horas_aviso, horas_tramo)`: con un `if`, sin usar el modelo, **devuelve** `"Sí"` si la entrega fallará y `"No"` si no.\n• Guarda en `coinciden` en cuántas entregas del examen tu norma dice lo mismo que el modelo.\n• Guarda en `acierto` el porcentaje de aciertos de tu **norma** en el examen.\nMuéstralo como en la salida.',
      archivos: ['entregas_muebles.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn import tree
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

entregas = pd.read_csv("entregas_muebles.csv")
`,
      salida: `La norma y el modelo coinciden en 100 de 100
La norma acierta: 94.0 %`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
from sklearn import tree
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

entregas = pd.read_csv("entregas_muebles.csv")

y = entregas["fallida"]
X = entregas.drop("fallida", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=2, random_state=42)
modelo.fit(X_train, y_train)

plt.figure(figsize=(10, 6))
tree.plot_tree(modelo, feature_names=X.columns, class_names=modelo.classes_, filled=True, rounded=True)
plt.show()

def norma(horas_aviso, horas_tramo):
    """Lo que dice el árbol, para hacerlo sin ordenador."""
    if horas_aviso <= 23.5 and horas_tramo > 5:
        return "Sí"
    return "No"

mias = [norma(aviso, tramo) for aviso, tramo in zip(X_test["horas_aviso"], X_test["horas_tramo"])]
coinciden = (modelo.predict(X_test) == mias).sum()
acierto = round(accuracy_score(y_test, mias) * 100, 1)
print("La norma y el modelo coinciden en", coinciden, "de", len(X_test))
print("La norma acierta:", acierto, "%")`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
from sklearn import tree
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

entregas = pd.read_csv("entregas_muebles.csv")
X = entregas[["horas_aviso", "horas_tramo", "piso", "peso_kg"]]
X_train, X_test, y_train, y_test = train_test_split(X, entregas["fallida"], train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=2, random_state=42).fit(X_train, y_train)
tree.plot_tree(modelo, feature_names=list(X.columns), class_names=["No", "Sí"])
def norma(horas_aviso, horas_tramo):
    if horas_aviso >= 24:
        return "No"
    elif horas_tramo >= 6:
        return "Sí"
    else:
        return "No"
del_modelo = modelo.predict(X_test)
coinciden = 0
aciertos = 0
for i in range(len(X_test)):
    mia = norma(X_test["horas_aviso"].iloc[i], X_test["horas_tramo"].iloc[i])
    if mia == del_modelo[i]:
        coinciden += 1
    if mia == y_test.iloc[i]:
        aciertos += 1
acierto = round(aciertos / len(X_test) * 100, 1)
print(f"La norma y el modelo coinciden en {coinciden} de {len(X_test)}")
print(f"La norma acierta: {acierto} %")`,
      ],
      pruebas: [
        ["norma(3, 8) in ['Sí', 'No']", '`norma` tendría que devolver el texto `"Sí"` o `"No"`, con su tilde.'],
        ["not (norma(3, 8) == 'No' and norma(60, 2) == 'Sí')", 'Las respuestas están al revés: `"Sí"` es que la entrega **falla**. Mira la línea `class` de cada casilla.'],
        ["norma(3, 8) == 'Sí'", 'Avisando 3 horas antes y con un tramo de 8 horas, el árbol dice `"Sí"`. A la izquierda se va cuando la pregunta **se cumple**.'],
        ["norma(3, 2) == 'No'", 'Avisando 3 horas antes, pero con un tramo de solo 2 horas, el árbol dice `"No"`. Tienen que pasar las **dos** cosas para que falle.'],
        ["norma(48, 8) == 'No'", 'Avisando 48 horas antes, el árbol dice `"No"` aunque el tramo sea largo. Tienen que pasar las **dos** cosas para que falle.'],
        ["norma(23, 6) == 'Sí' and norma(24, 6) == 'No'", 'El corte del aviso está en 23,5: con 23 horas falla y con 24, no.'],
        ["norma(10, 6) == 'Sí' and norma(10, 4) == 'No'", 'El corte del tramo está en 5: con 6 horas falla y con 4, no.'],
        ["len(X_test) == 100", 'En el examen tendría que haber 100 entregas, el 20 % de 500: `train_size=0.8`.'],
        ["coinciden == 100", '`coinciden` tendría que valer 100: compara tu norma con `modelo.predict(X_test)`, fila a fila. Si la norma está bien leída, dicen siempre lo mismo.'],
        ["acierto == 94", '`acierto` tendría que valer 94: lo que dice tu norma comparado con `y_test`, lo que pasó de verdad, por 100.'],
      ],
      pistas: [
        'Primero entrena y dibuja: hasta que no veas el árbol no puedes escribir la norma. Busca la casilla que dice `class = Sí` y apunta qué hay que cumplir para llegar a ella desde arriba. Es el `if`.',
        'Solo falla con `horas_aviso <= 23.5` **y** `horas_tramo > 5`. Para usarla con todas: `[norma(a, t) for a, t in zip(X_test["horas_aviso"], X_test["horas_tramo"])]`.',
      ],
      explicacion: [
        ['tree.plot_tree(modelo, feature_names=X.columns, class_names=modelo.classes_, filled=True, rounded=True)', 'Con los nombres, el árbol se lee solo. Sin ellos salen `x[0]` y `x[1]`.'],
        ['    if horas_aviso <= 23.5 and horas_tramo > 5:', 'El único camino que acaba en `Sí`: izquierda en la primera pregunta y derecha en la segunda. Las dos casillas del otro lado dicen `No`, así que da igual cuál sea.'],
        ['mias = [norma(aviso, tramo) for aviso, tramo in zip(X_test["horas_aviso"], X_test["horas_tramo"])]', 'La norma, aplicada a cada entrega del examen.'],
        ['coinciden = (modelo.predict(X_test) == mias).sum()', 'Coinciden las 100: un árbol pequeño **es** un `if`.'],
      ],
      errores: [
        'Escribir "23,5 horas" en la tarjeta. Tradúcelo: **"Si avisas con menos de un día y el tramo es de 6 horas o más, llama antes de cargar"**.',
        'Pensar que un modelo tiene que ser complicado para ser útil. Acierta un 94 %, y decir siempre que no, un 78 %. Sin límite de preguntas bajaría al 85 %.',
        'Quedarte en avisar. Lo mejor de un árbol que se lee es que enseña **qué cambiar**: avisar el día antes, o dar tramos más cortos. Pruébalo un mes en una ruta, para saber si es la causa.',
        'Prometer que no habrá fallos. De 22 entregas fallidas del examen, la norma ve venir 16.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una financiera decide préstamos con 8 datos de cada cliente. Algunos se los compra a otras empresas, y cada solicitud le cuesta **3,10 €** solo en consultas. Recibe 12.000 al año. El director financiero pregunta: "¿De verdad hacen falta los ocho?". (Datos inventados.)',
      enunciado: 'En `solicitudes_credito.csv`, `impago` dice si el préstamo no se devolvió. En `centimos` tienes lo que cuesta consultar cada dato.\n• Entrena un árbol con los 8 datos (`max_depth=3`). Reparto del 80 %, y `random_state=42` en los dos sitios.\n• Guarda en `importancia` una tabla con las columnas `columna` e `importancia` (sin redondear), de **mayor a menor**.\n• Dibújala con barras tumbadas. Título, `"Qué mira el modelo"`; ejes, `"Importancia"` y `"Columna"`.\n• Crea la función `acierto(columnas)`: entrena otro árbol igual, solo con esas columnas, y **devuelve** el porcentaje de aciertos en el examen, con un decimal.\n• Guarda en `tres` la lista de las 3 más importantes, y en `ahorro`, los euros al año que se ahorran consultando solo esas tres.\nMuéstralo como en la salida.',
      archivos: ['solicitudes_credito.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

solicitudes = pd.read_csv("solicitudes_credito.csv")
centimos = {"ingresos": 35, "deuda_pct": 60, "retrasos": 90, "edad": 0,
            "meses_empleo": 45, "hijos": 20, "tarjetas": 50, "meses_banco": 10}
`,
      salida: `Con los 8 datos: 89.4 %
Con ['retrasos', 'deuda_pct', 'ingresos'] → 89.4 %
Ahorro al año: 15000 €`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

solicitudes = pd.read_csv("solicitudes_credito.csv")
centimos = {"ingresos": 35, "deuda_pct": 60, "retrasos": 90, "edad": 0,
            "meses_empleo": 45, "hijos": 20, "tarjetas": 50, "meses_banco": 10}

y = solicitudes["impago"]
X = solicitudes.drop("impago", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)

importancia = pd.DataFrame({
    "columna": X.columns,
    "importancia": modelo.feature_importances_
}).sort_values(by="importancia", ascending=False)

sns.barplot(data=importancia, x="importancia", y="columna")
plt.title("Qué mira el modelo")
plt.xlabel("Importancia")
plt.ylabel("Columna")
plt.show()

def acierto(columnas):
    """La nota en el examen usando solo esas columnas."""
    arbol = DecisionTreeClassifier(max_depth=3, random_state=42)
    arbol.fit(X_train[columnas], y_train)
    predicciones = arbol.predict(X_test[columnas])
    return round(accuracy_score(y_test, predicciones) * 100, 1)

tres = list(importancia["columna"].head(3))
print("Con los 8 datos:", acierto(list(X.columns)), "%")
print("Con", tres, "→", acierto(tres), "%")

ahora = sum(centimos.values())
despues = sum([centimos[c] for c in tres])
ahorro = (ahora - despues) * 12000 / 100
print("Ahorro al año:", round(ahorro), "€")`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

solicitudes = pd.read_csv("solicitudes_credito.csv")
centimos = {"ingresos": 35, "deuda_pct": 60, "retrasos": 90, "edad": 0,
            "meses_empleo": 45, "hijos": 20, "tarjetas": 50, "meses_banco": 10}
def acierto(columnas):
    a, b, c, d = train_test_split(solicitudes[columnas], solicitudes["impago"], train_size=0.8, random_state=42)
    return round(accuracy_score(d, DecisionTreeClassifier(max_depth=3, random_state=42).fit(a, c).predict(b)) * 100, 1)
X = solicitudes[list(centimos)]
X_train, X_test, y_train, y_test = train_test_split(X, solicitudes["impago"], train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42).fit(X_train, y_train)
importancia = pd.DataFrame({"columna": X.columns, "importancia": modelo.feature_importances_})
importancia = importancia.sort_values("importancia", ascending=False)
plt.barh(importancia["columna"], importancia["importancia"])
plt.title("Qué mira el modelo")
plt.xlabel("Importancia")
plt.ylabel("Columna")
plt.show()
tres = importancia["columna"].iloc[0:3].tolist()
print(f"Con los 8 datos: {acierto(list(centimos))} %")
print(f"Con {tres} → {acierto(tres)} %")
ahorro = 0
for dato, precio in centimos.items():
    if dato not in tres:
        ahorro += precio * 12000 / 100
print(f"Ahorro al año: {ahorro:.0f} €")`,
      ],
      pruebas: [
        ["list(importancia.columns) == ['columna', 'importancia']", '`importancia` tendría que tener dos columnas, en este orden: `columna` e `importancia`.'],
        ["len(importancia) == 8", '`importancia` tendría que tener 8 filas, una por dato. La `X` es la tabla sin `impago`.'],
        ["importancia['importancia'].is_monotonic_decreasing", 'La tabla tiene que ir de mayor a menor: `.sort_values(by="importancia", ascending=False)`. Y guárdala, que `sort_values` no cambia la tabla.'],
        ["importancia['columna'].iloc[0] == 'retrasos' and abs(importancia['importancia'].iloc[0] - 0.709) < 0.002", 'Arriba tendría que salir `retrasos`, con un 0,709. Pon los nombres en el orden de `X.columns`, y entrena con `X_train` y `y_train` (`max_depth=3`, `random_state=42`).'],
        ["list(importancia['importancia'].round(3)) != list(importancia['importancia'])", 'Has redondeado la importancia. Déjala como sale del modelo: hay columnas que pesan tan poco que, al redondear, parece que no pesan nada.'],
        ["float(acierto(['hijos'])) != float(acierto(['retrasos']))", 'La función da lo mismo con cualquier columna. Dentro tiene que entrenar un árbol **nuevo**, solo con las `columnas` que recibe: `X_train[columnas]`.'],
        ["not 0 <= float(acierto(['retrasos'])) <= 1", '`acierto` va de 0 a 100: multiplica por 100 **antes** de redondear.'],
        ["float(acierto(['retrasos'])) == 82.8", 'Solo con `retrasos`, `acierto` tendría que dar 82.8. Entrena con `X_train[columnas]`, predice con `X_test[columnas]` y compara con `y_test`.'],
        ["sorted(tres) == ['deuda_pct', 'ingresos', 'retrasos']", '`tres` tendría que ser la lista de las tres primeras: `list(importancia["columna"].head(3))`.'],
        ["ahorro != 22200", 'Eso es lo que cuestan las tres que **se quedan**. El ahorro es lo de las cinco que se dejan de consultar.'],
        ["round(ahorro) != 1500000", 'Está en **céntimos**. Divide entre 100 para tener euros.'],
        ["round(ahorro) == 15000", '`ahorro` tendría que valer 15000: 125 céntimos menos por solicitud, por 12.000 solicitudes, entre 100.'],
      ],
      pistas: [
        'Son dos modelos: uno con todo, para saber qué mira, y otro solo con lo que mira. Si aciertan lo mismo, lo demás sobra. El precio de cada dato se busca en el diccionario por su nombre.',
        'La tabla: `pd.DataFrame({"columna": X.columns, "importancia": modelo.feature_importances_}).sort_values(by="importancia", ascending=False)`. En la función, `arbol.fit(X_train[columnas], y_train)`. El ahorro: `(sum(centimos.values()) - sum([centimos[c] for c in tres])) * 12000 / 100`.',
      ],
      explicacion: [
        ['    "importancia": modelo.feature_importances_', 'Un número por columna, en el orden de `X.columns`. Acaba en guion bajo, y solo existe después del `fit`.'],
        ['    arbol.fit(X_train[columnas], y_train)', 'Las mismas filas que antes, con menos columnas. Así la comparación es justa.'],
        ['tres = list(importancia["columna"].head(3))', 'Como la tabla está ordenada, son las tres primeras.'],
        ['ahorro = (ahora - despues) * 12000 / 100', 'De 310 a 185 céntimos por solicitud. Entre 100, para pasar a euros.'],
      ],
      errores: [
        'Seguir pagando "por si acaso". Con tres datos acierta **lo mismo**, un 89,4 %: son 15.000 € al año en consultas que el modelo casi no mira.',
        'Quedarte solo con `retrasos`, que tiene un 0,71 de importancia. Con él solo se acierta un 82,8 %: casi 7 puntos menos. En un préstamo, eso cuesta mucho más que 95 céntimos.',
        'Leer la importancia como una causa, o como "a más, peor". Solo dice que el modelo lo mira. Y si dos columnas se parecen mucho, se la reparten.',
        'Decir que la edad o los hijos no importan "nunca". No importan **en este árbol**, que solo hace 3 preguntas. Repítelo cada año, con datos nuevos.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una empresa de trasteros de alquiler quiere ofrecer un mes gratis a quien esté a punto de irse. Un becario ha hecho el modelo. Primero daba un error. "Lo arreglé cambiando un par de nombres", dice, "y ahora acierta el **100 %**". Tú tienes la versión del error. (Datos inventados.)',
      enunciado: 'Hay **dos** fallos.\n• El primero da un mensaje: ¿en qué orden devuelve los trozos `train_test_split`? (Si ves también un aviso en inglés sobre "regression", no le hagas caso: sale por el mismo fallo.)\n• El segundo no avisa. Cuando arregles el primero saldrá un 100 %. ¿Con qué clientes lo estás examinando?\nCorrígelo para que `acierto` diga lo que pasará con clientes **nuevos**.',
      archivos: ['trasteros.csv'],
      codigoConError: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

trasteros = pd.read_csv("trasteros.csv")
y = trasteros["se_va"]
X = trasteros.drop("se_va", axis=1)
X_train, y_train, X_test, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(random_state=42)
modelo.fit(X_train, y_train)

predicciones = modelo.predict(X_train)
acierto = round(accuracy_score(y_train, predicciones) * 100, 1)
print("Acierta:", acierto, "%")
print("Diciendo siempre que no:", round((y_test == "No").mean() * 100, 1), "%")`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

trasteros = pd.read_csv("trasteros.csv")
y = trasteros["se_va"]
X = trasteros.drop("se_va", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(random_state=42)
modelo.fit(X_train, y_train)

predicciones = modelo.predict(X_test)
acierto = round(accuracy_score(y_test, predicciones) * 100, 1)
print("Acierta:", acierto, "%")
print("Diciendo siempre que no:", round((y_test == "No").mean() * 100, 1), "%")`,
      salida: `Acierta: 76.7 %
Diciendo siempre que no: 70.0 %`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

trasteros = pd.read_csv("trasteros.csv")
y = trasteros["se_va"]
X = trasteros.drop("se_va", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(random_state=42)
modelo.fit(X_train, y_train)
acierto = round(modelo.score(X_test, y_test) * 100, 1)
print("Acierta:", acierto, "%")
print("Diciendo siempre que no:", round((y_test == "No").mean() * 100, 1), "%")`,
      ],
      pruebas: [
        ["acierto != 100", 'Ya no da error, pero lo examinas con los **mismos** clientes con los que ha aprendido, y de esos se acuerda. Predice con `X_test` y compara con `y_test`.'],
        ["not hasattr(y_train, 'columns') and list(X_test.columns) == ['meses', 'metros', 'visitas', 'avisos_pago']", 'Los trozos siguen cambiados de nombre. El orden es `X_train, X_test, y_train, y_test`: primero las dos `X`.'],
        ["len(y_test) == 60 and len(y_train) == 240", 'Se aprende con 240 clientes y se examina con 60: no cambies el `train_size`.'],
        ["acierto == 76.7", '`acierto` tendría que valer 76.7: lo que dice el modelo sobre `X_test`, comparado con `y_test`.'],
      ],
      pistas: [
        'El mensaje dice que hay 240 filas y 60 respuestas. ¿Qué variable tendría que tener 240 y tiene 60? Para el segundo, busca en qué línea se predice, y con qué datos.',
        'Uno: `X_train, X_test, y_train, y_test = train_test_split(…)`. Dos: `modelo.predict(X_test)` y `accuracy_score(y_test, predicciones)`.',
      ],
      explicacion: [
        ['X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)', 'Da los trozos siempre en este orden, los llames como los llames. Con los nombres cambiados, `y_train` era en realidad la `X` del examen.'],
        ['predicciones = modelo.predict(X_test)', '60 clientes que el modelo no ha visto.'],
        ['acierto = round(accuracy_score(y_test, predicciones) * 100, 1)', 'Los dos trozos tienen que ser de **test**: `X_test` para predecir y `y_test` para corregir.'],
      ],
      errores: [
        'Presentar el 100 %. Con clientes nuevos es un **76,7 %**, y decir a todo que no ya acierta un 70 %. Son menos de 7 puntos: casi no aporta.',
        'Arreglar un error "cambiando nombres" hasta que desaparece. Que un programa no se queje no quiere decir que haga lo que tú crees.',
        'Parar aquí. Este árbol crece sin límite: con `max_depth=2` acierta un **81,7 %**, y es más fácil de explicar.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una comercializadora de luz quiere saber qué clientes se irán a la competencia. El archivo lo montó alguien pegando dos listas: primero, las bajas del año; debajo, los que siguen. Después **numeró las filas**. (Datos inventados.)',
      enunciado: 'Hay **dos** fallos en cómo se prepara la `X`.\n• El primero da un mensaje: hay una columna que el modelo no sabe leer. No la tires, que es importante.\n• El segundo sale al arreglar el primero: un acierto perfecto. Mira qué columna es **la que más pesa**, y piensa en cómo se montó el archivo.\nCorrígelo sin tocar el árbol ni el reparto.',
      archivos: ['clientes_luz.csv'],
      codigoConError: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

clientes = pd.read_csv("clientes_luz.csv")
y = clientes["se_va"]
X = clientes.drop("se_va", axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)

acierto = round(accuracy_score(y_test, modelo.predict(X_test)) * 100, 1)
importancia = pd.Series(modelo.feature_importances_, index=X.columns)
print("Acierta:", acierto, "%")
print("Lo que más pesa:", importancia.idxmax())`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

clientes = pd.read_csv("clientes_luz.csv")
y = clientes["se_va"]
X = clientes.drop(["se_va", "cliente"], axis=1)
X = pd.get_dummies(X, dtype=int)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)

acierto = round(accuracy_score(y_test, modelo.predict(X_test)) * 100, 1)
importancia = pd.Series(modelo.feature_importances_, index=X.columns)
print("Acierta:", acierto, "%")
print("Lo que más pesa:", importancia.idxmax())`,
      salida: `Acierta: 85.0 %
Lo que más pesa: reclamaciones`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

clientes = pd.read_csv("clientes_luz.csv")
clientes["contrato"] = clientes["contrato"].map({"Libre": 0, "Permanencia": 1})
y = clientes["se_va"]
X = clientes[["contrato", "consumo_kwh", "reclamaciones"]]
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)
acierto = round(accuracy_score(y_test, modelo.predict(X_test)) * 100, 1)
importancia = pd.Series(modelo.feature_importances_, index=X.columns)
print("Acierta:", acierto, "%")
print("Lo que más pesa:", importancia.idxmax())`,
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

clientes = pd.read_csv("clientes_luz.csv")
y = clientes["se_va"]
X = pd.get_dummies(clientes.drop(columns=["se_va", "cliente"]), columns=["contrato"], drop_first=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)
acierto = round(accuracy_score(y_test, modelo.predict(X_test)) * 100, 1)
importancia = pd.Series(modelo.feature_importances_, index=X.columns)
print("Acierta:", acierto, "%")
print("Lo que más pesa:", importancia.idxmax())`,
      ],
      pruebas: [
        ["'se_va' not in X.columns and not any(str(c).startswith('se_va') for c in X.columns)", 'Lo que quieres adivinar está dentro de la `X`. Quítalo antes de usar `get_dummies`.'],
        ["any('contrato' in str(c) for c in X.columns)", 'Has quitado el `contrato`, y es de lo que más pesa. Conviértelo en números: `X = pd.get_dummies(X, dtype=int)`.'],
        ["'cliente' not in X.columns", 'Ya funciona, y acierta el 100 % porque mira el **número de cliente**: las bajas son las primeras filas. Un cliente nuevo no tendrá ese orden. Quita también esa columna.'],
        ["'consumo_kwh' in X.columns and 'reclamaciones' in X.columns", 'Solo sobra el código del cliente: deja el consumo y las reclamaciones.'],
        ["acierto == 85", '`acierto` tendría que valer 85. No cambies el árbol (`max_depth=3`, `random_state=42`) ni el reparto.'],
      ],
      pistas: [
        'El mensaje enseña un valor de la columna que no entiende. ¿Qué hacías con las categorías antes de un modelo? Para el segundo: si las bajas son las filas 1 a 137, ¿qué pregunta le basta al árbol?',
        'Uno: `X = pd.get_dummies(X, dtype=int)`, antes del reparto. Dos: quita también el código, `clientes.drop(["se_va", "cliente"], axis=1)`.',
      ],
      explicacion: [
        ['X = clientes.drop(["se_va", "cliente"], axis=1)', 'Fuera la respuesta y fuera el código. Un número de fila no explica por qué se va nadie.'],
        ['X = pd.get_dummies(X, dtype=int)', '`contrato` se convierte en dos columnas de 0 y 1. Las de números se quedan igual.'],
        ['importancia = pd.Series(modelo.feature_importances_, index=X.columns)', 'Con los nombres en el índice, `idxmax()` dice **qué** columna pesa más, y no su posición.'],
      ],
      errores: [
        'Quedarte con el 100 %. El árbol solo preguntaba si el número de cliente era de los primeros. Al arreglarlo baja al **85 %**, y ahora sí sirve. Un arreglo que baja la nota puede ser el bueno.',
        'Creer que un código es inofensivo porque "no dice nada". Los números suelen esconder un **orden**: fecha de alta, oficina, o cómo se pegaron dos listas.',
        'No mirar la importancia. Es la forma más rápida de pillar una trampa: si manda una columna que no tiene sentido, para.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un hospital toma muestras de bultos de mama y saca **30 medidas** de los núcleos de las células con un microscopio. Quiere un programa que ordene las muestras, para que el equipo médico mire antes las más preocupantes. Y te hacen otra pregunta: ¿bastaría con una sola medida? (Datos reales y anónimos de 569 muestras. Es un ejercicio: ningún modelo así sustituye un diagnóstico.)',
      enunciado: 'En `cancer_mama.csv`, `diagnostico` es `"M"` (maligno) o `"B"` (benigno), e `id` es el código de la muestra. Las demás son medidas: `radio_media`, `textura_peor`…\n• Prepara la `X` y la `y`, y reparte: 80 %, `random_state=42`.\n• Crea la función `fallos(modelo)`. Entrena el modelo que recibe y **devuelve** dos números del examen: los malignos que se le **escapan** (dice que son benignos) y las **falsas alarmas**.\n• Entrena un árbol **sin límite** de preguntas y otro de **una** (los dos, con `random_state=42`). Guarda sus fallos en `escapan` y `alarmas`, y en `escapan_1` y `alarmas_1`.\n• Guarda en `acierto` el porcentaje de aciertos del árbol sin límite, con un decimal, y en `clave`, la medida que más pesa en él.\nMuéstralo como en la salida.',
      archivos: ['cancer_mama.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

muestras = pd.read_csv("cancer_mama.csv")
`,
      salida: `Muestras y columnas: (569, 32)
Árbol completo: 94.7 % de aciertos
Malignos que se escapan: 3 de 43 · Falsas alarmas: 3
Lo que más pesa: puntos_concavos_media
Con una sola pregunta: 4 se escapan · 8 falsas alarmas`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score

muestras = pd.read_csv("cancer_mama.csv")
print("Muestras y columnas:", muestras.shape)

y = muestras["diagnostico"]
X = muestras.drop(["id", "diagnostico"], axis=1)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)

def fallos(modelo):
    """Entrena el modelo y cuenta sus dos tipos de fallo."""
    modelo.fit(X_train, y_train)
    predicciones = modelo.predict(X_test)
    escapan = ((y_test == "M") & (predicciones == "B")).sum()
    alarmas = ((y_test == "B") & (predicciones == "M")).sum()
    return escapan, alarmas

completo = DecisionTreeClassifier(random_state=42)
escapan, alarmas = fallos(completo)
acierto = round(accuracy_score(y_test, completo.predict(X_test)) * 100, 1)
importancia = pd.Series(completo.feature_importances_, index=X.columns)
clave = importancia.idxmax()
print("Árbol completo:", acierto, "% de aciertos")
print("Malignos que se escapan:", escapan, "de", (y_test == "M").sum(), "· Falsas alarmas:", alarmas)
print("Lo que más pesa:", clave)

escapan_1, alarmas_1 = fallos(DecisionTreeClassifier(max_depth=1, random_state=42))
print("Con una sola pregunta:", escapan_1, "se escapan ·", alarmas_1, "falsas alarmas")`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, confusion_matrix

muestras = pd.read_csv("cancer_mama.csv")
print(f"Muestras y columnas: {muestras.shape}")
X = muestras.drop(columns=["id", "diagnostico"])
X_train, X_test, y_train, y_test = train_test_split(X, muestras["diagnostico"], test_size=0.2, random_state=42)
def fallos(modelo):
    modelo.fit(X_train, y_train)
    matriz = confusion_matrix(y_test, modelo.predict(X_test))
    return matriz[1, 0], matriz[0, 1]
arbol = DecisionTreeClassifier(random_state=42)
uno = DecisionTreeClassifier(max_depth=1, random_state=42)
escapan, alarmas = fallos(arbol)
escapan_1, alarmas_1 = fallos(uno)
acierto = round(arbol.score(X_test, y_test) * 100, 1)
tabla = pd.DataFrame({"medida": X.columns, "peso": arbol.feature_importances_}).sort_values("peso", ascending=False)
clave = tabla["medida"].iloc[0]
print(f"Árbol completo: {acierto} % de aciertos")
print(f"Malignos que se escapan: {escapan} de {sum(y_test == 'M')} · Falsas alarmas: {alarmas}")
print(f"Lo que más pesa: {clave}")
print(f"Con una sola pregunta: {escapan_1} se escapan · {alarmas_1} falsas alarmas")`,
      ],
      pruebas: [
        ["'diagnostico' not in X_test.columns", '`diagnostico` sigue dentro de la `X`, y es lo que hay que adivinar. Quítalo con `drop`.'],
        ["'id' not in X_test.columns", 'El `id` es el código de la muestra: no dice nada de las células. Quítalo también de la `X`.'],
        ["X_test.shape == (114, 30)", 'En el examen tendría que haber 114 muestras con 30 medidas: `train_size=0.8` y `random_state=42`.'],
        ["len(fallos(DecisionTreeClassifier(max_depth=2, random_state=42))) == 2", '`fallos` tendría que devolver dos números en el mismo `return`: `return escapan, alarmas`.'],
        ["[int(v) for v in fallos(DecisionTreeClassifier(max_depth=2, random_state=42))] != [2, 6]", 'Los dos números salen al revés. Primero los **malignos** (`y_test == "M"`) que el modelo da por benignos, y después las falsas alarmas.'],
        ["[int(v) for v in fallos(DecisionTreeClassifier(max_depth=2, random_state=42))] == [6, 2]", 'Con un árbol de 2 preguntas, `fallos` tendría que dar 6 y 2. Entrena **el modelo que recibe** con `X_train` y `y_train`, y cuenta con `y_test`: `((y_test == "M") & (predicciones == "B")).sum()`.'],
        ["int(escapan) == 3 and int(alarmas) == 3", '`escapan` y `alarmas` tendrían que valer 3 y 3: `fallos(DecisionTreeClassifier(random_state=42))`, sin `max_depth`.'],
        ["acierto != 100", 'Pones la nota con los datos de **entrenar**. Predice con `X_test` y compara con `y_test`.'],
        ["acierto == 94.7", '`acierto` tendría que valer 94.7: el porcentaje de aciertos del árbol **sin límite** en el examen.'],
        ["clave == 'puntos_concavos_media'", '`clave` tendría que ser el **nombre** de la medida que más pesa: junta `X.columns` con `feature_importances_` y busca el máximo.'],
        ["int(escapan_1) == 4 and int(alarmas_1) == 8", '`escapan_1` y `alarmas_1` tendrían que valer 4 y 8: los de un árbol con `max_depth=1` y `random_state=42`.'],
      ],
      pistas: [
        'Los pasos son los de siempre. Lo nuevo es que la función recibe el **modelo** ya creado: dentro lo entrenas, lo examinas y cuentas los dos fallos por separado. Son dos condiciones a la vez, una para cada tipo.',
        '`((y_test == "M") & (predicciones == "B")).sum()` son los que se escapan. La medida: `pd.Series(completo.feature_importances_, index=X.columns).idxmax()`. Y para la última línea, `fallos(DecisionTreeClassifier(max_depth=1, random_state=42))`.',
      ],
      explicacion: [
        ['X = muestras.drop(["id", "diagnostico"], axis=1)', 'Quedan las 30 medidas. Fuera el código y la respuesta.'],
        ['def fallos(modelo):', 'Una función puede recibir un modelo igual que recibe un número. Así sirve para los dos árboles, y para los que vengan.'],
        ['    escapan = ((y_test == "M") & (predicciones == "B")).sum()', 'El fallo grave: alguien con un tumor maligno que se va a casa tranquilo.'],
        ['clave = importancia.idxmax()', 'Con los nombres en el índice, da el nombre de la medida: los puntos cóncavos, los "bocados" que tiene el borde de los núcleos.'],
      ],
      errores: [
        'Celebrar el 94,7 %. Lo que hay que contar es que **3 de 43** malignos salen como benignos. Aquí ese fallo pesa muchísimo más que una falsa alarma, que es repetir una prueba.',
        'Contestar que "con una medida basta". Se escapa 1 más y las falsas alarmas pasan de 3 a 8. Sorprende lo bien que va con una sola pregunta, pero esa decisión es del equipo médico, con esos cuatro números delante.',
        'Tomar los números como exactos. El examen son 114 muestras: con otro reparto cambiarían algo. Haría falta probarlo con más pacientes y en otros hospitales.',
        'Usarlo para decidir solo. Sirve para **ordenar la cola**: que alguien mire antes las sospechosas, y que las mire todas.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Un operador de internet pierde a casi 1 de cada 4 clientes al año. Marketing tiene una oferta que cuesta **30 €** por cliente. De los que se iban a ir y la reciben, se queda **la mitad**, y cada uno que se queda vale **240 €**. Proponen mandarla a los 300 clientes de este mes "y así no se escapa nadie". (Datos inventados.)',
      enunciado: 'En `clientes_internet.csv` están los clientes del año pasado, con `se_fue`. En `clientes_hoy.csv`, los de este mes: las mismas columnas, sin `se_fue`, porque **aún no se sabe**.\n• Entrena un árbol (`max_depth=4`) con los del año pasado. `contrato` es texto, y `cliente`, un código. Reparto del 80 %, y `random_state=42` en los dos sitios.\n• Guarda en `precision` su precisión en el examen para `"Sí"`.\n• Guarda en `avisados` la **lista** de códigos de los clientes de hoy que se irán, según el modelo.\n• Crea la función `ganancia(ofertas, parte)`: **devuelve** los euros que deja mandar esas ofertas si se iba a ir esa `parte` (de 0 a 1) de quienes las reciben.\n• Guarda en `con_modelo` la ganancia de avisar solo a esos (la `parte` es la `precision`), y en `a_todos`, la de mandársela a los 300 (la `parte` es la de los que se fueron el año pasado).\nMuéstralo como en la salida.',
      archivos: ['clientes_internet.csv', 'clientes_hoy.csv'],
      codigoInicial: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import precision_score

antes = pd.read_csv("clientes_internet.csv")
hoy = pd.read_csv("clientes_hoy.csv")
`,
      salida: `De cada 100 avisos, se van: 75
Clientes con oferta: 49 de 300
Los primeros: ['C2001', 'C2005', 'C2007']
Ganancia con el modelo: 2940 €
Ganancia con oferta para todos: -640 €`,
      solucion: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import precision_score

antes = pd.read_csv("clientes_internet.csv")
hoy = pd.read_csv("clientes_hoy.csv")

y = antes["se_fue"]
X = pd.get_dummies(antes.drop(["cliente", "se_fue"], axis=1), dtype=int)
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=4, random_state=42)
modelo.fit(X_train, y_train)
precision = precision_score(y_test, modelo.predict(X_test), pos_label="Sí")
print("De cada 100 avisos, se van:", round(precision * 100))

X_hoy = pd.get_dummies(hoy.drop("cliente", axis=1), dtype=int)
avisados = list(hoy[modelo.predict(X_hoy) == "Sí"]["cliente"])
print("Clientes con oferta:", len(avisados), "de", len(hoy))
print("Los primeros:", avisados[0:3])

def ganancia(ofertas, parte):
    """Lo que valen los que se quedan menos lo que cuestan las ofertas."""
    se_quedan = ofertas * parte * 0.5
    return se_quedan * 240 - ofertas * 30

con_modelo = ganancia(len(avisados), precision)
a_todos = ganancia(len(hoy), (y == "Sí").mean())
print("Ganancia con el modelo:", round(con_modelo), "€")
print("Ganancia con oferta para todos:", round(a_todos), "€")`,
      tambienValen: [
        `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import precision_score, confusion_matrix

antes = pd.read_csv("clientes_internet.csv")
hoy = pd.read_csv("clientes_hoy.csv")
def preparar(tabla):
    nueva = tabla[["meses", "contrato", "averias", "precio"]].copy()
    nueva["contrato"] = nueva["contrato"].map({"Anual": 1, "Mensual": 0})
    return nueva
X_train, X_test, y_train, y_test = train_test_split(preparar(antes), antes["se_fue"], train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=4, random_state=42).fit(X_train, y_train)
matriz = confusion_matrix(y_test, modelo.predict(X_test))
precision = matriz[1, 1] / (matriz[1, 1] + matriz[0, 1])
print(f"De cada 100 avisos, se van: {precision * 100:.0f}")
hoy["prediccion"] = modelo.predict(preparar(hoy))
avisados = hoy[hoy["prediccion"] == "Sí"]["cliente"].tolist()
print(f"Clientes con oferta: {len(avisados)} de {len(hoy)}")
print(f"Los primeros: {avisados[:3]}")
def ganancia(ofertas, parte):
    return ofertas * (parte * 120 - 30)
con_modelo = ganancia(len(avisados), precision)
a_todos = ganancia(300, antes["se_fue"].value_counts(normalize=True)["Sí"])
print(f"Ganancia con el modelo: {con_modelo:.0f} €")
print(f"Ganancia con oferta para todos: {a_todos:.0f} €")`,
      ],
      pruebas: [
        ["not 1 < float(precision) <= 100", '`precision` va de 0 a 1: el porcentaje se calcula solo al mostrarlo. Así la puedes usar en `ganancia`.'],
        ["round(float(precision), 2) != 0.64", 'Eso es el **recall**: de los que se van, a cuántos pilla. Se pide la precisión: de los avisados, cuántos se van. Y primero lo real: `precision_score(y_test, …)`.'],
        ["round(float(precision), 2) == 0.75", '`precision` tendría que valer 0.75: `precision_score(y_test, modelo.predict(X_test), pos_label="Sí")`. Revisa que la `X` no lleve ni `cliente` ni `se_fue`, el árbol (`max_depth=4`, `random_state=42`) y el reparto.'],
        ["not hasattr(avisados, 'columns')", '`avisados` es una tabla. Quédate con la columna `cliente` y pásala a lista: `list(….["cliente"])`.'],
        ["all(str(c).startswith('C2') for c in avisados)", 'En `avisados` van los **códigos** de los clientes de hoy, como `C2001`: la columna `cliente` de `hoy`.'],
        ["len(avisados) != 251", 'Has guardado a los que **no** se van. Se pide avisar a los que el modelo dice `"Sí"`.'],
        ["len(avisados) == 49", '`avisados` tendría que tener 49 clientes: los de `hoy` a los que el modelo dice `"Sí"`. Prepara `hoy` igual que la `X`, con `get_dummies` y sin `cliente`.'],
        ["round(float(ganancia(10, 1))) != 2100", 'Falta la mitad: de los que se iban a ir y reciben la oferta, se queda **uno de cada dos**. Multiplica por 0.5.'],
        ["round(float(ganancia(100, 0))) == -3000", 'Si nadie se iba a ir, 100 ofertas son 3.000 € perdidos. Se pagan **todas** las ofertas: resta `ofertas * 30`.'],
        ["round(float(ganancia(10, 1))) == 900", 'Con 10 ofertas a 10 que se iban, `ganancia` tendría que dar 900: se quedan 5, a 240 €, menos 10 ofertas de 30 €.'],
        ["round(float(con_modelo)) == 2940", '`con_modelo` tendría que valer 2940: `ganancia(len(avisados), precision)`.'],
        ["round(float(a_todos)) == -640", '`a_todos` tendría que valer -640: 300 ofertas, y la `parte` es la de `"Sí"` en `se_fue` del año pasado, de 0 a 1.'],
      ],
      pistas: [
        'Son dos mitades. Primero, el modelo de siempre con los datos del año pasado. Después, los de hoy: tienen que pasar por la **misma preparación** antes del `predict`. La ganancia es lo que valen los que se quedan menos lo que cuesta **cada** oferta.',
        '`X = pd.get_dummies(antes.drop(["cliente", "se_fue"], axis=1), dtype=int)` y lo mismo con `hoy`. Los avisados: `list(hoy[modelo.predict(X_hoy) == "Sí"]["cliente"])`. La ganancia: `ofertas * parte * 0.5 * 240 - ofertas * 30`.',
      ],
      explicacion: [
        ['X = pd.get_dummies(antes.drop(["cliente", "se_fue"], axis=1), dtype=int)', 'Fuera el código y la respuesta, y el contrato a 0 y 1. Todo en una línea.'],
        ['precision = precision_score(y_test, modelo.predict(X_test), pos_label="Sí")', '`pos_label` dice cuál es el caso que buscas. De 36 avisos del examen, 27 eran de verdad.'],
        ['X_hoy = pd.get_dummies(hoy.drop("cliente", axis=1), dtype=int)', 'La misma preparación, para que salgan las mismas columnas y en el mismo orden.'],
        ['avisados = list(hoy[modelo.predict(X_hoy) == "Sí"]["cliente"])', 'El modelo contesta en el orden de las filas, así que su respuesta sirve de **filtro**.'],
        ['    return se_quedan * 240 - ofertas * 30', 'Ganas con los que se quedan y pagas todas las ofertas, también las de quien no pensaba irse.'],
      ],
      errores: [
        'Mandársela a todos. Suena generoso y **pierde 640 €**: 3 de cada 4 ofertas van a gente que se iba a quedar igual. El mismo descuento, bien dirigido, deja 2.940 €.',
        'Decir que el modelo encuentra a todos los que se van. En el examen pilla 27 de 42: el resto se irá sin oferta. Es el precio de no malgastar.',
        'Dar los 2.940 € por seguros. Suponen que este año será como el pasado y que la oferta convence a la mitad. Guarda a unos pocos avisados **sin** oferta: comparándolos sabrás si funciona.',
        'Olvidarte del modelo después. La gente cambia, y la competencia también: vuelve a examinarlo cada pocos meses con los que se hayan ido de verdad.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`y` = lo que quieres adivinar. `X` = lo que **sabes antes**: sin la respuesta, sin códigos y sin columnas del futuro.',
      'Solo números en la `X`: `pd.get_dummies(X, dtype=int)`.',
      'Orden: `X_train, X_test, y_train, y_test`. Primero las dos `X`.',
      '`fit(X_train, y_train)` aprende. `predict(X_test)` contesta. Se corrige con `y_test`.',
      'Compara siempre con decir **lo más frecuente**. Y mira el recall de lo que te importa en `classification_report`.',
      'Mucho en train y poco en test: **memoriza**. Baja el `max_depth`.',
      'Un **100 %** no se celebra: se investiga. Mira `feature_importances_`.',
      'Con casos nuevos, las mismas columnas, en el mismo orden y con la misma preparación.',
    ],
    codigo: `import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import classification_report

df = pd.DataFrame({
    "cliente": range(1, 41),
    "meses": [2, 30, 5, 24, 3, 40, 8, 18, 1, 36] * 4,
    "zona": ["Sur", "Sur", "Norte", "Norte"] * 10,
    "baja": ["Sí", "No"] * 15 + ["No", "No", "Sí", "No", "Sí", "Sí", "Sí", "No", "Sí", "No"]
})

# 1. Qué adivino y con qué
y = df["baja"]
X = pd.get_dummies(df.drop(["cliente", "baja"], axis=1), dtype=int)

# 2. Repartir, 3. entrenar y 4. predecir
X_train, X_test, y_train, y_test = train_test_split(X, y, train_size=0.8, random_state=42)
modelo = DecisionTreeClassifier(max_depth=3, random_state=42)
modelo.fit(X_train, y_train)
predicciones = modelo.predict(X_test)

# 5. Corregir, y mirar qué ha pesado
print(classification_report(y_test, predicciones))
print(pd.Series(modelo.feature_importances_, index=X.columns))`,
  },

  test: [
    {
      pregunta: 'Quieres saber, al **enviar** una factura, si el cliente la pagará tarde. ¿Qué columna no puede estar en la `X`?',
      opciones: [
        'Los días que tardó en pagarla',
        'El importe de la factura',
        'Cuántas facturas pagó tarde el año pasado',
        'El sector del cliente',
      ],
      correcta: 0,
      explicacion: 'Al enviarla todavía no se sabe: es la respuesta con otro nombre. Lo que hizo el **año pasado** sí se sabe, y suele ser de lo que más ayuda.',
    },
    {
      pregunta: 'Lo que pasó de verdad y lo que dijo el modelo. ¿Qué se muestra?',
      codigoPregunta: `from sklearn.metrics import accuracy_score

y_test = ["No", "Sí", "No", "No", "Sí"]
predicciones = ["No", "No", "No", "Sí", "Sí"]
print(accuracy_score(y_test, predicciones))`,
      opciones: ['`0.6`', '`0.4`', '`0.5`', '`3`'],
      correcta: 0,
      explicacion: 'Coinciden la primera, la tercera y la quinta: 3 de 5, un **0,6**. Y no hacía falta modelo: decir siempre "No" también acierta 3 de 5.',
    },
    {
      pregunta: 'Un árbol acierta el **99 %** con los datos de entrenar y el **71 %** en el examen. ¿Qué pasa y qué haces?',
      opciones: [
        'Ha memorizado: limito las preguntas con `max_depth` y vuelvo a mirar las dos notas',
        'Va muy bien: la nota media es del 85 %',
        'El examen era difícil: lo repito con los datos de entrenar',
        'Le faltan preguntas: quito el `max_depth` para que crezca más',
      ],
      correcta: 0,
      explicacion: 'Una distancia tan grande entre las dos notas es **sobreajuste**. La que vale es el 71 %. Un árbol más pequeño aprende el patrón, y no los detalles de cada caso.',
    },
    {
      pregunta: 'En un `classification_report` sobre bajas de clientes, la fila `Sí` tiene precisión 0,80 y recall 0,40. ¿Cómo se lo cuentas a Marketing?',
      opciones: [
        'De cada 10 avisados, 8 se van. Pero de cada 10 que se van, solo avisamos de 4',
        'El modelo acierta el 80 % de las veces',
        'De cada 10 que se van, avisamos de 8. Y de cada 10 avisos, 4 son buenos',
        'El modelo falla el 60 % de las veces',
      ],
      correcta: 0,
      explicacion: 'La **precisión** habla de los avisos: te puedes fiar. El **recall** habla de los que se van: se escapan 6 de cada 10. Ninguna de las dos es "el porcentaje de aciertos".',
    },
    {
      pregunta: 'En un modelo de bajas, la columna más importante es `llamadas_a_soporte`. El jefe propone cerrar el teléfono de soporte. ¿Qué le dices?',
      opciones: [
        'Que la importancia dice qué mira el modelo, no qué causa las bajas: llaman porque ya tienen un problema',
        'Que adelante: es la columna que más pesa',
        'Que espere a tener una importancia de más de 0,9',
        'Que quite esa columna del modelo, y así dejará de influir',
      ],
      correcta: 0,
      explicacion: 'La llamada es la **señal**, no el motivo. Sin teléfono, el problema sigue ahí y además no te enteras. Para saber qué lo causa hay que escuchar esas llamadas, o hacer una prueba.',
    },
  ],
};
