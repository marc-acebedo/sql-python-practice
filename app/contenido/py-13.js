// Tema PY-13 · Pandas: combinar y guardar
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// `librerias`: se descargan mientras lees. `archivos`: los CSV de app/datos/ que lee el código.
// Todas las tablas pequeñas son inventadas, con alguna trampa puesta a propósito (claves que no cuadran, fichas repetidas…).
// Lo que guarda un `to_csv` dura una ejecución: la carpeta se limpia cada vez (python-worker.js).

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  librerias: ['pandas'],

  paraQue: 'En una empresa los datos nunca vienen en un solo archivo: un CSV por mes, las ventas por un lado y los precios por otro, lo facturado aquí y lo cobrado allí. En este tema aprendes a **apilar** tablas, a **unirlas** por una clave (el `JOIN` de SQL, en Python) y a **guardar** el resultado para enviarlo. Y sobre todo, a comprobar que por el camino no se ha perdido ni repetido nada.',

  explicacion: {
    bullets: [
      '`pd.concat([a, b])` **apila** tablas con las mismas columnas: enero, debajo febrero, debajo marzo. Es el `UNION ALL` de SQL.',
      'Las tablas van **dentro de una lista**, con corchetes. `ignore_index=True` numera las filas de nuevo: 0, 1, 2…',
      '`concat` junta las columnas por su **nombre**. Si en un archivo se llama `uds` y en otro `unidades`, salen dos columnas medio vacías.',
      '`pd.merge(a, b, on="clave")` **une** dos tablas buscando la misma clave en las dos. Es el `JOIN`.',
      '`how` dice qué filas se quedan: `"inner"` (las que tienen pareja), `"left"` (todas las de la primera) u `"outer"` (todas). Si no pones nada, es `"inner"`, y las demás **desaparecen sin avisar**.',
      'Si la clave se llama distinto en cada tabla: `left_on="codigo", right_on="ref"`.',
      'Las filas sin pareja quedan con huecos. `isnull()` te dice cuáles son: es el anti-join de SQL.',
      'Si una clave se repite en la segunda tabla, las filas de la primera **se multiplican** y las sumas se inflan. Compara siempre el total antes y después.',
      '`df.to_csv("resumen.csv", index=False)` guarda la tabla en un archivo. Sin `index=False`, se cuela una columna con los números de fila.',
    ],
    sintaxis: [
      { codigo: 'todo = pd.concat([enero, febrero], ignore_index=True)', nota: 'Una tabla debajo de la otra.' },
      { codigo: 'juntas = pd.concat([a, b], axis=1)', nota: 'Una al lado de la otra. **No** mira ninguna clave: pega la fila 0 con la 0.' },
      { codigo: 'union = pd.merge(ventas, productos, on="codigo", how="left")', nota: 'Las dos tablas, la clave común y qué filas se quedan.' },
      { codigo: 'union = pd.merge(a, b, left_on="codigo", right_on="ref")', nota: 'La clave se llama distinto: primero la de la izquierda.' },
      { codigo: 'sin_pareja = union[union["precio"].isnull()]', nota: 'Tras un `"left"`: las filas que no han encontrado pareja.' },
      { codigo: 'union.to_csv("ventas_limpias.csv", index=False)', nota: 'Guardar en un CSV, sin los números de fila.' },
    ],
    operadoresTitulo: 'Los tipos de unión (A tiene las claves 1 y 2; B, las claves 2 y 3)',
    operadoresColumnas: ['Escribes', 'Qué filas quedan'],
    operadores: [
      { op: 'how="inner"', significa: 'solo las que están en las dos. Es el `INNER JOIN`', ejemplo: '2' },
      { op: 'how="left"', significa: 'todas las de A; lo de B, vacío si falta. Es el `LEFT JOIN`', ejemplo: '1, 2' },
      { op: 'how="right"', significa: 'todas las de B. Es el `RIGHT JOIN`', ejemplo: '2, 3' },
      { op: 'how="outer"', significa: 'todas las de las dos. Es el `FULL OUTER JOIN`', ejemplo: '1, 2, 3' },
      { op: 'pd.concat([A, B])', significa: 'las de A y debajo las de B, sin emparejar. Es el `UNION ALL`', ejemplo: '1, 2, 2, 3' },
    ],
    ejemplos: [
      {
        titulo: 'concat: apilar tablas y ponerlas de lado',
        codigo: `import pandas as pd

europa = pd.DataFrame({
    "pais": ["España", "Francia", "Alemania"],
    "poblacion": [48, 67, 83]
})
asia = pd.DataFrame({
    "pais": ["Japón", "Corea del Sur", "China"],
    "poblacion": [125, 52, 1410]
})

# Una debajo de la otra
paises = pd.concat([europa, asia], ignore_index=True)
print(paises)

# Una al lado de la otra
info = pd.DataFrame({
    "continente": ["Europa", "Europa", "Europa", "Asia", "Asia", "Asia"],
    "pib_persona": [36000, 43000, 46000, 42000, 33000, 12500]
})
completa = pd.concat([paises, info], axis=1)
print(completa)`,
        comentarios: [
          'Tres filas más tres filas: seis. Las columnas se llaman igual en las dos tablas, y por eso encajan.',
          'Con `axis=1` se pega por la derecha: la fila 0 con la 0, la 1 con la 1… Funciona aquí porque `info` está escrita **en el mismo orden**.',
          'Si no estás seguro del orden, no pegues: une por una clave, con `merge`.',
        ],
        minireto: {
          pregunta: 'Quita `ignore_index=True` y ejecuta. ¿Qué cambia en la primera tabla?',
          respuesta: 'Los números de la izquierda: 0, 1, 2, 0, 1, 2. Cada fila conserva el que tenía, y ahora hay dos filas "0". Además, el `axis=1` de abajo falla, porque pandas ya no sabe cuál de las dos es la 0.',
        },
      },
      {
        titulo: 'merge: unir por una clave (inner, left y outer)',
        codigo: `import pandas as pd

demografia = pd.DataFrame({
    "pais": ["España", "Francia", "Alemania", "Italia"],
    "poblacion": [48, 67, 83, 59]
})
economia = pd.DataFrame({
    "pais": ["España", "Alemania", "Italia", "Japón"],
    "pib": [1.6, 4.0, 2.1, 5.0]
})

# Solo los países que están en las dos
print(pd.merge(demografia, economia, on="pais", how="inner"))

# Todos los de demografia, tengan o no PIB
print(pd.merge(demografia, economia, on="pais", how="left"))

# Todos los de las dos
print(pd.merge(demografia, economia, on="pais", how="outer"))`,
        comentarios: [
          'Francia no tiene PIB y Japón no tiene población: con `inner` no sale ninguno de los dos.',
          'Con `left` vuelve Francia, con un `NaN`. Es el `NULL` que verías en SQL.',
          'Con `outer` salen los cinco. Al haber huecos, la población se ve con decimales: `48.0`.',
          'También se puede escribir `demografia.merge(economia, on="pais")`: es lo mismo.',
        ],
        minireto: {
          pregunta: 'Cambia el orden: `pd.merge(economia, demografia, on="pais", how="left")`. ¿Qué país entra y cuál sale?',
          respuesta: 'Entra Japón y sale Francia: ahora la primera tabla es `economia`, y esa es la que se conserva entera. En un `left`, el orden importa.',
        },
      },
      {
        titulo: 'Claves con nombre distinto, y quién no tiene pareja',
        codigo: `import pandas as pd

productos = pd.DataFrame({
    "codigo": ["LAM", "SIL", "MES", "SOF"],
    "producto": ["Lámpara", "Silla", "Mesa", "Sofá"]
})
proveedores = pd.DataFrame({
    "ref": ["LAM", "MES", "SOF", "CAM"],
    "proveedor": ["Luzia", "Roble", "Nube", "Sueños"]
})

# codigo y ref son el mismo dato, con otro nombre
union = pd.merge(productos, proveedores, left_on="codigo", right_on="ref", how="left")
print(union)

# Los productos que se han quedado sin proveedor
sin_proveedor = union[union["ref"].isnull()]
print("Sin proveedor:", list(sin_proveedor["producto"]))`,
        comentarios: [
          '`left_on` es la columna de la **primera** tabla y `right_on`, la de la segunda.',
          'En el resultado salen las dos claves. Un hueco en `ref` quiere decir "no he encontrado pareja".',
          'Este filtro es el `LEFT JOIN … WHERE B.clave IS NULL` de SQL. Hazlo después de cada `left`: suele descubrir códigos mal escritos.',
        ],
        minireto: {
          pregunta: 'Escribe `"sil"`, en minúsculas, en el código de la silla, y añade `"SIL"` y `"Pino"` a los proveedores. ¿Encuentra pareja?',
          respuesta: 'No: para pandas, `"sil"` y `"SIL"` son textos distintos. No da ningún error; la silla se queda sin proveedor y ya está.',
        },
      },
      {
        titulo: 'Cuidado: una clave repetida infla las sumas',
        codigo: `import pandas as pd

pedidos = pd.DataFrame({
    "pedido": [1, 2, 3],
    "cliente": ["Ana", "Luis", "Ana"],
    "importe": [100, 50, 30]
})
# Ana está dos veces: tiene dos teléfonos
telefonos = pd.DataFrame({
    "cliente": ["Ana", "Ana", "Luis"],
    "telefono": ["600 111", "600 222", "600 333"]
})

union = pd.merge(pedidos, telefonos, on="cliente", how="left")
print(union)

print("Filas:", pedidos.shape[0], "antes y", union.shape[0], "después")
print("Total:", pedidos["importe"].sum(), "antes y", union["importe"].sum(), "después")`,
        comentarios: [
          'Cada pedido de Ana sale **una vez por teléfono**: sus 130 € se cuentan dos veces.',
          'Pandas no avisa, porque para él está bien: ha hecho todas las parejas posibles. En SQL pasa lo mismo.',
          'La comprobación son dos líneas: filas y total, antes y después. Si cambian, busca la clave repetida con `telefonos["cliente"].duplicated().sum()`.',
        ],
        minireto: {
          pregunta: 'Añade `telefonos = telefonos.groupby("cliente")["telefono"].count().reset_index()` antes del `merge`. ¿Qué total sale?',
          respuesta: '180, el bueno. Al agrupar antes, cada cliente ocupa una sola fila (aquí, con cuántos teléfonos tiene), y ya no hay nada que multiplicar.',
        },
      },
      {
        titulo: 'to_csv: guardar el resultado',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

grupos = world_pop.groupby("Continent")["2022 Population"]
resumen = grupos.agg(["min", "max"]).reset_index()

# Guardar, sin los números de fila
resumen.to_csv("resumen.csv", index=False)

# Volver a leerlo, para comprobar que ha quedado bien
comprobar = pd.read_csv("resumen.csv")
print(list(comprobar.columns))
comprobar`,
        comentarios: [
          'El `reset_index()` es importante: tras un `groupby`, el continente es la **etiqueta** de la fila, y `index=False` no guarda las etiquetas. Sin él, el archivo tendría números sin nombre.',
          '`to_csv` no enseña nada en pantalla. Por eso conviene volver a leer el archivo.',
          'En Colab, el archivo aparece en el panel de la izquierda (📁) y desde ahí se descarga. En la app solo dura una ejecución.',
          'Si ya existe un archivo con ese nombre, lo **sustituye** sin preguntar. No uses el nombre del original.',
        ],
        minireto: {
          pregunta: 'Quita `, index=False` y ejecuta. ¿Qué columna nueva aparece?',
          respuesta: '`Unnamed: 0`: son los números de fila, guardados como si fueran un dato más. Es la señal de que alguien se olvidó del `index=False`.',
        },
      },
      {
        titulo: 'Un informe rápido de una tabla (y Pandas Profiling)',
        archivos: ['world_population.csv'],
        codigo: `import pandas as pd

world_pop = pd.read_csv("world_population.csv")

# Lo básico, a mano
print("Filas y columnas:", world_pop.shape)
print("Huecos:", world_pop.isnull().sum().sum())
print("Filas repetidas:", world_pop.duplicated().sum())
print("Continentes:", world_pop["Continent"].nunique())
print(world_pop["2022 Population"].describe())

# Lo mismo y mucho más, de una vez. Solo en Colab (quita las #):
# !pip install ydata-profiling
# from ydata_profiling import ProfileReport
# informe = ProfileReport(world_pop, title="Población mundial")
# informe.to_file("informe.html")`,
        comentarios: [
          '`ydata-profiling` (antes, Pandas Profiling) crea una página web con todo: tipos, huecos, repetidos, un gráfico por columna y qué columnas van juntas.',
          'En la app no funciona, porque necesita piezas que el navegador no tiene. Pruébalo en Colab: `!pip install` descarga la librería y solo hace falta una vez por sesión.',
          'Sirve para **empezar**: te dice dónde mirar. No sabe qué significa un hueco ni si dos tablas encajan; eso lo decides tú.',
        ],
        minireto: {
          pregunta: 'En el `describe()`, compara `mean` (la media) con `50%` (la mediana). ¿Qué te dicen los países del mundo?',
          respuesta: 'La media ronda los 37 millones y la mediana, los 6,7. La mitad de los países son pequeños, y unos pocos enormes tiran de la media hacia arriba.',
        },
      },
    ],
    erroresTipicos: [
      'Escribir `pd.concat(enero, febrero)`: las tablas van en una **lista**, `pd.concat([enero, febrero])`.',
      'Olvidar el `how`: por defecto es `"inner"`, y lo que no tiene pareja se borra sin decir nada.',
      'Unir con una tabla que repite la clave y sumar después: el total sale inflado. Quita los repetidos o agrupa **antes** de unir.',
      'Si las dos tablas tienen otra columna con el mismo nombre, pandas las llama `importe_x` e `importe_y`. Por eso `union["importe"]` "no existe".',
    ],
  },

  video: { pendiente: true },

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Una tienda une sus clientes con sus pedidos de dos formas y cuenta las filas. ¿Qué se muestra?',
      codigo: `import pandas as pd

clientes = pd.DataFrame({
    "cliente": [1, 2, 3, 4],
    "nombre": ["Ana", "Luis", "Marta", "Jorge"]
})
pedidos = pd.DataFrame({
    "cliente": [1, 1, 3, 9],
    "importe": [20, 35, 50, 10]
})

a = pd.merge(clientes, pedidos, on="cliente", how="inner")
b = pd.merge(clientes, pedidos, on="cliente", how="left")
print(a.shape[0], b.shape[0])`,
      opciones: [
        { texto: '`3 5`', porque: 'Con `inner`: los dos pedidos de Ana y el de Marta. Con `left` se añaden Luis y Jorge, que no han comprado. El pedido del cliente 9 no sale en ninguna de las dos: ese cliente no está en la primera tabla.' },
        { texto: '`3 4`', porque: 'El `inner` está bien. Pero el `left` no da una fila por cliente: Ana tiene dos pedidos, así que ocupa dos filas. Son 3 más Luis y Jorge.' },
        { texto: '`2 4`', porque: 'Has contado clientes. Al unir, un cliente sale tantas veces como pedidos tiene, y Ana tiene dos.' },
        { texto: '`4 4`', porque: '`merge` no pega las filas por su posición: busca la misma clave en las dos tablas. Y el cliente 9 no está en `clientes`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un supermercado quiere retirar los productos que **no se han vendido** este mes. Tiene el catálogo completo en `productos` y una fila por venta en `ventas`. ¿Con qué línea empiezas?',
      codigo: `import pandas as pd

productos = pd.DataFrame({
    "codigo": ["P1", "P2", "P3", "P4"],
    "nombre": ["Arroz", "Tahini", "Leche", "Kimchi"]
})
ventas = pd.DataFrame({
    "codigo": ["P1", "P3", "P3", "P1"],
    "unidades": [2, 6, 1, 3]
})
print(productos)
print(ventas)`,
      opciones: [
        { texto: '`pd.merge(productos, ventas, on="codigo", how="left")`', porque: 'Se quedan todos los productos, y Tahini y Kimchi salen con un hueco en `unidades`. Después basta con filtrar esos huecos con `isnull()`.' },
        { texto: '`pd.merge(productos, ventas, on="codigo")`', porque: 'Sin `how` es un `inner`: borra justo los productos sin ventas, que son los que buscas.' },
        { texto: '`pd.merge(ventas, productos, on="codigo", how="left")`', porque: 'El `left` conserva la **primera** tabla, y aquí es `ventas`. Un producto que no se ha vendido no está en ella, así que tampoco sale.' },
        { texto: '`pd.concat([productos, ventas])`', porque: 'Eso pone una tabla debajo de la otra, sin emparejar nada. `concat` es para tablas con las mismas columnas, como dos meses de ventas.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una academia de idiomas apunta a sus alumnos en dos listas, una por turno. Los pagos los lleva otra persona en su propia hoja. Antes de llamar a nadie, quieren saber **quién no ha pagado** este mes.',
      enunciado: 'Completa los huecos: el método que apila las dos listas, el valor que hace que las filas se numeren de nuevo, el método que une cada alumno con su pago y el tipo de unión que **conserva a todos los alumnos**.',
      plantilla: `import pandas as pd

manana = pd.DataFrame({"alumno": ["Ana", "Luis", "Marta"], "nivel": ["B1", "B2", "B1"]})
tarde = pd.DataFrame({"alumno": ["Jorge", "Eva"], "nivel": ["C1", "B2"]})
pagos = pd.DataFrame({"alumno": ["Eva", "Ana", "Marta"], "pagado": [90, 80, 80]})

alumnos = pd.[[concat]]([manana, tarde], ignore_index=[[True]])
print("Alumnos:", alumnos.shape[0])

union = pd.[[merge]](alumnos, pagos, on="alumno", how="[[left]]")
deben = union[union["pagado"].isnull()]
print("No han pagado:", list(deben["alumno"]))`,
      solucion: `import pandas as pd

manana = pd.DataFrame({"alumno": ["Ana", "Luis", "Marta"], "nivel": ["B1", "B2", "B1"]})
tarde = pd.DataFrame({"alumno": ["Jorge", "Eva"], "nivel": ["C1", "B2"]})
pagos = pd.DataFrame({"alumno": ["Eva", "Ana", "Marta"], "pagado": [90, 80, 80]})

alumnos = pd.concat([manana, tarde], ignore_index=True)
print("Alumnos:", alumnos.shape[0])

union = pd.merge(alumnos, pagos, on="alumno", how="left")
deben = union[union["pagado"].isnull()]
print("No han pagado:", list(deben["alumno"]))`,
      salida: `Alumnos: 5
No han pagado: ['Luis', 'Jorge']`,
      pruebas: [
        ['alumnos.shape == (5, 2)', '`alumnos` tendría que tener 5 filas y 2 columnas: una lista debajo de la otra. Eso lo hace `concat`.'],
        ['list(alumnos.index) == [0, 1, 2, 3, 4]', 'Las filas tendrían que ir numeradas del 0 al 4. Para eso, `ignore_index` tiene que valer `True`.'],
        ['union.shape[0] != 3', 'En `union` solo quedan los que han pagado, así que nunca saldrá quién debe. Con `left` se conservan todos los alumnos.'],
        ["sorted(deben['alumno']) == ['Jorge', 'Luis']", 'Tendrían que deber Luis y Jorge. ¿Has unido con `merge` y con `how="left"`?'],
      ],
      pistas: [
        'Son dos operaciones distintas: juntar dos listas iguales (apilar) y añadir a cada alumno un dato de otra tabla (unir).',
        'Apilar es `concat` y unir, `merge`. `ignore_index` se activa con `True`. Y para no perder a nadie de la primera tabla, `left`.',
      ],
      explicacion: [
        ['alumnos = pd.concat([manana, tarde], ignore_index=True)', 'Las dos listas tienen las mismas columnas, así que se apilan: 3 y 2, 5 alumnos.'],
        ['union = pd.merge(alumnos, pagos, on="alumno", how="left")', 'Todos los alumnos, con su pago al lado si lo hay.'],
        ['deben = union[union["pagado"].isnull()]', 'El hueco es la respuesta: no hay pago con ese nombre.'],
      ],
      errores: [
        'Usar `inner`: saldría "No han pagado: []" y la academia pensaría que está todo cobrado. Es un fallo que tranquiliza, y por eso es peligroso.',
        'Unir por el nombre en un caso real: si hay dos Anas, se mezclan sus pagos, y si alguien escribe "Marta G.", parecerá que Marta debe. Para eso existen los códigos de alumno.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      archivos: ['almacen_norte.csv', 'almacen_sur.csv'],
      contexto: 'Una tienda de montaña tiene dos almacenes. Cada encargado mira **solo su lista** y pide comprar todo lo que baja de 10 unidades. La jefa de compras sospecha que se está comprando de más: quizá lo que falta en un almacén sobra en el otro. (Datos inventados.)',
      enunciado: 'Carga los dos archivos en `norte` y `sur` y:\n• Añade a cada tabla la columna `almacen`, con el texto `Norte` o `Sur`.\n• Guarda en `stock` las dos tablas apiladas, con las filas numeradas de nuevo.\n• Guarda en `avisos` las filas de `stock` con menos de 10 `unidades`, y muéstrala.\n• Guarda en `total` las unidades de cada `producto` entre los dos almacenes.\n• Guarda en `comprar` los productos que tienen **menos de 10 en total**, y muéstralo.',
      salida: `           producto  unidades almacen
0   Tienda 2 plazas         3   Norte
2           Mochila         6   Norte
4          Hornillo         4   Norte
7          Bastones         8     Sur
9          Hornillo         3     Sur
11   Saco de dormir         7     Sur
producto
Bastones    8
Hornillo    7
Name: unidades, dtype: int64`,
      solucion: `import pandas as pd

norte = pd.read_csv("almacen_norte.csv")
sur = pd.read_csv("almacen_sur.csv")

norte["almacen"] = "Norte"
sur["almacen"] = "Sur"
stock = pd.concat([norte, sur], ignore_index=True)

avisos = stock[stock["unidades"] < 10]
print(avisos)

total = stock.groupby("producto")["unidades"].sum()
comprar = total[total < 10]
print(comprar)`,
      tambienValen: [
        `import pandas as pd
tablas = []
for nombre in ["Norte", "Sur"]:
    t = pd.read_csv(f"almacen_{nombre.lower()}.csv")
    t["almacen"] = nombre
    tablas.append(t)
norte = tablas[0]
sur = tablas[1]
stock = pd.concat(tablas).reset_index(drop=True)
avisos = stock[stock.unidades <= 9]
print(avisos)
total = stock.groupby("producto").unidades.sum()
comprar = total[total <= 9]
print(comprar)`,
      ],
      pruebas: [
        ["'almacen' in norte.columns and 'almacen' in sur.columns", 'Falta la columna `almacen` en alguna de las dos tablas. Se añade **antes** de apilar: `norte["almacen"] = "Norte"`.'],
        ['stock.shape == (12, 3)', '`stock` tendría que tener 12 filas y 3 columnas: las 6 de cada almacén, una tabla debajo de la otra.'],
        ['list(stock.index) == list(range(12))', 'Las filas de `stock` no están numeradas de nuevo: hay números repetidos. Añade `ignore_index=True` al `concat`.'],
        ["(stock['almacen'] == 'Norte').sum() == 6 and (stock['almacen'] == 'Sur').sum() == 6", 'En `almacen` tendría que haber 6 filas con `Norte` y 6 con `Sur`, con la primera letra en mayúscula.'],
        ['avisos.shape[0] == 6', '`avisos` tendría que tener 6 filas: las de `stock` con menos de 10 unidades.'],
        ["total['Mochila'] == 44 and total['Hornillo'] == 7", '`total` tendría que sumar los dos almacenes: 44 mochilas y 7 hornillos. Agrupa `stock` por `producto` y suma `unidades`.'],
        ["sorted(comprar.index) == ['Bastones', 'Hornillo']", 'En `comprar` tendrían que quedar solo Bastones y Hornillo. El filtro va sobre `total`, no sobre `stock`.'],
      ],
      pistas: [
        'Las dos tablas tienen las mismas columnas, así que se apilan. Pero al apilarlas ya no sabrías de qué almacén es cada fila: por eso se apunta antes. Lo demás son dos filtros, uno antes de agrupar y otro después.',
        'Una columna con el mismo texto en todas las filas: `norte["almacen"] = "Norte"`. Apilar: `pd.concat([norte, sur], ignore_index=True)`. El total: `stock.groupby("producto")["unidades"].sum()`, y se filtra con `total[total < 10]`.',
      ],
      explicacion: [
        ['norte["almacen"] = "Norte"', 'Un solo texto a la derecha: pandas lo repite en todas las filas. Es la "etiqueta de origen" que ponías en un `UNION`.'],
        ['stock = pd.concat([norte, sur], ignore_index=True)', 'Da igual que los productos estén en otro orden: aquí no se empareja nada.'],
        ['total = stock.groupby("producto")["unidades"].sum()', 'Los productos que están en los dos almacenes se suman; los que están en uno, se quedan igual.'],
        ['comprar = total[total < 10]', 'El mismo límite, pero con lo que hay de verdad en la empresa.'],
      ],
      errores: [
        'Comprar los 6 avisos: solo **2 productos** hacen falta (bastones y hornillos). Los otros avisos (tiendas, mochilas y sacos) se arreglan con una furgoneta: en el otro almacén hay más de 30 de cada.',
        'Olvidar lo que cuesta mover: trasladar también tiene un precio. Con los datos dirías "no compres todavía"; para decidir del todo falta comparar el transporte con la compra.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      archivos: ['tiendas_pais.csv', 'world_population.csv'],
      contexto: 'Una cadena de ropa quiere abrir su próxima tienda en el país donde ahora **hay más gente por cada tienda**. Tiene su lista de tiendas por país (inventada) y tú tienes la población mundial. El país viene con su código, pero en cada archivo la columna se llama de una forma: `codigo` y `CCA3`.',
      enunciado: 'Carga `tiendas_pais.csv` en `tiendas` y `world_population.csv` en `mundo` y:\n• Guarda en `union` las tiendas con los datos de su país, **sin perder ninguna fila** de `tiendas`.\n• Guarda en `sin_pareja` las filas que no han encontrado país, y muestra la **lista** de sus códigos.\n• Añade a `union` la columna `por_tienda`: los **millones** de habitantes de 2022 (`2022 Population`) que tocan a cada tienda, con dos decimales.\n• Muestra `codigo`, `tiendas` y `por_tienda`, de más a menos habitantes por tienda.\n• Guarda en `elegido` el código del primero.',
      salida: `Sin pareja: ['UK']
  codigo  tiendas  por_tienda
5    ITA        9        6.56
1    FRA       18        3.79
4    DEU       22        3.78
6    POL       11        3.35
0    ESP       40        1.19
2    PRT       12        0.90
3     UK       20         NaN
Próxima tienda: ITA`,
      solucion: `import pandas as pd

tiendas = pd.read_csv("tiendas_pais.csv")
mundo = pd.read_csv("world_population.csv")

union = pd.merge(tiendas, mundo, left_on="codigo", right_on="CCA3", how="left")

sin_pareja = union[union["CCA3"].isnull()]
print(f"Sin pareja: {list(sin_pareja['codigo'])}")

union["por_tienda"] = round(union["2022 Population"] / union["tiendas"] / 1000000, 2)
ranking = union.sort_values(by="por_tienda", ascending=False)
print(ranking[["codigo", "tiendas", "por_tienda"]])

elegido = ranking.iloc[0]["codigo"]
print(f"Próxima tienda: {elegido}")`,
      tambienValen: [
        `import pandas as pd
tiendas = pd.read_csv("tiendas_pais.csv")
mundo = pd.read_csv("world_population.csv")
union = tiendas.merge(mundo[["CCA3", "2022 Population"]], how="left", left_on="codigo", right_on="CCA3")
sin_pareja = union[union["2022 Population"].isnull()]
print("Sin pareja:", list(sin_pareja.codigo))
union["por_tienda"] = (union["2022 Population"] / 1e6 / union["tiendas"]).round(2)
union = union.sort_values("por_tienda", ascending=False)
print(union[["codigo", "tiendas", "por_tienda"]])
elegido = union["codigo"].iloc[0]
print("Próxima tienda:", elegido)`,
      ],
      pruebas: [
        ["union.shape[0] != 6", '`union` tiene 6 filas y en `tiendas` hay 7: se ha perdido un país. Sin `how="left"`, los que no tienen pareja desaparecen.'],
        ["union.shape[0] == 7 and '2022 Population' in union.columns", '`union` tendría que tener las 7 filas de `tiendas`, con las columnas de `mundo` al lado. La primera tabla del `merge` es `tiendas`.'],
        ["list(sin_pareja['codigo']) == ['UK']", '`sin_pareja` tendría que tener una fila, la de `UK`: es la que tiene un hueco en las columnas que vienen de `mundo`.'],
        ["'por_tienda' in union.columns", 'Falta la columna `por_tienda` en `union`.'],
        ["union.loc[union['codigo'] == 'ITA', 'por_tienda'].tolist() == [6.56]", 'En Italia, `por_tienda` tendría que valer 6.56: su población de 2022, entre sus 9 tiendas, entre 1000000, con dos decimales.'],
        ["str(elegido) == 'ITA'", '`elegido` tendría que ser `ITA`: el país con más habitantes por tienda.'],
      ],
      pistas: [
        'La clave se llama distinto en cada archivo: hay que decir las dos. Y como no quieres perder ninguna tienda, piensa cuál es la primera tabla y qué tipo de unión la conserva entera.',
        '`pd.merge(tiendas, mundo, left_on="codigo", right_on="CCA3", how="left")`. Sin pareja: `union[union["CCA3"].isnull()]`. La columna es una división entre dos columnas y luego entre 1000000. El primero de la tabla ordenada: `.iloc[0]["codigo"]`.',
      ],
      explicacion: [
        ['union = pd.merge(tiendas, mundo, left_on="codigo", right_on="CCA3", how="left")', 'Mismo dato con dos nombres: primero el de la tabla de la izquierda.'],
        ['sin_pareja = union[union["CCA3"].isnull()]', 'La comprobación de después de cada `left`. Aquí caza el `UK`.'],
        ['union["por_tienda"] = round(union["2022 Population"] / union["tiendas"] / 1000000, 2)', 'Con un hueco en la población, el resultado también es un hueco. No da error.'],
        ['ranking = union.sort_values(by="por_tienda", ascending=False)', 'Los huecos van siempre al final.'],
      ],
      errores: [
        'Seguir sin mirar quién falta: el Reino Unido **sí** está en el archivo del mundo, pero con el código `GBR`, no `UK`. Aquí no cambia el resultado (tendría 3,38 millones por tienda, y seguiría ganando Italia), pero eso solo lo sabes después de comprobarlo.',
        'Decir "abre en Italia" y nada más: mucha gente por tienda también puede querer decir que allí la marca no funciona. Es una lista de dónde mirar primero, no la decisión.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      archivos: ['gimnasio_socios.csv', 'gimnasio_reservas.csv'],
      contexto: 'Un gimnasio sabe que quien **paga y no viene** acaba dándose de baja. Quiere llamar a esos socios antes de que lo hagan, y saber cuánto dinero al mes está en juego. Los socios están en un archivo y las reservas de clases, en otro. (Datos inventados.)',
      enunciado: 'Carga los dos archivos en `socios` y `reservas` y:\n• Guarda en `union` todos los socios con sus reservas, también los que no tienen ninguna.\n• Muestra cuántos socios hay y cuántas filas tiene `union`.\n• Guarda en `inactivos` los socios **sin ninguna reserva**, y muestra su `nombre` y su `cuota`.\n• Guarda en `en_riesgo` cuánto suman sus cuotas, y en `pct_riesgo`, qué porcentaje es de lo que pagan **todos los socios** al mes, con un decimal.',
      salida: `Socios: 12 · Filas al unir: 22
   nombre  cuota
7   Carla     49
12   Fran     49
15   Hugo     29
21   Nico     49
En riesgo: 176 € al mes (37.6 %)`,
      solucion: `import pandas as pd

socios = pd.read_csv("gimnasio_socios.csv")
reservas = pd.read_csv("gimnasio_reservas.csv")

union = pd.merge(socios, reservas, on="socio", how="left")
print(f"Socios: {socios.shape[0]} · Filas al unir: {union.shape[0]}")

inactivos = union[union["reserva"].isnull()]
print(inactivos[["nombre", "cuota"]])

en_riesgo = inactivos["cuota"].sum()
pct_riesgo = round(en_riesgo / socios["cuota"].sum() * 100, 1)
print(f"En riesgo: {en_riesgo} € al mes ({pct_riesgo} %)")`,
      tambienValen: [
        `import pandas as pd
socios = pd.read_csv("gimnasio_socios.csv")
reservas = pd.read_csv("gimnasio_reservas.csv")
union = pd.merge(reservas, socios, on="socio", how="right")
print(f"Socios: {len(socios)} · Filas al unir: {len(union)}")
inactivos = union[union["clase"].isnull()]
print(inactivos[["nombre", "cuota"]])
en_riesgo = sum(inactivos["cuota"])
total = socios["cuota"].sum()
pct_riesgo = round(100 * en_riesgo / total, 1)
print(f"En riesgo: {en_riesgo} € al mes ({pct_riesgo} %)")`,
      ],
      pruebas: [
        ['union.shape[0] != 18', '`union` solo tiene las 18 reservas: faltan los socios que no han reservado, que son los que buscas. Conserva la tabla de socios entera, con `how="left"`.'],
        ['union.shape[0] == 22', '`union` tendría que tener 22 filas: 18 reservas y 4 socios sin ninguna.'],
        ["sorted(inactivos['nombre']) == ['Carla', 'Fran', 'Hugo', 'Nico']", 'Los inactivos tendrían que ser Carla, Fran, Hugo y Nico: los que tienen un hueco en las columnas de `reservas`.'],
        ['en_riesgo == 176', '`en_riesgo` tendría que valer 176: la suma de las cuotas de `inactivos`.'],
        ['pct_riesgo != 20.5', 'Has dividido entre la suma de cuotas de `union`, y ahí la cuota de un socio se repite por cada reserva. Lo que pagan todos está en `socios`.'],
        ['pct_riesgo == 37.6', '`pct_riesgo` tendría que valer 37.6: los 176 € entre los 468 € que pagan todos los socios, por 100.'],
      ],
      pistas: [
        'Es el anti-join de SQL: unir conservando todos los socios y quedarse con los que tienen hueco en la otra parte. Para el porcentaje, piensa de qué tabla sacas el total: en una de las dos, algunas cuotas están repetidas.',
        '`pd.merge(socios, reservas, on="socio", how="left")` y después `union[union["reserva"].isnull()]`. El total bueno es `socios["cuota"].sum()`.',
      ],
      explicacion: [
        ['union = pd.merge(socios, reservas, on="socio", how="left")', 'Una fila por reserva, más una por cada socio que no tiene ninguna.'],
        ['inactivos = union[union["reserva"].isnull()]', 'Cada inactivo sale **una sola vez**: no hay reservas que lo repitan. Por eso sus cuotas sí se pueden sumar aquí.'],
        ['pct_riesgo = round(en_riesgo / socios["cuota"].sum() * 100, 1)', 'El total sale de `socios`, donde cada uno está una vez. En `union`, la cuota de Ana está cinco.'],
      ],
      errores: [
        'Sumar las cuotas de `union`: da 858 € cuando el gimnasio cobra 468. El riesgo parecería del 20,5 % en lugar del **37,6 %**.',
        'Dar solo el total: de los cuatro, **tres pagan la cuota más cara** (49 €), y solo hay cuatro socios que la paguen. Quizá esa cuota ofrece algo que no usan. Ese es el hallazgo que hay que contar.',
        'Dar por hecho que "sin reserva" es "no viene": pueden ir a la sala de máquinas, que no se reserva. Antes de llamar, mira si hay datos de la entrada.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      archivos: ['facturas.csv', 'cobros.csv'],
      contexto: 'Un distribuidor de bebidas ha facturado 5235 € este mes y en el banco han entrado 4210. Alguien ha dicho: "Falta un cliente por pagar, y ya está". Tu trabajo es **cuadrar las dos listas** factura por factura, porque una resta no dice qué ha pasado. (Datos inventados.)',
      enunciado: 'Carga los archivos en `facturas` y `cobros` y:\n• Guarda en `cuadre` la unión de las dos por `factura`, **sin perder ninguna fila de ninguna**.\n• Guarda en `sin_cobrar` las facturas que no tienen cobro.\n• Guarda en `sin_factura` los cobros que no tienen factura.\n• Guarda en `distintas` las que están en las dos, pero con un `cobrado` distinto del `importe`.\n• Muestra las tres tablas, solo con `factura`, `importe` y `cobrado`.\n• Guarda en `pendiente` la suma del `importe` de `sin_cobrar`, y muéstrala.',
      salida: `  factura  importe  cobrado
5    F205    980.0      NaN
8    F208    760.0      NaN
  factura  importe  cobrado
0    F199      NaN    760.0
  factura  importe  cobrado
3    F203    450.0    405.0
Pendiente: 1740.0 €`,
      solucion: `import pandas as pd

facturas = pd.read_csv("facturas.csv")
cobros = pd.read_csv("cobros.csv")

cuadre = pd.merge(facturas, cobros, on="factura", how="outer")
columnas = ["factura", "importe", "cobrado"]

sin_cobrar = cuadre[cuadre["cobrado"].isnull()]
print(sin_cobrar[columnas])

sin_factura = cuadre[cuadre["importe"].isnull()]
print(sin_factura[columnas])

completas = cuadre.dropna()
distintas = completas[completas["importe"] != completas["cobrado"]]
print(distintas[columnas])

pendiente = sin_cobrar["importe"].sum()
print(f"Pendiente: {pendiente} €")`,
      tambienValen: [
        `import pandas as pd
facturas = pd.read_csv("facturas.csv")
cobros = pd.read_csv("cobros.csv")
cuadre = facturas.merge(cobros, how="outer", on="factura")
sin_cobrar = cuadre[cuadre.cobrado.isna()]
sin_factura = cuadre[cuadre.importe.isna()]
distintas = cuadre[(cuadre["importe"] != cuadre["cobrado"]) & (cuadre["importe"] > 0) & (cuadre["cobrado"] > 0)]
for tabla in [sin_cobrar, sin_factura, distintas]:
    print(tabla[["factura", "importe", "cobrado"]])
pendiente = sin_cobrar["importe"].sum()
print("Pendiente:", pendiente, "€")`,
      ],
      pruebas: [
        ['cuadre.shape[0] == 11', '`cuadre` tendría que tener 11 filas: las 10 facturas y un cobro que no es de ninguna. Para no perder nada de ninguna de las dos, `how="outer"`.'],
        ["sorted(sin_cobrar['factura']) == ['F205', 'F208']", '`sin_cobrar` tendría que tener la F205 y la F208: las que tienen un hueco en `cobrado`.'],
        ["list(sin_factura['factura']) == ['F199']", '`sin_factura` tendría que tener solo la F199: la que tiene un hueco en `importe`.'],
        ['distintas.shape[0] != 4', 'En `distintas` se han colado las que tienen un hueco: para pandas, un hueco es distinto de cualquier número. Quítalas antes con `dropna()`.'],
        ["list(distintas['factura']) == ['F203']", '`distintas` tendría que tener solo la F203: se facturaron 450 € y se cobraron 405.'],
        ['pendiente == 1740', '`pendiente` tendría que valer 1740: la suma del `importe` de las dos facturas sin cobro.'],
      ],
      pistas: [
        'Aquí no hay una tabla "importante" y otra que añade datos: puede faltar algo en cualquiera de las dos. Piensa qué unión no pierde nada. Después, cada problema es un filtro: hueco a un lado, hueco al otro, o dos números que no coinciden.',
        '`how="outer"`. Los huecos, con `isnull()` en `cobrado` y en `importe`. Para las distintas, primero `completas = cuadre.dropna()` y luego `completas[completas["importe"] != completas["cobrado"]]`.',
      ],
      explicacion: [
        ['cuadre = pd.merge(facturas, cobros, on="factura", how="outer")', 'El `FULL OUTER JOIN`: todo lo facturado y todo lo cobrado, emparejado cuando se puede.'],
        ['sin_factura = cuadre[cuadre["importe"].isnull()]', 'Con un `left` desde `facturas`, este cobro no se habría visto nunca.'],
        ['completas = cuadre.dropna()', 'Comparar con un hueco siempre da "distinto". Por eso se quitan antes las filas a medias.'],
        ['distintas = completas[completas["importe"] != completas["cobrado"]]', 'Una comparación entre dos columnas, fila a fila.'],
      ],
      errores: [
        'Llamar al Hotel Mar para reclamarle la F208: falta su cobro de 760 €, pero hay uno de **exactamente 760 €** a nombre de la F199, que no existe. Lo más probable es que haya pagado y se apuntara mal el número. Compruébalo antes de llamar.',
        'Quedarte con la resta: faltan 1025 €. Si la F199 es la F208, son los 980 € de la F205 y 45 € de la F203 (450 y 405: parecen **dos cifras cambiadas de sitio**). Un solo cliente por pagar, sí, pero también un error que nadie habría visto.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      archivos: ['netflix.csv'],
      contexto: 'Una distribuidora reparte el catálogo de Netflix entre sus oficinas de España, Francia y México. Cada una debe recibir **un archivo solo con sus títulos**. La última vez los hizo a mano otra persona: uno llegó con las filas de otro país, y todos traían una columna rara, `Unnamed: 0`.',
      enunciado: 'Carga `netflix.csv` en `netflix` y:\n• Para cada país de la lista `["ES", "FR", "MX"]`, guarda un archivo `catalogo_ES.csv`, `catalogo_FR.csv` y `catalogo_MX.csv` con los títulos de ese `production_countries`.\n• En cada archivo, solo las columnas `title`, `release_year` e `imdb_score`, **de mejor a peor nota**, y sin los números de fila.\n• Muestra cuántos títulos lleva cada uno.\n• Vuelve a leer los tres archivos y júntalos en `revision`, con las filas numeradas de nuevo. Muestra cuántas filas y columnas tiene.',
      salida: `ES: 167 títulos
FR: 156 títulos
MX: 101 títulos
Revisión: 424 filas y 3 columnas`,
      solucion: `import pandas as pd

netflix = pd.read_csv("netflix.csv")
paises = ["ES", "FR", "MX"]
columnas = ["title", "release_year", "imdb_score"]

for pais in paises:
    parte = netflix[netflix["production_countries"] == pais]
    parte = parte[columnas].sort_values(by="imdb_score", ascending=False)
    parte.to_csv(f"catalogo_{pais}.csv", index=False)
    print(f"{pais}: {parte.shape[0]} títulos")

leidos = []
for pais in paises:
    leidos.append(pd.read_csv(f"catalogo_{pais}.csv"))
revision = pd.concat(leidos, ignore_index=True)
print(f"Revisión: {revision.shape[0]} filas y {revision.shape[1]} columnas")`,
      tambienValen: [
        `import pandas as pd
netflix = pd.read_csv("netflix.csv")
def guardar(pais):
    t = netflix[netflix.production_countries == pais].sort_values("imdb_score", ascending=False)
    t[["title", "release_year", "imdb_score"]].to_csv("catalogo_" + pais + ".csv", index=False)
    print(f"{pais}: {len(t)} títulos")
guardar("ES")
guardar("FR")
guardar("MX")
es = pd.read_csv("catalogo_ES.csv")
fr = pd.read_csv("catalogo_FR.csv")
mx = pd.read_csv("catalogo_MX.csv")
revision = pd.concat([es, fr, mx], ignore_index=True)
print(f"Revisión: {len(revision)} filas y {len(revision.columns)} columnas")`,
      ],
      pruebas: [
        ["[pd.read_csv(f'catalogo_{p}.csv').shape[0] for p in ['ES', 'FR', 'MX']] == [167, 156, 101]", 'Tendría que haber tres archivos: `catalogo_ES.csv` con 167 títulos, `catalogo_FR.csv` con 156 y `catalogo_MX.csv` con 101. El nombre cambia con el país: `f"catalogo_{pais}.csv"`.'],
        ["not any('Unnamed' in c for c in pd.read_csv('catalogo_ES.csv').columns)", 'En el archivo se ha colado la columna `Unnamed: 0`: son los números de fila. Guarda con `index=False`.'],
        ["all(list(pd.read_csv(f'catalogo_{p}.csv').columns) == ['title', 'release_year', 'imdb_score'] for p in ['ES', 'FR', 'MX'])", 'Cada archivo tendría que llevar solo `title`, `release_year` e `imdb_score`, en ese orden.'],
        ["all(pd.read_csv(f'catalogo_{p}.csv')['imdb_score'].is_monotonic_decreasing for p in ['ES', 'FR', 'MX'])", 'Los títulos tendrían que ir de mejor a peor nota **dentro del archivo**. Ordena antes de guardar, y guarda el resultado del `sort_values`.'],
        ['revision.shape == (424, 3)', '`revision` tendría que tener 424 filas y 3 columnas: los tres archivos leídos, uno debajo de otro.'],
        ['list(revision.index) == list(range(424))', 'Las filas de `revision` no están numeradas de nuevo. Añade `ignore_index=True`.'],
      ],
      pistas: [
        'Escríbelo primero para un solo país, con `"ES"` puesto a mano: filtrar, elegir columnas, ordenar y guardar. Cuando funcione, mételo en un `for` y cambia `"ES"` por la variable.',
        'Dentro del bucle: `parte.to_csv(f"catalogo_{pais}.csv", index=False)`. Para revisar, crea una lista vacía, añade cada `pd.read_csv(…)` con `append` y júntalo todo con `pd.concat(lista, ignore_index=True)`.',
      ],
      explicacion: [
        ['for pais in paises:', 'Un bucle hace siempre lo mismo con los tres: así no se cuela un país en el archivo de otro.'],
        ['    parte = parte[columnas].sort_values(by="imdb_score", ascending=False)', '`columnas` ya es una lista, así que basta un par de corchetes.'],
        ['    parte.to_csv(f"catalogo_{pais}.csv", index=False)', 'La `f` mete el país en el nombre. Sin ella, los tres se llamarían igual y solo quedaría el último.'],
        ['revision = pd.concat(leidos, ignore_index=True)', '`leidos` es una lista de tablas: justo lo que pide `concat`.'],
      ],
      errores: [
        'Dar por bueno el envío sin leer los archivos: `to_csv` no enseña nada, ni cuando guarda lo que no toca. Releerlos y contar (167, 156 y 101 son 424) cuesta tres líneas.',
        'Olvidar qué se queda fuera: el archivo da **un solo país** por título, así que lo que se haya hecho entre varios solo le llega a una oficina. Avísalo en el correo.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Recursos Humanos tiene la plantilla en dos listas, una por oficina, y las horas de formación en otra tabla. Por ley hay que demostrar que **todo el mundo** ha hecho algún curso, así que lo que interesa es quién lleva **cero** horas.',
      enunciado: 'Hay **tres** errores. Los dos primeros dan un mensaje. El tercero no avisa: cuando el programa funcione, compara cuánta gente sale con cuánta hay en la plantilla. Tendrían que salir las 5 personas, y las que no han hecho nada, con un 0.',
      codigoConError: `import pandas as pd

barcelona = pd.DataFrame({"empleado": [1, 2, 3], "nombre": ["Ana", "Luis", "Marta"]})
madrid = pd.DataFrame({"empleado": [4, 5], "nombre": ["Jorge", "Eva"]})
cursos = pd.DataFrame({"id_empleado": [4, 1, 3], "horas": [20, 12, 8]})

plantilla = pd.concat(barcelona, madrid)

informe = pd.merge(plantilla, cursos, on="empleado")
informe["horas"] = informe["horas"].fillna(0)

print(informe[["nombre", "horas"]])
sin_formacion = (informe["horas"] == 0).sum()
print("Sin formación:", sin_formacion)`,
      solucion: `import pandas as pd

barcelona = pd.DataFrame({"empleado": [1, 2, 3], "nombre": ["Ana", "Luis", "Marta"]})
madrid = pd.DataFrame({"empleado": [4, 5], "nombre": ["Jorge", "Eva"]})
cursos = pd.DataFrame({"id_empleado": [4, 1, 3], "horas": [20, 12, 8]})

plantilla = pd.concat([barcelona, madrid])

informe = pd.merge(plantilla, cursos, left_on="empleado", right_on="id_empleado", how="left")
informe["horas"] = informe["horas"].fillna(0)

print(informe[["nombre", "horas"]])
sin_formacion = (informe["horas"] == 0).sum()
print("Sin formación:", sin_formacion)`,
      salida: `  nombre  horas
0    Ana   12.0
1   Luis    0.0
2  Marta    8.0
3  Jorge   20.0
4    Eva    0.0
Sin formación: 2`,
      tambienValen: [
        `import pandas as pd
barcelona = pd.DataFrame({"empleado": [1, 2, 3], "nombre": ["Ana", "Luis", "Marta"]})
madrid = pd.DataFrame({"empleado": [4, 5], "nombre": ["Jorge", "Eva"]})
cursos = pd.DataFrame({"empleado": [4, 1, 3], "horas": [20, 12, 8]})
plantilla = pd.concat([barcelona, madrid], ignore_index=True)
informe = plantilla.merge(cursos, on="empleado", how="left")
informe["horas"] = informe["horas"].fillna(0)
print(informe[["nombre", "horas"]])
sin_formacion = informe[informe["horas"] == 0].shape[0]
print("Sin formación:", sin_formacion)`,
      ],
      pruebas: [
        ['plantilla.shape[0] == 5', '`plantilla` tendría que tener 5 personas: las 3 de Barcelona y las 2 de Madrid.'],
        ['informe.shape[0] != 3', 'En `informe` solo salen 3 personas: han desaparecido justo las que no tienen cursos. Falta decir qué tipo de unión quieres: `how="left"`.'],
        ["informe.shape[0] == 5 and informe['horas'].sum() == 40", '`informe` tendría que tener 5 personas y 40 horas en total. ¿Has unido `empleado` con `id_empleado`?'],
        ['int(sin_formacion) == 2', 'Tendría que haber 2 personas sin formación: Luis y Eva.'],
      ],
      pistas: [
        'Arregla lo que dice cada mensaje y vuelve a ejecutar. Cuando no haya mensajes, no pares: ¿puede ser verdad ese "Sin formación: 0", si en `cursos` solo hay tres personas y la plantilla son cinco?',
        'Uno: las tablas del `concat`, entre corchetes. Dos: la clave se llama `empleado` en una y `id_empleado` en la otra, así que `left_on` y `right_on`. Tres: `how="left"`.',
      ],
      explicacion: [
        ['plantilla = pd.concat([barcelona, madrid])', '`concat` recibe una lista de tablas. Sin los corchetes son dos datos sueltos.'],
        ['informe = pd.merge(plantilla, cursos, left_on="empleado", right_on="id_empleado", how="left")', 'Dos arreglos: el nombre de la clave en cada tabla, y conservar a toda la plantilla.'],
        ['informe["horas"] = informe["horas"].fillna(0)', 'Ya estaba, pero no servía de nada: con el `inner` no quedaba ningún hueco que rellenar.'],
      ],
      errores: [
        'Parar al ver "Sin formación: 0": era el resultado que todos querían, y era falso. Con el `inner`, un informe sobre quién no ha hecho cursos **borra a quien no ha hecho cursos**.',
        'Confundir "sin horas apuntadas" con "sin formación": a Luis y a Eva les falta el dato. Lo primero es preguntar si hicieron algún curso que nadie registró.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'Una imprenta quiere saber qué le compra más: las **empresas** o los **particulares**. El programa contesta "los particulares", y su total (1510 €) se parece tanto al de los pedidos (1500 €) que nadie lo ha revisado: "serán los redondeos".',
      enunciado: 'No hay ningún mensaje, pero 1510 no es 1500: hay **dos** errores que casi se compensan. Una ficha de cliente está **repetida**, y un pedido se **pierde** porque su cliente no tiene ficha. Corrígelo para que el total del informe sea 1500, con los pedidos sin ficha en un grupo llamado `Sin ficha`.',
      codigoConError: `import pandas as pd

pedidos = pd.DataFrame({
    "cliente": ["A", "B", "C", "A", "D", "E", "B"],
    "importe": [300, 200, 170, 220, 310, 180, 120]
})
clientes = pd.DataFrame({
    "cliente": ["A", "B", "C", "B", "E"],
    "tipo": ["Empresa", "Particular", "Empresa", "Particular", "Particular"]
})

union = pd.merge(pedidos, clientes, on="cliente")

ventas = union.groupby("tipo")["importe"].sum()
print(ventas)
print("Total del informe:", ventas.sum())
print("Total de los pedidos:", pedidos["importe"].sum())`,
      solucion: `import pandas as pd

pedidos = pd.DataFrame({
    "cliente": ["A", "B", "C", "A", "D", "E", "B"],
    "importe": [300, 200, 170, 220, 310, 180, 120]
})
clientes = pd.DataFrame({
    "cliente": ["A", "B", "C", "B", "E"],
    "tipo": ["Empresa", "Particular", "Empresa", "Particular", "Particular"]
})

clientes = clientes.drop_duplicates()
union = pd.merge(pedidos, clientes, on="cliente", how="left")
union["tipo"] = union["tipo"].fillna("Sin ficha")

ventas = union.groupby("tipo")["importe"].sum()
print(ventas)
print("Total del informe:", ventas.sum())
print("Total de los pedidos:", pedidos["importe"].sum())`,
      salida: `tipo
Empresa       690
Particular    500
Sin ficha     310
Name: importe, dtype: int64
Total del informe: 1500
Total de los pedidos: 1500`,
      tambienValen: [
        `import pandas as pd
pedidos = pd.DataFrame({
    "cliente": ["A", "B", "C", "A", "D", "E", "B"],
    "importe": [300, 200, 170, 220, 310, 180, 120]
})
clientes = pd.DataFrame({
    "cliente": ["A", "B", "C", "B", "E"],
    "tipo": ["Empresa", "Particular", "Empresa", "Particular", "Particular"]
})
clientes.drop_duplicates(inplace=True)
union = clientes.merge(pedidos, on="cliente", how="right").fillna("Sin ficha")
ventas = union.groupby("tipo")["importe"].sum()
print(ventas)
print("Total del informe:", ventas.sum())
print("Total de los pedidos:", pedidos["importe"].sum())`,
      ],
      pruebas: [
        ["pedidos['importe'].sum() == 1500", 'Los pedidos no se tocan: tienen que seguir sumando 1500.'],
        ["ventas['Particular'] != 820", 'Los particulares siguen con 820 €: la ficha del cliente B está dos veces, y cada uno de sus pedidos también. Quítala de `clientes` **antes** de unir.'],
        ['union.shape[0] == 7', '`union` tendría que tener 7 filas, una por pedido. Si hay 6, falta el del cliente D: conserva todos los pedidos con `how="left"`.'],
        ['ventas.sum() != 1190', 'El informe suma 1190: el pedido de D ya está en `union`, pero con el `tipo` vacío, y `groupby` no cuenta los huecos. Rellénalo con `fillna("Sin ficha")`.'],
        ["ventas.shape[0] == 3 and ventas['Empresa'] == 690 and ventas['Particular'] == 500 and ventas['Sin ficha'] == 310", 'Tendrían que salir tres grupos: Empresa con 690 €, Particular con 500 y `Sin ficha` con 310.'],
      ],
      pistas: [
        'Pon un `print(union)` y cuéntalo a mano: ¿cuántas veces salen los pedidos de B? ¿Dónde está el de D? Un error suma de más y el otro, de menos.',
        'Uno: `clientes = clientes.drop_duplicates()` antes del `merge`. Dos: `how="left"`. Y como `groupby` se salta los huecos, `union["tipo"] = union["tipo"].fillna("Sin ficha")` antes de agrupar.',
      ],
      explicacion: [
        ['clientes = clientes.drop_duplicates()', 'Una ficha por cliente. Con dos, los 320 € de B contaban como 640.'],
        ['union = pd.merge(pedidos, clientes, on="cliente", how="left")', 'La tabla que no puede perder nada es la de los pedidos: es donde está el dinero.'],
        ['union["tipo"] = union["tipo"].fillna("Sin ficha")', 'Sin esta línea, el pedido de D llega a `union` y se cae en el `groupby`.'],
      ],
      errores: [
        'Aceptar un "casi cuadra": sobraban 320 € y faltaban 310. La diferencia era de solo 10 €, y sin embargo la conclusión estaba **al revés**: compran más las empresas (690 € frente a 500).',
        'Esconder los 310 € sin ficha: si D fuera un particular, volverían a ganar los particulares (810 € frente a 690). La respuesta honesta es "de momento, las empresas; falta saber quién es D".',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      archivos: ['cafe_enero.csv', 'cafe_febrero.csv', 'cafe_marzo.csv', 'cafe_productos.csv'],
      contexto: 'Una cadena con dos cafeterías va a recortar la carta. El dueño lo tiene claro: "**Quitamos la tarta de queso, que es lo que menos se vende**, y hacemos publicidad del cruasán, que sale muchísimo". Tienes las ventas de cada mes en un archivo distinto y los precios y costes en otro. (Datos inventados.)',
      enunciado: 'Cada mes está en un archivo `cafe_<mes>.csv`. Haz lo siguiente:\n• Crea `juntar(meses)`: recibe una **lista de meses** (`["enero", "febrero"]`), lee el archivo de cada uno, le añade la columna `mes` y **devuelve** una sola tabla, con las filas numeradas de nuevo.\n• Guarda en `ventas` los tres meses, y en `completo`, esas ventas con los datos de `cafe_productos.csv` (allí el código se llama `codigo`), sin perder ninguna venta.\n• Guarda en `sin_ficha` cuántas **unidades** se han vendido de productos que no están en la lista de precios, y muéstralo.\n• Añade a `completo` la columna `beneficio`: `unidades` por la diferencia entre `precio` y `coste`.\n• Crea `resumen`: por cada `nombre`, la suma de `unidades` y de `beneficio` (con dos decimales), de más a menos beneficio. Muéstralo y guárdalo en `resumen_cafe.csv`, con las columnas `nombre`, `unidades` y `beneficio`.\n• Guarda en `menos_vendido` el nombre del producto con menos unidades de `resumen`, y en `menos_rentable`, el que menos beneficio deja.',
      salida: `Unidades sin ficha: 83
           nombre  unidades  beneficio
1  Café con leche      1511     1813.2
2       Café solo      1218     1339.8
0       Bocadillo       431      862.0
4  Tarta de queso       212      636.0
3         Cruasán      1121      336.3
5    Zumo natural       353      211.8
Lo que menos se vende: Tarta de queso
Lo que menos deja: Zumo natural`,
      solucion: `import pandas as pd

def juntar(meses):
    """Lee el archivo de cada mes y devuelve todas las ventas en una sola tabla."""
    tablas = []
    for mes in meses:
        tabla = pd.read_csv(f"cafe_{mes}.csv")
        tabla["mes"] = mes
        tablas.append(tabla)
    return pd.concat(tablas, ignore_index=True)

ventas = juntar(["enero", "febrero", "marzo"])
productos = pd.read_csv("cafe_productos.csv")
completo = pd.merge(ventas, productos, left_on="producto", right_on="codigo", how="left")

sin_ficha = completo[completo["nombre"].isnull()]["unidades"].sum()
print(f"Unidades sin ficha: {sin_ficha}")

completo["beneficio"] = completo["unidades"] * (completo["precio"] - completo["coste"])
columnas = ["unidades", "beneficio"]
resumen = completo.groupby("nombre")[columnas].sum().reset_index()
resumen["beneficio"] = round(resumen["beneficio"], 2)
resumen = resumen.sort_values(by="beneficio", ascending=False)
print(resumen)
resumen.to_csv("resumen_cafe.csv", index=False)

menos_vendido = resumen.sort_values(by="unidades").iloc[0]["nombre"]
menos_rentable = resumen.iloc[-1]["nombre"]
print(f"Lo que menos se vende: {menos_vendido}")
print(f"Lo que menos deja: {menos_rentable}")`,
      tambienValen: [
        `import pandas as pd
def juntar(meses):
    lista = [pd.read_csv("cafe_" + m + ".csv") for m in meses]
    for i in range(len(meses)):
        lista[i]["mes"] = meses[i]
    return pd.concat(lista).reset_index(drop=True)
ventas = juntar(["enero", "febrero", "marzo"])
productos = pd.read_csv("cafe_productos.csv")
completo = ventas.merge(productos, left_on="producto", right_on="codigo", how="left")
sin_ficha = completo.loc[completo["precio"].isnull(), "unidades"].sum()
print("Unidades sin ficha:", sin_ficha)
completo["beneficio"] = completo["unidades"] * completo["precio"] - completo["unidades"] * completo["coste"]
resumen = completo.groupby("nombre")[["unidades", "beneficio"]].sum()
resumen["beneficio"] = resumen["beneficio"].round(2)
menos_vendido = resumen["unidades"].idxmin()
menos_rentable = resumen["beneficio"].idxmin()
resumen = resumen.reset_index().sort_values("beneficio", ascending=False)
print(resumen)
resumen.to_csv("resumen_cafe.csv", index=False)
print("Lo que menos se vende:", menos_vendido)
print("Lo que menos deja:", menos_rentable)`,
      ],
      pruebas: [
        ["type(juntar(['enero'])).__name__ == 'DataFrame'", '`juntar` tiene que **devolver** una tabla: termina con `return`.'],
        ["juntar(['enero', 'febrero']).shape[0] == 24", '`juntar(["enero", "febrero"])` tendría que dar 24 filas, 12 de cada mes. Si solo salen 12, mira si el `return` está **dentro** del bucle; si salen más, si usas la lista que recibe la función.'],
        ["list(juntar(['marzo', 'enero'])['mes'].unique()) == ['marzo', 'enero']", 'La columna `mes` tendría que decir de qué mes es cada fila. Se añade a cada tabla dentro del bucle, antes de juntarlas.'],
        ["list(juntar(['marzo', 'enero']).index) == list(range(26))", 'Las filas de `juntar` no están numeradas de nuevo. Añade `ignore_index=True` al `concat`.'],
        ['ventas.shape == (38, 4)', '`ventas` tendría que tener 38 filas y 4 columnas: los tres meses, con la columna `mes`.'],
        ['completo.shape[0] != 36', 'Al unir se han perdido 2 ventas: las de un producto que no está en la lista de precios. Conserva todas las ventas con `how="left"`.'],
        ['completo.shape[0] == 38', '`completo` tendría que tener las 38 filas de `ventas`. La primera tabla del `merge` es `ventas`.'],
        ['sin_ficha != 2', 'Has contado **filas** (2). Se piden las unidades: suma la columna `unidades` de esas filas.'],
        ['sin_ficha == 83', '`sin_ficha` tendría que valer 83: las unidades del producto C07, que no tiene ni nombre ni precio.'],
        ["resumen.shape[0] == 6 and 'nombre' in resumen.columns", '`resumen` tendría que tener 6 filas y una columna `nombre`. Tras el `groupby`, el nombre es la etiqueta: conviértelo en columna con `reset_index()`.'],
        ["abs(resumen.loc[resumen['nombre'] == 'Tarta de queso', 'beneficio'].sum() - 636) < 0.01", 'La tarta de queso tendría que dejar 636 €: 212 unidades por 3 € (4,80 de precio menos 1,80 de coste).'],
        ["resumen.iloc[0]['nombre'] == 'Café con leche'", '`resumen` tendría que ir de más a menos beneficio, y empezar por el café con leche.'],
        ["list(pd.read_csv('resumen_cafe.csv').columns) == ['nombre', 'unidades', 'beneficio']", '`resumen_cafe.csv` tendría que llevar las columnas `nombre`, `unidades` y `beneficio`, sin los números de fila: `index=False`, y con el `reset_index()` hecho antes.'],
        ["str(menos_vendido) == 'Tarta de queso' and str(menos_rentable) == 'Zumo natural'", '`menos_vendido` tendría que ser `Tarta de queso`, y `menos_rentable`, `Zumo natural`. Son los nombres, no los números.'],
      ],
      pistas: [
        'Ve por partes y mira `shape` en cada una: 12, 12 y 14 filas son 38, y al unir tienen que seguir siendo 38. La función es lo que hiciste en e8 para revisar los archivos: una lista vacía, un `append` por vuelta y un `concat` al final, fuera del bucle.',
        'Dentro del bucle: `tabla = pd.read_csv(f"cafe_{mes}.csv")`, `tabla["mes"] = mes` y `tablas.append(tabla)`. La unión: `left_on="producto", right_on="codigo", how="left"`. El resumen: `completo.groupby("nombre")[columnas].sum().reset_index()`, con `columnas` como lista.',
      ],
      explicacion: [
        ['        tabla["mes"] = mes', 'Sin esto, una vez apiladas, no se sabría de qué mes es cada fila.'],
        ['    return pd.concat(tablas, ignore_index=True)', 'Va fuera del bucle: se junta una vez, cuando ya están todas.'],
        ['completo = pd.merge(ventas, productos, left_on="producto", right_on="codigo", how="left")', 'La tabla de productos no repite códigos, así que las 38 ventas siguen siendo 38.'],
        ['sin_ficha = completo[completo["nombre"].isnull()]["unidades"].sum()', 'Se mira antes de agrupar, porque `groupby("nombre")` las deja fuera.'],
        ['resumen = completo.groupby("nombre")[columnas].sum().reset_index()', 'El `reset_index()` salva el nombre: con `index=False`, las etiquetas no se guardan.'],
        ['menos_rentable = resumen.iloc[-1]["nombre"]', 'La tabla ya va de más a menos: el que menos deja es el último.'],
      ],
      errores: [
        'Darle la razón al dueño: la tarta es lo que menos se vende (212), pero deja **636 €**, casi el doble que el cruasán (336 €), que vende cinco veces más. El cruasán sale mucho y gana 30 céntimos por unidad.',
        'Proponer quitar el zumo y ya: es lo que menos deja, 212 €. Pero antes de quitar algo, prueba a cambiar el precio. Y nadie sabe si quien pide zumo pide también un bocadillo.',
        'Callarte lo de las 83 unidades sin ficha: hay un producto nuevo, el C07, que se vende desde marzo y del que no se sabe ni el precio. En marzo vendió más unidades que la tarta (83 frente a 76). No está en el resumen, y hay que decirlo.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      archivos: ['anuncios.csv', 'pedidos_campania.csv'],
      contexto: 'Una tienda de deportes ha hecho seis campañas de publicidad y quiere saber **cuántos euros vende por cada euro que gasta**. Alguien unió los dos archivos, sumó y anunció: "¡Hemos vendido casi 30 000 €! Y la mejor campaña es la de Verano". En la caja no hay ni 7000. (Datos inventados.)',
      enunciado: 'Carga `anuncios.csv` en `anuncios` (el gasto de cada **semana**) y `pedidos_campania.csv` en `pedidos` (una fila por **pedido**) y:\n• Guarda en `real` la suma de `importe` de `pedidos`, y en `inflado`, la misma suma después de unir las dos tablas tal cual por `campania`. Muestra las dos.\n• Crea `rentabilidad(anuncios, pedidos, clave)`: agrupa **cada tabla por separado** por la columna `clave`, las une y **devuelve** una tabla con las columnas `clave` (la que le pases), `gasto`, `importe` y `retorno`, de más a menos retorno.\n• `retorno` es `importe` entre `gasto`, con dos decimales. Tienen que salir **todas** las campañas en las que se ha gastado; si una no ha vendido nada, con `importe` 0.\n• Guarda en `por_campania` y en `por_canal` el resultado con cada una de esas columnas (`campania` y `canal`), y muéstralos.\n• Guarda en `a_revisar` la lista de campañas con un `retorno` menor que 1, y muéstrala.',
      salida: `Ventas reales: 6760 € · Uniendo sin agrupar: 29860 €
         campania  gasto  importe  retorno
0         Boletín    120    720.0      6.0
3         Rebajas   1000   2800.0      2.8
5  Vuelta al cole    600   1500.0      2.5
4          Verano    800   1200.0      1.5
2         Famosos    900    540.0      0.6
1           Cuñas    700      0.0      0.0
       canal  gasto  importe  retorno
0      Email    120    720.0     6.00
1     Google   1600   4300.0     2.69
2  Instagram   1700   1740.0     1.02
3      Radio    700      0.0     0.00
A revisar: ['Famosos', 'Cuñas']`,
      solucion: `import pandas as pd

anuncios = pd.read_csv("anuncios.csv")
pedidos = pd.read_csv("pedidos_campania.csv")

junto = pd.merge(anuncios, pedidos, on="campania")
inflado = junto["importe"].sum()
real = pedidos["importe"].sum()
print(f"Ventas reales: {real} € · Uniendo sin agrupar: {inflado} €")

def rentabilidad(anuncios, pedidos, clave):
    """Gasto, ventas y euros vendidos por cada euro gastado, según la clave."""
    gasto = anuncios.groupby(clave)["gasto"].sum().reset_index()
    ventas = pedidos.groupby(clave)["importe"].sum().reset_index()
    tabla = pd.merge(gasto, ventas, on=clave, how="left")
    tabla["importe"] = tabla["importe"].fillna(0)
    tabla["retorno"] = round(tabla["importe"] / tabla["gasto"], 2)
    return tabla.sort_values(by="retorno", ascending=False)

por_campania = rentabilidad(anuncios, pedidos, "campania")
print(por_campania)
por_canal = rentabilidad(anuncios, pedidos, "canal")
print(por_canal)

a_revisar = list(por_campania[por_campania["retorno"] < 1]["campania"])
print(f"A revisar: {a_revisar}")`,
      tambienValen: [
        `import pandas as pd
anuncios = pd.read_csv("anuncios.csv")
pedidos = pd.read_csv("pedidos_campania.csv")
real = pedidos.importe.sum()
inflado = anuncios.merge(pedidos, on="campania", how="left")["importe"].sum()
print(f"Ventas reales: {real} € · Uniendo sin agrupar: {int(inflado)} €")
def rentabilidad(a, p, clave):
    g = a.groupby(clave)["gasto"].sum()
    v = p.groupby(clave)["importe"].sum()
    t = pd.merge(g, v, on=clave, how="left").reset_index().fillna(0)
    t["retorno"] = (t["importe"] / t["gasto"]).round(2)
    return t.sort_values("retorno", ascending=False)
por_campania = rentabilidad(anuncios, pedidos, "campania")
por_canal = rentabilidad(anuncios, pedidos, "canal")
print(por_campania)
print(por_canal)
a_revisar = por_campania.loc[por_campania["retorno"] < 1, "campania"].tolist()
print("A revisar:", a_revisar)`,
      ],
      pruebas: [
        ['real == 6760', '`real` tendría que valer 6760: la suma de `importe` en `pedidos`, antes de unir nada.'],
        ['inflado == 29860', '`inflado` tendría que valer 29860: la suma de `importe` después de unir `anuncios` y `pedidos` por `campania`, sin agrupar antes.'],
        ["type(rentabilidad(anuncios, pedidos, 'campania')).__name__ == 'DataFrame'", '`rentabilidad` tiene que **devolver** una tabla: termina con `return`.'],
        ["rentabilidad(anuncios, pedidos, 'campania').shape[0] != 5", 'Falta una campaña: la que ha gastado y no ha vendido nada. Es la más importante de todas. Conserva la tabla del gasto con `how="left"`.'],
        ["list(rentabilidad(anuncios, pedidos, 'campania').columns) == ['campania', 'gasto', 'importe', 'retorno']", 'Las columnas tendrían que ser `campania`, `gasto`, `importe` y `retorno`, en ese orden. Tras cada `groupby`, un `reset_index()`; y en la unión, primero el gasto.'],
        ["rentabilidad(anuncios, pedidos, 'campania')['importe'].isnull().sum() == 0", 'La campaña sin ventas tiene un hueco en `importe`. Aquí significa "nada", así que rellénalo con 0 antes de dividir.'],
        ["rentabilidad(anuncios, pedidos, 'campania')['importe'].sum() == 6760", 'Las ventas de la tabla no suman 6760: se están multiplicando. Agrupa cada tabla **antes** de unirlas, para que cada campaña tenga una sola fila.'],
        ["rentabilidad(anuncios, pedidos, 'campania').iloc[0].tolist() == ['Boletín', 120, 720, 6]", 'La primera campaña tendría que ser el Boletín: 120 € de gasto, 720 de ventas y un retorno de 6. ¿Está ordenada de más a menos?'],
        ["rentabilidad(pd.DataFrame({'zona': ['a', 'a', 'b', 'c'], 'gasto': [10, 10, 50, 5]}), pd.DataFrame({'zona': ['b', 'a', 'a'], 'importe': [100, 30, 40]}), 'zona').values.tolist() == [['a', 20, 70, 3.5], ['b', 50, 100, 2], ['c', 5, 0, 0]]", 'Con otras tablas y otra columna, `rentabilidad` no da lo que toca. Dentro usa las tablas que recibe y `clave` sin comillas.'],
        ["por_campania.shape == (6, 4) and list(por_canal['canal']) == ['Email', 'Google', 'Instagram', 'Radio']", '`por_campania` tendría que tener 6 filas, y `por_canal`, 4: Email, Google, Instagram y Radio, en ese orden. Es la misma función con otra `clave`.'],
        ["list(a_revisar) == ['Famosos', 'Cuñas']", '`a_revisar` tendría que ser la lista con Famosos y Cuñas: las que venden menos de lo que cuestan.'],
      ],
      pistas: [
        'Mira Verano: tiene 8 semanas de gasto y 4 pedidos. Si las unes tal cual, salen 8 × 4 = 32 filas, y cada pedido cuenta 8 veces. La solución es que cada campaña llegue a la unión con **una sola fila** en cada tabla.',
        'Dentro de la función: `gasto = anuncios.groupby(clave)["gasto"].sum().reset_index()`, lo mismo con `importe` en `pedidos`, y `pd.merge(gasto, ventas, on=clave, how="left")`. Después, `fillna(0)` en `importe`, la división y el `sort_values`.',
      ],
      explicacion: [
        ['junto = pd.merge(anuncios, pedidos, on="campania")', 'Cada semana se empareja con cada pedido de su campaña. Se hace aquí solo para enseñar el error.'],
        ['    gasto = anuncios.groupby(clave)["gasto"].sum().reset_index()', 'Una fila por campaña, con todo su gasto. `clave` va sin comillas: es el parámetro.'],
        ['    tabla = pd.merge(gasto, ventas, on=clave, how="left")', 'Una fila contra una fila: ya no hay nada que multiplicar. Manda la tabla del gasto.'],
        ['    tabla["importe"] = tabla["importe"].fillna(0)', 'El hueco quiere decir que no hay ningún pedido: es un 0 de verdad.'],
        ['por_canal = rentabilidad(anuncios, pedidos, "canal")', 'La misma función contesta otra pregunta. Por eso merecía la pena escribirla.'],
      ],
      errores: [
        'Fiarte del ranking inflado: Verano parecía vender 3 € por cada euro y son **1,50**. La multiplicación no es igual para todas: favorece a las campañas con muchas semanas y pocos pedidos.',
        'Perder las Cuñas de radio por usar `inner`: 700 € gastados y **ningún pedido**. Una campaña que no vende nada no puede desaparecer del informe. Aunque ojo: quien oye la radio no hace clic, así que quizá sus ventas no se están contando.',
        'Pasar todo el presupuesto al Boletín porque da 6 € por euro: solo ha gastado 120 €, y escribe a gente que ya es cliente. Con diez veces más dinero no venderá diez veces más. Lo sensato es subirlo poco a poco y volver a medir.',
        'Creer que un retorno mayor que 1 es ganar dinero: son ventas, no beneficio. Falta restar lo que costó el producto.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      'Apilar (mismas columnas): `pd.concat([a, b], ignore_index=True)`. Las tablas, **en una lista**. Es el `UNION ALL`.',
      'Unir por una clave: `pd.merge(a, b, on="codigo", how="left")`. Es el `JOIN`.',
      '`inner`: solo las que tienen pareja (si no dices nada) · `left`: todas las de la primera · `outer`: todas.',
      'La clave se llama distinto: `left_on="codigo", right_on="ref"`.',
      'Los que no tienen pareja: `union[union["precio"].isnull()]`. Míralo después de cada `left`.',
      'Filas y total, **antes y después** de unir. Si crecen, hay una clave repetida: `drop_duplicates()` o `groupby` antes del `merge`.',
      'Guardar: `df.to_csv("resumen.csv", index=False)`. Si vienes de un `groupby`, antes `reset_index()`.',
      'Informe automático, en Colab: `ProfileReport(df)`, de `ydata_profiling`. Dice dónde mirar; no decide por ti.',
    ],
    codigo: `import pandas as pd

enero = pd.DataFrame({"codigo": ["A", "B"], "uds": [3, 5]})
febrero = pd.DataFrame({"codigo": ["A", "C"], "uds": [2, 4]})
precios = pd.DataFrame({"codigo": ["A", "B"], "precio": [10, 20]})

# UNION ALL: 4 filas
ventas = pd.concat([enero, febrero], ignore_index=True)

# LEFT JOIN: siguen siendo 4, y C se queda sin precio
union = pd.merge(ventas, precios, on="codigo", how="left")
print(union)
print("Sin precio:", list(union[union["precio"].isnull()]["codigo"]))

# Resumir y guardar
union["importe"] = union["uds"] * union["precio"]
resumen = union.groupby("codigo")["importe"].sum().reset_index()
resumen.to_csv("resumen.csv", index=False)`,
  },

  test: [
    {
      pregunta: 'En SQL escribirías `FROM clientes C LEFT JOIN pedidos P ON C.id = P.id_cliente`. ¿Cómo es en pandas?',
      opciones: [
        '`pd.merge(clientes, pedidos, left_on="id", right_on="id_cliente", how="left")`',
        '`pd.merge(pedidos, clientes, left_on="id", right_on="id_cliente", how="left")`',
        '`pd.merge(clientes, pedidos, on="id", how="left")`',
        '`pd.concat([clientes, pedidos], axis=1)`',
      ],
      correcta: 0,
      explicacion: 'La tabla del `FROM` va primero, y `left_on` es **su** clave. En la segunda opción las tablas están cambiadas; en la tercera, `id` no existe en `pedidos`; y `concat` con `axis=1` pega por posición, sin mirar ninguna clave.',
    },
    {
      pregunta: 'Fíjate en los nombres de las columnas. ¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

enero = pd.DataFrame({"tienda": ["T1", "T2"], "ventas": [10, 20]})
febrero = pd.DataFrame({"tienda": ["T1", "T2"], "venta": [30, 40]})
todo = pd.concat([enero, febrero], ignore_index=True)
print(todo.shape, todo["ventas"].sum())`,
      opciones: ['`(4, 3) 30.0`', '`(4, 2) 100`', '`(2, 3) 30.0`', 'Un error'],
      correcta: 0,
      explicacion: '`ventas` y `venta` son dos columnas distintas para pandas: salen las dos, medio vacías, y la suma se deja febrero entero. No avisa. Después de un `concat`, mira cuántas columnas hay.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `import pandas as pd

ventas = pd.DataFrame({"tienda": ["T1", "T2"], "euros": [100, 50]})
encargados = pd.DataFrame({"tienda": ["T1", "T1", "T2"], "nombre": ["Ana", "Luis", "Eva"]})
union = pd.merge(ventas, encargados, on="tienda", how="left")
print(union["euros"].sum())`,
      opciones: ['`250`', '`150`', '`100`', 'Un error'],
      correcta: 0,
      explicacion: 'La T1 tiene dos encargados, así que sus 100 € salen en dos filas: 100 + 100 + 50. Un `left` no pierde filas, pero sí puede **repetirlas**.',
    },
    {
      pregunta: 'Guardas un resumen y lo vuelves a leer. ¿Qué columnas tiene el archivo?',
      codigoPregunta: `import pandas as pd

df = pd.DataFrame({"zona": ["Sur", "Sur", "Norte"], "ventas": [5, 7, 9]})
resumen = df.groupby("zona")["ventas"].sum()
resumen.to_csv("resumen.csv", index=False)
print(list(pd.read_csv("resumen.csv").columns))`,
      opciones: ["`['ventas']`", "`['zona', 'ventas']`", "`['Unnamed: 0', 'ventas']`", "`['zona']`"],
      correcta: 0,
      explicacion: 'Tras el `groupby`, la zona es la **etiqueta** de la fila, y `index=False` no guarda las etiquetas: te quedan números sin saber de quién son. La solución es `reset_index()` antes de guardar.',
    },
    {
      pregunta: 'Pasas `ydata-profiling` a la tabla de ventas y a la de productos. No sale ningún aviso: ni huecos ni filas repetidas. ¿Qué te falta por comprobar antes de sumar ventas por producto?',
      opciones: [
        'Que al unirlas no se pierdan ni se repitan ventas: filas y total, antes y después',
        'Nada: si el informe no avisa, los datos están bien',
        'Que las dos tablas tengan el mismo número de filas',
        'Que las dos tengan exactamente las mismas columnas',
      ],
      correcta: 0,
      explicacion: 'El informe mira **cada tabla por separado**: no sabe si los códigos de una existen en la otra. Tener las mismas columnas hace falta para apilar con `concat`; para un `merge` basta con la clave.',
    },
  ],
};
