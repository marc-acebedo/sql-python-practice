// Tema SQL-16 · Arquitecturas de datos y gobierno del dato (teoría: todo de tipo test, sin código que ejecutar)
// Orden del tema: gobierno → nombres → particiones → warehouse, lake y lakehouse → equipo central o data mesh.
// Quien llega aquí ya sabe SQL y viene de SQL-15, donde vio los prefijos TM_, DE_ y TX_. En SQL-1 vio operacional, informacional y vistas.
// Las tablas de los enunciados van dibujadas en `codigo`, como texto. Las cifras de e3, e6, e7, e9, e10 y e12 están calculadas: si cambias una, repasa las opciones.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  aviso: 'Tema de **teoría**: no hay código. Las empresas y los datos de los ejemplos son inventados.',

  paraQue: 'En una reunión, Marketing dice que hay 48.200 clientes activos y Finanzas, que 27.900. Nadie ha sumado mal: nadie había decidido **qué es un cliente activo**. Cuando una empresa crece, lo difícil ya no es escribir la consulta, sino saber **dónde está el dato, qué significa y quién responde de él**. De eso va este tema.',

  explicacion: {
    bullets: [
      '**Gobierno del dato:** decidir quién manda sobre cada dato y con qué normas: qué significa, quién lo corrige, quién puede verlo. No es un programa que se instala, son **acuerdos entre personas**. El libro de referencia es el DAMA.',
      'Un acuerdo muy práctico son los **nombres**. En las columnas, el principio dice qué hay dentro: `IMP_` importe, `PCT_` porcentaje, `NUM_` número, `IND_` sí o no. En las tablas, `TM_` maestra, `TX_` hechos, `TAGG_` datos ya sumados.',
      '**Particionar** es partir una tabla enorme en trozos siguiendo una regla. Tú sigues consultando **una** tabla, pero la base solo abre los trozos que necesita. La columna que decide el trozo es la **clave de particionamiento**.',
      '**Data Warehouse** (almacén): datos ya **limpios y en tablas**, listos para informes. Antes de guardar, se decide qué entra y con qué forma.',
      '**Data Lake** (lago): cabe **todo, tal como llega**: tablas, fotos, audios, textos. Es flexible y crece con facilidad. Lo usan sobre todo los equipos de ciencia de datos.',
      '**Data Lakehouse:** junta los dos. Guarda de todo, como el lago, y permite hacer informes fiables encima, como el almacén.',
      '**Enfoque centralizado:** un solo equipo de datos atiende a toda la empresa. Funciona bien hasta que hay demasiadas peticiones y se convierte en un **cuello de botella**.',
      '**Data Mesh** (malla): cada área (**dominio**) se encarga de sus propios datos y los ofrece bien preparados a las demás. La idea es de Zhamak Dehghani, en 2019. Es una forma de **organizar equipos**, no un tipo de base de datos.',
    ],
    diagrama: {
      titulo: 'Una tabla de ventas partida por años',
      tablas: [
        { nombre: 'partición 2024', columnas: [['ventas de 2024'], ['38 millones']] },
        { nombre: 'partición 2025', columnas: [['ventas de 2025'], ['41 millones']] },
        { nombre: 'partición 2026', columnas: [['ventas de 2026'], ['9 millones']] },
      ],
      uniones: ['+', '+'],
      pie: 'Para ti es una sola tabla, `tx_venta`. Si pides las ventas de marzo de 2026, la base abre **solo la última** partición: 9 millones de filas en vez de 88.',
    },
    operadoresTitulo: 'Las palabras que vas a oír en la oficina',
    operadoresColumnas: ['Concepto', 'Qué es', 'Ejemplo'],
    operadores: [
      { op: 'Range', significa: 'Partir por **tramos seguidos**. El más usado, casi siempre con fechas.', ejemplo: 'Pagos con tarjeta: una partición por día' },
      { op: 'List', significa: 'Partir por una **lista de valores** que escribes tú.', ejemplo: 'Contratos: una partición por área' },
      { op: 'Hash', significa: 'Un cálculo sobre la clave reparte las filas en **partes parecidas**. Para cuando no hay un criterio claro.', ejemplo: 'Mover una tabla enorme en 8 partes a la vez' },
      { op: 'Foto (FD, FH)', significa: 'Una copia de **cómo estaba todo** en un momento: cada día (`FD`) o cada mes (`FH`).', ejemplo: 'Las existencias de cada noche' },
      { op: 'SCD', significa: 'Dimensión de **cambio lento**: datos que cambian de vez en cuando. Se suele guardar cada versión con sus fechas.', ejemplo: 'Bar Lino: Reus hasta marzo, Tarragona después' },
      { op: 'Dato como producto', significa: 'Un dato con **responsable, descripción y calidad vigilada**, pensado para que otros lo usen.', ejemplo: 'La tabla de envíos que Logística ofrece a todos' },
      { op: 'Contrato de datos', significa: 'Lo que ese producto **promete** a quien lo usa.', ejemplo: 'Estas columnas, al día cada mañana a las 7:00' },
      { op: 'Plataforma de autoservicio', significa: 'Las **herramientas comunes** para que cada área trabaje sin pedir ayuda. La mantiene un equipo de plataforma.', ejemplo: 'Dónde guardar, un buscador de tablas, avisos' },
      { op: 'Gobernanza distribuida', significa: 'Personas de varias áreas acuerdan las **normas comunes**. Cada área las cumple en su casa.', ejemplo: 'Cómo se escribe un código de cliente' },
    ],
    erroresTipicos: [
      'Montar un data lake sin apuntar qué es cada archivo. Al cabo de un año nadie encuentra nada, y el lago es un **pantano**.',
      'Partir una tabla por fecha y luego consultarla **sin filtrar por fecha**. La base tiene que abrir todas las particiones y no ganas nada.',
      'Creer que data mesh es "que cada uno haga lo que quiera". Sin normas comunes, los datos de un área no encajan con los de otra.',
      'Poner nombres que solo entiendes tú, con espacios o tildes: `ventas año buena (2)`. Mejor sin `ñ`, sin espacios y que otra persona los entienda.',
    ],
  },

  videos: [{ pendiente: true }],

  ejercicios: [
    // ---------- Nivel 1 · Entender ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      contexto: 'Primer día en una cadena de tiendas de deporte. Te dan acceso a la tabla `tx_venta`, sin ninguna explicación. La empresa sigue las normas de nombres que has visto en este tema.',
      enunciado: 'Guiándote solo por los nombres de las columnas, ¿qué pasó con la venta **9002**?',
      codigo: 'pk_venta        9002\nfk_tienda         12\nimp_venta      45.50\npct_descuento      0\nind_devuelta       1',
      opciones: [
        { texto: 'Fue de 45,50 €, sin descuento, y la devolvieron', porque: '`imp_` es un importe, `pct_` un porcentaje e `ind_` una respuesta de sí (1) o no (0). Has entendido una tabla nueva sin preguntar a nadie: para eso sirven las normas de nombres.' },
        { texto: 'Fue de 45,50 €, con 1 € de descuento', porque: 'El descuento está en `pct_descuento` y vale 0. Además, `pct_` es un porcentaje: un 10 sería un 10 %, no 10 €.' },
        { texto: 'Fue de 45,50 € y devolvieron una de las unidades', porque: 'El 1 no es una cantidad. `ind_` solo dice sí o no. Si contara unidades, la columna se llamaría `num_devueltas`.' },
        { texto: 'Fue de 12 unidades, por 45,50 €', porque: 'El 12 está en `fk_tienda`: es el número de la **tienda**, y apunta a otra tabla. Aquí no pone cuántas unidades se vendieron.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      contexto: 'Una aseguradora ha partido sus tres tablas más grandes, cada una con una regla distinta.',
      enunciado: 'Mira qué filas van a cada partición. ¿Qué tipo de particionado tiene cada tabla, **de arriba abajo**?',
      codigo: 'tx_pago\n  p1: enero de 2026\n  p2: febrero de 2026\n  p3: marzo de 2026\n\ntm_contrato\n  p1: Hogar y Vida\n  p2: Auto\n  p3: Salud y Viaje\n\ntm_cliente\n  p1, p2 y p3: según un cálculo\n  con el número de cliente;\n  salen casi iguales de grandes',
      opciones: [
        { texto: 'Range, List, Hash', porque: 'Los pagos van por **tramos** de fecha, los contratos por una **lista** de seguros escrita a mano y los clientes por un **cálculo** que reparte por igual.' },
        { texto: 'List, Range, Hash', porque: 'Al revés en las dos primeras. Un mes es un tramo seguido de días: Range. "Hogar y Vida" no es ningún tramo, son dos valores elegidos: List.' },
        { texto: 'Range, Hash, List', porque: 'La primera, bien. Pero en los contratos alguien ha decidido qué seguros van juntos, y eso es List. En Hash no lo decides tú: lo decide el cálculo.' },
        { texto: 'Hash, List, Range', porque: 'La del medio, bien. En los pagos sabes en qué partición está cada fecha, así que es Range. En los clientes manda un cálculo: Hash.' },
      ],
      correcta: 0,
    },
    {
      id: 'e3', nivel: 1, tipo: 'test',
      contexto: 'Un supermercado tiene la tabla `tx_venta` partida **por meses**, según la fecha de la venta. No tiene ningún índice.',
      enunciado: 'Pides las ventas de la tienda 7 **entre el 10 de febrero y el 5 de marzo**. ¿Cuántas filas tiene que leer la base?',
      codigo: 'partición     filas\nenero         4.100.000\nfebrero       3.600.000\nmarzo         4.000.000\nabril         3.900.000\ntotal        15.600.000',
      opciones: [
        { texto: '7.600.000: las de febrero y las de marzo', porque: 'Tu filtro de fechas toca dos meses, así que abre esas dos particiones y se salta las otras. Dentro de cada una sí mira todas las filas, porque los días y la tienda no deciden el trozo.' },
        { texto: '15.600.000: las de toda la tabla', porque: 'Eso pasaría **sin** particiones, o si no filtraras por fecha. Aquí la base sabe que en enero y en abril no hay nada que te sirva.' },
        { texto: '3.600.000: las de febrero', porque: 'Los cinco primeros días de marzo están en otra partición. Si solo abriera la de febrero, te faltarían ventas.' },
        { texto: 'Solo las de la tienda 7 en esas fechas', porque: 'Esas son las que te **devuelve**. Para encontrarlas tiene que leer más: la tabla está partida por mes, no por tienda.' },
      ],
      correcta: 0,
    },
    {
      id: 'e4', nivel: 1, tipo: 'test',
      contexto: 'Una cadena de hoteles tiene un data warehouse con sus reservas, y lo usa para los informes de cada mañana. Ahora quiere guardar cuatro cosas más.',
      enunciado: 'Tres encajan bien en el warehouse. ¿Cuál pide un **data lake**?',
      opciones: [
        { texto: 'Las 300.000 fotos y los audios que mandan los clientes con sus quejas', porque: 'No son filas y columnas, y todavía no se sabe qué se hará con ellos. El lago los guarda tal como llegan, y el equipo de ciencia de datos decidirá después.' },
        { texto: 'El importe y la fecha de cada factura del restaurante', porque: 'Tiene una forma fija y se usará en informes: es justo lo que guarda un warehouse.' },
        { texto: 'La lista de hoteles, con su ciudad y sus estrellas', porque: 'Es una tabla pequeña y ordenada. En el warehouse sería una dimensión, para agrupar las reservas por ciudad.' },
        { texto: 'Las noches ocupadas de cada hotel, mes a mes', porque: 'Son datos ya resumidos y en forma de tabla. Van muy bien en el warehouse, por ejemplo en una tabla `TAGG_`.' },
      ],
      correcta: 0,
    },
    {
      id: 'e5', nivel: 1, tipo: 'test',
      contexto: 'Una tienda online trabaja con **data mesh**. Marketing usa la tabla de devoluciones, que es de Logística. Un día ve que el motivo "Talla" sale también escrito "talla " y "TALLA", y que por eso su panel lo cuenta tres veces.',
      enunciado: '¿A quién le toca arreglarlo?',
      opciones: [
        { texto: 'A Logística, en su tabla', porque: 'En data mesh, quien produce el dato responde de su calidad. Se arregla una vez, en el origen, y les llega bien a **todos** los que lo usan.' },
        { texto: 'A Marketing, en su panel', porque: 'Su panel quedaría bien, pero Finanzas y Atención al Cliente seguirían viendo tres motivos. Lo que sí le toca a Marketing es avisar.' },
        { texto: 'Al equipo de la plataforma', porque: 'Ese equipo mantiene las **herramientas**: dónde se guarda, el buscador de tablas, los avisos. No conoce los motivos de devolución ni responde de ellos.' },
        { texto: 'Al grupo de gobierno del dato', porque: 'Ese grupo acuerda la **norma** ("los motivos salen de una lista cerrada"). Cumplirla en cada tabla es cosa del área dueña.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 5 · Decidir ----------
    {
      id: 'e6', nivel: 5, tipo: 'test',
      contexto: 'Comité de dirección de una tienda online. Tres áreas traen tres cifras distintas de "clientes activos", y de esa cifra depende el presupuesto del año que viene. Compruebas las tres consultas: **ninguna tiene errores**.',
      enunciado: 'La directora te pregunta cuál es la buena. ¿Qué le dices?',
      codigo: 'Marketing: 48.200 clientes activos\n  han abierto un correo en 90 días\n\nVentas: 31.500 clientes activos\n  han comprado en 12 meses\n\nFinanzas: 27.900 clientes activos\n  han pagado una factura este año',
      opciones: [
        { texto: 'Que cada una responde a una pregunta distinta. Hay que acordar una sola definición, con un responsable, y dar otro nombre a las demás', porque: 'Es un problema de **gobierno**, no de SQL. Para un presupuesto de ingresos, yo propondría partir de quien compra. **Qué le dirías a la directora:** hoy decidid con la de Ventas, dejando escrito qué cuenta; y que la de Marketing pase a llamarse "clientes que leen el correo".' },
        { texto: 'La de Finanzas: es la más baja y habla de dinero cobrado', porque: 'Prudente parece, pero "este año" cambia de tamaño: en enero saldrían poquísimos clientes y en diciembre, muchos. Y el año que viene volveríais a discutir lo mismo.' },
        { texto: 'La media de las tres: unos 35.900', porque: 'La cuenta sale, pero el resultado no es nada: no cuenta ni a quien compra, ni a quien paga, ni a quien lee. Nadie podría explicarlo ni repetirlo.' },
        { texto: 'La de Marketing: es la más alta, así que no se deja a nadie', porque: 'Cuenta a quien abre un correo aunque no compre nunca. Con ella esperaríais ingresos de gente que quizá solo mira.' },
      ],
      correcta: 0,
    },
    {
      id: 'e7', nivel: 5, tipo: 'test',
      contexto: 'Una ferretería con dos tiendas guarda cada noche una **foto** de sus existencias en `tx_stock_fd`. Compras tiene que decidir hoy, 4 de marzo por la noche, si pide más taladros. Un compañero ha sumado la columna entera: "Hay 174, no pidáis".',
      enunciado: 'Antes de que Compras le haga caso, miras las filas del taladro. ¿Qué les dices?',
      codigo: 'fecha       tienda  num_unidades\n2026-03-02  Reus              40\n2026-03-02  Salou             25\n2026-03-03  Reus              36\n2026-03-03  Salou             22\n2026-03-04  Reus              31\n2026-03-04  Salou             20',
      opciones: [
        { texto: 'Que hay 51, y bajan unos 7 al día', porque: 'En una foto diaria, cada fecha repite **todo** el almacén: solo vale la última, 31 + 20. Y comparando fotos ves el ritmo: 65, 58, 51. **Qué le dirías a Compras:** a este paso queda una semana; si el proveedor tarda más, pedid hoy.' },
        { texto: 'Que hay 174, como dice el compañero', porque: 'Está contando los mismos taladros **tres veces**, una por noche. Es el error clásico con las fotos: se suman entre tiendas, pero nunca entre fechas.' },
        { texto: 'Que hay 58, la media de los tres días', porque: 'Esa media (65, 58 y 51) dice cuántos había **de media** estos días. Compras necesita saber cuántos quedan esta noche.' },
        { texto: 'Que hay 31, lo que pone en la última fecha', porque: 'La fecha es la buena, pero te has quedado solo con Reus. Falta sumar los 20 de Salou, que son de esa misma noche.' },
      ],
      correcta: 0,
    },
    {
      id: 'e8', nivel: 5, tipo: 'test',
      contexto: 'Una clínica dental quiere mandar un correo a sus pacientes de Girona mayores de 60 años, para ofrecerles una revisión. Marketing te pide acceso a `tm_paciente` "para ir más rápido".',
      enunciado: 'Estas son las columnas de la tabla. ¿Qué haces?',
      codigo: 'pk_paciente\ndes_nombre\ndes_correo\nfecha_nacimiento\ndes_ciudad\ndes_diagnostico\nnum_tarjeta_sanitaria\nind_acepta_publicidad',
      opciones: [
        { texto: 'Darles una vista solo con el nombre y el correo de quienes cumplen las condiciones y aceptan publicidad', porque: 'Marketing tiene lo que necesita y nada más: la edad, la ciudad y el permiso los usas tú para **filtrar**. Los datos de salud son de los más protegidos por la ley europea. Y antes de enviarlo, que lo confirme quien lleve la protección de datos.' },
        { texto: 'Darles la tabla entera: trabajan en la misma empresa', porque: 'Verían los diagnósticos de todos los pacientes, que no hacen falta para un correo. Trabajar en la misma empresa no da derecho a verlo todo.' },
        { texto: 'Darles la tabla sin nombres ni correos, para que sea anónima', porque: 'Sin correos no pueden enviar nada. Y tampoco es anónima: con la tarjeta sanitaria se sabe quién es cada persona, y el diagnóstico sigue ahí.' },
        { texto: 'Decirles que no: con datos de pacientes no se hacen campañas', porque: 'El gobierno del dato no está para bloquear, sino para usar los datos **bien**. La petición es razonable si se limita a quien ha dado permiso.' },
      ],
      correcta: 0,
    },
    {
      id: 'e9', nivel: 5, tipo: 'test',
      contexto: 'Un banco tiene 900 millones de pagos con tarjeta en una sola tabla, y va lentísima. Esto es lo que se hace con ella:\n• Casi todas las consultas piden **los últimos días o semanas**\n• Cada mes se borran los pagos del mes **más antiguo**, y tarda una noche entera\n• El 94 % de los pagos son con tarjeta de débito',
      enunciado: '¿Cómo partirías la tabla?',
      opciones: [
        { texto: 'Range, por la fecha del pago: una partición por mes', porque: 'Ayuda en las dos cosas. Las consultas abren solo el último mes o dos. Y para borrar el más antiguo se quita **su partición entera**, casi al momento, en vez de buscar millones de filas.' },
        { texto: 'Hash, por el número de tarjeta: 36 partes iguales', porque: 'El reparto sería perfecto, pero los pagos de esta semana estarían en **las 36**. Cada consulta las abriría todas, y el borrado de cada mes también.' },
        { texto: 'List, por el tipo de tarjeta: débito y crédito', porque: 'La partición de débito tendría el 94 % de las filas: unos 846 millones. Es casi la misma tabla de antes, y nadie filtra por ese dato.' },
        { texto: 'Range, por el importe: de 0 a 20 €, de 20 a 100 €…', porque: 'El tipo es bueno, pero la columna no. Las consultas filtran por fecha, y los pagos de ayer estarían repartidos por **todos** los tramos de importe.' },
      ],
      correcta: 0,
    },
    {
      id: 'e10', nivel: 5, tipo: 'test',
      contexto: 'Una operadora de telefonía cambia de sistema y tiene que copiar su tabla de clientes en un fin de semana. Hay **8 procesos** que pueden copiar a la vez, cada uno una partición. La copia acaba cuando termina **el más lento**. En 2025 una campaña trajo a 7 de cada 10 clientes.',
      enunciado: 'El equipo técnico propone partir por país. Miras cuántos clientes hay en cada uno. ¿Qué recomiendas?',
      codigo: 'país       clientes\nEspaña     52.000.000\nPortugal    3.960.000\nAndorra        40.000\ntotal      56.000.000',
      opciones: [
        { texto: 'Hash, por el número de cliente, en 8 partes', porque: 'Salen 8 partes de unos 7 millones, y los 8 procesos acaban casi a la vez. Aquí no buscas que cada trozo signifique algo, solo que **pesen parecido**.' },
        { texto: 'List, por país, como propone el equipo', porque: 'Trabajarían 3 procesos y los otros 5 no harían nada. Peor: el de España copiaría 52 de los 56 millones, así que tardaría casi lo mismo que sin partir.' },
        { texto: 'Range, por año de alta', porque: 'Suele ser buena idea para **consultar** por fechas. Pero el trozo de 2025 tendría unos 39 millones, y toda la copia estaría esperándolo a él.' },
        { texto: 'No partirla: así no se pierde ninguna fila', porque: 'Al partir no se pierde nada: cada fila va a **una** partición y solo a una. Sin partir, un proceso lo copia todo y los otros 7 miran.' },
      ],
      correcta: 0,
    },
    {
      id: 'e11', nivel: 5, tipo: 'test',
      contexto: 'Una empresa de reparto tiene dos sistemas:\n• Un **warehouse** con los pedidos, para los informes de dirección\n• Un **data lake** con las fotos de las entregas, los mensajes de los clientes y otra copia de los pedidos, para ciencia de datos\n\nLas dos copias de los pedidos no coinciden casi nunca, y dos personas pasan media semana buscando por qué. Ahora quieren un modelo que use **juntos** los pedidos, las fotos y los mensajes.',
      enunciado: 'Van a renovar los sistemas y piden tu opinión. ¿Qué propones?',
      opciones: [
        { texto: 'Un lakehouse, con los pedidos una sola vez', porque: 'Informes y ciencia de datos leerían **los mismos** pedidos, al lado de las fotos y los mensajes. Se acaba cuadrar copias. No es gratis: hay que mover los datos y aprender el sistema, así que mejor empezar por los pedidos.' },
        { texto: 'Quedarse solo con el warehouse', porque: 'Los informes seguirían igual de bien, pero un warehouse está pensado para tablas. Las fotos y los mensajes se quedarían sin sitio, y sin ellos no hay modelo.' },
        { texto: 'Quedarse solo con el data lake y hacer los informes con los archivos tal como llegan', porque: 'Habría una sola copia, pero sin limpiar. Dirección perdería las tablas revisadas en las que se apoya, y cada informe tendría que arreglar los datos por su cuenta.' },
        { texto: 'Dejar los dos y contratar a otra persona para cuadrar las copias', porque: 'Pagas más por el mismo problema. Mientras haya **dos** copias que se actualizan por separado, seguirán sin coincidir.' },
      ],
      correcta: 0,
    },
    {
      id: 'e12', nivel: 5, tipo: 'test',
      contexto: 'Una empresa de 3.000 personas tiene **un** equipo central de datos, con 6 analistas. Las peticiones se acumulan, y el equipo pregunta tanto qué significa cada dato que las áreas dicen que "acabarían antes ellas". Ventas y Logística ya tienen a gente que sabe SQL. Recursos Humanos y Legal, no.',
      enunciado: 'Dirección quiere acabar con la cola. Miras las peticiones pendientes. ¿Qué recomiendas?',
      codigo: 'área       pendientes  espera\nVentas             46  7 semanas\nLogística          38  6 semanas\nRR. HH.             5  6 semanas\nLegal               3  7 semanas',
      opciones: [
        { texto: 'Empezar un data mesh por Ventas y Logística, con normas comunes y una plataforma compartida', porque: 'Esas dos áreas son **84 de las 92** peticiones, conocen sus datos y tienen quien los trabaje. El equipo central se queda la plataforma y atiende a las demás, ya sin cola. Si en unos meses funciona, se amplía.' },
        { texto: 'Pasar las cuatro áreas a data mesh el mismo día', porque: 'Recursos Humanos y Legal no tienen a nadie que sepa mantener sus datos. Les darías un trabajo que no pueden hacer, y solo suman 8 peticiones.' },
        { texto: 'Dejar que cada área se monte su base, con sus propias normas', porque: 'La cola desaparece y llega otro problema: cada una llamará a las cosas a su manera, y nadie podrá cruzar Ventas con Logística. Data mesh da autonomía, pero con **reglas comunes**.' },
        { texto: 'Contratar a 6 analistas más para el equipo central', porque: 'Alivia unos meses, pero parte del atasco viene de que el equipo no conoce cada negocio. Los nuevos harían las mismas preguntas a las mismas áreas.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Gobierno del dato**: qué significa cada dato, quién responde de él, quién puede verlo y con qué normas. Son acuerdos, no un programa.',
      '**Columnas**: `PK_` `FK_` claves · `COD_` código · `IMP_` importe · `NUM_` número · `PCT_` porcentaje · `IND_` sí o no · `FECHA_` · `DES_` descripción.',
      '**Tablas**: `TM_` maestra · `DE_` códigos · `TD_` dimensión · `TX_` hechos · `TAGG_` ya sumada · `TAUX_` auxiliar. `FD` y `FH`, foto diaria y mensual: **no se suman entre fechas**.',
      '**Particiones**: **Range** por tramos (fechas) · **List** por valores elegidos (áreas) · **Hash** en partes parecidas. Elige la columna por la que **filtras**.',
      '**Warehouse**: tablas limpias, para informes. **Lake**: de todo y tal como llega, para ciencia de datos. **Lakehouse**: las dos cosas en un sitio.',
      '**Centralizado**: un equipo para todos; sencillo, pero puede ser un cuello de botella.',
      '**Data mesh**: cada área cuida sus datos y los ofrece como un **producto**. Necesita plataforma común y normas comunes.',
    ],
  },

  test: [
    {
      pregunta: 'Vas a crear una tabla con las ventas **ya sumadas por mes**. Con las normas de nombres de este tema, ¿cómo la llamas?',
      opciones: ['`TAGG_VENTA_MES`', '`TM_VENTA_MES`', '`TX_TABLA_2`', '`Ventas año (buena)`'],
      correcta: 0,
      explicacion: '`TAGG_` avisa de que los datos ya están agregados: quien la use sabrá que ahí no hay ventas sueltas. `TM_` es para tablas maestras, como clientes o productos. Las otras dos no dicen qué hay dentro, y la última lleva espacios, paréntesis y una `ñ`.',
    },
    {
      pregunta: 'Una aseguradora tiene un equipo para Hogar, otro para Auto y otro para Vida. Cada uno consulta **solo sus** contratos. ¿Cómo partirías la tabla de contratos?',
      opciones: [
        'List, por el tipo de seguro',
        'Hash, por el número de contrato',
        'Range, por la fecha de la firma',
        'Range, por el precio del seguro',
      ],
      correcta: 0,
      explicacion: 'Los tipos son pocos y los conoces: escribes la lista y cada equipo abre solo su partición. Con las otras tres, los contratos de Auto estarían repartidos por todas partes.',
    },
    {
      pregunta: 'Durante dos años, una empresa ha volcado en su data lake todos los archivos que ha podido. Hoy nadie sabe qué es cada uno ni si está al día. ¿Qué ha faltado?',
      opciones: [
        'Gobierno: un responsable y una descripción para cada archivo',
        'Espacio: hacía falta un servidor más grande',
        'Particiones: había que repartir los archivos con Hash',
        'Archivos: con más datos se entendería mejor',
      ],
      correcta: 0,
      explicacion: 'El lago acepta de todo, así que el orden tienen que ponerlo **las personas**. Más espacio o más archivos solo harían el pantano más grande.',
    },
    {
      pregunta: 'Una gestoría de 40 personas quiere un informe mensual con sus facturas, sus clientes y sus horas de trabajo. Todo está en tablas. Un proveedor le ofrece un lakehouse "porque es lo más moderno". ¿Qué le recomiendas?',
      opciones: [
        'Un data warehouse: son tablas y son para informes',
        'El lakehouse, por si algún día guardan vídeos',
        'Un data lake, que es más flexible',
        'Un data mesh, con un equipo de datos por departamento',
      ],
      correcta: 0,
      explicacion: 'Se elige por lo que **necesitas**, no por lo nuevo. Si algún día aparecen fotos o audios que analizar, se revisa. Y el data mesh resuelve colas de peticiones en empresas grandes: aquí no hay ninguna.',
    },
    {
      pregunta: 'En un **data mesh**, cada área se ocupa de sus datos. ¿Qué sigue siendo **común** para todas?',
      opciones: [
        'La plataforma y unas normas mínimas',
        'Un equipo central que hace todos los informes',
        'Las tablas: cualquiera puede corregir las de otra área',
        'Nada: cada área elige sus herramientas y sus normas',
      ],
      correcta: 0,
      explicacion: 'Las herramientas compartidas evitan que cada área monte lo mismo por su cuenta, y las normas hacen que los datos **encajen** entre sí. Las tablas las corrige su dueña: las demás las usan y avisan si ven un fallo.',
    },
  ],
};
