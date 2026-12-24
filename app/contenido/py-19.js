// Tema PY-19 · EDA: valores nulos y atípicos
// `grafico` funciona como en py-15.js. En los textos y códigos, una barra invertida se escribe doble (\\d): aquí dentro, una sola se pierde.
// Datos: coursera.csv es real. pedidos_fruta.csv y mascotas.csv son inventados (py notas/hacer_datos_py19.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'matplotlib', 'seaborn'],

  paraQue: 'Una clínica veterinaria va a comprar medicinas según el peso de sus animales. En la tabla hay gatos de **4.200 kilos** (alguien los apuntó en gramos) y nueve animales sin pesar. Si compras con esos datos, tiras miles de euros. Si borras las filas, te quedas corto. En este tema aprendes a **encontrar** los huecos y los datos raros, y a **decidir** qué haces con cada uno.',

  explicacion: {
    bullets: [
      'Un **valor nulo** es una casilla vacía. En pandas se ve como `NaN`.',
      'Hay huecos **disfrazados**: `"?"`, `"-"`, un texto vacío, un 999. Pandas no los cuenta. Los encuentras tú, con `unique()`.',
      'Antes de rellenar, pregunta **por qué falta**. No es lo mismo "no lo apuntaron" que "no quiso contestar".',
      'Con un hueco puedes hacer cuatro cosas: **buscar** el dato, **rellenarlo**, **borrar** la fila o **dejarlo** y contarlo.',
      'Un **valor atípico** (en inglés, **outlier**) está muy lejos de los demás. Puede ser un error… o tu mejor cliente.',
      'La **regla del IQR** los señala: son los que se alejan de la caja (de Q1 o de Q3) más de una vez y media lo que mide el IQR. En el gráfico, los puntos sueltos.',
      'La regla **señala, no juzga**. Primero mira la fila; después decides si la corriges, la quitas o la dejas.',
      'Una **expresión regular** es un patrón para buscar dentro de un texto: "todo lo que no sea una cifra". Se usa con el módulo `re`.',
    ],
    sintaxis: [
      { codigo: 'df.isna().sum()', nota: 'Huecos por columna. `isna()` e `isnull()` son lo mismo.' },
      { codigo: 'df.isna().mean() * 100', nota: 'Lo mismo, en **porcentaje**. Un 2 % no preocupa; un 40 %, sí.' },
      { codigo: 'df["edad"] = df["edad"].replace(["?", "-"], np.nan)', nota: 'Quita el disfraz: esos textos pasan a ser huecos de verdad.' },
      { codigo: 'df["edad"] = df["edad"].fillna(df["edad"].median())', nota: 'Rellena los huecos con la mediana. Para una categoría, con la moda: `df["ciudad"].mode()[0]`.' },
      { codigo: 'iqr = q3 - q1', nota: 'Lo que ocupa la mitad central. Antes: `q1 = df["x"].quantile(0.25)` y `q3 = df["x"].quantile(0.75)`.' },
      { codigo: 'df[(df["x"] < q1 - 1.5 * iqr) | (df["x"] > q3 + 1.5 * iqr)]', nota: 'Las filas atípicas, por abajo **o** por arriba.' },
      { codigo: 're.sub(r"[^0-9]", "", "12 kg")', nota: 'Qué buscas, por qué lo cambias y dónde. Aquí borra todo lo que **no** es una cifra: queda `"12"`.' },
      { codigo: 're.findall(r"[0-9]+", "de 3 a 12 kg")', nota: 'Todas las veces que aparece, en una lista: `["3", "12"]`. El `+` es "una o más seguidas".' },
    ],
    operadoresTitulo: 'Qué hacer con un hueco, según el tipo de dato',
    operadoresColumnas: ['Tipo de dato', 'Lo normal'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'Número, sin valores raros', significa: 'Rellenar con la **media**', ejemplo: 'La altura' },
      { op: 'Número, con valores raros', significa: 'Rellenar con la **mediana**: los raros no la mueven', ejemplo: 'El sueldo' },
      { op: 'Categoría', significa: 'Rellenar con la **moda**, mejor la de su grupo', ejemplo: 'La talla' },
      { op: 'Texto único', significa: '**Buscarlo** en otro sitio, o borrar la fila. La moda no tiene sentido', ejemplo: 'Una dirección' },
      { op: 'Número de orden', significa: '**Deducirlo** de los vecinos', ejemplo: 'Capítulo 3' },
      { op: 'Dato en el tiempo', significa: '**Interpolar**: trazar una línea entre el de antes y el de después. Llega con las series temporales', ejemplo: 'La temperatura' },
      { op: 'Pocos huecos, al azar', significa: '**Borrar** esas filas, si las que quedan se parecen a las que había', ejemplo: '3 de 900' },
    ],
    ejemplos: [
      {
        titulo: 'Contar los huecos, también los disfrazados',
        codigo: `import pandas as pd
import numpy as np

socios = pd.DataFrame({
    "socio": ["Ana", "Blas", "Carla", "Dani", "Eva", "Fran"],
    "edad": ["34", "?", "41", "-", None, "29"],
    "cuota": [30, 30, None, 45, 30, 30]
})
print(socios.isna().sum())

# Pandas solo ve un hueco en edad. ¿Qué hay dentro de verdad?
print(list(socios["edad"].unique()))

socios["edad"] = socios["edad"].replace(["?", "-"], np.nan)
print((socios.isna().mean() * 100).round(1))

# Ahora sí se puede convertir en número
socios["edad"] = socios["edad"].astype(float)
print("Edad media:", round(socios["edad"].mean(), 1))`,
        comentarios: [
          'La primera cuenta dice que en `edad` falta 1. En realidad faltan **3**: pandas no sabe que `"?"` y `"-"` quieren decir "no lo sé".',
          '`replace` recibe la lista de disfraces y lo que pones en su lugar. `np.nan` es la forma de escribir un hueco.',
          '`isna()` da `True` o `False`, y la media de eso es la parte de `True`. Por 100, el porcentaje: falta la **mitad** de las edades.',
          'Una pista de que hay disfraces: una columna que debería ser de números sale como texto en `df.dtypes`.',
        ],
        minireto: {
          pregunta: 'Cambia `"29"` por `"999"`, el código que usan algunos programas para "no contesta". ¿Lo cuenta `isna()`?',
          respuesta: 'No. Y es peor que un `"?"`: como es un número, no da ningún error, y la edad media sale **358**. A esos los delata el máximo.',
        },
      },
      {
        titulo: 'Cuatro huecos, cuatro decisiones',
        codigo: `import pandas as pd

podcast = pd.DataFrame({
    "numero": [1, 2, None, 4, 5, 6],
    "temporada": [1, 1, 1, 2, 2, 2],
    "titulo": ["El pan", "La sal", "El café", None, "El té", "El arroz"],
    "marca": ["Molino", "Molino", None, "Tostadero", "Tostadero", "Tostadero"],
    "oyentes": [820, 790, None, 910, 5200, 880]
})

# 1. Número de orden: se deduce. La fila 2 es el episodio 3
fila = podcast[podcast["numero"].isna()].index[0]
podcast.loc[fila, "numero"] = fila + 1

# 2. Número con un valor raro (5200): la mediana
podcast["oyentes"] = podcast["oyentes"].fillna(podcast["oyentes"].median())

# 3. Categoría: la más repetida EN SU TEMPORADA
primera = podcast[podcast["temporada"] == 1]
moda = primera["marca"].mode()[0]
podcast["marca"] = podcast["marca"].fillna(moda)

# 4. Texto único: no se inventa. Lo hemos buscado en la web
podcast.loc[podcast["titulo"].isna(), "titulo"] = "El vino"

print(podcast)
print("Huecos:", podcast.isna().sum().sum())`,
        comentarios: [
          '`.index[0]` da el número de la primera fila que cumple el filtro. Las filas empiezan en 0 y los episodios, en 1: por eso el `+ 1`.',
          'La mediana de oyentes es 880. Con la media habrías puesto **1720**, por culpa del episodio que se hizo viral.',
          'Para la marca se mira su temporada: en la primera, quien pagaba los anuncios era Molino.',
          'En otros sitios verás `df["x"].fillna(valor, inplace=True)`. En las versiones nuevas de pandas eso **ya no cambia la tabla**: guarda el resultado con `df["x"] = …`.',
        ],
        minireto: {
          pregunta: 'En el paso 3, busca la moda en `podcast` en lugar de en `primera`. ¿Qué marca pone?',
          respuesta: 'Tostadero, que es la más repetida en total. Pero en la temporada 1 todavía **no anunciaba**: le cobrarías un anuncio que no tuvo.',
        },
      },
      {
        titulo: '¿Rellenar con la media o con la mediana?',
        codigo: `import pandas as pd

# Sueldos de una tienda: dos sin dato, y el de la dueña
sueldos = pd.Series([1400, 1500, None, 1550, 1600, None, 9000])

con_media = sueldos.fillna(sueldos.mean())
con_mediana = sueldos.fillna(sueldos.median())

print("Con la media:  ", list(con_media))
print("Con la mediana:", list(con_mediana))

print("Desviación sin rellenar:", round(sueldos.std()))
print("Desviación al rellenar:", round(con_mediana.std()))`,
        comentarios: [
          'La media es 3010 €: un sueldo que en esa tienda **no cobra nadie**. La mediana, 1550, sí es un sueldo normal.',
          'Rellenar tiene un precio: metes varios valores iguales y los datos parecen **más parecidos** de lo que son. La desviación baja.',
          'Si faltan muchos (más o menos de un 30 % para arriba), ya no rellenas: estás inventando la columna.',
        ],
        minireto: {
          pregunta: 'Quita el sueldo de 9000. ¿Se nota ahora la diferencia entre rellenar con una o con otra?',
          respuesta: 'Casi nada: 1512,5 y 1525. Sin valores raros, la media y la mediana **van juntas** y da igual cuál uses.',
        },
      },
      {
        titulo: 'La regla del IQR, paso a paso',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Minutos que tarda el mismo tren, doce días
minutos = pd.Series([31, 33, 30, 35, 32, 34, 36, 33, 31, 78, 32, 9])

# 1. La mitad central, y lo que ocupa
q1 = minutos.quantile(0.25)
q3 = minutos.quantile(0.75)
iqr = q3 - q1

# 2. Los límites: una vez y media más allá
bajo = q1 - 1.5 * iqr
alto = q3 + 1.5 * iqr
print("Lo normal va de", bajo, "a", alto)

# 3. Lo que queda fuera
print(minutos[(minutos < bajo) | (minutos > alto)])

plt.figure(figsize=(7, 2.5))
sns.boxplot(x=minutos)
plt.axvline(bajo, color="red", linestyle="--")
plt.axvline(alto, color="red", linestyle="--")
plt.title("Los límites y la caja dicen lo mismo")
plt.xlabel("Minutos")
plt.show()`,
        comentarios: [
          'Salen dos: 78 (¿una avería?) y 9, que es **imposible** para ese recorrido.',
          'El `|` es "o": un dato no puede estar a la vez por debajo del límite bajo y por encima del alto.',
          'El 1,5 es una costumbre, no una ley. Con 3 en su lugar, solo salen los muy exagerados.',
          'Por qué cuartiles y no media: el 78 y el 9 casi no mueven Q1 y Q3. El límite no lo estropean **los mismos datos que buscas**.',
        ],
        minireto: {
          pregunta: 'Cambia los dos `1.5` por `3`. ¿Siguen siendo raros el 78 y el 9?',
          respuesta: 'Sí, los dos: están lejísimos. En cambio, un día de 42 minutos sería raro con 1,5 y normal con 3.',
        },
      },
      {
        titulo: 'Raro no es lo mismo que malo',
        codigo: `import pandas as pd

heladeria = pd.DataFrame({
    "dia": ["L1", "M2", "X3", "J4", "V5", "S6", "D7", "L8", "M9", "X10"],
    "ventas": [410, 395, 430, 44500, 460, 480, 1350, 405, 0, 420],
    "nota": ["", "", "", "", "", "", "Fiesta mayor", "", "Obras: cerrado", ""]
})

def limites(columna):
    """Los dos límites de la regla del IQR."""
    q1 = columna.quantile(0.25)
    q3 = columna.quantile(0.75)
    iqr = q3 - q1
    return q1 - 1.5 * iqr, q3 + 1.5 * iqr

bajo, alto = limites(heladeria["ventas"])
fuera = (heladeria["ventas"] < bajo) | (heladeria["ventas"] > alto)
print(heladeria[fuera])

# J4: en la caja registradora pone 445,00. Se comieron la coma
heladeria.loc[heladeria["dia"] == "J4", "ventas"] = 445
# M9: no abrieron. No es un día de ventas: fuera la fila
heladeria = heladeria[heladeria["dia"] != "M9"]
# D7: pasó de verdad. Se queda

print("Media:", round(heladeria["ventas"].mean()))
print("Mediana:", round(heladeria["ventas"].median()))`,
        comentarios: [
          'La misma regla señala tres días, y cada uno se trata distinto: **corregir**, **quitar** y **dejar**.',
          'Para decidir hizo falta mirar la nota y la caja registradora. Los números solos no lo dicen.',
          'La función devuelve dos números, y se recogen en dos variables. Sirve para cualquier columna.',
          'El día de la fiesta sube la media. Para contar "un día normal", usa la mediana; para el año que viene, **apúntate la fecha**.',
        ],
        minireto: {
          pregunta: 'Borra los tres días de golpe con `heladeria = heladeria[~fuera]` en lugar de tratarlos uno a uno (`~` es "lo contrario"). ¿Qué pierdes?',
          respuesta: 'El dato más útil del mes: que en la fiesta mayor se vende el **triple**. El año que viene te quedarías sin helado.',
        },
      },
      {
        titulo: 'El mismo valor, escrito de otra manera',
        codigo: `import pandas as pd

plantas = pd.DataFrame({
    "oficina": ["A", "B", "C", "D", "E"],
    "planta": ["1", "2", "seis", "3", "6"]
})
print(list(plantas["planta"].unique()))

plantas["planta"] = plantas["planta"].replace("seis", "6")
plantas["planta"] = plantas["planta"].astype(int)

print(plantas["planta"].value_counts())
print("La más alta:", plantas["planta"].max())`,
        comentarios: [
          '`unique()` enseña cada valor una vez. En una columna de categorías, es lo primero que se mira.',
          '`replace` cambia el valor **entero**. Para cambiar solo un trozo del texto es `.str.replace`.',
          'Sin el arreglo, la planta 6 saldría partida en dos: `"6"` y `"seis"`. Con las ciudades pasa mucho: `"Bcn"` y `"Barcelona"`.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `replace`. ¿Qué pasa en el `astype(int)`?',
          respuesta: 'Un error: `"seis"` no se puede convertir. Aquí el error **ayuda**: te dice qué valor falta por arreglar.',
        },
      },
      {
        titulo: 'Expresiones regulares: buscar con un patrón',
        codigo: `import re

texto = "Pedido 4021: 3 cajas a 12.50 euros"

# findall: todas las veces que aparece
print(re.findall(r"[0-9]+", texto))
print(re.findall(r"[0-9.]+", texto))

# sub: cambiar una cosa por otra (con "", borrarla)
print(re.sub(r"[^0-9]", "", "unas 12 cajas"))
print(re.sub(r"[aeiou]", "*", "facturas"))

# split: partir. \\s+ es "uno o más espacios"
print(re.split(r"\\s+", "pan  queso   vino"))

# search: ¿aparece? Si no, da None
coincidencia = re.search(r"cajas", texto)
if coincidencia:
    print("Encontrado:", coincidencia.group())`,
        comentarios: [
          'Los corchetes son "**uno** de estos caracteres": `[0-9]` es una cifra y `[aeiou]`, una vocal. Con `^` delante, lo contrario.',
          'El `+` es "uno o más seguidos". Por eso sale `"4021"` entero.',
          'En la primera lista, 12.50 sale partido en `"12"` y `"50"`. Al añadir el punto dentro de los corchetes, sale junto.',
          'Hay abreviaturas: `\\d` es una cifra, `\\D` lo que no lo es, `\\w` una letra o cifra y `\\s` un espacio.',
          'La `r` de delante le dice a Python que deje las barras `\\` como están. Ponla siempre.',
        ],
        minireto: {
          pregunta: 'Quita el `+` del primer `findall`. ¿Qué sale?',
          respuesta: 'Las cifras sueltas: `"4"`, `"0"`, `"2"`, `"1"`… Sin el `+`, cada cifra es una coincidencia distinta.',
        },
      },
      {
        titulo: 'Limpiar una columna entera con re.sub',
        codigo: `import pandas as pd
import re

obras = pd.DataFrame({
    "obra": ["Puente", "Museo", "Parque", "Estación"],
    "fechas": ["Marzo 2019", "2020 - 2021", "Julio de 2018 (retraso)", "2022"]
})

# 1. Fuera todo lo que no sea una cifra
obras["anio"] = [re.sub(r"[^0-9]", "", t) for t in obras["fechas"]]
print(list(obras["anio"].unique()))

# 2. Si había dos años, el primero; y a número
obras["anio"] = [int(t[0:4]) for t in obras["anio"]]
print(obras)
print("La primera:", obras["anio"].min())`,
        comentarios: [
          '`re.sub` trabaja con **un** texto. Para la columna entera, una list comprehension.',
          'Mira lo que sale del paso 1: el museo da `"20202021"`, los dos años pegados. Si lo conviertes tal cual, tienes un año de ocho cifras.',
          '`t[0:4]` son los cuatro primeros caracteres: el año en que empezó.',
          'Después de limpiar, vuelve a mirar `unique()`, o el mínimo y el máximo. Los atípicos también los puedes **crear tú**.',
        ],
        minireto: {
          pregunta: 'Cambia `"2022"` por `"1 de mayo de 2022"`. ¿Qué año sale?',
          respuesta: 'El **1202**: al borrar las letras se pega el día con el año, `"12022"`. No da error. Lo delata el mínimo.',
        },
      },
    ],
    erroresTipicos: [
      'Rellenar con la media **antes** de quitar los datos imposibles: el error se cuela en todos los huecos.',
      'Borrar todo lo que señala la regla del IQR. A menudo son tus clientes más grandes.',
      'Fiarte de que `isna().sum()` da 0. Si hay `"?"` o `"-"`, el hueco está, pero disfrazado.',
      'Usar `[^0-9]` con decimales: también borra el punto, y `"12.50"` se convierte en `1250`. Es `[^0-9.]`.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una inmobiliaria quiere publicar 500 pisos. A 180 les falta algún dato, y hay unas pocas mansiones carísimas. Cuatro compañeros proponen cómo arreglarlo. ¿A quién le haces caso?',
      opciones: [
        { texto: '"Si falta el precio, pongo la mediana de los pisos de su barrio, y lo marco como estimado"', porque: 'La mediana no se mueve con las mansiones, y la del barrio se parece más que la de toda la ciudad. Al marcarlo, quien lo lea sabe que es una **estimación** y no un precio de verdad.' },
        { texto: '"Si falta la dirección, pongo la que más se repite"', porque: 'Cada piso tiene la suya: es un texto **único**. Mandarías a los clientes a la puerta de otro. Se le pregunta al propietario o no se publica.' },
        { texto: '"Si faltan los metros, pongo un 0, y así no hay huecos"', porque: 'Un 0 no es "no lo sé": es un piso de cero metros. Baja la media y, al dividir el precio entre los metros, da un disparate.' },
        { texto: '"Borro todos los que tengan algún hueco"', porque: 'Son 180 de 500: más de un tercio del negocio. Y a muchos les faltará un dato sin importancia. Borrar vale cuando son pocos.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un museo quiere enseñar primero los cuadros restaurados **hace menos**. El año está dentro de un texto, así que alguien ha escrito este código para sacarlo. ¿Qué se muestra?',
      codigo: `import re

ficha = "Restaurado en 2019 y en 2021"
anio = re.sub(r"[^0-9]", "", ficha)
print(anio)`,
      opciones: [
        { texto: '`20192021`', porque: '`[^0-9]` es "lo que **no** es una cifra", y eso se borra, espacios incluidos. Los dos años quedan pegados. Al ordenar, este cuadro saldría siempre el primero, restaurado en el año veinte millones.' },
        { texto: '`2021`', porque: 'Es lo que querían, pero el código no sabe qué es un año: solo borra lo que no es una cifra. Para quedarte con el último, faltaría un `[-4:]`.' },
        { texto: '`2019 2021`', porque: 'El espacio tampoco es una cifra, así que se borra con lo demás.' },
        { texto: '`Restaurado en  y en `', porque: 'Eso saldría con `[0-9]`, sin el `^`: borraría las cifras y dejaría las letras. El `^` dentro de los corchetes le da la vuelta.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'La factura del agua de una comunidad ha subido **un tercio** de un mes para otro. El presidente propone cobrar 15 € más a cada vecino. Tú tienes lo que gasta cada piso, en litros al día. (Datos inventados.)',
      enunciado: 'Completa los huecos para sacar los pisos **atípicos** con la regla del IQR: el primer cuartil, el tercero, la distancia entre los dos, los límites y el filtro (por debajo del bajo **o** por encima del alto).',
      plantilla: `import pandas as pd

pisos = pd.DataFrame({
    "piso": ["1A", "1B", "1C", "2A", "2B", "2C", "3A", "3B", "3C", "4A", "4B", "4C"],
    "litros": [120, 135, 128, 4, 142, 150, 118, 610, 131, 126, 139, 133]
})
litros = pisos["litros"]

q1 = litros.[[quantile]](0.25)
q3 = litros.quantile([[0.75]])
iqr = [[q3 - q1]]

bajo = q1 - [[1.5]] * iqr
alto = q3 + 1.5 * iqr
print("Lo normal: entre", round(bajo), "y", round(alto), "litros")

raros = pisos[(litros < bajo) [[|]] (litros [[>]] alto)]
print(raros)

de_mas = (litros.max() - litros.median()) * 30
print("Litros de más al mes:", round(de_mas))`,
      solucion: `import pandas as pd

pisos = pd.DataFrame({
    "piso": ["1A", "1B", "1C", "2A", "2B", "2C", "3A", "3B", "3C", "4A", "4B", "4C"],
    "litros": [120, 135, 128, 4, 142, 150, 118, 610, 131, 126, 139, 133]
})
litros = pisos["litros"]

q1 = litros.quantile(0.25)
q3 = litros.quantile(0.75)
iqr = q3 - q1

bajo = q1 - 1.5 * iqr
alto = q3 + 1.5 * iqr
print("Lo normal: entre", round(bajo), "y", round(alto), "litros")

raros = pisos[(litros < bajo) | (litros > alto)]
print(raros)

de_mas = (litros.max() - litros.median()) * 30
print("Litros de más al mes:", round(de_mas))`,
      salida: `Lo normal: entre 102 y 163 litros
  piso  litros
3   2A       4
7   3B     610
Litros de más al mes: 14340`,
      pistas: [
        'Es el cuarto ejemplo de la explicación. Un piso no puede gastar muy poco **y** muchísimo a la vez: piensa qué símbolo junta las dos condiciones.',
        'El método es `quantile`, y el tercer cuartil, `0.75`. El IQR es el tercero menos el primero. Los límites están a `1.5` veces, y el "o" se escribe `|`.',
      ],
      explicacion: [
        ['iqr = q3 - q1', 'Los pisos normales gastan muy parecido: la mitad central cabe en unos 15 litros.'],
        ['alto = q3 + 1.5 * iqr', 'Hasta aquí es normal. El 4B, con 139, y el 2C, con 150, están dentro.'],
        ['raros = pisos[(litros < bajo) | (litros > alto)]', 'Dos pisos, uno por cada lado. Los dos piden una visita, por motivos distintos.'],
        ['de_mas = (litros.max() - litros.median()) * 30', 'Lo que gasta de más el 3B al mes, comparado con un piso normal.'],
      ],
      errores: [
        'Cobrar 15 € a todos: once pisos gastan lo de siempre. El problema está en **uno**, el 3B, con unos 14.000 litros de más al mes. Lo más probable es una cisterna o una tubería que pierde: primero, un fontanero.',
        'Olvidarte del 2A porque "ese no molesta". Con 4 litros al día o está vacío, o su contador está **roto**, y entonces los demás pagan su agua.',
        'Acusar al 3B: el dato dice que gasta mucho, no por qué. Puede ser una fuga que ni sabe que tiene.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Un centro de salud guarda vacunas en dos neveras. Si pasan de **8 grados**, hay que tirarlas. El responsable va a firmar el informe del mes: "Ninguna casilla vacía y 4,7 grados de media. Todo perfecto". (Datos inventados.)',
      enunciado: 'Cuando el sensor falla, el programa no deja la casilla vacía: escribe `"?"` o `"-"`. Según la norma del centro, si falta **más del 20 %** de las lecturas, esa nevera no se puede dar por buena.\n• Guarda en `huecos_antes` los huecos que ve pandas en `grados`.\n• Cambia los `"?"` y los `"-"` por huecos y convierte `grados` en números decimales.\n• Crea `falta`: `True` en las lecturas que no tienen dato.\n• Guarda en `media` los grados medios de cada nevera, con un decimal.\n• Guarda en `pct_falta` qué porcentaje de lecturas falta en cada nevera (la media de `falta`, por 100).\n• Guarda en la lista `no_validas` las neveras que pasan del 20 %.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd
import numpy as np

lecturas = pd.DataFrame({
    "nevera": ["A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B"],
    "grados": ["4.2", "4.1", "4.8", "-", "5.1", "4.7", "4.6", "?", "?", "-", "5.0", "5.1", "4.4", "-", "4.9", "4.5"]
})
`,
      salida: `Huecos que ve pandas: 0
Huecos de verdad: 5
nevera
A    4.7
B    4.6
Name: grados, dtype: float64
nevera
A    12.5
B    50.0
Name: falta, dtype: float64
No se pueden dar por buenas: ['B']`,
      solucion: `import pandas as pd
import numpy as np

lecturas = pd.DataFrame({
    "nevera": ["A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B"],
    "grados": ["4.2", "4.1", "4.8", "-", "5.1", "4.7", "4.6", "?", "?", "-", "5.0", "5.1", "4.4", "-", "4.9", "4.5"]
})

huecos_antes = lecturas["grados"].isna().sum()
print("Huecos que ve pandas:", huecos_antes)

lecturas["grados"] = lecturas["grados"].replace(["?", "-"], np.nan).astype(float)
lecturas["falta"] = lecturas["grados"].isna()
print("Huecos de verdad:", lecturas["falta"].sum())

media = lecturas.groupby("nevera")["grados"].mean().round(1)
print(media)

pct_falta = lecturas.groupby("nevera")["falta"].mean() * 100
print(pct_falta)

no_validas = list(pct_falta[pct_falta > 20].index)
print("No se pueden dar por buenas:", no_validas)`,
      tambienValen: [
        `import pandas as pd
import numpy as np

lecturas = pd.DataFrame({
    "nevera": ["A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B", "A", "B"],
    "grados": ["4.2", "4.1", "4.8", "-", "5.1", "4.7", "4.6", "?", "?", "-", "5.0", "5.1", "4.4", "-", "4.9", "4.5"]
})
huecos_antes = lecturas.grados.isnull().sum()
print(f"Huecos que ve pandas: {huecos_antes}")
lecturas["grados"] = [np.nan if g in ["?", "-"] else float(g) for g in lecturas["grados"]]
lecturas["falta"] = lecturas["grados"].isnull()
print("Huecos de verdad:", lecturas["grados"].isnull().sum())
media = round(lecturas.groupby("nevera")["grados"].mean(), 1)
print(media)
pct_falta = lecturas.groupby("nevera")["falta"].mean() * 100
print(pct_falta)
no_validas = [n for n in pct_falta.index if pct_falta[n] > 20]
print("No se pueden dar por buenas:", no_validas)`,
      ],
      pruebas: [
        ['huecos_antes != 5', '`huecos_antes` tiene que contarse **antes** de cambiar nada: es lo que ve pandas al principio.'],
        ['huecos_antes == 0', '`huecos_antes` tendría que valer 0: `lecturas["grados"].isna().sum()`, antes de cambiar nada.'],
        ['lecturas.shape[0] == 16', 'En `lecturas` tienen que seguir las 16 filas. Si borras las que no tienen dato, ya no puedes contar cuántas faltan.'],
        ["'float' in str(lecturas['grados'].dtype)", '`grados` sigue siendo texto. Después del `replace`, añade `.astype(float)`.'],
        ["lecturas['grados'].isna().sum() == 5", 'En `grados` tendría que haber 5 huecos: los `"?"` y los `"-"`. Los dos van en la lista del `replace`: `["?", "-"]`.'],
        ["lecturas['falta'].sum() == 5", '`falta` tendría que ser `True` en 5 filas. ¿La has creado antes de cambiar los `"?"` y los `"-"`?'],
        ["[round(float(v), 1) for v in media] == [4.7, 4.6]", '`media` tendría que dar 4.7 en la A y 4.6 en la B: agrupa por `nevera` y calcula la media de `grados`.'],
        ["[round(float(v), 3) for v in pct_falta] != [0.125, 0.5]", 'Falta multiplicar por 100: un 0.5 es el 50 %.'],
        ["[round(float(v), 1) for v in pct_falta] == [12.5, 50]", '`pct_falta` tendría que dar 12.5 en la A y 50.0 en la B: `lecturas.groupby("nevera")["falta"].mean() * 100`.'],
        ["list(no_validas) == ['B']", '`no_validas` tendría que ser la lista `["B"]`: los nombres (`.index`) de las que pasan de 20.'],
      ],
      pistas: [
        'Primero se quita el disfraz y después se cuenta. Para el porcentaje, recuerda el truco: la media de una columna de `True` y `False` es la parte de `True`, y con `groupby` la tienes por nevera.',
        '`lecturas["grados"].replace(["?", "-"], np.nan).astype(float)`. Después, `lecturas["falta"] = lecturas["grados"].isna()` y `lecturas.groupby("nevera")["falta"].mean() * 100`. Los nombres: `list(pct_falta[pct_falta > 20].index)`.',
      ],
      explicacion: [
        ['huecos_antes = lecturas["grados"].isna().sum()', 'Un 0 que no quiere decir "no falta nada", sino "nadie ha dejado la casilla en blanco".'],
        ['lecturas["grados"] = lecturas["grados"].replace(["?", "-"], np.nan).astype(float)', 'Dos pasos seguidos: los disfraces pasan a ser huecos y, ya sin letras raras, la columna se convierte en números.'],
        ['pct_falta = lecturas.groupby("nevera")["falta"].mean() * 100', 'La cuenta que nadie había hecho: a la nevera B le falta la **mitad** de las lecturas.'],
        ['no_validas = list(pct_falta[pct_falta > 20].index)', 'El filtro deja las que pasan del límite, y `.index` da sus nombres.'],
      ],
      errores: [
        'Firmar el informe: los 4,6 grados de la B salen de 4 lecturas de 8. En las otras 4 **nadie sabe** qué temperatura había, y un corte de luz apaga la nevera y el sensor a la vez.',
        'Rellenar los huecos con la media: taparías justo lo que hay que contar. Cuando el dato decide si una vacuna es segura, no se estima.',
        'Tirar ya las vacunas de la B: tampoco sabes que se hayan calentado. Se apartan, se pregunta al fabricante y se cambia el sensor.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Un concesionario de segunda mano asegura sus 18 coches. Si hay un incendio, el seguro paga **como mucho lo que se haya declarado**. A 6 coches les falta el precio. El gestor ha puesto a todos la media y quiere declarar **316.800 €**. (Datos inventados.)',
      enunciado: 'Una furgoneta no vale lo mismo que un utilitario, así que cada hueco se rellena con la mediana **de su tipo**.\n• Crea `estimado`: `True` en los coches sin precio. Hazlo **antes** de rellenar, para no perder la pista.\n• Guarda en `total_media` lo que suma `precio` si los huecos se rellenan con la media de todos. **No cambies la tabla** todavía.\n• Rellena los huecos de `precio` con la mediana de los coches del mismo `tipo`. Puedes recorrer los tipos con un bucle.\n• Guarda en `total` la suma de `precio`, y en `diferencia`, cuánto es más que `total_media`.\nMuestra los tres números, sin decimales, y cuántos precios son estimados.',
      codigoInicial: `import pandas as pd

coches = pd.DataFrame({
    "tipo": ["Utilitario", "Furgoneta", "Familiar", "Utilitario", "Furgoneta", "Furgoneta",
             "Familiar", "Utilitario", "Furgoneta", "Familiar", "Furgoneta", "Utilitario",
             "Furgoneta", "Familiar", "Furgoneta", "Utilitario", "Familiar", "Furgoneta"],
    "precio": [7000, 24000, 14000, 7500, None, 26000,
               15500, 8000, None, None, 45000, None,
               None, 15000, 25000, 8200, 16000, None]
})
`,
      salida: `Con la media de todos: 316800 €
Con la mediana de su tipo: 336200 €
Diferencia: 19400 €
Precios estimados: 6 de 18`,
      solucion: `import pandas as pd

coches = pd.DataFrame({
    "tipo": ["Utilitario", "Furgoneta", "Familiar", "Utilitario", "Furgoneta", "Furgoneta",
             "Familiar", "Utilitario", "Furgoneta", "Familiar", "Furgoneta", "Utilitario",
             "Furgoneta", "Familiar", "Furgoneta", "Utilitario", "Familiar", "Furgoneta"],
    "precio": [7000, 24000, 14000, 7500, None, 26000,
               15500, 8000, None, None, 45000, None,
               None, 15000, 25000, 8200, 16000, None]
})

coches["estimado"] = coches["precio"].isna()

total_media = coches["precio"].fillna(coches["precio"].mean()).sum()

for tipo in coches["tipo"].unique():
    mediana = coches[coches["tipo"] == tipo]["precio"].median()
    coches.loc[(coches["tipo"] == tipo) & (coches["precio"].isna()), "precio"] = mediana

total = coches["precio"].sum()
diferencia = total - total_media

print("Con la media de todos:", round(total_media), "€")
print("Con la mediana de su tipo:", round(total), "€")
print("Diferencia:", round(diferencia), "€")
print("Precios estimados:", coches["estimado"].sum(), "de", coches.shape[0])`,
      tambienValen: [
        `import pandas as pd

coches = pd.DataFrame({
    "tipo": ["Utilitario", "Furgoneta", "Familiar", "Utilitario", "Furgoneta", "Furgoneta",
             "Familiar", "Utilitario", "Furgoneta", "Familiar", "Furgoneta", "Utilitario",
             "Furgoneta", "Familiar", "Furgoneta", "Utilitario", "Familiar", "Furgoneta"],
    "precio": [7000, 24000, 14000, 7500, None, 26000,
               15500, 8000, None, None, 45000, None,
               None, 15000, 25000, 8200, 16000, None]
})
coches["estimado"] = coches.precio.isnull()
total_media = coches["precio"].sum() + 6 * coches["precio"].mean()
medianas = coches.groupby("tipo")["precio"].median()
coches["precio"] = [medianas[t] if pd.isna(p) else p for t, p in zip(coches["tipo"], coches["precio"])]
total = coches["precio"].sum()
diferencia = total - total_media
print(f"Con la media de todos: {total_media:.0f} €")
print(f"Con la mediana de su tipo: {total:.0f} €")
print(f"Diferencia: {diferencia:.0f} €")
print(f"Precios estimados: {coches['estimado'].sum()} de {len(coches)}")`,
        `import pandas as pd

coches = pd.DataFrame({
    "tipo": ["Utilitario", "Furgoneta", "Familiar", "Utilitario", "Furgoneta", "Furgoneta",
             "Familiar", "Utilitario", "Furgoneta", "Familiar", "Furgoneta", "Utilitario",
             "Furgoneta", "Familiar", "Furgoneta", "Utilitario", "Familiar", "Furgoneta"],
    "precio": [7000, 24000, 14000, 7500, None, 26000,
               15500, 8000, None, None, 45000, None,
               None, 15000, 25000, 8200, 16000, None]
})
coches["estimado"] = coches["precio"].isna()
total_media = coches["precio"].fillna(coches["precio"].mean()).sum()
coches["precio"] = coches["precio"].fillna(coches.groupby("tipo")["precio"].transform("median"))
total = coches["precio"].sum()
diferencia = total - total_media
print("Con la media de todos:", int(total_media), "€")
print("Con la mediana de su tipo:", int(total), "€")
print("Diferencia:", int(diferencia), "€")
print("Precios estimados:", coches["estimado"].sum(), "de", len(coches))`,
      ],
      pruebas: [
        ["coches['estimado'].sum() != 0", '`estimado` es `False` en todas las filas: la has creado después de rellenar, cuando ya no quedaba ningún hueco. Va la primera.'],
        ["coches['estimado'].sum() == 6", '`estimado` tendría que ser `True` en 6 coches: `coches["precio"].isna()`.'],
        ['round(float(total_media)) != 211200', '`total_media` suma solo los precios que hay. Rellena antes los huecos con la media: `coches["precio"].fillna(coches["precio"].mean()).sum()`.'],
        ['round(float(total_media)) == 316800', '`total_media` tendría que valer 316800: la suma de `precio` con los huecos rellenos con la media de **todos** los coches.'],
        ["coches['precio'].isna().sum() == 0", 'Todavía quedan huecos en `precio`. Recuerda guardar el cambio en la columna: `coches.loc[condición, "precio"] = mediana`.'],
        ["round(float(coches['precio'].sum())) != 354000", 'Has usado la **media** de cada tipo. En las furgonetas hay una de 45.000 €, preparada para dormir, que la sube a 30.000. Usa la mediana.'],
        ["round(float(coches['precio'].sum())) not in (302700, 316800)", 'Todos los huecos tienen el mismo precio, sea el coche que sea. Filtra primero por `tipo` y calcula la mediana de ese grupo.'],
        ["sorted(float(p) for p in coches[coches['estimado']]['precio']) == [7750, 15250, 25500, 25500, 25500, 25500]", 'Los huecos tendrían que quedar así: 7750 el utilitario, 15250 el familiar y 25500 las cuatro furgonetas.'],
        ['round(float(total)) == 336200 and round(float(diferencia)) == 19400', '`total` tendría que valer 336200 y `diferencia`, 19400: `total` menos `total_media`.'],
      ],
      pistas: [
        'Piensa en un solo tipo, las furgonetas: ¿cuál es su mediana, y qué filas hay que cambiar? Las que son furgoneta **y** no tienen precio. Cuando te salga, mételo en un bucle que recorra los tres tipos.',
        'El bucle: `for tipo in coches["tipo"].unique():`. Dentro, `mediana = coches[coches["tipo"] == tipo]["precio"].median()` y `coches.loc[(coches["tipo"] == tipo) & (coches["precio"].isna()), "precio"] = mediana`.',
      ],
      explicacion: [
        ['coches["estimado"] = coches["precio"].isna()', 'La marca de lo que te has inventado. Dentro de un mes, nadie se acordará de cuáles eran.'],
        ['total_media = coches["precio"].fillna(coches["precio"].mean()).sum()', 'La cuenta del gestor. `fillna` da una copia rellena: como no la guardas en la columna, la tabla sigue igual.'],
        ['    mediana = coches[coches["tipo"] == tipo]["precio"].median()', 'En cada vuelta, la de un tipo: 7.750, 25.500 y 15.250.'],
        ['    coches.loc[(coches["tipo"] == tipo) & (coches["precio"].isna()), "precio"] = mediana', 'Solo cambian las filas de ese tipo **y** sin precio. Los precios de verdad no se tocan.'],
      ],
      errores: [
        'Declarar 316.800 €: te quedas corto en **19.400 €**. El motivo es que los huecos no están repartidos al azar: 4 de los 6 son furgonetas, que es lo más caro. La media de todos no las representa.',
        'Usar la media de cada tipo: la furgoneta de 45.000 € haría valer 30.000 a las demás. Pagarías de más cada año por un valor que no tienes.',
        'Quedarte ahí: 6 precios estimados son un tercio de los coches. Para un seguro, lo mejor es **buscar el dato**: con la lista de `estimado`, tasar seis coches es una mañana de trabajo.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una frutería online quiere saber cuánto gasta un cliente normal. El becario ha aplicado la regla del IQR y propone: "Hay 12 pedidos raros. Los **borro** y seguimos". La jefa quiere saber qué se borra antes de decir que sí. (Datos inventados.)',
      enunciado: 'Carga `pedidos_fruta.csv` y mira quiénes son los raros:\n• Crea `limites(columna)`, que **devuelva** los dos límites de la regla del IQR: primero el bajo y después el alto.\n• Guarda en `raros` los pedidos con un `importe` por debajo del bajo o por encima del alto. Muestra cuántos son.\n• Guarda en `quienes` cuántos `raros` hay de cada tipo de `cliente`. Muéstralo.\n• Guarda en `pct_pedidos` qué porcentaje de los pedidos son raros, y en `pct_dinero`, qué porcentaje del **dinero** suman. Con un decimal.\n• Guarda en `gasto_normal` la mediana de `importe` de los pedidos de `Particular`.\n• Dibuja un **diagrama de caja** de `importe` por cada `cliente`. Ejes: `Cliente` y `Importe (€)`. El título, el que tú quieras.',
      archivos: ['pedidos_fruta.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

pedidos = pd.read_csv("pedidos_fruta.csv")
`,
      salida: `Pedidos raros: 12
cliente
Empresa       11
Particular     1
Name: count, dtype: int64
Son el 6.7 % de los pedidos y el 32.9 % del dinero
Un particular gasta 37.7 €`,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

pedidos = pd.read_csv("pedidos_fruta.csv")

def limites(columna):
    """Los dos límites de la regla del IQR: el bajo y el alto."""
    q1 = columna.quantile(0.25)
    q3 = columna.quantile(0.75)
    iqr = q3 - q1
    return q1 - 1.5 * iqr, q3 + 1.5 * iqr

bajo, alto = limites(pedidos["importe"])
raros = pedidos[(pedidos["importe"] < bajo) | (pedidos["importe"] > alto)]
print("Pedidos raros:", raros.shape[0])

quienes = raros["cliente"].value_counts()
print(quienes)

pct_pedidos = round(raros.shape[0] / pedidos.shape[0] * 100, 1)
pct_dinero = round(raros["importe"].sum() / pedidos["importe"].sum() * 100, 1)
print("Son el", pct_pedidos, "% de los pedidos y el", pct_dinero, "% del dinero")

gasto_normal = pedidos[pedidos["cliente"] == "Particular"]["importe"].median()
print("Un particular gasta", gasto_normal, "€")

plt.figure(figsize=(6, 4))
sns.boxplot(data=pedidos, x="cliente", y="importe")
plt.title("No son errores: son empresas")
plt.xlabel("Cliente")
plt.ylabel("Importe (€)")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

pedidos = pd.read_csv("pedidos_fruta.csv")
def limites(columna):
    d = columna.describe()
    iqr = d["75%"] - d["25%"]
    bajo = d["25%"] - iqr * 1.5
    alto = d["75%"] + iqr * 1.5
    return bajo, alto
lim = limites(pedidos["importe"])
raros = pedidos[(pedidos.importe > lim[1]) | (pedidos.importe < lim[0])]
print(f"Pedidos raros: {len(raros)}")
quienes = raros.groupby("cliente")["pedido"].count()
print(raros["cliente"].value_counts())
pct_pedidos = round(len(raros) / len(pedidos) * 100, 1)
pct_dinero = round(100 * raros.importe.sum() / pedidos.importe.sum(), 1)
print(f"Son el {pct_pedidos} % de los pedidos y el {pct_dinero} % del dinero")
gasto_normal = pedidos.groupby("cliente")["importe"].median()["Particular"]
print(f"Un particular gasta {gasto_normal} €")
sns.boxplot(data=pedidos, x="cliente", y="importe", hue="cliente")
plt.title("Dos negocios en una tabla")
plt.xlabel("Cliente")
plt.ylabel("Importe (€)")
plt.show()`,
      ],
      pruebas: [
        ['len(limites(pd.Series([10, 20, 30, 40, 50]))) == 2', '`limites` tendría que devolver **dos** números en el mismo `return`, separados por una coma: el bajo y el alto.'],
        ['[float(v) for v in limites(pd.Series([10, 20, 30, 40, 50]))] != [70, -10]', 'Los límites salen al revés: primero el bajo y después el alto.'],
        ['[float(v) for v in limites(pd.Series([10, 20, 30, 40, 50]))] == [-10, 70]', 'Con los números 10, 20, 30, 40 y 50, `limites` tendría que dar −10 y 70: Q1 es 20, Q3 es 40 y el IQR, 20. Dentro usa `columna`, lo que recibe la función.'],
        ['raros.shape[0] != 0', '`raros` está vacío. ¿Has puesto `&` entre las dos condiciones? Ningún importe es muy bajo y muy alto a la vez: es `|`.'],
        ['raros.shape[0] == 12', '`raros` tendría que tener 12 pedidos: los que quedan fuera de los dos límites.'],
        ["quienes['Empresa'] == 11 and quienes['Particular'] == 1", '`quienes` tendría que decir 11 empresas y 1 particular: `raros["cliente"].value_counts()`.'],
        ['pct_pedidos == 6.7', '`pct_pedidos` tendría que valer 6.7: los raros entre todos los pedidos, por 100.'],
        ['pct_dinero != 6.7', 'En `pct_dinero` no se cuentan pedidos: se **suma** su `importe` y se divide entre la suma de todos.'],
        ['pct_dinero == 32.9', '`pct_dinero` tendría que valer 32.9: la suma de `importe` de `raros` entre la suma de `importe` de `pedidos`, por 100.'],
        ['round(float(gasto_normal), 1) == 37.7', '`gasto_normal` tendría que valer 37.7: la mediana de `importe`, solo con los pedidos de `Particular`.'],
      ],
      pistas: [
        'La función es la del ejemplo de la heladería: prueba a escribirla sin mirar. Para el dinero, piensa en dos sumas: la de los raros y la de todos.',
        '`return q1 - 1.5 * iqr, q3 + 1.5 * iqr`, y se recoge con `bajo, alto = limites(pedidos["importe"])`. El dinero: `raros["importe"].sum() / pedidos["importe"].sum() * 100`.',
      ],
      explicacion: [
        ['    return q1 - 1.5 * iqr, q3 + 1.5 * iqr', 'Dos resultados en un solo `return`. La función no sabe nada de fruta: te vale para cualquier columna.'],
        ['raros = pedidos[(pedidos["importe"] < bajo) | (pedidos["importe"] > alto)]', 'Todos salen por arriba: por abajo no hay ninguno.'],
        ['quienes = raros["cliente"].value_counts()', 'La pregunta que faltaba: no cuántos son, sino **quiénes**. 11 de 12 son empresas.'],
        ['pct_dinero = round(raros["importe"].sum() / pedidos["importe"].sum() * 100, 1)', 'Pocos pedidos, pero uno de cada tres euros.'],
      ],
      errores: [
        'Borrarlos: 12 pedidos de 180 parecen poco, pero son el **32,9 % de lo que entra**. En el informe, la frutería tendría un tercio menos de ventas y las empresas no existirían.',
        'Dejarlos mezclados: la media de todos da 52,5 €, y casi nadie gasta eso. Aquí hay **dos negocios** en una tabla. Se analizan por separado: un particular gasta 37,7 € y una empresa, unos 250.',
        'Olvidar al particular de 96,5 €. No es un error ni una empresa: seguramente, una fiesta. Uno solo no cambia nada, así que se queda.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una peluquería va a mandar por SMS un **vale de 10 €**, uno por clienta. El programa dice: "12 teléfonos, ninguno repetido". Pero cada uno se apuntó a su manera: con espacios, con guiones, con el prefijo de España… (Datos inventados.)',
      enunciado: 'En España, un móvil tiene **9 cifras**. Haz lo siguiente:\n• Guarda en `antes` cuántos teléfonos distintos ve el programa (`nunique`).\n• Crea `limpio`: el teléfono con `re.sub`, sin nada que no sea una cifra, y quedándote con las **9 últimas** (`[-9:]`), para quitar el prefijo.\n• Crea `cifras`: cuántas cifras tiene cada `limpio`.\n• Guarda en `buenos` las filas con 9 cifras, y en la lista `revisar`, la `ficha` de las demás.\n• Guarda en `personas` cuántos teléfonos distintos hay en `buenos`, y en `repetidos`, cuántas filas de `buenos` sobran.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd
import re

agenda = pd.DataFrame({
    "ficha": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "telefono": ["600 000 101", "+34 600000102", "600-000-101", "(+34) 600 000 103",
                 "600.000.104", "tel. 600 000 105", "60000010", "0034 600 000 102",
                 "600 000 106 (tardes)", "no tiene", "600 000 103", "600 000 107"]
})
`,
      salida: `Distintos, sin limpiar: 12
Fichas para revisar: [7, 10]
Clientas distintas: 7
Vales de más: 3 → 30 €`,
      solucion: `import pandas as pd
import re

agenda = pd.DataFrame({
    "ficha": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "telefono": ["600 000 101", "+34 600000102", "600-000-101", "(+34) 600 000 103",
                 "600.000.104", "tel. 600 000 105", "60000010", "0034 600 000 102",
                 "600 000 106 (tardes)", "no tiene", "600 000 103", "600 000 107"]
})

antes = agenda["telefono"].nunique()
print("Distintos, sin limpiar:", antes)

agenda["limpio"] = [re.sub(r"[^0-9]", "", t)[-9:] for t in agenda["telefono"]]
agenda["cifras"] = [len(t) for t in agenda["limpio"]]

buenos = agenda[agenda["cifras"] == 9]
revisar = list(agenda[agenda["cifras"] != 9]["ficha"])
print("Fichas para revisar:", revisar)

personas = buenos["limpio"].nunique()
repetidos = buenos.shape[0] - personas
print("Clientas distintas:", personas)
print("Vales de más:", repetidos, "→", repetidos * 10, "€")`,
      tambienValen: [
        `import pandas as pd
import re

agenda = pd.DataFrame({
    "ficha": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    "telefono": ["600 000 101", "+34 600000102", "600-000-101", "(+34) 600 000 103",
                 "600.000.104", "tel. 600 000 105", "60000010", "0034 600 000 102",
                 "600 000 106 (tardes)", "no tiene", "600 000 103", "600 000 107"]
})
antes = len(agenda["telefono"].unique())
print(f"Distintos, sin limpiar: {antes}")
def limpiar(texto):
    solo = re.sub(r"\\D", "", texto)
    if len(solo) > 9:
        solo = solo[len(solo) - 9:]
    return solo
agenda["limpio"] = [limpiar(t) for t in agenda.telefono]
agenda["cifras"] = agenda["limpio"].str.len()
buenos = agenda[agenda.cifras == 9]
revisar = [f for f, c in zip(agenda["ficha"], agenda["cifras"]) if c != 9]
print("Fichas para revisar:", revisar)
personas = len(buenos.drop_duplicates(subset=["limpio"]))
repetidos = buenos["limpio"].duplicated().sum()
print(f"Clientas distintas: {personas}")
print(f"Vales de más: {repetidos} → {repetidos * 10} €")`,
      ],
      pruebas: [
        ['antes == 12', '`antes` tendría que valer 12: los valores distintos de `telefono`, sin limpiar nada.'],
        ["agenda.shape[0] == 12", 'En `agenda` tienen que seguir las 12 filas. Los buenos se guardan aparte, en `buenos`.'],
        ["any(c in '0123456789' for t in agenda['limpio'] for c in t)", 'En `limpio` no queda ninguna cifra: las has borrado. Falta el `^`, que significa "lo que **no** es": `[^0-9]`.'],
        ["not any(c in t for t in agenda['limpio'] for c in ' -.()+')", 'En `limpio` quedan espacios, guiones o paréntesis. El patrón `[^0-9]` busca **todo** lo que no es una cifra.'],
        ["not any(len(t) > 9 for t in agenda['limpio'])", 'Algunos teléfonos todavía llevan el prefijo (34 o 0034). Quédate con los 9 últimos caracteres: `[-9:]`, detrás del `re.sub`.'],
        ["'600000102' in list(agenda['limpio'])", 'El `+34 600000102` tendría que quedar en `600000102`. Con `[:9]` coges los 9 **primeros**, y se cuela el prefijo: es `[-9:]`.'],
        ["list(agenda['cifras']) == [9, 9, 9, 9, 9, 9, 8, 9, 9, 0, 9, 9]", '`cifras` tendría que ser el largo de cada `limpio`: `[len(t) for t in agenda["limpio"]]`.'],
        ['buenos.shape[0] == 10', '`buenos` tendría que tener 10 filas: las que tienen 9 cifras.'],
        ['list(revisar) == [7, 10]', '`revisar` tendría que ser la lista `[7, 10]`: la `ficha` de las que **no** tienen 9 cifras.'],
        ['personas == 7', '`personas` tendría que valer 7: los `limpio` distintos que hay en `buenos`.'],
        ['repetidos == 3', '`repetidos` tendría que valer 3: las filas de `buenos` menos las personas distintas.'],
      ],
      pistas: [
        'Prueba primero con un solo teléfono: `re.sub(…, "", "(+34) 600 000 103")`. ¿Qué queda? Cuando te salga, ponlo en una list comprehension que recorra la columna.',
        '`agenda["limpio"] = [re.sub(r"[^0-9]", "", t)[-9:] for t in agenda["telefono"]]`. Las cifras: `[len(t) for t in agenda["limpio"]]`. Los repetidos: `buenos.shape[0] - personas`.',
      ],
      explicacion: [
        ['antes = agenda["telefono"].nunique()', 'Para el programa, "600 000 101" y "600-000-101" son dos personas.'],
        ['agenda["limpio"] = [re.sub(r"[^0-9]", "", t)[-9:] for t in agenda["telefono"]]', 'Un solo patrón quita espacios, puntos, letras y paréntesis. Después, `[-9:]` tira el prefijo, si lo hay.'],
        ['buenos = agenda[agenda["cifras"] == 9]', 'Limpiar no asegura que el dato sea correcto. Contar las cifras es la comprobación.'],
        ['repetidos = buenos.shape[0] - personas', '10 fichas buenas y 7 personas: 3 están apuntadas dos veces.'],
      ],
      errores: [
        'Mandar los 12 SMS: tres clientas reciben **dos vales**, 30 € regalados. Con una agenda de 4.000 fichas igual de repetida, son 10.000 €.',
        'Borrar las fichas 7 y 10 y olvidarte. En la 7 falta una cifra y no hay forma de adivinar cuál: inventarla es escribirle a un desconocido. Se les pregunta la próxima vez que vengan.',
        'Pensar que 7 teléfonos son 7 clientas seguras: una madre y su hija pueden dar el mismo. Antes de juntar dos fichas, mira también el **nombre**.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda de regalos elige su **artículo estrella** de Navidad: va a pedir 200 unidades y a ponerlo en el escaparate. A dos artículos les falta el coste, y el programa ha puesto la media de los demás. Resultado: "La estrella es la manta, la que más dinero deja". (Datos inventados.)',
      enunciado: 'El coste de un artículo no se estima: está en la **factura**. Haz lo siguiente:\n• Guarda en `estrella_falsa` el `articulo` que más margen deja (`precio` menos `coste`) si los huecos de `coste` se rellenan con la media. **No cambies** la columna `coste` todavía.\n• Rellena los huecos de `coste` con lo que pone en el diccionario `facturas`.\n• Crea `margen`: `precio` menos `coste`.\n• Guarda en `estrella` el artículo que más margen deja ahora, y en la lista `pierden`, los que tienen un margen negativo.\n• Guarda en `resultado` lo que se habría ganado o perdido con 200 unidades de `estrella_falsa`.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

articulos = pd.DataFrame({
    "articulo": ["Taza", "Vela", "Manta", "Marco", "Jarrón", "Libreta", "Cojín", "Póster"],
    "precio": [12, 9, 35, 18, 28, 7, 22, 10],
    "coste": [5.0, 3.2, None, 8.5, None, 2.6, 10.5, 3.0]
})
facturas = {"Manta": 37.5, "Jarrón": 16.0}
`,
      salida: `La estrella, con la media: Manta
  articulo  precio  coste  margen
0     Taza      12    5.0     7.0
1     Vela       9    3.2     5.8
2    Manta      35   37.5    -2.5
3    Marco      18    8.5     9.5
4   Jarrón      28   16.0    12.0
5  Libreta       7    2.6     4.4
6    Cojín      22   10.5    11.5
7   Póster      10    3.0     7.0
La estrella, con las facturas: Jarrón
Pierden dinero: ['Manta']
Con 200 unidades de Manta → -500.0 €`,
      solucion: `import pandas as pd

articulos = pd.DataFrame({
    "articulo": ["Taza", "Vela", "Manta", "Marco", "Jarrón", "Libreta", "Cojín", "Póster"],
    "precio": [12, 9, 35, 18, 28, 7, 22, 10],
    "coste": [5.0, 3.2, None, 8.5, None, 2.6, 10.5, 3.0]
})
facturas = {"Manta": 37.5, "Jarrón": 16.0}

margen_falso = articulos["precio"] - articulos["coste"].fillna(articulos["coste"].mean())
estrella_falsa = articulos.loc[margen_falso.idxmax(), "articulo"]
print("La estrella, con la media:", estrella_falsa)

articulos["coste"] = [facturas[a] if pd.isna(c) else c for a, c in zip(articulos["articulo"], articulos["coste"])]
articulos["margen"] = articulos["precio"] - articulos["coste"]
print(articulos)

estrella = articulos.loc[articulos["margen"].idxmax(), "articulo"]
pierden = list(articulos[articulos["margen"] < 0]["articulo"])
print("La estrella, con las facturas:", estrella)
print("Pierden dinero:", pierden)

resultado = articulos[articulos["articulo"] == estrella_falsa]["margen"].values[0] * 200
print("Con 200 unidades de", estrella_falsa, "→", resultado, "€")`,
      tambienValen: [
        `import pandas as pd

articulos = pd.DataFrame({
    "articulo": ["Taza", "Vela", "Manta", "Marco", "Jarrón", "Libreta", "Cojín", "Póster"],
    "precio": [12, 9, 35, 18, 28, 7, 22, 10],
    "coste": [5.0, 3.2, None, 8.5, None, 2.6, 10.5, 3.0]
})
facturas = {"Manta": 37.5, "Jarrón": 16.0}
copia = articulos.copy()
copia["coste"] = copia["coste"].fillna(copia["coste"].mean())
copia["margen"] = copia["precio"] - copia["coste"]
estrella_falsa = copia.sort_values("margen", ascending=False).iloc[0]["articulo"]
print("La estrella, con la media:", estrella_falsa)
for nombre, coste in facturas.items():
    articulos.loc[articulos["articulo"] == nombre, "coste"] = coste
articulos["margen"] = articulos["precio"] - articulos["coste"]
print(articulos)
estrella = articulos.sort_values("margen", ascending=False).iloc[0]["articulo"]
pierden = [a for a, m in zip(articulos["articulo"], articulos["margen"]) if m < 0]
print(f"La estrella, con las facturas: {estrella}")
print("Pierden dinero:", pierden)
resultado = 200 * float(articulos.set_index("articulo").loc[estrella_falsa, "margen"])
print(f"Con 200 unidades de {estrella_falsa} → {resultado} €")`,
      ],
      pruebas: [
        ["estrella_falsa != 'Cojín'", 'Con los huecos sin rellenar, la manta y el jarrón no compiten. Para `estrella_falsa`, pon antes la media en los huecos: `articulos["coste"].fillna(articulos["coste"].mean())`.'],
        ["estrella_falsa == 'Manta'", '`estrella_falsa` tendría que ser `Manta`: el nombre del artículo con más margen cuando los huecos llevan la media.'],
        ["articulos['coste'].isna().sum() == 0", 'Todavía quedan huecos en `coste`. El dato de cada uno está en el diccionario: `facturas["Manta"]`.'],
        ["round(float(articulos['coste'][2]), 2) != 5.47", 'La manta sigue con la media (5,47 €). Has cambiado la columna al calcular `estrella_falsa`, y ya no queda ningún hueco que rellenar. Guarda esa cuenta en otra variable.'],
        ["[float(c) for c in articulos['coste']] == [5, 3.2, 37.5, 8.5, 16, 2.6, 10.5, 3]", '`coste` tendría que llevar 37.5 en la manta y 16.0 en el jarrón. Los demás no cambian.'],
        ["round(float(articulos['margen'][2]), 2) == -2.5", '`margen` es `precio` menos `coste`, con los costes de las facturas: en la manta, −2.5.'],
        ["estrella == 'Jarrón'", '`estrella` tendría que ser `Jarrón`: `articulos.loc[articulos["margen"].idxmax(), "articulo"]`.'],
        ["list(pierden) == ['Manta']", '`pierden` tendría que ser la lista `["Manta"]`: los artículos con el `margen` por debajo de 0.'],
        ['round(float(resultado)) == -500', '`resultado` tendría que valer -500.0: el margen **de verdad** de la manta, por 200.'],
      ],
      pistas: [
        'Hay dos cuentas parecidas, y el orden importa: la falsa se hace en una variable aparte, sin tocar la tabla. Para rellenar, recorre a la vez el nombre y el coste: si el coste es un hueco, lo buscas en el diccionario por el nombre.',
        'La falsa: `margen_falso = articulos["precio"] - articulos["coste"].fillna(articulos["coste"].mean())` y `articulos.loc[margen_falso.idxmax(), "articulo"]`. Rellenar: `[facturas[a] if pd.isna(c) else c for a, c in zip(articulos["articulo"], articulos["coste"])]`.',
      ],
      explicacion: [
        ['estrella_falsa = articulos.loc[margen_falso.idxmax(), "articulo"]', 'La manta gana porque es la más cara de la tienda y le han puesto un coste de taza: 5,47 €.'],
        ['articulos["coste"] = [facturas[a] if pd.isna(c) else c for a, c in zip(articulos["articulo"], articulos["coste"])]', '`pd.isna(c)` pregunta si **un** dato es un hueco. Si lo es, se busca en las facturas; si no, se queda igual.'],
        ['pierden = list(articulos[articulos["margen"] < 0]["articulo"])', 'La manta se compra a 37,50 € y se vende a 35.'],
        ['resultado = articulos[articulos["articulo"] == estrella_falsa]["margen"].values[0] * 200', '2,50 € de pérdida por manta, 200 veces.'],
      ],
      errores: [
        'Pedir las 200 mantas: con cada venta **pierdes 2,50 €**, y cuanto mejor funcione el escaparate, más pierdes. La estrella es el jarrón: deja 12 €.',
        'Rellenar un coste con la media de cosas que no se parecen: una manta y una libreta. El hueco no se notó porque el resultado parecía una **buena noticia**. Desconfía más de esas.',
        'Dejar de vender la manta sin más: a lo mejor basta con ponerla a 45 €. Y quizá hay quien entra por la manta y se lleva también dos velas.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una cafetería pide la leche una vez por semana, según los litros que gasta de media al día. Esta semana el programa propone **2.414 litros**. En la nevera caben 400. (Datos inventados.)',
      enunciado: 'El programa busca los días raros, los borra y los rellena con la media. No sale ningún mensaje, pero hay **dos** errores: uno hace que no encuentre ningún día raro; el otro es de **orden** y solo se nota cuando arreglas el primero.\nCorrígelo para que `encontrados` cuente los días raros y `pedido` sean los litros de una semana, calculados solo con días normales.',
      codigoConError: `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    "litros": [42, 45, 39, 47, 44, 4300, 41, 46, 43, 40, 48, 44, 4, 45]
})
litros = dias["litros"]

media = litros.mean()

q1 = litros.quantile(0.25)
q3 = litros.quantile(0.75)
iqr = q3 - q1
raro = (litros < q1 - 1.5 * iqr) & (litros > q3 + 1.5 * iqr)
encontrados = raro.sum()

dias.loc[raro, "litros"] = np.nan
dias["litros"] = dias["litros"].fillna(media)

pedido = round(dias["litros"].mean() * 7)
print("Días raros:", encontrados)
print("Leche para la semana:", pedido, "litros")`,
      solucion: `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    "litros": [42, 45, 39, 47, 44, 4300, 41, 46, 43, 40, 48, 44, 4, 45]
})
litros = dias["litros"]

q1 = litros.quantile(0.25)
q3 = litros.quantile(0.75)
iqr = q3 - q1
raro = (litros < q1 - 1.5 * iqr) | (litros > q3 + 1.5 * iqr)
encontrados = raro.sum()

dias.loc[raro, "litros"] = np.nan
media = dias["litros"].mean()
dias["litros"] = dias["litros"].fillna(media)

pedido = round(dias["litros"].mean() * 7)
print("Días raros:", encontrados)
print("Leche para la semana:", pedido, "litros")`,
      salida: `Días raros: 2
Leche para la semana: 306 litros`,
      tambienValen: [
        `import pandas as pd
import numpy as np

dias = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    "litros": [42, 45, 39, 47, 44, 4300, 41, 46, 43, 40, 48, 44, 4, 45]
})
litros = dias["litros"]
q1 = litros.quantile(0.25)
q3 = litros.quantile(0.75)
iqr = q3 - q1
normal = (litros >= q1 - 1.5 * iqr) & (litros <= q3 + 1.5 * iqr)
encontrados = (~normal).sum()
media = litros[normal].mean()
dias["litros"] = [l if n else media for l, n in zip(litros, normal)]
pedido = round(dias["litros"].mean() * 7)
print("Días raros:", encontrados)
print("Leche para la semana:", pedido, "litros")`,
      ],
      pruebas: [
        ['encontrados != 0', 'No encuentra ningún día raro: con `&` pide días que gasten muy poco **y** muchísimo a la vez. Es "o": `|`.'],
        ['encontrados == 2', '`encontrados` tendría que valer 2: el día 6 (4300 litros) y el 13 (4 litros).'],
        ["dias.shape[0] == 14 and dias['litros'].isna().sum() == 0", 'En `dias` tienen que seguir los 14 días, y sin huecos: los raros se rellenan con la media.'],
        ['pedido != 607', 'Ya encuentra los días raros, pero los rellena con una media que se calculó **antes** de quitarlos: 345 litros. Calcula `media` después de poner los huecos, con `dias["litros"].mean()`.'],
        ['pedido == 306', '`pedido` tendría que valer 306: la media de los 12 días normales (unos 43,7 litros), por 7.'],
      ],
      pistas: [
        'Lee la condición de `raro` en voz alta, con el "y" incluido. ¿Hay algún día que la cumpla? Después, sigue la variable `media`: ¿en qué momento se calcula, y qué datos había entonces en la tabla?',
        'Uno: cambia el `&` por `|`. Dos: baja la línea de `media` hasta justo después del `dias.loc[…] = np.nan`, y calcúlala con `dias["litros"].mean()`, que se salta los huecos.',
      ],
      explicacion: [
        ['raro = (litros < q1 - 1.5 * iqr) | (litros > q3 + 1.5 * iqr)', 'Con `|` basta con cumplir una. Ahora salen el día de 4300 y el de 4.'],
        ['dias.loc[raro, "litros"] = np.nan', 'Primero, fuera los datos malos.'],
        ['media = dias["litros"].mean()', 'Y **después**, la media. `mean()` se salta los huecos, así que solo cuentan los 12 días normales.'],
      ],
      errores: [
        'Arreglar solo el `&`: el pedido baja de 2.414 a 607 litros. Parece que has acertado, pero sigue siendo **el doble** de lo que gastan. Lo que sobra, en leche, se tira.',
        'Pensar que el orden da igual: la media contaminada (345 litros) entra otra vez en la tabla por los huecos que acabas de abrir. Primero se limpia y luego se calcula.',
        'No preguntar qué pasó. El 4300 es casi seguro un 43,00 sin la coma, pero el 4 podría ser un día que abrieron una hora. Si cierran más días, el pedido tiene que bajar.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Tu restaurante cobra el menú a **13,50 €**. El dueño ha copiado los precios de seis competidores de sus webs y quiere un programa que le diga si va caro o barato. (Datos inventados.)',
      enunciado: 'Hay **dos** errores. El primero da un mensaje: Can Roc no publica su precio. Cuando lo arregles, mira la media: ¿qué menú cuesta eso?\nCorrígelo para que `euros` sea el precio en euros, con sus decimales. Can Roc **se queda** en la tabla, con un hueco (`np.nan`).',
      codigoConError: `import pandas as pd
import numpy as np
import re

nuestro = 13.5
carta = pd.DataFrame({
    "local": ["La Parra", "Casa Lola", "El Faro", "Can Roc", "Bistró 8", "Mar y Sal"],
    "precio": ["12.50 €", "Desde 9.90 €", "14.00€", None, "11.80 € IVA incluido", "13.20 euros"]
})

carta["euros"] = [float(re.sub(r"[^0-9]", "", t)) for t in carta["precio"]]

media = round(carta["euros"].mean(), 2)
mas_caros = (carta["euros"] > nuestro).sum()
con_precio = carta["euros"].count()

print("Precio medio:", media, "€")
print("Más caros que nosotros:", mas_caros, "de", con_precio)`,
      solucion: `import pandas as pd
import numpy as np
import re

nuestro = 13.5
carta = pd.DataFrame({
    "local": ["La Parra", "Casa Lola", "El Faro", "Can Roc", "Bistró 8", "Mar y Sal"],
    "precio": ["12.50 €", "Desde 9.90 €", "14.00€", None, "11.80 € IVA incluido", "13.20 euros"]
})

carta["euros"] = [np.nan if pd.isna(t) else float(re.sub(r"[^0-9.]", "", t)) for t in carta["precio"]]

media = round(carta["euros"].mean(), 2)
mas_caros = (carta["euros"] > nuestro).sum()
con_precio = carta["euros"].count()

print("Precio medio:", media, "€")
print("Más caros que nosotros:", mas_caros, "de", con_precio)`,
      salida: `Precio medio: 12.28 €
Más caros que nosotros: 1 de 5`,
      tambienValen: [
        `import pandas as pd
import numpy as np
import re

nuestro = 13.5
carta = pd.DataFrame({
    "local": ["La Parra", "Casa Lola", "El Faro", "Can Roc", "Bistró 8", "Mar y Sal"],
    "precio": ["12.50 €", "Desde 9.90 €", "14.00€", None, "11.80 € IVA incluido", "13.20 euros"]
})
def a_euros(texto):
    if pd.isna(texto):
        return np.nan
    return float(re.findall(r"[0-9.]+", texto)[0])
carta["euros"] = [a_euros(t) for t in carta["precio"]]
media = round(carta["euros"].mean(), 2)
mas_caros = (carta["euros"] > nuestro).sum()
con_precio = carta["euros"].count()
print("Precio medio:", media, "€")
print("Más caros que nosotros:", mas_caros, "de", con_precio)`,
      ],
      pruebas: [
        ['carta.shape[0] == 6', 'En `carta` tienen que seguir los 6 restaurantes. Can Roc se queda, con un hueco en `euros`.'],
        ["not (carta['euros'] == 0).any()", 'Can Roc sale con un menú de 0 €, y así baja la media. No es gratis: **no se sabe**. Pon `np.nan`.'],
        ["carta['euros'].max() < 100", 'Ningún menú cuesta 1.250 €. El patrón `[^0-9]` borra también el **punto** de los decimales. Deja que se quede: `[^0-9.]`.'],
        ["[round(float(v), 2) for v in carta['euros'].dropna()] == [12.5, 9.9, 14, 11.8, 13.2]", '`euros` tendría que ser 12.5, 9.9, 14.0, un hueco, 11.8 y 13.2.'],
        ['media == 12.28 and mas_caros == 1 and con_precio == 5', '`media` tendría que valer 12.28, `mas_caros`, 1 y `con_precio`, 5.'],
      ],
      pistas: [
        'El mensaje habla de Can Roc: `re.sub` necesita un texto y ahí no hay ninguno. ¿Cómo se pregunta si **un** dato es un hueco? Para el segundo, coge "12.50 €" y tacha todo lo que no sea una cifra. ¿Qué te queda?',
        'Uno: `[np.nan if pd.isna(t) else float(…) for t in carta["precio"]]`. Dos: mete el punto dentro de los corchetes, `r"[^0-9.]"`, para que no se borre.',
      ],
      explicacion: [
        ['carta["euros"] = [np.nan if pd.isna(t) else float(re.sub(r"[^0-9.]", "", t)) for t in carta["precio"]]', 'Dos arreglos en una línea. Si no hay texto, un hueco. Si lo hay, se borra todo menos las cifras **y el punto**.'],
        ['media = round(carta["euros"].mean(), 2)', 'Se salta el hueco: es la media de los 5 que publican el precio.'],
        ['con_precio = carta["euros"].count()', '`count()` cuenta los que tienen dato. Decir "1 de 5" es más honesto que "1 de 6".'],
      ],
      errores: [
        'Arreglar solo el mensaje: el programa funciona y dice que la competencia cobra **1.228 € de media** y que los cinco son más caros. Si nadie mira el número, el dueño sube el precio.',
        'Leer bien el resultado: solo 1 de 5 es más caro que tú, y la media es 12,28 €. Vas **por encima**. No obliga a bajar: tendrás que explicar por qué vales más.',
        'Comparar peras con manzanas: "Desde 9.90 €" es el menú más barato de Casa Lola, no el normal. Al limpiar el texto se ha perdido ese "desde", y era importante.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Recursos Humanos quiere pagar a cada empleado un curso de Coursera que se pueda acabar **en 3 meses**. Alguien ha hecho la media: "Duran 4,5 meses. No da tiempo, lo **cancelamos**". Tú tienes la duración de más de mil cursos, escrita de 36 maneras distintas.',
      enunciado: 'En `duration` hay textos como `" 1 - 4 Weeks"`, `" 24 meses."` o `" 1.5 – 3 years"`. `cursos` ya está sin repetidos.\n• Crea `a_meses(texto)`, que **devuelva** la duración en meses:\n   – Un hueco, o un texto con `/wk` (son horas **por semana**, no una duración): `np.nan`.\n   – Con `hours`: `0.1`.\n   – En los demás, la **media** de los números que salgan: `" 3 - 6 Months"` es 4.5. Con `weeks`, entre 4. Con `year`, por 12.\n• Crea la columna `meses` con esa función.\n• Guarda en `media` la de `meses`, con un decimal, y en `alto`, el límite alto de la regla del IQR.\n• Guarda en `largos` los cursos que pasan de `alto`, y en `tipos`, cuántos hay de cada `certificatetype`. Muéstralo.\n• Guarda en `normales` los que tienen dato y **no** pasan de `alto`, y en `pct_caben`, qué porcentaje de ellos dura 3 meses o menos, con un decimal.\n• Dibuja el **diagrama de caja** de `meses` de todos los cursos, con `y=`. Eje de la izquierda: `Meses`. El título, el que tú quieras.\nPara sacar los números, con decimales o sin ellos: `re.findall(r"\\d+\\.?\\d*", texto)`. Es "cifras, quizá un punto, y quizá más cifras".',
      archivos: ['coursera.csv'],
      codigoInicial: `import pandas as pd
import numpy as np
import re
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv").drop_duplicates()
`,
      salida: `Duración media: 4.5 meses
Atípicos a partir de 8.25 meses
certificatetype
Degree                     58
University Certificate     19
Graduate Certificate       18
Postgraduate Diploma        3
Name: count, dtype: int64
Sin ellos, duran 3 meses o menos: 54.0 %`,
      solucion: `import pandas as pd
import numpy as np
import re
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv").drop_duplicates()

def a_meses(texto):
    """La duración en meses: ' 1 - 4 Weeks' → 0.625."""
    if pd.isna(texto) or "/wk" in texto:
        return np.nan
    texto = texto.lower()
    if "hours" in texto:
        return 0.1
    numeros = [float(n) for n in re.findall(r"\\d+\\.?\\d*", texto)]
    valor = sum(numeros) / len(numeros)
    if "weeks" in texto:
        return valor / 4
    if "year" in texto:
        return valor * 12
    return valor

cursos["meses"] = [a_meses(t) for t in cursos["duration"]]
media = round(cursos["meses"].mean(), 1)
print("Duración media:", media, "meses")

q1 = cursos["meses"].quantile(0.25)
q3 = cursos["meses"].quantile(0.75)
alto = q3 + 1.5 * (q3 - q1)
print("Atípicos a partir de", alto, "meses")

largos = cursos[cursos["meses"] > alto]
tipos = largos["certificatetype"].value_counts()
print(tipos)

normales = cursos[cursos["meses"] <= alto]
pct_caben = round((normales["meses"] <= 3).mean() * 100, 1)
print("Sin ellos, duran 3 meses o menos:", pct_caben, "%")

plt.figure(figsize=(5, 4))
sns.boxplot(data=cursos, y="meses")
plt.title("Los largos son títulos universitarios")
plt.ylabel("Meses")
plt.show()`,
      grafico: { tituloLibre: true },
      tambienValen: [
        `import pandas as pd
import numpy as np
import re
import matplotlib.pyplot as plt
import seaborn as sns

cursos = pd.read_csv("coursera.csv").drop_duplicates()
def a_meses(texto):
    if pd.isna(texto):
        return np.nan
    if "/wk" in texto:
        return np.nan
    if "Hours" in texto:
        return 0.1
    numeros = re.findall(r"[0-9]+[.]?[0-9]*", texto)
    valor = np.mean([float(n) for n in numeros])
    if "Weeks" in texto:
        valor = valor / 4
    elif "ear" in texto:
        valor = valor * 12
    return float(valor)
cursos["meses"] = cursos["duration"].apply(a_meses)
media = round(cursos.meses.mean(), 1)
print(f"Duración media: {media} meses")
q1, q3 = cursos["meses"].quantile(0.25), cursos["meses"].quantile(0.75)
iqr = q3 - q1
alto = q3 + iqr * 1.5
print(f"Atípicos a partir de {alto} meses")
largos = cursos[cursos.meses > alto]
tipos = largos.certificatetype.value_counts()
print(tipos)
normales = cursos[cursos["meses"].notnull()]
normales = normales[normales["meses"] <= alto]
pct_caben = round(len(normales[normales["meses"] <= 3]) / len(normales) * 100, 1)
print(f"Sin ellos, duran 3 meses o menos: {pct_caben} %")
plt.boxplot(cursos["meses"].dropna())
plt.title("Meses por curso")
plt.ylabel("Meses")
plt.show()`,
      ],
      pruebas: [
        ["str(a_meses(' 3 - 6 Months')) == '4.5'", 'Con `" 3 - 6 Months"`, `a_meses` tendría que dar 4.5: la media de los dos números.'],
        ["str(a_meses(' 24 meses.')) == '24.0'", 'Con `" 24 meses."`, tendría que dar 24.0: si hay un solo número, la media es ese número.'],
        ["a_meses(' 1 - 4 Weeks') != 2.5", 'A las semanas les falta dividir entre 4. En los datos pone `Weeks`, con mayúscula: pásalo antes a minúsculas con `.lower()`.'],
        ["a_meses(' 1 - 4 Weeks') == 0.625", 'Con `" 1 - 4 Weeks"`, tendría que dar 0.625: la media es 2.5 semanas, entre 4.'],
        ["a_meses(' 2 years') == 24 and a_meses(' 1 - 4 Years') == 30 and a_meses(' 1 year') == 12", 'Los años van por 12: `" 2 years"` son 24, `" 1 - 4 Years"`, 30 y `" 1 year"`, 12. Busca `year` con el texto ya en minúsculas, y te valen los tres.'],
        ["a_meses(' 1.5 – 3 years') == 27", 'Con `" 1.5 – 3 years"`, tendría que dar 27. Si te sale otro número, el 1.5 se está partiendo en 1 y 5: usa el patrón del enunciado.'],
        ["a_meses(' Less Than 2 Hours') == 0.1", 'Con `" Less Than 2 Hours"`, tendría que dar 0.1.'],
        ["pd.isna(a_meses(' 15+ hours of study/wk per course'))", '`" 15+ hours of study/wk per course"` son horas por semana: no dice cuánto dura, así que va un hueco. Pregunta por `/wk` **antes** que por `hours`.'],
        ["pd.isna(a_meses(np.nan))", 'Con un hueco, `a_meses` tiene que devolver `np.nan`. Pregúntalo lo primero: `if pd.isna(texto):`.'],
        ["cursos['meses'].isna().sum() == 14", 'En `meses` tendría que haber 14 huecos. No los rellenes: esos cursos no dicen cuánto duran.'],
        ['media == 4.5', '`media` tendría que valer 4.5.'],
        ['float(alto) == 8.25', '`alto` tendría que valer 8.25: Q3 más 1.5 veces el IQR.'],
        ['largos.shape[0] == 98 and int(tipos.iloc[0]) == 58', '`largos` tendría que tener 98 cursos, y `tipos`, decir de qué `certificatetype` son: 58 grados (`Degree`) y tres tipos más.'],
        ['normales.shape[0] != 1031', 'En `normales` se han colado los 14 cursos sin dato. Un hueco no cumple `meses <= alto`, pero tampoco `meses > alto`: usa la primera condición.'],
        ['normales.shape[0] == 1017', '`normales` tendría que tener 1017 cursos: los que tienen `meses` menor o igual que `alto`.'],
        ['pct_caben == 54.0', '`pct_caben` tendría que valer 54.0: de los `normales`, qué parte tiene 3 `meses` o menos.'],
      ],
      pistas: [
        'Escribe la función poco a poco, probándola con un solo texto cada vez: `print(a_meses(" 3 - 6 Months"))`. Empieza por los casos que acaban pronto (hueco, `/wk`, horas) y deja para el final los que hacen cuentas.',
        'Después de los `if` que acaban pronto: `numeros = [float(n) for n in re.findall(r"\\d+\\.?\\d*", texto)]` y `valor = sum(numeros) / len(numeros)`. Con `if "weeks" in texto:` devuelves `valor / 4`; con `year`, `valor * 12`. El resto es la regla del IQR y `(normales["meses"] <= 3).mean() * 100`.',
      ],
      explicacion: [
        ['    if pd.isna(texto) or "/wk" in texto:', 'El orden cuenta: con un hueco, `"/wk" in texto` daría error, pero Python ya no lo mira si lo primero es verdad.'],
        ['    numeros = [float(n) for n in re.findall(r"\\d+\\.?\\d*", texto)]', 'Una lista con uno o dos números. Da igual si en medio hay un guion, una "a" o un "to".'],
        ['tipos = largos["certificatetype"].value_counts()', 'Quiénes son los atípicos: grados y títulos universitarios, **todos**.'],
        ['pct_caben = round((normales["meses"] <= 3).mean() * 100, 1)', 'La pregunta de verdad no era la media, sino cuántos caben en 3 meses.'],
      ],
      errores: [
        'Cancelar: el **54 %** de los cursos normales cabe en 3 meses. Son unos 550 para elegir. La media de 4,5 la suben 98 títulos universitarios, que duran hasta seis años y nadie pensaba pagar.',
        'Tratar los 98 como errores: no lo son. Son **otro producto** metido en la misma tabla, igual que las empresas de la frutería.',
        'Fiarte del resultado sin mirar los extremos. En el catálogo hay un grado que pone "15+ hours of study/wk": sin su `if`, saldría como un título universitario de 3 días.',
        'Prometer que se acaban en 3 meses: es lo que dice la plataforma, para alguien con unas horas libres cada semana. Pregunta antes cuántas va a dar la empresa.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una clínica veterinaria pone el tratamiento contra las garrapatas a sus 124 animales. Un frasco cuesta 18 € y sirve para **50 kilos** de animal. El programa ha leído los pesos y propone comprar **472 frascos: 8.496 €**. (Datos inventados.)',
      enunciado: 'En `peso` hay textos como `"12.5 kg"`, `"4.8kg"`, `"9.1"`, `"4200 g"` o `"?"`. Los que llevan ` g` están en **gramos**.\n• Crea `a_kilos(texto)`, que **devuelva** el peso en kilos. Si en el texto no hay ninguna cifra, `np.nan`.\n• Crea la columna `kilos` y guarda en `sin_pesar` cuántos huecos tiene.\n• Guarda en `perros` los kilos de los perros, y en `gigantes`, cuántos pasan del límite alto de la regla del IQR. **No los toques**: son un mastín y un san bernardo.\n• Rellena cada hueco con la mediana **de su especie**.\n• Guarda en `total` los kilos de todos, sin decimales, y en `frascos`, los que hay que comprar: `math.ceil` redondea hacia arriba.\nMuéstralo como en la salida.',
      archivos: ['mascotas.csv'],
      codigoInicial: `import pandas as pd
import numpy as np
import re
import math

mascotas = pd.read_csv("mascotas.csv")
`,
      salida: `Sin pesar: 9
Perros gigantes: 2
Perro sin pesar → 18.9 kg
Gato sin pesar → 4.6 kg
Kilos en total: 1591
Frascos: 32 → 576 €`,
      solucion: `import pandas as pd
import numpy as np
import re
import math

mascotas = pd.read_csv("mascotas.csv")

def a_kilos(texto):
    """El peso en kilos: '4200 g' → 4.2. Si no hay cifras, un hueco."""
    numero = re.sub(r"[^0-9.]", "", texto)
    if numero == "":
        return np.nan
    if " g" in texto:
        return float(numero) / 1000
    return float(numero)

mascotas["kilos"] = [a_kilos(t) for t in mascotas["peso"]]
sin_pesar = mascotas["kilos"].isna().sum()
print("Sin pesar:", sin_pesar)

perros = mascotas[mascotas["especie"] == "Perro"]["kilos"]
q1 = perros.quantile(0.25)
q3 = perros.quantile(0.75)
gigantes = (perros > q3 + 1.5 * (q3 - q1)).sum()
print("Perros gigantes:", gigantes)

for especie in ["Perro", "Gato"]:
    mediana = mascotas[mascotas["especie"] == especie]["kilos"].median()
    mascotas.loc[(mascotas["especie"] == especie) & (mascotas["kilos"].isna()), "kilos"] = mediana
    print(especie, "sin pesar →", mediana, "kg")

total = round(mascotas["kilos"].sum())
frascos = math.ceil(total / 50)
print("Kilos en total:", total)
print("Frascos:", frascos, "→", frascos * 18, "€")`,
      tambienValen: [
        `import pandas as pd
import numpy as np
import re
import math

mascotas = pd.read_csv("mascotas.csv")
def a_kilos(texto):
    numeros = re.findall(r"[0-9.]+", texto)
    if len(numeros) == 0:
        return np.nan
    kilos = float(numeros[0])
    if texto.endswith(" g"):
        kilos = kilos / 1000
    return kilos
mascotas["kilos"] = mascotas["peso"].apply(a_kilos)
sin_pesar = mascotas.kilos.isnull().sum()
print(f"Sin pesar: {sin_pesar}")
perros = mascotas.loc[mascotas.especie == "Perro", "kilos"]
iqr = perros.quantile(0.75) - perros.quantile(0.25)
gigantes = len(perros[perros > perros.quantile(0.75) + 1.5 * iqr])
print(f"Perros gigantes: {gigantes}")
medianas = mascotas.groupby("especie")["kilos"].median()
mascotas["kilos"] = [medianas[e] if pd.isna(k) else k for e, k in zip(mascotas["especie"], mascotas["kilos"])]
for e in ["Perro", "Gato"]:
    print(f"{e} sin pesar → {medianas[e]} kg")
total = int(round(sum(mascotas["kilos"]), 0))
frascos = math.ceil(total / 50)
print(f"Kilos en total: {total}")
print(f"Frascos: {frascos} → {frascos * 18} €")`,
      ],
      pruebas: [
        ["a_kilos('12.5 kg') != 125", 'Con `"12.5 kg"` sale 125: el patrón está borrando el punto. Es `[^0-9.]`, con el punto dentro.'],
        ["a_kilos('12.5 kg') != 0.0125", 'Con `"12.5 kg"` sale 0.0125: lo estás tratando como gramos. La `g` también está en `kg`: busca `" g"`, con el espacio delante.'],
        ["a_kilos('12.5 kg') == 12.5 and a_kilos('4.8kg') == 4.8 and a_kilos('8.0 kilos') == 8 and a_kilos('9.1') == 9.1", '`a_kilos` tendría que dar 12.5 con `"12.5 kg"`, 4.8 con `"4.8kg"`, 8.0 con `"8.0 kilos"` y 9.1 con `"9.1"`.'],
        ["a_kilos('4200 g') != 4200", 'Con `"4200 g"` sale un gato de 4.200 kilos. Si el texto lleva `" g"`, divide entre 1000.'],
        ["a_kilos('4200 g') == 4.2", 'Con `"4200 g"`, `a_kilos` tendría que dar 4.2.'],
        ["pd.isna(a_kilos('?')) and pd.isna(a_kilos('no se deja'))", 'Con `"?"` y `"no se deja"`, `a_kilos` tiene que devolver `np.nan`: al borrar lo que no es una cifra, no queda nada (`""`).'],
        ['mascotas.shape[0] == 124', 'En `mascotas` tienen que seguir los 124 animales: todos necesitan el tratamiento.'],
        ['sin_pesar == 9', '`sin_pesar` tendría que valer 9. Cuéntalos **antes** de rellenar.'],
        ['gigantes == 2', '`gigantes` tendría que valer 2: los perros que pasan de Q3 más 1.5 veces el IQR. Calcula los cuartiles solo con los perros, sin los gatos.'],
        ["mascotas['kilos'].isna().sum() == 0", 'Todavía quedan huecos en `kilos`.'],
        ["mascotas['kilos'].max() == 72.5", 'El peso máximo tendría que ser 72.5: los dos perros gigantes existen de verdad y también necesitan su tratamiento.'],
        ["round(float(mascotas[mascotas['peso'] == '?']['kilos'].max()), 1) != round(float(mascotas[mascotas['peso'] == '?']['kilos'].min()), 1)", 'Has puesto el mismo peso a perros y a gatos. Calcula una mediana por especie, como con los coches.'],
        ['round(float(total)) == 1591', '`total` tendría que valer 1591: la suma de `kilos`, ya sin huecos y con los gramos convertidos.'],
        ['frascos == 32', '`frascos` tendría que valer 32: `math.ceil(total / 50)`. Con `round` te podrías quedar corto.'],
      ],
      pistas: [
        'Todo ha salido ya en este tema: la función es como la de los menús, más un `if` para los gramos; los gigantes son la regla del IQR, y rellenar por especie es lo de los coches. Ve paso a paso y mira la tabla después de cada uno.',
        'La función: `numero = re.sub(r"[^0-9.]", "", texto)`, `if numero == "":` devuelve `np.nan`, y `if " g" in texto:`, `float(numero) / 1000`. Rellenar: `mascotas.loc[(mascotas["especie"] == especie) & (mascotas["kilos"].isna()), "kilos"] = mediana`.',
      ],
      explicacion: [
        ['    if numero == "":', '`"?"` y `"no se deja"` se quedan en un texto vacío. Hay que preguntarlo antes del `float`, que daría error.'],
        ['    if " g" in texto:', 'Con el espacio delante no se confunde con `kg`. Es un atípico que se **corrige**, porque sabes qué ha pasado.'],
        ['gigantes = (perros > q3 + 1.5 * (q3 - q1)).sum()', 'La regla los señala, los miras y se quedan: son dos perros enormes, no dos errores.'],
        ['    mascotas.loc[(mascotas["especie"] == especie) & (mascotas["kilos"].isna()), "kilos"] = mediana', 'Un gato sin pesar pesa como un gato normal, no como la media de la clínica.'],
        ['frascos = math.ceil(total / 50)', 'No se compra medio frasco: siempre hacia arriba.'],
      ],
      errores: [
        'Comprar los 472 frascos: hacen falta **32, 576 €**. Cinco gatos apuntados en gramos pesaban, para el programa, más que todos los demás animales juntos.',
        'Borrar lo raro y los huecos: saldrían menos frascos y parecería un ahorro, pero 14 animales se quedarían sin tratar. Y sin los dos gigantes, faltarían casi 140 kilos.',
        'Usar esos pesos para la **dosis** de cada animal. La mediana vale para saber cuánto comprar entre todos. Para pinchar a un perro concreto, se le pesa.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '**Contar huecos**: `df.isna().sum()`, y en porcentaje, `df.isna().mean() * 100`. Los disfrazados (`"?"`, `"-"`), con `unique()`.',
      '**Quitar el disfraz**: `df["x"] = df["x"].replace(["?", "-"], np.nan)`.',
      '**Rellenar**: número → mediana (o media, si no hay raros); categoría → moda; texto único → buscarlo. Mejor, por grupos.',
      'Marca lo que rellenas: `df["estimado"] = df["x"].isna()`, **antes** del `fillna`.',
      '**Atípicos**: menos de `q1 - 1.5 * iqr` **o** más de `q3 + 1.5 * iqr`. Se juntan con `|`.',
      'Mira quiénes son y decide: **corregir** (gramos por kilos), **quitar** (imposible) o **dejar** (raro, pero real).',
      '**Orden**: primero, lo imposible a hueco; después, la media o la mediana; y al final, rellenar.',
      '**Texto**: `re.sub(r"[^0-9.]", "", t)` deja cifras y punto. `re.findall(r"[0-9]+", t)` da la lista de números.',
    ],
    codigo: `import pandas as pd
import numpy as np
import re

df = pd.DataFrame({
    "zona": ["Norte", "Norte", "Norte", "Sur", "Sur", "Sur", "Sur"],
    "precio": ["10.5 €", "?", "11 euros", "20 €", "2100", "22 €", None]
})

# 1. De texto a número: si no hay cifras, un hueco
def a_numero(t):
    if pd.isna(t):
        return np.nan
    cifras = re.sub(r"[^0-9.]", "", t)
    return float(cifras) if cifras != "" else np.nan

df["euros"] = [a_numero(t) for t in df["precio"]]
print((df.isna().mean() * 100).round(1))

# 2. Atípicos: la regla del IQR
q1, q3 = df["euros"].quantile(0.25), df["euros"].quantile(0.75)
iqr = q3 - q1
raro = (df["euros"] < q1 - 1.5 * iqr) | (df["euros"] > q3 + 1.5 * iqr)
print(df[raro])
df.loc[raro, "euros"] = np.nan      # este era imposible

# 3. Marcar y rellenar con la mediana de su zona
df["estimado"] = df["euros"].isna()
for zona in df["zona"].unique():
    mediana = df[df["zona"] == zona]["euros"].median()
    df.loc[(df["zona"] == zona) & (df["euros"].isna()), "euros"] = mediana
print(df)`,
  },

  test: [
    {
      pregunta: 'Cargas una encuesta. `isna().sum()` dice que en `edad` no falta nada, pero `dtypes` dice que la columna es de **texto**. ¿Qué haces primero?',
      codigo: true,
      opciones: [
        'encuesta["edad"].unique()',
        'encuesta["edad"].fillna(0)',
        'encuesta["edad"].mean()',
        'encuesta = encuesta.dropna()',
      ],
      correcta: 0,
      explicacion: 'Si las edades son texto, es que **algo** dentro no es un número: un `"?"`, un `"-"`, un `"treinta"`. Con `unique()` lo ves. `fillna` y `dropna` no harían nada, porque pandas cree que no hay huecos, y la media de un texto da error.',
    },
    {
      pregunta: 'En los tiempos de espera de un banco, Q1 es **20** minutos y Q3, **30**. Según la regla del IQR, ¿cuál de estos clientes es atípico?',
      opciones: [
        'El que esperó 48 minutos',
        'El que esperó 44 minutos',
        'El que esperó 32 minutos',
        'El que esperó 6 minutos',
      ],
      correcta: 0,
      explicacion: 'El IQR es 10, y una vez y media, 15. Los límites son 20 − 15 = **5** y 30 + 15 = **45**. Solo se sale el de 48. El de 32 está fuera de la caja, pero dentro de los bigotes: eso es normal.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `import re

anuncio = "Oferta: 19.95 €/mes"
print(re.sub(r"[^0-9.]", "", anuncio))`,
      opciones: [
        '`19.95`',
        '`1995`',
        '`Oferta:  €/mes`',
        '`["19", "95"]`',
      ],
      correcta: 0,
      explicacion: 'Borra todo lo que **no** sea una cifra ni un punto. Sin el punto dentro de los corchetes saldría `1995`, cien veces más caro. Una lista solo la da `findall`.',
    },
    {
      pregunta: 'Un hospital mide cuántos días se queda cada paciente: 3, 4, 2, 5, 3, 4 y **61**. El de 61 es real: tuvo complicaciones. Te piden "lo que se queda un paciente normal". ¿Qué haces?',
      opciones: [
        'Lo dejo en los datos, doy la mediana (4 días) y menciono el caso aparte',
        'Lo borro: la regla del IQR lo marca como atípico',
        'Lo cambio por la media de los demás',
        'Doy la media de todos, 11,7 días, que para eso están los datos',
      ],
      correcta: 0,
      explicacion: 'Pasó de verdad, así que ni se borra ni se maquilla: ese paciente ocupó una cama dos meses, y el hospital tiene que contar con ello. Pero la media, 11,7, no describe a **nadie**. La mediana resiste, y el caso raro se cuenta aparte.',
    },
    {
      pregunta: 'En una tienda de ropa faltan 8 tallas de 600. ¿Qué línea rellena los huecos con la talla más vendida?',
      codigo: true,
      opciones: [
        'ropa["talla"] = ropa["talla"].fillna(ropa["talla"].mode()[0])',
        'ropa["talla"] = ropa["talla"].fillna(ropa["talla"].median())',
        'ropa["talla"] = ropa["talla"].fillna("mode")',
        'ropa["talla"].fillna(ropa["talla"].mode()[0])',
      ],
      correcta: 0,
      explicacion: 'La talla es una categoría: se rellena con la **moda**, y el `[0]` coge la primera de la lista que da `mode()`. No hay mediana de unos textos. `"mode"` entre comillas pondría esa palabra. Y la última hace la cuenta, pero **no la guarda**: le falta el `ropa["talla"] =`.',
    },
  ],
};
