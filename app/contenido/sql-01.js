// Tema SQL-1 · Bases de datos relacionales (teoría: todo de tipo test, sin código que ejecutar)
// Orden del tema: tablas y claves → integridad → ACID → relacional o NoSQL → operacional o informacional → estrella o copo → vistas e índices.
// Es el primer tema del itinerario: quien llega aquí aún no ha visto ningún SELECT. Por eso se dice "cruzar tablas" y no JOIN.
// Las tablas de los enunciados van dibujadas en `codigo`, como texto: así el tema se abre al momento, sin cargar ninguna base de datos.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  aviso: 'Tema de **teoría**: no hay código. Las empresas y los datos de los ejemplos son inventados.',

  paraQue: 'Casi todo lo que analices en una empresa saldrá de una **base de datos**. Antes de pedirle nada, conviene saber qué hay detrás: por qué la información está repartida en tablas, quién impide que entren datos malos y por qué un informe pesado puede dejar sin servicio a la caja de una tienda. Con estas ideas sabrás **a qué base preguntar** y **cuándo no fiarte** de lo que te responde.',

  explicacion: {
    bullets: [
      'Una base de datos **relacional** guarda la información en **tablas**. Cada **fila** es un registro (un cliente) y cada **columna**, un atributo (su ciudad). La idea es de Edgar F. Codd, en 1970.',
      '¿Por qué varias tablas y no un Excel gigante? Para escribir cada dato **una sola vez**. Si un cliente se muda, corriges una fila y no cien. Eso es **normalizar**.',
      'La **clave primaria** (PK) es el DNI de cada fila: ni se repite ni se queda vacía. Hay una por tabla, aunque puede estar hecha de **varias columnas juntas**.',
      'La **clave foránea** (FK) es el hilo que une dos tablas: en cada pedido se apunta el número de su cliente, que es la PK de la tabla de clientes.',
      '**Integridad referencial:** con la clave foránea activada, la base rechaza un pedido de un cliente que no existe. Tampoco deja borrar a un cliente que todavía tiene pedidos.',
      '**NoSQL** es el otro gran grupo: bases sin tablas fijas, para datos muy variados o que llegan a toda velocidad. Las hay de documentos (MongoDB), de clave-valor (Redis), de grafos (Neo4j) y de columnas (Cassandra).',
      'Una base **operacional** hace funcionar el negocio: cobra, reserva, envía. Una base **informacional** sirve para **analizar**: guarda la historia y se actualiza cada cierto tiempo.',
      'Las de análisis suelen tener una **tabla de hechos** en el centro (las ventas) y alrededor sus **dimensiones** (producto, tienda…). Si cada dimensión es una sola tabla, es un modelo en **estrella**. Si se parte en varias, es un **copo de nieve**.',
    ],
    diagrama: {
      titulo: 'Un modelo en estrella: las ventas en el centro',
      tablas: [
        { nombre: 'dim_producto', columnas: [['pk_producto', 'PK'], ['nombre'], ['marca'], ['categoria']] },
        { nombre: 'tx_ventas', columnas: [['pk_venta', 'PK'], ['fk_producto', 'FK'], ['fk_tienda', 'FK'], ['fecha'], ['importe']] },
        { nombre: 'dim_tienda', columnas: [['pk_tienda', 'PK'], ['nombre'], ['ciudad'], ['region']] },
      ],
      uniones: ['1 — N', 'N — 1'],
      pie: '`1 — N` se lee "uno a muchos": un producto sale en **muchas** ventas, y cada venta es de **un** producto. La palabra "Lácteos" se repite en todos los productos lácteos. En un **copo de nieve**, `categoria` saldría a su propia tabla.',
    },
    operadoresTitulo: 'Las palabras que vas a oír en la oficina',
    operadoresColumnas: ['Concepto', 'Qué es', 'Ejemplo'],
    operadores: [
      { op: 'ACID', significa: 'Las **cuatro garantías** de una base relacional. Son las cuatro filas siguientes.', ejemplo: 'Por ellas los bancos usan bases relacionales' },
      { op: 'Atomicidad', significa: 'Una operación de varios pasos se hace **entera o no se hace**.', ejemplo: 'Si el dinero sale de una cuenta, entra en la otra' },
      { op: 'Consistencia', significa: 'Solo se guarda lo que cumple las **reglas**.', ejemplo: 'Se rechaza un pedido sin cliente' },
      { op: 'Aislamiento', significa: 'Dos operaciones a la vez **no se pisan**.', ejemplo: 'Dos personas reservan y cada una recibe un asiento distinto' },
      { op: 'Durabilidad', significa: 'Lo confirmado **no se pierde**, aunque se caiga el sistema.', ejemplo: 'Se va la luz y tu compra de ayer sigue ahí' },
      { op: 'BASE', significa: 'Lo habitual en NoSQL: prefiere responder rápido, y los datos **acaban** coincidiendo.', ejemplo: 'Un "me gusta" que tarda unos segundos en verse' },
      { op: 'Escalar', significa: '**Vertical:** un servidor más potente (relacionales). **Horizontal:** más servidores (NoSQL).', ejemplo: 'Una furgoneta más grande o más furgonetas' },
      { op: 'Vista', significa: 'Una **consulta guardada** con nombre. No guarda datos: los busca cada vez que la abres.', ejemplo: '`ventas_norte`, siempre al día' },
      { op: 'Índice', significa: 'Un atajo para **encontrar filas** sin leer toda la tabla. A cambio, ocupa espacio y cada cambio cuesta un poco más.', ejemplo: 'El índice del final de un libro' },
    ],
    erroresTipicos: [
      'Elegir como clave primaria algo que se puede **repetir o cambiar**: un nombre, un teléfono, un correo. Mejor un código propio.',
      'Lanzar el informe de cinco años de ventas contra la base que **está cobrando** a los clientes.',
      'Pensar que NoSQL es "lo moderno" y sustituye a lo relacional. Son para cosas distintas, y muchas empresas usan **las dos**.',
      'Creer que una vista es una **copia** de los datos, o que hace más rápida la consulta. Solo te ahorra volver a escribirla.',
    ],
  },

  videos: [{ pendiente: true }],

  ejercicios: [
    // ---------- Nivel 1 · Entender ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      contexto: 'Una tienda de bicicletas pasa su libreta de clientes a una base de datos.',
      enunciado: 'Estos son los cuatro primeros clientes. ¿Qué usarías como **clave primaria**?',
      codigo: 'codigo nombre     telefono  ciudad\nC-101  Ana Ruiz   600111222 Girona\nC-102  Pau Vidal  600333444 Lleida\nC-103  Ana Ruiz   600555666 Girona\nC-104  Sara Vidal 600333444 Lleida',
      opciones: [
        { texto: 'El `codigo`', porque: 'Es distinto en cada fila, nunca falta y no cambia aunque el cliente se mude o estrene móvil. Lo pone la tienda, así que lo controla ella.' },
        { texto: 'El `nombre`', porque: 'Hay dos Ana Ruiz (C-101 y C-103). La base rechazaría a la segunda, o acabarías mezclando las compras de las dos.' },
        { texto: 'El `telefono`', porque: 'Pau y Sara comparten el 600333444. Y aunque hoy no se repitiera, la gente cambia de número.' },
        { texto: 'El `nombre` y la `ciudad` juntos', porque: 'Una clave puede tener varias columnas, sí. Pero las dos Ana Ruiz son de Girona: la pareja también se repite.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      contexto: 'Un distribuidor de café guarda sus clientes en una tabla y sus pedidos en otra. En `pedidos`, `fk_cliente` es una clave foránea que apunta a `pk_cliente`.',
      enunciado: 'Llegan cuatro pedidos nuevos, cada uno por separado. ¿Cuál rechaza la base **por la clave foránea**?',
      codigo: 'clientes\npk_cliente  nombre\n1           Bar Lino\n2           Hotel Duna\n3           Café Roble\n\npedidos\npk_pedido  fk_cliente  importe\n501        1           120\n502        1            80\n503        3            45',
      opciones: [
        { texto: 'Pedido 504, cliente 4, 60 €', porque: 'El cliente 4 no está en `clientes`. Sin esta protección, el pedido entraría y nadie sabría a quién cobrarle.' },
        { texto: 'Pedido 504, cliente 1, 60 €', porque: 'Lo acepta. Bar Lino ya tiene dos pedidos y puede tener más: lo que no se repite es la clave **primaria**, no la foránea.' },
        { texto: 'Pedido 504, cliente 2, 60 €', porque: 'Lo acepta. Hotel Duna aún no había pedido nada, pero existe en `clientes`, y eso es lo único que se comprueba.' },
        { texto: 'Pedido 503, cliente 2, 60 €', porque: 'También lo rechaza, pero por otro motivo: el pedido 503 ya existe y la clave **primaria** no se puede repetir. El cliente 2 es correcto.' },
      ],
      correcta: 0,
    },
    {
      id: 'e3', nivel: 1, tipo: 'test',
      enunciado: 'Ana envía 200 € a Luis. El banco lo hace en dos pasos: restar 200 € a Ana y sumar 200 € a Luis. Justo **entre los dos pasos** se cae el servidor. Al volver, Ana conserva sus 200 € y Luis no ha recibido nada. ¿Qué garantía ha funcionado?',
      opciones: [
        { texto: 'Atomicidad: los dos pasos van juntos o no va ninguno', porque: 'Como el segundo paso no llegó a hacerse, la base deshace el primero. Ana tendrá que repetir el envío, pero no ha desaparecido dinero.' },
        { texto: 'Durabilidad: lo confirmado no se pierde', porque: 'Esta protege lo que ya estaba **confirmado**. Aquí el envío se quedó a medias: no había nada confirmado que conservar.' },
        { texto: 'Aislamiento: dos operaciones a la vez no se pisan', porque: 'Solo hay **una** operación, la de Ana. El aislamiento haría falta si otra persona tocara la misma cuenta en ese momento.' },
        { texto: 'Ninguna: el banco ha perdido el envío', porque: 'No es un fallo, es la protección funcionando. Lo grave sería que a Ana le faltaran 200 € y a Luis no le llegaran.' },
      ],
      correcta: 0,
    },
    {
      id: 'e4', nivel: 1, tipo: 'test',
      contexto: 'El lunes creas la vista `ventas_norte`, que enseña solo las ventas de la zona norte. Ese día salen 120. El martes entran en la tabla de ventas 30 más de esa zona, y nadie toca la vista.',
      enunciado: 'El miércoles, tu jefa abre `ventas_norte`. ¿Cuántas ventas ve?',
      opciones: [
        { texto: '150: la vista vuelve a buscar los datos cada vez que se abre', porque: 'Una vista solo guarda la **pregunta**, no la respuesta. Al abrirla el miércoles, busca en la tabla tal como está el miércoles.' },
        { texto: '120: la vista guardó los datos del lunes', porque: 'Eso sería una **copia** en otra tabla o en un Excel. La vista no guarda ninguna fila.' },
        { texto: '30: solo enseña lo que ha entrado desde que se creó', porque: 'La vista no lleva la cuenta de lo que ya habías visto. Enseña todo lo que cumple la condición: la zona norte.' },
        { texto: 'Ninguna: hay que crearla otra vez cuando cambia la tabla', porque: 'La definición se queda guardada en la base. Se crea una vez y sirve siempre.' },
      ],
      correcta: 0,
    },
    {
      id: 'e5', nivel: 1, tipo: 'test',
      enunciado: 'Quieres las ventas por **nombre de categoría** (Lácteos, Bebidas…) y tu empresa tiene estas cuatro tablas. ¿Qué modelo es y cuántas tablas hay que cruzar con la de ventas?',
      codigo: 'tx_ventas\n  pk_venta, fk_producto,\n  fecha, importe\n\ndim_producto\n  pk_producto, nombre,\n  fk_subcategoria\n\ndim_subcategoria\n  pk_subcategoria, nombre,\n  fk_categoria\n\ndim_categoria\n  pk_categoria, nombre',
      opciones: [
        { texto: 'Copo de nieve, y hay que cruzar tres', porque: 'La venta conoce su producto, el producto su subcategoría y la subcategoría su categoría. Hay que seguir toda la cadena. Es el precio de no repetir ningún texto.' },
        { texto: 'Copo de nieve, y basta con una: `dim_categoria`', porque: 'El modelo es ese, pero `tx_ventas` no guarda la categoría: solo `fk_producto`. No hay ningún hilo directo entre las dos.' },
        { texto: 'Estrella, y basta con una: `dim_producto`', porque: 'Así sería si `dim_producto` llevara dentro el nombre de la categoría. Aquí solo lleva `fk_subcategoria`, un número.' },
        { texto: 'Estrella, y hay que cruzar tres', porque: 'Tres es correcto, pero en una estrella cada dimensión es **una sola tabla**. Esta está partida en producto, subcategoría y categoría.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 5 · Decidir ----------
    {
      id: 'e6', nivel: 5, tipo: 'test',
      contexto: 'Una distribuidora apunta sus pedidos en una sola tabla. Marketing quiere invitar a los clientes de Tarragona a una feria. Bar Lino se mudó de Reus a Tarragona en marzo, pero en abril alguien copió la ciudad de un pedido antiguo.',
      enunciado: 'Con esta tabla, nadie sabe seguro en qué ciudad está Bar Lino. ¿Qué cambio evita que **vuelva a pasar**?',
      codigo: 'nº fecha       cliente     ciudad\n1  2026-01-12  Bar Lino    Reus\n2  2026-02-03  Hotel Duna  Salou\n3  2026-03-20  Bar Lino    Tarragona\n4  2026-04-08  Bar Lino    Reus',
      opciones: [
        { texto: 'Una tabla de clientes, con una fila por cliente y su ciudad. En los pedidos, solo el número del cliente', porque: 'La ciudad se escribe en un único sitio, así que no puede contradecirse. **Qué le dirías a Marketing:** de momento, llamad a Bar Lino para confirmar. Y un aviso: así solo queda la ciudad de hoy. Si interesa saber dónde estaba antes, hay que guardar también las fechas.' },
        { texto: 'Una columna más en los pedidos, `ciudad_actual`, para no perder la antigua', porque: 'Sería **otro** dato repetido en cada pedido. Donde antes había una ciudad que podía estar mal, ahora hay dos.' },
        { texto: 'Una tabla de pedidos para cada ciudad', porque: 'Bar Lino estaría en la de Reus **y** en la de Tarragona: el mismo problema, más difícil de ver. Y para sumar las ventas habría que juntarlas todas.' },
        { texto: 'Repasar la tabla cada mes y corregir las ciudades que no coincidan', porque: 'Arregla lo de este mes, pero el error puede volver con el siguiente pedido. Si se puede, es mejor que el diseño lo **impida**.' },
      ],
      correcta: 0,
    },
    {
      id: 'e7', nivel: 5, tipo: 'test',
      contexto: 'Una tienda online tiene una sola base de datos. Cada día a las 12:00 se lanza sobre ella un informe con cinco años de ventas. Tarda 20 minutos y, mientras tanto, la web va tan lenta que algunos clientes dejan la compra a medias. Dirección mira ese informe los lunes, para decidir las compras de la semana.',
      enunciado: 'Te piden una solución. ¿Qué propones?',
      opciones: [
        { texto: 'Copiar los datos cada noche a una base solo para análisis y lanzar allí el informe', porque: 'Separas la base **operacional** de la **informacional**: la web deja de sufrir y tú analizas sin miedo. El precio es que verás los datos hasta ayer. Para decidir las compras de la semana, sobra.' },
        { texto: 'Cambiar la base de la tienda por una NoSQL, que es más rápida', porque: 'La tienda cobra y descuenta existencias: necesita las garantías ACID. Además, el informe seguiría compitiendo con los clientes por el mismo servidor.' },
        { texto: 'Borrar las ventas de hace más de un año', porque: 'El informe iría más rápido, pero perderías la historia. Sin ella no puedes comparar esta Navidad con las anteriores.' },
        { texto: 'Lanzar el informe cada hora, para que cada vez tenga menos que calcular', porque: 'Cada vez vuelve a sumar los cinco años enteros. Tendrías la web lenta 20 minutos de **cada** hora.' },
      ],
      correcta: 0,
    },
    {
      id: 'e8', nivel: 5, tipo: 'test',
      contexto: 'Una empresa de alquiler de patinetes tiene que guardar dos cosas:\n• **Los cobros:** cada viaje descuenta dinero del saldo de un cliente.\n• **Las señales:** 8.000 patinetes mandan su posición cada segundo. Cada modelo envía datos distintos, y los modelos cambian cada pocos meses.',
      enunciado: 'El responsable técnico quiere tu opinión. ¿Dónde guardarías cada cosa?',
      opciones: [
        { texto: 'Los cobros en una base relacional y las señales en una NoSQL', porque: 'Con el dinero no puede haber descuadres: ACID. Las señales son muchísimas y cada una trae lo suyo: esquema flexible y más servidores cuando haga falta. Si se pierde una posición, un segundo después llega otra.' },
        { texto: 'Todo en una base NoSQL, que aguanta más volumen', porque: 'El volumen está en las señales, no en los cobros. Con datos que "acaban coincidiendo", un cliente podría gastar dos veces el mismo saldo.' },
        { texto: 'Todo en una base relacional, que es más segura', porque: 'Para los cobros, perfecto. Pero son 8.000 filas por segundo, y habría que cambiar las columnas de la tabla con cada modelo nuevo.' },
        { texto: 'Los cobros en una NoSQL y las señales en una relacional', porque: 'Justo al revés: el dinero se queda sin garantías estrictas, y los datos que cambian de forma, en tablas rígidas.' },
      ],
      correcta: 0,
    },
    {
      id: 'e9', nivel: 5, tipo: 'test',
      contexto: 'Una cadena de gimnasios guarda una fila por socio. Cuando alguien cambia de plan, el plan nuevo se escribe **encima** del antiguo. La directora pregunta: "¿Cuántos socios pasaron de Básico a Premium en marzo de 2025?".',
      enunciado: 'Esta es una parte de la tabla. ¿Qué le respondes?',
      codigo: 'socio  fecha_alta  plan\nS-01   2025-03-04  Premium\nS-02   2024-11-20  Premium\nS-03   2025-03-18  Básico\nS-04   2024-06-02  Premium',
      opciones: [
        { texto: 'Que con esta tabla no se puede saber. Desde ahora, habría que guardar cada cambio como una fila nueva, con su fecha', porque: 'La base operacional solo conoce el **presente**. Para contar cambios hace falta la historia, y eso es lo que guarda una base informacional. Decir "no se puede saber, y esto es lo que necesitamos" es una buena respuesta de analista.' },
        { texto: 'Uno: S-01, que es Premium y tiene fecha de marzo', porque: 'Esa fecha es la de **alta**. S-01 se apuntó en marzo, y no sabemos si empezó en Premium o se cambió después.' },
        { texto: 'Dos: S-02 y S-04, que ya eran socios antes de marzo y hoy son Premium', porque: 'Son Premium hoy, pero quizá lo fueron desde el primer día o se cambiaron en junio. La tabla no lo dice.' },
        { texto: 'Tres: todos los que ahora tienen el plan Premium', porque: 'Eso responde a otra pregunta: cuántos Premium hay **ahora**. No dice de qué plan venían ni cuándo se cambiaron.' },
      ],
      correcta: 0,
    },
    {
      id: 'e10', nivel: 5, tipo: 'test',
      contexto: 'Queda **una** entrada para un concierto. Marta y Joan pulsan "Comprar" en el mismo instante, y los dos reciben la confirmación. El técnico mira el registro: las dos compras leyeron "queda 1" a la vez, y ninguna supo que la otra estaba en marcha.',
      enunciado: 'Dirección quiere saber qué ha fallado antes de abrir la venta del próximo concierto. ¿Qué garantía faltó?',
      opciones: [
        { texto: 'Aislamiento: las dos compras se pisaron. La segunda tenía que esperar a la primera', porque: 'Con aislamiento, Joan habría leído "queda 0" y un "lo sentimos". **Qué le dirías a dirección:** no abrir la venta hasta probar muchas compras a la vez, porque cuantas más personas entren, más se repetirá.' },
        { texto: 'Atomicidad: una de las compras se quedó a medias', porque: 'Las dos se hicieron **enteras**: cobro y confirmación. Ese es justo el problema.' },
        { texto: 'Durabilidad: el sistema perdió la primera compra', porque: 'No se ha perdido nada: siguen guardadas las dos. Sobra una, no falta.' },
        { texto: 'Integridad referencial: la entrada no existía', porque: 'La entrada existía. Esa regla vigila que no se apunte a algo **inexistente**, no que dos personas compren lo mismo a la vez.' },
      ],
      correcta: 0,
    },
    {
      id: 'e11', nivel: 5, tipo: 'test',
      contexto: 'Una compañía de seguros tiene una tabla con 12 millones de clientes y 30 columnas. El equipo de atención telefónica busca a cada cliente por su **correo**, y la pantalla tarda 40 segundos. La tabla recibe altas y cambios todo el día.',
      enunciado: '¿Qué propones para que la búsqueda sea rápida?',
      opciones: [
        { texto: 'Crear un índice en la columna del correo', porque: 'Ahora la base lee los 12 millones de filas para encontrar una. Con el índice va directa a ella. El coste es pequeño: algo de espacio y un poco más de trabajo en cada alta.' },
        { texto: 'Crear un índice en cada una de las 30 columnas, por si acaso', porque: 'El correo iría rápido, pero cada alta tendría que actualizar **30** índices. En una tabla que cambia todo el día, arreglas las búsquedas y estropeas las altas.' },
        { texto: 'Crear una vista con la búsqueda por correo', porque: 'La vista guarda la pregunta, no un atajo. Por dentro, la base seguiría leyendo los 12 millones de filas.' },
        { texto: 'Usar el correo como clave primaria, en vez del número de cliente', porque: 'La búsqueda iría rápida, pero hay familias que comparten correo y gente que lo cambia. Al cambiarlo, habría que corregir también sus pólizas y sus partes.' },
      ],
      correcta: 0,
    },
    {
      id: 'e12', nivel: 5, tipo: 'test',
      contexto: 'Un supermercado monta una base para sus informes:\n• 800 millones de ventas\n• 20.000 productos, cada uno con su marca y su categoría\n• 60 responsables de tienda que abrirán los paneles cada mañana, casi siempre por categoría\n• Una o dos veces al año cambia el nombre de alguna categoría',
      enunciado: 'El equipo no se pone de acuerdo sobre cómo organizar las tablas. ¿Qué recomiendas?',
      opciones: [
        { texto: 'Estrella: las ventas en el centro y una sola tabla de productos, con la marca y la categoría dentro', porque: 'Los 60 responsables cruzan **una** tabla y listo: es rápido y fácil de entender. Se repiten textos, pero solo en 20.000 filas: casi nada al lado de 800 millones. Y cambiar un nombre una vez al año se asume bien.' },
        { texto: 'Copo de nieve: marca y categoría en tablas aparte, para ahorrar espacio', porque: 'Lo que ocupa son los 800 millones de ventas, y eso no cambia. Ahorrarías en la tabla pequeña y, a cambio, cada panel cruzaría más tablas todas las mañanas. Compensa cuando las **dimensiones** son enormes o cambian mucho.' },
        { texto: 'Una sola tabla, con el nombre, la marca y la categoría escritos en cada venta', porque: 'No habría que cruzar nada, pero repetirías esos textos **800 millones** de veces. Y cambiar una categoría obligaría a tocar millones de filas.' },
        { texto: 'Ninguna: que los paneles lean directamente de la base de las cajas', porque: 'Sesenta personas pidiendo resúmenes a la vez que se cobra: colas en caja. Los informes van en una base **informacional**, aparte.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**Tabla** = filas (registros) + columnas (atributos). Cada dato, escrito una sola vez: **normalizar**.',
      '**PK**: identifica la fila; ni se repite ni falta. **FK**: apunta a la PK de otra tabla y no deja apuntar a algo que no existe.',
      '**ACID**: **A**tomicidad (todo o nada) · **C**onsistencia (cumple las reglas) · a**I**slamiento (no se pisan) · **D**urabilidad (no se pierde).',
      '**Relacional**: esquema fijo y garantías estrictas (dinero, pedidos). **NoSQL**: esquema flexible y mucho volumen (sensores, redes sociales).',
      '**Operacional**: el negocio en marcha, guarda el **presente**. **Informacional**: para analizar, guarda la **historia**.',
      '**Estrella**: cada dimensión, una tabla; rápida, repite textos. **Copo de nieve**: dimensiones partidas; no repite, pero hay que cruzar más.',
      '**Vista**: una consulta con nombre, siempre al día. No guarda datos ni acelera nada.',
      '**Índice**: encuentra filas más rápido. Ponlo donde se **busca**, no en todas las columnas.',
    ],
  },

  test: [
    {
      pregunta: '¿Cuál de estas frases sobre la clave primaria es **verdad**?',
      opciones: [
        'Puede estar formada por dos columnas juntas',
        'Una tabla puede tener varias claves primarias',
        'Se puede dejar vacía si el dato aún no se conoce',
        'Se puede repetir, siempre que otra columna sea distinta',
      ],
      correcta: 0,
      explicacion: 'Hay **una** clave primaria por tabla, pero puede ser de varias columnas: por ejemplo, el número de pedido y el de producto. Entonces lo que no se repite es la pareja. Y nunca puede quedar vacía.',
    },
    {
      pregunta: 'Pagas un billete de tren y te sale "Compra confirmada". Un segundo después se va la luz en el centro de datos. Al volver, tu billete **sigue ahí**. ¿Qué garantía es?',
      opciones: ['Durabilidad', 'Atomicidad', 'Aislamiento', 'Consistencia'],
      correcta: 0,
      explicacion: 'La compra ya estaba **confirmada**, y lo confirmado no se pierde. Si la luz se hubiera ido a mitad de la compra, actuaría la atomicidad: se desharía entera.',
    },
    {
      pregunta: 'Una farmacia tiene una base operacional y otra informacional. ¿Qué pregunta le harías a la **informacional**?',
      opciones: [
        '¿Cómo han cambiado las ventas de antigripales en los últimos cinco inviernos?',
        '¿Quedan cajas de este jarabe ahora mismo?',
        '¿Se ha cobrado ya el tique que estoy cerrando?',
        '¿Qué cliente ha recogido su pedido hace un minuto?',
      ],
      correcta: 0,
      explicacion: 'Necesita **historia** y sumar mucho. Las otras tres hablan de este momento: las responde la operacional, que está al segundo. La informacional se actualiza cada cierto tiempo.',
    },
    {
      pregunta: 'Una web vende de todo: un móvil tiene 40 características y una camiseta, 5. Cada semana aparecen características nuevas. ¿Qué gana si guarda las fichas en una base de **documentos** (NoSQL)?',
      opciones: [
        'Que cada ficha puede tener sus propios campos, sin cambiar antes ninguna tabla',
        'Que las fichas se pueden cruzar mejor con los pedidos',
        'Que la base comprueba que a ninguna ficha le falte un dato',
        'Que no hacen falta servidores',
      ],
      correcta: 0,
      explicacion: 'Es el **esquema flexible**. En una tabla, la camiseta tendría 35 columnas vacías. Las otras dos ventajas, cruzar datos y vigilar las reglas, son el punto fuerte de las **relacionales**.',
    },
    {
      pregunta: 'Tu empresa pasa sus informes de un copo de nieve a una **estrella**. ¿Qué acepta a cambio de que las consultas sean más sencillas y rápidas?',
      opciones: [
        'Que algunos textos se repitan en las dimensiones',
        'Que haya que cruzar más tablas en cada consulta',
        'Que se pierdan las ventas antiguas',
        'Que las ventas dejen de tener claves foráneas',
      ],
      correcta: 0,
      explicacion: 'En la estrella, "Lácteos" se escribe en cada producto lácteo. Ocupa algo más, y cambiar ese nombre toca varias filas. Cruzar más tablas es justo lo que pasa en el **copo de nieve**.',
    },
  ],
};
