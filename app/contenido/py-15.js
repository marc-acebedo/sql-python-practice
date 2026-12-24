// Tema PY-15 · Visualización: Matplotlib y Seaborn
// `grafico` en un ejercicio: se compara lo que hay en tu gráfico con el de la solución (tipo, datos, título, ejes y leyenda; ver js/graficos.js).
// `dibujo`: un código que se ejecuta para enseñar un gráfico en el enunciado.
// Datos: todos inventados (spotify.csv y youtube.csv: py notas/hacer_datos_py15.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['matplotlib', 'seaborn'],
  aviso: 'Las canciones, los artistas y los canales de este tema son **inventados**. Los archivos tienen la misma forma que los de Spotify y YouTube, para practicar igual que con los de verdad.',

  paraQue: 'Una tabla de 12 meses y 3 tiendas son 36 números: nadie ve nada en ellos. En un gráfico, en dos segundos ves que una tienda se hunde cada verano. Sirve para **descubrir** lo que pasa (datos raros, tendencias, relaciones) y para **convencer** a quien decide. También para engañar, a veces sin querer: aquí aprenderás a hacerlos y a no fiarte de los que están mal hechos.',

  explicacion: {
    bullets: [
      '**Matplotlib** es la librería básica de gráficos. Se importa con `import matplotlib.pyplot as plt`.',
      '**Seaborn** está hecha encima de Matplotlib: con menos código, y pensada para tablas de pandas. Se importa con `import seaborn as sns`.',
      'Un gráfico se monta por piezas: abres la hoja (`plt.figure`), dibujas los datos (`plt.bar`, `plt.plot`…), pones los textos y lo enseñas con `plt.show()`.',
      'La hoja se llama **figure**. Dentro va el gráfico, que se llama **axes**, y tiene dos ejes: el de abajo (`x`) y el de la izquierda (`y`).',
      'Todo lo que escribes va **al mismo gráfico** hasta que llega un `plt.show()`. Por eso los textos van antes.',
      'Con Seaborn, los datos los dibuja `sns` y el título y los ejes los sigue poniendo `plt`.',
      'El tipo de gráfico no se elige por bonito, sino por la **pregunta** que quieres responder. Mira la tabla de aquí abajo.',
      'El título bueno dice la **conclusión** ("Instagram cuesta más de lo que deja"), no el tema ("Datos de canales").',
    ],
    sintaxis: [
      { codigo: 'plt.figure(figsize=(6, 4))', nota: 'Una hoja nueva: 6 de ancho y 4 de alto. El tamaño es opcional.' },
      { codigo: 'plt.bar(nombres, valores, color="steelblue")', nota: 'Los datos. Primero lo de abajo y después lo que mide cada barra. El color, en inglés.' },
      { codigo: 'plt.title("Los sábados se vende el doble")', nota: 'El título. Es una función: lleva paréntesis, no un `=`.' },
      { codigo: 'plt.xlabel("Día")', nota: 'El nombre del eje de abajo.' },
      { codigo: 'plt.ylabel("Ventas (€)")', nota: 'El del eje de la izquierda, **con su unidad**.' },
      { codigo: 'plt.show()', nota: 'Enseña el gráfico y lo cierra. Lo que venga después ya es otro.' },
    ],
    operadoresTitulo: 'Qué gráfico responde a cada pregunta',
    operadoresColumnas: ['Escribes', 'La pregunta'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'plt.bar(x, y)', significa: '**¿Quién más y quién menos?** Comparar grupos: tiendas, productos, canales', ejemplo: 'sns.barplot' },
      { op: 'plt.plot(x, y)', significa: '**¿Cómo ha ido cambiando?** Algo a lo largo del tiempo', ejemplo: 'sns.lineplot' },
      { op: 'plt.hist(datos, bins=10)', significa: '**¿Cómo se reparten?** Cuántos datos hay en cada tramo; `bins` es el número de tramos', ejemplo: 'sns.histplot' },
      { op: 'plt.boxplot(datos)', significa: '**¿Cuál es lo normal en cada grupo, y cuánto varía?** La mediana y la mitad central', ejemplo: 'sns.boxplot' },
      { op: 'plt.scatter(x, y)', significa: '**¿Van juntas dos cosas?** Un punto por persona, tienda o canción', ejemplo: 'sns.scatterplot' },
      { op: 'plt.pie(valores, labels=nombres)', significa: '**¿Qué parte del total?** Solo con 2, 3 o 4 partes muy distintas', ejemplo: 'no tiene' },
    ],
    ejemplos: [
      {
        titulo: 'El primer gráfico, pieza a pieza',
        codigo: `import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
visitas = [120, 135, 128, 160, 190, 240]

plt.figure(figsize=(6, 4))      # la hoja
plt.plot(meses, visitas)        # los datos
plt.title("Las visitas se han duplicado en medio año")
plt.xlabel("Mes")
plt.ylabel("Visitas al día")
plt.show()                      # y a la pantalla`,
        comentarios: [
          'Son dos listas que se emparejan: "Ene" con 120, "Feb" con 135… Por eso tienen que tener **los mismos elementos**.',
          'El orden importa solo en dos sitios: `plt.figure` va lo primero y `plt.show()`, lo último.',
          'En Colab el gráfico sale aunque no pongas `plt.show()`, y aquí también. Ponlo igualmente: es lo que separa un gráfico del siguiente.',
        ],
        minireto: {
          pregunta: 'Pasa la línea de `plt.title` debajo de `plt.show()`. ¿Dónde sale el título?',
          respuesta: 'En **otro** gráfico, vacío. `plt.show()` cierra el primero, así que el título se pone en uno nuevo que no tiene datos.',
        },
      },
      {
        titulo: 'Barras: comparar grupos, con Matplotlib y con Seaborn',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ventas = pd.DataFrame({
    "producto": ["Agenda", "Mochila", "Bolígrafo", "Estuche"],
    "unidades": [85, 140, 310, 120]
})
ventas = ventas.sort_values("unidades", ascending=False)

# Matplotlib: le das las dos columnas
plt.figure(figsize=(5, 3))
plt.bar(ventas["producto"], ventas["unidades"], color="steelblue")
plt.title("El bolígrafo vende más del doble que el segundo")
plt.ylabel("Unidades")
plt.show()

# Seaborn: le das la tabla y el nombre de las columnas
plt.figure(figsize=(5, 3))
sns.barplot(data=ventas, x="producto", y="unidades")
plt.title("El mismo, con Seaborn")
plt.xticks(rotation=45)
plt.show()`,
        comentarios: [
          'El `sort_values` va **antes** de dibujar. Con las barras ordenadas, el primero y el último se ven sin buscar.',
          'En Seaborn, los nombres de las columnas van entre comillas, y `data=` dice de qué tabla son. Los ejes ya salen con nombre: el de la columna.',
          '`plt.xticks(rotation=45)` inclina los nombres de abajo. Va muy bien cuando son largos y se pisan.',
          'Si vienes de un `groupby`, el resultado es una Serie: los nombres están en `serie.index` y los valores, en la propia `serie`.',
        ],
        minireto: {
          pregunta: 'Cambia `plt.bar` por `plt.barh` en el primer gráfico. ¿Qué cambia?',
          respuesta: 'Las barras se tumban, y los nombres se leen mejor. La primera de la tabla queda **abajo**. El eje de las unidades pasa a ser el de abajo, así que el nombre se pondría con `plt.xlabel`.',
        },
      },
      {
        titulo: 'Varias líneas en el mismo gráfico',
        codigo: `import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
norte = [30, 32, 31, 35, 38, 41]
sur = [45, 44, 40, 39, 36, 33]

plt.figure(figsize=(6, 4))
plt.plot(meses, norte, label="Norte", color="green", linewidth=3)
plt.plot(meses, sur, label="Sur", color="red", linestyle="--")
plt.axhline(y=35, color="gray")      # el objetivo
plt.ylim(0, 50)
plt.title("En mayo, el Norte adelanta al Sur")
plt.ylabel("Ventas (miles de €)")
plt.legend(loc="lower left")
plt.show()`,
        comentarios: [
          'Dos `plt.plot` seguidos, sin `plt.show()` en medio: las dos líneas van juntas y se pueden comparar.',
          '`label` es el nombre de cada línea, y `plt.legend()` es quien lo enseña. Hacen falta **los dos**.',
          '`linewidth` es el grosor y `linestyle="--"`, una línea a rayas. Sirve para que se distingan también en blanco y negro.',
          '`plt.axhline(y=35)` cruza el gráfico de lado a lado a esa altura: un objetivo, un límite, una media.',
          '`plt.ylim(0, 50)` dice dónde empieza y dónde acaba el eje de la izquierda.',
        ],
        minireto: {
          pregunta: 'Cambia `plt.ylim(0, 50)` por `plt.ylim(28, 46)`. ¿Han cambiado los datos? ¿Y lo que parece?',
          respuesta: 'Los datos son los mismos, pero la subida y la bajada parecen enormes. Mira siempre **dónde empieza el eje** antes de asustarte o de alegrarte.',
        },
      },
      {
        titulo: 'Histograma y caja: cómo se reparten los datos',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Minutos que tarda cada pedido en llegar
pedidos = pd.DataFrame({
    "turno": ["Comida"] * 10 + ["Cena"] * 10,
    "minutos": [18, 20, 21, 22, 22, 23, 24, 25, 26, 28,
                35, 41, 43, 45, 46, 48, 50, 52, 55, 90]
})
print("Media:", pedidos["minutos"].mean())
print("Mediana:", pedidos["minutos"].median())

# ¿Cuántos pedidos hay en cada tramo de tiempo?
plt.figure(figsize=(6, 3))
plt.hist(pedidos["minutos"], bins=8, color="skyblue", edgecolor="black")
plt.title("Hay dos tipos de pedido: rápidos y lentos")
plt.xlabel("Minutos")
plt.ylabel("Pedidos")
plt.show()

# ¿Y si los separamos por turno?
plt.figure(figsize=(5, 4))
sns.boxplot(data=pedidos, x="turno", y="minutos")
plt.title("Los lentos son los de la cena")
plt.xlabel("Turno")
plt.ylabel("Minutos")
plt.show()`,
        comentarios: [
          'En un histograma solo das **una** lista de números. Python los reparte en tramos (`bins`) y cuenta cuántos caen en cada uno.',
          'La media dice que un pedido tarda unos 37 minutos, pero ninguno tarda eso: unos tardan 23 y otros, 47. El histograma lo enseña; la media lo esconde.',
          'La **mediana** es el valor del centro: la mitad de los datos queda por debajo y la otra mitad, por encima. Los valores exagerados casi no la mueven.',
          'En la caja, la raya de dentro es la mediana, y la caja entera, la **mitad central** de los datos. Una caja alta quiere decir que hay de todo.',
          'El punto suelto es un **valor atípico**: un pedido de 90 minutos, muy lejos de los demás. Con `showfliers=False` no se dibuja, pero sigue en los datos.',
        ],
        minireto: {
          pregunta: 'Pon `bins=2` en el histograma, y después `bins=40`. ¿Cuál de los dos te ayuda a decidir?',
          respuesta: 'Ninguno. Con 2 tramos se pierde casi todo, y con 40 salen palitos sueltos. No hay un número perfecto: prueba varios, hasta que se vea la forma.',
        },
      },
      {
        titulo: 'Dispersión: ¿van juntas dos cosas?',
        archivos: ['spotify.csv'],
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

spotify = pd.read_csv("spotify.csv")

# Un punto por canción
plt.figure(figsize=(5, 4))
plt.scatter(spotify["danceability_%"], spotify["energy_%"], alpha=0.3)
plt.title("Las más bailables son solo un poco más enérgicas")
plt.xlabel("Bailable (%)")
plt.ylabel("Energía (%)")
plt.show()

# Seaborn puede añadir la línea de tendencia
plt.figure(figsize=(5, 4))
sns.regplot(data=spotify, x="danceability_%", y="energy_%",
            scatter_kws={"alpha": 0.3}, line_kws={"color": "red"})
plt.title("Con la línea de tendencia")
plt.show()`,
        comentarios: [
          'Si los puntos forman una franja que sube, las dos cosas crecen juntas. Si baja, una sube cuando la otra baja. Si es una **nube**, no hay relación clara.',
          '`alpha=0.3` hace los puntos casi transparentes: donde se ve más oscuro, hay muchos encima. Con cientos de puntos es imprescindible.',
          '`sns.regplot` dibuja los puntos y la línea que mejor los resume. Casi plana quiere decir relación débil.',
          'Que dos cosas vayan juntas **no quiere decir que una provoque la otra**.',
        ],
        minireto: {
          pregunta: 'Quita `alpha=0.3` del primer gráfico. ¿Qué información se pierde?',
          respuesta: 'Dónde está la mayoría. Todos los puntos se ven igual de azules, y una zona con 50 canciones parece igual que otra con 5.',
        },
      },
      {
        titulo: 'Circular o barras: compáralos en la misma hoja',
        codigo: `import matplotlib.pyplot as plt

canales = ["Web", "Tienda", "Teléfono", "App", "Ferias"]
pedidos = [23, 21, 20, 19, 17]

plt.figure(figsize=(10, 4))

plt.subplot(1, 2, 1)       # 1 fila, 2 columnas, hueco 1
plt.pie(pedidos, labels=canales, autopct="%1.1f%%")
plt.title("¿Quién va tercero?")

plt.subplot(1, 2, 2)       # el hueco 2
plt.bar(canales, pedidos, color="steelblue")
plt.title("Aquí sí se ve")
plt.ylabel("Pedidos")

plt.tight_layout()
plt.show()`,
        comentarios: [
          'Son los mismos datos. Comparar ángulos se nos da mal, y comparar alturas, muy bien: por eso casi siempre ganan las barras.',
          '`autopct="%1.1f%%"` escribe el porcentaje dentro de cada porción, con un decimal.',
          '`plt.subplot(1, 2, 1)` parte la hoja en 1 fila y 2 columnas y se pone en el hueco 1. Lo que dibujes después va ahí, hasta el siguiente `plt.subplot`.',
          '`plt.tight_layout()` recoloca los huecos para que los textos no se pisen.',
        ],
        minireto: {
          pregunta: 'Cambia los datos para que la Web tenga 80 pedidos. ¿Te sirve ahora el circular?',
          respuesta: 'Sí: se ve de golpe que la Web es más de la mitad de todo. Para eso está: **una parte muy grande frente al total**, con pocas porciones.',
        },
      },
      {
        titulo: 'Varios huecos con subplots, en un bucle',
        codigo: `import matplotlib.pyplot as plt

dias = ["L", "M", "X", "J", "V"]
tiendas = ["Centro", "Playa"]
ventas = [[20, 22, 21, 25, 30],
          [5, 6, 5, 8, 12]]

# fig es la hoja; axes, los dos huecos
fig, axes = plt.subplots(1, 2, figsize=(9, 3), sharey=True)

for ax, tienda, valores in zip(axes, tiendas, ventas):
    ax.plot(dias, valores, marker="o")
    ax.set_title(tienda)
    ax.set_ylabel("Ventas")

plt.tight_layout()
plt.show()`,
        comentarios: [
          '`plt.subplots` (con **s**) da dos cosas: la hoja y los huecos. Cada hueco se elige con su posición, `axes[0]` y `axes[1]`, o se recorre con un `for`.',
          'Al trabajar con un hueco, los textos se llaman distinto: `ax.set_title`, `ax.set_xlabel`, `ax.set_ylabel`.',
          '`sharey=True` pone **la misma escala** en los dos. Sin eso, cada uno se ajusta a sus números.',
          'Si quieres comparar líneas entre sí, suelen verse mejor **juntas** en un gráfico. Por separado van bien cuando son muchas y se tapan.',
        ],
        minireto: {
          pregunta: 'Quita `sharey=True` y ejecuta. Si solo miras las líneas, ¿qué tienda vende más?',
          respuesta: 'Parece que venden lo mismo: las dos líneas ocupan todo el alto. Hay que leer los números de la izquierda para ver que la Playa vende menos de la mitad.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `plt.title = "Ventas"`. No da error y no pone ningún título: `title` es una función, y lleva paréntesis.',
      'Poner `plt.legend()` sin un `label` en cada línea: sale un cuadradito vacío.',
      'Empezar el eje de unas **barras** en un número que no es 0: una diferencia del 2 % parece el doble. Con `plt.bar` a secas ya empieza en 0; no lo cambies.',
      'Dibujar los meses que salen de un `groupby` por nombre: quedan en orden **alfabético** (Abr, Ago, Dic…), y la línea cuenta una historia falsa.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una cadena tiene 60 tiendas. De cada una sabe cuánto gasta en publicidad y cuánto vende. La directora pregunta: "¿Las que más gastan en publicidad son las que más venden?". ¿Qué gráfico le haces?',
      opciones: [
        { texto: 'Dispersión, con un punto por tienda: `plt.scatter(publicidad, ventas)`', porque: 'La pregunta es si **dos números van juntos**. Si los puntos suben hacia la derecha, sí. Además, verás las tiendas que se salen: las que gastan mucho y venden poco.' },
        { texto: 'Barras, con las ventas de cada tienda: `plt.bar(tiendas, ventas)`', porque: 'Dice quién vende más, pero la publicidad no sale por ningún lado. Y con 60 barras no se lee ningún nombre.' },
        { texto: 'Líneas, con las tiendas abajo: `plt.plot(tiendas, ventas)`', porque: 'Una línea une un punto con el **siguiente**, y eso tiene sentido con el tiempo. Entre la tienda 14 y la 15 no hay ningún camino.' },
        { texto: 'Circular, con el peso de cada tienda: `plt.pie(ventas)`', porque: 'Con 60 porciones no se distingue nada, y tampoco enseña la publicidad.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un restaurante va a anunciar: **"En 45 minutos o no pagas"**. Tiene que elegir una empresa de reparto, y ha medido 15 entregas de cada una. ¿Cuál le conviene?',
      dibujo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
entregas = pd.DataFrame({
    "empresa": ["RapidEx"] * 15 + ["Puntual"] * 15,
    "minutos": [12, 14, 15, 17, 18, 20, 22, 24, 25, 40, 48, 55, 60, 66, 72,
                28, 29, 30, 30, 31, 32, 33, 34, 35, 35, 36, 37, 38, 39, 41]
})
plt.figure(figsize=(6, 4))
sns.boxplot(data=entregas, x="empresa", y="minutos")
plt.axhline(y=45, color="red", linestyle="--")
plt.title("Minutos por entrega (en rojo, los 45 prometidos)")
plt.xlabel("Empresa")
plt.ylabel("Minutos")
plt.show()`,
      opciones: [
        { texto: 'Puntual: todas sus entregas quedan por debajo de los 45 minutos', porque: 'Su caja y sus dos patillas están debajo de la línea roja. Es algo más lenta en una entrega normal, pero **nunca falla**, y la promesa es sobre las que fallan.' },
        { texto: 'RapidEx: la raya de dentro de su caja está más abajo, así que es más rápida', porque: 'Es verdad que su entrega típica es más rápida (24 minutos, frente a 34). Pero la parte de arriba de la caja pasa de 45: más de **una de cada cuatro** cenas saldría gratis.' },
        { texto: 'Cualquiera de las dos: las dos rayas centrales están por debajo de 45', porque: 'La raya es la mediana: solo dice que la **mitad** de las entregas tarda menos que eso. De la otra mitad no dice nada, y ahí está el problema.' },
        { texto: 'RapidEx: su caja es más grande, así que ha hecho más entregas', porque: 'Las dos han hecho 15. Una caja grande quiere decir que los tiempos **varían mucho**: unas veces 12 minutos y otras, 72.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una heladería quiere **cerrar un día a la semana** para que descanse el equipo. La encargada propone el lunes, "que es el día más flojo en todas partes". Tú tienes los clientes de la semana pasada.',
      enunciado: 'Completa los huecos: abrir la hoja, dibujar **barras**, el título, el nombre del eje de abajo y enseñar el gráfico.',
      plantilla: `import matplotlib.pyplot as plt

dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
clientes = [64, 41, 70, 88, 150, 210, 175]

plt.[[figure]](figsize=(7, 4))
plt.[[bar]](dias, clientes, color="salmon")
plt.[[title]]("Clientes de la semana")
plt.[[xlabel]]("Día")
plt.ylabel("Clientes")
plt.[[show]]()`,
      solucion: `import matplotlib.pyplot as plt

dias = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
clientes = [64, 41, 70, 88, 150, 210, 175]

plt.figure(figsize=(7, 4))
plt.bar(dias, clientes, color="salmon")
plt.title("Clientes de la semana")
plt.xlabel("Día")
plt.ylabel("Clientes")
plt.show()`,
      grafico: true,
      compararSalida: false,
      pruebas: [
        ["'plt.show()' in _codigo", 'La última línea es la que **enseña** el gráfico: `plt.show()`.'],
      ],
      pistas: [
        'Los cinco huecos son funciones de `plt`, y todas salen en "La estructura". Van en el orden en que montarías el gráfico a mano: la hoja, los datos, los textos y enseñarlo.',
        'Hoja: `figure`. Barras: `bar`. Título: `title`. Eje de abajo: `xlabel` (la `x` es la de abajo). Enseñar: `show`.',
      ],
      explicacion: [
        ['plt.figure(figsize=(7, 4))', 'Más ancha que alta, para que quepan los siete nombres.'],
        ['plt.bar(dias, clientes, color="salmon")', 'Una barra por cada día, con la altura de sus clientes.'],
        ['plt.xlabel("Día")', '`xlabel` es el eje de abajo, y `ylabel`, el de la izquierda.'],
        ['plt.show()', 'Con paréntesis. Va lo último: después ya no se puede añadir nada.'],
      ],
      errores: [
        'Cerrar el lunes por costumbre: el día más flojo es el **martes**, con 41 clientes frente a 64. En una semana son 23 clientes de diferencia; en un año, unos 1200.',
        'Decidir con **una sola semana**: puede que ese martes lloviera. Antes de cambiar el cartel de la puerta, mira al menos un par de meses.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda online se anuncia en cinco sitios. Cada cliente nuevo le deja **40 €** de beneficio, así que un canal compensa si conseguir un cliente cuesta menos que eso. El responsable de marketing está tranquilo: "De media, cada cliente nos cuesta menos de 30 €".',
      enunciado: 'Comprueba canal por canal si eso es verdad, y enséñaselo:\n• Guarda en `coste_medio` lo que cuesta de media un cliente: todo el gasto entre todos los clientes, con dos decimales. Muéstralo.\n• Añade a `canales` la columna `coste`: el gasto de cada canal entre sus clientes.\n• Guarda en `ordenados` la tabla ordenada del coste más alto al más bajo.\n• Crea la lista `colores`, con un color por canal en ese mismo orden: `"red"` si su coste pasa de `beneficio` y `"gray"` si no.\n• Dibuja las **barras** de `ordenados` con esos colores, y una línea horizontal a la altura de `beneficio`.\n• Llama a los ejes `Canal` y `Coste por cliente (€)`. El título lo eliges tú: que diga **la conclusión**.',
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

# Gasto (€) y clientes nuevos de cada canal en el último trimestre
canales = pd.DataFrame({
    "canal": ["Buscador", "Instagram", "Correo", "Folletos", "Recomendación"],
    "gasto": [6000, 4500, 600, 1600, 900],
    "clientes": [240, 90, 60, 20, 50]
})
beneficio = 40
`,
      salida: `Coste medio: 29.57`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

# Gasto (€) y clientes nuevos de cada canal en el último trimestre
canales = pd.DataFrame({
    "canal": ["Buscador", "Instagram", "Correo", "Folletos", "Recomendación"],
    "gasto": [6000, 4500, 600, 1600, 900],
    "clientes": [240, 90, 60, 20, 50]
})
beneficio = 40

coste_medio = round(canales["gasto"].sum() / canales["clientes"].sum(), 2)
print("Coste medio:", coste_medio)

canales["coste"] = canales["gasto"] / canales["clientes"]
ordenados = canales.sort_values("coste", ascending=False)

colores = ["red" if coste > beneficio else "gray" for coste in ordenados["coste"]]

plt.figure(figsize=(7, 4))
plt.bar(ordenados["canal"], ordenados["coste"], color=colores)
plt.axhline(y=beneficio, color="black", linestyle="--")
plt.title("Folletos e Instagram cuestan más de lo que dejan")
plt.xlabel("Canal")
plt.ylabel("Coste por cliente (€)")
plt.show()`,
      grafico: { tituloLibre: true, orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

# Gasto (€) y clientes nuevos de cada canal en el último trimestre
canales = pd.DataFrame({
    "canal": ["Buscador", "Instagram", "Correo", "Folletos", "Recomendación"],
    "gasto": [6000, 4500, 600, 1600, 900],
    "clientes": [240, 90, 60, 20, 50]
})
beneficio = 40
import seaborn as sns
coste_medio = round(sum(canales["gasto"]) / sum(canales["clientes"]), 2)
print("Coste medio:", coste_medio)
canales["coste"] = canales["gasto"] / canales["clientes"]
ordenados = canales.sort_values(by="coste", ascending=False)
colores = []
for c in ordenados["coste"]:
    if c > beneficio:
        colores.append("red")
    else:
        colores.append("gray")
sns.barplot(data=ordenados, x="canal", y="coste", hue="canal", palette=colores)
plt.axhline(beneficio)
plt.title("Perdemos dinero en dos canales")
plt.xlabel("Canal")
plt.ylabel("Coste por cliente (€)")`,
      ],
      pruebas: [
        ['coste_medio != 36.6', 'Has hecho la media de los cinco costes, y así un canal con 20 clientes pesa igual que uno con 240. Es todo el gasto entre todos los clientes: `canales["gasto"].sum() / canales["clientes"].sum()`.'],
        ['coste_medio == 29.57', '`coste_medio` tendría que valer 29.57: 13600 € entre 460 clientes.'],
        ["list(canales.sort_values('gasto')['coste']) == [10, 18, 80, 50, 25]", 'La columna `coste` tendría que ser el gasto entre los clientes: 25 € en el Buscador, 50 en Instagram…'],
        ["list(ordenados['canal']) == ['Folletos', 'Instagram', 'Buscador', 'Recomendación', 'Correo']", '`ordenados` tendría que ir del más caro (Folletos) al más barato (Correo): `sort_values("coste", ascending=False)`.'],
        ["list(colores) != ['gray', 'red', 'gray', 'red', 'gray']", 'Los colores están en el orden de `canales`, no en el de `ordenados`: se pintaría de rojo un canal que no toca. Recorre `ordenados["coste"]`.'],
        ["list(colores) == ['red', 'red', 'gray', 'gray', 'gray']", '`colores` tendría que ser una lista con dos `"red"` y tres `"gray"`: los que pasan de 40 €, en rojo.'],
        ['len(set(_g(0).colores[:2])) == 1 and len(set(_g(0).colores[2:])) == 1 and _g(0).colores[0] != _g(0).colores[2]', 'Las barras no llevan tus colores. Dáselos al dibujar: `plt.bar(…, color=colores)`.'],
        ["['y', 40] in _g(0).referencias", 'Falta la línea horizontal a la altura de los 40 €: `plt.axhline(y=beneficio)`.'],
      ],
      pistas: [
        'Primero la tabla y después el dibujo. Los colores son una lista que se hace mirando los costes **ya ordenados**, uno a uno: puede ser una list comprehension con `if` y `else`, o un `for` con `append`.',
        '`["red" if coste > beneficio else "gray" for coste in ordenados["coste"]]`. Después, `plt.bar(ordenados["canal"], ordenados["coste"], color=colores)` y `plt.axhline(y=beneficio)`, todo antes de `plt.show()`.',
      ],
      explicacion: [
        ['coste_medio = round(canales["gasto"].sum() / canales["clientes"].sum(), 2)', 'La cuenta del responsable: 29,57 €. Es correcta, y no sirve para decidir.'],
        ['ordenados = canales.sort_values("coste", ascending=False)', 'Se ordena antes de dibujar: las barras salen en el orden de la tabla.'],
        ['colores = ["red" if coste > beneficio else "gray" for coste in ordenados["coste"]]', 'Un color por barra, en el mismo orden. El rojo, solo para lo que hay que mirar.'],
        ['plt.axhline(y=beneficio, color="black", linestyle="--")', 'El límite. Con él, no hace falta explicar qué barras son malas.'],
        ['plt.title("Folletos e Instagram cuestan más de lo que dejan")', 'Quien solo lea el título ya sabe qué hay que hacer.'],
      ],
      errores: [
        'Quedarte con la media: 29,57 € suena bien, pero en Instagram se pierden 10 € con cada cliente, y en los folletos, 40. En el trimestre son **1700 €**.',
        'Pasar todo el dinero al correo porque sale a 10 €: trae 60 clientes, quizá porque ya no hay más a quien escribir. Lo barato suele tener un **límite**. Sube poco a poco y vuelve a mirar el coste.',
        'Apagar Instagram sin preguntar más: un cliente puede verte allí y acabar comprando desde el buscador. Y si repite la compra, deja más de 40 €.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una marca de ropa vende en su tienda y por internet. El director enseña solo el total: "Hemos crecido un 21 % este año, la tienda va como un tiro. Vamos a renovar el alquiler **cinco años más**". Tú tienes las ventas separadas.',
      enunciado: 'En los dos arrays hay un número por mes, en miles de euros. Haz lo siguiente:\n• Guarda en `total` la suma de los dos, mes a mes.\n• Crea `cambio(serie)`: recibe las ventas de los meses y **devuelve** cuánto han cambiado del primero al último, en %, con un decimal.\n• Muestra el cambio del total, de la tienda y de internet, como en la salida.\n• Dibuja las **tres líneas en el mismo gráfico**, con los nombres `Total`, `Tienda` y `Internet` en la leyenda. La del total, con rayas (`"--"`).\n• Llama a los ejes `Mes` y `Ventas (miles de €)`, y haz que el de la izquierda empiece en 0. El título, el que tú quieras.',
      codigoInicial: `import numpy as np
import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
tienda = np.array([50, 49, 50, 47, 46, 45, 43, 42, 41, 40, 38, 39])
internet = np.array([12, 13, 15, 16, 18, 20, 21, 22, 25, 27, 31, 36])
`,
      salida: `Total: 21.0 %
Tienda: -22.0 %
Internet: 200.0 %`,
      solucion: `import numpy as np
import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
tienda = np.array([50, 49, 50, 47, 46, 45, 43, 42, 41, 40, 38, 39])
internet = np.array([12, 13, 15, 16, 18, 20, 21, 22, 25, 27, 31, 36])

total = tienda + internet

def cambio(serie):
    """Cuánto cambia, en %, del primer mes al último."""
    return round((serie[-1] / serie[0] - 1) * 100, 1)

print("Total:", cambio(total), "%")
print("Tienda:", cambio(tienda), "%")
print("Internet:", cambio(internet), "%")

plt.figure(figsize=(8, 4))
plt.plot(meses, total, label="Total", color="gray", linestyle="--")
plt.plot(meses, tienda, label="Tienda", color="red", linewidth=3)
plt.plot(meses, internet, label="Internet", color="green", linewidth=3)
plt.ylim(0, 80)
plt.title("Crece internet; la tienda pierde una quinta parte")
plt.xlabel("Mes")
plt.ylabel("Ventas (miles de €)")
plt.legend()
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import numpy as np
import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
tienda = np.array([50, 49, 50, 47, 46, 45, 43, 42, 41, 40, 38, 39])
internet = np.array([12, 13, 15, 16, 18, 20, 21, 22, 25, 27, 31, 36])
def cambio(serie):
    primero = serie[0]
    ultimo = serie[len(serie) - 1]
    return round((ultimo - primero) / primero * 100, 1)
total = tienda + internet
fig, ax = plt.subplots()
for nombre, valores, estilo in [("Total", total, "--"), ("Tienda", tienda, "-"), ("Internet", internet, "-")]:
    print(f"{nombre}: {cambio(valores)} %")
    ax.plot(meses, valores, estilo, label=nombre)
ax.set_ylim(0)
ax.set_title("La tienda no crece")
ax.set_xlabel("Mes")
ax.set_ylabel("Ventas (miles de €)")
ax.legend(loc="center left")
plt.show()`,
      ],
      pruebas: [
        ['list(total) == [62, 62, 65, 63, 64, 65, 64, 64, 66, 67, 69, 75]', '`total` tendría que ser la suma de los dos arrays, mes a mes: 62, 62, 65…'],
        ['cambio(np.array([50, 60])) != 16.7', 'En `cambio` divides entre el último mes. Un cambio se mide respecto a **donde empezaste**: divide entre el primero.'],
        ['cambio(np.array([50, 60])) == 20', 'De 50 a 60, `cambio` tendría que dar 20. Dentro usa `serie`, lo que recibe la función: el último es `serie[-1]` y el primero, `serie[0]`.'],
        ["[l['estilo'] for l in _g(0).lineas if l['nombre'] == 'Total'] == ['--']", 'La línea del total se pide con rayas: `linestyle="--"`. Así se ve que es la suma de las otras dos.'],
        ['_g(0).lim_y[0] == 0', 'El eje de la izquierda no empieza en 0. Ponlo con `plt.ylim(0, 80)`, antes de `plt.show()`.'],
      ],
      pistas: [
        'Haz primero los números y después el dibujo. La función es una cuenta con dos datos de la serie: el último y el primero. Para el gráfico, tres `plt.plot` seguidos y **un solo** `plt.show()` al final.',
        '`return round((serie[-1] / serie[0] - 1) * 100, 1)`. Cada línea lleva su nombre al dibujarla: `plt.plot(meses, tienda, label="Tienda")`. Después, `plt.ylim(0, 80)` y `plt.legend()`.',
      ],
      explicacion: [
        ['    return round((serie[-1] / serie[0] - 1) * 100, 1)', 'El último entre el primero, menos 1: 75 entre 62 es 1,21, o sea, un 21 % más.'],
        ['plt.plot(meses, total, label="Total", color="gray", linestyle="--")', 'En gris y a rayas: está de fondo, y las protagonistas son las otras dos.'],
        ['plt.ylim(0, 80)', 'Desde 0, la distancia entre las líneas es la de verdad.'],
        ['plt.legend()', 'Junta los `label` en un cuadro. Va después de dibujar las líneas.'],
      ],
      errores: [
        'Firmar los cinco años: el total sube un 21 %, pero la tienda ha **bajado un 22 %**. Todo el crecimiento es de internet, que se ha multiplicado por tres. Un total puede esconder dos historias opuestas.',
        'Alargar las líneas a ojo y decir "en febrero, internet la adelanta": diciembre es un mes especial (regalos). Propón algo que no te ate: renovar **un año**, y volver a mirar.',
        'Dar la tienda por perdida: quizá la gente se prueba la ropa allí y la compra en casa. Eso no sale en este gráfico. Hay que preguntarlo.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una agencia de creadores estudia una lista con los 800 canales de vídeo que más suscriptores tienen. Un cliente duda si abrir el suyo: "¿Llego tarde?". Antes de contestar, hay que mirar **cuándo se crearon** los que han triunfado. La plataforma nació en 2005.',
      enunciado: 'La columna `created_year` es el año en que se creó cada canal. Haz lo siguiente:\n• Dibuja un **histograma** de esa columna, sin decir el número de tramos. Título: `Con el dato raro`.\n• Hay algo imposible. Guarda en `raros` las filas con un año anterior a 2005, y muestra el nombre del canal.\n• Guarda en `canales` las filas desde 2005, y muestra cuántas quedan.\n• Dibuja otro histograma con `canales` y **18 tramos**, uno por año. Título: `Sin el dato raro`.\n• En los dos, los ejes se llaman `Año de creación` y `Canales`.\n• Guarda en `recientes` qué porcentaje de `canales` se creó desde 2019, con un decimal, y muéstralo.',
      archivos: ['youtube.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

youtube = pd.read_csv("youtube.csv")
`,
      salida: `Canal raro: Ayuda de la Plataforma
Quedan: 794 de 800
Creados desde 2019: 9.2 %`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

youtube = pd.read_csv("youtube.csv")

plt.figure(figsize=(7, 3))
plt.hist(youtube["created_year"])
plt.title("Con el dato raro")
plt.xlabel("Año de creación")
plt.ylabel("Canales")
plt.show()

raros = youtube[youtube["created_year"] < 2005]
print("Canal raro:", raros.iloc[0]["Youtuber"])

canales = youtube[youtube["created_year"] >= 2005]
print("Quedan:", canales.shape[0], "de", youtube.shape[0])

plt.figure(figsize=(7, 3))
plt.hist(canales["created_year"], bins=18, edgecolor="black")
plt.title("Sin el dato raro")
plt.xlabel("Año de creación")
plt.ylabel("Canales")
plt.show()

nuevos = canales[canales["created_year"] >= 2019]
recientes = round(nuevos.shape[0] / canales.shape[0] * 100, 1)
print("Creados desde 2019:", recientes, "%")`,
      grafico: true,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

youtube = pd.read_csv("youtube.csv")
import seaborn as sns
def histograma(datos, titulo, tramos):
    sns.histplot(datos, bins=tramos)
    plt.title(titulo)
    plt.xlabel("Año de creación")
    plt.ylabel("Canales")
    plt.show()
histograma(youtube["created_year"], "Con el dato raro", 10)
raros = youtube[youtube["created_year"] < 2005]
print("Canal raro:", raros["Youtuber"].values[0])
canales = youtube.dropna(subset=["created_year"])
canales = canales[canales["created_year"] >= 2005]
print("Quedan:", len(canales), "de", len(youtube))
histograma(canales["created_year"], "Sin el dato raro", 18)
recientes = round((canales["created_year"] >= 2019).mean() * 100, 1)
print("Creados desde 2019:", recientes, "%")`,
      ],
      pruebas: [
        ["list(raros['Youtuber']) == ['Ayuda de la Plataforma']", '`raros` tendría que tener una sola fila, la de un canal creado en 1970: `youtube[youtube["created_year"] < 2005]`.'],
        ['canales.shape[0] != 775', 'En `canales` falta 2005: ese año también vale. Es `>=`, no `>`.'],
        ['canales.shape[0] == 794', '`canales` tendría que tener 794 filas: las que tienen un año desde 2005.'],
        ['recientes != 9.1', 'Has dividido entre todos los canales del archivo. Se pide el porcentaje de `canales`, que ya no tiene los raros ni los que no llevan año.'],
        ['recientes == 9.2', '`recientes` tendría que valer 9.2: 73 canales de 794. El 2019 también cuenta.'],
      ],
      pistas: [
        'Un histograma solo necesita **una columna**. Haz el primero completo, con su `plt.show()`, y mira dónde hay una barra sola. El segundo es el mismo código, con otra tabla y con `bins`.',
        'El primero: `plt.hist(youtube["created_year"])`. Los filtros: `youtube[youtube["created_year"] < 2005]` y lo mismo con `>= 2005`. El segundo: `plt.hist(canales["created_year"], bins=18)`.',
      ],
      explicacion: [
        ['plt.hist(youtube["created_year"])', 'Sin `bins`, son 10 tramos. Un solo dato de 1970 obliga a dibujar 35 años vacíos y aprieta todo lo demás.'],
        ['raros = youtube[youtube["created_year"] < 2005]', 'El gráfico avisa de que pasa algo; el filtro dice qué es. Es el canal de ayuda de la propia plataforma.'],
        ['canales = youtube[youtube["created_year"] >= 2005]', 'También se van los 5 canales sin año: un hueco no es mayor ni menor que nada. Por eso quedan 794, y no 799.'],
        ['plt.hist(canales["created_year"], bins=18, edgecolor="black")', 'De 2005 a 2022 hay 18 años: un tramo para cada uno.'],
      ],
      errores: [
        'Borrar el dato raro sin mirar qué es: 1970 es el **año cero de los ordenadores**. Cuando una fecha se pierde, muchos programas ponen esa. Si la ves en tus datos, no es una fecha: es un hueco disfrazado.',
        'Contestar "sí, llegas tarde" porque solo el **9,2 %** es de 2019 o después: aquí solo están los que ya tienen más de 12 millones de suscriptores, y eso cuesta años. Muchos canales de 2021 que van bien todavía no han llegado a esa cifra.',
        'Usar el histograma como prueba de que 2014 fue "el mejor año": faltan los canales que se crearon ese año y **fracasaron**. Mirando solo a los ganadores no se sabe qué funciona.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Un productor musical quiere que todos sus artistas saquen canciones **más bailables**, "porque son las que entran en más listas de reproducción". Cambiar el estilo de doce artistas es caro. La discográfica te pide que lo compruebes con una lista de 900 canciones de éxito de 2023.',
      enunciado: 'Cada fila es una canción. `danceability_%` dice lo bailable que es, de 0 a 100, e `in_spotify_playlists`, en cuántas listas está. Haz lo siguiente:\n• Dibuja un gráfico de **dispersión**: abajo, lo bailable; a la izquierda, las listas. Pon los puntos transparentes, con `alpha=0.3`.\n• Llama a los ejes `Bailable (%)` y `Listas en las que está`. El título, el que tú quieras: que conteste al productor.\n• Guarda en `bailables` las canciones con un 70 o más, y en `resto`, las demás.\n• Guarda en `mediana_bailables` y `mediana_resto` la **mediana** de listas de cada grupo (`.median()`), y muestra cuántas canciones hay en cada uno y su mediana.',
      archivos: ['spotify.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")
`,
      salida: `Bailables: 430 canciones, mediana 1801.5
Resto: 470 canciones, mediana 2452.0`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")

plt.figure(figsize=(7, 4))
plt.scatter(spotify["danceability_%"], spotify["in_spotify_playlists"], alpha=0.3)
plt.title("Ser más bailable no mete una canción en más listas")
plt.xlabel("Bailable (%)")
plt.ylabel("Listas en las que está")
plt.show()

bailables = spotify[spotify["danceability_%"] >= 70]
resto = spotify[spotify["danceability_%"] < 70]

mediana_bailables = bailables["in_spotify_playlists"].median()
mediana_resto = resto["in_spotify_playlists"].median()
print("Bailables:", bailables.shape[0], "canciones, mediana", mediana_bailables)
print("Resto:", resto.shape[0], "canciones, mediana", mediana_resto)`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")
import seaborn as sns
sns.regplot(data=spotify, x="danceability_%", y="in_spotify_playlists", scatter_kws={"alpha": 0.3})
plt.title("Sin relación")
plt.xlabel("Bailable (%)")
plt.ylabel("Listas en las que está")
plt.show()
es_bailable = spotify["danceability_%"] >= 70
bailables, resto = spotify[es_bailable], spotify[spotify["danceability_%"] < 70]
mediana_bailables = bailables["in_spotify_playlists"].median()
mediana_resto = resto["in_spotify_playlists"].median()
print(f"Bailables: {len(bailables)} canciones, mediana {mediana_bailables}")
print(f"Resto: {len(resto)} canciones, mediana {mediana_resto}")`,
      ],
      pruebas: [
        ['bailables.shape[0] != 404 and resto.shape[0] != 496', 'Las canciones con un 70 justo también son bailables: es `>= 70`, y el resto, `< 70`.'],
        ['bailables.shape[0] == 430 and resto.shape[0] == 470', '`bailables` tendría que tener 430 canciones y `resto`, 470. Entre las dos suman las 900.'],
        ['round(mediana_bailables) != 3438 and round(mediana_resto) != 4749', 'Has calculado la **media**. Se pide la mediana: `.median()`. Unas pocas canciones están en más de 40000 listas y tiran mucho de la media.'],
        ['mediana_bailables == 1801.5 and mediana_resto == 2452', 'La mediana de listas tendría que ser 1801.5 en las bailables y 2452 en el resto.'],
      ],
      pistas: [
        'El gráfico son dos columnas de la misma tabla, y va primero la de abajo. ¿Cuál es la que el productor cree que **influye** en la otra? Los números de después son dos filtros y una cuenta en cada uno.',
        '`plt.scatter(spotify["danceability_%"], spotify["in_spotify_playlists"], alpha=0.3)`. El filtro: `spotify[spotify["danceability_%"] >= 70]`. La mediana: `bailables["in_spotify_playlists"].median()`.',
      ],
      explicacion: [
        ['plt.scatter(spotify["danceability_%"], spotify["in_spotify_playlists"], alpha=0.3)', 'Un punto por canción. Si el productor tuviera razón, la nube subiría hacia la derecha.'],
        ['bailables = spotify[spotify["danceability_%"] >= 70]', 'Partir en dos grupos es la forma más sencilla de ponerle números a lo que se ve.'],
        ['mediana_bailables = bailables["in_spotify_playlists"].median()', 'La canción del centro. Los pocos éxitos enormes de arriba no la mueven.'],
      ],
      errores: [
        'Darle la razón al productor: las bailables están en **menos** listas (1801 frente a 2452). Y en el gráfico no hay ninguna franja que suba: hay canciones con éxito a los dos lados.',
        'Concluir lo contrario, "bailar resta": hay otra cosa mezclada, la **edad**. Los clásicos de antes de 2015 llevan años entrando en listas y son menos bailables. Contando solo desde 2015, la diferencia casi desaparece (1738 y 1815).',
        'Olvidar qué canciones hay aquí: solo las más escuchadas del año. De las que no triunfaron, bailables o no, no sabemos nada.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una marca de auriculares va a patrocinar canales de vídeo y duda entre **videojuegos** (Games) y **tecnología** (Tech). En la reunión alguien ha dicho: "Videojuegos: de media tienen más de dos millones de suscriptores más". Tú tienes los datos.',
      enunciado: 'Compara cuatro categorías: Entertainment, Music, Games y Tech. Haz lo siguiente:\n• Añade a `youtube` la columna `millones`: los suscriptores (`subscribers`) entre 1000000.\n• Guarda en `cuatro` las filas de esas categorías. Para preguntar si un valor está en una lista se usa `isin`: `df[df["columna"].isin(["a", "b"])]`.\n• Guarda en `resumen` cuántos canales hay por categoría (`channel_type`), y la media y la mediana de `millones`, con un decimal. Muéstralo.\n• Dibuja con Seaborn un **diagrama de caja** de `millones`, con una caja por categoría y **sin los valores atípicos**.\n• Llama a los ejes `Categoría` y `Suscriptores (millones)`. El título, el que tú quieras.\n• Guarda en `gana_media` y `gana_mediana` cuál de las dos, `"Games"` o `"Tech"`, tiene el número más alto en cada caso, y muéstralos.',
      archivos: ['youtube.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

youtube = pd.read_csv("youtube.csv")
`,
      salida: `               count  mean  median
channel_type                      
Entertainment    241  20.3    16.9
Games             81  20.5    15.8
Music            175  23.9    17.8
Tech              17  18.2    18.3
Por la media gana: Games
Por la mediana gana: Tech`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

youtube = pd.read_csv("youtube.csv")

youtube["millones"] = youtube["subscribers"] / 1000000

categorias = ["Entertainment", "Music", "Games", "Tech"]
cuatro = youtube[youtube["channel_type"].isin(categorias)]

resumen = cuatro.groupby("channel_type")["millones"].agg(["count", "mean", "median"]).round(1)
print(resumen)

plt.figure(figsize=(7, 4))
sns.boxplot(data=cuatro, x="channel_type", y="millones", showfliers=False)
plt.title("Un canal normal de Tech tiene más público que uno de Games")
plt.xlabel("Categoría")
plt.ylabel("Suscriptores (millones)")
plt.show()

dos = resumen.loc[["Games", "Tech"]]
gana_media = dos["mean"].idxmax()
gana_mediana = dos["median"].idxmax()
print("Por la media gana:", gana_media)
print("Por la mediana gana:", gana_mediana)`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

youtube = pd.read_csv("youtube.csv")
youtube["millones"] = youtube["subscribers"] / 1000000
t = youtube["channel_type"]
cuatro = youtube[(t == "Entertainment") | (t == "Music") | (t == "Games") | (t == "Tech")]
resumen = cuatro.groupby("channel_type").millones.agg(["count", "mean", "median"]).round(1)
print(resumen)
fig, ax = plt.subplots()
sns.boxplot(x="channel_type", y="millones", data=cuatro, showfliers=False, palette="Set1", ax=ax)
ax.set(title="Cajas", xlabel="Categoría", ylabel="Suscriptores (millones)")
plt.show()
if resumen.loc["Games", "mean"] > resumen.loc["Tech", "mean"]:
    gana_media = "Games"
else:
    gana_media = "Tech"
gana_mediana = "Games" if resumen.loc["Games", "median"] > resumen.loc["Tech", "median"] else "Tech"
print("Por la media gana:", gana_media)
print("Por la mediana gana:", gana_mediana)`,
      ],
      pruebas: [
        ["round(float(youtube['millones'].max()), 1) == 231", 'La columna `millones` tendría que llegar a 231: `youtube["subscribers"] / 1000000`.'],
        ['cuatro.shape[0] == 514', '`cuatro` tendría que tener 514 canales. Los nombres van como en la tabla: Entertainment, Music, Games y Tech.'],
        ["list(resumen.columns) == ['count', 'mean', 'median']", '`resumen` tendría que tener tres columnas: `.agg(["count", "mean", "median"])`.'],
        ["list(resumen['median']) == [16.9, 15.8, 17.8, 18.3]", 'Las medianas de `resumen` tendrían que ser 16.9, 15.8, 17.8 y 18.3. Se calculan sobre `millones` y se redondean a un decimal.'],
        ["gana_media == 'Games' and gana_mediana == 'Tech'", 'Mira las filas Games y Tech de `resumen`: por la media (20.5 y 18.2) gana una, y por la mediana (15.8 y 18.3), la otra. Guarda sus nombres, entre comillas o con `idxmax()`.'],
      ],
      pistas: [
        'Deja la tabla lista antes de dibujar: primero la columna y después el filtro. En la caja, abajo van los **grupos** y a la izquierda, los números. Para la última parte solo tienes que mirar dos filas de `resumen`.',
        '`cuatro.groupby("channel_type")["millones"].agg(["count", "mean", "median"]).round(1)`. La caja: `sns.boxplot(data=cuatro, x="channel_type", y="millones", showfliers=False)`. El nombre del mayor: `resumen.loc[["Games", "Tech"]]["mean"].idxmax()`.',
      ],
      explicacion: [
        ['youtube["millones"] = youtube["subscribers"] / 1000000', 'Un eje que va de 10 a 50 se lee mucho mejor que uno con siete ceros.'],
        ['cuatro = youtube[youtube["channel_type"].isin(categorias)]', '`isin` da `True` si el valor está en la lista. Ahorra tres `|`.'],
        ['sns.boxplot(data=cuatro, x="channel_type", y="millones", showfliers=False)', 'Sin los atípicos, las cajas se ven grandes. Con ellos, un canal de 231 millones las aplasta contra el suelo.'],
        ['gana_media = dos["mean"].idxmax()', '`idxmax` da la **etiqueta** de la fila con el número mayor. Aquí, el nombre de la categoría.'],
      ],
      errores: [
        'Elegir por la media: en videojuegos la sube Cine en Casa, con 164 millones, que ni siquiera es un canal de jugadores. El canal **normal** de tecnología tiene más público (18,3 millones frente a 15,8).',
        'Esconder los atípicos y no decirlo: `showfliers=False` es para ver mejor las cajas. Si presentas este gráfico, añade una nota: "no se enseñan los canales más grandes".',
        'Dar el resultado por seguro: hay 81 canales de videojuegos y **solo 17** de tecnología: con tan pocos, dos o tres canales más pueden cambiar la mediana. Y para unos auriculares, quizá pesa más a quién le interesan que un par de millones.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una academia de idiomas compara las matrículas de este curso con las del anterior. Junio **todavía no ha acabado**, así que este curso solo tiene cinco meses. Con el programa que han hecho, la dirección ha leído "bajamos un 15,6 %", y prepara un recorte de profesores.',
      enunciado: 'Hay **tres** errores. El primero da un mensaje. El segundo se ve en el gráfico. El tercero no se ve en ningún sitio: piensa qué se está comparando con qué.\nCorrígelo para que salgan las dos líneas (la de este curso, hasta mayo), con los nombres `Curso anterior` y `Este curso` en la leyenda, y para que `cambio` compare **los mismos meses** de los dos cursos.',
      codigoConError: `import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
anterior = [42, 40, 45, 47, 50, 52]
actual = [40, 41, 47, 50, 55]

plt.figure(figsize=(6, 4))
plt.plot(meses, anterior)
plt.plot(meses, actual)
plt.title("Matrículas por mes")
plt.xlabel("Mes")
plt.ylabel("Matrículas")
plt.legend()
plt.show()

cambio = round((sum(actual) / sum(anterior) - 1) * 100, 1)
print("Cambio respecto al curso anterior:", cambio, "%")`,
      solucion: `import matplotlib.pyplot as plt

meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
anterior = [42, 40, 45, 47, 50, 52]
actual = [40, 41, 47, 50, 55]

plt.figure(figsize=(6, 4))
plt.plot(meses, anterior, label="Curso anterior")
plt.plot(meses[0:5], actual, label="Este curso")
plt.title("Matrículas por mes")
plt.xlabel("Mes")
plt.ylabel("Matrículas")
plt.legend()
plt.show()

cambio = round((sum(actual) / sum(anterior[0:5]) - 1) * 100, 1)
print("Cambio respecto al curso anterior:", cambio, "%")`,
      salida: `Cambio respecto al curso anterior: 4.0 %`,
      grafico: true,
      tambienValen: [
        `import matplotlib.pyplot as plt
meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
anterior = [42, 40, 45, 47, 50, 52]
actual = [40, 41, 47, 50, 55]
n = len(actual)
plt.plot(meses[:n], actual, label="Este curso", marker="o")
plt.plot(meses, anterior, label="Curso anterior", color="gray")
plt.title("Matrículas por mes")
plt.xlabel("Mes")
plt.ylabel("Matrículas")
plt.legend(loc="upper left")
plt.show()
cambio = round((sum(actual) - sum(anterior[:n])) / sum(anterior[:n]) * 100, 1)
print("Cambio respecto al curso anterior:", cambio, "%")`,
      ],
      pruebas: [
        ['len(actual) == 5', 'No añadas matrículas a `actual`: las de junio todavía no se saben. Lo que hay que ajustar son los meses de esa línea.'],
        ['cambio != -15.6', '`cambio` compara **cinco** meses de este curso con **seis** del anterior: claro que sale menos. Suma solo los cinco primeros de `anterior`.'],
        ['cambio == 4.0', '`cambio` tendría que valer 4.0: 233 matrículas de enero a mayo, frente a 224 en los mismos meses del curso anterior.'],
      ],
      pistas: [
        'Cuenta los elementos de cada lista: es la causa de dos de los tres errores. ¿Qué meses tiene de verdad este curso? El otro es la leyenda: ¿de dónde saca los nombres?',
        'Uno: `plt.plot(meses[0:5], actual, …)`. Dos: `label="Curso anterior"` y `label="Este curso"`, cada uno en su `plt.plot`. Tres: `sum(anterior[0:5])`.',
      ],
      explicacion: [
        ['plt.plot(meses[0:5], actual, label="Este curso")', 'Cinco meses para cinco números. La línea acaba en mayo, que es la verdad.'],
        ['plt.plot(meses, anterior, label="Curso anterior")', 'Sin `label`, `plt.legend()` no tiene nada que enseñar.'],
        ['cambio = round((sum(actual) / sum(anterior[0:5]) - 1) * 100, 1)', 'Los mismos meses a los dos lados. Es la única comparación justa.'],
      ],
      errores: [
        'Arreglar el mensaje poniendo un 0 en junio: el gráfico se hundiría al final, y parecería que no se ha matriculado nadie. Un dato que **aún no existe** no es un cero.',
        'Parar cuando el gráfico ya se ve bien: el número seguía mal. No se baja un 15,6 %, se **sube un 4 %**. Comparar un periodo a medias con uno entero es de los fallos más repetidos en los informes, y aquí iba a costar puestos de trabajo.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una cadena de panaderías enseña este gráfico en su reunión de mitad de año. La directora ve picos enormes: "Las ventas suben y bajan sin control. Nada de contratos fijos, solo **temporales**".',
      enunciado: 'No sale ningún mensaje, pero hay **dos** errores, y los dos se ven en el gráfico. Ejecútalo y mira bien el eje de abajo y el de la izquierda.\nCorrígelo para que los meses vayan de enero a junio, para que las barras empiecen en 0 y para que `cambio` diga cuánto cambian las ventas **de enero a junio**.',
      codigoConError: `import pandas as pd
import matplotlib.pyplot as plt

ventas = pd.DataFrame({
    "tienda": ["Centro"] * 6 + ["Puerto"] * 6,
    "mes": ["Ene", "Feb", "Mar", "Abr", "May", "Jun"] * 2,
    "importe": [60, 61, 61, 63, 64, 65, 40, 40, 42, 42, 43, 43]
})

por_mes = ventas.groupby("mes")["importe"].sum()

plt.figure(figsize=(6, 4))
plt.bar(por_mes.index, por_mes)
plt.ylim(98, 109)
plt.title("Ventas por mes")
plt.xlabel("Mes")
plt.ylabel("Miles de €")
plt.show()

cambio = round((por_mes.iloc[-1] / por_mes.iloc[0] - 1) * 100, 1)
print("Del primer mes al último:", cambio, "%")`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

ventas = pd.DataFrame({
    "tienda": ["Centro"] * 6 + ["Puerto"] * 6,
    "mes": ["Ene", "Feb", "Mar", "Abr", "May", "Jun"] * 2,
    "importe": [60, 61, 61, 63, 64, 65, 40, 40, 42, 42, 43, 43]
})

orden = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]
por_mes = ventas.groupby("mes")["importe"].sum().loc[orden]

plt.figure(figsize=(6, 4))
plt.bar(por_mes.index, por_mes)
plt.title("Ventas por mes")
plt.xlabel("Mes")
plt.ylabel("Miles de €")
plt.show()

cambio = round((por_mes.iloc[-1] / por_mes.iloc[0] - 1) * 100, 1)
print("Del primer mes al último:", cambio, "%")`,
      salida: `Del primer mes al último: 8.0 %`,
      grafico: { orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
ventas = pd.DataFrame({
    "tienda": ["Centro"] * 6 + ["Puerto"] * 6,
    "mes": ["Ene", "Feb", "Mar", "Abr", "May", "Jun"] * 2,
    "importe": [60, 61, 61, 63, 64, 65, 40, 40, 42, 42, 43, 43]
})
por_mes = ventas.groupby("mes", sort=False)["importe"].sum()
plt.bar(por_mes.index, por_mes)
plt.ylim(0, 120)
plt.title("Ventas por mes")
plt.xlabel("Mes")
plt.ylabel("Miles de €")
plt.show()
cambio = round((por_mes["Jun"] / por_mes["Ene"] - 1) * 100, 1)
print("Del primer mes al último:", cambio, "%")`,
      ],
      pruebas: [
        ['int(por_mes.sum()) == 624', 'Los datos de `ventas` no se tocan: entre los seis meses tienen que sumar 624.'],
        ['_g(0).lim_y[0] == 0', 'Los meses ya están en orden, pero las barras no empiezan en 0. Quita la línea de `plt.ylim`, o que empiece en 0: `plt.ylim(0, 120)`.'],
        ['cambio == 8.0', '`cambio` tendría que valer 8.0: de 100 en enero a 108 en junio. Con los meses en orden, el primero es enero y el último, junio.'],
      ],
      pistas: [
        'Lee los nombres de abajo de izquierda a derecha. ¿Qué orden es ese? Y en el eje de la izquierda, ¿en qué número están apoyadas las barras?',
        '`groupby` ordena los nombres por el **alfabeto**. Haz una lista con los meses en su orden y pídeselos así: `por_mes = por_mes.loc[orden]`. Lo otro es la línea `plt.ylim(98, 109)`: bórrala.',
      ],
      explicacion: [
        ['orden = ["Ene", "Feb", "Mar", "Abr", "May", "Jun"]', 'Para Python, "Abr" va antes que "Ene": son textos, y no sabe que son meses.'],
        ['por_mes = ventas.groupby("mes")["importe"].sum().loc[orden]', '`loc` con una lista da esas filas **en ese orden**.'],
        ['plt.bar(por_mes.index, por_mes)', 'Sin `plt.ylim`, unas barras empiezan siempre en 0, y su altura es la de verdad.'],
      ],
      errores: [
        'Creer los picos: las ventas suben **todos los meses**, un 8 % en medio año. Con los meses por orden alfabético parecía un caos, y era lo contrario: lo más estable que puede haber. La decisión sobre los contratos cambia por completo.',
        'Fijarte solo en el orden: con el eje desde 98, la barra de junio parece **cinco veces** la de enero, y es un 8 % más alta. En las barras se compara la altura, así que tienen que verse enteras.',
        'Pensar que el cambio del programa estaba bien porque también era positivo (1,9 %): comparaba mayo con **abril**, el último y el primero del alfabeto.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una discográfica pequeña solo puede promocionar bien **un lanzamiento al año**, y quiere elegir el mejor mes. Alguien ha contado en qué mes salieron las 900 canciones de éxito de 2023 y lo tiene claro: "Enero. Gana a todos". Te piden que lo confirmes antes de reservar el estudio.',
      enunciado: 'La fecha de cada canción está en `released_year`, `released_month` (1 es enero) y `released_day`. Haz lo siguiente:\n• Guarda en `por_mes` cuántas canciones salieron cada mes, **de enero a diciembre**, y en `mejor_antes`, el número del mes con más. Muéstralo.\n• Desconfía: guarda en `relleno` las canciones con fecha del **1 de enero**, y en `antiguas`, cuántas de esas son de antes de 2015. Muestra cuántas hay y cuántas son antiguas.\n• Guarda en `buenas` la tabla sin esas canciones. Puedes quitar filas por su etiqueta: `df.drop(filas.index)`.\n• Repite el recuento en `por_mes_bien` y `mejor_despues`, y muéstralo.\n• Dibuja los dos recuentos en **barras**, en la misma hoja, uno al lado del otro y con la **misma escala** a la izquierda. Títulos: `Todas las canciones` y `Sin las del 1 de enero`. Los ejes de los dos se llaman `Mes` y `Canciones`.',
      archivos: ['spotify.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")
`,
      salida: `Mes con más canciones: 1
Del 1 de enero: 63 · Antiguas: 57
Mes con más canciones, sin ellas: 5`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")

por_mes = spotify["released_month"].value_counts().sort_index()
mejor_antes = por_mes.idxmax()
print("Mes con más canciones:", mejor_antes)

relleno = spotify[(spotify["released_month"] == 1) & (spotify["released_day"] == 1)]
antiguas = relleno[relleno["released_year"] < 2015].shape[0]
print("Del 1 de enero:", relleno.shape[0], "· Antiguas:", antiguas)

buenas = spotify.drop(relleno.index)
por_mes_bien = buenas["released_month"].value_counts().sort_index()
mejor_despues = por_mes_bien.idxmax()
print("Mes con más canciones, sin ellas:", mejor_despues)

fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=True)

axes[0].bar(por_mes.index, por_mes, color="gray")
axes[0].set_title("Todas las canciones")
axes[1].bar(por_mes_bien.index, por_mes_bien, color="steelblue")
axes[1].set_title("Sin las del 1 de enero")

for ax in axes:
    ax.set_xlabel("Mes")
    ax.set_ylabel("Canciones")

plt.tight_layout()
plt.show()`,
      grafico: { orden: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

spotify = pd.read_csv("spotify.csv")
def contar(tabla):
    return tabla.groupby("released_month")["released_day"].count()
def dibujar(hueco, serie, titulo):
    plt.subplot(1, 2, hueco)
    plt.bar(serie.index, serie.values)
    plt.ylim(0, 150)
    plt.title(titulo)
    plt.xlabel("Mes")
    plt.ylabel("Canciones")
por_mes = contar(spotify)
mejor_antes = por_mes.idxmax()
print("Mes con más canciones:", mejor_antes)
relleno = spotify[(spotify["released_month"] == 1) & (spotify["released_day"] == 1)]
antiguas = len(relleno[relleno["released_year"] < 2015])
print("Del 1 de enero:", len(relleno), "· Antiguas:", antiguas)
buenas = spotify[(spotify["released_month"] != 1) | (spotify["released_day"] != 1)]
por_mes_bien = contar(buenas)
mejor_despues = por_mes_bien.idxmax()
print("Mes con más canciones, sin ellas:", mejor_despues)
plt.figure(figsize=(11, 4))
dibujar(1, por_mes, "Todas las canciones")
dibujar(2, por_mes_bien, "Sin las del 1 de enero")
plt.show()`,
      ],
      pruebas: [
        ['list(por_mes.index) == list(range(1, 13))', '`por_mes` tendría que ir del mes 1 al 12. `value_counts` ordena por cantidad: añade `.sort_index()` para ordenar por mes.'],
        ['list(por_mes) == [135, 51, 84, 69, 113, 69, 53, 43, 68, 69, 78, 68]', '`por_mes` tendría que contar todas las canciones: 135 en enero, 51 en febrero…'],
        ['mejor_antes != 135', '`mejor_antes` es el **mes**, no cuántas canciones tiene. El sitio del máximo lo da `idxmax()`; `max()` da el número.'],
        ['mejor_antes == 1', '`mejor_antes` tendría que valer 1 (enero): `por_mes.idxmax()`.'],
        ['relleno.shape[0] == 63', '`relleno` tendría que tener 63 canciones: las que son del mes 1 **y** del día 1. Con dos condiciones, cada una entre paréntesis y `&` en medio.'],
        ['antiguas == 57', '`antiguas` tendría que valer 57: las filas de `relleno` con un año menor que 2015.'],
        ['buenas.shape[0] != 765', 'Has quitado **todo** enero. Solo sobran las del día 1: las demás de enero tienen una fecha de verdad.'],
        ['buenas.shape[0] == 837', '`buenas` tendría que tener 837 canciones: 900 menos las 63 de `relleno`.'],
        ['mejor_despues == 5 and por_mes_bien[1] == 72', '`mejor_despues` tendría que valer 5 (mayo), y enero se queda con 72 canciones. Cuenta sobre `buenas`.'],
        ['_g(0).lim_y == _g(1).lim_y', 'Los dos gráficos tienen escalas distintas, y así no se pueden comparar de un vistazo. Añade `sharey=True` en `plt.subplots`.'],
      ],
      pistas: [
        'Haz primero todos los números y deja el dibujo para el final. Contar por mes es un `value_counts`, pero ordenado por el mes. Las sospechosas se buscan con dos condiciones a la vez. El segundo recuento es el mismo código con otra tabla.',
        '`spotify["released_month"].value_counts().sort_index()` y `.idxmax()`. El filtro: `spotify[(spotify["released_month"] == 1) & (spotify["released_day"] == 1)]`. Y `fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=True)`: el primero se dibuja con `axes[0].bar(…)` y `axes[0].set_title(…)`.',
      ],
      explicacion: [
        ['por_mes = spotify["released_month"].value_counts().sort_index()', '`value_counts` cuenta, y `sort_index` lo deja de enero a diciembre.'],
        ['relleno = spotify[(spotify["released_month"] == 1) & (spotify["released_day"] == 1)]', 'De las 135 de enero, 63 son del mismo día. Es imposible que sea casualidad.'],
        ['buenas = spotify.drop(relleno.index)', '`relleno.index` son las etiquetas de esas filas, y `drop` las quita.'],
        ['fig, axes = plt.subplots(1, 2, figsize=(11, 4), sharey=True)', 'Una hoja con dos huecos y la misma escala. Así se ve que solo cambia enero.'],
        ['axes[0].bar(por_mes.index, por_mes, color="gray")', 'Cada hueco dibuja lo suyo. En uno de estos, el título es `set_title`.'],
      ],
      errores: [
        'Reservar enero: cuando solo se sabe el **año** de una canción antigua, se apunta 1 de enero. De las 63, 57 son de antes de 2015. Sin ellas, enero baja de 135 a 72 y deja de destacar.',
        'Cambiar "enero" por "mayo" y dar el trabajo por hecho: de las 113 de mayo, **90 son de 2022**, el mes en que tres artistas (Lía Cienfuegos Jr., Amaro Valdelirio y Dario Altamar) sacaron disco entero. Sin las de ese mes, mayo se queda en 23, el más bajo del año.',
        'Querer dar un mes a la fuerza: lo honesto es decir que **estos datos no señalan ninguno**. Y mejor pregunta sería en qué mes hay menos competencia, o cuándo escucha música su público.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una cadena con tres sucursales va a **ampliar una**. El director mira las ventas del año y no duda: "Vigo, que es la que más vende". La responsable de Burgos protesta: dice que ellos crecen más. Tienes que preparar los gráficos de la reunión.',
      enunciado: 'En `ventas`, cada **fila** es una sucursal y cada **columna**, un mes, en euros. Haz lo siguiente:\n• Crea `dibujar_lineas(tabla, titulo, eje_y)`: dibuja y enseña un gráfico con **una línea por sucursal**, los meses abajo, la leyenda con los nombres, el título y el nombre del eje de la izquierda que recibe. El de abajo se llama `Mes`.\n• Úsala con `ventas`, el título `Ventas de cada sucursal` y el eje `Euros`.\n• Para comparar cómo crecen, crea la tabla `base100`: en cada fila, las ventas entre las de **su enero**, por 100. Así todas empiezan en 100.\n• Úsala otra vez con `base100`, el título `Crecimiento desde enero` y el eje `Enero = 100`.\n• Guarda en `crecimiento` cuánto ha subido cada sucursal de enero a diciembre, y en `verano`, cuánto cambia de junio a agosto. Los dos en %, con un decimal. Muéstralos.',
      codigoInicial: `import numpy as np
import matplotlib.pyplot as plt

sucursales = ["Vigo", "Palma", "Burgos"]
meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
ventas = np.array([
    [27300, 26250, 29700, 31500, 33450, 36150, 35700, 30750, 34050, 38100, 41850, 46800],
    [23100, 22350, 25200, 27300, 29250, 32550, 34350, 29700, 30150, 33900, 36450, 43050],
    [16800, 17700, 20250, 22800, 25200, 26100, 21150, 18900, 23850, 25950, 28200, 32250]
])
`,
      salida: `Crecimiento: [71.4 86.4 92. ]
Verano: [-14.9  -8.8 -27.6]`,
      solucion: `import numpy as np
import matplotlib.pyplot as plt

sucursales = ["Vigo", "Palma", "Burgos"]
meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
ventas = np.array([
    [27300, 26250, 29700, 31500, 33450, 36150, 35700, 30750, 34050, 38100, 41850, 46800],
    [23100, 22350, 25200, 27300, 29250, 32550, 34350, 29700, 30150, 33900, 36450, 43050],
    [16800, 17700, 20250, 22800, 25200, 26100, 21150, 18900, 23850, 25950, 28200, 32250]
])

def dibujar_lineas(tabla, titulo, eje_y):
    """Un gráfico con una línea por sucursal."""
    plt.figure(figsize=(8, 4))
    for nombre, fila in zip(sucursales, tabla):
        plt.plot(meses, fila, label=nombre, marker="o")
    plt.title(titulo)
    plt.xlabel("Mes")
    plt.ylabel(eje_y)
    plt.legend()
    plt.show()

dibujar_lineas(ventas, "Ventas de cada sucursal", "Euros")

base100 = np.array([fila / fila[0] * 100 for fila in ventas])
dibujar_lineas(base100, "Crecimiento desde enero", "Enero = 100")

crecimiento = np.round((ventas[:, 11] / ventas[:, 0] - 1) * 100, 1)
verano = np.round((ventas[:, 7] / ventas[:, 5] - 1) * 100, 1)
print("Crecimiento:", crecimiento)
print("Verano:", verano)`,
      grafico: true,
      tambienValen: [
        `import numpy as np
import matplotlib.pyplot as plt

sucursales = ["Vigo", "Palma", "Burgos"]
meses = ["Ene", "Feb", "Mar", "Abr", "May", "Jun",
         "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
ventas = np.array([
    [27300, 26250, 29700, 31500, 33450, 36150, 35700, 30750, 34050, 38100, 41850, 46800],
    [23100, 22350, 25200, 27300, 29250, 32550, 34350, 29700, 30150, 33900, 36450, 43050],
    [16800, 17700, 20250, 22800, 25200, 26100, 21150, 18900, 23850, 25950, 28200, 32250]
])
def dibujar_lineas(tabla, titulo, eje_y):
    fig, ax = plt.subplots()
    for i in range(3):
        ax.plot(meses, tabla[i], label=sucursales[i])
    ax.set_title(titulo)
    ax.set_xlabel("Mes")
    ax.set_ylabel(eje_y)
    ax.legend()
    plt.show()
dibujar_lineas(ventas, "Ventas de cada sucursal", "Euros")
base100 = np.zeros((3, 12))
for i in range(3):
    base100[i, :] = ventas[i, :] / ventas[i, 0] * 100
dibujar_lineas(base100, "Crecimiento desde enero", "Enero = 100")
crecimiento = np.round(base100[:, -1] - 100, 1)
verano = np.round((ventas[:, 7] - ventas[:, 5]) / ventas[:, 5] * 100, 1)
print("Crecimiento:", crecimiento)
print("Verano:", verano)`,
      ],
      pruebas: [
        ['np.array(base100).shape == (3, 12)', '`base100` tendría que tener el mismo tamaño que `ventas`: 3 filas y 12 columnas.'],
        ['[round(float(v)) for v in np.array(base100)[:, 0]] == [100, 100, 100]', 'En `base100`, la primera columna tendría que ser 100 en las tres filas. Cada fila se divide entre **su** primer número: `fila / fila[0] * 100`.'],
        ['round(float(np.array(base100)[2, 5]), 1) == 155.4', 'En `base100`, Burgos tendría que valer 155.4 en junio: 26100 entre 16800, por 100.'],
        ['[float(v) for v in crecimiento] == [71.4, 86.4, 92.0]', '`crecimiento` tendría que ser 71.4, 86.4 y 92: diciembre entre enero, menos 1, por 100. Diciembre es la columna 11.'],
        ['[float(v) for v in verano] == [-14.9, -8.8, -27.6]', '`verano` tendría que ser -14.9, -8.8 y -27.6: agosto (columna 7) respecto a junio (columna 5).'],
        ["len(_dibuja(dibujar_lineas, ventas * 2, 'Otro', 'Eje')) == 1", '`dibujar_lineas` tiene que hacer **un** gráfico cada vez que se llama, con las tres líneas juntas: `plt.show()` va después del bucle, no dentro.'],
        ["_dibuja(dibujar_lineas, ventas * 2, 'Otro', 'Eje')[0].lineas[0]['y'][0] == 54600", 'Con otra tabla, `dibujar_lineas` sigue dibujando la de antes. Dentro de la función usa `tabla`, lo que recibe, y no `ventas`.'],
        ["[_dibuja(dibujar_lineas, ventas, 'Otro', 'Eje')[0].titulo, _dibuja(dibujar_lineas, ventas, 'Otro', 'Eje')[0].y] == ['Otro', 'Eje']", 'Con otro título y otro eje, `dibujar_lineas` pone los de antes. Usa `titulo` y `eje_y`, sin comillas.'],
      ],
      pistas: [
        'Haz primero el gráfico de `ventas` sin función: un bucle que recorre los nombres y las filas a la vez, con un `plt.plot` dentro. Cuando salga, mételo en un `def` y cambia lo que es fijo por los parámetros. `base100` es la misma cuenta en cada fila.',
        'El bucle: `for nombre, fila in zip(sucursales, tabla):` con `plt.plot(meses, fila, label=nombre)`. Los textos y `plt.show()`, fuera del bucle. La tabla: `np.array([fila / fila[0] * 100 for fila in ventas])`. El crecimiento: `(ventas[:, 11] / ventas[:, 0] - 1) * 100`.',
      ],
      explicacion: [
        ['    for nombre, fila in zip(sucursales, tabla):', 'Al recorrer una tabla de NumPy salen sus filas: cada nombre, con las ventas de su sucursal.'],
        ['        plt.plot(meses, fila, label=nombre, marker="o")', 'Dentro del bucle, solo la línea. Lo demás se hace una vez, así que va fuera.'],
        ['base100 = np.array([fila / fila[0] * 100 for fila in ventas])', 'Con todas saliendo de 100, el tamaño ya no cuenta: solo se ve quién sube más. Un 155 quiere decir "un 55 % más que en enero".'],
        ['dibujar_lineas(base100, "Crecimiento desde enero", "Enero = 100")', 'La misma función con otros datos. Por eso valía la pena hacerla.'],
        ['verano = np.round((ventas[:, 7] / ventas[:, 5] - 1) * 100, 1)', 'Agosto respecto a junio, en las tres a la vez.'],
      ],
      errores: [
        'Quedarte con el primer gráfico: Vigo está arriba todo el año, sí, pero es la que **menos crece** (71 %, frente al 86 de Palma y el 92 de Burgos). Los euros dicen quién es grande; la base 100, quién avanza.',
        'Pasarte a Burgos sin mirar el verano: de junio a agosto pierde un **27,6 %**, casi el doble que Vigo y el triple que Palma. Ampliarla es pagar más alquiler también en agosto.',
        'Presentar solo el gráfico que le da la razón a uno: los dos son verdad y cuentan cosas distintas. **Palma** crece casi como Burgos y es la que menos cae en verano: quizá es la buena, y nadie la había nombrado.',
        'Creer que enero es un punto de partida neutro: si en una sucursal enero fue muy malo, todo parecerá un gran crecimiento. Con los datos de otro año se vería.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Importar: `import matplotlib.pyplot as plt` y `import seaborn as sns`.',
      'El orden: `plt.figure()` → dibujar → `plt.title()`, `plt.xlabel()`, `plt.ylabel()` → `plt.show()`.',
      'Comparar grupos, `plt.bar` · en el tiempo, `plt.plot` · cómo se reparten, `plt.hist(datos, bins=10)` · dos números juntos, `plt.scatter`.',
      'Con una tabla: `sns.boxplot(data=df, x="grupo", y="numero")`. Igual con `sns.barplot`, `sns.lineplot` y `sns.scatterplot`.',
      'Varias líneas: un `plt.plot(…, label="Norte")` por cada una y, al final, `plt.legend()`.',
      'Varios huecos: `fig, axes = plt.subplots(1, 2, sharey=True)`, y luego `axes[0].bar(…)` y `axes[0].set_title(…)`.',
      'Las barras, **desde 0** y ordenadas. Los meses, en su orden y no en el del alfabeto.',
      'El título dice la **conclusión**, y los ejes, qué se mide y en qué unidad.',
    ],
    codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

ventas = pd.DataFrame({"zona": ["Norte", "Sur", "Norte", "Sur"],
                       "euros": [120, 80, 150, 60]})

# De un groupby a unas barras ordenadas
por_zona = ventas.groupby("zona")["euros"].sum()
por_zona = por_zona.sort_values(ascending=False)

plt.figure(figsize=(6, 4))
plt.bar(por_zona.index, por_zona, color="steelblue")
plt.axhline(y=200, color="red", linestyle="--")
plt.title("El Sur no llega al objetivo")
plt.xlabel("Zona")
plt.ylabel("Ventas (€)")
plt.show()

# Seaborn: la tabla y el nombre de sus columnas
sns.boxplot(data=ventas, x="zona", y="euros")
plt.show()`,
  },

  test: [
    {
      pregunta: '¿Cuántos gráficos salen, y qué hay en ellos?',
      codigoPregunta: `import matplotlib.pyplot as plt

dias = ["L", "M", "X"]
plt.plot(dias, [5, 8, 6])
plt.plot(dias, [3, 4, 9])
plt.show()
plt.title("Ventas")`,
      opciones: [
        'Uno con las dos líneas, sin título, y otro vacío que solo tiene el título',
        'Uno con las dos líneas y su título',
        'Dos, con una línea cada uno, y el título en el segundo',
        'Uno solo, con la segunda línea, porque borra la primera',
      ],
      correcta: 0,
      explicacion: 'Hasta el `plt.show()` todo va al mismo gráfico: las dos líneas juntas. Después está cerrado, y el título abre uno nuevo, sin datos. Los textos van **antes** de `plt.show()`.',
    },
    {
      pregunta: 'Una compañía de teléfono anuncia: "Nuestros clientes están el doble de satisfechos que los de la competencia". Y enseña este gráfico. ¿Qué dicen los datos?',
      dibujo: `import matplotlib.pyplot as plt
plt.figure(figsize=(5, 4))
plt.bar(["La competencia", "Nosotros"], [92, 94], color=["gray", "green"])
plt.ylim(90, 95)
plt.title("Clientes satisfechos (%)")
plt.show()`,
      opciones: [
        'Que la diferencia es de 2 puntos: el eje empieza en 90, y por eso una barra parece el doble',
        'Que tienen razón: la barra verde mide el doble que la gris',
        'Que hay un error: unas barras no pueden empezar en 90',
        'Nada, porque para comparar dos empresas hace falta un gráfico circular',
      ],
      correcta: 0,
      explicacion: 'Son un 92 y un 94: casi iguales. Al cortar el eje, la altura deja de representar el número. No da ningún error, y por eso hay que mirar siempre **dónde empieza el eje** de unas barras.',
    },
    {
      pregunta: 'En una ciudad, los días que se venden más paraguas hay más atascos. En el gráfico de dispersión, los puntos suben claramente hacia la derecha. ¿Qué puedes decir?',
      opciones: [
        'Que las dos cosas van juntas, pero no que una provoque la otra: seguramente es la lluvia',
        'Que vender paraguas provoca atascos',
        'Que no hay relación, porque no tiene sentido',
        'Que el gráfico está mal: tendrían que ser barras',
      ],
      correcta: 0,
      explicacion: 'La dispersión enseña que dos cosas **crecen a la vez**, y nada más. Muchas veces hay una tercera detrás que mueve las dos. Prohibir los paraguas no arreglaría el tráfico.',
    },
    {
      pregunta: 'Quieres poner el título "Internet" **solo en el segundo** hueco de esta hoja. ¿Qué escribes?',
      codigoPregunta: `import matplotlib.pyplot as plt

fig, axes = plt.subplots(1, 2, figsize=(9, 3))
axes[0].bar(["L", "M"], [5, 8])
axes[1].bar(["L", "M"], [2, 3])`,
      opciones: ['`axes[1].set_title("Internet")`', '`axes[2].set_title("Internet")`', '`axes[1].title("Internet")`', '`axes.set_title("Internet")`'],
      correcta: 0,
      explicacion: 'Los huecos de `axes` se cuentan desde 0, así que el segundo es `axes[1]`. Y en un hueco, el título se pone con `set_title`; `title` a secas es de `plt`.',
    },
    {
      pregunta: 'Un gimnasio dibuja un histograma con la edad de sus socios y salen **dos montañas**: una sobre los 25 años y otra sobre los 65. La edad media es 44. ¿Para quién debería pensar las clases nuevas?',
      opciones: [
        'Para dos grupos distintos: de 44 años casi no hay nadie',
        'Para gente de 44 años, que es la media',
        'Para los de 25, porque su montaña está a la izquierda',
        'No se puede saber: un histograma no enseña edades',
      ],
      correcta: 0,
      explicacion: 'La media cae en el hueco que hay **entre** las dos montañas. Con solo ese número, las clases serían para un socio que no existe. Por eso, antes de resumir unos datos, se mira cómo se reparten.',
    },
  ],
};
