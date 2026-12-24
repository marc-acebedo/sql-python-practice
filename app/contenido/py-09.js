// Tema PY-9 · Módulos y gestión de errores
// El código va entre acentos graves (`…`) para poder escribirlo en varias líneas, tal como se ve en la app.
// `_error(funcion, datos…)` da el error que lanza la función con esos datos ('Exception: mensaje'), o None si no lanza ninguno.
// input() no funciona en la app: lo que escribiría una persona viene en una lista de textos.

// El código sin comentarios ni espacios: para comprobar que se usa un except, y de qué tipo.
const CODIGO = "''.join(l.split('#')[0] for l in _codigo.splitlines()).replace(' ', '')";

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],

  paraQue: 'Tu informe se calcula solo cada mañana, hasta que alguien escribe "pendiente" en la columna de importes y **todo se para**. Con la **gestión de errores** decides qué pasa entonces: se aparta ese dato, se avisa y el resto sigue. Y con los **módulos** aprovechas código que ya está hecho, por ejemplo para trabajar con fechas.',

  explicacion: {
    bullets: [
      'Un **módulo** es un archivo `.py` con código listo para usar. Varios módulos sobre lo mismo forman una **librería**: pandas, por ejemplo, es la de las tablas de datos.',
      '`import` lo trae a tu código. Va **arriba del todo**, y basta con escribirlo una vez.',
      'Hay dos clases de errores. De **sintaxis**: está mal escrito, y no se ejecuta nada. De **ejecución** (o **excepciones**): está bien escrito, pero algo falla al ejecutarlo.',
      'Una excepción que nadie recoge **detiene el programa**. Lo que haya debajo no se ejecuta.',
      '`try` significa "inténtalo". Si falla una línea de dentro, Python **salta** al `except`, y el programa sigue.',
      '`except ValueError:` recoge solo ese tipo de error. `except Exception:` los recoge casi todos.',
      '`as e` guarda el error en la variable `e`, para poder enseñar su mensaje.',
      '`raise` **lanza** un error a propósito: sirve para que tu función se niegue a trabajar con datos que no tienen sentido.',
      '`assert` comprueba que algo es verdad. Si no lo es, lanza un `AssertionError`.',
    ],
    sintaxis: [
      { codigo: 'from datetime import date', nota: 'Trae solo `date` del módulo `datetime`.' },
      { codigo: 'try:', nota: 'Empieza la zona vigilada. Pon dentro lo mínimo: la línea que puede fallar.' },
      { codigo: '    unidades = int(texto)', nota: 'Si falla, lo que quede del `try` se salta.' },
      { codigo: 'except ValueError:', nota: 'Solo si el texto no es un número. Va a la altura del `try`.' },
      { codigo: '    print("No es un número")', nota: 'Qué hacer en ese caso.' },
      { codigo: 'except Exception as e:', nota: 'Cualquier otro error. El general, siempre **después** de los concretos.' },
      { codigo: '    print("Error:", e)', nota: '`e` contiene el mensaje del error.' },
      { codigo: 'raise Exception("El precio es negativo")', nota: 'Lanza tu propio error, con tu mensaje.' },
      { codigo: 'assert precio >= 0, "El precio es negativo"', nota: 'Lo mismo en una línea: la condición que **sí** se tiene que cumplir y el mensaje.' },
    ],
    operadoresTitulo: 'Los errores que más vas a ver',
    operadoresColumnas: ['Error', 'Qué ha pasado'],
    operadores: [
      { op: 'SyntaxError', significa: 'está mal escrito: faltan unos dos puntos, un paréntesis, una comilla… Un `try` **no** lo recoge', ejemplo: 'if x > 5' },
      { op: 'NameError', significa: 'ese nombre no existe: una errata, o falta crear la variable', ejemplo: 'print(vnetas)' },
      { op: 'TypeError', significa: 'el tipo de dato no sirve para esa operación', ejemplo: "2 / 'Hola'" },
      { op: 'ValueError', significa: 'el tipo es correcto, pero el valor no: un texto que no es un número', ejemplo: "int('doce')" },
      { op: 'ZeroDivisionError', significa: 'una división entre 0', ejemplo: '5 / 0' },
      { op: 'KeyError', significa: 'esa clave no está en el diccionario', ejemplo: "d['precio']" },
    ],
    ejemplos: [
      {
        titulo: 'Importar un módulo: fechas',
        codigo: `# Traemos solo lo que vamos a usar
from datetime import date

# La fecha de hoy
today = date.today()
print("Fecha: ", today)

# Una fecha concreta: año, mes y día
inicio = date(2026, 5, 1)
fin = date(2026, 5, 29)

# Restar dos fechas y quedarse con los días
print("Días de campaña:", (fin - inicio).days)`,
        comentarios: [
          '`datetime` es un módulo que ya viene con Python. No hay que instalar nada, solo importarlo.',
          'Si escribes `import datetime`, traes el módulo entero y tienes que nombrarlo: `datetime.date.today()`.',
          'También se le puede poner un apodo: `import pandas as pd`. Lo verás en el próximo tema.',
          'Con `.days` sacas el número de días. Sin él, saldría `28 days, 0:00:00`.',
        ],
        minireto: {
          pregunta: 'Borra la línea del `from datetime import date` y ejecuta. ¿Qué tipo de error sale?',
          respuesta: 'Un `NameError`: sin el `import`, `date` es un nombre que Python no conoce.',
        },
      },
      {
        titulo: 'try y except: que el programa no se pare',
        codigo: `a = 5
b = 0

try:
    print(a / b)
    print("Esta línea no llega a ejecutarse")
except ZeroDivisionError:
    print("No se puede dividir un número entre 0")

print("El programa sigue")`,
        comentarios: [
          'Dentro del `try`, en cuanto falla una línea se salta al `except`. No vuelve atrás.',
          'Si no falla nada, el `except` se ignora.',
          'Después, en los dos casos, el código continúa por debajo.',
        ],
        minireto: {
          pregunta: 'Cambia `b = 0` por `b = "Hola"`. ¿Lo recoge el `except`?',
          respuesta: 'No: ahora es un `TypeError`, y ese `except` solo recoge divisiones entre 0. El programa se para, y está bien que lo haga: es un problema distinto.',
        },
      },
      {
        titulo: 'Un except para cada error',
        codigo: `respuestas = ["10", "cero", "0"]

for texto in respuestas:
    try:
        n = int(texto)
        print("100 entre", n, "son", 100 / n)
    except ValueError:
        print(f"'{texto}' no es un número")
    except Exception as e:
        print("Otro problema:", e)`,
        comentarios: [
          'Python los mira **de arriba abajo** y entra en el primero que encaja. Solo en uno.',
          '`Exception` encaja con casi todo. Si lo pones el primero, el `except ValueError` no se usa nunca.',
          'El `try` está **dentro** del `for`: un dato malo no impide leer los siguientes.',
          'Los mensajes que trae Python están en inglés: `division by zero`.',
        ],
        minireto: {
          pregunta: 'Cambia de sitio los dos `except`, con su `print`. ¿Qué cambia en la salida?',
          respuesta: 'Con "cero" ahora sale `Otro problema: invalid literal for int()…`: el general se lo queda antes de que llegue al concreto.',
        },
      },
      {
        titulo: 'else y finally',
        codigo: `a = 2
b = 'Hola'

try:
    c = a / b
except Exception:
    print("except: algo ha fallado")
else:
    print("else: todo ha ido bien, c vale", c)
finally:
    print("finally: esto sale siempre")`,
        comentarios: [
          '`else`: solo si **no** ha fallado nada.',
          '`finally`: **siempre**, haya error o no. Se usa para cerrar un archivo o una conexión.',
          'Los dos son opcionales. Lo que usarás casi siempre es `try` y `except`.',
        ],
        minireto: {
          pregunta: 'Cambia `b` por `4`. ¿Qué dos líneas salen?',
          respuesta: 'La del `else`, con `c vale 0.5`, y la del `finally`.',
        },
      },
      {
        titulo: 'raise: tu función dice que no',
        codigo: `def calcular_cifra(a, b, tipo="total"):
    """Calcula un total o un ratio."""
    if tipo not in ["total", "ratio"]:
        raise Exception(f"No sé calcular {tipo}")
    if tipo == "ratio" and b == 0:
        raise Exception("No se puede dividir entre 0")

    if tipo == "total":
        return a + b
    return a / b

print(calcular_cifra(3, 4))

try:
    print(calcular_cifra(3, 4, "media"))
except Exception as e:
    print("Aviso:", e)`,
        comentarios: [
          'Es la función del tema 8. Allí avisaba con un `print` y devolvía `None`, y quien la usaba podía no darse cuenta.',
          'Un `raise` **no se puede ignorar**: o alguien lo recoge con un `try`, o el programa se para.',
          'Igual que `return`, termina la función: lo que hay debajo no se ejecuta.',
          'Reparto habitual: la función **lanza** el error, y quien la llama **decide** qué hacer con él.',
        ],
        minireto: {
          pregunta: 'Añade al final `calcular_cifra(3, 0, "ratio")`, fuera del `try`. ¿Qué ves?',
          respuesta: 'El programa se para con tu mensaje, "No se puede dividir entre 0". Mucho más claro que el `division by zero` de Python.',
        },
      },
      {
        titulo: 'assert: comprobar que los datos tienen sentido',
        codigo: `def registrar_humedad(humedad):
    # La humedad es un porcentaje
    assert humedad >= 0 and humedad <= 100, "la humedad va de 0 a 100"
    print(f"Humedad registrada: {humedad} %")

registrar_humedad(45)
registrar_humedad(100)

try:
    registrar_humedad(-5)
except AssertionError as e:
    print("Dato rechazado:", e)`,
        comentarios: [
          'Se lee "asegúrate de que…". La condición es la **buena**, al revés que en el `if` de un `raise`.',
          'Si se cumple, no pasa nada: ni un mensaje.',
          'Va muy bien para revisar tus propios cálculos: que un porcentaje no pase de 100, que una lista no esté vacía…',
        ],
        minireto: {
          pregunta: 'Escribe el mismo control con un `if` y un `raise`. ¿Cómo queda la condición?',
          respuesta: 'Al revés: `if humedad < 0 or humedad > 100:` y debajo `raise Exception("la humedad va de 0 a 100")`.',
        },
      },
      {
        titulo: 'Volver a pedir un dato',
        codigo: `# Lo que iría escribiendo una persona (en Colab, con input())
respuestas = ["doce", "12"]

intentos = 0
while intentos < 2:
    texto = respuestas[intentos]
    try:
        numero = int(texto)
        print("Gracias, has escrito", numero)
        break
    except ValueError:
        print(f"'{texto}' no es un número. Inténtalo de nuevo.")
        intentos += 1`,
        comentarios: [
          'Si `int()` funciona, el `break` sale del bucle. Si falla, el `break` no llega a ejecutarse.',
          'El límite de intentos evita que el programa se quede preguntando para siempre.',
          'En Colab, la línea sería `texto = input("Número: ")`. En la app, las respuestas ya vienen en una lista.',
        ],
        minireto: {
          pregunta: 'Cambia `"12"` por `"trece"`. ¿Cómo termina?',
          respuesta: 'Avisa dos veces y el bucle acaba, porque `intentos` llega a 2. `numero` no se ha creado nunca: si lo usaras debajo, tendrías un `NameError`.',
        },
      },
    ],
    erroresTipicos: [
      'Un `except:` sin tipo, "por si acaso": también esconde tus erratas. El programa no se queja y el resultado sale mal.',
      'Meter el `for` entero dentro del `try`: al primer dato malo **se acaba el bucle**. El `try` va dentro del `for`.',
      'Poner `except Exception` antes que `except ValueError`: el concreto no se usa nunca.',
      'Escribir `raise "mensaje"`: falta el tipo. Es `raise Exception("mensaje")`.',
      'Convertir el error en un 0: un dato que falta no es un cero, y te cambia la media sin avisar.',
    ],
  },

  videos: [
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Errores y Excepciones")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=14656s',
      duracion: 'Desde 4:04:16 de un curso de 4:36:42',
      idioma: 'Español',
      nota: 'Es el mismo curso de los temas anteriores. Fíjate sobre todo en `try` y `except`.',
      comprobado: '2026-12-20',
    },
    {
      titulo: 'Aprende Python - Curso de Python desde Cero (capítulo "Importaciones")',
      canal: 'freeCodeCamp Español',
      url: 'https://www.youtube.com/watch?v=DLikpfc64cA&t=14127s',
      duracion: '3:55:27 - 4:04:16 (unos 9 min)',
      idioma: 'Español',
      nota: 'Las distintas formas de escribir un `import`.',
      comprobado: '2026-12-20',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Calentamiento ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      enunciado: 'Un almacén lee las unidades de cada pedido, que llegan escritas a mano. En este, alguien ha puesto el número con letras. ¿Qué se muestra?',
      codigo: `texto = "doce"

try:
    unidades = int(texto)
    print("Leído:", unidades)
except ValueError:
    print("Dato no válido")
else:
    print("Pedido guardado")
finally:
    print("Fin de la lectura")`,
      opciones: [
        { texto: '`Dato no válido` y `Fin de la lectura`', porque: '`int("doce")` lanza un `ValueError`: se salta el resto del `try` y entra en el `except`. El `else` solo sale si no hay error, y el `finally`, siempre.' },
        { texto: 'Solo `Dato no válido`', porque: 'Falta el `finally`: se ejecuta **siempre**, haya error o no.' },
        { texto: '`Dato no válido`, `Pedido guardado` y `Fin de la lectura`', porque: 'El `else` de un `try` significa "si todo ha ido bien". Aquí ha fallado, así que no se guarda.' },
        { texto: '`Leído: doce` y `Fin de la lectura`', porque: 'La línea que falla es la anterior, `int(texto)`. En ese momento Python salta al `except`, y ese `print` no llega a ejecutarse.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      enunciado: 'Un restaurante usa esta función para no aceptar más gente de la que cabe. Llega una reserva de 5 personas y quedan 3 plazas. ¿Qué se muestra?',
      codigo: `def reservar(personas, libres):
    if personas > libres:
        raise Exception("No quedan plazas")
    print("Reserva hecha")
    return libres - personas

try:
    quedan = reservar(5, 3)
    print("Quedan:", quedan)
except Exception as e:
    print("Aviso:", e)

print("Siguiente cliente")`,
      opciones: [
        { texto: '`Aviso: No quedan plazas` y `Siguiente cliente`', porque: 'El `raise` termina la función en ese punto. Como la llamada está dentro de un `try`, el `except` recoge el error, enseña su mensaje y el programa sigue.' },
        { texto: 'Un error, y el programa se para', porque: 'Pasaría si la llamada estuviera **fuera** del `try`. Aquí hay un `except` que recoge el error.' },
        { texto: '`Aviso: No quedan plazas`, `Quedan: -2` y `Siguiente cliente`', porque: 'La función no llega al `return`, así que `quedan` no se crea. Además, del `except` no se vuelve al `try`.' },
        { texto: 'Solo `Aviso: No quedan plazas`', porque: 'El `except` no detiene nada: al terminar, el código continúa por debajo.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 2 · Completar ----------
    {
      id: 'e3', nivel: 2, tipo: 'huecos',
      contexto: 'Una cadena de hoteles manda la temperatura de sus cámaras frigoríficas a la central de Estados Unidos, que trabaja en **Fahrenheit**. Los sensores envían textos y, cuando se desconectan, mandan la palabra `error`.',
      enunciado: 'Completa los huecos: la palabra que empieza la zona vigilada, la conversión de `lectura` a número **con decimales**, la línea que recoge el error y lo que se devuelve cuando no hay lectura (nada).',
      plantilla: `lecturas = ["20", "12.5", "error"]

def a_fahrenheit(lectura):
    """Pasa una lectura de Celsius a Fahrenheit. Si no es un número, avisa."""
    [[try]]:
        celsius = [[float(lectura)]]
        return celsius * 9 / 5 + 32
    [[except ValueError]]:
        print(f"Lectura no válida: {lectura}")
        return [[None]]

for lectura in lecturas:
    print(lectura, "->", a_fahrenheit(lectura))`,
      solucion: `lecturas = ["20", "12.5", "error"]

def a_fahrenheit(lectura):
    """Pasa una lectura de Celsius a Fahrenheit. Si no es un número, avisa."""
    try:
        celsius = float(lectura)
        return celsius * 9 / 5 + 32
    except ValueError:
        print(f"Lectura no válida: {lectura}")
        return None

for lectura in lecturas:
    print(lectura, "->", a_fahrenheit(lectura))`,
      salida: '20 -> 68.0\n12.5 -> 54.5\nLectura no válida: error\nerror -> None',
      pruebas: [
        ['a_fahrenheit("0") == 32', '0 °C son 32 °F. Revisa la conversión de `lectura`.'],
        ['a_fahrenheit("12.5") == 54.5', '`"12.5"` es una lectura válida y tendría que dar 54.5. ¿Has usado `int()`? No admite decimales: es `float()`.'],
        ['a_fahrenheit("sin señal") is None', 'Con un texto que no es un número tendría que devolver `None`.'],
      ],
      pistas: [
        'La estructura es "inténtalo / si falla, haz esto otro". ¿Qué error da `float("error")`? El tipo es correcto (un texto), pero el **valor** no sirve.',
        'Las dos palabras son `try` y `except`, y el error es un `ValueError`. Para los decimales, `float()`. Y "nada" en Python se escribe `None`.',
      ],
      explicacion: [
        ['    try:', 'Dentro van las dos líneas que dependen de que la lectura sea un número.'],
        ['        celsius = float(lectura)', 'Con `"error"` falla aquí, y la línea de la fórmula ya no se ejecuta.'],
        ['    except ValueError:', 'Un texto que no se puede convertir en número da siempre este error.'],
        ['        return None', 'Devuelve "nada". Un `0` sería engañoso: es una temperatura de verdad.'],
      ],
      errores: [
        'Usar `int(lectura)`: con `"12.5"` también da un `ValueError`, y estarías tirando lecturas buenas.',
        'Dar el aviso por resuelto: el programa ya no se para, pero hay una cámara frigorífica **sin vigilar**. Alguien tiene que enterarse.',
      ],
    },

    // ---------- Nivel 3 · Escribir ----------
    {
      id: 'e4', nivel: 3, tipo: 'escribir',
      contexto: 'Administración reclama una factura cuando lleva **más de 30 días** vencida. Hasta ahora alguien cuenta los días con el calendario en la mano, y ya se han escapado dos.',
      enunciado: 'Cada factura guarda su vencimiento: año, mes y día. Con el módulo `datetime`:\n• Importa `date` y guarda en `hoy` el 29 de mayo de 2026.\n• Por cada factura, muestra los días de retraso y si toca `reclamar` o `esperar`.\n• Cuenta en `por_reclamar` cuántas hay que reclamar, y muéstralo al final.',
      salida: 'F-101: 44 días de retraso -> reclamar\nF-102: 9 días de retraso -> esperar\nF-103: 88 días de retraso -> reclamar\nFacturas por reclamar: 2',
      codigoInicial: `facturas = {
    "F-101": (2026, 4, 15),
    "F-102": (2026, 5, 20),
    "F-103": (2026, 3, 2)
}

`,
      solucion: `facturas = {
    "F-101": (2026, 4, 15),
    "F-102": (2026, 5, 20),
    "F-103": (2026, 3, 2)
}

from datetime import date

# En un informe de verdad sería date.today()
hoy = date(2026, 5, 29)
por_reclamar = 0

for factura, (anio, mes, dia) in facturas.items():
    vencimiento = date(anio, mes, dia)
    retraso = (hoy - vencimiento).days
    if retraso > 30:
        accion = "reclamar"
        por_reclamar += 1
    else:
        accion = "esperar"
    print(f"{factura}: {retraso} días de retraso -> {accion}")

print(f"Facturas por reclamar: {por_reclamar}")`,
      tambienValen: [
        `import datetime

facturas = {"F-101": (2026, 4, 15), "F-102": (2026, 5, 20), "F-103": (2026, 3, 2)}
hoy = datetime.date(2026, 5, 29)
por_reclamar = 0
for f in facturas:
    v = facturas[f]
    dias = (hoy - datetime.date(v[0], v[1], v[2])).days
    if dias > 30:
        print(f, ": ", dias, " días de retraso -> reclamar", sep="")
        por_reclamar = por_reclamar + 1
    else:
        print(f"{f}: {dias} días de retraso -> esperar")
print("Facturas por reclamar:", por_reclamar)`,
      ],
      pruebas: [
        ["str(hoy)[:10] == '2026-05-29'", '`hoy` tiene que ser el 29 de mayo de 2026. Una fecha se crea con año, mes y día: `date(2026, 5, 29)`.'],
        ['por_reclamar == 2', '`por_reclamar` tendría que valer 2: la F-101 (44 días) y la F-103 (88 días) pasan de 30.'],
        ["'esperar' in _con(facturas={'F-200': (2026, 4, 29)})['_salida']", 'Una factura con 30 días **justos** todavía no se reclama: tiene que llevar **más** de 30.'],
        ["_con(facturas={'F-200': (2026, 4, 28)})['por_reclamar'] == 1", 'Con una sola factura que venció el 28 de abril (31 días), `por_reclamar` tendría que valer 1. ¿El bucle recorre `facturas`?'],
      ],
      pistas: [
        'Primero resuélvelo con una sola factura: crea las dos fechas, réstalas y mira qué sale. Después, el bucle con `.items()` y el contador del tema 6.',
        'El vencimiento es una tupla: `v[0]` es el año, `v[1]` el mes y `v[2]` el día. La fecha se crea con `date(v[0], v[1], v[2])`, y los días de retraso son `(hoy - vencimiento).days`.',
      ],
      explicacion: [
        ['from datetime import date', 'Lo habitual es ponerlo en la **primera línea** del archivo. Aquí va debajo porque los datos ya venían escritos.'],
        ['hoy = date(2026, 5, 29)', 'Con una fecha fija, el ejercicio da siempre lo mismo. En el día a día, `date.today()`.'],
        ['for factura, (anio, mes, dia) in facturas.items():', 'La clave y, entre paréntesis, los tres datos de la tupla. También vale guardarla entera y usar sus posiciones.'],
        ['    retraso = (hoy - vencimiento).days', 'La fecha más reciente menos la más antigua. Al revés saldría negativo.'],
        ['    if retraso > 30:', '**Más** de 30: con 30 justos, todavía no.'],
      ],
      errores: [
        'Restar los días a mano (29 − 15): solo funciona dentro del mismo mes. El módulo ya sabe cuántos días tiene cada uno.',
        'Olvidar el `.days`: queda algo como `44 days, 0:00:00`, que no se puede comparar con 30.',
        'Reclamar por orden de lista: la F-103 lleva 88 días, el doble que la F-101. Cuanto más antigua es una deuda, más cuesta cobrarla, así que esa va primero.',
      ],
    },
    {
      id: 'e5', nivel: 3, tipo: 'escribir',
      contexto: 'Marketing mide cada campaña por su **tasa de conversión**: de cada 100 visitas, cuántas acaban en venta. La de Instagram se lanzó ayer, todavía no tiene visitas, y por su culpa el informe entero se para.',
      enunciado: 'Crea `conversion(ventas, visitas)`, que devuelva `ventas / visitas * 100` redondeado a **un decimal**. Si no hay visitas, que muestre `Sin visitas: no se puede calcular` y devuelva `None`. Hazlo con `try` y `except`, y recoge **solo** la división entre cero.\nDespués, muestra el resultado de cada campaña, o `sin datos` si no lo hay.',
      salida: 'Email: 2.5 %\nSin visitas: no se puede calcular\nInstagram: sin datos\nBuscador: 6.0 %',
      codigoInicial: `# Campaña: (ventas, visitas)
campanas = {
    "Email": (30, 1200),
    "Instagram": (0, 0),
    "Buscador": (54, 900)
}

`,
      solucion: `# Campaña: (ventas, visitas)
campanas = {
    "Email": (30, 1200),
    "Instagram": (0, 0),
    "Buscador": (54, 900)
}

def conversion(ventas, visitas):
    """Devuelve el % de visitas que acaban en venta, o None si no hay visitas."""
    try:
        return round(ventas / visitas * 100, 1)
    except ZeroDivisionError:
        print("Sin visitas: no se puede calcular")
        return None

for campana, (ventas, visitas) in campanas.items():
    tasa = conversion(ventas, visitas)
    if tasa == None:
        print(f"{campana}: sin datos")
    else:
        print(f"{campana}: {tasa} %")`,
      tambienValen: [
        `campanas = {"Email": (30, 1200), "Instagram": (0, 0), "Buscador": (54, 900)}
def conversion(ventas, visitas):
    try:
        tasa = ventas / visitas * 100
    except ZeroDivisionError:
        print("Sin visitas: no se puede calcular")
    else:
        return round(tasa, 1)
for c in campanas:
    t = conversion(campanas[c][0], campanas[c][1])
    if t is not None:
        print(c + ":", t, "%")
    else:
        print(c + ": sin datos")`,
      ],
      pruebas: [
        ['conversion(30, 1200) == 2.5', '`conversion(30, 1200)` tendría que devolver 2.5: ventas entre visitas, por 100.'],
        ['conversion(1, 3) == 33.3', '`conversion(1, 3)` tendría que devolver 33.3, con un solo decimal: `round(numero, 1)`.'],
        ['_error(conversion, 5, 0) is None', 'Con 0 visitas, la función sigue dando un error. ¿La división está **dentro** del `try`?'],
        ['conversion(5, 0) is None', 'Con 0 visitas tendría que devolver `None`, no un 0: "no se sabe" y "no vende nada" son cosas distintas.'],
        ["_muestra(conversion, 5, 0) == 'Sin visitas: no se puede calcular'", 'Con 0 visitas, la función tendría que mostrar `Sin visitas: no se puede calcular`.'],
        [`'except' in ${CODIGO}`, 'El resultado es correcto. Aquí se pide practicarlo con `try` y `except`, en lugar de preguntar antes con un `if`.'],
        ["(_error(conversion, 10, 'mil') or '').startswith('TypeError')", 'Si las visitas llegan como texto (`"mil"`), el problema es otro y no se debe esconder. Recoge solo el error de la división: `except ZeroDivisionError:`.'],
      ],
      pistas: [
        'Escribe primero la función sin pensar en los errores y pruébala con `conversion(5, 0)`. Fíjate en el **nombre** del error que sale: es lo que va detrás de `except`.',
        'En el `try`, `return round(ventas / visitas * 100, 1)`. En el `except ZeroDivisionError:`, el aviso y `return None`. Fuera, guarda el resultado en una variable y pregunta con un `if` si es `None`.',
      ],
      explicacion: [
        ['        return round(ventas / visitas * 100, 1)', 'La única línea que puede fallar. Si todo va bien, la función termina aquí.'],
        ['    except ZeroDivisionError:', 'Solo este error. Si las visitas llegaran como texto, el programa se pararía, y eso te interesa saberlo.'],
        ['        return None', 'Sin visitas no hay tasa. Un 0 diría que la campaña no convence a nadie, y no es verdad.'],
        ['    tasa = conversion(ventas, visitas)', 'Se llama **una** vez y se guarda. Si la llamaras en el `if` y otra vez en el `print`, el aviso saldría repetido.'],
      ],
      errores: [
        'Devolver 0 cuando no hay visitas: en el informe, Instagram parecería la peor campaña, y alguien podría cancelarla el día después de lanzarla.',
        'Comparar solo los porcentajes: el buscador convierte más (6 % frente a 2,5 %), pero falta saber **cuánto ha costado** cada campaña antes de mover el presupuesto.',
      ],
    },
    {
      id: 'e6', nivel: 3, tipo: 'escribir',
      contexto: 'Contabilidad exporta los importes del día en forma de **textos**, y algunos no son números. La persona que cierra la caja necesita dos cosas: el total de lo que sí se puede leer y la lista de lo que tiene que revisar a mano.',
      enunciado: 'Recorre `importes` y conviértelos a número. Los que se puedan leer se suman en `total` y se cuentan en `leidos`; los demás se guardan, tal como venían, en la lista `rechazados`. Un importe malo **no puede impedir** que se lean los siguientes.',
      salida: "Importes leídos: 3\nTotal: 245.75 €\nPor revisar: ['pendiente', '']",
      codigoInicial: `importes = ["120.50", "pendiente", "80", "", "45.25"]

`,
      solucion: `importes = ["120.50", "pendiente", "80", "", "45.25"]

total = 0
leidos = 0
rechazados = []

for texto in importes:
    try:
        importe = float(texto)
        total += importe
        leidos += 1
    except ValueError:
        rechazados.append(texto)

print(f"Importes leídos: {leidos}")
print(f"Total: {total} €")
print(f"Por revisar: {rechazados}")`,
      tambienValen: [
        `importes = ["120.50", "pendiente", "80", "", "45.25"]
validos = []
rechazados = []
for i in importes:
    try:
        validos.append(float(i))
    except:
        rechazados.append(i)
total = sum(validos)
leidos = len(validos)
print("Importes leídos:", leidos)
print("Total:", total, "€")
print("Por revisar:", rechazados)`,
      ],
      pruebas: [
        ['total == 245.75', '`total` tendría que valer 245.75: 120.50 + 80 + 45.25. Si te sale 120.5, el bucle se ha parado en el primer dato malo: el `try` va **dentro** del `for`.'],
        ['leidos == 3', '`leidos` tendría que valer 3. Si cuentas antes de convertir, también cuentas los que fallan.'],
        ["rechazados == ['pendiente', '']", '`rechazados` tiene que guardar los textos que no se han podido leer, tal como venían: `"pendiente"` y el vacío.'],
        ["_con(importes=['x', '10', 'y', '5.5'])['total'] == 15.5 and _con(importes=['x', '10', 'y', '5.5'])['rechazados'] == ['x', 'y']", 'Con `["x", "10", "y", "5.5"]`, el total tendría que ser 15.5 y los rechazados, `["x", "y"]`.'],
      ],
      pistas: [
        '¿Qué línea puede fallar? Esa va en el `try`. ¿Y qué quieres hacer con el texto cuando falla? Eso va en el `except`. El bucle rodea a los dos.',
        'Antes del `for`: `total = 0`, `leidos = 0` y `rechazados = []`. Dentro, un `try` con `float(texto)`, la suma y el contador, y un `except ValueError:` con `rechazados.append(texto)`.',
      ],
      explicacion: [
        ['for texto in importes:', 'El bucle, por fuera. Así cada importe tiene su propio `try`.'],
        ['        importe = float(texto)', 'Si falla, las dos líneas siguientes se saltan: ni se suma ni se cuenta.'],
        ['    except ValueError:', 'Recoge tanto `"pendiente"` como el texto vacío.'],
        ['        rechazados.append(texto)', 'Guardar **qué** ha fallado es lo que permite arreglarlo después.'],
      ],
      errores: [
        'Entregar solo el total: 245,75 € es lo que se ha podido leer, no lo que se ha vendido. Faltan 2 importes de 5, y hay que decirlo.',
        'Confiar en que `float()` detecta todos los fallos: `float("1.200")` no da error, da **1.2**. Si el archivo escribe los miles con punto, hay que limpiarlo antes.',
      ],
    },
    {
      id: 'e7', nivel: 3, tipo: 'escribir',
      contexto: 'El buscador de una tienda que alquila herramientas devuelve una página en blanco cuando una herramienta no está. Producto quiere que el fallo **no pase desapercibido**: la función tiene que lanzar un error, y la pantalla decidirá qué mensaje enseña.',
      enunciado: 'Crea `buscar_herramienta(herramientas, herramienta)`:\n• Si está en la lista, muestra `La herramienta Lijadora está disponible` (la que sea) y devuelve `True`.\n• Si no está, **lanza** una `Exception` con el mensaje `Radial no está en el catálogo` (la que sea).\nDespués, prueba todas las `busquedas`. Si una falla, muestra `Aviso:` y el mensaje del error, y sigue con la siguiente.',
      salida: 'La herramienta Lijadora está disponible\nAviso: Radial no está en el catálogo\nLa herramienta Escalera está disponible',
      codigoInicial: `herramientas = ["Taladro", "Escalera", "Lijadora", "Sierra"]
busquedas = ["Lijadora", "Radial", "Escalera"]

`,
      solucion: `herramientas = ["Taladro", "Escalera", "Lijadora", "Sierra"]
busquedas = ["Lijadora", "Radial", "Escalera"]

def buscar_herramienta(herramientas, herramienta):
    """Devuelve True si la herramienta está en la lista. Si no, lanza un error."""
    if herramienta not in herramientas:
        raise Exception(f"{herramienta} no está en el catálogo")
    print(f"La herramienta {herramienta} está disponible")
    return True

for busqueda in busquedas:
    try:
        buscar_herramienta(herramientas, busqueda)
    except Exception as e:
        print(f"Aviso: {e}")`,
      tambienValen: [
        `herramientas = ["Taladro", "Escalera", "Lijadora", "Sierra"]
busquedas = ["Lijadora", "Radial", "Escalera"]
def buscar_herramienta(lista, p):
    if p in lista:
        print("La herramienta", p, "está disponible")
        return True
    else:
        raise ValueError(p + " no está en el catálogo")
for b in busquedas:
    try:
        encontrada = buscar_herramienta(lista=herramientas, p=b)
    except ValueError as error:
        print("Aviso:", error)`,
      ],
      pruebas: [
        ["buscar_herramienta(['Martillo'], 'Martillo') == True", 'Si la herramienta está en la lista, la función tendría que devolver `True`. ¿Busca en la lista que recibe?'],
        ["_muestra(buscar_herramienta, ['Martillo'], 'Martillo') == 'La herramienta Martillo está disponible'", 'Con `"Martillo"` en la lista, tendría que mostrar `La herramienta Martillo está disponible`.'],
        ["_error(buscar_herramienta, ['Martillo'], 'Pala') is not None", 'Si la herramienta no está, la función tiene que **lanzar** el error con `raise`, no mostrarlo con un `print`. El `try` va fuera, al llamarla.'],
        ["_error(buscar_herramienta, ['Martillo'], 'Pala').endswith(': Pala no está en el catálogo')", 'Si buscas `"Pala"` y no está, el mensaje del error tendría que ser `Pala no está en el catálogo`.'],
      ],
      pistas: [
        'Son dos trabajos separados. La función **lanza** el error y no sabe nada de avisos. El bucle, que está fuera, la llama dentro de un `try` y enseña el mensaje.',
        'En la función: `if herramienta not in herramientas:` y dentro `raise Exception(f"…")`. En el bucle: `try:` con la llamada, y `except Exception as e:` con `print(f"Aviso: {e}")`.',
      ],
      explicacion: [
        ['    if herramienta not in herramientas:', 'Primero se descarta el caso malo.'],
        ['        raise Exception(f"{herramienta} no está en el catálogo")', 'Termina la función y manda el error a quien la ha llamado. No hace falta un `else`.'],
        ['    try:', 'Dentro del `for`, para que Radial no impida buscar Escalera.'],
        ['    except Exception as e:', '`e` lleva el mensaje que has escrito en el `raise`.'],
      ],
      errores: [
        'Avisar con un `print` dentro de la función: quien la llama no se entera de que ha fallado y sigue como si nada.',
        'Pensar solo en el código: `"lijadora"`, en minúsculas, tampoco se encontraría. Antes de decir que falta una herramienta, comprueba que no sea la forma de escribirla.',
      ],
    },
    {
      id: 'e8', nivel: 3, tipo: 'escribir',
      contexto: 'El presupuesto de marketing se reparte por canales según unos **pesos en porcentaje**. El otoño pasado los pesos sumaban 110, nadie lo vio, y se comprometió dinero que no había. Ahora quieren que un plan mal hecho no pase de la primera línea.',
      enunciado: 'Crea `repartir(presupuesto, pesos)`:\n• Con un `assert`, comprueba que los pesos suman 100. Si no, el mensaje es `los pesos suman 110, no 100` (con la suma que sea).\n• Devuelve un diccionario con los euros de cada canal.\nDespués, reparte los 12 000 € con cada plan. Si uno falla, muestra que se ha rechazado y por qué.',
      salida: "Plan de verano: {'Buscador': 6000.0, 'Redes': 3600.0, 'Email': 2400.0}\nPlan de otoño rechazado: los pesos suman 110, no 100",
      codigoInicial: `presupuesto = 12000
planes = {
    "verano": {"Buscador": 50, "Redes": 30, "Email": 20},
    "otoño": {"Buscador": 60, "Redes": 30, "Email": 20}
}

`,
      solucion: `presupuesto = 12000
planes = {
    "verano": {"Buscador": 50, "Redes": 30, "Email": 20},
    "otoño": {"Buscador": 60, "Redes": 30, "Email": 20}
}

def repartir(presupuesto, pesos):
    """Devuelve los euros de cada canal. Los pesos tienen que sumar 100."""
    suma = sum(pesos.values())
    assert suma == 100, f"los pesos suman {suma}, no 100"

    euros = {}
    for canal, peso in pesos.items():
        euros[canal] = presupuesto * peso / 100
    return euros

for nombre, pesos in planes.items():
    try:
        reparto = repartir(presupuesto, pesos)
        print(f"Plan de {nombre}: {reparto}")
    except AssertionError as e:
        print(f"Plan de {nombre} rechazado: {e}")`,
      tambienValen: [
        `presupuesto = 12000
planes = {
    "verano": {"Buscador": 50, "Redes": 30, "Email": 20},
    "otoño": {"Buscador": 60, "Redes": 30, "Email": 20}
}
def repartir(presupuesto, pesos):
    total = 0
    for canal in pesos:
        total += pesos[canal]
    assert total == 100, "los pesos suman " + str(total) + ", no 100"
    resultado = {}
    for canal in pesos:
        resultado[canal] = presupuesto * pesos[canal] / 100
    return resultado
for p in planes:
    try:
        print(f"Plan de {p}: {repartir(presupuesto, planes[p])}")
    except Exception as e:
        print(f"Plan de {p} rechazado: {e}")`,
      ],
      pruebas: [
        ["repartir(1000, {'A': 75, 'B': 25}) == {'A': 750, 'B': 250}", 'Con 1000 € y los pesos `{"A": 75, "B": 25}`, tendría que devolver `{"A": 750.0, "B": 250.0}`.'],
        ["_error(repartir, 1000, {'A': 60, 'B': 60}) is not None", 'Si los pesos suman 120, la función tendría que lanzar un error, y no repartir nada.'],
        ["_error(repartir, 1000, {'A': 60, 'B': 30}) is not None", 'Unos pesos que suman 90 tampoco valen: quedaría dinero sin repartir. Tienen que sumar **exactamente** 100.'],
        ["_error(repartir, 1000, {'A': 60, 'B': 30}).startswith('AssertionError')", 'El control funciona, pero aquí se pide con `assert`, en lugar de `if` y `raise`.'],
        ["_error(repartir, 1000, {'A': 60, 'B': 30}) == 'AssertionError: los pesos suman 90, no 100'", 'Con unos pesos que suman 90, el mensaje tendría que ser `los pesos suman 90, no 100`. Va detrás de la condición, después de una coma.'],
      ],
      pistas: [
        'En un `assert` va lo que **sí** se tiene que cumplir. Ponlo al principio de la función: si el plan está mal, no hay nada que calcular.',
        'Los pesos son los valores del diccionario: `sum(pesos.values())`. El control es `assert suma == 100, f"…"`. Fuera, `try` con la llamada y `except AssertionError as e:`.',
      ],
      explicacion: [
        ['    suma = sum(pesos.values())', '`.values()` da solo los valores, sin los nombres de los canales.'],
        ['    assert suma == 100, f"los pesos suman {suma}, no 100"', 'La condición buena y, tras la coma, el mensaje. Decir **cuánto** suman ayuda a encontrar el fallo.'],
        ['        euros[canal] = presupuesto * peso / 100', 'Solo se llega aquí con un plan correcto.'],
        ['    except AssertionError as e:', 'El tipo de error que lanza `assert`.'],
      ],
      errores: [
        'Escribir la condición al revés, `assert suma != 100`: rechazaría justo los planes buenos.',
        'Arreglar el plan de otoño quitando 10 puntos a cualquier canal para que cuadre: **a quién** se le quitan es una decisión de marketing, no del código. Devuélvelo con el aviso.',
      ],
    },

    // ---------- Nivel 4 · Corregir ----------
    {
      id: 'e9', nivel: 4, tipo: 'corregir',
      contexto: 'Una bodega busca sus vinos por el año de la cosecha. El año lo escribe una persona en un formulario, así que llega como **texto**, y a veces no es ni un número.',
      enunciado: 'Hay **tres** errores. El primero da un mensaje. El segundo no avisa: con 2023 tendrían que salir dos vinos. El tercero está escondido: solo aparece si pruebas con `respuesta = "mañana"`, que tendría que mostrar `El año tiene que ser un número`.\nCuando termines, deja `respuesta` en `"2023"`.',
      codigoConError: `vinos = [
    {"nombre": "Albar", "año": 2022},
    {"nombre": "Solana", "año": 2023},
    {"nombre": "Umbría", "año": 2023},
    {"nombre": "Ribera", "año": 2021}
]
respuesta = "2023"

def vinos_por_año(vinos, año):
    """Devuelve los vinos de un año."""
    vinos_filtrados = []
    for vino in vinos:
        if vino["año"] = año:
            vinos_filtrados.append(vino)
    return vinos_filtrados

try:
    for vino in vinos_por_año(vinos, respuesta):
        print(vino["nombre"])
except NameError:
    print("El año tiene que ser un número")`,
      solucion: `vinos = [
    {"nombre": "Albar", "año": 2022},
    {"nombre": "Solana", "año": 2023},
    {"nombre": "Umbría", "año": 2023},
    {"nombre": "Ribera", "año": 2021}
]
respuesta = "2023"

def vinos_por_año(vinos, año):
    """Devuelve los vinos de un año."""
    vinos_filtrados = []
    for vino in vinos:
        if vino["año"] == año:
            vinos_filtrados.append(vino)
    return vinos_filtrados

try:
    for vino in vinos_por_año(vinos, int(respuesta)):
        print(vino["nombre"])
except ValueError:
    print("El año tiene que ser un número")`,
      salida: 'Solana\nUmbría',
      tambienValen: [
        `vinos = [
    {"nombre": "Albar", "año": 2022},
    {"nombre": "Solana", "año": 2023},
    {"nombre": "Umbría", "año": 2023},
    {"nombre": "Ribera", "año": 2021}
]
respuesta = "2023"

def vinos_por_año(vinos, año):
    return [e for e in vinos if e["año"] == int(año)]

try:
    for vino in vinos_por_año(vinos, respuesta):
        print(vino["nombre"])
except Exception:
    print("El año tiene que ser un número")`,
      ],
      pruebas: [
        ["vinos_por_año(vinos, 2021) == [{'nombre': 'Ribera', 'año': 2021}]", '`vinos_por_año(vinos, 2021)` tendría que devolver solo el Ribera.'],
        ["'Albar' in _con(respuesta='2022')['_salida']", 'Con `respuesta = "2022"` tendría que salir el Albar. ¿Son iguales el texto `"2022"` y el número `2022`? Convierte la respuesta con `int()`.'],
        ["_con(respuesta='mañana')['_salida'].strip() == 'El año tiene que ser un número'", 'Con `respuesta = "mañana"` tendría que mostrar `El año tiene que ser un número`. Pruébalo y mira **qué tipo** de error sale: es el que tiene que ir en el `except`. Y la conversión, dentro del `try`.'],
      ],
      pistas: [
        'El primero: ¿`=` o `==`? El segundo: compara lo que hay en la lista (`2023`) con lo que llega del formulario (`"2023"`). El tercero: ¿qué error da `int("mañana")`?',
        'Hay que comparar con `==`, pasar la respuesta a número con `int(respuesta)` **dentro del `try`**, y cambiar el tipo del `except`: un texto que no se puede convertir da un `ValueError`.',
      ],
      explicacion: [
        ['        if vino["año"] == año:', 'Para comparar, dos signos. Con uno solo es un error de **sintaxis**: no se ejecuta nada, y el `try` no puede recogerlo.'],
        ['    for vino in vinos_por_año(vinos, int(respuesta)):', '`2023 == "2023"` es `False`, y sin avisar. Por eso no salía ningún vino.'],
        ['except ValueError:', '`NameError` es para nombres que no existen. El `except` equivocado es como no tener ninguno.'],
      ],
      errores: [
        'Probar solo el caso que funciona: el `except` equivocado habría llegado a la web sin que nadie lo viera. Fuerza **siempre** el error que dices que controlas.',
        'Concluir "de 2023 no hay vinos" al ver la pantalla vacía: una lista vacía puede ser un dato o puede ser un fallo.',
      ],
    },
    {
      id: 'e10', nivel: 4, tipo: 'corregir',
      contexto: 'El informe de la mañana dice **"Total: 0 €"**. Tres tiendas han mandado sus ventas; una de ellas, mal. Dirección pregunta si ayer no se vendió nada.',
      enunciado: 'El programa no da ningún error porque el `except:` se los traga todos. Hay **tres** cosas que arreglar:\n• Que el `except` recoja solo los textos que no son números. Así verás el fallo que estaba escondiendo.\n• Ese fallo.\n• Que una tienda mal escrita no deje fuera a las siguientes, y que el aviso diga **cuál** es.',
      codigoConError: `ventas = {"Centro": "1200", "Playa": "sin datos", "Norte": "950"}

def total_ventas(ventas):
    """Suma las ventas de todas las tiendas."""
    total = 0
    try:
        for tienda, importe in ventas.items():
            total += int(improte)
    except:
        print("Hay algún dato no válido")
    return total

print(f"Total: {total_ventas(ventas)} €")`,
      solucion: `ventas = {"Centro": "1200", "Playa": "sin datos", "Norte": "950"}

def total_ventas(ventas):
    """Suma las ventas de todas las tiendas."""
    total = 0
    for tienda, importe in ventas.items():
        try:
            total += int(importe)
        except ValueError:
            print(f"{tienda}: dato no válido ({importe})")
    return total

print(f"Total: {total_ventas(ventas)} €")`,
      salida: 'Playa: dato no válido (sin datos)\nTotal: 2150 €',
      tambienValen: [
        `ventas = {"Centro": "1200", "Playa": "sin datos", "Norte": "950"}
def total_ventas(ventas):
    total = 0
    for t in ventas:
        try:
            n = int(ventas[t])
        except ValueError:
            print(t + ": dato no válido (" + ventas[t] + ")")
            continue
        total += n
    return total
print("Total:", total_ventas(ventas), "€")`,
      ],
      pruebas: [
        ["total_ventas({'A': '100', 'B': '50'}) == 150", 'Con dos tiendas correctas, de 100 y 50, el total es 150. Si sale 0, el `except` sigue escondiendo un error: quítalo un momento, ejecuta y lee qué pasa.'],
        ["total_ventas({'A': '100', 'B': 'x', 'C': '50'}) == 150", 'Con las tiendas `"100"`, `"x"` y `"50"`, el total es 150. Si sale 100, el bucle se para en la tienda mala: el `try` va **dentro** del `for`.'],
        ["_muestra(total_ventas, {'A': '100', 'B': 'x', 'C': '50'}) == 'B: dato no válido (x)'", 'Si la tienda B manda `"x"`, el aviso tendría que ser `B: dato no válido (x)`.'],
        [`'except:' not in ${CODIGO} and 'exceptException' not in ${CODIGO}`, 'El total ya es correcto, pero el `except` sigue recogiendo cualquier error, y mañana escondería otra errata. Indica el tipo: `except ValueError:`.'],
      ],
      pistas: [
        'Empieza por el `except`: ponle el tipo de error que da `int("sin datos")` y ejecuta. Lo que aparezca llevaba ahí todo el tiempo.',
        'Al cambiarlo por `except ValueError:` sale un `NameError`: una variable con dos letras cambiadas de orden. Después, mete el `try` y el `except` dentro del `for`, y usa `tienda` e `importe` en el aviso.',
      ],
      explicacion: [
        ['    for tienda, importe in ventas.items():', 'El `for`, por fuera: cada tienda se intenta por separado.'],
        ['            total += int(importe)', 'Ponía `improte`. Era un `NameError` en la primera vuelta, y por eso el total se quedaba en 0.'],
        ['        except ValueError:', 'Solo los textos que no son números. Una errata tuya ya no se puede esconder aquí.'],
        ['            print(f"{tienda}: dato no válido ({importe})")', 'Un aviso útil dice dónde está el problema y qué valor tenía.'],
      ],
      errores: [
        'Arreglar la errata y dejar el `except:` vacío: hoy funciona, y la próxima errata volverá a ser un "Total: 0 €".',
        'Contestar a dirección "se vendieron 2150 €": eso es de **dos** tiendas. Falta la de la playa, y hay que pedirle el dato antes de comparar con otros días.',
      ],
    },

    // ---------- Nivel 5 · Reto ----------
    {
      id: 'e11', nivel: 5, tipo: 'escribir',
      contexto: 'Una sala de escape solo abre para grupos de **4 personas o más**. La encargada quiere que cada reserva se compruebe **antes** de guardarla, y que nadie se quede probando sin fin: **dos intentos** y se cierra. Cada caso de `casos` es lo que ha ido escribiendo un cliente: nombre del grupo y cuántos son.',
      enunciado: 'Escribe dos funciones:\n• `validar_grupo(nombre, personas)`: lanza una `Exception` si el nombre tiene menos de 5 letras (`Ana es demasiado corto`) o si son menos de 4 (`hacen falta 4 personas`). Si todo va bien, muestra `Grupo Lince validado correctamente` y devuelve `True`.\n• `reservar(respuestas)`: convierte las personas a número y usa la anterior, con **2 intentos** como máximo. Devuelve `True` en cuanto uno sale bien. Si falla, muestra `Error: las personas no son un número entero` o `Error:` y el mensaje de la otra función. Tras el segundo fallo, muestra `Has agotado los 2 intentos` y devuelve `False`.\nDespués, muestra el resultado de cada caso.',
      salida: 'Grupo Lince validado correctamente\nCaso 1: True\nError: las personas no son un número entero\nGrupo Bruma validado correctamente\nCaso 2: True\nError: Ana es demasiado corto\nError: hacen falta 4 personas\nHas agotado los 2 intentos\nCaso 3: False',
      codigoInicial: `casos = [
    [("Lince", "5")],
    [("Bruma", "seis"), ("Bruma", "6")],
    [("Ana", "8"), ("Ana y Leo", "3"), ("Ana y Leo", "4")]
]

`,
      solucion: `casos = [
    [("Lince", "5")],
    [("Bruma", "seis"), ("Bruma", "6")],
    [("Ana", "8"), ("Ana y Leo", "3"), ("Ana y Leo", "4")]
]

def validar_grupo(nombre, personas):
    """Devuelve True si los datos son correctos. Si no, lanza un error."""
    if len(nombre) < 5:
        raise Exception(f"{nombre} es demasiado corto")
    if personas < 4:
        raise Exception("hacen falta 4 personas")
    print(f"Grupo {nombre} validado correctamente")
    return True

def reservar(respuestas):
    """Prueba las respuestas, con 2 intentos como máximo."""
    for nombre, personas in respuestas[0:2]:
        try:
            return validar_grupo(nombre, int(personas))
        except ValueError:
            print("Error: las personas no son un número entero")
        except Exception as e:
            print(f"Error: {e}")

    print("Has agotado los 2 intentos")
    return False

for i, respuestas in enumerate(casos):
    resultado = reservar(respuestas)
    print(f"Caso {i + 1}: {resultado}")`,
      tambienValen: [
        `casos = [
    [("Lince", "5")],
    [("Bruma", "seis"), ("Bruma", "6")],
    [("Ana", "8"), ("Ana y Leo", "3"), ("Ana y Leo", "4")]
]
def validar_grupo(nombre, personas):
    if len(nombre) < 5:
        raise Exception(nombre + " es demasiado corto")
    elif personas < 4:
        raise Exception("hacen falta 4 personas")
    else:
        print("Grupo", nombre, "validado correctamente")
        return True
def reservar(respuestas):
    intentos = 0
    while intentos < 2:
        try:
            nombre = respuestas[intentos][0]
            personas = int(respuestas[intentos][1])
            validar_grupo(nombre, personas)
            return True
        except ValueError:
            print("Error: las personas no son un número entero")
        except Exception as e:
            print("Error:", e)
        intentos += 1
    print("Has agotado los 2 intentos")
    return False
n = 1
for c in casos:
    print(f"Caso {n}: {reservar(c)}")
    n += 1`,
      ],
      pruebas: [
        ["validar_grupo('Tigre', 4) == True", '`validar_grupo("Tigre", 4)` tendría que devolver `True`: 5 letras y 4 personas justas son correctos.'],
        ["(_error(validar_grupo, 'Ana', 8) or '').endswith(': Ana es demasiado corto')", '`validar_grupo("Ana", 8)` tendría que **lanzar** un error con el mensaje `Ana es demasiado corto`.'],
        ["(_error(validar_grupo, 'Bruma', 3) or '').endswith(': hacen falta 4 personas')", '`validar_grupo("Bruma", 3)` tendría que **lanzar** un error con el mensaje `hacen falta 4 personas`.'],
        ["_error(reservar, [('Bruma', 'x'), ('Bruma', 'y')]) is None", '`reservar` no tiene que pararse si las personas no son un número. ¿El `int()` está dentro del `try`?'],
        ["'número entero' in _muestra(reservar, [('Bruma', 'x'), ('Bruma', '6')])", 'Si las personas son `"x"`, tendría que salir `Error: las personas no son un número entero`. El `except ValueError` va **antes** que el `except Exception`.'],
        ["reservar([('Bruma', 'x'), ('Bruma', '6')]) == True", 'Si el segundo intento es correcto, `reservar` tendría que devolver `True`. Si devuelve `False`, mira que el `return False` esté **debajo** del bucle, y no dentro.'],
        ["reservar([('Ana', '8'), ('Bruma', '3'), ('Bruma', '4')]) == False", 'Con dos fallos, tendría que devolver `False`, aunque la tercera respuesta sea buena: solo hay 2 intentos.'],
        ["_muestra(reservar, [('Bruma', '6'), ('Bruma', '7')]) == 'Grupo Bruma validado correctamente'", 'Si el primer intento sale bien, no hay que probar el segundo: `return True` termina la función.'],
      ],
      pistas: [
        'Haz y prueba primero `validar_grupo`, que solo tiene dos `if` con su `raise`. La segunda es un bucle con un `try` dentro: si no falla, `return True`; si falla, un mensaje y otra vuelta.',
        'Para los 2 intentos, `for nombre, personas in respuestas[0:2]:`. En el `try`, `return validar_grupo(nombre, int(personas))`. Después, `except ValueError:` y, debajo, `except Exception as e:`. El último aviso y el `return False`, fuera del bucle.',
      ],
      explicacion: [
        ['        raise Exception(f"{nombre} es demasiado corto")', 'La función pone las reglas y se niega a seguir. No sabe nada de intentos.'],
        ['    for nombre, personas in respuestas[0:2]:', 'Como mucho, las dos primeras. Es el límite de intentos, y no puede haber un bucle infinito.'],
        ['            return validar_grupo(nombre, int(personas))', 'Aquí pueden fallar dos cosas: el `int()` y la validación. Si todo va bien, la función termina con `True`.'],
        ['        except ValueError:', 'El de `int("seis")`. Va el primero porque un `ValueError` también es una `Exception`.'],
        ['        except Exception as e:', 'Los dos `raise` de arriba, cada uno con su mensaje.'],
        ['    return False', 'Debajo del bucle: solo se llega aquí si han fallado los dos intentos.'],
      ],
      errores: [
        'Lanzar `ValueError` en `validar_grupo`: el primer `except` lo confundiría con un número mal escrito. Por eso el enunciado pide una `Exception`.',
        'Fiarse del número: con 3 intentos, el caso 3 habría reservado cambiando un 3 por un 4. Validar un dato **no demuestra** que sea verdad: el día de la partida hay que contar cuántos vienen, y la encargada tiene que saberlo.',
      ],
    },
    {
      id: 'e12', nivel: 5, tipo: 'escribir',
      contexto: 'Una tienda online junta los pedidos de tres webs distintas, y cada una falla a su manera. La responsable de operaciones quiere, cada mañana, **el total de lo que se puede facturar** y una lista de incidencias con su motivo, para saber a quién llamar.',
      enunciado: 'Escribe dos funciones:\n• `importe_pedido(pedido)`: devuelve unidades × precio. Las unidades vienen como texto. Si son menos de 1, lanza una `Exception` con el mensaje `unidades imposibles: -1` (las que sean).\n• `procesar_pedidos(pedidos)`: devuelve **dos** cosas: el total y un diccionario `{id: motivo}` con los pedidos que fallan. El motivo es `las unidades no son un número`, `falta un dato` (no hay unidades o precio) o el mensaje de la otra función.\nDespués, muestra las incidencias, el total y cuántos pedidos hay que revisar.',
      salida: 'P-02: las unidades no son un número\nP-03: unidades imposibles: -1\nP-04: falta un dato\nTotal facturable: 130 €\nPor revisar: 3 de 5 pedidos',
      codigoInicial: `pedidos = [
    {"id": "P-01", "unidades": "3", "precio": 20},
    {"id": "P-02", "unidades": "dos", "precio": 15},
    {"id": "P-03", "unidades": "-1", "precio": 40},
    {"id": "P-04", "unidades": "5"},
    {"id": "P-05", "unidades": "2", "precio": 35}
]

`,
      solucion: `pedidos = [
    {"id": "P-01", "unidades": "3", "precio": 20},
    {"id": "P-02", "unidades": "dos", "precio": 15},
    {"id": "P-03", "unidades": "-1", "precio": 40},
    {"id": "P-04", "unidades": "5"},
    {"id": "P-05", "unidades": "2", "precio": 35}
]

def importe_pedido(pedido):
    """Devuelve unidades x precio. Si las unidades no tienen sentido, lanza un error."""
    unidades = int(pedido["unidades"])
    if unidades < 1:
        raise Exception(f"unidades imposibles: {unidades}")
    return unidades * pedido["precio"]

def procesar_pedidos(pedidos):
    """Devuelve el total facturable y las incidencias, con su motivo."""
    total = 0
    incidencias = {}
    for pedido in pedidos:
        try:
            total += importe_pedido(pedido)
        except ValueError:
            incidencias[pedido["id"]] = "las unidades no son un número"
        except KeyError:
            incidencias[pedido["id"]] = "falta un dato"
        except Exception as e:
            incidencias[pedido["id"]] = str(e)
    return total, incidencias

total, incidencias = procesar_pedidos(pedidos)

for pedido, motivo in incidencias.items():
    print(f"{pedido}: {motivo}")
print(f"Total facturable: {total} €")
print(f"Por revisar: {len(incidencias)} de {len(pedidos)} pedidos")`,
      tambienValen: [
        `pedidos = [
    {"id": "P-01", "unidades": "3", "precio": 20},
    {"id": "P-02", "unidades": "dos", "precio": 15},
    {"id": "P-03", "unidades": "-1", "precio": 40},
    {"id": "P-04", "unidades": "5"},
    {"id": "P-05", "unidades": "2", "precio": 35}
]
def importe_pedido(pedido):
    if "precio" not in pedido or "unidades" not in pedido:
        raise Exception("falta un dato")
    try:
        u = int(pedido["unidades"])
    except ValueError:
        raise Exception("las unidades no son un número")
    if u <= 0:
        raise Exception(f"unidades imposibles: {u}")
    return u * pedido["precio"]
def procesar_pedidos(pedidos):
    importes = []
    malos = {}
    for p in pedidos:
        try:
            importes.append(importe_pedido(p))
        except Exception as e:
            malos[p["id"]] = f"{e}"
    return sum(importes), malos
t, m = procesar_pedidos(pedidos)
for k in m:
    print(k + ":", m[k])
print("Total facturable:", t, "€")
print("Por revisar:", len(m), "de", len(pedidos), "pedidos")`,
      ],
      pruebas: [
        ["importe_pedido({'id': 'X', 'unidades': '4', 'precio': 10}) == 40", 'Un pedido de `"4"` unidades a 10 € tendría que dar 40. Las unidades vienen como texto: pásalas a número antes de multiplicar.'],
        ["(_error(importe_pedido, {'id': 'X', 'unidades': '0', 'precio': 10}) or '').endswith(': unidades imposibles: 0')", 'Un pedido con `"0"` unidades tendría que lanzar un error con el mensaje `unidades imposibles: 0`.'],
        ["_error(procesar_pedidos, [{'id': 'X', 'unidades': 'x', 'precio': 1}, {'id': 'Y', 'unidades': '1'}, {'id': 'Z', 'precio': 5}]) is None", '`procesar_pedidos` se para con un pedido malo. Todos los errores de `importe_pedido` se tienen que recoger: textos que no son números (`ValueError`), claves que faltan (`KeyError`) y tu propio `raise`.'],
        ["len(procesar_pedidos(pedidos)) == 2 and procesar_pedidos(pedidos)[0] == 130", '`procesar_pedidos(pedidos)` tendría que devolver dos cosas: primero el total, 130 (60 del P-01 y 70 del P-05), y después las incidencias.'],
        ["procesar_pedidos(pedidos)[1] == {'P-02': 'las unidades no son un número', 'P-03': 'unidades imposibles: -1', 'P-04': 'falta un dato'}", 'Las incidencias tendrían que ser un diccionario con el P-02, el P-03 y el P-04, cada uno con el texto de su motivo. ¿El P-04 tiene su propio `except KeyError:`? Para guardar el mensaje del error como texto: `str(e)`.'],
        ["procesar_pedidos([{'id': 'Z', 'precio': 5}]) in ((0, {'Z': 'falta un dato'}), [0, {'Z': 'falta un dato'}])", 'Si a un pedido le faltan las **unidades**, el motivo también es `falta un dato`.'],
        ["procesar_pedidos([]) in ((0, {}), [0, {}])", 'Sin ningún pedido, tendría que devolver un total de 0 y ninguna incidencia.'],
      ],
      pistas: [
        'Escribe `importe_pedido` pensando solo en el pedido normal y en el `raise`. Pruébala con el P-02 y con el P-04, y apunta **qué error** da cada uno. Esos son tus `except`.',
        'El P-02 da `ValueError` y el P-04, `KeyError`. En `procesar_pedidos`: `total = 0`, `incidencias = {}`, un `for` con un `try`, y tres `except`, con el general `except Exception as e:` al final. En cada uno, `incidencias[pedido["id"]] = "…"`. Termina con `return total, incidencias`.',
      ],
      explicacion: [
        ['        raise Exception(f"unidades imposibles: {unidades}")', '`"-1"` es un número correcto para Python. Que no tenga sentido en un pedido solo lo sabes tú.'],
        ['            total += importe_pedido(pedido)', 'La única línea del `try`. Si falla, no se suma nada.'],
        ['        except KeyError:', 'Falta una clave en el diccionario: el precio o las unidades.'],
        ['            incidencias[pedido["id"]] = str(e)', '`str(e)` pasa el error a texto. Así la incidencia guarda el mensaje de tu `raise`.'],
        ['    return total, incidencias', 'Lo que se puede facturar y lo que hay que revisar, por separado.'],
      ],
      errores: [
        'Usar un solo motivo, "pedido erróneo", para todo: operaciones no sabría a quién llamar. Un precio que falta lo arregla el catálogo; unas unidades escritas con letras, el formulario de la web.',
        'Tomar el −1 por una errata y cambiarlo por 1: podría ser una **devolución**. Pregúntalo antes de tocar el dato.',
        'Dar los 130 € sin más: salen de 2 pedidos de 5. Con más de la mitad fuera, el titular no es el total, es que **la carga de datos está fallando**.',
      ],
    },
  ],

  chuleta: {
    bullets: [
      '`from datetime import date` trae solo `date`. Con `import datetime`, se escribe `datetime.date`.',
      '`date(2026, 5, 29)` crea una fecha; `(fin - inicio).days`, los días entre dos.',
      '**Sintaxis**: mal escrito, no arranca. **Excepción**: falla al ejecutarse, y se puede recoger.',
      '`try:` lo que puede fallar → `except ValueError:` qué hacer si falla. Lo de debajo sigue.',
      'Varios `except`: primero los **concretos** y al final `except Exception as e:`.',
      'En un bucle, el `try` va **dentro** del `for`: un dato malo no para el resto.',
      '`raise Exception("motivo")`: tu función se niega. `assert condición, "motivo"`: lo que sí se tiene que cumplir.',
      'Nunca un `except:` a secas: esconde también tus erratas.',
    ],
    codigo: `def leer_precio(texto):
    """Devuelve el precio como número. Si es negativo, lanza un error."""
    precio = float(texto)
    if precio < 0:
        raise Exception(f"precio negativo: {precio}")
    return precio

for texto in ["19.95", "gratis", "-3"]:
    try:
        print("Precio:", leer_precio(texto))
    except ValueError:
        print(f"{texto} no es un número")
    except Exception as e:
        print("Aviso:", e)`,
  },

  test: [
    {
      pregunta: 'Has escrito `import datetime` en la primera línea. ¿Cómo sacas la fecha de hoy?',
      opciones: [
        '`datetime.date.today()`',
        '`date.today()`',
        '`today()`',
        '`import today`',
      ],
      correcta: 0,
      explicacion: 'Con `import datetime` tienes el módulo entero, y hay que nombrarlo delante. Para escribir solo `date.today()`, el import es `from datetime import date`.',
    },
    {
      pregunta: 'La columna `edad` de un archivo trae el texto `"n/d"`. ¿Qué error da `int("n/d")`?',
      opciones: ['`ValueError`', '`TypeError`', '`NameError`', '`SyntaxError`'],
      correcta: 0,
      explicacion: '`int()` sí acepta textos, así que el tipo es correcto. Lo que no sirve es el **valor**. Sería un `TypeError` con una lista, por ejemplo.',
    },
    {
      pregunta: '¿Qué muestra este código?',
      codigoPregunta: `precios = ["10", "gratis", "5"]
total = 0

try:
    for p in precios:
        total += int(p)
except ValueError:
    print("Precio no válido")

print(total)`,
      opciones: [
        '`Precio no válido` y `10`',
        '`Precio no válido` y `15`',
        'Solo `15`',
        '`Precio no válido` y `0`',
      ],
      correcta: 0,
      explicacion: 'El `try` rodea **todo** el bucle: al fallar con "gratis", el `for` se acaba y el 5 no se suma. Con el `try` dentro del `for` saldrían 15.',
    },
    {
      pregunta: 'Un compañero ha puesto todo su código dentro de un `try` con un `except: pass`, y presume de que "ya nunca falla". ¿Qué le dices?',
      opciones: [
        'Que sigue fallando, pero ahora sin enterarse: puede dar resultados incorrectos sin ningún aviso',
        'Que es la forma recomendada, porque el usuario no ve errores',
        'Que `pass` corrige el error automáticamente',
        'Que no funciona: un `except` necesita siempre un tipo de error',
      ],
      correcta: 0,
      explicacion: '`pass` no hace nada: el error desaparece de la vista, pero el dato no se ha calculado. Recoge solo los errores que esperas, y deja constancia de ellos.',
    },
    {
      pregunta: 'Una tienda no admite descuentos de más del 50 %. ¿Qué línea **detiene** el cálculo si `descuento` vale 80?',
      opciones: [
        '`assert descuento <= 50, "descuento excesivo"`',
        '`assert descuento > 50, "descuento excesivo"`',
        '`raise "descuento excesivo"`, sin ningún `if`',
        '`print("descuento excesivo")`',
      ],
      correcta: 0,
      explicacion: 'En el `assert` va lo que **sí** se tiene que cumplir. El segundo rechazaría los descuentos normales, el tercero no lleva tipo de error y el `print` avisa, pero no detiene nada.',
    },
  ],
};
