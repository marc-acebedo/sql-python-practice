// Tema PY-17 · EDA: qué es y visualizar para explorar
// `grafico` y `dibujo` funcionan como en py-15.js. Aquí se estrenan el violín y el mapa de calor (ver js/graficos.js).
// Datos: coursera.csv va sin la columna `skills`. Todos los demás son inventados (py notas/hacer_datos_py17.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn'],

  paraQue: 'Te pasan un archivo que no has visto nunca y te piden conclusiones para el viernes. Si calculas la media y la envías, puedes estar resumiendo filas repetidas, un cero de más o dos grupos que no se parecen en nada. El **análisis exploratorio** (EDA) es mirar los datos **antes** de fiarte de ellos: qué hay, qué falta, qué es raro y qué va junto con qué.',

  explicacion: {
    bullets: [
      '**EDA** son las siglas en inglés de "análisis exploratorio de datos". Es lo primero que se hace en cualquier análisis.',
      'Responde a cuatro preguntas: ¿qué tengo?, ¿qué falta o está mal?, ¿cómo se reparten los valores?, ¿qué cosas van juntas?',
      '**No es una lista que se hace una vez.** Lo que descubres te lleva a otra pregunta, y a veces a volver atrás. Es un ir y venir.',
      'Un valor raro no es siempre un error. Primero se **investiga** de dónde sale, y después se decide.',
      'Un hueco tampoco se tapa sin pensar. Pregunta **a quién** le falta el dato: si les falta a todos los del mismo tipo, ya es una conclusión.',
      'La **distribución** es la forma en que se reparten los valores: cuáles son normales, cuáles son raros y si hay uno o varios grupos. Se ve con un histograma.',
      'El **violín** es una caja a la que se le ve la forma: donde es más ancho, hay más datos.',
      'El **mapa de calor** es una tabla pintada: cuanto más intenso es el color, mayor es el número.',
    ],
    sintaxis: [
      { codigo: 'df.shape', nota: '**¿Qué tengo?** Cuántas filas y cuántas columnas.' },
      { codigo: 'df.isnull().sum()', nota: '**¿Qué falta?** Los huecos de cada columna.' },
      { codigo: 'df.duplicated().sum()', nota: '**¿Qué sobra?** Las filas que ya habían salido antes, idénticas.' },
      { codigo: 'df["precio"].describe()', nota: '**¿Qué es imposible?** Mira el mínimo y el máximo: un precio negativo o una edad de 230.' },
      { codigo: 'plt.hist(df["precio"], bins=20)', nota: '**¿Cómo se reparte?** La forma de una columna.' },
      { codigo: 'sns.violinplot(data=df, x="tienda", y="precio")', nota: '**¿Es igual en todos los grupos?** Un violín por tienda.' },
      { codigo: 'sns.heatmap(tabla, annot=True)', nota: '**¿Dónde se concentra?** Una tabla de números, en colores. `annot=True` escribe el número en cada casilla.' },
    ],
    operadoresTitulo: 'Las formas que verás en un histograma',
    operadoresColumnas: ['Forma', 'Qué quiere decir'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Normal', significa: 'Una **campana**: lo habitual está en el centro y se reparte igual a los dos lados. La media sirve', ejemplo: 'La altura' },
      { op: 'Uniforme', significa: '**Plana**: todos los valores salen más o menos lo mismo', ejemplo: 'Tirar un dado' },
      { op: 'Sesgada a la derecha', significa: 'Una **cola larga hacia los valores altos**. Unos pocos tiran de la media hacia arriba: usa la mediana', ejemplo: 'Los sueldos' },
      { op: 'Sesgada a la izquierda', significa: 'La cola va hacia los **valores bajos**: casi todos están arriba', ejemplo: 'Notas de cursos' },
      { op: 'Dos montañas', significa: 'Hay **dos grupos mezclados**. La media cae en medio, donde no hay casi nadie: sepáralos', ejemplo: 'Comida y cena' },
      { op: 'Poisson', significa: 'Cuántas veces pasa algo **en un rato fijo**, cuando pasa pocas veces', ejemplo: 'Averías al día' },
      { op: 'Binomial', significa: 'Cuántos **aciertos** hay en un número fijo de intentos', ejemplo: 'Ventas en 10 visitas' },
    ],
    ejemplos: [
      {
        titulo: 'El primer vistazo a unos datos nuevos',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": [101, 102, 103, 103, 104, 105],
    "ciudad": ["Girona", "Reus", None, None, "Lleida", "Reus"],
    "importe": [42.5, 38.0, 51.0, 51.0, -20.0, None]
})

print("Filas y columnas:", pedidos.shape)
print("Repetidas:", pedidos.duplicated().sum())
print(pedidos.isnull().sum())
print(pedidos["importe"].describe())`,
        comentarios: [
          'Son cuatro líneas y ya hay tres sospechas: una fila repetida, tres huecos y un importe **negativo**.',
          'En `describe`, ve directo a `min` y `max`: ahí se esconden los valores imposibles.',
          'Todavía no se arregla nada. Primero se apunta y se pregunta: ese −20 puede ser un fallo… o una **devolución**.',
        ],
        minireto: {
          pregunta: 'Añade `pedidos = pedidos.drop_duplicates()` antes de los `print`. ¿Cuántos huecos quedan en `ciudad`?',
          respuesta: 'Uno. Los dos de antes eran **el mismo pedido**, contado dos veces. Por eso los repetidos se miran antes que los huecos.',
        },
      },
      {
        titulo: 'Un solo dato puede cambiar la conclusión',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ventas = pd.DataFrame({
    "mes": ["Ene", "Feb", "Mar", "Abr"] * 2,
    "producto": ["Café"] * 4 + ["Té"] * 4,
    "euros": [510, 495, 5200, 505, 610, 590, 605, 620]
})
print(ventas.groupby("producto")["euros"].mean())

plt.figure(figsize=(6, 4))
sns.barplot(data=ventas, x="mes", y="euros", hue="producto")
plt.title("¿Qué pasó con el café en marzo?")
plt.xlabel("Mes")
plt.ylabel("Euros")
plt.show()`,
        comentarios: [
          'La media dice que el café vende casi el triple que el té. El gráfico dice otra cosa: es **un mes**, y los demás gana el té.',
          'Seguramente alguien escribió 5200 en vez de 520. Pero eso no se supone: se pregunta.',
          '`hue="producto"` separa por color: una barra por cada producto, y la leyenda sale sola.',
        ],
        minireto: {
          pregunta: 'Cambia 5200 por 520 y ejecuta. ¿Quién vende más ahora?',
          respuesta: 'El té: unos 606 € de media, frente a 507. **La conclusión era justo la contraria**, por un cero.',
        },
      },
      {
        titulo: 'Cuatro formas de repartirse',
        codigo: `import numpy as np
import matplotlib.pyplot as plt

np.random.seed(42)      # para que salgan siempre los mismos números
formas = {
    "Normal": np.random.normal(50, 10, 1000),
    "Uniforme": np.random.uniform(0, 100, 1000),
    "Sesgada a la derecha": np.random.exponential(20, 1000),
    "Dos montañas": np.concatenate([np.random.normal(25, 6, 500),
                                    np.random.normal(75, 6, 500)])
}

fig, axes = plt.subplots(1, 4, figsize=(14, 3))
for ax, nombre in zip(axes, formas):
    datos = formas[nombre]
    ax.hist(datos, bins=30, color="skyblue", edgecolor="black")
    ax.axvline(np.mean(datos), color="red")
    ax.axvline(np.median(datos), color="green", linestyle="--")
    ax.set_title(nombre)
plt.tight_layout()
plt.show()`,
        comentarios: [
          '`np.random` inventa números con la forma que le pidas. Va bien para practicar el ojo.',
          'La línea roja es la **media** y la verde, la **mediana**. En la normal van juntas.',
          'En la sesgada se separan: la cola tira de la media. Cuando veas eso, da la mediana.',
          'Con dos montañas, las dos líneas caen en el **hueco**: ningún número solo resume bien esos datos.',
        ],
        minireto: {
          pregunta: 'Cambia `np.random.normal(75, 6, 500)` por `np.random.normal(35, 6, 500)`. ¿Se siguen viendo dos grupos?',
          respuesta: 'Casi no: las dos montañas se juntan en una más ancha. Que veas una sola montaña **no asegura** que haya un solo grupo.',
        },
      },
      {
        titulo: 'Caja y violín: los mismos datos, vistos mejor',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Edad de quien va al cine
cine = pd.DataFrame({
    "sesion": ["Matinal"] * 12 + ["Noche"] * 12,
    "edad": [6, 7, 7, 8, 8, 9, 36, 37, 38, 39, 40, 41,
             19, 21, 22, 22, 23, 23, 24, 24, 25, 26, 27, 29]
})
print(cine.groupby("sesion")["edad"].median())

fig, axes = plt.subplots(1, 2, figsize=(9, 4), sharey=True)
sns.boxplot(data=cine, x="sesion", y="edad", ax=axes[0])
axes[0].set_title("Caja")
sns.violinplot(data=cine, x="sesion", y="edad", cut=0,
               bw_adjust=0.5, ax=axes[1])
axes[1].set_title("Violín")
plt.show()`,
        comentarios: [
          'Las dos medianas casi coinciden: 22,5 y 23,5 años. ¿El mismo público? No: por la mañana van **niños con sus padres**, y de 22 años no hay nadie.',
          'La caja solo dice que por la mañana hay más variedad. El violín enseña las **dos barrigas**.',
          '`ax=axes[0]` le dice a Seaborn en qué hueco tiene que dibujar.',
          'El violín suaviza la forma y puede alargarse hasta edades que no existen. Con `cut=0` acaba en el dato más pequeño y en el más grande. Con `bw_adjust=0.5` suaviza la mitad, y las barrigas se ven mejor.',
        ],
        minireto: {
          pregunta: 'Quita `cut=0`. ¿Qué edades aparecen en la sesión matinal?',
          respuesta: 'Edades **negativas**. No están en los datos: las dibuja el violín al suavizar. Si lo presentas así, alguien te lo preguntará.',
        },
      },
      {
        titulo: 'Del listado al mapa de calor',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Una fila por cada café vendido
cafes = pd.DataFrame({
    "dia": ["Lunes"] * 20 + ["Martes"] * 20,
    "franja": ["1. Mañana"] * 14 + ["2. Tarde"] * 6
            + ["1. Mañana"] * 9 + ["2. Tarde"] * 11
})

# ¿Cuántas filas hay de cada combinación?
tabla = pd.crosstab(cafes["franja"], cafes["dia"])
print(tabla)

plt.figure(figsize=(5, 3))
sns.heatmap(tabla, annot=True, cmap="Reds")
plt.title("El lunes, los cafés se venden por la mañana")
plt.show()`,
        comentarios: [
          '`pd.crosstab(filas, columnas)` cuenta cuántas veces sale cada pareja, y deja la tabla lista para pintar.',
          'El mapa solo admite **números**. Los nombres van en el índice y en las columnas de la tabla.',
          '`cmap` es la paleta. `"Reds"` va de claro a oscuro, que es lo que pide una cantidad: más es más intenso.',
          'Los números delante de las franjas ("1. Mañana") son un truco para que no se ordenen por el alfabeto.',
        ],
        minireto: {
          pregunta: 'Añade `normalize="columns"` dentro de `pd.crosstab`. ¿Qué dicen ahora las casillas?',
          respuesta: 'La **parte** de cada día: el lunes, 0,7 de los cafés son por la mañana. Cada columna suma 1, y así puedes comparar días con ventas muy distintas.',
        },
      },
      {
        titulo: 'Pareto: por dónde empezar',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt

averias = pd.DataFrame({
    "causa": ["Batería", "Pantalla", "Botones", "Altavoz", "Carcasa"],
    "casos": [90, 62, 24, 14, 10]
})
averias = averias.sort_values("casos", ascending=False)
averias["parte"] = averias["casos"] / averias["casos"].sum() * 100
averias["acumulado"] = averias["parte"].cumsum()     # va sumando
print(averias)

fig, ax1 = plt.subplots(figsize=(6, 4))
ax1.bar(averias["causa"], averias["casos"], color="lightblue")
ax1.set_ylabel("Casos")
ax2 = ax1.twinx()      # otro eje, a la derecha
ax2.plot(averias["causa"], averias["acumulado"], color="orange", marker="o")
ax2.set_ylabel("% acumulado")
ax2.set_ylim(0, 105)
plt.title("Con la batería y la pantalla se arreglan 3 de cada 4")
plt.show()`,
        comentarios: [
          'La idea de **Pareto** es que unas pocas causas provocan casi todo el problema. Se suele decir 80/20, pero no es una ley: hay que mirarlo.',
          '`cumsum()` va sumando fila a fila: 45, 45 + 31, 76 + 12… Solo tiene sentido con la tabla **ya ordenada**.',
          '`ax1.twinx()` crea un segundo eje a la derecha, para poner juntos casos y porcentajes.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `sort_values` y pon la pantalla la última en los datos. ¿Qué le pasa a la línea naranja?',
          respuesta: 'Sube despacio y pega un salto al final. Sigue acabando en 100, pero ya no contesta a "¿por dónde empiezo?".',
        },
      },
      {
        titulo: 'El mismo dato, con contexto y sin él',
        codigo: `import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
altas = [80, 74, 69, 63, 58, 52, 47, 41, 36, 39, 43, 46]

plt.figure(figsize=(10, 4))
plt.subplot(1, 2, 1)
plt.plot(meses[8:], altas[8:], marker="o", color="green")
plt.title("Lo que enseñan: subimos")

plt.subplot(1, 2, 2)
plt.plot(meses, altas, marker="o", color="gray")
plt.plot(meses[8:], altas[8:], marker="o", color="green")
plt.ylim(0, 90)
plt.title("El año entero: seguimos lejos de enero")
plt.show()`,
        comentarios: [
          'Los dos gráficos dicen la verdad, pero el primero **se deja los datos** que no le convienen.',
          'Otros fallos que despistan: elegir mal el tipo de gráfico, meter demasiadas cosas en uno solo y cortar el eje de unas barras.',
          'Con los colores: pocos, con contraste y sin llevar la contraria a la costumbre (pérdidas en verde). Hay gente que no distingue el rojo del verde.',
          'Y el más común: un número **sin nada con qué compararlo**. "36 altas" no es ni bueno ni malo hasta que sabes las del año pasado.',
        ],
        minireto: {
          pregunta: 'En el segundo gráfico, cambia `plt.ylim(0, 90)` por `plt.ylim(35, 50)`. ¿Qué se pierde?',
          respuesta: 'La primera parte del año se sale del gráfico y vuelve a parecer que todo va bien. **Los ejes también esconden datos.**',
        },
      },
    ],
    erroresTipicos: [
      'Calcular primero y mirar después. La media de una columna con repetidos y con un cero de más sale **sin ningún error**.',
      'Borrar lo que molesta: un valor raro puede ser el mejor cliente, y un hueco puede decir algo.',
      'Pasarle a `sns.heatmap` una tabla con una columna de texto. Solo pinta números: los nombres van en el índice.',
      'Ver `1e+02` en una casilla del mapa. Es un 100 escrito de forma rara: añade `fmt=".0f"` para verlo sin decimales.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una empresa de 40 personas prepara una oferta de trabajo. Recursos Humanos quiere escribir: **"Sueldo medio en la empresa: 2.470 €"**. Es verdad: la media es la línea roja. ¿Qué les dices?',
      dibujo: `import matplotlib.pyplot as plt
sueldos = [1500, 1520, 1550, 1580, 1600, 1600, 1620, 1650, 1650, 1680, 1700, 1700, 1720, 1750, 1750, 1780, 1800, 1800, 1820, 1850,
           1850, 1880, 1900, 1900, 1920, 1950, 1980, 2000, 2050, 2100, 2150, 2200, 2300, 2400, 2600, 4800, 5500, 6500, 7800, 9500]
plt.figure(figsize=(7, 4))
plt.hist(sueldos, bins=16, color="skyblue", edgecolor="black")
plt.axvline(sum(sueldos) / len(sueldos), color="red")
plt.title("Sueldo al mes de las 40 personas (en rojo, la media)")
plt.xlabel("Euros al mes")
plt.ylabel("Personas")
plt.show()`,
      opciones: [
        { texto: 'Que den la mediana, unos 1.850 €: la media la suben unos pocos sueldos muy altos', porque: 'La cola va hacia la derecha: cinco sueldos de 4.800 € o más tiran de la media. Solo **6 de las 40** personas cobran más que esos 2.470 €. Quien entre esperando eso se sentirá engañado.' },
        { texto: 'Que está bien: la media resume a toda la plantilla', porque: 'Resume bien cuando los datos forman una campana. Aquí, 34 de 40 personas cobran **menos** que la media: no describe a casi nadie.' },
        { texto: 'Que borren los cinco sueldos altos, porque son errores', porque: 'Que sean raros no quiere decir que estén mal: son los de dirección. Se investigan antes de tocarlos. Con la mediana no hace falta borrar nada.' },
        { texto: 'Que hay dos montañas, así que habría que dar dos medias', porque: 'Montaña solo hay una, entre 1.500 y 2.600 €. Lo de la derecha son personas sueltas, muy separadas entre sí: eso es una **cola**, no otro grupo.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Todo el equipo comercial tiene que aprender un programa nuevo, y la directora ha pedido una cosa: **"Que nadie se quede atrás"**. Hay dos academias. Las dos presumen de un **7 de nota media** entre sus alumnos. ¿Cuál eliges?',
      dibujo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
notas = pd.DataFrame({
    "academia": ["Academia A"] * 20 + ["Academia B"] * 20,
    "nota": [6, 6, 6.5, 6.5, 7, 7, 7, 7, 7, 7.5, 7.5, 7.5, 8, 7, 6.5, 7, 7.5, 7, 6.5, 8,
             2, 2.5, 3, 3, 3, 3, 3.5, 4, 9, 9, 9.5, 9.5, 9.5, 9.5, 10, 10, 10, 10, 10, 10]
})
plt.figure(figsize=(6, 4))
sns.violinplot(data=notas, x="academia", y="nota", cut=0, bw_adjust=0.5, density_norm="width")
plt.title("Nota que ponen los alumnos al curso")
plt.xlabel("")
plt.ylabel("Nota (0 a 10)")
plt.show()`,
      opciones: [
        { texto: 'La A: casi todas sus notas están cerca del 7', porque: 'Su violín es una sola barriga, entre 6 y 8. No entusiasma, pero **no deja a nadie fuera**, que es lo que se ha pedido.' },
        { texto: 'La B: tiene muchos dieces', porque: 'Es verdad, pero tiene otra barriga abajo, entre 2 y 4: 8 de sus 20 alumnos. Son justo los que **se quedan atrás**. Si solo hiciera falta formar a unos pocos expertos, sería otra historia.' },
        { texto: 'Da igual: las dos tienen la misma media', porque: 'La media es la misma, pero sale de repartos opuestos. En la B casi nadie ha puesto un 7: o les encanta o lo sufren.' },
        { texto: 'La B: su violín es más alto, así que tiene más alumnos', porque: 'Tienen 20 cada una. La altura dice **entre qué notas** se mueven, y la anchura, dónde hay más gente.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Un gimnasio va a gastar **60.000 €** en ampliar la sala. El gerente lo ve claro: "Voy por la tarde y no cabe nadie. Estamos llenos". Tú tienes la ocupación de una semana, en %, por día y por hora de entrada. (Datos inventados.)',
      enunciado: 'Completa los huecos: el **mapa de calor** con los números dentro de cada casilla, el nombre del eje de abajo, la ocupación **media** de la semana y cuántas casillas llegan al 90 %.',
      plantilla: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ocupacion = pd.DataFrame({
    "Lunes": [38, 15, 42, 20, 97],
    "Martes": [35, 18, 45, 22, 95],
    "Miércoles": [40, 14, 44, 25, 98],
    "Jueves": [36, 17, 40, 21, 72],
    "Viernes": [25, 20, 33, 18, 41]
}, index=["7 h", "10 h", "13 h", "16 h", "19 h"])

plt.figure(figsize=(7, 4))
sns.[[heatmap]](ocupacion, [[annot]]=True, cmap="Reds")
plt.title("Ocupación del gimnasio (%)")
plt.[[xlabel]]("Día")
plt.ylabel("Hora de entrada")
plt.show()

media = ocupacion.mean().[[mean]]()
llenas = (ocupacion [[>=]] 90).sum().sum()
print("Ocupación media:", round(media, 1), "%")
print("Casillas casi llenas:", llenas, "de", ocupacion.size)`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ocupacion = pd.DataFrame({
    "Lunes": [38, 15, 42, 20, 97],
    "Martes": [35, 18, 45, 22, 95],
    "Miércoles": [40, 14, 44, 25, 98],
    "Jueves": [36, 17, 40, 21, 72],
    "Viernes": [25, 20, 33, 18, 41]
}, index=["7 h", "10 h", "13 h", "16 h", "19 h"])

plt.figure(figsize=(7, 4))
sns.heatmap(ocupacion, annot=True, cmap="Reds")
plt.title("Ocupación del gimnasio (%)")
plt.xlabel("Día")
plt.ylabel("Hora de entrada")
plt.show()

media = ocupacion.mean().mean()
llenas = (ocupacion >= 90).sum().sum()
print("Ocupación media:", round(media, 1), "%")
print("Casillas casi llenas:", llenas, "de", ocupacion.size)`,
      salida: `Ocupación media: 38.8 %
Casillas casi llenas: 3 de 25`,
      grafico: true,
      pistas: [
        'El mapa de calor es de Seaborn, y su nombre en inglés está en "La estructura". Los números de dentro son "anotaciones". Para la media: ya hay una media por día, y falta la media de esas cinco.',
        'El gráfico: `heatmap` y `annot`. El eje de abajo: `xlabel`. La media de las medias: `mean`. Y "llegar al 90" incluye el 90: `>=`.',
      ],
      explicacion: [
        ['sns.heatmap(ocupacion, annot=True, cmap="Reds")', 'Cada número, una casilla. Lo oscuro es lo lleno, y salta a la vista dónde está.'],
        ['media = ocupacion.mean().mean()', 'El primer `mean` da una media por columna (por día) y el segundo, la de esos cinco números.'],
        ['llenas = (ocupacion >= 90).sum().sum()', 'La comparación da `True` o `False` en cada casilla. El primer `sum` los cuenta por día y el segundo junta los días.'],
        ['ocupacion.size', 'Cuántas casillas hay en total: 5 filas por 5 columnas.'],
      ],
      errores: [
        'Firmar la obra: el gimnasio está al **38,8 %**. Solo se llena en 3 casillas de 25, siempre a las 19 h y de lunes a miércoles. El gerente va justo a esa hora, y cree que siempre es así.',
        'Quedarte solo con la media y decir "sobra sitio": a las 19 h del lunes hay un problema de verdad. La media lo esconde y el mapa lo enseña.',
        'Olvidar lo barato: pasar una clase del lunes al jueves o al viernes, o una cuota más baja para quien venga a las 16 h. Eso se prueba en un mes y **no cuesta 60.000 €**.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Tu empresa va a pagar a la plantilla los cursos de **un solo centro** de Coursera. En la reunión alguien propone: "Cogemos el que tenga la mejor nota media y ya está". Te pasan un archivo que nadie ha revisado.',
      enunciado: 'Cada fila es un curso: `partner` es el centro que lo da y `rating`, su nota (de 0 a 5). Haz lo siguiente:\n• Guarda en `repetidas` cuántas filas están repetidas y, después, **quítalas** de `cursos`.\n• Guarda en `sin_nota` cuántos cursos se quedan sin nota.\n• Guarda en `resumen` cuántas notas tiene cada centro (`count`) y su nota media (`mean`), con dos decimales.\n• Guarda en `empatados` las filas de `resumen` que tienen la nota media **más alta**. Muestra cuántos centros son y cuántas notas suman entre todos.\n• Guarda en `serios` los centros con **10 notas o más**, y en `mejor`, el nombre del que tiene mejor media. Muéstralo.',
      archivos: ['coursera.csv'],
      codigoInicial: `import pandas as pd

cursos = pd.read_csv("coursera.csv")
`,
      salida: `Repetidas: 10 · Sin nota: 136
Con la nota más alta: 4 centros, con 6 notas en total
El mejor con 10 notas o más: Yale University`,
      solucion: `import pandas as pd

cursos = pd.read_csv("coursera.csv")

repetidas = cursos.duplicated().sum()
cursos = cursos.drop_duplicates()
sin_nota = cursos["rating"].isnull().sum()
print("Repetidas:", repetidas, "· Sin nota:", sin_nota)

resumen = cursos.groupby("partner")["rating"].agg(["count", "mean"]).round(2)

empatados = resumen[resumen["mean"] == resumen["mean"].max()]
print("Con la nota más alta:", empatados.shape[0], "centros, con", empatados["count"].sum(), "notas en total")

serios = resumen[resumen["count"] >= 10]
mejor = serios["mean"].idxmax()
print("El mejor con 10 notas o más:", mejor)`,
      tambienValen: [
        `import pandas as pd

cursos = pd.read_csv("coursera.csv")
filas_antes = len(cursos)
cursos.drop_duplicates(inplace=True)
repetidas = filas_antes - len(cursos)
sin_nota = cursos.rating.isna().sum()
print("Repetidas:", repetidas, "· Sin nota:", sin_nota)
resumen = cursos.groupby("partner").rating.agg(["count", "mean"]).round(2)
nota_maxima = resumen["mean"].max()
empatados = resumen[resumen["mean"] == nota_maxima]
print(f"Con la nota más alta: {len(empatados)} centros, con {empatados['count'].sum()} notas en total")
serios = resumen[resumen["count"] >= 10].sort_values("mean", ascending=False)
mejor = serios.index[0]
print("El mejor con 10 notas o más:", mejor)`,
      ],
      pruebas: [
        ['repetidas == 10', '`repetidas` tendría que valer 10: `cursos.duplicated().sum()`, y **antes** de quitarlas.'],
        ['cursos.shape[0] == 1129', 'En `cursos` tendrían que quedar 1129 filas. `drop_duplicates()` no cambia la tabla: hay que guardar el resultado, `cursos = cursos.drop_duplicates()`.'],
        ['sin_nota == 136', '`sin_nota` tendría que valer 136: los huecos de `rating` cuando ya no hay repetidos.'],
        ["list(resumen.columns) == ['count', 'mean']", '`resumen` tendría que tener dos columnas: `.agg(["count", "mean"])`, calculadas sobre `rating`.'],
        ['resumen.shape[0] == 180', '`resumen` tendría que tener una fila por centro: 180. Agrupa por `partner`.'],
        ['empatados.shape[0] == 4', '`empatados` tendría que tener 4 centros: los que llegan a la media más alta, 4.9. Compara cada media con `resumen["mean"].max()`.'],
        ["serios['count'].min() == 10", 'En `serios` entran los centros con 10 notas **o más**: el que tiene 10 justas también (`>=`).'],
        ["mejor == 'Yale University'", '`mejor` es el **nombre** del centro de `serios` con la media más alta. `idxmax()` da el nombre; `max()`, el número.'],
      ],
      pistas: [
        'Ve en orden: primero lo que sobra, después lo que falta y solo entonces las notas. Para `empatados` y `serios`, son dos filtros sobre `resumen`. Ojo: el nombre del centro no está en una columna, está en el índice.',
        '`cursos.groupby("partner")["rating"].agg(["count", "mean"]).round(2)`. El primer filtro: `resumen[resumen["mean"] == resumen["mean"].max()]`. El segundo: `resumen[resumen["count"] >= 10]`, y encima `["mean"].idxmax()`.',
      ],
      explicacion: [
        ['repetidas = cursos.duplicated().sum()', 'Se cuentan antes de quitarlas. En un informe se dice cuántas había.'],
        ['resumen = cursos.groupby("partner")["rating"].agg(["count", "mean"]).round(2)', 'La media nunca va sola: al lado, **de cuántos datos sale**.'],
        ['empatados = resumen[resumen["mean"] == resumen["mean"].max()]', 'Todos los que llegan al máximo. Con `idxmax()` solo saldría uno, y no te enterarías del empate.'],
        ['serios = resumen[resumen["count"] >= 10]', 'El límite de 10 lo hemos elegido nosotros. Lo importante es tener uno, y decirlo.'],
        ['mejor = serios["mean"].idxmax()', 'La etiqueta de la fila con la media más alta: el nombre del centro.'],
      ],
      errores: [
        'Proponer "el de mejor nota": son cuatro centros empatados a 4,9, y entre los cuatro suman **6 cursos con nota**. Con uno o dos cursos, un 4,9 puede ser suerte.',
        'Dar Yale por ganadora sin mirar qué necesitáis: tiene un 4,84, pero solo 17 cursos con nota. Google tiene un 4,77 con **92**. Para una plantilla entera, esas 7 centésimas importan menos que tener dónde elegir.',
        'Rellenar las 136 notas que faltan con la media: te inventarías la opinión sobre uno de cada ocho cursos. Un curso sin nota no es un curso normal, es uno del que **no se sabe**.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una academia quiere venderte su curso, y en el folleto pone en grande: **"4,6 sobre 5. ¡Nuestros alumnos nos adoran!"**. Tu jefa está impresionada. Un 4,6 suena muy bien, pero ¿qué notas tienen los demás?',
      enunciado: 'Compara ese 4,6 con las notas de Coursera. `cursos` ya está sin repetidos. Haz lo siguiente:\n• Guarda en `notas` la columna `rating` **sin los huecos**.\n• Guarda en `media` y en `mediana` las de esas notas, con dos decimales. Muéstralas.\n• Guarda en `por_encima` qué porcentaje de los cursos con nota tiene **más** de un 4,6, con un decimal. Muéstralo.\n• Dibuja el **histograma** de `notas` con 11 tramos, y una línea **vertical** en el 4,6: `plt.axvline(x=folleto)`.\n• Llama a los ejes `Nota` y `Cursos`. El título, el que tú quieras: que ponga ese 4,6 en su sitio.',
      archivos: ['coursera.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

cursos = pd.read_csv("coursera.csv").drop_duplicates()
folleto = 4.6
`,
      salida: `Media: 4.68 · Mediana: 4.7
Cursos con más de un 4.6: 67.6 %`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

cursos = pd.read_csv("coursera.csv").drop_duplicates()
folleto = 4.6

notas = cursos["rating"].dropna()
media = round(notas.mean(), 2)
mediana = round(notas.median(), 2)
print("Media:", media, "· Mediana:", mediana)

mejores = notas[notas > folleto]
por_encima = round(mejores.shape[0] / notas.shape[0] * 100, 1)
print("Cursos con más de un 4.6:", por_encima, "%")

plt.figure(figsize=(7, 4))
plt.hist(notas, bins=11, color="skyblue", edgecolor="black")
plt.axvline(x=folleto, color="red", linestyle="--")
plt.title("Con un 4,6, dos de cada tres cursos te ganan")
plt.xlabel("Nota")
plt.ylabel("Cursos")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

cursos = pd.read_csv("coursera.csv").drop_duplicates()
folleto = 4.6
import seaborn as sns
notas = cursos[cursos["rating"].notnull()]["rating"]
media, mediana = round(notas.mean(), 2), round(notas.median(), 2)
print("Media:", media, "· Mediana:", mediana)
por_encima = round((notas > folleto).mean() * 100, 1)
print("Cursos con más de un 4.6:", por_encima, "%")
sns.histplot(notas, bins=11, kde=True)
plt.axvline(folleto)
plt.title("Un 4,6 es lo normal, o menos")
plt.xlabel("Nota")
plt.ylabel("Cursos")
plt.show()`,
      ],
      pruebas: [
        ['len(notas) == 993', '`notas` tendría que tener 993 valores: la columna `rating` sin los huecos, `cursos["rating"].dropna()`.'],
        ['media == 4.68 and mediana == 4.7', '`media` tendría que valer 4.68 y `mediana`, 4.7, redondeadas a dos decimales.'],
        ['por_encima != 59.4', 'Has dividido entre todos los cursos, y hay 136 que no tienen nota: de esos no se sabe si son mejores o peores. Divide entre los que hay en `notas`.'],
        ['por_encima != 84.7', 'Se pide **más** de un 4,6: los que tienen un 4,6 justo empatan, no ganan. Es `>`, no `>=`.'],
        ['por_encima == 67.6', '`por_encima` tendría que valer 67.6: 671 cursos de 993.'],
        ["['x', 4.6] in _g(0).referencias", 'Falta la línea vertical en el 4,6. Es `plt.axvline(x=folleto)`; con `axhline` sale tumbada.'],
      ],
      pistas: [
        'Primero deja la columna limpia y trabaja ya solo con ella. El porcentaje es "cuántos cumplen, entre cuántos hay, por 100". ¿Entre cuántos? Solo entre los que tienen nota.',
        '`notas = cursos["rating"].dropna()`. Los mejores: `notas[notas > folleto]`, y su tamaño con `.shape[0]`. El gráfico: `plt.hist(notas, bins=11)` y `plt.axvline(x=folleto)`, antes de `plt.show()`.',
      ],
      explicacion: [
        ['notas = cursos["rating"].dropna()', 'Solo los cursos con nota. A partir de aquí, "todos" quiere decir estos 993.'],
        ['mejores = notas[notas > folleto]', 'Los que superan al folleto. Los que empatan no cuentan.'],
        ['plt.hist(notas, bins=11, color="skyblue", edgecolor="black")', 'La forma se ve enseguida: una cola a la **izquierda**, y casi todo apretado entre 4,5 y 5.'],
        ['plt.axvline(x=folleto, color="red", linestyle="--")', 'El dato del folleto, dentro del dibujo de los demás. Eso es darle contexto.'],
      ],
      errores: [
        'Creer que un 4,6 sobre 5 es casi perfecto: aquí la mediana es un 4,7 y **el 67,6 %** de los cursos lo supera. En esta escala, un 4,6 está en la parte de abajo.',
        'Pensar que la escala va de 0 a 5: en la práctica va de 4,4 a 4,9. Quien termina un curso y lo puntúa suele estar contento, y quien lo deja a medias **no pone nota**.',
        'Acusar a la academia de mentir: el 4,6 puede ser verdad. Lo que falta es el **contexto**. Pídele también cuántos alumnos lo han puntuado y cuántos lo han terminado.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda tiene dos campañas en internet y quiere quedarse **solo con una**. La agencia ha comparado los días de mucho gasto con los de poco: "Con la campaña 1 se venden 60 € más al día. Con la 2, solo 22. Apagad la 2". Antes de hacerles caso, sepáralo por tipo de día. (Datos inventados.)',
      enunciado: 'Cada fila es un día: lo gastado en cada campaña y las ventas, en euros. Haz lo siguiente:\n• Crea `diferencia(tabla, campania)`. Dentro, calcula la mediana de esa columna de gasto; separa los días con un gasto **mayor** que la mediana del resto; y **devuelve** cuánto más se vende de media en los primeros, con un decimal.\n• Úsala con todos los días, para las dos campañas, y muéstralo.\n• Guarda en `laborables` solo las filas con `"Laborable"` y repite las dos cuentas.\n• Dibuja dos gráficos de **dispersión** en la misma hoja, con la misma escala a la izquierda: el gasto de cada campaña abajo y las ventas a la izquierda, con los puntos de distinto color según el `dia` (`hue="dia"`).\n• Los títulos son `Campaña 1` y `Campaña 2`. Los ejes, `Gasto (€)` y `Ventas (€)`.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

dias = pd.DataFrame({
    "dia": ["Laborable"] * 10 + ["Fin de semana"] * 4,
    "campania_1": [20, 35, 50, 30, 60, 45, 25, 55, 40, 65, 140, 160, 150, 170],
    "campania_2": [90, 30, 150, 60, 120, 40, 140, 80, 110, 50, 60, 120, 40, 150],
    "ventas": [128, 108, 146, 119, 137, 113, 141, 123, 134, 116, 222, 241, 218, 249]
})
`,
      salida: `Todos los días · 1: 59.6 € · 2: 22.4 €
Solo laborables · 1: 1.0 € · 2: 21.4 €`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

dias = pd.DataFrame({
    "dia": ["Laborable"] * 10 + ["Fin de semana"] * 4,
    "campania_1": [20, 35, 50, 30, 60, 45, 25, 55, 40, 65, 140, 160, 150, 170],
    "campania_2": [90, 30, 150, 60, 120, 40, 140, 80, 110, 50, 60, 120, 40, 150],
    "ventas": [128, 108, 146, 119, 137, 113, 141, 123, 134, 116, 222, 241, 218, 249]
})

def diferencia(tabla, campania):
    """Cuánto más se vende los días de mucho gasto que los de poco."""
    corte = tabla[campania].median()
    mucho = tabla[tabla[campania] > corte]
    poco = tabla[tabla[campania] <= corte]
    return round(mucho["ventas"].mean() - poco["ventas"].mean(), 1)

print("Todos los días · 1:", diferencia(dias, "campania_1"), "€ · 2:", diferencia(dias, "campania_2"), "€")

laborables = dias[dias["dia"] == "Laborable"]
print("Solo laborables · 1:", diferencia(laborables, "campania_1"), "€ · 2:", diferencia(laborables, "campania_2"), "€")

fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=True)
sns.scatterplot(data=dias, x="campania_1", y="ventas", hue="dia", ax=axes[0])
axes[0].set_title("Campaña 1")
sns.scatterplot(data=dias, x="campania_2", y="ventas", hue="dia", ax=axes[1])
axes[1].set_title("Campaña 2")
for ax in axes:
    ax.set_xlabel("Gasto (€)")
    ax.set_ylabel("Ventas (€)")
plt.show()`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

dias = pd.DataFrame({
    "dia": ["Laborable"] * 10 + ["Fin de semana"] * 4,
    "campania_1": [20, 35, 50, 30, 60, 45, 25, 55, 40, 65, 140, 160, 150, 170],
    "campania_2": [90, 30, 150, 60, 120, 40, 140, 80, 110, 50, 60, 120, 40, 150],
    "ventas": [128, 108, 146, 119, 137, 113, 141, 123, 134, 116, 222, 241, 218, 249]
})
def diferencia(tabla, campania):
    es_mucho = tabla[campania] > tabla[campania].median()
    medias = tabla.groupby(es_mucho)["ventas"].mean()
    return round(medias[True] - medias[False], 1)
laborables = dias[dias["dia"] != "Fin de semana"]
for nombre, t in [("Todos los días", dias), ("Solo laborables", laborables)]:
    print(f"{nombre} · 1: {diferencia(t, 'campania_1')} € · 2: {diferencia(t, 'campania_2')} €")
finde = dias[dias["dia"] == "Fin de semana"]
plt.figure(figsize=(11, 4))
for i in [1, 2]:
    plt.subplot(1, 2, i)
    plt.scatter(laborables[f"campania_{i}"], laborables["ventas"], label="Laborable")
    plt.scatter(finde[f"campania_{i}"], finde["ventas"], label="Fin de semana")
    plt.ylim(0, 260)
    plt.title(f"Campaña {i}")
    plt.xlabel("Gasto (€)")
    plt.ylabel("Ventas (€)")
    plt.legend()
plt.show()`,
      ],
      pruebas: [
        ["diferencia(dias, 'campania_1') != -59.6", 'La resta está al revés: son las ventas de los días de **mucho** gasto menos las de los días de poco.'],
        ["diferencia(dias, 'campania_1') == 59.6", '`diferencia(dias, "campania_1")` tendría que dar 59.6, como dice la agencia. Se separa por el **gasto**, y se compara la media de `ventas`.'],
        ["diferencia(dias, 'campania_2') == 22.4", '`diferencia(dias, "campania_2")` tendría que dar 22.4. Dentro de la función usa `campania`, sin comillas: es el nombre de la columna que recibe.'],
        ['laborables.shape[0] == 10', '`laborables` tendría que tener 10 filas: `dias[dias["dia"] == "Laborable"]`.'],
        ["diferencia(laborables, 'campania_1') == 1.0 and diferencia(laborables, 'campania_2') == 21.4", 'Con los laborables, `diferencia` tendría que dar 1.0 y 21.4. Dentro usa `tabla`, lo que recibe, y no `dias`. La mediana también se calcula de nuevo.'],
        ['_g(0).lim_y == _g(1).lim_y', 'Los dos gráficos tienen escalas distintas, y así no se comparan de un vistazo. Añade `sharey=True` en `plt.subplots`.'],
      ],
      pistas: [
        'La función es lo que hizo la agencia, puesto en un `def`: un número que corta en dos, dos filtros y una resta de medias. Si está bien, sirve igual para todos los días y para los laborables, sin cambiar nada dentro.',
        '`corte = tabla[campania].median()`, `mucho = tabla[tabla[campania] > corte]` y `poco`, con `<=`. El dibujo: `fig, axes = plt.subplots(1, 2, sharey=True)` y `sns.scatterplot(data=dias, x="campania_1", y="ventas", hue="dia", ax=axes[0])`.',
      ],
      explicacion: [
        ['    corte = tabla[campania].median()', 'Parte los días por la mitad: tantos por encima como por debajo.'],
        ['    return round(mucho["ventas"].mean() - poco["ventas"].mean(), 1)', 'Lo que se vende de más cuando se gasta más.'],
        ['laborables = dias[dias["dia"] == "Laborable"]', 'Compara días que se parecen. Así, si las ventas cambian, no es por ser sábado.'],
        ['sns.scatterplot(data=dias, x="campania_1", y="ventas", hue="dia", ax=axes[0])', '`hue` pinta cada tipo de día de un color, y ahí se ve el truco: en la campaña 1, los puntos altos son **todos** de fin de semana.'],
      ],
      errores: [
        'Apagar la 2: es la única que funciona. Entre semana, gastar más en ella va con **21,4 €** más de ventas al día. En la 1, con un euro.',
        'Creer los 60 € de la campaña 1: la ponen con más dinero los fines de semana, cuando la tienda ya vende casi el doble. Lo que sube las ventas es el **sábado**, no el anuncio. Que dos cosas vayan juntas no dice cuál empuja.',
        'Darlo por demostrado: son 14 días. Lo siguiente es probarlo: apagar la 1 dos fines de semana y ver si las ventas bajan.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda online promete entregar en **menos de 30 horas** y tiene dos almacenes. El director de logística ha visto que el Sur tarda más de media, y quiere **cerrarlo** y mandarlo todo desde el Norte. Te pide un gráfico para la reunión. (Datos inventados.)',
      enunciado: 'Cada fila es una entrega, con sus `horas`. Haz lo siguiente:\n• Guarda en `resumen` la media y la mediana de `horas` de cada `almacen`, con un decimal. Muéstralo.\n• Dibuja un **violín** de `horas` por cada `almacen`. Título: `Horas por almacén`.\n• En el Sur hay dos barrigas: algo separa las entregas en dos grupos. Guarda en `sur` sus filas y dibuja otro violín, ahora por `turno`. Título: `El Sur, por turno`.\n• En los dos, los ejes se llaman `Almacén` o `Turno` (abajo) y `Horas` (a la izquierda).\n• Guarda en `por_turno` la mediana de `horas` de cada turno del Sur, con un decimal, y en `fallan`, cuántas entregas del Sur pasan de 30 horas. Muéstralo.',
      archivos: ['entregas_almacen.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

entregas = pd.read_csv("entregas_almacen.csv")
`,
      salida: `         mean  median
almacen              
Norte    23.6    24.0
Sur      26.0    17.6
turno
Mañana    15.2
Tarde     39.8
Name: horas, dtype: float64
Entregas del Sur de más de 30 horas: 26 de 60`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

entregas = pd.read_csv("entregas_almacen.csv")

resumen = entregas.groupby("almacen")["horas"].agg(["mean", "median"]).round(1)
print(resumen)

plt.figure(figsize=(6, 4))
sns.violinplot(data=entregas, x="almacen", y="horas", cut=0)
plt.title("Horas por almacén")
plt.xlabel("Almacén")
plt.ylabel("Horas")
plt.show()

sur = entregas[entregas["almacen"] == "Sur"]

plt.figure(figsize=(6, 4))
sns.violinplot(data=sur, x="turno", y="horas", cut=0)
plt.title("El Sur, por turno")
plt.xlabel("Turno")
plt.ylabel("Horas")
plt.show()

por_turno = sur.groupby("turno")["horas"].median().round(1)
print(por_turno)
fallan = sur[sur["horas"] > 30].shape[0]
print("Entregas del Sur de más de 30 horas:", fallan, "de", sur.shape[0])`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

entregas = pd.read_csv("entregas_almacen.csv")
def violin(tabla, columna, titulo, eje):
    sns.violinplot(data=tabla, x=columna, y="horas", hue=columna, inner="quartile")
    plt.title(titulo)
    plt.xlabel(eje)
    plt.ylabel("Horas")
    plt.show()
resumen = entregas.groupby("almacen").horas.agg(["mean", "median"]).round(1)
print(resumen)
violin(entregas, "almacen", "Horas por almacén", "Almacén")
sur = entregas[entregas.almacen == "Sur"]
violin(sur, "turno", "El Sur, por turno", "Turno")
por_turno = round(sur.groupby("turno")["horas"].median(), 1)
print(por_turno)
fallan = (sur["horas"] > 30).sum()
print(f"Entregas del Sur de más de 30 horas: {fallan} de {len(sur)}")`,
      ],
      pruebas: [
        ["list(resumen.columns) == ['mean', 'median']", '`resumen` tendría que tener dos columnas, en este orden: `.agg(["mean", "median"])`.'],
        ["list(resumen['mean']) == [23.6, 26.0] and list(resumen['median']) == [24.0, 17.6]", 'En `resumen`, las medias tendrían que ser 23.6 y 26.0, y las medianas, 24.0 y 17.6, con un decimal.'],
        ['sur.shape[0] == 60', '`sur` tendría que tener 60 filas: `entregas[entregas["almacen"] == "Sur"]`.'],
        ['list(por_turno) == [15.2, 39.8]', '`por_turno` tendría que valer 15.2 por la mañana y 39.8 por la tarde. Es la mediana, y solo de las entregas de `sur`.'],
        ['fallan == 26', '`fallan` tendría que valer 26: las filas de `sur` con más de 30 horas.'],
      ],
      pistas: [
        'Son dos vueltas del mismo camino: agrupar, dibujar, mirar. En la segunda solo cambian la tabla (`sur`) y la columna de abajo (`turno`). Fíjate en si la media y la mediana del Sur cuentan lo mismo.',
        '`sns.violinplot(data=entregas, x="almacen", y="horas")`, y después `sns.violinplot(data=sur, x="turno", y="horas")`, cada uno con sus textos y su `plt.show()`. Las que fallan: `sur[sur["horas"] > 30].shape[0]`.',
      ],
      explicacion: [
        ['resumen = entregas.groupby("almacen")["horas"].agg(["mean", "median"]).round(1)', 'Por la media gana el Norte; por la mediana, el Sur. Cuando no coinciden, la forma tiene algo que contar.'],
        ['sns.violinplot(data=entregas, x="almacen", y="horas", cut=0)', 'El Norte es una barriga. El Sur son **dos**, con un hueco en medio.'],
        ['sur = entregas[entregas["almacen"] == "Sur"]', 'Esto es el EDA: el primer gráfico no contesta, te da la **siguiente pregunta**.'],
        ['fallan = sur[sur["horas"] > 30].shape[0]', 'Las 26 entregas de la tarde, todas. Por la mañana no falla ninguna.'],
      ],
      errores: [
        'Cerrar el Sur: por la mañana es **el más rápido de todos**, 15 horas frente a las 24 del Norte. Lo que falla es el turno de tarde: quizá el camión sale cuando el centro de reparto ya ha cerrado. Eso se arregla cambiando una hora.',
        'Fiarte de la mediana y decir que el Sur va mejor (17,6 frente a 24): esconde que **26 de 60** clientes no reciben el pedido a tiempo. Ni la media ni la mediana cuentan esta historia.',
        'Quedarte en "es el turno": el gráfico dice **cuándo** pasa, no por qué. El siguiente paso es hablar con quien trabaja allí por la tarde.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Un hotel tiene 30.000 € para mejorar. El director quiere gastarlos en **reformar la piscina**, "que en las reseñas siempre sale alguien quejándose". Arreglar el wifi costaría 4.000 € y poner una segunda persona en recepción por las mañanas, 6.000. Tú tienes las 300 quejas del año. (Datos inventados.)',
      enunciado: 'Encuentra los pocos motivos que causan casi todas las quejas:\n• Guarda en `ordenadas` la tabla `quejas`, del motivo con más casos al que menos.\n• Añádele la columna `parte`: qué porcentaje del total es cada motivo.\n• Añádele `acumulado`: la suma de `parte` hasta esa fila (`.cumsum()`), con un decimal.\n• Guarda en `cuantos` **cuántos motivos hacen falta para llegar al 80 %**: los que tienen un acumulado menor que 80, más uno.\n• Muestra esa cuenta y la parte de la piscina, con un decimal, como en la salida.\n• Dibuja las **barras** de `casos` en ese orden: los motivos importantes en `"red"` y el resto en `"gray"`. Llama a los ejes `Motivo` y `Quejas`. El título, el que tú quieras.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

quejas = pd.DataFrame({
    "motivo": ["Limpieza", "Wifi", "Piscina", "Ruido", "Minibar", "Recepción lenta", "Desayuno", "Parking"],
    "casos": [19, 102, 11, 61, 5, 80, 14, 8]
})
`,
      salida: `Motivos para llegar al 80 %: 3 de 8
La piscina: 3.7 % de las quejas`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

quejas = pd.DataFrame({
    "motivo": ["Limpieza", "Wifi", "Piscina", "Ruido", "Minibar", "Recepción lenta", "Desayuno", "Parking"],
    "casos": [19, 102, 11, 61, 5, 80, 14, 8]
})

ordenadas = quejas.sort_values("casos", ascending=False)
ordenadas["parte"] = ordenadas["casos"] / ordenadas["casos"].sum() * 100
ordenadas["acumulado"] = ordenadas["parte"].cumsum().round(1)

cuantos = ordenadas[ordenadas["acumulado"] < 80].shape[0] + 1
print("Motivos para llegar al 80 %:", cuantos, "de", ordenadas.shape[0])

piscina = ordenadas[ordenadas["motivo"] == "Piscina"].iloc[0]["parte"]
print("La piscina:", round(piscina, 1), "% de las quejas")

colores = ["red"] * cuantos + ["gray"] * (ordenadas.shape[0] - cuantos)
plt.figure(figsize=(9, 4))
plt.bar(ordenadas["motivo"], ordenadas["casos"], color=colores)
plt.title("Wifi, recepción y ruido: 4 de cada 5 quejas")
plt.xlabel("Motivo")
plt.ylabel("Quejas")
plt.show()`,
      grafico: { tituloLibre: true, orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

quejas = pd.DataFrame({
    "motivo": ["Limpieza", "Wifi", "Piscina", "Ruido", "Minibar", "Recepción lenta", "Desayuno", "Parking"],
    "casos": [19, 102, 11, 61, 5, 80, 14, 8]
})
ordenadas = quejas.sort_values(by="casos", ascending=False).reset_index(drop=True)
total = quejas["casos"].sum()
ordenadas["parte"] = round(ordenadas["casos"] / total * 100, 1)
ordenadas["acumulado"] = (ordenadas["casos"].cumsum() / total * 100).round(1)
cuantos = 0
for a in ordenadas["acumulado"]:
    cuantos += 1
    if a >= 80:
        break
print(f"Motivos para llegar al 80 %: {cuantos} de {len(ordenadas)}")
print("La piscina:", ordenadas.set_index("motivo").loc["Piscina", "parte"], "% de las quejas")
colores = ["red" if i < cuantos else "gray" for i in range(len(ordenadas))]
plt.bar(ordenadas["motivo"], ordenadas["casos"], color=colores)
plt.xticks(rotation=45)
plt.title("Por aquí hay que empezar")
plt.xlabel("Motivo")
plt.ylabel("Quejas")
plt.show()`,
      ],
      pruebas: [
        ["list(ordenadas['casos']) == [102, 80, 61, 19, 14, 11, 8, 5]", '`ordenadas` tendría que ir de más a menos casos, empezando por el wifi: `sort_values("casos", ascending=False)`.'],
        ["abs(ordenadas['parte'].iloc[0] - 34) < 0.01", 'La `parte` del wifi tendría que ser 34: 102 quejas de 300, por 100.'],
        ["round(float(ordenadas['acumulado'].iloc[0]), 1) != 40.3", 'Has acumulado **antes** de ordenar, y así las sumas no van con el orden de las barras. Ordena primero y calcula `cumsum()` sobre `ordenadas`.'],
        ["all(abs(a - b) < 0.15 for a, b in zip(ordenadas['acumulado'], [34, 60.7, 81, 87.3, 92, 95.7, 98.3, 100]))", '`acumulado` tendría que ser 34.0, 60.7, 81.0… hasta 100: `ordenadas["parte"].cumsum()`.'],
        ['cuantos != 2', 'Con dos motivos se llega al 60,7 %: todavía faltan. A los que se quedan por debajo de 80 hay que sumarles **uno**, el que cruza la línea.'],
        ['cuantos == 3', '`cuantos` tendría que valer 3: con el wifi, la recepción y el ruido se llega al 81 %.'],
        ['len(set(_g(0).colores[:3])) == 1 and len(set(_g(0).colores[3:])) == 1 and _g(0).colores[0] != _g(0).colores[3]', 'Los tres primeros motivos van en rojo y los otros cinco, en gris. Puedes hacer la lista así: `["red"] * cuantos + ["gray"] * 5`.'],
      ],
      pistas: [
        'Ordena antes de hacer nada más: el acumulado depende del orden. Cada columna sale de la anterior: casos, parte, acumulado. Para los colores, piensa en una lista que repite `"red"` unas cuantas veces y `"gray"` las que faltan.',
        '`ordenadas["casos"] / ordenadas["casos"].sum() * 100`, y sobre eso, `.cumsum().round(1)`. La cuenta: `ordenadas[ordenadas["acumulado"] < 80].shape[0] + 1`. Los colores: `["red"] * cuantos + ["gray"] * (8 - cuantos)`.',
      ],
      explicacion: [
        ['ordenadas = quejas.sort_values("casos", ascending=False)', 'El orden es la mitad del análisis: lo importante queda arriba.'],
        ['ordenadas["acumulado"] = ordenadas["parte"].cumsum().round(1)', '34, 60,7, 81… Se lee así: "arreglando los tres primeros, desaparece el 81 % de las quejas".'],
        ['cuantos = ordenadas[ordenadas["acumulado"] < 80].shape[0] + 1', 'Dos motivos no llegan al 80; el tercero es el que lo pasa.'],
        ['colores = ["red"] * cuantos + ["gray"] * (ordenadas.shape[0] - cuantos)', 'Dos colores, y cada uno dice algo. Ocho colores distintos no dirían nada.'],
      ],
      errores: [
        'Reformar la piscina: es el **3,7 %** de las quejas (11 de 300) y se llevaría todo el dinero. Con el wifi y la recepción se gastan 10.000 € y se atacan 182 quejas, el **60,7 %**.',
        'Meter el ruido en la lista sin preguntar cuánto cuesta: es el tercero en quejas, pero cambiar ventanas puede salir carísimo. Pareto dice **dónde duele**, no qué es más barato de curar.',
        'Tratar todas las quejas igual: una queja de limpieza puede costar un cliente, y una del minibar, casi nunca. Si tienes el dato, repite la cuenta con lo que **pierdes** por cada motivo.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una tienda de ropa va a contratar refuerzos **para agosto**, "que es nuestro mejor mes". Mirando los datos, alguien ha visto un importe de 21.000 € que no puede ser, y ha escrito este programa para cambiarlo por la media de su producto y comparar el antes y el después. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje, pero hay **dos** errores. Uno se nota en la salida: el "antes" y el "después" dicen lo mismo. El otro está en `media`: piensa qué números entran en esa cuenta.\nCorrígelo para que `ventas` conserve los datos originales, `limpias` tenga el dato cambiado y la media de las camisetas se calcule **sin contar el dato malo**.',
      codigoConError: `import pandas as pd
import matplotlib.pyplot as plt

ventas = pd.DataFrame({
    "mes": ["May", "Jun", "Jul", "Ago", "Sep"] * 3,
    "producto": ["Camisetas"] * 5 + ["Pantalones"] * 5 + ["Zapatos"] * 5,
    "importe": [5200, 5600, 5400, 21000, 5300,
                4800, 5000, 4700, 2300, 4900,
                6100, 5900, 6200, 2600, 6000]
})

camisetas = ventas[ventas["producto"] == "Camisetas"]
media = camisetas["importe"].mean()

limpias = ventas
limpias["importe"] = limpias["importe"].replace(21000, media)

antes = ventas.groupby("mes", sort=False)["importe"].sum()
despues = limpias.groupby("mes", sort=False)["importe"].sum()
print("Mejor mes antes:", antes.idxmax())
print("Mejor mes después:", despues.idxmax())
print("Agosto pasa de", antes["Ago"], "a", despues["Ago"], "€")

plt.figure(figsize=(6, 4))
plt.bar(despues.index, despues, color="steelblue")
plt.title("Ventas con el dato corregido")
plt.xlabel("Mes")
plt.ylabel("Euros")
plt.show()`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

ventas = pd.DataFrame({
    "mes": ["May", "Jun", "Jul", "Ago", "Sep"] * 3,
    "producto": ["Camisetas"] * 5 + ["Pantalones"] * 5 + ["Zapatos"] * 5,
    "importe": [5200, 5600, 5400, 21000, 5300,
                4800, 5000, 4700, 2300, 4900,
                6100, 5900, 6200, 2600, 6000]
})

camisetas = ventas[(ventas["producto"] == "Camisetas") & (ventas["importe"] != 21000)]
media = camisetas["importe"].mean()

limpias = ventas.copy()
limpias["importe"] = limpias["importe"].replace(21000, media)

antes = ventas.groupby("mes", sort=False)["importe"].sum()
despues = limpias.groupby("mes", sort=False)["importe"].sum()
print("Mejor mes antes:", antes.idxmax())
print("Mejor mes después:", despues.idxmax())
print("Agosto pasa de", antes["Ago"], "a", despues["Ago"], "€")

plt.figure(figsize=(6, 4))
plt.bar(despues.index, despues, color="steelblue")
plt.title("Ventas con el dato corregido")
plt.xlabel("Mes")
plt.ylabel("Euros")
plt.show()`,
      salida: `Mejor mes antes: Ago
Mejor mes después: Jun
Agosto pasa de 25900 a 10275 €`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
ventas = pd.DataFrame({
    "mes": ["May", "Jun", "Jul", "Ago", "Sep"] * 3,
    "producto": ["Camisetas"] * 5 + ["Pantalones"] * 5 + ["Zapatos"] * 5,
    "importe": [5200, 5600, 5400, 21000, 5300,
                4800, 5000, 4700, 2300, 4900,
                6100, 5900, 6200, 2600, 6000]
})
limpias = ventas.copy()
camisetas = ventas[ventas["producto"] == "Camisetas"]
media = camisetas[camisetas["importe"] < 10000]["importe"].mean()
limpias.loc[limpias["importe"] == 21000, "importe"] = media
antes = ventas.groupby("mes")["importe"].sum()
despues = limpias.groupby("mes")["importe"].sum()
print("Mejor mes antes:", antes.idxmax())
print("Mejor mes después:", despues.idxmax())
print("Agosto pasa de", antes["Ago"], "a", despues["Ago"], "€")
plt.bar(despues.index, despues)
plt.title("Ventas con el dato corregido")
plt.xlabel("Mes")
plt.ylabel("Euros")
plt.show()`,
      ],
      pruebas: [
        ["ventas['importe'].max() == 21000", '`ventas` ha perdido el dato original. Con `limpias = ventas` no haces otra tabla: son **dos nombres para la misma**. Usa `ventas.copy()`.'],
        ['media != 8500', '`media` todavía cuenta los 21.000 €, que es justo el dato que no te crees. Quítalo del filtro antes de calcularla.'],
        ['media == 5375', '`media` tendría que valer 5375: la de los otros cuatro meses de las camisetas. Los demás productos no entran.'],
        ["limpias['importe'].max() < 21000", 'En `limpias` sigue estando el 21000. Guarda el resultado del `replace` en su columna.'],
        ["float(despues['Ago']) == 10275", 'Agosto corregido tendría que sumar 10275: 5375 de camisetas, 2300 de pantalones y 2600 de zapatos.'],
      ],
      pistas: [
        'Para el primero, pregúntate cuántas tablas hay de verdad cuando escribes `limpias = ventas`. Para el segundo, haz la cuenta a mano: ¿puede ser 8.500 € la media de las camisetas, si los meses normales rondan los 5.400?',
        'Uno: `limpias = ventas.copy()`. Dos: añade otra condición al filtro de las camisetas, `(ventas["importe"] != 21000)`, cada una entre paréntesis y con `&` en medio.',
      ],
      explicacion: [
        ['limpias = ventas.copy()', 'Ahora sí hay dos tablas. Los datos originales **no se tocan nunca**: si te equivocas, puedes volver.'],
        ['camisetas = ventas[(ventas["producto"] == "Camisetas") & (ventas["importe"] != 21000)]', 'El dato malo no puede ayudar a calcular su propio recambio: subía la media de 5.375 a 8.500 €.'],
        ['limpias["importe"] = limpias["importe"].replace(21000, media)', '`replace` cambia un valor por otro en toda la columna.'],
      ],
      errores: [
        'Contratar para agosto: con el dato corregido es el **peor** mes (10.275 €, frente a unos 16.000 los demás). Con un solo número mal escrito, se habrían pagado refuerzos para una tienda vacía.',
        'Quedarte tranquilo con la media: en agosto los pantalones y los zapatos venden **menos de la mitad**, así que las camisetas seguramente también. Lo más probable es que fueran 2.100 € con un cero de más. La media es un parche: lo bueno es buscar el tique.',
        'Cambiar el dato y no contarlo. En el informe va una línea: "En agosto había un importe de 21.000 € en camisetas; lo hemos sustituido por 5.375, la media de los otros meses".',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una cadena quiere enviar un equipo de ayuda **a la tienda que peor trata a sus clientes**. Tiene las quejas del año y los clientes que han pasado por cada tienda. Como unas son enormes y otras pequeñas, han decidido compararlas con las **quejas por cada 1.000 clientes**. Este programa dice que hay que ir al Aeropuerto. (Datos inventados.)',
      enunciado: 'No sale ningún mensaje, pero hay **tres** errores: uno en la cuenta de `tasa`, otro en la columna que se dibuja y otro en el tipo de gráfico, que no sirve para comparar seis tiendas parecidas.\nCorrígelo para que `tasa` sean las quejas por cada 1.000 clientes, y para que el gráfico sean unas **barras** con la `tasa` de cada tienda, de la peor a la mejor. Los ejes se llaman `Tienda` y `Quejas por 1.000 clientes`.',
      codigoConError: `import pandas as pd
import matplotlib.pyplot as plt

tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Estación", "Puerto", "Barrio", "Aeropuerto"],
    "quejas": [120, 45, 64, 54, 21, 28],
    "clientes": [24000, 18000, 20000, 6000, 7000, 14000]
})

tiendas["tasa"] = tiendas["clientes"] / tiendas["quejas"]
ordenadas = tiendas.sort_values("tasa", ascending=False)
peor = ordenadas.iloc[0]["tienda"]
print("La tienda con más problemas:", peor)

plt.figure(figsize=(7, 4))
plt.pie(ordenadas["quejas"], labels=ordenadas["tienda"])
plt.title("Quejas por tienda")
plt.show()`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Estación", "Puerto", "Barrio", "Aeropuerto"],
    "quejas": [120, 45, 64, 54, 21, 28],
    "clientes": [24000, 18000, 20000, 6000, 7000, 14000]
})

tiendas["tasa"] = tiendas["quejas"] / tiendas["clientes"] * 1000
ordenadas = tiendas.sort_values("tasa", ascending=False)
peor = ordenadas.iloc[0]["tienda"]
print("La tienda con más problemas:", peor)

plt.figure(figsize=(7, 4))
plt.bar(ordenadas["tienda"], ordenadas["tasa"], color="steelblue")
plt.title("El Puerto tiene casi el doble de quejas que la segunda")
plt.xlabel("Tienda")
plt.ylabel("Quejas por 1.000 clientes")
plt.show()`,
      salida: `La tienda con más problemas: Puerto`,
      grafico: { tituloLibre: true, orden: true, porQueTipo: 'Seis porciones parecidas no se pueden comparar a ojo. Y una tasa no es una parte de un total: sumar las de seis tiendas no significa nada. Para comparar grupos, `plt.bar(nombres, valores)`.' },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
tiendas = pd.DataFrame({
    "tienda": ["Centro", "Playa", "Estación", "Puerto", "Barrio", "Aeropuerto"],
    "quejas": [120, 45, 64, 54, 21, 28],
    "clientes": [24000, 18000, 20000, 6000, 7000, 14000]
})
tiendas["tasa"] = tiendas["quejas"] / (tiendas["clientes"] / 1000)
ordenadas = tiendas.sort_values("tasa", ascending=False)
peor = ordenadas["tienda"].iloc[0]
print("La tienda con más problemas:", peor)
sns.barplot(data=ordenadas, x="tienda", y="tasa")
plt.title("Hay que ir al Puerto")
plt.xlabel("Tienda")
plt.ylabel("Quejas por 1.000 clientes")
plt.show()`,
      ],
      pruebas: [
        ["round(float(tiendas['tasa'].iloc[0]), 3) != 200", 'La división está al revés: 200 son los clientes que pasan por cada queja. Cuanto más alto, **mejor** va la tienda. Las quejas van arriba.'],
        ["round(float(tiendas['tasa'].iloc[0]), 3) != 0.005", 'Falta el "por cada 1.000 clientes": multiplica por 1000. Un 0,005 no lo entiende nadie en una reunión.'],
        ["[round(float(t), 1) for t in tiendas['tasa']] == [5, 2.5, 3.2, 9, 3, 2]", '`tasa` tendría que valer 5 en el Centro, 2.5 en la Playa… Son las quejas entre los clientes, por 1000.'],
        ["peor == 'Puerto'", '`peor` tendría que ser el Puerto: la primera fila, con la tabla ordenada de la tasa más alta a la más baja.'],
      ],
      pistas: [
        'Mira qué valor da `tasa` en el Aeropuerto y léelo en voz alta: "500… ¿qué, por cada qué?". Después mira qué columna se dibuja: ¿es la que acabas de calcular?',
        '`tiendas["quejas"] / tiendas["clientes"] * 1000`. Y el gráfico, `plt.bar(ordenadas["tienda"], ordenadas["tasa"])`, con su `plt.xlabel` y su `plt.ylabel`.',
      ],
      explicacion: [
        ['tiendas["tasa"] = tiendas["quejas"] / tiendas["clientes"] * 1000', 'Pone a todas las tiendas en igualdad: como si por cada una pasaran 1.000 personas.'],
        ['ordenadas = tiendas.sort_values("tasa", ascending=False)', 'Esta línea ya estaba bien. Con la cuenta al revés, ponía la primera a la mejor.'],
        ['plt.bar(ordenadas["tienda"], ordenadas["tasa"], color="steelblue")', 'Alturas en vez de porciones, y la columna que contesta a la pregunta.'],
      ],
      errores: [
        'Ir al Aeropuerto: es la **mejor** de las seis, con 2 quejas por cada 1.000 clientes. Una división del revés no da error y sale un número creíble. La forma de cazarlo es leer un caso en voz alta.',
        'Ir al Centro porque tiene 120 quejas: también tiene 24.000 clientes, cuatro veces más que el Puerto. El **Puerto** tiene 9 quejas por cada 1.000 clientes, y el Centro, 5.',
        'Dar por hecho que en el Puerto trabajan mal: allí se quejan más, pero ¿de qué? Puede ser el producto, las colas o el local. La tasa dice dónde mirar; el motivo hay que ir a buscarlo.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una escuela online prepara su catálogo, y el director pedagógico está convencido: "**Los cursos largos gustan más**. Hagámoslos todos de seis meses para arriba". Producir uno así cuesta el triple. Te pide que lo confirmes con los datos de Coursera.',
      enunciado: 'La duración está en `duration`, en texto. Tal como viene en el archivo, las opciones llevan **un espacio delante**: `" 3 - 6 Months"`. Haz lo siguiente:\n• Quita las filas repetidas de `cursos`.\n• Guarda en `muy_largos` los cursos de `" 6 - 12 Months"`, y en `con_nota`, cuántos de ellos tienen nota en `rating`. Muéstralo.\n• Guarda en `habituales` los cursos con alguna de las tres `duraciones`.\n• Guarda en `resumen` cuántas notas hay, la media y la mediana de cada duración, con dos decimales. Muéstralo.\n• Guarda en `distancia` la media más alta menos la más baja, con dos decimales. Muéstrala.\n• Dibuja un **violín** de `rating` por cada una de las tres duraciones. Llama a los ejes `Duración` y `Nota`. El título, el que tú quieras: que conteste al director.',
      archivos: ['coursera.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv")
duraciones = [" 1 - 4 Weeks", " 1 - 3 Months", " 3 - 6 Months"]
`,
      salida: `De 6 a 12 meses: 40 cursos, 0 con nota
              count  mean  median
duration                         
1 - 3 Months    330  4.71     4.7
1 - 4 Weeks     205  4.68     4.7
3 - 6 Months    449  4.66     4.7
Distancia entre la mejor y la peor: 0.05`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv")
duraciones = [" 1 - 4 Weeks", " 1 - 3 Months", " 3 - 6 Months"]

cursos = cursos.drop_duplicates()

muy_largos = cursos[cursos["duration"] == " 6 - 12 Months"]
con_nota = muy_largos["rating"].count()
print("De 6 a 12 meses:", muy_largos.shape[0], "cursos,", con_nota, "con nota")

habituales = cursos[cursos["duration"].isin(duraciones)]
resumen = habituales.groupby("duration")["rating"].agg(["count", "mean", "median"]).round(2)
print(resumen)

distancia = round(resumen["mean"].max() - resumen["mean"].min(), 2)
print("Distancia entre la mejor y la peor:", distancia)

plt.figure(figsize=(8, 4))
sns.violinplot(data=habituales, x="duration", y="rating", order=duraciones, cut=0)
plt.title("Dure lo que dure, la nota es la misma")
plt.xlabel("Duración")
plt.ylabel("Nota")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv")
duraciones = [" 1 - 4 Weeks", " 1 - 3 Months", " 3 - 6 Months"]
cursos.drop_duplicates(inplace=True)
muy_largos = cursos[cursos.duration == " 6 - 12 Months"]
con_nota = len(muy_largos.dropna(subset=["rating"]))
print(f"De 6 a 12 meses: {len(muy_largos)} cursos, {con_nota} con nota")
d = cursos["duration"]
habituales = cursos[(d == duraciones[0]) | (d == duraciones[1]) | (d == duraciones[2])]
habituales = habituales.dropna(subset=["rating"])
resumen = habituales.groupby("duration").rating.agg(["count", "mean", "median"]).round(2)
print(resumen)
medias = resumen["mean"].sort_values()
distancia = round(medias.iloc[-1] - medias.iloc[0], 2)
print("Distancia entre la mejor y la peor:", distancia)
sns.violinplot(data=habituales, x="duration", y="rating", hue="duration")
plt.title("No se nota la diferencia")
plt.xlabel("Duración")
plt.ylabel("Nota")
plt.show()`,
      ],
      pruebas: [
        ['cursos.shape[0] == 1129', 'En `cursos` tendrían que quedar 1129 filas, sin las repetidas: `cursos = cursos.drop_duplicates()`.'],
        ['muy_largos.shape[0] != 0', '`muy_largos` está vacío. En este archivo la duración empieza por un **espacio**: `" 6 - 12 Months"`. Sin él, para Python es otro texto.'],
        ['muy_largos.shape[0] == 40', '`muy_largos` tendría que tener 40 cursos: los de `" 6 - 12 Months"`.'],
        ['con_nota != 40', '`con_nota` no es cuántos cursos hay, sino cuántos tienen nota. `count()` sobre la columna `rating` no cuenta los huecos.'],
        ['con_nota == 0', '`con_nota` tendría que valer 0. Sí, cero: `muy_largos["rating"].count()`.'],
        ["set(habituales['duration']) == {' 1 - 4 Weeks', ' 1 - 3 Months', ' 3 - 6 Months'}", 'En `habituales` solo van las tres duraciones de la lista: `cursos[cursos["duration"].isin(duraciones)]`.'],
        ["list(resumen['count']) == [330, 205, 449]", '`resumen` tendría que contar 330, 205 y 449 notas. Agrupa `habituales` por `duration` y calcula sobre `rating`.'],
        ["list(resumen['mean']) == [4.71, 4.68, 4.66]", 'Las medias de `resumen` tendrían que ser 4.71, 4.68 y 4.66, con dos decimales.'],
        ['distancia == 0.05', '`distancia` tendría que valer 0.05: la media más alta (4.71) menos la más baja (4.66).'],
      ],
      pistas: [
        'Mira primero si tienes con qué contestar: ¿qué notas hay de los cursos de más de seis meses? Después, compara las duraciones que sí tienen. Son tres pasos que ya conoces: filtrar, agrupar y dibujar.',
        '`cursos[cursos["duration"] == " 6 - 12 Months"]` y, sobre eso, `["rating"].count()`. Las tres: `cursos[cursos["duration"].isin(duraciones)]`. El dibujo: `sns.violinplot(data=habituales, x="duration", y="rating")`. Con `order=duraciones` salen de menos a más.',
      ],
      explicacion: [
        ['con_nota = muy_largos["rating"].count()', '`count` solo cuenta lo que está escrito. Hay 40 cursos y **ni una nota**.'],
        ['habituales = cursos[cursos["duration"].isin(duraciones)]', 'Las tres duraciones con notas de sobra para comparar.'],
        ['distancia = round(resumen["mean"].max() - resumen["mean"].min(), 2)', 'Cinco centésimas sobre 5 puntos. Y los más largos son los de **abajo**.'],
        ['sns.violinplot(data=habituales, x="duration", y="rating", order=duraciones, cut=0)', '`order` decide el orden de abajo. Los tres violines tienen la barriga a la misma altura.'],
      ],
      errores: [
        'Darle la razón al director: entre los que tienen nota, los de 3 a 6 meses sacan un 4,66, y los de 1 a 3, un 4,71. En la práctica, **son iguales**: la duración no cambia lo que gustan.',
        'Decir "los de más de seis meses tampoco gustan": de esos **no se sabe nada**. Hay 40 cursos sin una sola nota. Que falten justo esos no es casualidad: suelen ser títulos universitarios, que no se puntúan. Rellenar esos huecos con la media sería inventarse la respuesta.',
        'Olvidar lo que la nota no cuenta: cuánta gente **abandona**. Si en un curso de seis meses solo llegan al final los que están encantados, su nota sale inflada. Es el dato que hay que pedir antes de gastar el triple.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'En una clínica, casi una de cada cinco personas no se presenta a su cita, y cada hueco cuesta dinero. El gerente lo tiene claro: "**Son los jóvenes. A los menores de 35 les cobraremos una fianza**". Antes de anunciarlo, te piden un EDA completo. El archivo viene directo del programa de citas, sin revisar. (Datos inventados.)',
      enunciado: 'En `falta` hay un 1 si no vino y un 0 si vino. `dias_espera` son los días entre que pidió la cita y la cita. Haz lo siguiente:\n• Guarda en `limpia` las citas sin repetidos, sin huecos y con una edad **entre 18 y 100**, los dos incluidos (es una clínica de adultos). Muestra cuántas quedan.\n• Añade `grupo`: `"Joven"` si tiene menos de 35 años y `"Mayor"` si no.\n• Añade `espera`: `"Larga"` si son más de 14 días y `"Corta"` si no.\n• Guarda en `por_grupo` el % de faltas de cada grupo, con un decimal. Muéstralo.\n• Guarda en `tabla` el % de faltas de cada `grupo` (filas) y cada `espera` (columnas), con un decimal. `crosstab` también calcula medias: `pd.crosstab(filas, columnas, values=numeros, aggfunc="mean")`. Muéstrala.\n• Dibuja `tabla` en un **mapa de calor**, con los números dentro. Llama a los ejes `Espera` y `Grupo`. El título, el que tú quieras: que diga de quién es la culpa.',
      archivos: ['citas_clinica.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

citas = pd.read_csv("citas_clinica.csv")
`,
      salida: `Citas válidas: 370 de 392
grupo
Joven    24.0
Mayor    13.6
Name: falta, dtype: float64
espera  Corta  Larga
grupo               
Joven     7.5   30.0
Mayor     8.2   32.0`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

citas = pd.read_csv("citas_clinica.csv")

limpia = citas.drop_duplicates().dropna()
limpia = limpia[(limpia["edad"] >= 18) & (limpia["edad"] <= 100)]
print("Citas válidas:", limpia.shape[0], "de", citas.shape[0])

limpia["grupo"] = ["Joven" if e < 35 else "Mayor" for e in limpia["edad"]]
limpia["espera"] = ["Larga" if d > 14 else "Corta" for d in limpia["dias_espera"]]

por_grupo = (limpia.groupby("grupo")["falta"].mean() * 100).round(1)
print(por_grupo)

tabla = pd.crosstab(limpia["grupo"], limpia["espera"], values=limpia["falta"], aggfunc="mean")
tabla = (tabla * 100).round(1)
print(tabla)

plt.figure(figsize=(5, 4))
sns.heatmap(tabla, annot=True, cmap="Reds")
plt.title("Se falta por la espera, no por la edad (%)")
plt.xlabel("Espera")
plt.ylabel("Grupo")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

citas = pd.read_csv("citas_clinica.csv")
limpia = citas.dropna().drop_duplicates()
limpia = limpia[limpia["edad"] >= 18]
limpia = limpia[limpia["edad"] <= 100]
print(f"Citas válidas: {len(limpia)} de {len(citas)}")
def poner_grupo(edad):
    if edad < 35:
        return "Joven"
    return "Mayor"
limpia["grupo"] = limpia["edad"].apply(poner_grupo)
limpia["espera"] = "Corta"
limpia.loc[limpia["dias_espera"] > 14, "espera"] = "Larga"
limpia["pct"] = limpia["falta"] * 100
por_grupo = limpia.groupby("grupo")["pct"].mean().round(1).rename("falta")
print(por_grupo)
tabla = limpia.groupby(["grupo", "espera"])["pct"].mean().round(1).unstack()
print(tabla)
sns.heatmap(tabla, annot=True, fmt=".1f")
plt.title("La espera es lo que cuenta")
plt.xlabel("Espera")
plt.ylabel("Grupo")
plt.show()`,
      ],
      pruebas: [
        ['limpia.shape[0] != 374', 'Siguen dentro las edades imposibles: hay una de 230 años y otra de −4. Quédate con las de 18 a 100.'],
        ['limpia.shape[0] <= 370', '`limpia` tendría que tener 370 citas, y tiene más. ¿Has quitado los repetidos, los huecos y las edades de fuera de 18 a 100?'],
        ['limpia.shape[0] == 370', '`limpia` tendría que tener 370 citas, y tiene menos. El 18 y el 100 también valen: `>=` y `<=`.'],
        ["(limpia['grupo'] == 'Joven').sum() == 150", 'Tendría que haber 150 citas de `"Joven"`: menos de 35 años. Quien tiene 35 justos va en `"Mayor"`.'],
        ["(limpia['espera'] == 'Larga').sum() == 160", 'Tendría que haber 160 citas con espera `"Larga"`: **más** de 14 días. Las de 14 justos van en `"Corta"`.'],
        ["float(por_grupo['Joven']) != 0.2", 'Son porcentajes: multiplica por 100 **antes** de redondear.'],
        ["[float(v) for v in por_grupo] == [24.0, 13.6]", '`por_grupo` tendría que ser 24.0 en los jóvenes y 13.6 en los mayores. La media de una columna de ceros y unos es la parte de unos.'],
        ["list(tabla.index) == ['Joven', 'Mayor']", 'En `tabla`, las filas son los grupos y las columnas, la espera. En `crosstab` van primero las filas.'],
        ["[float(v) for v in tabla.values.flatten()] != [40, 110, 170, 50]", '`tabla` está **contando** citas. Para que calcule la media de las faltas, añade `values=limpia["falta"], aggfunc="mean"`.'],
        ["[float(v) for v in tabla.values.flatten()] == [7.5, 30.0, 8.2, 32.0]", '`tabla` tendría que ser 7.5 y 30.0 en los jóvenes, y 8.2 y 32.0 en los mayores, en %.'],
      ],
      pistas: [
        'Divide el trabajo en tres: limpiar, preparar las dos columnas nuevas y comparar. Las columnas nuevas son dos list comprehensions con `if` y `else`. La media de una columna de ceros y unos ya es la parte de gente que falta.',
        '`citas.drop_duplicates().dropna()`, y el filtro de la edad con dos condiciones y `&`. El grupo: `["Joven" if e < 35 else "Mayor" for e in limpia["edad"]]`. La tabla: `pd.crosstab(limpia["grupo"], limpia["espera"], values=limpia["falta"], aggfunc="mean")`, por 100 y redondeada.',
      ],
      explicacion: [
        ['limpia = limpia[(limpia["edad"] >= 18) & (limpia["edad"] <= 100)]', 'Fuera las edades de 230, 199, 0 y −4. Nadie las ve si no mira el mínimo y el máximo.'],
        ['limpia["grupo"] = ["Joven" if e < 35 else "Mayor" for e in limpia["edad"]]', 'Pasar un número a grupos hace fácil comparar. El corte de 35 es el que propone el gerente.'],
        ['por_grupo = (limpia.groupby("grupo")["falta"].mean() * 100).round(1)', 'La cuenta del gerente, y es correcta: 24 % frente a 13,6 %. Falta preguntar **por qué**.'],
        ['tabla = pd.crosstab(limpia["grupo"], limpia["espera"], values=limpia["falta"], aggfunc="mean")', 'Cruza las dos cosas. Cada casilla es la media de `falta` de ese trozo.'],
        ['sns.heatmap(tabla, annot=True, cmap="Reds")', 'El color cambia de columna a columna, y no de fila a fila: lo que cuenta es la **espera**.'],
      ],
      errores: [
        'Cobrar la fianza a los jóvenes: con la misma espera, faltan **igual** que los demás (7,5 y 8,2 % si es corta; 30 y 32 % si es larga). Parece cosa de la edad porque 110 de sus 150 citas son de espera larga, frente a 50 de 220 en los mayores.',
        'Quedarte sin propuesta: quien espera más de dos semanas falta **casi cuatro veces más**. Se puede avisar con un mensaje dos días antes, dejar cancelar con un clic o no dar citas a más de 14 días. Y se empieza por las 160 de espera larga, que juntan 49 de las 66 faltas.',
        'No contar lo que has quitado: 22 filas de 392. Doce eran citas repetidas, seis no tenían edad y cuatro tenían una imposible. Son pocas y no cambian la conclusión, pero **se dice**.',
        'Creer que ya está demostrado: puede haber otra cosa detrás, como que las esperas largas sean de revisiones que corren menos prisa. Prueba los avisos un mes con la mitad de las citas, y compara.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'EDA = mirar **antes** de calcular: qué tengo, qué falta, qué es raro, cómo se reparte y qué va junto.',
      'Primer vistazo: `df.shape`, `df.duplicated().sum()`, `df.isnull().sum()` y `df["x"].describe()` (mira `min` y `max`).',
      'Un valor raro o un hueco: primero **de dónde sale**, después qué hago. Y trabaja sobre una copia: `df.copy()`.',
      'Campana → la media sirve · cola larga → mediana · **dos montañas → dos grupos**: sepáralos.',
      'Comparar la forma de varios grupos: `sns.violinplot(data=df, x="grupo", y="numero", cut=0)`.',
      'Cruzar dos cosas: `tabla = pd.crosstab(df["a"], df["b"])` y `sns.heatmap(tabla, annot=True, cmap="Reds")`.',
      'Pareto: ordenar, `parte` del total, `.cumsum()`, y ver cuántas causas llegan al 80 %.',
      'Antes de creerte una diferencia, compara **iguales con iguales** (`hue`, un filtro) y mira de cuántos datos sale.',
    ],
    codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ventas = pd.DataFrame({
    "tienda": ["Sur", "Sur", "Sur", "Norte", "Norte", "Norte"],
    "turno": ["Día", "Día", "Noche", "Día", "Noche", "Noche"],
    "euros": [20, 24, 61, 35, 38, 41]
})

# 1. ¿Qué tengo y qué falta?
print(ventas.shape, ventas.duplicated().sum())
print(ventas.isnull().sum())
print(ventas["euros"].describe())

# 2. ¿Cómo se reparte en cada grupo?
sns.violinplot(data=ventas, x="tienda", y="euros", cut=0)
plt.title("Euros por venta")
plt.show()

# 3. ¿Y si cruzo dos cosas?
tabla = pd.crosstab(ventas["tienda"], ventas["turno"],
                    values=ventas["euros"], aggfunc="mean")
sns.heatmap(tabla, annot=True, cmap="Reds")
plt.title("Euros de media por tienda y turno")
plt.show()`,
  },

  test: [
    {
      pregunta: 'Te llega un archivo de ventas que no has visto nunca. Tu jefa escribe: "Solo necesito la venta media, son dos minutos". ¿Qué haces primero?',
      opciones: [
        'Mirar el tamaño, los repetidos, los huecos y el mínimo y el máximo, y después calcular la media',
        'Calcular la media y enviarla: es lo que ha pedido',
        'Borrar todas las filas con algún hueco o con un valor raro, y calcular la media',
        'Hacer un gráfico de cada columna y enviárselos todos',
      ],
      correcta: 0,
      explicacion: 'Son cuatro líneas, y evitan mandar una media con ventas contadas dos veces o con un cero de más. Python no avisa de eso. Borrar sin mirar es igual de malo: igual quitas la venta más grande del año.',
    },
    {
      pregunta: 'Una tienda ha medido cuánto gasta cada cliente. ¿Qué frase describe mejor el gráfico?',
      dibujo: `import numpy as np
import matplotlib.pyplot as plt
np.random.seed(7)
gasto = np.random.exponential(25, 600) + 5
plt.figure(figsize=(6, 4))
plt.hist(gasto, bins=25, color="skyblue", edgecolor="black")
plt.title("Gasto por cliente")
plt.xlabel("Euros")
plt.ylabel("Clientes")
plt.show()`,
      opciones: [
        'La mayoría gasta poco y unos pocos gastan mucho: la media queda por encima de la mediana',
        'Es una campana: la media y la mediana son casi iguales',
        'Hay dos tipos de cliente, y conviene separarlos',
        'La mayoría gasta mucho, y la media queda por debajo de la mediana',
      ],
      correcta: 0,
      explicacion: 'La cola va hacia la **derecha**, hacia los importes altos. Esos pocos clientes suben la media, pero casi no mueven la mediana. Si alguien pregunta "cuánto gasta un cliente normal", responde con la mediana.',
    },
    {
      pregunta: 'En una encuesta de 1.000 clientes, la columna `ingresos` tiene 850 huecos. Un compañero propone rellenarlos con la media de los otros 150. ¿Qué le dices?',
      opciones: [
        'Que no: 85 de cada 100 datos serían inventados. Mejor no usar esa columna, y averiguar por qué falta',
        'Que sí: la media no cambia, así que no pasa nada',
        'Que mejor con ceros, para que se note que faltaban',
        'Que borre las 850 filas y siga con las 150 que tienen el dato',
      ],
      correcta: 0,
      explicacion: 'Una columna casi vacía vale poco. Al rellenarla, parecería que casi todos ganan lo mismo. Con ceros sería peor, y borrar 850 filas tira el resto de sus respuestas. Además, quizá los que contestan se parecen entre sí: **quién falta** también importa.',
    },
    {
      pregunta: 'Un restaurante tiene una fila por reserva, con el día de la semana y la hora. Quiere ver de un vistazo en qué combinaciones de día y hora se llena. ¿Qué le haces?',
      opciones: [
        'Un `crosstab` de la hora y el día, pintado con `sns.heatmap`',
        'Un violín de la hora por cada día',
        'Un gráfico circular con una porción por cada combinación',
        'Una dispersión con el día abajo y la hora a la izquierda',
      ],
      correcta: 0,
      explicacion: 'Son **dos** cosas cruzadas y una cantidad en cada cruce: una tabla con colores. En la dispersión, las 40 reservas del sábado a las 21 h caerían en el mismo punto y parecerían una. El violín enseña la forma de cada día, pero no cuántas reservas hay.',
    },
    {
      pregunta: 'Una app presume de crecimiento con este gráfico, y pide dinero a unos inversores. ¿Qué es lo primero que preguntarías?',
      dibujo: `import matplotlib.pyplot as plt
plt.figure(figsize=(6, 4))
plt.plot(["Oct", "Nov", "Dic"], [410, 455, 520], marker="o", color="green")
plt.ylim(0, 600)
plt.title("Descargas al mes: ¡seguimos subiendo!")
plt.ylabel("Descargas")
plt.show()`,
      opciones: [
        'Cómo fueron los meses de antes: tres puntos no dicen si es una tendencia',
        'Por qué el eje empieza en 0: así la subida parece mayor',
        'Por qué no es un gráfico de barras: las líneas no sirven para meses',
        'Nada: el eje empieza en 0 y los números suben, así que está demostrado',
      ],
      correcta: 0,
      explicacion: 'El gráfico está bien hecho, pero **faltan datos**. Quizá en enero eran 2.000 al mes, o quizá suben cada Navidad y caen después. Un gráfico también puede engañar por lo que no enseña.',
    },
  ],
};
