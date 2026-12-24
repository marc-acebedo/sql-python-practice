// Tema PY-24 · EDA: series temporales
// `grafico` funciona como en py-15.js; en un eje de fechas, el corrector lee fechas, no marcas.
// Todos los datos son inventados (py notas/hacer_datos_py24.py).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas', 'numpy', 'matplotlib'],

  paraQue: 'Un hotel de playa vende en octubre un 35 % menos que en agosto. ¿Ha fallado la campaña o es que se ha acabado el verano? Con ventas, visitas o consumos apuntados día a día, el **orden** importa: cada dato se parece al de ayer y al del mismo mes del año pasado. En este tema aprendes a separar lo que sube de verdad de lo que se repite cada año, a rellenar los días que faltan y a encontrar un día raro que la regla de siempre no ve.',

  explicacion: {
    bullets: [
      'Una **serie temporal** son datos de la misma cosa, apuntados en orden: ventas por día, socios por mes.',
      'Tiene tres piezas. **Tendencia**: hacia dónde va. **Estacionalidad**: lo que se repite cada semana o cada año. **Ruido**: lo que queda, sin patrón.',
      'Lo primero, que la fecha sea una **fecha** y no un texto. Y después, ordenar por ella.',
      'La tendencia se resume con la **pendiente** de una línea recta: cuánto cambia, más o menos, en cada paso.',
      'Un hueco no se rellena con la media: rompe la serie. Se mira a los **vecinos** de antes y de después.',
      'Un día raro se compara con **los días de alrededor**, no con todo el año. Es el IQR **móvil**.',
      'La **media móvil** junta varios días seguidos y borra los picos: se ve el camino.',
      'Formato **ancho**: una columna por año. Formato **largo**: una fila por año. Para agrupar, filtrar y dibujar, mejor el largo.',
    ],
    sintaxis: [
      { codigo: 'df["fecha"] = pd.to_datetime(df["fecha"], format="%d/%m/%Y")', nota: 'De texto a fecha, la columna entera. Los huecos quedan como `NaT` ("sin fecha").' },
      { codigo: 'df["fecha"].dt.month', nota: 'El mes. También `.dt.year`, `.dt.day` y `.dt.dayofweek` (0 es lunes y 6, domingo).' },
      { codigo: 'pendiente, inicio = np.polyfit(tiempo, valores, 1)', nota: 'La línea recta que mejor encaja. Primero el tiempo. El `1` quiere decir "recta".' },
      { codigo: 'df["x"].interpolate()', nota: 'Rellena con una línea entre el dato de antes y el de después. Con `limit_direction="both"`, también los huecos del principio.' },
      { codigo: 'df["x"].ffill()', nota: 'Repite el **último** dato conocido (en inglés, LOCF). `bfill()` pone el **siguiente** (NOCB).' },
      { codigo: 'df["x"].rolling(7).mean()', nota: 'Media móvil: en cada fila, la media de esa y las 6 anteriores.' },
      { codigo: 'df["x"].rolling(7, center=True, min_periods=3).quantile(0.25)', nota: 'El primer cuartil de los 7 días **de alrededor**. En los extremos se conforma con 3.' },
      { codigo: 'pd.melt(df, id_vars=["pais"], value_vars=["2024", "2025"], var_name="anio", value_name="ventas")', nota: 'De ancho a largo: qué columnas se quedan, cuáles se apilan y cómo se llaman las dos nuevas.' },
    ],
    operadoresTitulo: 'Falta un dato: qué pones',
    operadoresColumnas: ['Método', 'Qué hace', 'Cuándo'],
    operadoresTexto: true, // la tabla lleva palabras, no solo código: también se traducen
    operadores: [
      { op: 'interpolate()', significa: 'Una línea recta entre los dos vecinos', ejemplo: 'Cambia poco a poco' },
      { op: 'ffill()', significa: 'Repite el último conocido', ejemplo: 'Vale hasta que cambia' },
      { op: 'bfill()', significa: 'Copia el siguiente. Ojo: ese día **aún no se sabía**', ejemplo: 'Casi nunca' },
      { op: 'fillna(media)', significa: 'El mismo número en todos los huecos: rompe la tendencia', ejemplo: 'En series, no' },
      { op: 'dropna()', significa: 'Quita la fila. La serie se queda con un salto', ejemplo: 'Muy pocos huecos' },
    ],
    ejemplos: [
      {
        titulo: 'De texto a fecha, y lo que se gana',
        codigo: `import pandas as pd
import numpy as np

reservas = pd.DataFrame({
    "entrada": ["15/03/2026", "02/04/2026", "no consta", "28/02/2026"],
    "noches": [2, 5, 3, 1]
})
# Como texto se ordena letra a letra: abril sale antes que marzo
print(sorted(reservas["entrada"]))

# Lo que no es una fecha, a hueco. Y después, convertir
reservas["entrada"] = reservas["entrada"].replace("no consta", np.nan)
reservas["entrada"] = pd.to_datetime(reservas["entrada"], format="%d/%m/%Y")

reservas = reservas.sort_values("entrada")
reservas["mes"] = reservas["entrada"].dt.month
reservas["dia_semana"] = reservas["entrada"].dt.dayofweek
print(reservas)

primera = reservas["entrada"].min()
print("La primera, el", primera.strftime("%d/%m/%Y"))`,
        comentarios: [
          '`to_datetime` hace con la columna entera lo que `strptime` hacía texto a texto. El `format` es el mismo.',
          'Ya se puede ordenar, sacar el mes o restar fechas. La que no consta queda como `NaT`, al final.',
          '`mes` y `dia_semana` salen con `.0` porque en la columna hay un hueco. El 6.0 es domingo: se cuenta desde el lunes, que es el 0.',
          '`strftime` hace el camino contrario: de fecha a texto, con el formato que tú quieras.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `replace`. ¿Qué pasa?',
          respuesta: 'Un **error**: `"no consta"` no es una fecha. Avisa, que es lo mejor que puede hacer.',
        },
      },
      {
        titulo: 'Las tres piezas de una serie',
        codigo: `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from statsmodels.tsa.seasonal import seasonal_decompose

np.random.seed(0)
meses = np.arange(48)

tendencia = 100 + 2 * meses                       # sube 2 cada mes
estacionalidad = 30 * np.sin(2 * np.pi * meses / 12)  # una ola que se repite cada 12
ruido = np.random.normal(0, 5, size=48)           # al azar

ventas = pd.Series(tendencia + estacionalidad + ruido)

# El camino contrario: de la serie a sus piezas
piezas = seasonal_decompose(ventas, period=12)
piezas.plot()
plt.show()`,
        comentarios: [
          'La serie se fabrica **sumando** las tres piezas. En la vida real solo ves la suma, la de arriba.',
          '`seasonal_decompose` la vuelve a separar: `Trend` (tendencia), `Seasonal` (estacionalidad) y `Resid` (ruido).',
          '`period` es cada cuántas filas se repite el dibujo: 12 si son meses, 7 si son días con patrón semanal. Hacen falta al menos **dos vueltas** completas.',
          '`np.sin` dibuja una ola. Solo está para inventar los datos: no hace falta que lo aprendas.',
        ],
        minireto: {
          pregunta: 'Cambia el 5 del ruido por un 60. ¿Qué piezas se siguen viendo?',
          respuesta: 'Arriba ya no se distingue casi nada. La tendencia aún se adivina; la ola del año sale deformada. Con **mucho ruido** hacen falta más datos para fiarse.',
        },
      },
      {
        titulo: 'La tendencia en un número: la pendiente',
        codigo: `import numpy as np
import matplotlib.pyplot as plt

llamadas = np.array([52, 49, 50, 46, 47, 43, 44, 40, 41, 38])
tiempo = np.arange(len(llamadas))      # 0, 1, 2… 9

pendiente, inicio = np.polyfit(tiempo, llamadas, 1)
print("Cambia al mes:", round(pendiente, 2))
print("En % de la media:", round(pendiente / llamadas.mean() * 100, 1))

plt.figure(figsize=(7, 3))
plt.plot(tiempo, llamadas, marker="o", label="Llamadas")
plt.plot(tiempo, inicio + pendiente * tiempo, linestyle="--", label="Tendencia")
plt.xlabel("Mes")
plt.ylabel("Llamadas")
plt.legend()
plt.show()`,
        comentarios: [
          '`polyfit` busca la recta que pasa más cerca de todos los puntos. Da dos números: la **pendiente** y dónde empieza.',
          'Pendiente mayor que 0, sube; menor que 0, baja; cerca de 0, no va a ningún sitio.',
          'Entre la media, sale en porcentaje. Así se comparan series de tamaños distintos: perder 10 no es lo mismo si vendes 50 que si vendes 5.000.',
          'En otros sitios verás `coefficients[0]`: es la misma pendiente, leída por su posición.',
        ],
        minireto: {
          pregunta: 'Cambia el último dato, el 38, por un 60. ¿La tendencia pasa a ser de subida?',
          respuesta: 'No, pero casi se borra: de **−1,47** a **−0,27** al mes. Un solo dato raro en una **punta** tira mucho de la recta. Mira el gráfico antes de creerte el número.',
        },
      },
      {
        titulo: '¿Con qué comparas septiembre?',
        codigo: `import pandas as pd

helados = pd.DataFrame({
    "anio": [2024] * 12 + [2025] * 12,
    "mes": list(range(1, 13)) * 2,
    "ventas": [12, 14, 20, 28, 41, 58, 75, 78, 50, 30, 16, 13,
               13, 15, 22, 31, 45, 63, 82, 85, 55, 33, 18, 14]
})

def ventas_de(anio, mes):
    fila = helados[(helados["anio"] == anio) & (helados["mes"] == mes)]
    return fila["ventas"].values[0]

septiembre = ventas_de(2025, 9)
print("Frente a agosto:", round((septiembre / ventas_de(2025, 8) - 1) * 100), "%")
print("Frente a septiembre de 2024:", round((septiembre / ventas_de(2024, 9) - 1) * 100), "%")

# El dibujo que se repite: la media de cada mes
print(helados.groupby("mes")["ventas"].mean().to_dict())`,
        comentarios: [
          'El mismo septiembre es un −35 % o un +10 %, según con qué lo compares.',
          'Con estacionalidad, compara con **el mismo mes del año anterior**. Agosto y septiembre no juegan en la misma liga.',
          'Agrupar por mes enseña el patrón: en agosto se vende seis veces más que en enero, todos los años.',
        ],
        minireto: {
          pregunta: 'Compara enero de 2025 con diciembre de 2024 y con enero de 2024. ¿Qué dice cada cuenta?',
          respuesta: 'Frente a diciembre, un **0 %**: parece parado. Frente a enero de 2024, un **+8 %**: el negocio crece.',
        },
      },
      {
        titulo: 'Rellenar huecos: cuatro formas y cuatro resultados',
        codigo: `import pandas as pd

# La altura de una planta, en cm. Dos semanas sin medir, y la última
planta = pd.DataFrame({"altura": [10, 12, None, None, 18, 20, None]})

planta["media"] = planta["altura"].fillna(planta["altura"].mean())
planta["ffill"] = planta["altura"].ffill()
planta["bfill"] = planta["altura"].bfill()
planta["linea"] = planta["altura"].interpolate()
print(planta)`,
        comentarios: [
          'Con la media, la planta mide 20 cm y a la semana siguiente **encoge** a 15.',
          'La línea reparte el camino: de 12 a 18 pasando por 14 y 16. Es lo más creíble en algo que crece poco a poco.',
          '`ffill` copia hacia adelante y `bfill`, hacia atrás. En la última fila, `bfill` no tiene de dónde copiar y deja el hueco.',
          'Ahí `interpolate` tampoco tiene un "después": repite el último. No es una predicción.',
        ],
        minireto: {
          pregunta: 'Pon un `None` también en la primera semana, en lugar del 10. ¿Qué hace `interpolate()`? ¿Y con `limit_direction="both"`?',
          respuesta: 'Sola, lo deja **vacío**: no hay nada antes. Con `limit_direction="both"` pone un 12, el primero que conoce.',
        },
      },
      {
        titulo: 'Un día raro, escondido en la tendencia',
        codigo: `import pandas as pd

ventas = pd.Series([10, 12, 13, 15, 16, 18, 33, 21, 22, 24, 25, 27, 28, 30, 31, 33])

# Global: unos límites para toda la serie
q1 = ventas.quantile(0.25)
q3 = ventas.quantile(0.75)
iqr = q3 - q1
fuera = (ventas < q1 - 1.5 * iqr) | (ventas > q3 + 1.5 * iqr)
print("Global:", list(ventas[fuera].index))

# Móvil: unos límites para cada día, con los 5 de alrededor
ventana = ventas.rolling(5, center=True, min_periods=3)
q1_movil = ventana.quantile(0.25)
q3_movil = ventana.quantile(0.75)
iqr_movil = q3_movil - q1_movil
fuera_movil = (ventas < q1_movil - 1.5 * iqr_movil) | (ventas > q3_movil + 1.5 * iqr_movil)
print("Móvil:", list(ventas[fuera_movil].index))`,
        comentarios: [
          'El 33 del día 6 es un disparate: los de al lado son 18 y 21. Pero al final de la serie 33 es normal, y la regla global **no lo ve**.',
          'La cuenta es la misma que ya conoces. Solo cambia de dónde salen los cuartiles.',
          '`center=True` pone el día en el centro: dos antes y dos después. `min_periods=3` deja calcular en las puntas, donde faltan vecinos.',
          'Al revés también pasa: si la serie sube mucho al final, la regla global marca como raros días que solo son **los últimos**.',
        ],
        minireto: {
          pregunta: 'Cambia el 5 por un 3 en `rolling`. ¿Lo sigue encontrando?',
          respuesta: 'No. Con solo tres datos, el propio 33 estira los cuartiles y se esconde. La ventana tiene que ser **más grande** que lo que buscas.',
        },
      },
      {
        titulo: 'La media móvil: ver el camino',
        codigo: `import pandas as pd
import matplotlib.pyplot as plt

fechas = pd.date_range(start="2026-03-02", periods=28, freq="D")
visitas = pd.Series([40, 42, 41, 44, 60, 95, 80,
                     42, 45, 43, 46, 64, 99, 84,
                     45, 47, 46, 49, 67, 104, 88,
                     47, 50, 48, 52, 70, 108, 93], index=fechas)

suave = visitas.rolling(7).mean()
print(suave.head(8).round(1).to_list())

plt.figure(figsize=(8, 3))
plt.plot(visitas.index, visitas, color="lightgray", marker="o", label="Cada día")
plt.plot(suave.index, suave, color="red", label="Media de 7 días")
plt.xticks(rotation=45)
plt.ylabel("Visitas al museo")
plt.legend()
plt.show()`,
        comentarios: [
          'En gris, los dientes de sierra de los fines de semana. En rojo, lo que hay debajo: el museo crece.',
          'Las 6 primeras salen vacías (`nan`): todavía no hay 7 días que juntar.',
          'La ventana es de **7** porque el patrón es semanal: así cada media lleva un lunes, un martes… y un domingo.',
          '`date_range` crea fechas seguidas. Hay otras formas de suavizar: `ewm(span=7).mean()` da más peso a los días recientes.',
        ],
        minireto: {
          pregunta: 'Cambia el 7 por un 3. ¿Desaparecen los dientes?',
          respuesta: 'No: unas medias caen en fin de semana y otras no, así que la línea sigue subiendo y bajando. La ventana tiene que medir **una vuelta entera** del patrón.',
        },
      },
      {
        titulo: 'De ancho a largo con melt',
        codigo: `import pandas as pd

ancho = pd.DataFrame({
    "tienda": ["Sur", "Norte"],
    "2023": [120, 80],
    "2024": [130, 95],
    "2025": [128, 119]
})
print(ancho)

largo = pd.melt(ancho, id_vars=["tienda"], value_vars=["2023", "2024", "2025"],
                var_name="anio", value_name="ventas")
largo["anio"] = largo["anio"].astype(int)
print(largo)

# Ahora el año es una columna más
print(largo.groupby("anio")["ventas"].sum())`,
        comentarios: [
          'En la ancha, el año está en los **títulos**: no puedes filtrar ni agrupar por él.',
          '`melt` (fundir) apila las columnas de los años en dos: una con el nombre y otra con el valor. Cada fila es una tienda en un año.',
          'Hay 2 tiendas × 3 años: **6 filas**. Es una buena forma de comprobar que ha ido bien.',
          'Los años venían de los títulos, así que son textos. `astype(int)` los pasa a números.',
        ],
        minireto: {
          pregunta: 'Quita `"2024"` de `value_vars`. ¿Dónde acaban esos datos?',
          respuesta: 'En ningún sitio: desaparecen **sin avisar**. Por eso conviene contar las filas.',
        },
      },
    ],
    erroresTipicos: [
      'Convertir la fecha sin `format`. Con `"03/04/2026"`, pandas entiende el 4 de marzo, a la americana, y muchas veces **no avisa**.',
      'Comparar con el mes anterior cuando hay estacionalidad. Mejor con el mismo mes del año pasado.',
      'Interpolar una tabla larga entera: mezcla países o tiendas. Se hace **grupo a grupo**.',
      'Usar `polyfit` con algún hueco. No da error: la pendiente sale `nan`. Rellena antes.',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una cafetería apunta los cafés de cinco días. El último pasó un autobús de turistas. ¿Qué se muestra?',
      codigo: `import pandas as pd

cafes = pd.Series([20, 30, 40, 50, 120])
media = cafes.rolling(3).mean()
print(media.isna().sum(), media[4])`,
      opciones: [
        { texto: '`2 70.0`', porque: 'Los dos primeros días no tienen tres datos que juntar: quedan vacíos. La última ventana es 40, 50 y 120: 210 entre 3, **70**.' },
        { texto: '`0 52.0`', porque: '52 es la media de los **cinco** días. `rolling(3)` solo junta tres: ese día y los dos anteriores.' },
        { texto: '`2 120.0`', porque: 'Los huecos están bien, pero en cada fila va la **media** de su ventana, no el dato del día.' },
        { texto: '`1 85.0`', porque: 'Eso saldría con una ventana de **2**: un hueco al principio y la media de 50 y 120 al final.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un hotel de playa lanzó una campaña de anuncios el **15 de septiembre**. La directora mira las reservas y quiere despedir a la agencia: "En octubre hemos caído un 35 %".\n• **2024** · agosto: 580 · septiembre: 440 · octubre: 360.\n• **2025** · agosto: 640 · septiembre: 485 · octubre: 416.\n¿Qué le dices?',
      opciones: [
        { texto: 'Que de agosto a octubre se cae todos los años. Frente a octubre de 2024 hay un 16 % más, cuando agosto y septiembre crecían un 10 %', porque: 'Con estacionalidad se compara con **el mismo mes** del año anterior. Y como el hotel ya crecía un 10 % antes de la campaña, lo que pudo aportar son esos **6 puntos** de más, no los 16.' },
        { texto: 'Que tiene razón: de 640 a 416 es un 35 % menos', porque: 'La cuenta está bien y la conclusión, no. En 2024, **sin campaña**, la caída fue aún mayor: de 580 a 360, un 38 %. Lo que se acaba es el verano.' },
        { texto: 'Que la campaña ha funcionado: ha traído un 16 % más de reservas', porque: 'Casi. Pero el hotel **ya crecía** un 10 % en agosto y en septiembre. No le puedes dar a la campaña un mérito que venía de antes.' },
        { texto: 'Que con dos años no se puede decir nada', porque: 'Con dos años no hay seguridad, y conviene decirlo. Pero sí se ve que la comparación con agosto está **mal hecha**, y eso ya cambia la decisión.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'El encargado de un espacio de coworking manda un mensaje al grupo: "¡Remontamos! Este mes hemos pasado de **181 a 186** socios". Con esa alegría quiere alquilar otra planta. Tú tienes los nueve últimos meses, desordenados y con la fecha en texto. (Datos inventados.)',
      enunciado: 'Completa los huecos para convertir la fecha, ordenar la serie y calcular la **tendencia**: cuántos socios se ganan o se pierden al mes.',
      plantilla: `import pandas as pd
import numpy as np

socios = pd.DataFrame({
    "mes": ["01/03/2026", "01/08/2025", "01/12/2025", "01/09/2025", "01/02/2026",
            "01/10/2025", "01/01/2026", "01/11/2025", "01/04/2026"],
    "socios": [181, 214, 196, 211, 184, 203, 187, 200, 186]
})

socios["mes"] = pd.[[to_datetime]](socios["mes"], format="[[%d/%m/%Y]]")
socios = socios.sort_values("[[mes]]")

tiempo = np.arange(len(socios))
pendiente, inicio = np.[[polyfit]](tiempo, socios["socios"], [[1]])

print("Del primer mes al último:", socios["socios"].iloc[0], "→", socios["socios"].iloc[-1])
print("Cambio al mes:", round(pendiente, 1))
print("A este ritmo, en un año:", round(pendiente * 12))`,
      solucion: `import pandas as pd
import numpy as np

socios = pd.DataFrame({
    "mes": ["01/03/2026", "01/08/2025", "01/12/2025", "01/09/2025", "01/02/2026",
            "01/10/2025", "01/01/2026", "01/11/2025", "01/04/2026"],
    "socios": [181, 214, 196, 211, 184, 203, 187, 200, 186]
})

socios["mes"] = pd.to_datetime(socios["mes"], format="%d/%m/%Y")
socios = socios.sort_values("mes")

tiempo = np.arange(len(socios))
pendiente, inicio = np.polyfit(tiempo, socios["socios"], 1)

print("Del primer mes al último:", socios["socios"].iloc[0], "→", socios["socios"].iloc[-1])
print("Cambio al mes:", round(pendiente, 1))
print("A este ritmo, en un año:", round(pendiente * 12))`,
      salida: `Del primer mes al último: 214 → 186
Cambio al mes: -4.2
A este ritmo, en un año: -51`,
      pistas: [
        'Van por orden: primero la función que convierte textos en fechas y cómo están escritas (día, mes, año). Después, por qué columna se ordena. Y al final, la que busca una línea recta.',
        '`to_datetime`, `%d/%m/%Y` (con la `Y` mayúscula, porque el año tiene cuatro cifras), `mes`, `polyfit` y un `1`.',
      ],
      explicacion: [
        ['socios["mes"] = pd.to_datetime(socios["mes"], format="%d/%m/%Y")', 'El formato dice qué es cada trozo. Sin él, `"01/03/2026"` se leería como el 3 de enero.'],
        ['socios = socios.sort_values("mes")', 'De agosto a abril. Como texto, `"01/01/2026"` iría antes que `"01/08/2025"`.'],
        ['tiempo = np.arange(len(socios))', 'Numera los meses, de 0 a 8. `polyfit` trabaja con números, no con fechas.'],
        ['pendiente, inicio = np.polyfit(tiempo, socios["socios"], 1)', 'Primero el tiempo y después lo que mides. Se pierden unos **4 socios al mes**.'],
      ],
      errores: [
        'Alquilar otra planta por un mes bueno. Han subido 5 después de perder 33. Una remontada son varios meses seguidos.',
        'Prometer que en un año habrá 51 socios menos. La recta resume lo que **ha pasado**; no sabe si mañana bajas el precio. Vale para dar la alarma, no para firmar un número.',
        'Calcular la pendiente sin ordenar. No da ningún error: sale otra, y es mentira.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Los dueños de una panadería quieren descansar **un día a la semana**. Proponen el martes: "El martes pasado vendimos 150 €, una miseria". Tú sabes que ese martes la calle estaba cortada por obras. (Datos inventados, de 12 semanas.)',
      enunciado: 'En `panaderia_diario.csv` hay una hoja de caja por fila. Algunas no llevan fecha: pone `"sin fecha"`.\n• Convierte `fecha` en una fecha de verdad y guarda en `sin_fecha` cuántas hojas no la tienen. Quítalas de la tabla.\n• Guarda en `por_dia` la venta **media** de cada día de la semana (de 0, lunes, a 6, domingo), redondeada y como entero.\n• Guarda en `cerrar` el **nombre** del día en el que menos se vende y en `pierde`, cuánto se vende ese día de media.\nMuéstralo como en la salida.',
      archivos: ['panaderia_diario.csv'],
      codigoInicial: `import pandas as pd
import numpy as np

ventas = pd.read_csv("panaderia_diario.csv")
nombres = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
`,
      salida: `Hojas sin fecha: 4
{0: 413, 1: 423, 2: 370, 3: 439, 4: 527, 5: 689, 6: 610}
Cerrar el miércoles: 370 € menos a la semana`,
      solucion: `import pandas as pd
import numpy as np

ventas = pd.read_csv("panaderia_diario.csv")
nombres = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]

ventas["fecha"] = ventas["fecha"].replace("sin fecha", np.nan)
ventas["fecha"] = pd.to_datetime(ventas["fecha"], format="%d/%m/%Y")
sin_fecha = ventas["fecha"].isna().sum()
print("Hojas sin fecha:", sin_fecha)
ventas = ventas.dropna()

ventas["dia"] = ventas["fecha"].dt.dayofweek
por_dia = ventas.groupby("dia")["ventas"].mean().round().astype(int)
print(por_dia.to_dict())

cerrar = nombres[por_dia.idxmin()]
pierde = por_dia.min()
print("Cerrar el", cerrar + ":", pierde, "€ menos a la semana")`,
      tambienValen: [
        `import pandas as pd
import numpy as np

ventas = pd.read_csv("panaderia_diario.csv")
nombres = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
sin_fecha = (ventas["fecha"] == "sin fecha").sum()
ventas = ventas[ventas["fecha"] != "sin fecha"]
ventas["fecha"] = pd.to_datetime(ventas["fecha"], dayfirst=True)
print(f"Hojas sin fecha: {sin_fecha}")
ventas["dia"] = [f.weekday() for f in ventas["fecha"]]
por_dia = ventas.groupby("dia")["ventas"].mean().round(0).astype(int)
print(por_dia.to_dict())
orden = por_dia.sort_values()
cerrar, pierde = nombres[orden.index[0]], orden.iloc[0]
print(f"Cerrar el {cerrar}: {pierde} € menos a la semana")`,
        `import pandas as pd
import numpy as np

ventas = pd.read_csv("panaderia_diario.csv")
nombres = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"]
ventas["fecha"] = pd.to_datetime(ventas["fecha"], format="%d/%m/%Y", errors="coerce")
sin_fecha = ventas["fecha"].isna().sum()
ventas = ventas.dropna(subset=["fecha"])
print("Hojas sin fecha:", sin_fecha)
ventas["dia"] = ventas["fecha"].dt.weekday
por_dia = ventas.groupby("dia").ventas.mean().round().astype(int)
print(por_dia.to_dict())
cerrar = nombres[por_dia.idxmin()]
pierde = por_dia[por_dia.idxmin()]
print("Cerrar el " + cerrar + ": " + str(pierde) + " € menos a la semana")`,
      ],
      pruebas: [
        ["'datetime' in str(ventas['fecha'].dtype)", '`fecha` sigue siendo texto. Conviértela y guárdala en la misma columna: `ventas["fecha"] = pd.to_datetime(ventas["fecha"], format="%d/%m/%Y")`.'],
        ["sin_fecha == 4", '`sin_fecha` tendría que valer 4. Cambia `"sin fecha"` por `np.nan`, convierte y cuenta los huecos con `isna().sum()`, **antes** de quitarlos.'],
        ["len(ventas) == 84", 'En `ventas` tendrían que quedar 84 filas: las que tienen fecha. Quita las otras con `dropna()`.'],
        ["len(por_dia) == 7", '`por_dia` tendría que tener 7 datos, uno por día de la semana: agrupa por `ventas["fecha"].dt.dayofweek`.'],
        ["not all(v > 3000 for v in por_dia)", 'Has **sumado** las ventas. Para saber cómo es un miércoles cualquiera, calcula la media.'],
        ["[round(float(v)) for v in por_dia] == [413, 423, 370, 439, 527, 689, 610]", '`por_dia` tendría que ser 413, 423, 370, 439, 527, 689 y 610, de lunes a domingo: `groupby` por el día, `mean()`, `round()` y `astype(int)`.'],
        ["'413.0' not in _con()['_salida']", 'Las medias están bien, pero salen con decimales: `413.0`. `round()` redondea y deja el `.0`; para quitarlo, añade `.astype(int)`.'],
        ["cerrar != 'martes'", 'El martes solo tuvo **un** día malo, el de las obras. De media se vende más que el lunes. Busca el mínimo de `por_dia`.'],
        ["cerrar == 'miércoles'", '`cerrar` tendría que ser `"miércoles"`: el nombre que está en la posición de `por_dia.idxmin()`.'],
        ["round(float(pierde)) == 370", '`pierde` tendría que valer 370: la media más baja, `por_dia.min()`.'],
      ],
      pistas: [
        'Por partes: quita el disfraz a los huecos, convierte la fecha y cuenta los que faltan. Con la fecha buena, pandas ya sabe qué día de la semana es cada una, y eso es una columna por la que agrupar.',
        '`replace("sin fecha", np.nan)`, `pd.to_datetime(…, format="%d/%m/%Y")`, `isna().sum()` y `dropna()`. El día, con `.dt.dayofweek`. El nombre, `nombres[por_dia.idxmin()]`.',
      ],
      explicacion: [
        ['ventas["fecha"] = ventas["fecha"].replace("sin fecha", np.nan)', '`to_datetime` da un error con un texto que no es fecha, y con un hueco no.'],
        ['ventas["dia"] = ventas["fecha"].dt.dayofweek', 'Un número por fila: 0 es lunes. No hace falta mirar ningún calendario.'],
        ['por_dia = ventas.groupby("dia")["ventas"].mean().round().astype(int)', 'La media de los doce lunes, la de los doce martes… Un día malo pesa solo una doceava parte.'],
        ['cerrar = nombres[por_dia.idxmin()]', '`idxmin` da la etiqueta del valor más bajo, un 2, y en la posición 2 de la lista está el miércoles.'],
      ],
      errores: [
        'Cerrar el martes. Se decide por **un** día, y además con una explicación conocida. De media, el martes se vende más que el lunes y que el miércoles.',
        'Decir que cerrar cuesta 370 € a la semana. Es lo que se deja de **vender**; también se ahorra harina, luz y horas. Y algún cliente del miércoles vendrá el jueves.',
        'Tirar las 4 hojas sin contarlo. Son 943 €: no cambian la decisión, pero al contable le interesan.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Una furgoneta de reparto se averió el **día 6**. La garantía cubre hasta los **45.000 km**. El taller se niega a pagar: "En la siguiente lectura que tenéis, la del día 8, ya marca 45.260". Del 5 al 7 nadie apuntó los kilómetros. (Datos inventados.)',
      enunciado: 'En `ruta`, `km` es lo que marca el cuentakilómetros, y `precio`, el del gasóleo: el conductor solo lo escribe **cuando cambia**.\n• Rellena los huecos de cada columna con el método que le toca.\n• Guarda en `km_averia` los kilómetros estimados del día 6 y en `en_garantia`, si son 45.000 o menos (`True` o `False`).\n• Guarda en `gasto` lo que costó el gasóleo de los diez días (litros por precio), y en `por_km`, el gasto entre los kilómetros hechos del día 1 al 10. Los dos, con dos decimales.\nMuéstralo como en la salida.',
      codigoInicial: `import pandas as pd

ruta = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "km": [44120, 44300, 44480, 44660, None, None, None, 45260, 45480, 45650],
    "litros": [40, 0, 35, 0, 50, 0, 45, 0, 38, 0],
    "precio": [1.52, None, None, 1.58, None, None, None, 1.49, None, None]
})
`,
      salida: `   dia       km  litros  precio
0    1  44120.0      40    1.52
1    2  44300.0       0    1.52
2    3  44480.0      35    1.52
3    4  44660.0       0    1.58
4    5  44810.0      50    1.58
5    6  44960.0       0    1.58
6    7  45110.0      45    1.58
7    8  45260.0       0    1.49
8    9  45480.0      38    1.49
9   10  45650.0       0    1.49
Día 6: 44960.0 km · En garantía: True
Gasóleo: 320.72 € · 0.21 € por km`,
      solucion: `import pandas as pd

ruta = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "km": [44120, 44300, 44480, 44660, None, None, None, 45260, 45480, 45650],
    "litros": [40, 0, 35, 0, 50, 0, 45, 0, 38, 0],
    "precio": [1.52, None, None, 1.58, None, None, None, 1.49, None, None]
})

ruta["km"] = ruta["km"].interpolate()
ruta["precio"] = ruta["precio"].ffill()
print(ruta)

km_averia = ruta[ruta["dia"] == 6]["km"].values[0]
en_garantia = km_averia <= 45000
print("Día 6:", km_averia, "km · En garantía:", en_garantia)

gasto = round((ruta["litros"] * ruta["precio"]).sum(), 2)
por_km = round(gasto / (ruta["km"].max() - ruta["km"].min()), 2)
print("Gasóleo:", gasto, "€ ·", por_km, "€ por km")`,
      tambienValen: [
        `import pandas as pd

ruta = pd.DataFrame({
    "dia": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    "km": [44120, 44300, 44480, 44660, None, None, None, 45260, 45480, 45650],
    "litros": [40, 0, 35, 0, 50, 0, 45, 0, 38, 0],
    "precio": [1.52, None, None, 1.58, None, None, None, 1.49, None, None]
})
ruta = ruta.assign(km=ruta["km"].interpolate(method="linear"), precio=ruta["precio"].ffill())
print(ruta)
km_averia = ruta.loc[5, "km"]
en_garantia = True if km_averia <= 45000 else False
print(f"Día 6: {km_averia} km · En garantía: {en_garantia}")
gasto = 0
for l, p in zip(ruta["litros"], ruta["precio"]):
    gasto += l * p
gasto = round(gasto, 2)
por_km = round(gasto / (ruta["km"].iloc[-1] - ruta["km"].iloc[0]), 2)
print(f"Gasóleo: {gasto} € · {por_km} € por km")`,
      ],
      pruebas: [
        ["ruta['km'].isna().sum() == 0 and ruta['precio'].isna().sum() == 0", 'Todavía quedan huecos en `ruta`. Guarda el resultado en la columna: `ruta["km"] = ruta["km"].interpolate()`.'],
        ["float(ruta['km'][5]) != 44660", 'Con `ffill` la furgoneta está **parada** del 4 al 7, y el día 8 hace 600 km de golpe. Los kilómetros suben poco a poco: `interpolate()`.'],
        ["float(ruta['km'][5]) != 45260", 'Con `bfill` haces lo mismo que el taller: poner el día 6 lo que marcaba el 8. Los kilómetros suben poco a poco: `interpolate()`.'],
        ["round(float(ruta['km'][5])) == 44960", 'El día 6 tendría que marcar 44960, a medio camino entre el día 4 y el 8. Con la media, la furgoneta daría **marcha atrás**.'],
        ["abs(float(ruta['precio'][1]) - 1.54) > 0.001", 'Has interpolado el precio, y salen precios que **nunca existieron**, como 1.54. Si solo se apunta cuando cambia, hasta entonces vale el último: `ffill()`.'],
        ["abs(float(ruta['precio'][1]) - 1.58) > 0.001", 'Con `bfill` pagas el día 2 un precio que se puso el día 4. Vale el **último** apuntado: `ffill()`.'],
        ["[round(float(p), 2) for p in ruta['precio']] == [1.52] * 3 + [1.58] * 4 + [1.49] * 3", '`precio` tendría que ser 1.52 hasta el día 3, 1.58 hasta el 7 y 1.49 después: `ffill()`.'],
        ["round(float(km_averia)) == 44960", '`km_averia` tendría que valer 44960: la columna `km` en la fila donde `dia` es 6.'],
        ["bool(en_garantia) is True", '`en_garantia` tendría que ser `True`: `km_averia <= 45000`.'],
        ["abs(float(gasto) - 320.72) < 0.01", '`gasto` tendría que valer 320.72: multiplica `litros` por `precio` fila a fila y suma.'],
        ["abs(float(por_km) - 0.21) < 0.001", '`por_km` tendría que valer 0.21: el gasto entre los 1530 km que hay del primer día al último.'],
      ],
      pistas: [
        'Piensa qué pasó de verdad esos días. ¿El cuentakilómetros se quedó quieto o siguió subiendo? ¿Y el precio del gasóleo, si el conductor no apuntó nada, había cambiado?',
        '`ruta["km"].interpolate()` y `ruta["precio"].ffill()`. El gasto es `(ruta["litros"] * ruta["precio"]).sum()`; los kilómetros hechos, el máximo menos el mínimo.',
      ],
      explicacion: [
        ['ruta["km"] = ruta["km"].interpolate()', 'De 44.660 a 45.260 hay 600 km y cuatro días: 150 cada uno. El día 6 marcaba unos 44.960.'],
        ['ruta["precio"] = ruta["precio"].ffill()', 'Una casilla vacía quiere decir "sigue igual". Se copia el último precio hacia adelante.'],
        ['km_averia = ruta[ruta["dia"] == 6]["km"].values[0]', 'Se busca por el día, no por la posición: la fila del día 6 es la número 5.'],
        ['gasto = round((ruta["litros"] * ruta["precio"]).sum(), 2)', 'Cada compra, a su precio. Los días sin repostar suman 0.'],
      ],
      errores: [
        'Usar el mismo método en las dos columnas porque "los huecos son huecos". Decide **cómo se comporta el dato**: uno sube cada día y el otro da saltos.',
        'Llevar al taller los 44.960 como si fueran una lectura. Es una estimación, y se queda a **40 km** del límite: con una ruta un poco más larga el día 5, ya no. Busca una prueba: el albarán o el GPS de ese día.',
        'Creer al taller porque su número está escrito. También es de verdad, pero del día **8**.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Una empresa de fundas de móvil quiere saber en qué países vender. Ha comprado un informe con las líneas de móvil (en miles) de ocho países, de 2005 a 2019. Viene **una columna por año**, con dos filas que no son países, y a Nandoria le falta el código. (Países y datos inventados.)',
      enunciado: 'Prepara `suscripciones_moviles.csv` para poder analizarlo:\n• Guarda en `limpia` solo las filas de **países**: son las que tienen `region`.\n• Pon a Nandoria su código, `"NA"`. (No faltaba: al leer el archivo, pandas creyó que NA era "no hay dato".)\n• Guarda en `largo` la tabla con una fila por país y año. Se quedan `codigo`, `pais` y `region`; las columnas nuevas se llaman `anio` (un número entero) y `lineas`.\n• Guarda en `huecos` cuántos datos de `lineas` faltan, y en `mayor` y `menor`, los países con más y con menos líneas **de media**.\nMuéstralo como en la salida.',
      archivos: ['suscripciones_moviles.csv'],
      codigoInicial: `import pandas as pd

informe = pd.read_csv("suscripciones_moviles.csv")
anios = [str(a) for a in range(2005, 2020)]   # "2005", "2006"… "2019"
`,
      salida: `Filas: 10 → 8
En largo: (120, 5)
  codigo      pais  region  anio  lineas
0     AV    Avelia   Norte  2005   311.0
1     BO  Bordania  Centro  2005  5176.0
2     CO  Corvania   Norte  2005  1909.0
Faltan: 8
Más líneas: Bordania · Menos: Dolmira`,
      solucion: `import pandas as pd

informe = pd.read_csv("suscripciones_moviles.csv")
anios = [str(a) for a in range(2005, 2020)]   # "2005", "2006"… "2019"

limpia = informe.dropna(subset=["region"]).copy()
limpia.loc[limpia["pais"] == "Nandoria", "codigo"] = "NA"
print("Filas:", len(informe), "→", len(limpia))

largo = pd.melt(limpia, id_vars=["codigo", "pais", "region"], value_vars=anios,
                var_name="anio", value_name="lineas")
largo["anio"] = largo["anio"].astype(int)
print("En largo:", largo.shape)
print(largo.head(3))

huecos = largo["lineas"].isna().sum()
print("Faltan:", huecos)

media = largo.groupby("pais")["lineas"].mean()
mayor = media.idxmax()
menor = media.idxmin()
print("Más líneas:", mayor, "· Menos:", menor)`,
      tambienValen: [
        `import pandas as pd

informe = pd.read_csv("suscripciones_moviles.csv")
anios = [str(a) for a in range(2005, 2020)]
limpia = informe[~informe["region"].isna()].copy()
limpia["codigo"] = limpia["codigo"].fillna("NA")
print(f"Filas: {informe.shape[0]} → {limpia.shape[0]}")
largo = limpia.melt(id_vars=["codigo", "pais", "region"], var_name="anio", value_name="lineas")
largo["anio"] = [int(a) for a in largo["anio"]]
print(f"En largo: {largo.shape}")
print(largo.head(3))
huecos = largo["lineas"].isnull().sum()
print(f"Faltan: {huecos}")
orden = largo.groupby("pais").lineas.mean().sort_values(ascending=False)
mayor, menor = orden.index[0], orden.index[-1]
print(f"Más líneas: {mayor} · Menos: {menor}")`,
      ],
      pruebas: [
        ["len(limpia) == 8", '`limpia` tendría que tener 8 filas, una por país. Las que sobran no tienen región: `informe.dropna(subset=["region"])`. Con un `dropna()` a secas perderías también los países con algún año vacío.'],
        ["limpia['codigo'].isna().sum() == 0", 'A Nandoria le sigue faltando el código: `limpia.loc[limpia["pais"] == "Nandoria", "codigo"] = "NA"`.'],
        ["list(limpia[limpia['pais'] == 'Nandoria']['codigo']) == ['NA'] and limpia['codigo'].is_unique", 'Solo tenías que cambiar el código de Nandoria, por `"NA"`. Los demás países se quedan con el suyo.'],
        ["list(largo.columns) == ['codigo', 'pais', 'region', 'anio', 'lineas']", 'Las columnas de `largo` tendrían que ser `codigo`, `pais`, `region`, `anio` y `lineas`. Las tres primeras van en `id_vars`; las otras dos, en `var_name` y `value_name`.'],
        ["len(largo) == 120", '`largo` tendría que tener 120 filas: 8 países por 15 años. Mira qué columnas has puesto en `value_vars`: es la lista `anios`.'],
        ["'int' in str(largo['anio'].dtype)", '`anio` sigue siendo texto: venía de los títulos de las columnas. Pásalo a número con `astype(int)`.'],
        ["huecos == 8", '`huecos` tendría que valer 8: `largo["lineas"].isna().sum()`. No los rellenes ni los borres todavía.'],
        ["mayor == 'Bordania' and menor == 'Dolmira'", '`mayor` tendría que ser `"Bordania"` y `menor`, `"Dolmira"`: agrupa por país, calcula la media y usa `idxmax()` e `idxmin()`.'],
      ],
      pistas: [
        'Son tres trabajos: quitar lo que no es un país, corregir una casilla y darle la vuelta a la tabla. Para el último, pregúntate qué columnas describen al país (se quedan) y cuáles son años (se apilan).',
        '`dropna(subset=["region"])`; `limpia.loc[condición, "codigo"] = "NA"`; `pd.melt(limpia, id_vars=[…], value_vars=anios, var_name="anio", value_name="lineas")`; y `astype(int)`. Después, `groupby("pais")["lineas"].mean()`.',
      ],
      explicacion: [
        ['limpia = informe.dropna(subset=["region"]).copy()', '`subset` mira solo esa columna. `copy()` deja claro que es una tabla nueva, que vas a cambiar.'],
        ['limpia.loc[limpia["pais"] == "Nandoria", "codigo"] = "NA"', 'La fila de Nandoria, la columna del código. Con los códigos de país de verdad pasa igual: Namibia es `NA`.'],
        ['largo = pd.melt(limpia, id_vars=["codigo", "pais", "region"], value_vars=anios,', 'Las 15 columnas de años se funden en dos. Cada fila es un país en un año.'],
        ['largo["anio"] = largo["anio"].astype(int)', 'Como número puedes pedir `anio >= 2015` o usarlo en un gráfico.'],
      ],
      errores: [
        'Sumar ya todas las líneas por año. En 2011 salen **9.050** y en 2012, 14.348: parece un salto enorme, y solo es que en 2011 falta Bordania, el país más grande. Primero, los huecos.',
        'Elegir Bordania porque tiene más líneas. Es donde más clientes hay **hoy**, y seguramente donde más tiendas de fundas. Falta mirar quién crece: es el último reto.',
        'Borrar los países con algún hueco. Te quedarías con 3 de 8, y sin Nandoria.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda online ha decidido contratar a otra persona para preparar pedidos cuando pase de **120 al día**. Cuesta **65 € diarios**. El sábado 28 de febrero hubo 124 pedidos, y el jefe firmó el contrato el lunes. (Datos inventados, de 15 semanas.)',
      enunciado: 'En `pedidos_diarios.csv` hay una fila por día, ya en orden.\n• Convierte `fecha` en fecha y crea la columna `suave`: la media móvil de **7 días**.\n• Guarda en `por_dia` la primera fecha con **más de 120** pedidos, y en `por_media`, la primera en la que `suave` pasa de 120.\n• Guarda en `dias` los días que hay entre las dos y en `coste`, lo que se ha pagado de más por adelantarse.\n• Dibuja las dos líneas, `"Cada día"` y `"Media de 7 días"`, con su leyenda, una línea horizontal en el 120, el título `"Pedidos al día"`, y `"Fecha"` y `"Pedidos"` en los ejes.\nMuéstralo como en la salida.',
      archivos: ['pedidos_diarios.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

pedidos = pd.read_csv("pedidos_diarios.csv")
`,
      salida: `Un día pasa de 120: 28/02/2026
La media pasa de 120: 26/04/2026
Se adelantó 57 días: 3705 €`,
      grafico: true,
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

pedidos = pd.read_csv("pedidos_diarios.csv")
pedidos["fecha"] = pd.to_datetime(pedidos["fecha"], format="%d/%m/%Y")
pedidos["suave"] = pedidos["pedidos"].rolling(7).mean()

por_dia = pedidos[pedidos["pedidos"] > 120]["fecha"].min()
por_media = pedidos[pedidos["suave"] > 120]["fecha"].min()
print("Un día pasa de 120:", por_dia.strftime("%d/%m/%Y"))
print("La media pasa de 120:", por_media.strftime("%d/%m/%Y"))

dias = (por_media - por_dia).days
coste = dias * 65
print("Se adelantó", dias, "días:", coste, "€")

plt.figure(figsize=(9, 3.5))
plt.plot(pedidos["fecha"], pedidos["pedidos"], color="lightgray", label="Cada día")
plt.plot(pedidos["fecha"], pedidos["suave"], color="red", label="Media de 7 días")
plt.axhline(y=120, color="black", linestyle="--")
plt.title("Pedidos al día")
plt.xlabel("Fecha")
plt.ylabel("Pedidos")
plt.legend()
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

pedidos = pd.read_csv("pedidos_diarios.csv")
pedidos["fecha"] = pd.to_datetime(pedidos["fecha"], dayfirst=True)
pedidos["suave"] = pedidos["pedidos"].rolling(window=7).mean()
def primera(columna):
    return pedidos[pedidos[columna] > 120].iloc[0]["fecha"]
por_dia, por_media = primera("pedidos"), primera("suave")
print(f"Un día pasa de 120: {por_dia:%d/%m/%Y}")
print(f"La media pasa de 120: {por_media:%d/%m/%Y}")
dias = (por_media - por_dia).days
coste = 65 * dias
print(f"Se adelantó {dias} días: {coste} €")
fig, ax = plt.subplots()
ax.plot(pedidos.fecha, pedidos.pedidos, label="Cada día")
ax.plot(pedidos.fecha, pedidos.suave, label="Media de 7 días")
ax.axhline(120)
ax.set_title("Pedidos al día")
ax.set_xlabel("Fecha")
ax.set_ylabel("Pedidos")
ax.legend()
plt.xticks(rotation=45)
plt.show()`,
      ],
      pruebas: [
        ["'datetime' in str(pedidos['fecha'].dtype)", '`fecha` sigue siendo texto: `pedidos["fecha"] = pd.to_datetime(pedidos["fecha"], format="%d/%m/%Y")`.'],
        ["pedidos['suave'].isna().sum() > 0", 'En `suave`, las 6 primeras tendrían que estar vacías: todavía no hay 7 días. Usa `rolling(7)`, sin `min_periods` ni rellenar.'],
        ["list(pedidos['suave'].isna()) == [True] * 6 + [False] * 99", '`suave` tendría que juntar cada día con los 6 **anteriores**: `rolling(7).mean()`. Con otra ventana, o con `center=True`, los huecos caen en otro sitio.'],
        ["abs(float(pedidos['suave'][6]) - pedidos['pedidos'].head(7).mean()) < 0.01", '`suave` tendría que ser la **media** de la ventana: `pedidos["pedidos"].rolling(7).mean()`.'],
        ["str(por_dia)[:10] == '2026-02-28'", '`por_dia` tendría que ser el 28 de febrero: filtra los días con más de 120 y quédate con la fecha más pequeña, `min()`.'],
        ["str(por_media)[:10] == '2026-04-26'", '`por_media` tendría que ser el 26 de abril: lo mismo, pero con la columna `suave`.'],
        ["dias == 57", '`dias` tendría que valer 57: `(por_media - por_dia).days`. Sin `.days` sale una duración, no un número.'],
        ["coste == 3705", '`coste` tendría que valer 3705: 57 días a 65 €.'],
        ["any(eje == 'y' and v == 120 for eje, v in _g(0).referencias)", 'Falta la línea horizontal en el 120: `plt.axhline(y=120)`.'],
      ],
      pistas: [
        'Con la columna suave hecha, las dos preguntas son la misma: filtra lo que pasa de 120 y busca la fecha más antigua. Y dos fechas se pueden restar.',
        '`pedidos["pedidos"].rolling(7).mean()`; `pedidos[pedidos["suave"] > 120]["fecha"].min()`; `(por_media - por_dia).days`. Para mostrar la fecha, `.strftime("%d/%m/%Y")`. El dibujo: dos `plt.plot(…, label=…)` y un `plt.axhline(y=120)`.',
      ],
      explicacion: [
        ['pedidos["suave"] = pedidos["pedidos"].rolling(7).mean()', 'Una semana completa en cada media: siempre lleva un sábado y un domingo. Los picos se compensan.'],
        ['por_media = pedidos[pedidos["suave"] > 120]["fecha"].min()', 'Los huecos del principio no pasan el filtro, así que no molestan.'],
        ['dias = (por_media - por_dia).days', 'Al restar dos fechas sale una duración; `.days` la convierte en un número.'],
        ['plt.plot(pedidos["fecha"], pedidos["suave"], color="red", label="Media de 7 días")', 'La línea que importa, en un color fuerte. La de cada día, en gris, de fondo.'],
      ],
      errores: [
        'Decidir por un sábado. Aquella semana la media era de **86** pedidos. El 28 de febrero no llegó el crecimiento: llegó el sábado.',
        'Quedarte ahí. Desde ese día, **todos los sábados** pasan de 120. A lo mejor no hacía falta una persona toda la semana, sino un refuerzo de fin de semana.',
        'Olvidar que la media móvil **llega tarde**: mira hacia atrás. Si tardas un mes en encontrar a alguien, empieza a buscar antes de que cruce la línea.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'Una tienda de electrodomésticos tiene que **dejar de vender** uno de sus seis productos. El jefe ha comparado el último mes con el primero: "La batidora ha caído a la mitad. Fuera". Una compañera prefiere quitar la cafetera, "que pierde casi siete al mes". (Datos inventados, de 18 meses.)',
      enunciado: 'En `ventas_productos.csv` hay una fila por producto y mes, en orden.\n• Crea la función `tendencia(valores)`: calcula la pendiente con `polyfit` y **devuelve** ese cambio en porcentaje de la media de los valores, con un decimal.\n• Guarda en `tabla` una fila por producto, con las columnas `producto`, `ultimo_vs_primero` (el cambio del jefe, en %), `al_mes` (la pendiente, en unidades) y `tendencia`. Todo con un decimal, y ordenado de menor a mayor `tendencia`.\n• Guarda en `retirar` el producto que más cae **para su tamaño**.\nMuéstralo como en la salida.',
      archivos: ['ventas_productos.csv'],
      codigoInicial: `import pandas as pd
import numpy as np

ventas = pd.read_csv("ventas_productos.csv")
`,
      salida: `    producto  ultimo_vs_primero  al_mes  tendencia
0     Tetera               -6.0    -2.0       -3.1
1   Batidora              -48.9    -4.6       -1.4
2   Cafetera              -11.6    -6.6       -0.7
3   Hervidor               -7.7    -1.2       -0.6
4  Tostadora               12.3     2.6        0.6
5   Freidora              101.3     9.6        4.2
Dejar de vender: Tetera`,
      solucion: `import pandas as pd
import numpy as np

ventas = pd.read_csv("ventas_productos.csv")

def tendencia(valores):
    """Cuánto cambia en cada paso, en % de su media."""
    tiempo = np.arange(len(valores))
    pendiente, inicio = np.polyfit(tiempo, valores, 1)
    return round(float(pendiente / valores.mean() * 100), 1)

filas = []
for producto in ventas["producto"].unique():
    unidades = ventas[ventas["producto"] == producto]["unidades"]
    cambio = (unidades.iloc[-1] / unidades.iloc[0] - 1) * 100
    pendiente, inicio = np.polyfit(np.arange(len(unidades)), unidades, 1)
    filas.append([producto, round(cambio, 1), round(pendiente, 1), tendencia(unidades)])

tabla = pd.DataFrame(filas, columns=["producto", "ultimo_vs_primero", "al_mes", "tendencia"])
tabla = tabla.sort_values("tendencia").reset_index(drop=True)
print(tabla)

retirar = tabla["producto"][0]
print("Dejar de vender:", retirar)`,
      tambienValen: [
        `import pandas as pd
import numpy as np

ventas = pd.read_csv("ventas_productos.csv")
def tendencia(valores):
    coef = np.polyfit(range(len(valores)), valores, 1)
    return round(coef[0] / np.mean(valores) * 100, 1)
nombres = list(ventas["producto"].unique())
series = [ventas[ventas["producto"] == n]["unidades"].values for n in nombres]
tabla = pd.DataFrame({"producto": nombres})
tabla["ultimo_vs_primero"] = [round((s[-1] / s[0] - 1) * 100, 1) for s in series]
tabla["al_mes"] = [round(np.polyfit(range(18), s, 1)[0], 1) for s in series]
tabla["tendencia"] = [tendencia(s) for s in series]
tabla = tabla.sort_values(by="tendencia", ascending=True).reset_index(drop=True)
print(tabla)
retirar = tabla.loc[tabla["tendencia"].idxmin(), "producto"]
print(f"Dejar de vender: {retirar}")`,
      ],
      pruebas: [
        ["_error(tendencia, pd.Series([10, 20, 30])) is None", 'Con una serie de tres datos, `tendencia` da un error. El tiempo tiene que medir lo mismo que lo que recibe: `np.arange(len(valores))`, y no 18 fijos.'],
        ["abs(float(tendencia(pd.Series([10, 12, 14]))) - 4.2) > 0.01", 'El tiempo y los valores están **al revés**: así sale cuántos meses pasan por cada unidad. Primero el tiempo: `np.polyfit(tiempo, valores, 1)`.'],
        ["abs(float(tendencia(pd.Series([10, 20, 30]))) - 10) > 0.01", '`tendencia` devuelve la pendiente en unidades. Falta dividir entre la media y multiplicar por 100: de 10, 20 y 30 tendría que salir 50.'],
        ["abs(float(tendencia(pd.Series([10, 20, 30]))) - 0.5) > 0.01", 'A `tendencia` le falta el **por 100**: de 10, 20 y 30 tendría que salir 50, y sale 0.5.'],
        ["abs(float(tendencia(pd.Series([10, 20, 30]))) - 50) < 0.01", 'De 10, 20 y 30, `tendencia` tendría que dar 50: sube 10 en cada paso y la media es 20.'],
        ["abs(float(tendencia(pd.Series([40, 30, 20, 10]))) + 40) < 0.01", 'De 40, 30, 20 y 10, `tendencia` tendría que dar −40: baja 10 en cada paso y la media es 25.'],
        ["list(tabla.columns) == ['producto', 'ultimo_vs_primero', 'al_mes', 'tendencia']", 'Las columnas de `tabla` tendrían que ser `producto`, `ultimo_vs_primero`, `al_mes` y `tendencia`.'],
        ["len(tabla) == 6", '`tabla` tendría que tener 6 filas, una por producto: recorre `ventas["producto"].unique()`.'],
        ["round(float(tabla.set_index('producto').loc['Batidora', 'ultimo_vs_primero']), 1) == -48.9", 'El cambio del jefe para la batidora tendría que ser −48.9: `(último / primero - 1) * 100`.'],
        ["round(float(tabla.set_index('producto').loc['Cafetera', 'al_mes']), 1) == -6.6", '`al_mes` de la cafetera tendría que ser −6.6: la pendiente de `polyfit`, sin dividir entre la media.'],
        ["[round(float(v), 1) for v in tabla['tendencia']] == [-3.1, -1.4, -0.7, -0.6, 0.6, 4.2]", 'La columna `tendencia` tendría que ser −3.1, −1.4, −0.7, −0.6, 0.6 y 4.2, de menor a mayor: `sort_values("tendencia")`.'],
        ["retirar not in ['Batidora', 'Cafetera']", 'Has elegido a la que decían ellos. "Para su tamaño" es la columna `tendencia`: la más baja.'],
        ["retirar == 'Tetera'", '`retirar` tendría que ser `"Tetera"`: el producto con la `tendencia` más baja.'],
      ],
      pistas: [
        'Empieza por la función y pruébala con algo fácil, como 10, 20 y 30: sube 10 cada vez y la media es 20, un 50 %. Después, un bucle por los productos: filtra sus unidades y haz las tres cuentas.',
        '`tiempo = np.arange(len(valores))`, `pendiente, inicio = np.polyfit(tiempo, valores, 1)` y `round(pendiente / valores.mean() * 100, 1)`. En el bucle, `unidades.iloc[-1]` y `unidades.iloc[0]` son el último y el primero.',
      ],
      explicacion: [
        ['    pendiente, inicio = np.polyfit(tiempo, valores, 1)', 'Usa **los 18 meses**, no solo las dos puntas.'],
        ['    return round(float(pendiente / valores.mean() * 100), 1)', 'Un cambio de 2 unidades es mucho si vendes 60 y nada si vendes 900. Dividir entre la media los pone en la misma escala.'],
        ['    unidades = ventas[ventas["producto"] == producto]["unidades"]', 'La serie de un solo producto. El archivo ya está en orden de meses.'],
        ['tabla = tabla.sort_values("tendencia").reset_index(drop=True)', 'La que más cae queda arriba, en la fila 0.'],
      ],
      errores: [
        'Quitar la batidora. El primer mes salió en la tele y vendió 640; el resto, unas 310, y **subiendo**. Comparar dos puntas es fiarse de dos días.',
        'Fiarte a ciegas de la pendiente. A la batidora le sale un −1,4 por culpa del mismo mes: un dato raro en una punta también tira de la recta. Dibuja la serie antes de decidir.',
        'Quitar la cafetera porque pierde casi 7 al mes. Es menos de un 1 % de lo que vende, y sigue siendo la que **más vende**, con diferencia.',
        'No ver el último mes de la tetera: 78, casi el doble que el anterior. Al jefe le sale "solo un −6 %". Fue un pedido de un hotel: pregunta si se va a repetir antes de retirarla.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Un operador de telefonía va a entrar en Nandoria. Su informe dice que en 2012 había allí **1,97 millones** de líneas y que el país está parado: "Gana 0,0 al año". En 2011 había 642.000 y en 2013, 743.000. (Países y datos inventados.)',
      enunciado: 'No sale ningún mensaje de error, pero hay **dos** fallos.\n• Mira las primeras filas de `lineas`: ¿de quién es la fila que va antes y la que va después de cada hueco?\n• ¿Qué recibe `polyfit` primero?\nCorrígelo para que `en_2012` sean los miles de líneas estimados con los datos **de Nandoria**, y `al_anio`, los miles de líneas que gana cada año.',
      archivos: ['suscripciones_largo.csv'],
      codigoConError: `import pandas as pd
import numpy as np

lineas = pd.read_csv("suscripciones_largo.csv")
print(lineas.head(8))

lineas["lineas"] = lineas["lineas"].interpolate(limit_direction="both")
nandoria = lineas[lineas["pais"] == "Nandoria"].copy()

en_2012 = nandoria[nandoria["anio"] == 2012]["lineas"].values[0]
pendiente, inicio = np.polyfit(nandoria["lineas"], nandoria["anio"], 1)
al_anio = round(pendiente, 2)

print("En 2012:", en_2012)
print("Gana al año:", al_anio)`,
      solucion: `import pandas as pd
import numpy as np

lineas = pd.read_csv("suscripciones_largo.csv")
print(lineas.head(8))

nandoria = lineas[lineas["pais"] == "Nandoria"].copy()
nandoria["lineas"] = nandoria["lineas"].interpolate(limit_direction="both")

en_2012 = nandoria[nandoria["anio"] == 2012]["lineas"].values[0]
pendiente, inicio = np.polyfit(nandoria["anio"], nandoria["lineas"], 1)
al_anio = round(pendiente, 2)

print("En 2012:", en_2012)
print("Gana al año:", al_anio)`,
      salida: `  codigo      pais  anio  lineas
0     AV    Avelia  2005   311.0
1     BO  Bordania  2005  5176.0
2     CO  Corvania  2005  1909.0
3     DM   Dolmira  2005     NaN
4     MO  Montaria  2005   801.0
5    NaN  Nandoria  2005     NaN
6     SE  Selvania  2005  2613.0
7     TI  Tirsovia  2005   949.0
En 2012: 692.5
Gana al año: 65.55`,
      compararSalida: false,
      tambienValen: [
        `import pandas as pd
import numpy as np

lineas = pd.read_csv("suscripciones_largo.csv")
for pais in lineas["pais"].unique():
    filas = lineas["pais"] == pais
    lineas.loc[filas, "lineas"] = lineas.loc[filas, "lineas"].interpolate(limit_direction="both")
nandoria = lineas[lineas["pais"] == "Nandoria"]
en_2012 = nandoria[nandoria["anio"] == 2012]["lineas"].values[0]
al_anio = round(np.polyfit(np.arange(len(nandoria)), nandoria["lineas"], 1)[0], 2)
print("En 2012:", en_2012)
print("Gana al año:", al_anio)`,
      ],
      pruebas: [
        ["float(en_2012) != 1973", 'En 2012 siguen saliendo 1973. La fila de antes del hueco es de **Montaria** y la de después, de Selvania: la línea se ha trazado entre dos países. Filtra Nandoria **antes** de interpolar.'],
        ["abs(float(en_2012) - 692.5) < 0.01", '`en_2012` tendría que valer 692.5, a medio camino entre los 642 de 2011 y los 743 de 2013: filtra Nandoria y después `interpolate()`.'],
        ["not (al_anio != al_anio)", '`al_anio` sale `nan`: queda un hueco, el de 2005, y `polyfit` no puede con él. Deja el `limit_direction="both"`.'],
        ["abs(float(al_anio)) > 1", 'El primer fallo ya está. La pendiente sigue siendo minúscula porque dice cuántos **años** pasan por cada mil líneas. Primero el tiempo: `np.polyfit(nandoria["anio"], nandoria["lineas"], 1)`.'],
        ["abs(float(al_anio) - 65.55) < 0.02", '`al_anio` tendría que valer 65.55: la pendiente de las líneas de Nandoria, año a año.'],
      ],
      pistas: [
        'En la tabla larga, las filas vecinas son países distintos del **mismo año**. `interpolate` no sabe nada de países: une la fila de arriba con la de abajo. ¿Qué tendría que haber en la tabla cuando la llamas?',
        'Uno: primero `nandoria = lineas[lineas["pais"] == "Nandoria"].copy()` y después `nandoria["lineas"] = nandoria["lineas"].interpolate(limit_direction="both")`. Dos: `np.polyfit(nandoria["anio"], nandoria["lineas"], 1)`.',
      ],
      explicacion: [
        ['nandoria = lineas[lineas["pais"] == "Nandoria"].copy()', 'Ahora la fila de antes de 2012 es la de 2011, y la de después, la de 2013.'],
        ['nandoria["lineas"] = nandoria["lineas"].interpolate(limit_direction="both")', 'Rellena 2012 con 692,5. En 2005 no hay nada antes, así que copia el primer dato, el de 2006.'],
        ['pendiente, inicio = np.polyfit(nandoria["anio"], nandoria["lineas"], 1)', 'Primero lo de abajo del gráfico, el tiempo; después, lo que mides.'],
      ],
      errores: [
        'Dimensionar la red para 1,97 millones: casi el **triple** de los clientes que había. El número era creíble para otro país, y por eso no saltó.',
        'Dar por buenos los 65.550 al año. Es la media de quince años, y Nandoria **acelera**: en 2019 ganó 210.000. Con una curva, la recta se queda corta al final.',
        'No comprobar un relleno. Basta con mirar los vecinos: si antes hay 642 y después 743, el de en medio no puede ser 1973.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una empresa cobra en dólares y los pasa a euros cada día. El fin de semana no se publica el cambio, y el contrato con los clientes lo deja claro: se usa **el último cambio publicado**. El programa es de hace años y ha dejado de funcionar. (Datos inventados.)',
      enunciado: 'Hay **dos** fallos en la misma línea. El primero da un mensaje. Cuando lo arregles, mira la tabla: ¿qué cambio se aplica el sábado, y **cuándo** se publicó?\nCorrígelo para que `total` sean los euros cobrados según el contrato.',
      codigoConError: `import pandas as pd

cobros = pd.DataFrame({
    "dia": ["mié", "jue", "vie", "sáb", "dom", "lun", "mar"],
    "dolares": [500, 800, 650, 1200, 950, 600, 700],
    "cambio": [0.92, 0.91, 0.90, None, None, 0.86, 0.87]
})

# LOCF: el último dato conocido
cobros["cambio"] = cobros["cambio"].fillna(method="bfill")
cobros["euros"] = cobros["dolares"] * cobros["cambio"]
print(cobros)

total = round(cobros["euros"].sum(), 2)
print("Total:", total, "€")`,
      solucion: `import pandas as pd

cobros = pd.DataFrame({
    "dia": ["mié", "jue", "vie", "sáb", "dom", "lun", "mar"],
    "dolares": [500, 800, 650, 1200, 950, 600, 700],
    "cambio": [0.92, 0.91, 0.90, None, None, 0.86, 0.87]
})

# LOCF: el último dato conocido
cobros["cambio"] = cobros["cambio"].ffill()
cobros["euros"] = cobros["dolares"] * cobros["cambio"]
print(cobros)

total = round(cobros["euros"].sum(), 2)
print("Total:", total, "€")`,
      salida: `   dia  dolares  cambio   euros
0  mié      500    0.92   460.0
1  jue      800    0.91   728.0
2  vie      650    0.90   585.0
3  sáb     1200    0.90  1080.0
4  dom      950    0.90   855.0
5  lun      600    0.86   516.0
6  mar      700    0.87   609.0
Total: 4833.0 €`,
      compararSalida: false,
      pruebas: [
        ["list(cobros['dolares']) == [500, 800, 650, 1200, 950, 600, 700]", 'No cambies los dólares cobrados: el fallo está en la línea que rellena `cambio`.'],
        ["cobros['cambio'].isna().sum() == 0", 'El sábado y el domingo siguen sin cambio, y esos euros **no se suman**. Rellena los huecos y guarda la columna.'],
        ["'float' in str(cobros['cambio'].dtype)", 'En `cambio` ha entrado un texto: `fillna("ffill")` escribe la **palabra** en la casilla. El método va por su cuenta: `cobros["cambio"].ffill()`.'],
        ["abs(float(cobros['cambio'][3]) - 0.86) > 0.001", 'Ya no da error, pero el sábado se aplica un 0,86, que se publicó **el lunes**. `bfill` copia hacia atrás. El contrato pide el último publicado: `ffill()`.'],
        ["0.8 < float(cobros['cambio'][3]) < 1", 'El cambio del sábado no puede ser ese número: tiene que ser el del viernes, 0.90. Copia el último conocido con `ffill()`.'],
        ["abs(float(cobros['cambio'][3]) - 0.9) < 0.001 and abs(float(cobros['cambio'][4]) - 0.9) < 0.001", 'El sábado y el domingo tendrían que llevar **el mismo** cambio, el del viernes: 0.90. Ni la media ni una línea entre dos días: el contrato dice "el último publicado".'],
        ["abs(float(total) - 4833) < 0.01", '`total` tendría que valer 4833: los dólares de cada día por su cambio, sumados.'],
      ],
      pistas: [
        'El mensaje te dice qué ha desaparecido y qué hay ahora en su lugar. Después, lee el comentario de arriba y busca de dónde sale el cambio del sábado: ¿del viernes o del lunes?',
        'Los métodos nuevos son `ffill()`, que copia hacia adelante, y `bfill()`, hacia atrás. El último conocido va hacia **adelante**: `cobros["cambio"].ffill()`.',
      ],
      explicacion: [
        ['cobros["cambio"] = cobros["cambio"].ffill()', 'La `f` es de **forward**, «adelante» en inglés. El 0,90 del viernes vale hasta que se publica otro.'],
        ['cobros["euros"] = cobros["dolares"] * cobros["cambio"]', 'Ya estaba bien. Con el cambio equivocado, multiplicaba bien un número malo.'],
      ],
      errores: [
        'Cambiar `fillna(method="bfill")` por `bfill()` y dar el trabajo por acabado. El mensaje desaparece y este fin de semana se cobran **86 € de menos**, y cada uno de los siguientes también saldrá mal.',
        'Fiarte del comentario. Decía "último dato conocido" y el código hacía lo contrario. Es fácil cruzarlos: LOCF es `ffill` y NOCB, `bfill`.',
        'Usar un dato que ese día no existía. El sábado nadie sabía el cambio del lunes. Si pruebas así un modelo que predice, saldrá buenísimo, porque ha **visto el futuro**.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Un camping paga el agua a precio de oro y quiere mandar a un fontanero **solo los días raros**: cada visita son 90 €. El programa de la gestoría usa la regla del IQR de siempre y dice que hay que revisar las dos últimas semanas enteras. Es julio y el camping está lleno. (Datos inventados, de 100 días.)',
      enunciado: 'En `agua_camping.csv` hay una fila por día, en orden, con los metros cúbicos gastados (`m3`).\n• Crea la función `raros(serie)`: la regla del IQR **global**. **Devuelve** una columna de `True` y `False`.\n• Crea la función `raros_movil(serie, ventana)`: lo mismo, con los cuartiles de una ventana **centrada** y `min_periods=3`.\n• Guarda en `cuantos` los días que marca la global y en `revisar`, una **lista** con las fechas que marca la móvil con 7 días, como texto (`"20/04/2026"`).\n• Dibuja la serie con una línea y, encima, los días que marca la móvil con puntos rojos (`plt.scatter`). Título, `"Agua del camping"`; ejes, `"Fecha"` y `"m3"`.\nMuéstralo como en la salida.',
      archivos: ['agua_camping.csv'],
      codigoInicial: `import pandas as pd
import matplotlib.pyplot as plt

agua = pd.read_csv("agua_camping.csv")
agua["fecha"] = pd.to_datetime(agua["fecha"], format="%d/%m/%Y")
`,
      salida: `Global: 16 días, desde el 24/06/2026
Móvil: ['20/04/2026', '15/05/2026', '22/06/2026']
Visitas: 1440 € o 270 €`,
      grafico: { porQueTipo: 'Falta marcar los días raros. Van encima de la línea, antes del `plt.show()`: `plt.scatter(fechas, valores, color="red")`, solo con las filas que marca la regla móvil.' },
      solucion: `import pandas as pd
import matplotlib.pyplot as plt

agua = pd.read_csv("agua_camping.csv")
agua["fecha"] = pd.to_datetime(agua["fecha"], format="%d/%m/%Y")

def raros(serie):
    """Fuera de los límites de toda la serie."""
    q1 = serie.quantile(0.25)
    q3 = serie.quantile(0.75)
    iqr = q3 - q1
    return (serie < q1 - 1.5 * iqr) | (serie > q3 + 1.5 * iqr)

def raros_movil(serie, ventana):
    """Fuera de los límites de sus días de alrededor."""
    cerca = serie.rolling(ventana, center=True, min_periods=3)
    q1 = cerca.quantile(0.25)
    q3 = cerca.quantile(0.75)
    iqr = q3 - q1
    return (serie < q1 - 1.5 * iqr) | (serie > q3 + 1.5 * iqr)

globales = agua[raros(agua["m3"])]
cuantos = len(globales)
print("Global:", cuantos, "días, desde el", globales["fecha"].min().strftime("%d/%m/%Y"))

moviles = agua[raros_movil(agua["m3"], 7)]
revisar = [f.strftime("%d/%m/%Y") for f in moviles["fecha"]]
print("Móvil:", revisar)
print("Visitas:", cuantos * 90, "€ o", len(revisar) * 90, "€")

plt.figure(figsize=(9, 3.5))
plt.plot(agua["fecha"], agua["m3"])
plt.scatter(moviles["fecha"], moviles["m3"], color="red", zorder=5)
plt.title("Agua del camping")
plt.xlabel("Fecha")
plt.ylabel("m3")
plt.show()`,
      tambienValen: [
        `import pandas as pd
import matplotlib.pyplot as plt

agua = pd.read_csv("agua_camping.csv")
agua["fecha"] = pd.to_datetime(agua["fecha"], format="%d/%m/%Y")
def marcar(serie, q1, q3):
    margen = 1.5 * (q3 - q1)
    return (serie < q1 - margen) | (serie > q3 + margen)
def raros(serie):
    return marcar(serie, serie.quantile(0.25), serie.quantile(0.75))
def raros_movil(serie, ventana):
    r = serie.rolling(window=ventana, center=True, min_periods=3)
    return marcar(serie, r.quantile(0.25), r.quantile(0.75))
g = raros(agua["m3"])
cuantos = g.sum()
print(f"Global: {cuantos} días, desde el {agua[g].iloc[0]['fecha']:%d/%m/%Y}")
m = raros_movil(agua["m3"], 7)
revisar = list(agua.loc[m, "fecha"].dt.strftime("%d/%m/%Y"))
print(f"Móvil: {revisar}")
print(f"Visitas: {cuantos * 90} € o {len(revisar) * 90} €")
fig, ax = plt.subplots()
ax.scatter(agua.loc[m, "fecha"], agua.loc[m, "m3"], color="red")
ax.plot(agua["fecha"], agua["m3"], color="gray")
ax.set_title("Agua del camping")
ax.set_xlabel("Fecha")
ax.set_ylabel("m3")
plt.show()`,
      ],
      pruebas: [
        ["len(raros(pd.Series([10, 11, 12, 11, 10, 50]))) == 6", '`raros` tendría que devolver un `True` o un `False` por **cada** dato, no la lista filtrada ni los límites: `return (serie < bajo) | (serie > alto)`.'],
        ["list(raros(pd.Series([10, 11, 12, 11, 10, 50]))) == [False] * 5 + [True]", 'De 10, 11, 12, 11, 10 y 50, `raros` tendría que marcar solo el 50: `q1 - 1.5 * iqr` y `q3 + 1.5 * iqr`.'],
        ["list(raros(pd.Series([50, 51, 52, 51, 50, 10]))) == [False] * 5 + [True]", 'A `raros` se le escapan los días demasiado **bajos**. Son dos condiciones, unidas con `|`.'],
        ["cuantos == 16", '`cuantos` tendría que valer 16: los `True` de `raros(agua["m3"])`.'],
        ["len(raros_movil(agua['m3'], 7)) == 100", '`raros_movil` tendría que devolver un `True` o un `False` por cada día: 100.'],
        ["int(raros_movil(agua['m3'], 7).sum()) != 16", '`raros_movil` da lo mismo que la global. Los cuartiles tienen que salir de la ventana: `serie.rolling(ventana, center=True, min_periods=3).quantile(0.25)`.'],
        ["int(raros_movil(agua['m3'], 7).sum()) == 3", 'Con 7 días, `raros_movil` tendría que marcar 3. Revisa que la ventana esté centrada (`center=True`) y que lleve `min_periods=3`.'],
        ["list(raros_movil(pd.Series([10, 12, 13, 15, 16, 18, 33, 21, 22, 24, 25, 27]), 5)) == [i == 6 for i in range(12)]", 'Con otra serie y una ventana de 5, `raros_movil` no acierta. Dentro usa `serie` y `ventana`, lo que recibe.'],
        ["list(revisar) == ['20/04/2026', '15/05/2026', '22/06/2026']", '`revisar` tendría que ser la lista de textos `["20/04/2026", "15/05/2026", "22/06/2026"]`: `[f.strftime("%d/%m/%Y") for f in moviles["fecha"]]`.'],
        ["len(_g(0).lineas) == 1 and len(_g(0).lineas[0]['x']) == 100", 'Los puntos están, pero falta la línea con los 100 días. Sin ella no se ve **por qué** son raros: `plt.plot(agua["fecha"], agua["m3"])`.'],
      ],
      pistas: [
        'La primera función es la regla del IQR que ya conoces, acabada en un `return` con las dos condiciones. La segunda es casi una copia: lo único que cambia es de dónde salen `q1` y `q3`.',
        '`cerca = serie.rolling(ventana, center=True, min_periods=3)`, `q1 = cerca.quantile(0.25)` y `q3 = cerca.quantile(0.75)`. Para filtrar, `agua[raros_movil(agua["m3"], 7)]`. En el gráfico, primero `plt.plot` con todo y después `plt.scatter` con los marcados.',
      ],
      explicacion: [
        ['    cerca = serie.rolling(ventana, center=True, min_periods=3)', 'Los 3 días de antes, el propio día y los 3 de después. En las puntas, con 3 datos basta.'],
        ['    return (serie < q1 - 1.5 * iqr) | (serie > q3 + 1.5 * iqr)', 'La misma línea en las dos. En la móvil, `q1` e `iqr` son columnas: cada día se compara con **sus** límites.'],
        ['moviles = agua[raros_movil(agua["m3"], 7)]', 'Lo que devuelve la función es una condición: sirve de filtro.'],
        ['plt.scatter(moviles["fecha"], moviles["m3"], color="red", zorder=5)', 'Solo los tres puntos marcados. `zorder` los pinta por encima de la línea.'],
      ],
      errores: [
        'Mandar al fontanero 16 días seguidos. La global compara julio con abril: los marca por ser **temporada alta**, no por tener una avería. Son 1.440 €, y ninguno de los tres días raros está entre ellos.',
        'Arreglar una fuga los tres días. En abril y en mayo hubo un **pico** (¿una cisterna?), pero el 22 de junio el consumo **se hunde** con el camping llenándose. Eso huele a contador parado, y el agua que no se apunta también se paga.',
        'Creer que la móvil siempre acierta. Con 5 días marca **siete**, y cuatro son normales; con 15, se le escapa el del contador. Prueba varias ventanas y mira siempre el gráfico.',
        'Borrar los tres días y ya está. Primero se investigan. Después, si hace falta la serie completa, se pone un hueco y se interpola.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'La empresa de fundas de móvil abrirá **en un solo país**. Quiere uno con al menos **500 mil líneas** de media y que crezca. El consultor propone Avelia: "Ha crecido más de un 10 % al año durante quince años. Ningún otro país grande crece tanto". (Países y datos inventados.)',
      enunciado: 'En `suscripciones_largo.csv` hay una fila por país y año (en miles de líneas), con 8 huecos.\n• Rellena los huecos con interpolación, **país a país**, también los del principio.\n• Crea la función `tendencia(valores)`: la pendiente en porcentaje de la media, con un decimal. Guarda en `mundo` la de la suma de todos los países, año a año.\n• Guarda en `informe` una fila por país: `pais`, `media` (un entero), `quince` (la tendencia de todos los años) y `cinco` (la de los **cinco últimos**).\n• Guarda en `bajan` la lista de países con `cinco` negativa.\n• Entre los que tienen una media de 500 o más, guarda en `consultor` el de mayor `quince`, y en `elegido`, el de mayor `cinco`.\n• Dibuja la serie de los dos en una figura con dos huecos, uno al lado del otro: a la izquierda `consultor` y a la derecha `elegido`, con el nombre del país de título.\nMuéstralo como en la salida.',
      archivos: ['suscripciones_largo.csv'],
      codigoInicial: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

lineas = pd.read_csv("suscripciones_largo.csv")
`,
      salida: `Todos juntos: 2.4 % al año
       pais  media  quince  cinco
0    Avelia   1655    10.4    0.3
1  Bordania   5644     1.1    1.1
2  Corvania   1700    -1.7   -2.0
3   Dolmira     27    14.7   10.4
4  Montaria   1016     3.0    2.5
5  Nandoria    804     8.2   13.3
6  Selvania   2938     1.6    1.6
7  Tirsovia   1018    -0.4   -2.6
Bajan: ['Corvania', 'Tirsovia']
El consultor: Avelia · Tú: Nandoria`,
      grafico: true,
      solucion: `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

lineas = pd.read_csv("suscripciones_largo.csv")

for pais in lineas["pais"].unique():
    filas = lineas["pais"] == pais
    lineas.loc[filas, "lineas"] = lineas.loc[filas, "lineas"].interpolate(limit_direction="both")

def tendencia(valores):
    """Cuánto cambia al año, en % de su media."""
    pendiente, inicio = np.polyfit(np.arange(len(valores)), valores, 1)
    return round(float(pendiente / valores.mean() * 100), 1)

mundo = tendencia(lineas.groupby("anio")["lineas"].sum())
print("Todos juntos:", mundo, "% al año")

tabla = []
for pais in lineas["pais"].unique():
    serie = lineas[lineas["pais"] == pais]["lineas"]
    tabla.append([pais, round(serie.mean()), tendencia(serie), tendencia(serie.tail(5))])
informe = pd.DataFrame(tabla, columns=["pais", "media", "quince", "cinco"])
print(informe)

bajan = list(informe[informe["cinco"] < 0]["pais"])
print("Bajan:", bajan)

grandes = informe[informe["media"] >= 500]
consultor = grandes.loc[grandes["quince"].idxmax(), "pais"]
elegido = grandes.loc[grandes["cinco"].idxmax(), "pais"]
print("El consultor:", consultor, "· Tú:", elegido)

fig, axes = plt.subplots(1, 2, figsize=(9, 3))
for hueco, pais in zip(axes, [consultor, elegido]):
    datos = lineas[lineas["pais"] == pais]
    hueco.plot(datos["anio"], datos["lineas"], marker="o")
    hueco.set_title(pais)
plt.show()`,
      tambienValen: [
        `import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

lineas = pd.read_csv("suscripciones_largo.csv")
lineas["lineas"] = lineas.groupby("pais")["lineas"].transform(lambda s: s.interpolate(limit_direction="both"))
def tendencia(valores):
    coef = np.polyfit(range(len(valores)), valores, 1)
    return round(coef[0] / np.mean(valores) * 100, 1)
mundo = tendencia(lineas.groupby("anio").lineas.sum())
print(f"Todos juntos: {mundo} % al año")
paises = list(lineas["pais"].unique())
informe = pd.DataFrame({"pais": paises})
informe["media"] = [int(round(lineas[lineas["pais"] == p]["lineas"].mean())) for p in paises]
informe["quince"] = [tendencia(lineas[lineas["pais"] == p]["lineas"]) for p in paises]
informe["cinco"] = [tendencia(lineas[(lineas["pais"] == p) & (lineas["anio"] >= 2015)]["lineas"]) for p in paises]
print(informe)
bajan = [p for p, c in zip(informe["pais"], informe["cinco"]) if c < 0]
print(f"Bajan: {bajan}")
grandes = informe[informe["media"] >= 500]
consultor = grandes.sort_values("quince", ascending=False)["pais"].iloc[0]
elegido = grandes.sort_values("cinco", ascending=False)["pais"].iloc[0]
print(f"El consultor: {consultor} · Tú: {elegido}")
plt.figure(figsize=(9, 3))
for i, p in enumerate([consultor, elegido]):
    plt.subplot(1, 2, i + 1)
    d = lineas[lineas["pais"] == p]
    plt.plot(d["anio"], d["lineas"])
    plt.title(p)
plt.show()`,
      ],
      pruebas: [
        ["lineas['lineas'].isna().sum() != 2 and lineas['lineas'].isna().sum() != 3", 'Quedan los huecos **del principio** (Nandoria y Dolmira): antes no hay ningún dato. Añade `limit_direction="both"` en `interpolate`.'],
        ["lineas['lineas'].isna().sum() == 0", 'Todavía hay huecos en `lineas`, y con un hueco la tendencia sale `nan`. Guarda el relleno en la tabla: `lineas.loc[filas, "lineas"] = …`.'],
        ["abs(float(lineas[(lineas['pais'] == 'Nandoria') & (lineas['anio'] == 2012)]['lineas'].iloc[0]) - 1973) > 1", 'Has interpolado la tabla entera: en 2012, Nandoria sale con una mezcla de sus vecinos, Montaria y Selvania. Hazlo **país a país**, dentro de un `for`.'],
        ["abs(float(lineas[(lineas['pais'] == 'Nandoria') & (lineas['anio'] == 2012)]['lineas'].iloc[0]) - 692.5) < 0.1", 'Nandoria tendría que tener 692.5 en 2012, a medio camino entre 2011 y 2013. Rellena con `interpolate`, no con la media.'],
        ["abs(float(tendencia(pd.Series([10, 20, 30]))) - 50) < 0.01", 'De 10, 20 y 30, `tendencia` tendría que dar 50: la pendiente (10) entre la media (20), por 100.'],
        ["round(float(mundo), 1) == 2.4", '`mundo` tendría que valer 2.4: suma las líneas de todos los países por año, `groupby("anio")["lineas"].sum()`, y pásale esa serie a `tendencia`.'],
        ["list(informe.columns) == ['pais', 'media', 'quince', 'cinco'] and len(informe) == 8", '`informe` tendría que tener 8 filas y las columnas `pais`, `media`, `quince` y `cinco`.'],
        ["[round(float(v), 1) for v in informe.set_index('pais').loc[['Avelia', 'Dolmira', 'Nandoria'], 'quince']] == [10.4, 14.7, 8.2]", '`quince` tendría que ser 10.4 en Avelia, 14.7 en Dolmira y 8.2 en Nandoria: `tendencia` con los quince años de cada país.'],
        ["[round(float(v), 1) for v in informe.set_index('pais').loc[['Avelia', 'Dolmira', 'Nandoria'], 'cinco']] == [0.3, 10.4, 13.3]", '`cinco` tendría que ser 0.3 en Avelia, 10.4 en Dolmira y 13.3 en Nandoria: `tendencia(serie.tail(5))`, de 2015 a 2019.'],
        ["list(bajan) == ['Corvania', 'Tirsovia']", '`bajan` tendría que ser `["Corvania", "Tirsovia"]`: los que tienen `cinco` por debajo de 0.'],
        ["consultor != 'Dolmira'", 'Dolmira es la que más crece, pero tiene 27 mil líneas de media: no llega a 500. Filtra antes los grandes.'],
        ["consultor == 'Avelia'", '`consultor` tendría que ser `"Avelia"`: la mayor `quince` entre los países con una media de 500 o más.'],
        ["elegido == 'Nandoria'", '`elegido` tendría que ser `"Nandoria"`: la mayor `cinco` entre los países con una media de 500 o más.'],
      ],
      pistas: [
        'Son piezas que ya has hecho: el relleno por país (un `for` con `loc`), la función de tendencia y una tabla construida fila a fila. Lo nuevo es llamar a la función dos veces, con la serie entera y con su final. ¿Qué método da las últimas filas?',
        'El relleno: `filas = lineas["pais"] == pais` y `lineas.loc[filas, "lineas"] = lineas.loc[filas, "lineas"].interpolate(limit_direction="both")`. Lo reciente, `tendencia(serie.tail(5))`. Los grandes, `informe[informe["media"] >= 500]`, y el mejor, con `idxmax()` y `loc`.',
      ],
      explicacion: [
        ['    lineas.loc[filas, "lineas"] = lineas.loc[filas, "lineas"].interpolate(limit_direction="both")', 'Coge solo las filas de un país, las rellena y las devuelve a su sitio.'],
        ['mundo = tendencia(lineas.groupby("anio")["lineas"].sum())', 'La suma se hace **después** de rellenar. Si no, los años con huecos parecerían caídas.'],
        ['    tabla.append([pais, round(serie.mean()), tendencia(serie), tendencia(serie.tail(5))])', 'La misma función con dos trozos distintos: toda la historia y solo lo último.'],
        ['consultor = grandes.loc[grandes["quince"].idxmax(), "pais"]', '`idxmax` da el número de fila, y `loc` lee el país de esa fila. Funciona aunque hayas filtrado.'],
        ['for hueco, pais in zip(axes, [consultor, elegido]):', 'Un hueco para cada país. Así no repites el código del dibujo.'],
      ],
      errores: [
        'Abrir en Avelia. El 10,4 % es verdad y es **historia**: subió hasta 2014 y desde entonces está plana (0,3 %). Casi todo el que quería un móvil ya lo tiene. El gráfico lo enseña en un segundo.',
        'Elegir Dolmira porque es la que más crece en quince años. Pasa de 7 mil líneas a 58 mil: es fácil crecer mucho cuando eres diminuto. Por eso había un mínimo.',
        'Vender Nandoria como algo seguro. Cinco años son pocos datos, y Avelia también iba lanzada en 2010. Propón empezar pequeño y poner una fecha para volver a mirar.',
        'Confundir líneas de móvil con fundas vendidas. Falta saber cuánta competencia hay, qué precio se paga y cómo se llega. Esto dice **dónde mirar primero**.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Fecha de verdad: `pd.to_datetime(df["fecha"], format="%d/%m/%Y")`. Y después, `sort_values("fecha")`.',
      'De una fecha: `.dt.month`, `.dt.dayofweek` (0 es lunes). A texto: `.strftime("%d/%m/%Y")`.',
      '**Tendencia**: `pendiente, inicio = np.polyfit(tiempo, valores, 1)`. Para comparar, entre la media.',
      '**Estacionalidad**: compara con el mismo mes del año pasado, no con el mes anterior.',
      'Huecos: `interpolate()` si cambia **poco a poco**; `ffill()` si vale **hasta que cambia**. En una tabla larga, grupo a grupo.',
      '**Media móvil**: `rolling(7).mean()`. La ventana, del tamaño del patrón.',
      'Días raros con tendencia: IQR **móvil**, con `rolling(7, center=True, min_periods=3).quantile(0.25)`.',
      'Ancho → largo: `pd.melt(df, id_vars=[…], value_vars=[…], var_name="anio", value_name="ventas")`.',
    ],
    codigo: `import pandas as pd
import numpy as np

df = pd.DataFrame({
    "fecha": ["04/05/2026", "01/05/2026", "02/05/2026", "03/05/2026", "05/05/2026", "06/05/2026"],
    "ventas": [16, 10, None, 14, 17, 21]
})

# 1. Fechas de verdad, y en orden
df["fecha"] = pd.to_datetime(df["fecha"], format="%d/%m/%Y")
df = df.sort_values("fecha")
df["dia"] = df["fecha"].dt.dayofweek

# 2. Rellenar el hueco
df["ventas"] = df["ventas"].interpolate()

# 3. Tendencia y media móvil
pendiente, inicio = np.polyfit(np.arange(len(df)), df["ventas"], 1)
print("Cambia al día:", round(pendiente, 2))
df["suave"] = df["ventas"].rolling(3).mean()
print(df)

# 4. Días raros, comparados con sus vecinos
cerca = df["ventas"].rolling(5, center=True, min_periods=3)
q1 = cerca.quantile(0.25)
q3 = cerca.quantile(0.75)
iqr = q3 - q1
raro = (df["ventas"] < q1 - 1.5 * iqr) | (df["ventas"] > q3 + 1.5 * iqr)
print("Raros:", raro.sum())

# 5. De ancho a largo
ancho = pd.DataFrame({"tienda": ["Sur", "Norte"], "2024": [130, 95], "2025": [128, 119]})
print(pd.melt(ancho, id_vars=["tienda"], var_name="anio", value_name="ventas"))`,
  },

  test: [
    {
      pregunta: 'Una columna guarda la **tarifa** de un parking. Solo se escribe el día que cambia; los demás están vacíos. ¿Cómo rellenas los huecos?',
      opciones: [
        'Con `ffill()`: hasta que se escribe otra, vale la última',
        'Con `interpolate()`: es lo mejor en cualquier serie temporal',
        'Con la media de la columna',
        'Con `bfill()`: se copia la tarifa siguiente',
      ],
      correcta: 0,
      explicacion: 'Una tarifa no sube poco a poco: da saltos. `interpolate` inventaría precios que nadie ha pagado, y `bfill` cobraría hoy la subida **del mes que viene**.',
    },
    {
      pregunta: '¿Qué se muestra?',
      codigoPregunta: `import pandas as pd

agua = pd.Series([10, None, None, 40])
print(list(agua.interpolate()), agua.ffill()[2])`,
      opciones: ['`[10.0, 20.0, 30.0, 40.0] 10.0`', '`[10.0, 25.0, 25.0, 40.0] 10.0`', '`[10.0, 20.0, 30.0, 40.0] 40.0`', '`[10.0, 10.0, 10.0, 40.0] 20.0`'],
      correcta: 0,
      explicacion: '`interpolate` reparte el camino de 10 a 40 en tres pasos iguales. `ffill` copia **hacia adelante** el último conocido, el 10. El 25 sería la media, que no mira el orden.',
    },
    {
      pregunta: 'Las ventas de un bar suben cada fin de semana. Quieres ver si el negocio crece. ¿Qué media móvil usas?',
      opciones: [
        'De 7 días: cada media lleva una semana completa',
        'De 2 días: se parece más a los datos',
        'De 10 días: cuanto más larga, mejor',
        'Ninguna: basta con comparar el lunes con el domingo',
      ],
      correcta: 0,
      explicacion: 'Si la ventana mide lo mismo que el **patrón**, todos los días pesan igual y el dibujo semanal desaparece. Con 10, unas medias llevan dos fines de semana y otras, uno.',
    },
    {
      pregunta: 'La tienda A pierde 20 ventas al mes, con una media de 4.000. La B pierde 5, con una media de 50. ¿Cuál te preocupa más?',
      opciones: [
        'La B: cae un 10 % al mes; la A, un 0,5 %',
        'La A: pierde cuatro veces más ventas',
        'Las dos igual: las dos tienen la pendiente negativa',
        'Ninguna: hace falta saber el último mes',
      ],
      correcta: 0,
      explicacion: 'La pendiente depende del **tamaño** de la serie. Entre la media, se pueden comparar: 5 de 50 es un 10 %, y a ese ritmo la B se queda sin ventas en menos de un año.',
    },
    {
      pregunta: 'Una tabla tiene 20 tiendas y una columna por cada mes de 2025. Haces `pd.melt(df, id_vars=["tienda"], var_name="mes", value_name="ventas")`. ¿Qué sale?',
      opciones: [
        '240 filas y 3 columnas: una fila por tienda y mes',
        '20 filas y 3 columnas: una fila por tienda',
        '12 filas y 20 columnas: una fila por mes',
        '20 filas y 13 columnas: la misma tabla, ordenada',
      ],
      correcta: 0,
      explicacion: 'Las 12 columnas de meses se apilan en dos, `mes` y `ventas`: 20 × 12 = **240** filas. Así ya puedes hacer `groupby("mes")`.',
    },
  ],
};
