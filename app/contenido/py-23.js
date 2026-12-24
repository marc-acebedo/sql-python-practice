// Tema PY-23 · EDA: datos desbalanceados
// Las métricas salen de `sklearn.metrics`. La librería habitual para balancear (`imblearn`) no existe en el navegador:
// aquí se hace lo mismo con `sample` y `concat` de pandas.
// fraude_tarjeta.csv son datos reales (ODbL); el resto, inventados (py notas/hacer_datos_py23.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'sklearn'],

  paraQue: 'Un proveedor te vende un detector de fraude que "acierta el 98 %". Suena genial, hasta que miras los datos: solo el 2 % de los pagos son fraude. Un programa que diga siempre "todo bien" **también** acierta el 98 %, y no pilla ni uno. Con el fraude, las averías o los clientes que se van pasa siempre lo mismo: lo que te importa es lo raro. Aquí aprendes a medirlo bien y a preparar los datos para que un modelo lo aprenda.',

  explicacion: {
    bullets: [
      'Datos **desbalanceados**: hay muchísimos casos de un tipo (la clase **mayoritaria**) y muy pocos del otro (la **minoritaria**). Casi siempre te interesa el raro.',
      'La **accuracy** es el porcentaje de aciertos. Con datos desbalanceados engaña: decir siempre "no" ya acierta casi todo.',
      'Un aviso puede ser bueno (**verdadero positivo**, VP) o una **falsa alarma** (falso positivo, FP). Y un caso raro sin aviso **se escapa** (falso negativo, FN). El resto son los normales sin aviso (VN).',
      '**Precisión**: de los que has avisado, cuántos eran de verdad. **Recall**: de los que había de verdad, cuántos has pillado.',
      'Las dos tiran en direcciones contrarias: si avisas más, pillas más y molestas más. Cuál pesa más depende de lo que cuesta cada error.',
      'Para que un modelo aprenda el caso raro se **balancean** los datos: se quitan normales (**undersampling**) o se copian raros (**oversampling**).',
      'Se balancea solo lo que usa el modelo para **aprender**. El examen se hace con las proporciones de verdad.',
      'Para contar cómo va el negocio (medias, porcentajes), usa siempre la tabla **original**, nunca la balanceada.',
    ],
    sintaxis: [
      { codigo: 'df["fraude"].value_counts(normalize=True)', nota: 'Lo primero: cuánto hay de cada clase, en tanto por uno.' },
      { codigo: 'from sklearn.metrics import confusion_matrix, precision_score, recall_score', nota: 'Las métricas están en `sklearn.metrics`. También `accuracy_score`, `f1_score` y `roc_auc_score`.' },
      { codigo: 'confusion_matrix(y_true, y_pred)', nota: 'Las cuatro casillas. **Primero lo real** y después lo predicho, en todas las métricas.' },
      { codigo: 'precision_score(y_true, y_pred, zero_division=0)', nota: 'El caso raro tiene que ser el **1**. `zero_division=0` pone un 0 si no hay ningún aviso; sin él, en Colab sale una advertencia.' },
      { codigo: 'normales.sample(n=len(raros), random_state=0)', nota: '**Undersampling**: `sample` coge filas al azar, sin repetir. `random_state` hace que salgan siempre las mismas.' },
      { codigo: 'raros.sample(n=len(normales), replace=True, random_state=0)', nota: '**Oversampling**: con `replace=True`, una fila puede salir varias veces.' },
      { codigo: 'pd.concat([raros, menos_normales], ignore_index=True)', nota: 'Junta los dos grupos en una tabla.' },
      { codigo: 'RandomUnderSampler(random_state=0).fit_resample(X, y)', nota: 'Lo mismo con `imblearn`, la librería habitual. **Solo en Colab**. Para copiar, `RandomOverSampler`.' },
    ],
    operadoresTitulo: 'Qué es cada cosa y cuándo la quieres',
    operadoresColumnas: ['Nombre', 'Qué es', 'Cuándo'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Accuracy', significa: 'Aciertos entre el total', ejemplo: 'Clases parecidas' },
      { op: 'Precisión', significa: '`VP / (VP + FP)`: avisos que eran de verdad', ejemplo: 'Una falsa alarma sale cara' },
      { op: 'Recall', significa: '`VP / (VP + FN)`: casos de verdad que has pillado', ejemplo: 'Lo caro es que se escape' },
      { op: 'F1', significa: 'Junta precisión y recall. Solo es alto si lo son **las dos**', ejemplo: 'Resumir en un número' },
      { op: 'AUC-ROC', significa: 'Lo bien que ordena de menos a más riesgo. **0,5** es el azar y **1**, perfecto', ejemplo: 'Comparar modelos' },
      { op: 'Undersampling', significa: 'Quita normales al azar', ejemplo: 'Te sobran datos' },
      { op: 'Oversampling', significa: 'Copia casos raros', ejemplo: 'Hay muy pocos raros' },
      { op: 'SMOTE', significa: 'Inventa casos raros **a medio camino** entre dos de verdad. Está en `imblearn`', ejemplo: 'En Colab' },
    ],
    ejemplos: [
      {
        titulo: 'Un 95 % de aciertos que no sirve para nada',
        codigo: `import pandas as pd
from sklearn.metrics import accuracy_score, recall_score

pagos = pd.DataFrame({"fraude": [1] * 50 + [0] * 950})
print(pagos["fraude"].value_counts())
print("Fraude:", pagos["fraude"].mean() * 100, "%")

# Un "modelo" que siempre dice que todo va bien
pagos["prediccion"] = 0
print("Accuracy:", accuracy_score(pagos["fraude"], pagos["prediccion"]))
print("Recall:", recall_score(pagos["fraude"], pagos["prediccion"]))`,
        comentarios: [
          'Con ceros y unos, `mean()` da directamente la parte de unos: un 5 % de fraude.',
          'El modelo no mira nada, y su accuracy es de **0,95**. Acierta los 950 normales y falla los 50 que importaban.',
          'El recall lo descubre: **0**. No ha pillado ni un fraude.',
          'A este "modelo vago" se le llama **dummy**. Úsalo de listón: si uno de verdad no lo supera, no aporta nada.',
        ],
        minireto: {
          pregunta: 'Cambia los números a `[1] * 5 + [0] * 995`. ¿Qué accuracy tiene ahora el mismo modelo vago?',
          respuesta: '**0,995**. Cuanto más raro es lo que buscas, más parece que acierta, y sigue sin pillar nada.',
        },
      },
      {
        titulo: 'Las cuatro casillas y sus métricas',
        codigo: `import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix

# 1 es lo que buscas: un pago con fraude
y_true = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0]
y_pred = [0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0]

print("Matriz de confusión:")
print(confusion_matrix(y_true, y_pred))
# La misma tabla, con nombres
print(pd.crosstab(pd.Series(y_true, name="real"), pd.Series(y_pred, name="aviso")))

print("Accuracy:", accuracy_score(y_true, y_pred))
print("Precisión:", precision_score(y_true, y_pred))
print("Recall:", recall_score(y_true, y_pred))
print("F1-Score:", round(f1_score(y_true, y_pred), 2))`,
        comentarios: [
          'En la matriz, cada **fila** es lo que pasó de verdad y cada **columna**, lo que dijo el modelo. Arriba, los normales: 13 sin aviso y 3 falsas alarmas. Abajo, los fraudes: 2 se escapan y 2 se pillan.',
          '**Precisión**: hay 5 avisos (3 + 2) y 2 eran de verdad. 2 / 5 = 0,4.',
          '**Recall**: hay 4 fraudes (2 + 2) y se pillan 2. 2 / 4 = 0,5.',
          'La accuracy dice 0,75. Aquí, no avisar nunca acertaría 16 de 20: **0,8**.',
        ],
        minireto: {
          pregunta: 'Cambia `y_pred` por `[1] * 20`: avisar de todo. ¿Qué métrica sale perfecta, y cuál se hunde?',
          respuesta: 'El **recall** es 1: no se escapa ninguno. La **precisión** baja a 0,2: de 20 avisos, 16 son falsas alarmas. Por eso nunca se mira una sola.',
        },
      },
      {
        titulo: 'Por qué el F1 no es una media normal',
        codigo: `for precision, recall in [(0.5, 0.5), (1.0, 0.1), (0.1, 1.0)]:
    media = (precision + recall) / 2
    f1 = 2 * precision * recall / (precision + recall)
    print(precision, recall, "→ media:", round(media, 2), "· F1:", round(f1, 2))`,
        comentarios: [
          'Un modelo con precisión 1 y recall 0,1 solo pilla uno de cada diez. La media normal le da un 0,55, **mejor** que al equilibrado.',
          'El F1 le da un 0,18. Se queda cerca de la **peor** de las dos: no se puede tapar una mala con una buena.',
          'Se llama media **armónica**. No hace falta que la escribas: la calcula `f1_score`.',
        ],
        minireto: {
          pregunta: 'Añade a la lista la pareja `(0.9, 0.9)` y la pareja `(1.0, 0.8)`. ¿Cuál tiene mejor F1?',
          respuesta: '`(0.9, 0.9)`, con 0,9 frente a 0,89. La media es la misma en las dos, y gana la que está **equilibrada**.',
        },
      },
      {
        titulo: 'El umbral: a partir de qué riesgo avisas',
        codigo: `import pandas as pd
from sklearn.metrics import precision_score, recall_score, roc_auc_score

pedidos = pd.DataFrame({
    "riesgo": [95, 88, 81, 74, 66, 60, 57, 52, 49, 45, 38, 30, 21, 10],
    "fraude": [1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]
})

for umbral in [80, 60, 40]:
    aviso = (pedidos["riesgo"] >= umbral).astype(int)
    precision = precision_score(pedidos["fraude"], aviso)
    recall = recall_score(pedidos["fraude"], aviso)
    print("Desde", umbral, "→", aviso.sum(), "avisos · precisión", round(precision, 2), "· recall", recall)

print("AUC:", roc_auc_score(pedidos["fraude"], pedidos["riesgo"]))`,
        comentarios: [
          'Muchos modelos no dicen sí o no, sino una **nota de riesgo**. El corte lo pones tú.',
          'Al bajarlo de 80 a 40, el recall sube de 0,5 a **1** y la precisión baja de 0,67 a **0,4**. El modelo es el mismo: lo que cambia es tu decisión.',
          '`(… >= umbral)` da `True` y `False`; `.astype(int)` los pasa a 1 y 0.',
          'El **AUC** no depende del corte, así que recibe la nota y no el aviso. Un 0,8 quiere decir: si coges un fraude y un pedido normal al azar, 8 de cada 10 veces el fraude tiene más riesgo.',
        ],
        minireto: {
          pregunta: 'Cambia el riesgo del último fraude, el 45, por un 90. ¿Qué le pasa al AUC?',
          respuesta: 'Sube a **0,95**. Solo queda un fraude mal colocado, el de 66, que tiene por encima dos pedidos normales (81 y 74).',
        },
      },
      {
        titulo: 'La curva ROC, dibujada',
        codigo: `import matplotlib.pyplot as plt
from sklearn.metrics import roc_curve

riesgo = [95, 88, 81, 74, 66, 60, 57, 52, 49, 45, 38, 30, 21, 10]
fraude = [1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0]

falsas, pillados, umbrales = roc_curve(fraude, riesgo)
plt.figure(figsize=(5, 4))
plt.plot(falsas, pillados, marker="o", label="Modelo (AUC 0,8)")
plt.plot([0, 1], [0, 1], linestyle="--", color="gray", label="Al azar (AUC 0,5)")
plt.xlabel("Normales con falsa alarma")
plt.ylabel("Fraudes pillados (recall)")
plt.legend()
plt.show()`,
        comentarios: [
          'Cada punto es un umbral. Abajo a la izquierda no avisas de nadie; arriba a la derecha, de todos.',
          'Un buen modelo sube rápido: pilla muchos fraudes con pocas falsas alarmas. El **AUC** es el área que queda debajo de la línea.',
          'La raya gris es tirar una moneda.',
          'Ojo: el eje de abajo es una parte de **todos los normales**. Con datos muy desbalanceados, un 5 % parece poquísimo y son miles de falsas alarmas. Mira también la precisión.',
        ],
        minireto: {
          pregunta: 'Dale la vuelta al modelo: pon los riesgos de menor a mayor, `riesgo = riesgo[::-1]`, en una línea nueva antes de `roc_curve`. ¿Por dónde va ahora la línea?',
          respuesta: 'Por **debajo** de la gris. Un AUC de menos de 0,5 es peor que el azar, y suele querer decir que tienes la nota o el 0 y el 1 al revés.',
        },
      },
      {
        titulo: 'Undersampling: quitar normales al azar',
        codigo: `import pandas as pd

pagos = pd.DataFrame({
    "importe": range(1, 1001),
    "fraude": [1] * 100 + [0] * 900
})
fraudes = pagos[pagos["fraude"] == 1]
normales = pagos[pagos["fraude"] == 0]

# Tantos normales como fraudes hay
menos_normales = normales.sample(n=len(fraudes), random_state=0)
balanceado = pd.concat([fraudes, menos_normales], ignore_index=True)

print("Antes:", pagos["fraude"].value_counts().to_dict())
print("Después:", balanceado["fraude"].value_counts().to_dict())
print("Filas que se tiran:", len(pagos) - len(balanceado))`,
        comentarios: [
          'Tres pasos: separa los dos grupos, coge una muestra del **grande** y júntalos.',
          'La muestra es **al azar**. Con `head(100)` te llevarías los primeros, que pueden ser todos del mismo día.',
          'Es rápido, pero tiras 800 filas de información buena. Va bien cuando te sobran datos.',
          'Es lo mismo que hace `RandomUnderSampler` de `imblearn`.',
        ],
        minireto: {
          pregunta: 'No hace falta llegar al 50 %. Pide `n=len(fraudes) * 3`. ¿Qué parte de la tabla es fraude ahora?',
          respuesta: 'Un **25 %**: 100 fraudes y 300 normales. Es un término medio: el modelo ve bastantes raros y tiras menos datos.',
        },
      },
      {
        titulo: 'Oversampling: copiar los casos raros',
        codigo: `import pandas as pd

pagos = pd.DataFrame({
    "importe": range(1, 1001),
    "fraude": [1] * 100 + [0] * 900
})
fraudes = pagos[pagos["fraude"] == 1]
normales = pagos[pagos["fraude"] == 0]

mas_fraudes = fraudes.sample(n=len(normales), replace=True, random_state=0)
balanceado = pd.concat([normales, mas_fraudes], ignore_index=True)

print("Después:", balanceado["fraude"].value_counts().to_dict())
print("Fraudes distintos:", mas_fraudes["importe"].nunique())
print("El más repetido sale", mas_fraudes["importe"].value_counts().max(), "veces")`,
        comentarios: [
          '`replace=True` es "saca una bola, apúntala y vuelve a meterla en la bolsa": puede volver a salir.',
          'Hay 900 filas de fraude, pero siguen siendo los mismos **100** fraudes. No tienes más información: solo pesan más.',
          'El peligro: el modelo se aprende de memoria esos 100. Se llama **sobreajuste**: clava los que ha visto y falla con los nuevos.',
          '**SMOTE** intenta evitarlo: en vez de copiar, inventa casos parecidos. Entre un fraude de 40 € y otro de 60 €, crearía uno de 52 €, por ejemplo.',
        ],
        minireto: {
          pregunta: 'Quita `replace=True`. ¿Qué pasa?',
          respuesta: 'Da un **error**: pides 900 filas y solo hay 100. Sin permiso para repetir, no salen.',
        },
      },
      {
        titulo: 'Primero se separa y después se balancea',
        codigo: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": range(1, 1001),
    "baja": [1] * 100 + [0] * 900
})

# 1. Guarda un 30 % para examinar al modelo. No se toca más
test = clientes.sample(frac=0.3, random_state=0)
train = clientes.drop(test.index)

# 2. Balancea solo lo que queda para aprender
bajas = train[train["baja"] == 1]
siguen = train[train["baja"] == 0]
mas_bajas = bajas.sample(n=len(siguen), replace=True, random_state=0)
train = pd.concat([siguen, mas_bajas], ignore_index=True)

print("Aprende con:", round(train["baja"].mean() * 100), "% de bajas")
print("Se examina con:", round(test["baja"].mean() * 100), "% de bajas")
print("Clientes en los dos sitios:", test["cliente"].isin(train["cliente"]).sum())`,
        comentarios: [
          '`frac=0.3` coge el 30 % de las filas. `drop(test.index)` quita esas filas y deja las demás.',
          'Si copias **antes** de separar, el mismo cliente cae en los dos lados. El modelo se examina con preguntas que ya ha visto y saca una nota de mentira.',
          'El examen se queda con las bajas de verdad, en torno al 10 %. Es lo que se va a encontrar cuando lo uses.',
        ],
        minireto: {
          pregunta: '¿Y si balanceas también el `test`? Piensa en la precisión: ¿subirá o bajará?',
          respuesta: 'Sube, y **mucho**, sin que el modelo sea mejor. Al quitar clientes normales, quitas también casi todas las falsas alarmas. Lo verás en el último reto.',
        },
      },
    ],
    erroresTipicos: [
      'Presumir de accuracy sin decir cuánto acierta el que siempre dice lo mismo.',
      'Cambiar el orden: es `precision_score(real, predicho)`. Al revés no da error, pero la precisión y el recall salen **intercambiados**.',
      'Que el 1 sea el caso normal. Las métricas miran el **1**: saldrán altísimas y hablarán de lo que no te importa.',
      'Balancear antes de separar el test, o balancear el propio test. En los dos casos, la nota del modelo es de mentira.',
    ],
  },

  videos: [
    {
      titulo: 'Machine Learning Fundamentals: The Confusion Matrix',
      canal: 'StatQuest with Josh Starmer',
      url: 'https://www.youtube.com/watch?v=Kdsp6soqA7o',
      duracion: '7 min',
      idioma: 'Inglés',
      nota: 'Las cuatro casillas, con dibujos y sin código. Ojo: en el vídeo las filas son lo **predicho**; en scikit-learn, lo **real**.',
      comprobado: '2026-12-23',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una cámara revisa diez botellas. Un 1 en `defecto` es una botella rota. La cámara está mal conectada y contesta siempre 0. ¿Qué se muestra?',
      codigo: `from sklearn.metrics import accuracy_score, recall_score

defecto = [0, 0, 0, 0, 1, 0, 0, 0, 1, 0]
prediccion = [0] * 10
print(accuracy_score(defecto, prediccion), recall_score(defecto, prediccion))`,
      opciones: [
        { texto: '`0.8 0.0`', porque: 'Acierta las 8 buenas de 10, y no pilla ninguna de las 2 rotas. Una cámara **desconectada** tiene un 80 % de aciertos: por eso la accuracy sola no dice nada.' },
        { texto: '`0.0 0.0`', porque: 'No detecta nada útil, pero la accuracy cuenta **todos** los aciertos, y decir "0" en una botella buena también lo es: 8 de 10.' },
        { texto: '`0.8 0.8`', porque: 'El recall solo mira las botellas **rotas**: hay 2 y ha encontrado 0.' },
        { texto: '`0.2 1.0`', porque: 'Eso sería contestar siempre **1**: acierta las 2 rotas (0,2) y no se le escapa ninguna (recall 1).' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Una fábrica de mermelada elige un detector de cristales en los tarros. Tirar un tarro bueno cuesta **0,40 €**. Si uno con cristales llega a la tienda, hay que retirar el lote entero.\n• **Detector A**: precisión 90 %, recall 60 %.\n• **Detector B**: precisión 20 %, recall 99 %.\n¿Cuál compras?',
      opciones: [
        { texto: 'El B: se le escapa 1 de cada 100 tarros con cristales, y al A, 40', porque: 'Aquí lo caro es que **se escape**, así que manda el recall. La precisión del 20 % se paga: 4 de cada 5 tarros que tira estaban bien. Son 1,60 € por cada tarro peligroso que quitas. Baratísimo al lado de retirar un lote.' },
        { texto: 'El A: casi todos los tarros que tira tenían cristales', porque: 'Eso es la precisión, y está muy bien si molestar sale caro. Pero deja pasar **40 de cada 100** tarros con cristales.' },
        { texto: 'El A: su media entre precisión y recall es más alta (75 % y 59,5 %)', porque: 'La media trata igual los dos errores, y aquí uno cuesta 0,40 € y el otro, una retirada. Primero el **coste** y después la métrica.' },
        { texto: 'Ninguno: un detector que falla 4 de cada 5 avisos no sirve', porque: 'Depende de lo que cueste el fallo. Un aviso falso son 0,40 €. Con casos tan raros, una precisión baja es **normal**.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una tienda de ropa prueba un modelo que avisa de qué devoluciones llegan con la prenda **usada**. El proveedor pide 900 € al mes y asegura que "acierta el 80 %". Tienes sus avisos en 20 devoluciones que después revisó una persona. (Datos inventados.)',
      enunciado: 'Completa los huecos para sacar la matriz de confusión, las tres métricas y el listón: cuánto acierta quien **nunca** avisa. Un 1 es una prenda usada.',
      plantilla: `from sklearn.metrics import accuracy_score, precision_score, recall_score, confusion_matrix

real = [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
avisos = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0]
nunca = [0] * 20

print(confusion_matrix([[real]], avisos))
print("Aciertos en total:", [[accuracy_score]](real, avisos))
print("De los avisos, eran de verdad:", round([[precision_score]](real, avisos), 2))
print("De las usadas, ha pillado:", [[recall_score]](real, avisos))
print("Aciertos sin avisar nunca:", accuracy_score(real, [[nunca]]))`,
      solucion: `from sklearn.metrics import accuracy_score, precision_score, recall_score, confusion_matrix

real = [0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]
avisos = [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0]
nunca = [0] * 20

print(confusion_matrix(real, avisos))
print("Aciertos en total:", accuracy_score(real, avisos))
print("De los avisos, eran de verdad:", round(precision_score(real, avisos), 2))
print("De las usadas, ha pillado:", recall_score(real, avisos))
print("Aciertos sin avisar nunca:", accuracy_score(real, nunca))`,
      salida: `[[14  1]
 [ 3  2]]
Aciertos en total: 0.8
De los avisos, eran de verdad: 0.67
De las usadas, ha pillado: 0.4
Aciertos sin avisar nunca: 0.75`,
      pistas: [
        'Lee la frase de cada `print`. "De los avisos" empieza por lo que dice el modelo; "de las usadas", por lo que pasó de verdad. ¿Qué métrica parte de cada uno? Y en todas va primero lo real.',
        'Por orden: `real`, `accuracy_score`, `precision_score`, `recall_score` y `nunca`.',
      ],
      explicacion: [
        ['print(confusion_matrix(real, avisos))', 'Arriba, las 15 prendas sin usar: 14 sin aviso y 1 falsa alarma. Abajo, las 5 usadas: 3 se escapan y 2 se pillan.'],
        ['print("De los avisos, eran de verdad:", round(precision_score(real, avisos), 2))', '3 avisos, 2 buenos. Es la segunda **columna** de la matriz.'],
        ['print("De las usadas, ha pillado:", recall_score(real, avisos))', '5 usadas, 2 pilladas. Es la segunda **fila**.'],
        ['print("Aciertos sin avisar nunca:", accuracy_score(real, nunca))', 'El listón. Se compara lo real con una lista de ceros.'],
      ],
      errores: [
        'Pagar 900 € al mes por "un 80 %". No hacer nada acierta el **75 %**. El dato que importa es otro: se le escapan 3 de cada 5 prendas usadas.',
        'Decidir solo con esto. Son 5 prendas usadas: si hubiera pillado una más, el recall pasaría de 0,4 a 0,6. Pide una prueba con unos cientos de devoluciones.',
        'Confundir las dos preguntas. "¿Me puedo fiar de un aviso?" es la **precisión**. "¿Se me escapa mucho?" es el **recall**.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una consultora ofrece a una aseguradora tres modelos, a **20.000 €** cada uno: quién responderá a una campaña (acierta el 71 %), quién se dará de baja (88 %) y qué partes son falsos (97,5 %). La directora quiere comprar el del 97,5 % y descartar el del 71 %. (Datos inventados.)',
      enunciado: 'En `campanias_seguro.csv` hay un cliente por fila, con un 1 si pasó cada cosa y un 0 si no.\n• Crea la función `acierto_vago(columna)`, que **devuelve** el porcentaje de aciertos (de 0 a 100, con un decimal) de quien contesta siempre lo **más frecuente** de esa columna.\n• Guarda en `informe` una tabla con una fila por modelo, en el orden de `vendido`, y las columnas `modelo`, `vago` (el acierto del vago), `vendido` y `mejora` (lo vendido menos el vago, con un decimal).\n• Guarda en `comprar` la lista con los modelos que mejoran al vago.\nMuéstralo como en la salida.',
      archivos: ['campanias_seguro.csv'],
      codigoInicial: `import pandas as pd

clientes = pd.read_csv("campanias_seguro.csv")
vendido = {"responde": 71.0, "se_da_de_baja": 88.0, "parte_falso": 97.5}
`,
      salida: `          modelo  vago  vendido  mejora
0       responde  53.0     71.0    18.0
1  se_da_de_baja  89.0     88.0    -1.0
2    parte_falso  98.0     97.5    -0.5
Vale la pena mirar: ['responde']`,
      solucion: `import pandas as pd

clientes = pd.read_csv("campanias_seguro.csv")
vendido = {"responde": 71.0, "se_da_de_baja": 88.0, "parte_falso": 97.5}

def acierto_vago(columna):
    """Lo que acierta quien contesta siempre lo más frecuente."""
    return round(columna.value_counts(normalize=True).max() * 100, 1)

filas = []
for modelo, acierto in vendido.items():
    vago = acierto_vago(clientes[modelo])
    filas.append([modelo, vago, acierto, round(acierto - vago, 1)])

informe = pd.DataFrame(filas, columns=["modelo", "vago", "vendido", "mejora"])
print(informe)
comprar = list(informe[informe["mejora"] > 0]["modelo"])
print("Vale la pena mirar:", comprar)`,
      tambienValen: [
        `import pandas as pd

clientes = pd.read_csv("campanias_seguro.csv")
vendido = {"responde": 71.0, "se_da_de_baja": 88.0, "parte_falso": 97.5}
def acierto_vago(columna):
    cuantos = columna.value_counts()
    return round(cuantos.iloc[0] / len(columna) * 100, 1)
informe = pd.DataFrame({"modelo": list(vendido.keys())})
informe["vago"] = [acierto_vago(clientes[m]) for m in informe["modelo"]]
informe["vendido"] = list(vendido.values())
informe["mejora"] = (informe["vendido"] - informe["vago"]).round(1)
print(informe)
comprar = [m for m, x in zip(informe["modelo"], informe["mejora"]) if x > 0]
print(f"Vale la pena mirar: {comprar}")`,
      ],
      pruebas: [
        ["float(acierto_vago(pd.Series([1, 0, 0, 0]))) != 25", 'De tres 0 y un 1, `acierto_vago` da 25: eso es la parte de unos. El vago contesta lo **más frecuente**, y acierta un 75 %.'],
        ["float(acierto_vago(pd.Series([1, 0, 0, 0]))) != 0.8 and float(acierto_vago(pd.Series([1, 0, 0, 0]))) != 0.75", '`acierto_vago` va de 0 a 100. Multiplica por 100 **antes** de redondear.'],
        ["float(acierto_vago(pd.Series([1, 0, 0, 0]))) == 75", '`acierto_vago` de tres 0 y un 1 tendría que dar 75: la parte del valor más repetido, por 100.'],
        ["float(acierto_vago(pd.Series([1, 1, 1, 0]))) == 75", 'La función da por hecho que lo más frecuente es el 0. Si hay más unos, el vago contesta 1. Usa el **máximo** de `value_counts(normalize=True)`.'],
        ["list(informe.columns) == ['modelo', 'vago', 'vendido', 'mejora']", '`informe` tendría que tener cuatro columnas, en este orden: `modelo`, `vago`, `vendido` y `mejora`.'],
        ["[float(v) for v in informe['vago']] == [53, 89, 98]", 'La columna `vago` tendría que ser 53, 89 y 98: `acierto_vago(clientes[modelo])` de cada uno, en el orden de `vendido`.'],
        ["[round(float(v), 1) for v in informe['mejora']] == [18, -1, -0.5]", '`mejora` es lo vendido **menos** lo del vago: puede salir negativa.'],
        ["list(comprar) == ['responde']", '`comprar` tendría que ser `["responde"]`: los que tienen una `mejora` mayor que 0.'],
      ],
      pistas: [
        'Para cada modelo, pregúntate cuánto acertaría alguien que ni mira los datos. Si el 89 % no se da de baja, contestar "no" siempre acierta un 89 %. ¿Qué método te da la parte de cada valor?',
        '`columna.value_counts(normalize=True).max() * 100`, con `round(…, 1)`. Después, `for modelo, acierto in vendido.items():` y una lista de filas que acaba en `pd.DataFrame(filas, columns=[…])`.',
      ],
      explicacion: [
        ['    return round(columna.value_counts(normalize=True).max() * 100, 1)', '`normalize=True` da la parte de cada valor en vez de la cuenta. El máximo es la de lo más frecuente, sea el 0 o el 1.'],
        ['    vago = acierto_vago(clientes[modelo])', '`modelo` es el nombre de la columna: la misma función sirve para las tres.'],
        ['informe = pd.DataFrame(filas, columns=["modelo", "vago", "vendido", "mejora"])', 'Cada lista de `filas` es una fila de la tabla. En `columns` van los cuatro nombres.'],
        ['comprar = list(informe[informe["mejora"] > 0]["modelo"])', 'Solo queda uno, y es el que la directora iba a descartar.'],
      ],
      errores: [
        'Comprar el del 97,5 %. Decir siempre "el parte es bueno" acierta el **98 %**, y sale gratis. El del 71 % es el único que aporta algo: 18 puntos más que el vago.',
        'Decir que el del 97,5 % es malo. No lo sabes: puede pillar casi todos los partes falsos a cambio de algunas falsas alarmas. Lo que es malo es el **dato** que te han dado. Pide la precisión y el recall.',
        'Pensar que un porcentaje de aciertos significa lo mismo en dos problemas. Un 71 % donde lo fácil es un 53 % tiene mucho más mérito que un 88 % donde lo fácil es un 89 %.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'En un hotel, algunas reservas **no se presentan**, y cada habitación vacía son 120 €. Si recepción llama el día antes, la vuelve a vender. Cada llamada cuesta 3 €. Hay dos reglas para decidir a quién llamar, y el jefe prefiere la A: "No falla nunca". (Datos inventados.)',
      enunciado: 'Cada fila es una reserva: `ausente` es 1 si no se presentó, y `regla_a` y `regla_b` son 1 si esa regla habría avisado.\n• Crea la función `metricas(real, aviso)`. Cuenta tú los VP, los FP y los FN, sin scikit-learn, y **devuelve** la precisión y el recall, con dos decimales. Si no hay ningún aviso, la precisión es 0; si no hay ningún caso real, el recall es 0.\n• Crea la función `ahorro(real, aviso)`, que **devuelve** los euros: 120 por cada ausente avisado, menos 3 por **cada** aviso.\n• Guarda en `ahorro_a` y `ahorro_b` lo que ahorra cada regla.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

reservas = pd.DataFrame({
    "ausente": [0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
    "regla_a": [0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    "regla_b": [0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0]
})
`,
      salida: `regla_a → precisión 1.0 · recall 0.5
regla_b → precisión 0.5 · recall 0.83
Ahorro con A: 351 €
Ahorro con B: 570 €`,
      solucion: `import pandas as pd

reservas = pd.DataFrame({
    "ausente": [0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
    "regla_a": [0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    "regla_b": [0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0]
})

def metricas(real, aviso):
    """La precisión y el recall, contando las casillas."""
    vp = ((real == 1) & (aviso == 1)).sum()
    fp = ((real == 0) & (aviso == 1)).sum()
    fn = ((real == 1) & (aviso == 0)).sum()
    precision = 0
    recall = 0
    if vp + fp > 0:
        precision = round(float(vp / (vp + fp)), 2)
    if vp + fn > 0:
        recall = round(float(vp / (vp + fn)), 2)
    return precision, recall

def ahorro(real, aviso):
    """Lo que se recupera menos lo que cuesta llamar."""
    vp = ((real == 1) & (aviso == 1)).sum()
    return vp * 120 - aviso.sum() * 3

for regla in ["regla_a", "regla_b"]:
    precision, recall = metricas(reservas["ausente"], reservas[regla])
    print(regla, "→ precisión", precision, "· recall", recall)

ahorro_a = ahorro(reservas["ausente"], reservas["regla_a"])
ahorro_b = ahorro(reservas["ausente"], reservas["regla_b"])
print("Ahorro con A:", ahorro_a, "€")
print("Ahorro con B:", ahorro_b, "€")`,
      tambienValen: [
        `import pandas as pd

reservas = pd.DataFrame({
    "ausente": [0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0],
    "regla_a": [0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
    "regla_b": [0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0]
})
def metricas(real, aviso):
    vp = fp = fn = 0
    for r, a in zip(real, aviso):
        if r == 1 and a == 1:
            vp += 1
        elif r == 0 and a == 1:
            fp += 1
        elif r == 1 and a == 0:
            fn += 1
    precision = vp / (vp + fp) if vp + fp > 0 else 0
    recall = vp / (vp + fn) if vp + fn > 0 else 0
    return round(precision, 2), round(recall, 2)
def ahorro(real, aviso):
    return (real * aviso).sum() * 120 - 3 * aviso.sum()
a = metricas(reservas["ausente"], reservas["regla_a"])
b = metricas(reservas["ausente"], reservas["regla_b"])
print(f"regla_a → precisión {a[0]} · recall {a[1]}")
print(f"regla_b → precisión {b[0]} · recall {b[1]}")
ahorro_a = ahorro(reservas["ausente"], reservas["regla_a"])
ahorro_b = ahorro(reservas["ausente"], reservas["regla_b"])
print(f"Ahorro con A: {ahorro_a} €")
print(f"Ahorro con B: {ahorro_b} €")`,
      ],
      pruebas: [
        ["len(metricas(pd.Series([1, 0]), pd.Series([1, 0]))) == 2", '`metricas` tendría que devolver dos datos en el mismo `return`: `return precision, recall`.'],
        ["[float(v) for v in metricas(pd.Series([1, 1, 1, 1, 0]), pd.Series([1, 0, 0, 0, 1]))] != [0.25, 0.5]", 'Has devuelto primero el recall. El orden que se pide es precisión y después recall. Si no lo has cambiado tú, revisa la división: la precisión se divide entre los **avisos** (VP + FP).'],
        ["[float(v) for v in metricas(pd.Series([1, 1, 1, 1, 0]), pd.Series([1, 0, 0, 0, 1]))] == [0.5, 0.25]", 'Con 4 casos reales y 2 avisos, 1 de ellos bueno, `metricas` tendría que dar 0.5 y 0.25: `vp / (vp + fp)` y `vp / (vp + fn)`.'],
        ["[float(v) for v in metricas(pd.Series([1, 0, 0]), pd.Series([0, 0, 0]))] == [0, 0]", 'Si no hay ningún aviso, la precisión sería 0 entre 0. Pregunta antes de dividir: `if vp + fp > 0:`. Si no, vale 0.'],
        ["[float(v) for v in metricas(pd.Series([0, 0, 0]), pd.Series([1, 0, 0]))] == [0, 0]", 'Si no hay ningún caso real, el recall sería 0 entre 0. Pregunta antes de dividir: `if vp + fn > 0:`. Si no, vale 0.'],
        ["ahorro(pd.Series([1, 0, 1]), pd.Series([1, 1, 0])) != 117", 'En `ahorro` solo descuentas las llamadas a los ausentes. También se paga la de la falsa alarma: son 3 € por **cada** aviso, `aviso.sum() * 3`.'],
        ["ahorro(pd.Series([1, 0, 1]), pd.Series([1, 1, 0])) == 114", 'Con 2 avisos y 1 ausente avisado, `ahorro` tendría que dar 114: 1 × 120 menos 2 × 3.'],
        ["ahorro_a == 351 and ahorro_b == 570", '`ahorro_a` tendría que valer 351 y `ahorro_b`, 570. Lo real es siempre `reservas["ausente"]`.'],
      ],
      pistas: [
        'Un verdadero positivo cumple dos condiciones a la vez: es ausente **y** tiene aviso. Escribe esa condición como si fuera un filtro y suma los `True`. Las otras dos casillas son iguales, cambiando un 1 por un 0.',
        '`vp = ((real == 1) & (aviso == 1)).sum()`, `fp` con `real == 0` y `fn` con `aviso == 0`. Antes de cada división, un `if`. El ahorro: `vp * 120 - aviso.sum() * 3`.',
      ],
      explicacion: [
        ['    vp = ((real == 1) & (aviso == 1)).sum()', 'Compara las dos columnas fila a fila. Cada `True` suma 1.'],
        ['    if vp + fp > 0:', 'Una regla que no avisa nunca daría 0 entre 0. Por eso la precisión empieza en 0 y solo se calcula si hay avisos.'],
        ['    return precision, recall', 'Dos resultados en un `return`. Al llamarla se recogen con dos variables.'],
        ['    return vp * 120 - aviso.sum() * 3', 'Lo que ganas depende de los VP; lo que gastas, de **todos** los avisos.'],
      ],
      errores: [
        'Quedarte con la A porque "no falla nunca". Es verdad: su precisión es 1. Pero deja escapar **3 de cada 6** ausentes. La B falla la mitad de las llamadas y ahorra 219 € más.',
        'Creer que el recall siempre gana. Aquí una llamada cuesta 3 € y una habitación, 120. Si en vez de llamar les **cancelaras** la reserva, una falsa alarma sería un cliente en la calle con su maleta, y mandaría la precisión.',
        'Presentarlo con siglas. Al jefe: "La A avisa poco y acierta siempre; la B hace 10 llamadas, 5 para nada, y salva dos habitaciones más".',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'La supervisora de un centro de soporte quiere saber en qué se distinguen las llamadas **graves**. Hay 1.500 llamadas y solo 45 lo son. Escuchar una lleva 6 minutos: todas serían 150 horas, y tiene 10. Si coge 100 al azar, le saldrán unas 3 graves. (Datos inventados.)',
      enunciado: 'En `llamadas_soporte.csv` hay una llamada por fila, con los minutos de espera y el `tipo` (`"Grave"` o `"Normal"`).\n• Crea la función `igualar(tabla, columna, raro)`. **Devuelve** una tabla con todas las filas en las que `columna` vale `raro` y **otras tantas** de las demás, elegidas al azar con `random_state=0`.\n• Guarda en `escuchar` las llamadas que le tocan a la supervisora, y en `horas`, lo que tardará.\n• El director pide, de paso, la **espera media** de una llamada, con un decimal. Guárdala en `espera`. Piensa bien de qué tabla sale.\nMuéstralo como en la salida.',
      archivos: ['llamadas_soporte.csv'],
      codigoInicial: `import pandas as pd

llamadas = pd.read_csv("llamadas_soporte.csv")
`,
      salida: `Graves: 45 · Normales: 45
Horas de escucha: 9.0
Espera media: 6.4 minutos`,
      solucion: `import pandas as pd

llamadas = pd.read_csv("llamadas_soporte.csv")

def igualar(tabla, columna, raro):
    """Todos los raros y otros tantos de los demás, al azar."""
    raros = tabla[tabla[columna] == raro]
    demas = tabla[tabla[columna] != raro]
    muestra = demas.sample(n=len(raros), random_state=0)
    return pd.concat([raros, muestra], ignore_index=True)

escuchar = igualar(llamadas, "tipo", "Grave")
graves = (escuchar["tipo"] == "Grave").sum()
print("Graves:", graves, "· Normales:", len(escuchar) - graves)

horas = len(escuchar) * 6 / 60
print("Horas de escucha:", horas)

espera = round(llamadas["espera_min"].mean(), 1)
print("Espera media:", espera, "minutos")`,
      tambienValen: [
        `import pandas as pd

llamadas = pd.read_csv("llamadas_soporte.csv")
def igualar(tabla, columna, raro):
    es_raro = tabla[columna] == raro
    normales = tabla[~es_raro].sample(es_raro.sum(), random_state=0)
    return pd.concat([normales, tabla[es_raro]]).sample(frac=1, random_state=0)
escuchar = igualar(llamadas, "tipo", "Grave")
cuantas = escuchar["tipo"].value_counts()
print(f"Graves: {cuantas['Grave']} · Normales: {cuantas['Normal']}")
horas = escuchar.shape[0] / 10
print(f"Horas de escucha: {horas}")
espera = llamadas["espera_min"].mean().round(1)
print(f"Espera media: {espera} minutos")`,
      ],
      pruebas: [
        ["hasattr(igualar(llamadas, 'tipo', 'Grave'), 'columns')", '`igualar` tendría que **devolver** una tabla: termina con `return pd.concat([raros, muestra])`.'],
        ["(igualar(llamadas, 'tipo', 'Grave')['tipo'] == 'Grave').sum() == 45", 'En la tabla igualada tienen que estar **las 45** graves, ni una menos: son las que hay que estudiar.'],
        ["(igualar(llamadas, 'tipo', 'Grave')['tipo'] == 'Normal').sum() == 45", 'Tiene que haber tantas normales como graves: `demas.sample(n=len(raros), random_state=0)`.'],
        ["igualar(llamadas, 'tipo', 'Grave')['llamada'].nunique() == 90", 'Hay llamadas repetidas. Al quitar filas no hace falta `replace=True`: cada una sale como mucho una vez.'],
        ["not set(llamadas[llamadas['tipo'] == 'Normal']['llamada'].head(45)) <= set(igualar(llamadas, 'tipo', 'Grave')['llamada'])", 'Has cogido las 45 **primeras** normales, no 45 al azar. Las primeras pueden ser todas de la misma mañana. Usa `sample`.'],
        ["len(igualar(pd.DataFrame({'z': ['a', 'b', 'b', 'b', 'a', 'c'], 'v': [1, 2, 3, 4, 5, 6]}), 'z', 'a')) == 4", 'Con otra tabla, la función no acierta. Dentro usa `tabla`, `columna` y `raro`, lo que recibe, y no `llamadas` ni `"tipo"`.'],
        ["len(escuchar) == 90", '`escuchar` tendría que tener 90 llamadas: `igualar(llamadas, "tipo", "Grave")`.'],
        ["horas == 9", '`horas` tendría que valer 9: 90 llamadas de 6 minutos, entre 60.'],
        ["not 9 < espera < 11", 'Has calculado la espera con la tabla **igualada**, donde la mitad de las llamadas son graves. En la realidad son 3 de cada 100. Para describir el servicio, usa la tabla original, `llamadas`.'],
        ["espera == 6.4", '`espera` tendría que valer 6.4: la media de `espera_min` en `llamadas`, con un decimal.'],
      ],
      pistas: [
        'La función tiene tres pasos: separa los raros de los demás, coge de los demás una muestra del mismo tamaño y junta las dos partes. Y para la última pregunta: ¿en qué tabla se parecen las proporciones a las de un día cualquiera?',
        '`raros = tabla[tabla[columna] == raro]`, `demas` con `!=`, `demas.sample(n=len(raros), random_state=0)` y `pd.concat([…])`. La espera, con `llamadas["espera_min"].mean()`.',
      ],
      explicacion: [
        ['    demas = tabla[tabla[columna] != raro]', 'Todo lo que no es raro, aunque haya más de dos tipos.'],
        ['    muestra = demas.sample(n=len(raros), random_state=0)', '`len(raros)` en vez de un 45 escrito a mano: si mañana hay 60 graves, la función sigue bien.'],
        ['horas = len(escuchar) * 6 / 60', '90 llamadas. Caben en sus 10 horas, y la mitad son de las que le interesan.'],
        ['espera = round(llamadas["espera_min"].mean(), 1)', 'De la tabla **original**. La igualada sirve para comparar los dos tipos, no para describir el servicio.'],
      ],
      errores: [
        'Decir al director que se espera casi 10 minutos. Es lo que sale en la tabla igualada, porque las graves esperan más del doble y ahí son la mitad. La media de verdad es **6,4**.',
        'Pensar que "la espera provoca llamadas graves". Las graves han esperado más, pero a lo mejor es al revés: se atienden tarde porque llegan a la vez que una avería. Es una pista para la escucha.',
        'Tirar las otras 1.410 llamadas. No se borran: se apartan. Mañana puede hacer falta otra muestra.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una fábrica quiere un modelo que reconozca los rodamientos **defectuosos** por su temperatura y su vibración. De 480 piezas medidas, solo 16 tenían defecto. No se puede tirar casi nada, así que vais a copiar. El ingeniero celebra: "¡Ya tenemos cientos de defectuosas para aprender!". (Datos inventados.)',
      enunciado: 'En `rodamientos.csv` hay una pieza por fila, y `defecto` es 1 si estaba mal.\n• Crea la función `copiar_raros(tabla, columna)`. **Devuelve** una tabla con todas las filas en las que `columna` vale 0 y el **mismo número** de filas con un 1, copiadas al azar con `random_state=0`.\n• Guarda el resultado en `balanceadas`.\n• Guarda en `distintas` cuántas piezas defectuosas **diferentes** hay en `balanceadas`.\n• Dibuja en una figura con dos huecos, uno al lado del otro y con el mismo eje (`sharey=True`), las barras de `"Bien"` y `"Defecto"`: a la izquierda, con las piezas del archivo ("Antes"), y a la derecha, con `balanceadas` ("Después").\nMuéstralo como en la salida.',
      archivos: ['rodamientos.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

piezas = pd.read_csv("rodamientos.csv")
`,
      salida: `Filas: 480 → 928
Defectuosas: 464 · Distintas: 16`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

piezas = pd.read_csv("rodamientos.csv")

def copiar_raros(tabla, columna):
    """Iguala los dos grupos repitiendo filas del pequeño."""
    raros = tabla[tabla[columna] == 1]
    normales = tabla[tabla[columna] == 0]
    copias = raros.sample(n=len(normales), replace=True, random_state=0)
    return pd.concat([normales, copias], ignore_index=True)

balanceadas = copiar_raros(piezas, "defecto")
defectuosas = balanceadas[balanceadas["defecto"] == 1]
distintas = defectuosas["pieza"].nunique()
print("Filas:", len(piezas), "→", len(balanceadas))
print("Defectuosas:", len(defectuosas), "· Distintas:", distintas)

fig, axes = plt.subplots(1, 2, figsize=(9, 3), sharey=True)
antes = [(piezas["defecto"] == 0).sum(), (piezas["defecto"] == 1).sum()]
despues = [(balanceadas["defecto"] == 0).sum(), (balanceadas["defecto"] == 1).sum()]
axes[0].bar(["Bien", "Defecto"], antes)
axes[0].set_title("Antes")
axes[1].bar(["Bien", "Defecto"], despues)
axes[1].set_title("Después")
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

piezas = pd.read_csv("rodamientos.csv")
def copiar_raros(tabla, columna):
    raros = tabla[tabla[columna] == 1]
    faltan = (tabla[columna] == 0).sum() - len(raros)
    return pd.concat([tabla, raros.sample(n=faltan, replace=True, random_state=0)])
balanceadas = copiar_raros(piezas, "defecto")
cuenta = balanceadas["defecto"].value_counts()
distintas = balanceadas[balanceadas["defecto"] == 1].drop_duplicates().shape[0]
print(f"Filas: {piezas.shape[0]} → {balanceadas.shape[0]}")
print(f"Defectuosas: {cuenta[1]} · Distintas: {distintas}")
fig, ax = plt.subplots(1, 2, sharey=True)
for i, (tabla, titulo) in enumerate([(piezas, "Antes"), (balanceadas, "Después")]):
    cuenta = tabla["defecto"].value_counts()
    ax[i].bar(["Bien", "Defecto"], [cuenta[0], cuenta[1]])
    ax[i].set_title(titulo)
plt.show()`,
      ],
      pruebas: [
        ["hasattr(copiar_raros(piezas, 'defecto'), 'columns')", '`copiar_raros` tendría que **devolver** una tabla: termina con `return pd.concat([normales, copias])`.'],
        ["len(copiar_raros(piezas, 'defecto')) != 32", 'Has quitado piezas buenas en vez de copiar las malas: eso es undersampling, y te quedas con 32 filas. La muestra se saca de los **raros**, con `replace=True`.'],
        ["(copiar_raros(piezas, 'defecto')['defecto'] == 0).sum() == 464", 'Tienen que seguir las 464 piezas buenas, sin copiar ni quitar ninguna.'],
        ["(copiar_raros(piezas, 'defecto')['defecto'] == 1).sum() != 480", 'Hay 480 filas defectuosas: has copiado tantas como piezas hay **en total**, o has sumado las copias a las 16 de antes. Tiene que haber 464, como las buenas.'],
        ["(copiar_raros(piezas, 'defecto')['defecto'] == 1).sum() == 464", 'Tiene que haber 464 filas defectuosas, tantas como buenas: `raros.sample(n=len(normales), replace=True, random_state=0)`.'],
        ["len(copiar_raros(pd.DataFrame({'z': [1, 0, 0, 0, 0], 'v': [1, 2, 3, 4, 5]}), 'z')) == 8", 'Con otra tabla, la función no acierta. Dentro usa `tabla` y `columna`, lo que recibe, y no `piezas` ni `"defecto"`.'],
        ["len(balanceadas) == 928", '`balanceadas` tendría que tener 928 filas: `copiar_raros(piezas, "defecto")`.'],
        ["distintas != 464", 'Has contado las filas, y muchas son la **misma** pieza repetida. Cuenta los nombres distintos con `nunique()` en la columna `pieza`.'],
        ["distintas == 16", '`distintas` tendría que valer 16: los valores diferentes de `pieza` entre las defectuosas.'],
        ['_g(0).lim_y == _g(1).lim_y', 'Los dos gráficos tienen escalas distintas, y así no se comparan de un vistazo. Añade `sharey=True` en `plt.subplots`.'],
      ],
      pistas: [
        'Es el espejo del undersampling: ahora la muestra sale del grupo **pequeño**, y tiene que ser tan grande como el otro. ¿Qué hay que permitir para sacar 464 filas de donde solo hay 16?',
        '`raros.sample(n=len(normales), replace=True, random_state=0)` y `pd.concat([normales, copias])`. Las distintas: `nunique()` en `pieza`. El dibujo: `fig, axes = plt.subplots(1, 2, sharey=True)` y `axes[0].bar(["Bien", "Defecto"], [buenas, malas])`.',
      ],
      explicacion: [
        ['    copias = raros.sample(n=len(normales), replace=True, random_state=0)', 'Saca 464 filas de un grupo de 16. Con `replace=True`, cada pieza puede salir muchas veces.'],
        ['distintas = defectuosas["pieza"].nunique()', 'El nombre de la pieza delata las copias: 464 filas y solo 16 nombres.'],
        ['fig, axes = plt.subplots(1, 2, figsize=(9, 3), sharey=True)', 'Con el mismo eje, las dos alturas se pueden comparar.'],
      ],
      errores: [
        'Creer al ingeniero. Hay 464 filas, pero son **16 piezas** que salen unas 29 veces cada una. Si las 16 venían del mismo proveedor, el modelo solo sabrá reconocer los defectos de ese proveedor.',
        'Dar las 928 filas como resultado de la inspección. La fábrica no hace un 50 % de piezas malas: hace un 3,3 %.',
        'Copiar y quedarte tranquilo. Lo que de verdad ayuda es conseguir más piezas defectuosas: guardar todas las que aparezcan, o romper algunas a propósito en el banco de pruebas.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda online pone a cada pedido una nota de **riesgo** de 0 a 100. A partir de 70, una persona lo revisa. El equipo está orgulloso: "Casi todo lo que revisamos es fraude". Revisar un pedido cuesta 6 €. Un fraude que se escapa, 90 €. ¿Está bien puesto el 70? (Datos inventados, de un mes.)',
      enunciado: 'En `pedidos_riesgo.csv` hay un pedido por fila, con su `riesgo` y con `fraude` (1 si lo era).\n• Crea la función `evaluar(umbral)`. Se revisan los pedidos con un riesgo de `umbral` **o más**. **Devuelve** un diccionario con `umbral`, `avisos` (cuántos se revisan), `precision`, `recall` y `f1` (con dos decimales) y `coste`: 6 € por cada revisado y 90 € por cada fraude que **no** se revisa.\n• Guarda en `tabla` una fila por cada umbral: 30, 40, 50, 60 y 70.\n• Guarda en `mejor` el umbral más barato, y en `ahorro`, lo que se ahorra al mes respecto al 70 de ahora.\nMuéstralo como en la salida.',
      archivos: ['pedidos_riesgo.csv'],
      codigoInicial: `import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score

pedidos = pd.read_csv("pedidos_riesgo.csv")
`,
      salida: `   umbral  avisos  precision  recall    f1  coste
0      30     734       0.08    1.00  0.15   4404
1      40     300       0.20    0.98  0.33   1890
2      50     112       0.47    0.88  0.62   1302
3      60      53       0.77    0.68  0.73   2028
4      70      31       0.97    0.50  0.66   2886
Mejor umbral: 50 · Ahorro al mes: 1584 €`,
      solucion: `import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score

pedidos = pd.read_csv("pedidos_riesgo.csv")

def evaluar(umbral):
    """Qué pasa si se revisa a partir de ese riesgo."""
    real = pedidos["fraude"]
    aviso = (pedidos["riesgo"] >= umbral).astype(int)
    escapados = ((real == 1) & (aviso == 0)).sum()
    return {
        "umbral": umbral,
        "avisos": aviso.sum(),
        "precision": round(precision_score(real, aviso), 2),
        "recall": round(recall_score(real, aviso), 2),
        "f1": round(f1_score(real, aviso), 2),
        "coste": aviso.sum() * 6 + escapados * 90
    }

tabla = pd.DataFrame([evaluar(umbral) for umbral in [30, 40, 50, 60, 70]])
print(tabla)

mejor = tabla.loc[tabla["coste"].idxmin(), "umbral"]
ahorro = evaluar(70)["coste"] - evaluar(mejor)["coste"]
print("Mejor umbral:", mejor, "· Ahorro al mes:", ahorro, "€")`,
      tambienValen: [
        `import pandas as pd
from sklearn.metrics import precision_score, recall_score, f1_score, confusion_matrix

pedidos = pd.read_csv("pedidos_riesgo.csv")
def evaluar(umbral):
    revisar = [1 if r >= umbral else 0 for r in pedidos["riesgo"]]
    matriz = confusion_matrix(pedidos["fraude"], revisar)
    escapados = matriz[1, 0]
    resultado = {"umbral": umbral, "avisos": sum(revisar)}
    resultado["precision"] = round(precision_score(pedidos["fraude"], revisar), 2)
    resultado["recall"] = round(recall_score(pedidos["fraude"], revisar), 2)
    resultado["f1"] = round(f1_score(pedidos["fraude"], revisar), 2)
    resultado["coste"] = 6 * sum(revisar) + 90 * escapados
    return resultado
filas = []
for u in range(30, 71, 10):
    filas.append(evaluar(u))
tabla = pd.DataFrame(filas)
print(tabla)
orden = tabla.sort_values("coste")
mejor = orden["umbral"].iloc[0]
ahorro = tabla["coste"].iloc[-1] - orden["coste"].iloc[0]
print(f"Mejor umbral: {mejor} · Ahorro al mes: {ahorro} €")`,
      ],
      pruebas: [
        ["isinstance(evaluar(50), dict)", '`evaluar` tendría que **devolver** un diccionario: `return {"umbral": umbral, "avisos": …}`.'],
        ["list(evaluar(50)) == ['umbral', 'avisos', 'precision', 'recall', 'f1', 'coste']", 'El diccionario tendría que tener estas claves, en este orden: `umbral`, `avisos`, `precision`, `recall`, `f1` y `coste`.'],
        ["evaluar(50)['avisos'] != 107", 'Un pedido con un riesgo justo de 50 también se revisa: la condición es `>= umbral`.'],
        ["evaluar(50)['avisos'] == 112", 'Con un umbral de 50 se revisan 112 pedidos: `(pedidos["riesgo"] >= umbral)`, y la suma de los `True`.'],
        ["not (round(float(evaluar(50)['precision']), 2) == 0.88 and round(float(evaluar(50)['recall']), 2) == 0.47)", 'La precisión y el recall salen **intercambiados**: has puesto primero el aviso. El orden es siempre lo real y después lo predicho: `precision_score(real, aviso)`.'],
        ["round(float(evaluar(50)['precision']), 2) == 0.47 and round(float(evaluar(50)['recall']), 2) == 0.88", 'Con un umbral de 50, la precisión tendría que ser 0.47 y el recall, 0.88: `precision_score(real, aviso)` y `recall_score(real, aviso)`.'],
        ["evaluar(50)['coste'] != 672", 'Al coste le falta la mitad: solo cuentas las revisiones. Suma 90 € por cada fraude **sin** aviso.'],
        ["evaluar(50)['coste'] == 1302", 'Con un umbral de 50, el coste tendría que ser 1302: 112 revisiones a 6 € y 7 fraudes que se escapan, a 90 €.'],
        ["evaluar(60)['coste'] == 2028", 'La función tiene que usar el `umbral` que recibe, no uno fijo.'],
        ["list(tabla['umbral']) == [30, 40, 50, 60, 70]", '`tabla` tendría que tener una fila por umbral, en este orden: 30, 40, 50, 60 y 70.'],
        ["mejor != 60", 'El 60 tiene el mejor **F1**, pero no el menor coste. El F1 trata igual los dos errores, y aquí uno cuesta 6 € y el otro, 90. Busca el mínimo de `coste`.'],
        ["mejor == 50", '`mejor` tendría que valer 50, el **umbral** de la fila más barata: `tabla.loc[tabla["coste"].idxmin(), "umbral"]`.'],
        ["ahorro == 1584", '`ahorro` tendría que valer 1584: el coste con el 70 menos el coste con el mejor.'],
      ],
      pistas: [
        'Con un umbral, la nota se convierte en un 0 o un 1. A partir de ahí es lo de siempre: lo real contra el aviso. Para el coste necesitas dos cuentas: cuántos revisas y cuántos fraudes se quedan sin revisar.',
        '`aviso = (pedidos["riesgo"] >= umbral).astype(int)`; los escapados, `((real == 1) & (aviso == 0)).sum()`; el coste, `aviso.sum() * 6 + escapados * 90`. La tabla: `pd.DataFrame([evaluar(u) for u in […]])`. El mejor, con `idxmin()`.',
      ],
      explicacion: [
        ['    aviso = (pedidos["riesgo"] >= umbral).astype(int)', 'La nota de riesgo pasa a ser "se revisa" (1) o "no" (0).'],
        ['    escapados = ((real == 1) & (aviso == 0)).sum()', 'Los falsos negativos: fraudes que nadie mira.'],
        ['tabla = pd.DataFrame([evaluar(umbral) for umbral in [30, 40, 50, 60, 70]])', 'Una lista de diccionarios se convierte en tabla: las claves son las columnas.'],
        ['mejor = tabla.loc[tabla["coste"].idxmin(), "umbral"]', '`idxmin` da la fila más barata, y `loc` lee su umbral.'],
      ],
      errores: [
        'Quedarte en el 70 porque la precisión es de 0,97. Se escapan **la mitad** de los fraudes: 30, a 90 € cada uno. Que casi todo lo revisado sea fraude quiere decir que revisas demasiado poco.',
        'Elegir el 60 por su F1. El F1 no sabe de euros. Si puedes poner precio a cada error, **el coste manda**.',
        'Bajar al 30 "para pillarlos todos". Los pilla, sí, pero son 734 revisiones para 60 fraudes, y cuesta más del triple que el 50.',
        'Olvidar a las personas. Pasar del 70 al 50 son 112 revisiones al mes en lugar de 31. Pregunta si el equipo puede. Y repite la cuenta cada cierto tiempo: el fraude cambia.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Recursos Humanos usa un modelo para saber quién está a punto de **irse** y hablar antes con esa persona. En la presentación pone: "Detecta al 95 % de los que se van". Pero de las últimas diez personas avisadas, solo se fueron cuatro, y algo no te cuadra. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje de error, pero hay **dos** fallos.\n• ¿Qué valor buscan las métricas, y a quién se lo has puesto?\n• ¿En qué orden van los datos dentro de `precision_score`?\nCorrígelo para que `precision` y `recall` hablen de las personas que **se van**.',
      codigoConError: `import pandas as pd
from sklearn.metrics import precision_score, recall_score

empleados = pd.DataFrame({
    "se_fue": ["Sí"] * 5 + ["No"] * 25,
    "aviso": ["Sí"] * 4 + ["No"] + ["Sí"] * 6 + ["No"] * 19
})

real = empleados["se_fue"].map({"Sí": 0, "No": 1})
aviso = empleados["aviso"].map({"Sí": 0, "No": 1})

precision = round(precision_score(aviso, real), 2)
recall = round(recall_score(aviso, real), 2)
print("De los avisados, se van:", precision)
print("De los que se van, avisados:", recall)`,
      solucion: `import pandas as pd
from sklearn.metrics import precision_score, recall_score

empleados = pd.DataFrame({
    "se_fue": ["Sí"] * 5 + ["No"] * 25,
    "aviso": ["Sí"] * 4 + ["No"] + ["Sí"] * 6 + ["No"] * 19
})

real = empleados["se_fue"].map({"Sí": 1, "No": 0})
aviso = empleados["aviso"].map({"Sí": 1, "No": 0})

precision = round(precision_score(real, aviso), 2)
recall = round(recall_score(real, aviso), 2)
print("De los avisados, se van:", precision)
print("De los que se van, avisados:", recall)`,
      salida: `De los avisados, se van: 0.4
De los que se van, avisados: 0.8`,
      tambienValen: [
        `import pandas as pd
from sklearn.metrics import precision_score, recall_score

empleados = pd.DataFrame({
    "se_fue": ["Sí"] * 5 + ["No"] * 25,
    "aviso": ["Sí"] * 4 + ["No"] + ["Sí"] * 6 + ["No"] * 19
})

precision = round(precision_score(empleados["se_fue"], empleados["aviso"], pos_label="Sí"), 2)
recall = round(recall_score(empleados["se_fue"], empleados["aviso"], pos_label="Sí"), 2)
print("De los avisados, se van:", precision)
print("De los que se van, avisados:", recall)`,
      ],
      pruebas: [
        ["empleados.shape == (30, 2) and (empleados['se_fue'] == 'Sí').sum() == 5 and (empleados['aviso'] == 'Sí').sum() == 10", 'No cambies los datos de `empleados`: los fallos están más abajo.'],
        ["not (round(float(precision), 2) == 0.95 and round(float(recall), 2) == 0.76)", 'El orden ya está bien, pero el 1 sigue siendo quien **se queda**. Las métricas hablan del 1: en los dos `map`, `{"Sí": 1, "No": 0}`.'],
        ["not (round(float(precision), 2) == 0.8 and round(float(recall), 2) == 0.4)", 'El 1 ya es quien se va, pero las dos métricas salen **intercambiadas**. Primero lo real y después el aviso: `precision_score(real, aviso)`.'],
        ["round(float(precision), 2) == 0.4", '`precision` tendría que valer 0.4: se avisó de 10 personas y se fueron 4.'],
        ["round(float(recall), 2) == 0.8", '`recall` tendría que valer 0.8: se fueron 5 y se había avisado de 4.'],
      ],
      pistas: [
        'Haz las cuentas a mano con la tabla: se avisa de 10 personas y 4 se van. ¿Qué precisión tendría que salir? Después mira qué número le has puesto a quien se va.',
        'Uno: `{"Sí": 1, "No": 0}` en los dos `map`. Dos: `precision_score(real, aviso)` y `recall_score(real, aviso)`.',
      ],
      explicacion: [
        ['real = empleados["se_fue"].map({"Sí": 1, "No": 0})', 'El 1 es siempre lo que quieres **detectar**, aunque sea una mala noticia.'],
        ['precision = round(precision_score(real, aviso), 2)', 'Primero la verdad y después la predicción. Al revés, los falsos positivos pasan por falsos negativos.'],
      ],
      errores: [
        'Llevar el 95 % a dirección. Ese número contaba otra cosa: a los que se quedan. De los que se van, el modelo detecta al **80 %**, y 6 de cada 10 avisos son falsas alarmas.',
        'Fiarte de que la accuracy no ha cambiado. Es la misma, 0,77, con los fallos y sin ellos: no nota ninguno de los dos. Y si dices "nadie se va" aciertas un **83 %**.',
        'Enseñar la lista a los jefes de equipo. Un aviso no es un hecho: 6 de esas 10 personas no pensaban irse. Es para abrir una conversación, y con cuidado.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Un banco prepara los datos para un modelo que detecte qué préstamos **no se van a pagar**: 32 de 400. Una parte es para aprender (`train`) y otra, para examinarlo (`test`). El programa da un error. Una compañera dice que lo arregló una vez, y que el modelo sacó un 10 en el examen y fue un desastre al usarlo. (Datos inventados.)',
      enunciado: 'Hay **dos** fallos. El primero da un mensaje. El segundo es de **orden**: cuando arregles el primero, mira cuántos clientes del examen ya estaban en el entrenamiento.\nCorrígelo para que:\n• `test` sea un 30 % de los préstamos de verdad, sin balancear.\n• `train` salga de los **otros** y tenga tantos impagos como pagados, copiando impagos.',
      archivos: ['prestamos.csv'],
      codigoConError: `import pandas as pd

prestamos = pd.read_csv("prestamos.csv")

# 1. Balancear
impagos = prestamos[prestamos["impago"] == 1]
pagados = prestamos[prestamos["impago"] == 0]
copias = impagos.sample(n=len(pagados), random_state=0)
todo = pd.concat([pagados, copias], ignore_index=True)

# 2. Separar
test = todo.sample(frac=0.3, random_state=0)
train = todo.drop(test.index)

repetidos = test["cliente"].isin(train["cliente"]).sum()
print("Clientes del examen ya vistos:", repetidos)
print("Impagos al aprender:", round(train["impago"].mean() * 100), "%")
print("Impagos en el examen:", round(test["impago"].mean() * 100), "%")`,
      solucion: `import pandas as pd

prestamos = pd.read_csv("prestamos.csv")

# 1. Separar
test = prestamos.sample(frac=0.3, random_state=0)
resto = prestamos.drop(test.index)

# 2. Balancear solo lo que se usa para aprender
impagos = resto[resto["impago"] == 1]
pagados = resto[resto["impago"] == 0]
copias = impagos.sample(n=len(pagados), replace=True, random_state=0)
train = pd.concat([pagados, copias], ignore_index=True)

repetidos = test["cliente"].isin(train["cliente"]).sum()
print("Clientes del examen ya vistos:", repetidos)
print("Impagos al aprender:", round(train["impago"].mean() * 100), "%")
print("Impagos en el examen:", round(test["impago"].mean() * 100), "%")`,
      salida: `Clientes del examen ya vistos: 0
Impagos al aprender: 50 %
Impagos en el examen: 10 %`,
      compararSalida: false,
      tambienValen: [
        `import pandas as pd

prestamos = pd.read_csv("prestamos.csv")
train = prestamos.sample(frac=0.7, random_state=1)
test = prestamos.drop(train.index)
impagos = train[train["impago"] == 1]
pagados = train[train["impago"] == 0]
train = pd.concat([train, impagos.sample(n=len(pagados) - len(impagos), replace=True, random_state=0)])
repetidos = test["cliente"].isin(train["cliente"]).sum()
print("Clientes del examen ya vistos:", repetidos)
print("Impagos al aprender:", round(train["impago"].mean() * 100), "%")
print("Impagos en el examen:", round(test["impago"].mean() * 100), "%")`,
      ],
      pruebas: [
        ["prestamos.shape[0] == 400", 'No cambies `prestamos`: tiene que seguir con sus 400 filas.'],
        ["not (test['cliente'].isin(train['cliente']).sum() > 0 and len(test) == 221)", 'Ya no da error, pero en el examen hay clientes que el modelo **ya ha visto**: sus copias han caído en los dos lados. Cambia el orden: primero saca `test` de `prestamos` y después balancea lo que queda.'],
        ["test['cliente'].isin(train['cliente']).sum() == 0", 'Hay clientes en `test` y en `train` a la vez. Lo que se balancea es solo lo que queda al quitar el test: `resto = prestamos.drop(test.index)`.'],
        ["len(test) == 120", '`test` tendría que tener 120 préstamos, el 30 % de los 400 de verdad: `prestamos.sample(frac=0.3, random_state=0)`.'],
        ["test['cliente'].is_unique and test['impago'].mean() < 0.2", 'El examen no se balancea ni se copia: tiene que parecerse a la realidad, con pocos impagos.'],
        ["train['impago'].mean() == 0.5", '`train` tendría que tener tantos impagos como pagados. Copia los impagos de `resto`, tantos como pagados haya **en `resto`**.'],
        ["train[train['impago'] == 0]['cliente'].is_unique and train['cliente'].nunique() > 270", 'En `train` tienen que estar todos los pagados que no son del examen, una sola vez. Se copian los impagos (oversampling), no se quitan pagados.'],
        ["repetidos == 0", '`repetidos` tendría que valer 0: ningún cliente del examen puede estar en el entrenamiento.'],
      ],
      pistas: [
        'El mensaje te dice qué falta para sacar 368 filas de donde hay 32. Para el segundo, imagina un préstamo impagado que se ha copiado 11 veces. Si después repartes las filas al azar, ¿dónde caen las copias?',
        'Uno: `replace=True` en el `sample` de los impagos. Dos: sube el bloque de separar. `test = prestamos.sample(frac=0.3, random_state=0)`, `resto = prestamos.drop(test.index)`, y los `impagos` y `pagados` salen de `resto`.',
      ],
      explicacion: [
        ['test = prestamos.sample(frac=0.3, random_state=0)', 'Lo primero: guardar el examen bajo llave, con los datos de verdad.'],
        ['resto = prestamos.drop(test.index)', 'Los otros 280. De aquí sale todo lo que ve el modelo.'],
        ['copias = impagos.sample(n=len(pagados), replace=True, random_state=0)', 'Las copias son de clientes de `resto`, así que ninguna puede acabar en el examen.'],
      ],
      errores: [
        'Poner solo el `replace=True` y seguir. Entonces **todos** los impagos del examen (107 filas) son copias de clientes que el modelo ya ha visto. No tiene que aprender nada: le basta con acordarse.',
        'Balancear el examen "para que sea justo". Lo justo es que se parezca a lo que vendrá: cerca de un 8 % de impagos, no un 50 %.',
        'Creer que con undersampling no importa el orden. Ahí no hay copias, pero si balanceas antes de separar, el examen también sale al 50 %, y la precisión, hinchada.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un banco va a montar un aviso de fraude al instante. Tiene seis indicadores de cada operación (`V4`, `V10`…, con nombre en clave por privacidad) y el importe. Consultar cada uno en tiempo real cuesta dinero, así que solo pagará los que se relacionen de verdad con el fraude. Un analista ha mirado las correlaciones y propone quedarse con **uno**. (Datos reales y anónimos de tarjetas europeas; un recorte de 10.000 operaciones.)',
      enunciado: 'En `fraude_tarjeta.csv`, `Class` es 1 si la operación era fraude.\n• Guarda en `porcentaje` el porcentaje de fraude, con dos decimales.\n• Un modelo que siempre dice "no es fraude": guarda en `acc_vago`, `prec_vago`, `rec_vago` y `f1_vago` su accuracy, precisión, recall y F1.\n• Guarda en `balanceado` los datos tras un undersampling: todos los fraudes y otras tantas operaciones normales al azar, con `random_state=0`.\n• Crea la función `fuertes(tabla)`, que **devuelve** la lista de columnas (sin `Class`) con una correlación con `Class` de más de 0.6, **sin mirar el signo** y en el orden de la tabla.\n• Guarda en `antes` y `despues` las columnas fuertes de los datos originales y de los balanceados.\nMuéstralo como en la salida.',
      archivos: ['fraude_tarjeta.csv'],
      codigoInicial: `import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

datos = pd.read_csv("fraude_tarjeta.csv")
`,
      salida: `Fraude: 1.58 %
Modelo vago: 0.984 0.0 0.0 0.0
Filas: 10000 → 316
Antes: ['V14']
Después: ['V4', 'V10', 'V11', 'V12', 'V14']`,
      solucion: `import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

datos = pd.read_csv("fraude_tarjeta.csv")

porcentaje = round(datos["Class"].mean() * 100, 2)
print("Fraude:", porcentaje, "%")

vago = [0] * len(datos)
acc_vago = accuracy_score(datos["Class"], vago)
prec_vago = precision_score(datos["Class"], vago, zero_division=0)
rec_vago = recall_score(datos["Class"], vago)
f1_vago = f1_score(datos["Class"], vago)
print("Modelo vago:", round(acc_vago, 3), prec_vago, rec_vago, f1_vago)

fraudes = datos[datos["Class"] == 1]
normales = datos[datos["Class"] == 0]
muestra = normales.sample(n=len(fraudes), random_state=0)
balanceado = pd.concat([fraudes, muestra], ignore_index=True)
print("Filas:", len(datos), "→", len(balanceado))

def fuertes(tabla):
    """Las columnas que más se mueven con el fraude."""
    corr = tabla.corr()["Class"].drop("Class")
    return list(corr[corr.abs() > 0.6].index)

antes = fuertes(datos)
despues = fuertes(balanceado)
print("Antes:", antes)
print("Después:", despues)`,
      tambienValen: [
        `import pandas as pd
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score

datos = pd.read_csv("fraude_tarjeta.csv")
porcentaje = round(datos["Class"].value_counts(normalize=True)[1] * 100, 2)
print(f"Fraude: {porcentaje} %")
datos_vago = pd.Series(0, index=datos.index)
acc_vago = accuracy_score(datos["Class"], datos_vago)
prec_vago = precision_score(datos["Class"], datos_vago)
rec_vago = recall_score(datos["Class"], datos_vago)
f1_vago = f1_score(datos["Class"], datos_vago)
print(f"Modelo vago: {acc_vago:.3f} {prec_vago} {rec_vago} {f1_vago}")
cuantos = (datos["Class"] == 1).sum()
balanceado = pd.concat([datos[datos["Class"] == 0].sample(cuantos, random_state=0), datos[datos["Class"] == 1]])
print(f"Filas: {datos.shape[0]} → {balanceado.shape[0]}")
def fuertes(tabla):
    lista = []
    for columna in tabla.columns:
        if columna != "Class" and abs(tabla[columna].corr(tabla["Class"])) > 0.6:
            lista.append(columna)
    return lista
antes, despues = fuertes(datos), fuertes(balanceado)
print(f"Antes: {antes}")
print(f"Después: {despues}")`,
      ],
      pruebas: [
        ["porcentaje == 1.58", '`porcentaje` tendría que valer 1.58: la media de `Class`, por 100 y con dos decimales.'],
        ["round(float(acc_vago), 3) == 0.984", '`acc_vago` tendría que ser 0.984. El modelo vago es una lista de ceros tan larga como la tabla: `[0] * len(datos)`.'],
        ["float(prec_vago) == 0 and float(rec_vago) == 0 and float(f1_vago) == 0", '`prec_vago`, `rec_vago` y `f1_vago` tendrían que ser 0: el modelo vago no pilla ningún fraude. El orden es siempre lo real, `datos["Class"]`, y después la predicción.'],
        ["(balanceado['Class'] == 1).sum() == 158", 'En `balanceado` tienen que estar los **158** fraudes, una vez cada uno.'],
        ["(balanceado['Class'] == 0).sum() == 158", 'En `balanceado` tiene que haber tantas operaciones normales como fraudes: `normales.sample(n=len(fraudes), random_state=0)`.'],
        ["'Class' not in fuertes(datos)", '`Class` sale en la lista: claro, consigo misma tiene un 1. Quítala con `.drop("Class")`.'],
        ["fuertes(pd.DataFrame({'a': [1, 2, 3, 4], 'b': [4, 3, 2, 1], 'c': [1, 3, 3, 1], 'Class': [0, 0, 1, 1]})) != ['a']", 'Te dejas las correlaciones **negativas**. Un −0,76 es tan fuerte como un 0,76: usa `abs()` antes de comparar.'],
        ["fuertes(pd.DataFrame({'a': [1, 2, 3, 4], 'b': [4, 3, 2, 1], 'c': [1, 3, 3, 1], 'Class': [0, 0, 1, 1]})) == ['a', 'b']", '`fuertes` tendría que devolver los **nombres** de las columnas de la tabla que recibe con más de 0.6, sin mirar el signo: `list(corr[corr.abs() > 0.6].index)`.'],
        ["list(antes) == ['V14']", '`antes` tendría que ser `["V14"]`: `fuertes(datos)`.'],
        ["list(despues) == ['V4', 'V10', 'V11', 'V12', 'V14']", '`despues` tendría que ser `["V4", "V10", "V11", "V12", "V14"]`: `fuertes(balanceado)`.'],
      ],
      pistas: [
        'Son piezas que ya tienes: la media de una columna de ceros y unos, un modelo que es una lista de ceros, el undersampling de tres pasos y la columna `Class` de la matriz de correlación. Antes de comparar con 0.6, ¿qué haces con los negativos?',
        '`vago = [0] * len(datos)`; `normales.sample(n=len(fraudes), random_state=0)` y `pd.concat`; en `fuertes`, `corr = tabla.corr()["Class"].drop("Class")` y `list(corr[corr.abs() > 0.6].index)`.',
      ],
      explicacion: [
        ['vago = [0] * len(datos)', 'Una lista con 10.000 ceros: el modelo que no mira nada. Tiene un 98,4 % de aciertos.'],
        ['prec_vago = precision_score(datos["Class"], vago, zero_division=0)', 'No hay ningún aviso, y 0 entre 0 no se puede hacer. `zero_division=0` dice qué poner. Sin él, en Colab sale una advertencia.'],
        ['muestra = normales.sample(n=len(fraudes), random_state=0)', '158 normales de 9.842. Las demás se apartan: se pierde información, pero son muchas y muy parecidas.'],
        ['    corr = tabla.corr()["Class"].drop("Class")', 'De toda la matriz solo interesa una columna: cómo se mueve cada indicador con el fraude.'],
        ['    return list(corr[corr.abs() > 0.6].index)', 'En el índice están los nombres. `abs()` quita el signo solo para comparar.'],
      ],
      errores: [
        'Pagar solo por `V14`. La correlación se queda corta cuando hay tan pocos fraudes: 158 entre 10.000 casi no mueven el número. `V4` pasa de **0,36 a 0,75** al balancear, y con la primera tabla se habría descartado.',
        'Pensar que balancear sube todas. `V17` se queda donde estaba, en torno a 0,5, y el importe sigue cerca de 0: lo que cuesta una operación no la delata.',
        'Escribir en el informe que "la mitad de las operaciones son fraude" o usar esas correlaciones como si fueran las de la calle. La tabla balanceada sirve para **elegir** qué mirar. Lo que pasa de verdad está en la original: un 1,58 %.',
        'Contratar los cinco sin más. Varios se parecen entre sí (es la multicolinealidad que ya viste), y a lo mejor con dos o tres basta. Es la siguiente prueba.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una compañía de agua busca **fugas** en 6.000 contadores. Cada visita cuesta 60 €, y cada fuga encontrada ahorra 400 €. Hoy usa una regla sencilla. Un proveedor ofrece un modelo por 9.000 € al año: "En la prueba, el 94 % de las visitas encontraron una fuga". Para la prueba, él eligió **120 contadores con fuga y 120 sin fuga**. (Datos inventados.)',
      enunciado: 'En `contadores_agua.csv` hay un contador por fila: `fuga` (`"Sí"` o `"No"`), los avisos de `modelo` y de `regla` (0 o 1), y `en_la_prueba`, que dice si el proveedor lo usó en su prueba.\n• Crea la función `medir(tabla, columna)`. Compara las fugas con los avisos de esa `columna` y **devuelve** la precisión y el recall, con dos decimales.\n• Crea la función `neto(tabla, columna)`, que **devuelve** 400 € por cada fuga avisada menos 60 € por cada aviso.\n• Muestra las métricas del modelo en la prueba, las del modelo en **todos** los contadores y las de la regla en todos.\n• Guarda en `neto_modelo` lo que deja el modelo en todos los contadores, con la licencia descontada, y en `neto_regla`, lo que deja la regla.\n• Guarda en `decision` el texto `"modelo"` o `"regla"`: la que deja más dinero.\nMuéstralo como en la salida.',
      archivos: ['contadores_agua.csv'],
      codigoInicial: `import pandas as pd
from sklearn.metrics import precision_score, recall_score

contadores = pd.read_csv("contadores_agua.csv")
licencia = 9000
`,
      salida: `Modelo, en la prueba: (0.94, 0.9)
Modelo, en todos: (0.25, 0.9)
Regla, en todos: (0.6, 0.5)
Neto del modelo: 8280 €
Neto de la regla: 18000 €
Nos quedamos con: regla`,
      solucion: `import pandas as pd
from sklearn.metrics import precision_score, recall_score

contadores = pd.read_csv("contadores_agua.csv")
licencia = 9000

def medir(tabla, columna):
    """La precisión y el recall de unos avisos."""
    real = tabla["fuga"].map({"Sí": 1, "No": 0})
    precision = round(precision_score(real, tabla[columna]), 2)
    recall = round(recall_score(real, tabla[columna]), 2)
    return precision, recall

def neto(tabla, columna):
    """Lo que ahorran las fugas encontradas menos las visitas."""
    encontradas = ((tabla["fuga"] == "Sí") & (tabla[columna] == 1)).sum()
    return encontradas * 400 - tabla[columna].sum() * 60

prueba = contadores[contadores["en_la_prueba"] == "Sí"]
print("Modelo, en la prueba:", medir(prueba, "modelo"))
print("Modelo, en todos:", medir(contadores, "modelo"))
print("Regla, en todos:", medir(contadores, "regla"))

neto_modelo = neto(contadores, "modelo") - licencia
neto_regla = neto(contadores, "regla")
print("Neto del modelo:", neto_modelo, "€")
print("Neto de la regla:", neto_regla, "€")

if neto_modelo > neto_regla:
    decision = "modelo"
else:
    decision = "regla"
print("Nos quedamos con:", decision)`,
      tambienValen: [
        `import pandas as pd
from sklearn.metrics import precision_score, recall_score

contadores = pd.read_csv("contadores_agua.csv")
licencia = 9000
def medir(tabla, columna):
    avisados = tabla[tabla[columna] == 1]
    con_fuga = tabla[tabla["fuga"] == "Sí"]
    precision = (avisados["fuga"] == "Sí").mean()
    recall = con_fuga[columna].mean()
    return round(float(precision), 2), round(float(recall), 2)
def neto(tabla, columna):
    avisados = tabla[tabla[columna] == 1]
    return (avisados["fuga"] == "Sí").sum() * 400 - len(avisados) * 60
casos = [("Modelo, en la prueba:", contadores[contadores["en_la_prueba"] == "Sí"], "modelo"),
         ("Modelo, en todos:", contadores, "modelo"), ("Regla, en todos:", contadores, "regla")]
for texto, tabla, columna in casos:
    print(texto, medir(tabla, columna))
neto_modelo = neto(contadores, "modelo") - licencia
neto_regla = neto(contadores, "regla")
print(f"Neto del modelo: {neto_modelo} €")
print(f"Neto de la regla: {neto_regla} €")
decision = "modelo" if neto_modelo > neto_regla else "regla"
print(f"Nos quedamos con: {decision}")`,
      ],
      pruebas: [
        ["len(medir(contadores, 'modelo')) == 2", '`medir` tendría que devolver dos datos en el mismo `return`: `return precision, recall`.'],
        ["[float(v) for v in medir(contadores, 'modelo')] != [0.9, 0.25]", 'La precisión y el recall salen **intercambiados**. Primero lo real y después el aviso: `precision_score(real, tabla[columna])`.'],
        ["float(medir(contadores, 'modelo')[0]) != 0.94", 'Mides siempre la prueba del proveedor. Dentro de `medir` usa `tabla`, lo que recibe.'],
        ["[float(v) for v in medir(contadores, 'modelo')] == [0.25, 0.9]", 'En todos los contadores, `medir` del modelo tendría que dar 0.25 y 0.9. Pasa `fuga` a 1 y 0 con `map({"Sí": 1, "No": 0})` y compárala con `tabla[columna]`.'],
        ["[float(v) for v in medir(contadores, 'regla')] == [0.6, 0.5]", '`medir` de la regla tendría que dar 0.6 y 0.5. Usa la `columna` que recibe, no siempre `"modelo"`.'],
        ["[float(v) for v in medir(contadores[contadores['en_la_prueba'] == 'Sí'], 'modelo')] == [0.94, 0.9]", 'En la prueba, `medir` del modelo tendría que dar 0.94 y 0.9. Dentro usa `tabla`, lo que recibe, y no `contadores`.'],
        ["neto(contadores, 'regla') == 18000", '`neto` de la regla tendría que dar 18000: 60 fugas a 400 € menos 100 visitas a 60 €. Se paga la visita de **cada** aviso, haya fuga o no.'],
        ["neto_modelo != 17280", 'Falta descontar la licencia: `neto(contadores, "modelo") - licencia`.'],
        ["neto_modelo != 27300", 'Ese es el neto en la **prueba** del proveedor, donde casi no hay contadores sin fuga. Calcúlalo con todos: `neto(contadores, "modelo") - licencia`.'],
        ["neto_modelo == 8280", '`neto_modelo` tendría que valer 8280: 108 fugas a 400 €, menos 432 visitas a 60 €, menos la licencia.'],
        ["neto_regla == 18000", '`neto_regla` tendría que valer 18000: `neto(contadores, "regla")`, sin licencia.'],
        ["decision == 'regla'", '`decision` tendría que ser `"regla"`: 18.000 € son más que 8.280.'],
      ],
      pistas: [
        'Las dos funciones reciben una tabla y el nombre de una columna. Así sirven para la prueba y para todos, para el modelo y para la regla. ¿Cuántos contadores **sin** fuga hay en la prueba, y cuántos en la calle? Ahí está la diferencia.',
        'En `medir`: `real = tabla["fuga"].map({"Sí": 1, "No": 0})` y las métricas con `(real, tabla[columna])`. En `neto`: `((tabla["fuga"] == "Sí") & (tabla[columna] == 1)).sum()` por 400, menos `tabla[columna].sum() * 60`. La prueba: `contadores[contadores["en_la_prueba"] == "Sí"]`.',
      ],
      explicacion: [
        ['    real = tabla["fuga"].map({"Sí": 1, "No": 0})', 'El 1 es lo que buscas. `modelo` y `regla` ya venían en 0 y 1.'],
        ['    return encontradas * 400 - tabla[columna].sum() * 60', 'Se gana solo con las fugas de verdad, y se paga cada visita.'],
        ['print("Modelo, en la prueba:", medir(prueba, "modelo"))', 'Sale lo que dice el proveedor: no ha mentido.'],
        ['print("Modelo, en todos:", medir(contadores, "modelo"))', 'El recall es el mismo, 0,9. La precisión cae de 0,94 a **0,25**: en la calle hay 5.880 contadores sin fuga, y con que se equivoque en unos pocos de cada cien salen 324 visitas para nada.'],
        ['neto_modelo = neto(contadores, "modelo") - licencia', 'Con todos los contadores y la licencia: lo que pasaría de verdad.'],
      ],
      errores: [
        'Firmar por el 94 %. No es falso, pero solo vale en un mundo donde **la mitad** de los contadores pierde agua. Aquí son 2 de cada 100. Con los datos de la prueba, el modelo parecía dejar 27.300 €: deja 8.280.',
        'Decir que el modelo es malo. Encuentra 48 fugas más que la regla. El problema es lo que cuesta: 332 visitas más, unos **415 €** por cada fuga extra, y cada una ahorra 400.',
        'Fijarte solo en el recall porque "no cambia". Justo por eso no avisa: solo mira los contadores con fuga, y le da igual cuántos haya sin ella. La que nota las proporciones es la **precisión**.',
        'Cerrar la puerta. Propón tres cosas al proveedor: subir el umbral para avisar menos, repetir la prueba con contadores **al azar** y cobrar por fuga encontrada. Y pregunta qué ahorra de verdad una fuga: si fueran más de 603 € en vez de 400, ganaría el modelo.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Lo primero, contar: `df["fraude"].value_counts(normalize=True)`.',
      'El **listón**: cuánto acierta quien contesta siempre lo más frecuente. Una accuracy por debajo no vale nada.',
      '**Precisión** = `VP / (VP + FP)`: ¿me puedo fiar de un aviso? **Recall** = `VP / (VP + FN)`: ¿se me escapa mucho?',
      'Siempre `(y_true, y_pred)`, y el **1** es el caso raro.',
      'Bajar el umbral sube el recall y suele bajar la precisión. Elige por el **coste** de cada error.',
      '**Undersampling**: `normales.sample(n=len(raros), random_state=0)`. Si te sobran datos.',
      '**Oversampling**: `raros.sample(n=len(normales), replace=True, random_state=0)`. Copias, no información nueva.',
      'Orden: **separar → balancear solo el entrenamiento → examinar con las proporciones de verdad**.',
    ],
    codigo: `import pandas as pd
from sklearn.metrics import confusion_matrix, accuracy_score, precision_score, recall_score, f1_score

df = pd.DataFrame({
    "riesgo": [92, 75, 71, 64, 55, 48, 40, 33, 25, 18, 12, 7],
    "fraude": [1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0]
})

# 1. ¿Está desbalanceado? ¿Cuál es el listón?
print(df["fraude"].value_counts(normalize=True))

# 2. De la nota de riesgo al aviso, y las métricas
aviso = (df["riesgo"] >= 60).astype(int)
print(confusion_matrix(df["fraude"], aviso))
print("Accuracy:", round(accuracy_score(df["fraude"], aviso), 2))
print("Precisión:", precision_score(df["fraude"], aviso))
print("Recall:", round(recall_score(df["fraude"], aviso), 2))
print("F1:", round(f1_score(df["fraude"], aviso), 2))

# 3. Balancear (solo los datos para aprender)
raros = df[df["fraude"] == 1]
normales = df[df["fraude"] == 0]
under = pd.concat([raros, normales.sample(n=len(raros), random_state=0)])
over = pd.concat([normales, raros.sample(n=len(normales), replace=True, random_state=0)])
print(len(df), "→ under:", len(under), "· over:", len(over))`,
  },

  test: [
    {
      pregunta: 'Te ofrecen un modelo que detecta averías con un **99 %** de aciertos. ¿Qué preguntas primero?',
      opciones: [
        'Qué parte de las máquinas se avería: si es el 1 %, decir siempre "todo bien" acierta lo mismo',
        'Cuánto tarda en dar el resultado',
        'Si se puede llegar al 99,9 %',
        'Nada: con un 99 % se compra',
      ],
      correcta: 0,
      explicacion: 'Sin saber lo raro que es el caso, la accuracy no dice nada. Con el **listón** en la mano, pide la precisión y el recall: cuántos avisos son de verdad y cuántas averías se escapan.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `from sklearn.metrics import precision_score, recall_score

y_true = [1, 1, 1, 1, 0, 0, 0, 0]
y_pred = [1, 0, 0, 0, 1, 0, 0, 0]
print(precision_score(y_true, y_pred), recall_score(y_true, y_pred))`,
      opciones: ['`0.5 0.25`', '`0.25 0.5`', '`0.5 0.5`', '`0.5 0.625`'],
      correcta: 0,
      explicacion: 'Hay **2 avisos** y 1 es bueno: precisión 0,5. Hay **4 casos** de verdad y se pilla 1: recall 0,25. Si te salen al revés, has empezado por lo real en la precisión.',
    },
    {
      pregunta: 'Vas a entrenar un modelo con 5.000 clientes, de los que 200 se han dado de baja. Quieres copiar bajas para igualar. ¿Cuándo lo haces?',
      opciones: [
        'Después de separar el test, y solo con los datos de entrenamiento',
        'Al principio, con toda la tabla, para no olvidarlo',
        'Después de separar, en los dos trozos por igual',
        'Solo en el test, que es donde se mide',
      ],
      correcta: 0,
      explicacion: 'Si copias antes, el mismo cliente cae en los dos lados y el modelo se examina con preguntas ya vistas. Y el test se queda como la **realidad**: con un 4 % de bajas.',
    },
    {
      pregunta: 'Un sistema avisa cuando el riesgo pasa de 80. Lo bajas a 50. ¿Qué esperas?',
      opciones: [
        'Más avisos: sube o se queda igual el recall, y la precisión normalmente baja',
        'Suben las dos, porque el sistema se esfuerza más',
        'Sube la precisión y baja el recall',
        'Nada: el modelo es el mismo',
      ],
      correcta: 0,
      explicacion: 'Al avisar más, pillas todo lo de antes y quizá algo más: el recall **nunca** baja. Pero entre los nuevos avisos suele haber más falsas alarmas. Si compensa o no lo dice el coste de cada error.',
    },
    {
      pregunta: 'Una compañera ha balanceado una tabla de siniestros al 50 % y escribe en el informe: "La mitad de nuestros clientes tiene un siniestro al año". ¿Qué le dices?',
      opciones: [
        'Que ese 50 % lo ha fabricado ella: para describir el negocio se usa la tabla original',
        'Que está bien, porque la muestra es al azar',
        'Que tendría que haber copiado siniestros en vez de quitar clientes',
        'Que use la mediana en vez del porcentaje',
      ],
      correcta: 0,
      explicacion: 'Balancear cambia las proporciones **a propósito**, para comparar los dos grupos o para entrenar un modelo. Cualquier porcentaje o media general que salga de ahí está inventado, tanto si se quitan filas como si se copian.',
    },
  ],
};
