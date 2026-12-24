// Tema PY-25 · Introducción a la IA (teoría: todo de tipo test, sin código que ejecutar)
// Orden del tema: qué es la IA → tipos de aprendizaje → train y test → del árbol al deep learning → predictiva y generativa → sesgos → AI Act.
// PY-26 va justo detrás y enseña a entrenar un árbol: aquí solo se da la idea, sin scikit-learn.
// Las tablas de los enunciados van dibujadas en `codigo`, como texto. Las cifras de e4, e6, e8, e9, e10 y e12 están calculadas: si cambias una, repasa las opciones.
// Las de e10 son reales (análisis de ProPublica sobre COMPAS, 2016). Las fechas del AI Act, comprobadas en la web de la Comisión Europea en diciembre de 2026.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  aviso: 'Tema de **teoría**: no hay código. Las empresas y sus datos son inventados, menos el caso COMPAS, que es real. Las fechas de la ley europea son las vigentes en diciembre de 2026.',

  paraQue: 'Un proveedor promete a tu jefa que "su IA lo resuelve todo". Ella te mira a ti. No hace falta saber programar una red neuronal para contestar bien: hace falta saber **qué tipo de IA es, con qué datos ha aprendido y qué pasa cuando se equivoca**. Con este tema podrás hacer las preguntas buenas.',

  explicacion: {
    bullets: [
      '**Inteligencia artificial (IA):** máquinas que hacen cosas que asociamos a las personas, como razonar, aprender, crear o planificar. Es una palabra enorme: dentro caben muchas técnicas.',
      'Toda la IA de hoy es **estrecha (ANI)**: hace bien la tarea para la que se preparó. La **general (AGI)**, capaz de aprender cualquier tarea como una persona, y la **superinteligencia (ASI)**, que nos superaría en todo, aún no existen.',
      '**Aprendizaje automático** (Machine Learning): en vez de escribir tú las reglas, el programa las saca de los **datos**. Si las reglas las escribe una persona, no hay aprendizaje.',
      '**Supervisado:** aprende de casos con la respuesta puesta, la **etiqueta**. **No supervisado:** sin respuestas, busca parecidos. **Por refuerzo:** prueba, recibe un premio o un castigo, y ajusta.',
      'Los casos resueltos se reparten: cerca del 70 % para **entrenar** y el 30 % para **examinar** (test). El modelo no ve el test hasta el final, como en un examen de verdad.',
      '**IA predictiva:** estima algo que aún no sabes, como las ventas de mañana. **IA generativa:** crea contenido nuevo, como un texto, una imagen o código.',
      '**Sesgo:** si las decisiones del pasado fueron injustas, el modelo las aprende y las repite, más deprisa y con aspecto de neutral. Se combate con datos de calidad, algoritmos que se puedan explicar, equipos diversos y auditorías.',
      '**AI Act:** la ley europea de IA. No mira la técnica, sino el **uso**: cuanto más daño puede hacer a las personas, más exige.',
    ],
    diagrama: {
      titulo: 'Cajas dentro de cajas',
      tablas: [
        { nombre: 'IA', columnas: [['imita capacidades'], ['humanas']] },
        { nombre: 'Aprendizaje automático', columnas: [['aprende'], ['de los datos']] },
        { nombre: 'Deep learning', columnas: [['redes con'], ['muchas capas']] },
        { nombre: 'IA generativa', columnas: [['crea contenido'], ['nuevo']] },
      ],
      uniones: ['→', '→', '→'],
      pie: 'Cada caja está **dentro** de la anterior. Un asistente que escribe textos es las cuatro cosas a la vez. Un árbol de decisión es aprendizaje automático, pero no deep learning.',
    },
    operadoresTitulo: 'Las palabras que vas a oír en la oficina',
    operadoresColumnas: ['Concepto', 'Qué es', 'Ejemplo'],
    operadores: [
      { op: 'Clasificación', significa: 'Supervisado. La respuesta es una **categoría**.', ejemplo: '¿Usará el vale? Sí o no' },
      { op: 'Regresión', significa: 'Supervisado. La respuesta es una **cantidad**.', ejemplo: '¿Cuántos euros gastará?' },
      { op: 'Clustering', significa: 'No supervisado. Junta los casos que se parecen. Los nombres de los grupos los pones tú.', ejemplo: 'Tipos de cliente según cómo navegan' },
      { op: 'Árbol de decisión', significa: 'Preguntas encadenadas hasta llegar a una respuesta. Se puede **leer y explicar**.', ejemplo: '¿Menos de 5 años de experiencia? → ¿Sabe Python? → …' },
      { op: 'Random forest', significa: 'Un bosque: muchos árboles distintos que **votan**. Suele acertar más que uno solo y se explica peor.', ejemplo: '300 árboles: 210 dicen "sí" y gana el sí' },
      { op: 'Red neuronal', significa: 'Muchos cálculos pequeños conectados, con una idea tomada del **cerebro**.', ejemplo: 'Reconocer un número escrito a mano' },
      { op: 'Deep learning', significa: 'Redes con **muchas capas**. Brilla con fotos, voz y texto. Pide muchos datos, y cuesta saber por qué contesta lo que contesta.', ejemplo: 'Buscar cáncer de piel en fotos' },
      { op: 'Riesgo inaceptable', significa: 'AI Act: **prohibido**.', ejemplo: 'Dar puntos a la gente por cómo se comporta' },
      { op: 'Riesgo alto', significa: 'AI Act: permitido con **muchas obligaciones**: datos de calidad, documentación, control humano.', ejemplo: 'Elegir a quién se contrata' },
      { op: 'Riesgo limitado', significa: 'AI Act: hay que ser **transparente**.', ejemplo: 'Un chatbot avisa de que es una máquina' },
      { op: 'Riesgo mínimo', significa: 'AI Act: sin obligaciones nuevas.', ejemplo: 'El filtro de correo basura' },
    ],
    erroresTipicos: [
      'Pedir "una IA" sin decir **qué decisión** quieres mejorar. Muchas veces basta con una consulta SQL o una regla sencilla.',
      'Creerse el porcentaje de aciertos sin preguntar **con qué casos** se ha medido. Si son los mismos de entrenar, no dice nada.',
      'Pensar que un modelo es neutral porque "son matemáticas". Aprende de decisiones humanas, con sus injusticias incluidas.',
      'Dar por bueno todo lo que escribe una IA generativa. Está hecha para que el texto **suene** bien, y puede ser falso.',
    ],
  },

  videos: [
    {
      titulo: '¿Qué es el Machine Learning?¿Y Deep Learning? Un mapa conceptual | DotCSV',
      canal: 'Dot CSV',
      url: 'https://www.youtube.com/watch?v=KytW151dpqU',
      duracion: '8 min',
      idioma: 'Español',
      nota: 'Cómo encajan la IA, el aprendizaje automático, las redes neuronales y el deep learning. Es de 2017: no habla de la IA generativa de ahora.',
      comprobado: '2026-12-24',
    },
  ],

  ejercicios: [
    // ---------- Nivel 1 · Entender ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      contexto: 'Una asesoría tiene cuatro automatismos para sus facturas. En la web los anuncia todos como "inteligencia artificial".',
      enunciado: '¿Cuál de los cuatro usa de verdad **aprendizaje automático**?',
      opciones: [
        { texto: 'El que propone la cuenta contable de cada factura, después de ver 8.000 que clasificó el equipo', porque: 'Nadie le ha escrito las reglas: las ha sacado de **8.000 ejemplos resueltos**. Si mañana le das más, puede mejorar.' },
        { texto: 'El que manda a revisión toda factura de más de 3.000 €', porque: 'Es una **regla** que ha escrito una persona: un `if`. Funciona muy bien, pero no aprende: el límite será 3.000 € hasta que alguien lo cambie.' },
        { texto: 'El que calcula el IVA y lo suma al total', porque: 'Es una multiplicación. Siempre se hace igual, y no hay nada que aprender de los datos.' },
        { texto: 'El que envía un aviso a los 30 días si no se ha cobrado', porque: 'Mira una fecha y cumple una orden fija. Aprendería si, por ejemplo, descubriera él solo **qué día** conviene avisar a cada cliente.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      contexto: 'Una tienda online de zapatos tiene tres ideas. Para saber cuál es cada una, fíjate en **con qué datos** aprende.',
      enunciado: '¿Qué tipo de aprendizaje es cada proyecto, **de arriba abajo**?',
      codigo: 'A · Devoluciones\n  5.000 pedidos pasados, y de cada\n  uno se sabe si se devolvió.\n  ¿Se devolverá este?\n\nB · Tipos de cliente\n  Compras de 20.000 personas, sin\n  ningún grupo puesto.\n  ¿Quiénes se parecen?\n\nC · Ofertas\n  Muestra una oferta, mira si la\n  compran y ajusta la siguiente.',
      opciones: [
        { texto: 'Supervisado, no supervisado, por refuerzo', porque: 'En A está la **respuesta** de cada pedido. En B no hay respuestas, solo parecidos. En C cada venta es un **premio**, y el sistema aprende probando.' },
        { texto: 'No supervisado, supervisado, por refuerzo', porque: 'Al revés en las dos primeras. "Se sabe si se devolvió" es la etiqueta, así que A es supervisado. En B nadie ha dicho a qué grupo pertenece cada cliente.' },
        { texto: 'Supervisado, por refuerzo, no supervisado', porque: 'A está bien. Pero en B el sistema no prueba nada ni recibe premios: solo mira datos que ya existen. Quien prueba y ajusta es C.' },
        { texto: 'Por refuerzo, no supervisado, supervisado', porque: 'B está bien. En A no se prueba nada: se aprende de pedidos ya acabados. En C no hay una lista de respuestas correctas, las va descubriendo al probar.' },
      ],
      correcta: 0,
    },
    {
      id: 'e3', nivel: 1, tipo: 'test',
      contexto: 'Un supermercado encarga cuatro modelos. Antes de empezar, el equipo tiene que saber si la respuesta será una categoría o una cantidad.',
      enunciado: '¿Cuál es un problema de **regresión**?',
      opciones: [
        { texto: 'Cuántos kilos de fresas se venderán mañana', porque: 'La respuesta es una **cantidad**: 40, 52,5, 61… Tiene sentido decir que te has quedado corto por 3 kilos. Eso es regresión.' },
        { texto: 'En cuál de las tiendas, numeradas del 1 al 5, comprará cada cliente', porque: 'La trampa es el número. La tienda 4 no es "el doble" de la 2: es un **nombre** escrito con cifras. Se elige una entre cinco, así que es clasificación.' },
        { texto: 'Si un cliente usará o no el vale de descuento', porque: 'Solo hay dos respuestas, sí o no: es **clasificación**. Sería regresión si preguntaran cuántos euros gastará.' },
        { texto: 'Qué clientes se parecen, para hacer grupos', porque: 'Aquí no hay ninguna respuesta con la que aprender. Es **clustering**, que es aprendizaje no supervisado.' },
      ],
      correcta: 0,
    },
    {
      id: 'e4', nivel: 1, tipo: 'test',
      contexto: 'Una empresa de reparto usa un **random forest** pequeñito, de tres árboles, para saber qué pedidos llegarán tarde. Cada árbol hace una sola pregunta.',
      enunciado: 'Entra un pedido a **12 km**, con **3 bultos**, para un **lunes**. ¿Qué contesta el modelo?',
      codigo: 'Árbol 1: ¿más de 10 km?\n  sí → tarde      no → a tiempo\n\nÁrbol 2: ¿más de 4 bultos?\n  sí → tarde      no → a tiempo\n\nÁrbol 3: ¿es lunes?\n  sí → tarde      no → a tiempo',
      opciones: [
        { texto: 'Tarde, por 2 votos a 1', porque: 'El árbol 1 dice tarde (12 es más de 10), el 2 dice a tiempo (3 no es más de 4) y el 3 dice tarde (es lunes). Gana la **mayoría**.' },
        { texto: 'Tarde, por 3 votos a 0', porque: 'El resultado es ese, pero no por unanimidad. El árbol 2 vota a tiempo: 3 bultos no son más de 4.' },
        { texto: 'A tiempo, por 2 votos a 1', porque: 'Has contado al revés. Solo el árbol 2 vota a tiempo. La distancia y el lunes empujan hacia tarde.' },
        { texto: 'Nada: los árboles no se ponen de acuerdo', porque: 'No hace falta que coincidan. La gracia del bosque es esa: cada árbol se equivoca en cosas distintas, y al **votar** se corrigen unos a otros.' },
      ],
      correcta: 0,
    },
    {
      id: 'e5', nivel: 1, tipo: 'test',
      contexto: 'Una fábrica de baldosas tiene una cámara con IA que encuentra 99 de cada 100 grietas. La mejor persona del equipo encuentra 92. El director está encantado: "Si ve mejor que nosotros, que conteste también los correos de los proveedores".',
      enunciado: '¿Qué le explicas?',
      opciones: [
        { texto: 'Que es una IA estrecha: solo sabe buscar grietas', porque: 'Superar a una persona en **una** tarea no la hace inteligente en general. Para los correos haría falta otro sistema, preparado con textos. Toda la IA de hoy es así: ANI.' },
        { texto: 'Que ya es una AGI, porque supera a las personas', porque: 'La AGI podría aprender **cualquier** tarea, como hace una persona. Esta no sabe ni qué es un correo.' },
        { texto: 'Que sí puede, si antes ve muchas más baldosas', porque: 'Con más baldosas encontrará mejor las grietas. De fotos de baldosas no se aprende a escribir.' },
        { texto: 'Que no es IA, porque no habla ni razona', porque: 'Sí lo es. Reconocer lo que hay en una imagen es una de las grandes aplicaciones de la IA. Hablar es solo otra de ellas.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 5 · Decidir ----------
    {
      id: 'e6', nivel: 5, tipo: 'test',
      contexto: 'En el almacén de una tienda de muebles, muchas tardes los pedidos salen con retraso. Cada persona trabaja **una** franja al día y prepara **60 pedidos** en ella. Siempre ponen a 12 en cada franja, y la hora fuerte cambia según el día y las campañas.',
      enunciado: 'Estos son los pedidos de ayer. La responsable quiere "algo con IA". ¿Qué le propones?',
      codigo: 'franja    personas   pedidos\n 9 a 12         12       380\n12 a 15         12       410\n15 a 18         12       980\n18 a 21         12       450\ntotal           48     2.220',
      opciones: [
        { texto: 'IA predictiva: estimar los pedidos de cada franja y repartir los turnos según lo previsto', porque: 'Ayer hacían falta 7, 7, 17 y 8 personas: **39, y había 48**. No falta gente, está mal repartida. Como la hora fuerte cambia, hay que preverla con el histórico, el calendario y las campañas. **Qué le diría a la responsable:** probadlo un mes, comparando lo previsto con lo real.' },
        { texto: 'IA generativa: un asistente que resuelva las dudas del equipo sobre cómo preparar los pedidos', porque: 'Puede ser útil, pero no arregla esto. De 15 a 18 caben 720 pedidos (12 × 60) y entraron 980: los 260 que sobran no son por dudas.' },
        { texto: 'Nada de IA: contratar a 5 personas más para cada franja', porque: 'La hora fuerte quedaría cubierta, sí. Pero pagarías 20 turnos más al día para tapar un hueco de tres horas, cuando en las otras tres franjas ya sobra gente.' },
        { texto: 'Clustering: agrupar a los clientes según los muebles que compran', porque: 'Sirve para Marketing: anuncios distintos para cada grupo. No dice **cuántos** pedidos entrarán mañana a las 15:00, que es lo que decide los turnos.' },
      ],
      correcta: 0,
    },
    {
      id: 'e7', nivel: 5, tipo: 'test',
      contexto: 'Una lavandería industrial quiere saber **qué lavadora se va a averiar** la semana que viene. Tiene tres años de temperatura y vibración, minuto a minuto. Cuando una máquina se rompía, la arreglaban y ya está: nadie lo apuntaba en ningún sitio. Solo quedan las facturas del taller, en papel.',
      enunciado: 'Un proveedor dice: "Con tantos datos, en un mes tenéis el modelo". ¿Qué respondes?',
      opciones: [
        { texto: 'Que antes hay que sacar de las facturas qué máquina falló y qué día, y apuntarlo desde hoy', porque: 'Hay millones de medidas y **ninguna respuesta**: falta la etiqueta. Sin saber cuándo hubo averías, el modelo no puede aprender qué pasa justo antes. Es el trabajo menos vistoso, y el que decide si el proyecto sale.' },
        { texto: 'Que adelante: tres años de datos, minuto a minuto, son de sobra', porque: 'Son muchos, pero les falta lo principal. Es como estudiar con mil problemas y **sin las soluciones**: no sabes cuándo has acertado.' },
        { texto: 'Que mejor con deep learning, que aprende solo', porque: 'Una red más grande necesita **más** ejemplos con respuesta, no menos. Cambiar de técnica no hace aparecer las averías que nadie apuntó.' },
        { texto: 'Que una IA generativa se invente las averías que faltan', porque: 'Tendrías fechas creíbles y falsas. El modelo aprendería a predecir averías que **no ocurrieron**.' },
      ],
      correcta: 0,
    },
    {
      id: 'e8', nivel: 5, tipo: 'test',
      contexto: 'Una cooperativa de crédito quiere un modelo que ayude a decidir préstamos. Tiene 3.000 ya acabados, y sabe cuáles se devolvieron. Sus normas dicen dos cosas:\n• A quien se le niega un préstamo hay que darle **el motivo concreto**\n• La última palabra la tiene una persona del equipo',
      enunciado: 'Han probado tres modelos con los mismos **900 préstamos** que ninguno había visto. ¿Cuál recomiendas?',
      codigo: 'modelo                    aciertos\nárbol de decisión      756  (84 %)\nrandom forest          774  (86 %)\nred con muchas capas   783  (87 %)',
      opciones: [
        { texto: 'El árbol de decisión', porque: 'Falla 27 préstamos más que la red, de 900. A cambio, cada respuesta trae su camino: "ingresos bajos y dos impagos". Así se puede dar el motivo, y quien decide puede **llevarle la contraria** al modelo. Aquí explicar es obligatorio; acertar tres puntos más, no.' },
        { texto: 'La red con muchas capas, que es la que más acierta', porque: 'Sería la buena si solo contara acertar. Pero nadie podría escribir la carta: la red da un "no", y su motivo está repartido entre miles de cálculos.' },
        { texto: 'El random forest, que está en el punto medio', porque: 'Parece un buen acuerdo, pero no cumple la norma. La respuesta sale de cientos de árboles que votan, y no hay **un** motivo que darle al cliente.' },
        { texto: 'Ninguno: hasta el 100 % no se puede usar', porque: 'Ningún modelo acierta siempre, y las personas tampoco. Por eso hay alguien que revisa. Lo útil es compararlo con **cómo se decide hoy**.' },
      ],
      correcta: 0,
    },
    {
      id: 'e9', nivel: 5, tipo: 'test',
      contexto: 'Una empresa recibe cientos de currículums y los filtra con un modelo entrenado con **a quién contrató** en los últimos diez años. Los hombres y las mujeres que se han presentado tienen una experiencia y unos estudios muy parecidos. Aun así, sale esto.',
      enunciado: 'El director de Recursos Humanos está tranquilo: "No puede discriminar, porque la columna del sexo la quitamos". ¿Qué le dices?',
      codigo: '          candidatos   pasan\nhombres          600     180\nmujeres          400      60',
      opciones: [
        { texto: 'Que sí puede: lo adivina por otras columnas. Hay que parar el filtro y auditarlo', porque: 'Pasan el **30 %** de los hombres y el **15 %** de las mujeres. Un año sin trabajar o el nombre de un equipo femenino delatan el sexo sin decirlo. Y si antes se contrataba más a hombres, eso es lo que ha aprendido. **Qué le diría al director:** hasta saber por qué, que los currículums los mire una persona.' },
        { texto: 'Que tiene razón: sin esa columna, la diferencia es casualidad', porque: 'Con 1.000 candidatos parecidos, que pasen el doble no es mala suerte. Quitar la columna quita **la palabra**, no las pistas que dejan las demás.' },
        { texto: 'Que hace falta más historial: con veinte años en vez de diez se arreglará', porque: 'Serían más decisiones **de las mismas**. Si el pasado estaba torcido, más pasado enseña la misma lección, y con más fuerza.' },
        { texto: 'Que basta con dejar pasar a 60 mujeres más, elegidas al azar', porque: 'La cifra quedaría mejor, y el modelo seguiría igual de mal. Además, elegir al azar no es justo con nadie: ni con quienes pasan ni con quienes no.' },
      ],
      correcta: 0,
    },
    {
      id: 'e10', nivel: 5, tipo: 'test',
      contexto: 'Caso real. **COMPAS** es un programa de Estados Unidos que estima si una persona detenida volverá a delinquir, y hay jueces que lo consultan. En 2016, los periodistas de ProPublica comprobaron qué había pasado dos años después. Entre las personas señaladas como **riesgo alto o medio**, reincidió una parte parecida: el 63 % de las negras y el 59 % de las blancas. Después miraron los errores.',
      enunciado: 'Lee bien de quién habla cada porcentaje. ¿Qué enseña esta tabla?',
      codigo: '                    negras  blancas\nDe quienes NO\nreincidieron,\nestaban señaladas     45 %     23 %\n\nDe quienes SÍ\nreincidieron, no\nestaban señaladas     28 %     48 %',
      opciones: [
        { texto: 'Que los errores no se reparten igual: a unas personas las perjudican y a otras las favorecen', porque: 'Quien no iba a reincidir tenía casi el **doble** de riesgo de verse señalado si era negro. Con las personas blancas, el fallo típico era el contrario: dar por tranquilo a quien reincidió. Por eso el acierto general no basta: hay que mirar los errores **grupo a grupo**.' },
        { texto: 'Que el programa señaló por error al 45 % de las personas negras', porque: 'Cuidado con el "de quién". Es el 45 % **de las que no reincidieron**, no de todas. Un porcentaje no se entiende sin saber sobre qué grupo se calcula.' },
        { texto: 'Que no hay ningún problema: 63 % y 59 % son casi iguales', porque: 'Ese dato es cierto y no cuenta toda la historia: solo habla de las personas señaladas. Los 45 y 23 de la tabla dicen quién **paga** los errores.' },
        { texto: 'Que se arregla quitando la raza de las preguntas', porque: 'La raza **no estaba** entre las preguntas. Sí había otras, como si un padre o una madre estuvo en la cárcel, que no afectan por igual a todos los grupos.' },
      ],
      correcta: 0,
    },
    {
      id: 'e11', nivel: 5, tipo: 'test',
      contexto: 'Una cadena de tiendas española quiere poner en marcha cuatro proyectos. Legal te pide que los ordenes según el **AI Act** antes de gastar un euro.',
      enunciado: '¿Qué le entregas a Legal?',
      codigo: 'A · Filtro de correo basura\nB · Chatbot que atiende las quejas\n    de los clientes\nC · Programa que puntúa los\n    currículums para contratar\nD · Cámara que mira la cara de la\n    plantilla para saber si está\n    contenta mientras trabaja',
      opciones: [
        { texto: 'A mínimo, B limitado, C alto, D prohibido', porque: 'El filtro no tiene obligaciones nuevas. El chatbot tiene que **decir que lo es**. Decidir quién trabaja cambia la vida de la gente: alto riesgo. Y leer emociones en el trabajo está prohibido, salvo por salud o seguridad. **Qué le diría a Legal:** D se descarta, y C empieza ya a documentarse.' },
        { texto: 'A mínimo, B limitado, C limitado, D alto', porque: 'A y B, bien. Pero en C no basta con avisar: de esa puntuación depende un empleo, y eso es riesgo **alto**. Y D no se puede hacer ni con todos los papeles en regla.' },
        { texto: 'A mínimo, B alto, C alto, D prohibido', porque: 'Solo falla B. Un chatbot de quejas no decide sobre la vida de nadie: basta con que el cliente **sepa** que habla con una máquina.' },
        { texto: 'Los cuatro, alto: todos usan IA', porque: 'La ley no mira si hay IA, sino **para qué** se usa. Tratar un filtro de correo como un programa de contratación gastaría tiempo y dinero sin proteger a nadie.' },
      ],
      correcta: 0,
    },
    {
      id: 'e12', nivel: 5, tipo: 'test',
      contexto: 'Una compañía de autobuses contesta **500 quejas al día**. Una persona tarda 6 minutos en escribir cada respuesta. Han probado una IA generativa que las redacta:\n• Leer y aprobar un borrador lleva 1 minuto y medio\n• Si el borrador está mal, además hay que escribir la respuesta de nuevo: 6 minutos',
      enunciado: 'Este es el resultado de un día de prueba. ¿Qué recomiendas?',
      codigo: 'borradores              500\n  correctos             460\n  mal                    40\n    y de esos, prometen\n    un dinero que no toca 12',
      opciones: [
        { texto: 'Usarla para los borradores, y que una persona lea todos antes de enviarlos', porque: 'Leer 500 son 750 minutos, y rehacer 40, otros 240: **16 horas y media, en vez de 50**. Te quedas con dos tercios del ahorro y ninguna promesa falsa sale por la puerta. **Qué le diría a la dirección:** apuntad cada fallo; si casi todos son de devoluciones, esas que las escriba una persona.' },
        { texto: 'Que conteste sola: acierta el 92 %', porque: 'Suena bien hasta que lo pasas a personas: **40 clientes al día** con una respuesta mala, y a 12 de ellos se les promete un dinero que no les toca. En un mes son cientos, y la empresa responde de lo que firma.' },
        { texto: 'Descartarla: ha fallado 40 veces en un día', porque: 'Los fallos importan si llegan al cliente. Con alguien que lea antes, se quedan dentro, y aun rehaciendo los 40 te ahorras más de 33 horas al día.' },
        { texto: 'Cambiarla por una IA predictiva, que se equivoca menos', porque: 'Hacen cosas distintas. Una predictiva puede estimar **qué pedidos acabarán en queja**, y eso ayuda, pero no escribe la respuesta. Y también se equivoca.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Cajas**: IA → aprendizaje automático → deep learning → IA generativa. Cada una, dentro de la anterior.',
      '**ANI** (estrecha): la de hoy, una tarea. **AGI** (general) y **ASI** (superior a nosotros): aún no existen.',
      '**Supervisado**: con respuestas. **Clasificación** si es una categoría, **regresión** si es una cantidad. **No supervisado**: sin respuestas, hace grupos. **Refuerzo**: premios y castigos.',
      '**Train y test**: cerca del 70 % para aprender y el 30 % para examinarse. Solo vale la nota del test.',
      '**Modelos**: árbol (se explica) · random forest (muchos árboles que votan) · deep learning (fotos, voz y texto; cuesta explicarlo).',
      '**Predictiva**: estima lo que no sabes. **Generativa**: crea contenido, y hay que revisarlo.',
      '**Sesgo**: aprende las injusticias del pasado. Quitar una columna no basta. Compara los errores **grupo a grupo**, audita y mezcla equipos.',
      '**AI Act**: prohibido · alto · limitado (avisar) · mínimo. Prohibiciones desde 2/2025, transparencia desde 8/2026, riesgo alto desde 12/2027 (8/2028 si va dentro de un producto regulado).',
    ],
  },

  test: [
    {
      pregunta: 'Un hospital tiene **1.000 radiografías** con su diagnóstico y quiere entrenar un modelo. ¿Cómo las usa?',
      opciones: [
        '700 para entrenar y las otras 300 para examinarlo',
        'Las 1.000 para entrenar, y después 300 de esas para examinarlo',
        'Las 1.000 para entrenar: cuantas más, mejor',
        '300 para entrenar y 700 para examinarlo',
      ],
      correcta: 0,
      explicacion: 'El examen tiene que ser con casos **que no ha visto**. Si repites 300 de las de entrenar, puede acertarlas de memoria. Sin examen, no sabes si funciona. Y con solo 300 para aprender, desperdicias la mayor parte de los ejemplos.',
    },
    {
      pregunta: 'Un programa escribe las descripciones de los productos con una red neuronal de muchas capas. ¿Qué frase es verdad?',
      opciones: [
        'Es IA generativa, y también deep learning y aprendizaje automático',
        'Es IA generativa, así que ya no es aprendizaje automático',
        'Es deep learning, pero no llega a ser IA',
        'Es una AGI, porque escribe como una persona',
      ],
      correcta: 0,
      explicacion: 'Son cajas, una dentro de otra: si está en la más pequeña, está en todas. Y escribir bien es **una** tarea: sigue siendo IA estrecha.',
    },
    {
      pregunta: 'La directora de una papelería quiere "una IA que nos diga cuántos pedidos hicimos cada mes del año pasado". Los pedidos están en una base de datos. ¿Qué le propones?',
      opciones: [
        'Una consulta SQL',
        'Un modelo de regresión',
        'Un clustering por meses',
        'Una IA generativa que calcule la cifra',
      ],
      correcta: 0,
      explicacion: 'Eso **ya ha pasado** y está guardado: se cuenta, no se estima. Una regresión tendría sentido para los pedidos del mes que viene. Y a una IA generativa no se le pide una cifra que la base te da exacta.',
    },
    {
      pregunta: 'Finanzas pide dos cosas: **(1)** saber cuánto dinero habrá en caja en enero y **(2)** redactar un correo distinto para cada cliente que debe una factura. ¿Qué IA encaja con cada una?',
      opciones: [
        '(1) predictiva y (2) generativa',
        '(1) generativa y (2) predictiva',
        'Las dos, predictiva',
        'Las dos, generativa',
      ],
      correcta: 0,
      explicacion: 'La primera **estima** algo que aún no ha pasado, a partir de cobros, pagos y vencimientos. La segunda **crea** un texto. Muchas veces van juntas: una dice quién pagará tarde y la otra le escribe.',
    },
    {
      pregunta: 'Un contestador con IA entiende muy bien a la gente joven y fatal a la mayor. Aprendió con 9.000 grabaciones, y solo 200 eran de mayores de 65 años. ¿Qué haces primero?',
      opciones: [
        'Reunir más voces de personas mayores y medir los fallos por edades',
        'Añadir 9.000 grabaciones más, repartidas igual que las de ahora',
        'Publicar solo el porcentaje de aciertos de todo el mundo junto',
        'Pedir a las personas mayores que hablen más claro',
      ],
      correcta: 0,
      explicacion: 'Con 200 de 9.000, casi no ha oído a ese grupo. Más grabaciones **con el mismo reparto** repiten el problema. Y el acierto general lo esconde: como casi todas las voces son jóvenes, sale alto.',
    },
  ],
};
