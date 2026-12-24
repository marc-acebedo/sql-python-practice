// Tema PY-27 · KPIs e implantación de IA (teoría: todo de tipo test, sin código que ejecutar)
// Orden del tema: qué es un KPI → tipos → cómo elegirlos → KPIs por área → el caso Klarna → piloto → costes, beneficios y ROI.
// Las tablas de los enunciados van dibujadas en `codigo`, como texto (36 caracteres de ancho como mucho).
// Las cifras de e4, e7, e9, e10, e11, e12 y del mini-test están calculadas: si cambias una, repasa las opciones.
// Las de Klarna (e6) son reales: nota de prensa del 27/2/2024 y entrevista a su director en Bloomberg, mayo de 2025.

export default {
  origen: ['Pensada para estudiantes de análisis de datos'],
  aviso: 'Tema de **teoría**: no hay código. Las empresas y sus datos son inventados, menos el caso Klarna, que es real.',

  paraQue: 'Tu empresa ha puesto un chatbot y el director pregunta: "¿Está funcionando?". Si solo miras lo que se ahorra, dirás que sí, aunque los clientes se estén marchando. Con este tema sabrás **elegir qué medir, probar en pequeño y calcular si compensa**, antes de gastar el dinero y no después.',

  explicacion: {
    bullets: [
      '**KPI** (indicador clave): un número que te dice si te acercas a un **objetivo** de la empresa. "Pedidos que llegan a su hora" es un KPI. "Tenemos 14 furgonetas" es solo un dato.',
      'Un buen KPI cumple cuatro cosas: es **relevante** (va unido a un objetivo), **medible**, **accionable** (si cambia, alguien hace algo) y **temporal** (se mira cada semana, cada mes…).',
      'Hay tres tipos: **operativos** (el día a día: rapidez, cantidad), **de calidad** (defectos, satisfacción) y **estratégicos** (la empresa entera: coste, margen).',
      '**Pocos y equilibrados.** Uno de rapidez o de coste siempre va con otro de calidad. Si solo mides uno, el otro puede empeorar sin que nadie lo vea.',
      'Lo que **opina la gente** también se mide, con encuestas o entrevistas. Cuesta más y llega más tarde, pero avisa de problemas que los demás números esconden.',
      '**Piloto:** prueba en pequeño, mide, ajusta y solo entonces amplía. Un fallo en una tienda se arregla; el mismo fallo en cien es una crisis.',
      '**ROI** (retorno de la inversión): lo que ganas por cada 100 € que pones. Se calcula así: `(beneficios − costes) / costes × 100`.',
      'El ROI se hace con **suposiciones**. No hace falta que sea exacto, sino que se vea de dónde sale cada cifra.',
    ],
    diagrama: {
      titulo: 'Del detalle a la dirección',
      tablas: [
        { nombre: 'Métrica', columnas: [['minutos de'], ['cada llamada']] },
        { nombre: 'KPI', columnas: [['% resueltas a'], ['la primera']] },
        { nombre: 'KSI', columnas: [['% de clientes'], ['que siguen']] },
      ],
      uniones: ['→', '→'],
      pie: 'Las **métricas** ayudan a quien hace el trabajo. Los **KPI**, a quien dirige un equipo. Los **KSI** (indicadores estratégicos), a la dirección, que ve toda la empresa sin bajar al detalle.',
    },
    operadoresTitulo: 'Lo que se mide y lo que se calcula',
    operadoresColumnas: ['Concepto', 'Qué es', 'Ejemplo'],
    operadores: [
      { op: 'KPI de logística', significa: 'Cumplir con el cliente **sin** que se dispare el gasto.', ejemplo: 'Entregas a su hora, coste de cada envío, veces que falta un producto' },
      { op: 'KPI de personas', significa: 'Cambian despacio, pero sostienen el negocio.', ejemplo: 'Rotación (cuántos se van), absentismo, días que tarda en cubrirse un puesto' },
      { op: 'KPI de marketing', significa: 'Lo que se ve **y** lo que se vende.', ejemplo: 'Visitas a la web, conversión, nota de los usuarios' },
      { op: 'Conversión', significa: 'De cada 100 que entran, cuántos hacen lo que buscas.', ejemplo: '30 compras de 1.000 visitas: 3 %' },
      { op: 'CAC', significa: 'Lo que cuesta **conseguir** un cliente nuevo.', ejemplo: '500 € en anuncios, 25 clientes: 20 €' },
      { op: 'LTV', significa: 'Lo que **deja** un cliente en todo el tiempo que lo es. Tiene que superar al CAC.', ejemplo: 'Deja 5 € al mes y se queda 12 meses: 60 €' },
      { op: 'Costes de desarrollo', significa: 'Crear la solución. Se pagan **una vez**.', ejemplo: 'Dos meses de una científica de datos' },
      { op: 'Costes tecnológicos', significa: 'Lo que se alquila para que funcione.', ejemplo: 'La nube, o pagar por cada texto que genera la IA' },
      { op: 'Costes operativos', significa: 'Mantenerla viva. Son los que más se **olvidan**.', ejemplo: 'Volver a entrenar el modelo, y las horas de quien lo revisa' },
      { op: 'Beneficios', significa: 'Gastar menos o ingresar más. Los que no son dinero también cuentan: se escriben aparte.', ejemplo: 'Menos horas y errores, más ventas, mejor imagen' },
      { op: 'Recuperación', significa: 'Meses hasta que lo ahorrado paga lo invertido.', ejemplo: 'Pones 6.000 €, ahorras 1.000 € al mes: 6 meses' },
    ],
    erroresTipicos: [
      'Medir lo **fácil** en vez de lo importante. El tiempo sale solo del sistema; para saber si el cliente quedó contento hay que preguntarle.',
      'Llenar el panel con 30 indicadores. Si todo es clave, nada lo es.',
      'Decidir **qué** se mide cuando ya ha acabado la prueba. Siempre aparece algún número que ha mejorado.',
      'Calcular el ROI sin las horas de las personas que **revisan** lo que hace la IA.',
      'Mirar solo la **media**. Puede salir bien con un grupo muy contento y otro desesperado.',
    ],
  },

  videos: [{ pendiente: true }],

  ejercicios: [
    // ---------- Nivel 1 · Entender ----------
    {
      id: 'e1', nivel: 1, tipo: 'test',
      contexto: 'Una floristería que reparte a domicilio tiene un objetivo este año: que los ramos lleguen a la hora prometida. En la pared hay un panel con cuatro números.',
      enunciado: '¿Cuál de los cuatro es un **KPI** de ese objetivo?',
      opciones: [
        { texto: 'Porcentaje de ramos entregados a su hora, cada semana', porque: 'Lo cumple todo: va unido al objetivo, se puede medir, se mira cada semana, y si baja hay que hacer algo, como cambiar las rutas.' },
        { texto: 'Número de furgonetas que tiene la empresa', porque: 'Es un **dato**. Dice con qué trabajas, no si lo haces bien. Con las mismas furgonetas puedes llegar siempre a tiempo o siempre tarde.' },
        { texto: 'Ramos entregados desde que abrió la tienda', porque: 'Solo puede subir, también en un mes desastroso. Un número que nunca da malas noticias no ayuda a decidir nada.' },
        { texto: 'Seguidores nuevos en Instagram, cada semana', porque: 'Se mide bien y cada semana, y podría ser un KPI de **Marketing**. Pero no dice nada de la puntualidad: para este objetivo, no es relevante.' },
      ],
      correcta: 0,
    },
    {
      id: 'e2', nivel: 1, tipo: 'test',
      contexto: 'Un hotel quiere que sus clientes recomienden el desayuno. La directora escribe este indicador: "La nota del desayuno en la encuesta de salida tiene que llegar a 4,5 sobre 5. Si baja, cocina cambia el menú".',
      enunciado: '¿Qué característica de un buen KPI **le falta**?',
      opciones: [
        { texto: 'Temporal', porque: 'No dice **cada cuánto** se mira la nota ni **para cuándo** hay que llegar al 4,5. Se arregla con unas palabras: "la nota media de cada mes, y 4,5 antes de junio".' },
        { texto: 'Medible', porque: 'Sí lo es: una nota de 1 a 5, sacada de una encuesta. Que sea una opinión no impide medirla.' },
        { texto: 'Accionable', porque: 'Está escrito: si baja, cocina cambia el menú. Hay una decisión detrás del número.' },
        { texto: 'Relevante', porque: 'El objetivo es que recomienden el desayuno, y la nota habla justo de eso.' },
      ],
      correcta: 0,
    },
    {
      id: 'e3', nivel: 1, tipo: 'test',
      contexto: 'Una fábrica de yogures mira tres indicadores. Fíjate en qué pregunta contesta cada uno: ¿vamos rápido?, ¿lo hacemos bien?, ¿gana la empresa?',
      enunciado: '¿De qué tipo es cada KPI, **de arriba abajo**?',
      codigo: 'A · Yogures envasados por hora\n\nB · Yogures devueltos por estar\n    mal cerrados, de cada 1.000\n\nC · Margen de la empresa: lo que\n    queda de cada 100 € vendidos',
      opciones: [
        { texto: 'Operativo, de calidad, estratégico', porque: 'A mide el ritmo del **día a día**. B, si el producto sale bien. C resume cómo va **toda la empresa**, y es lo que mira la dirección.' },
        { texto: 'De calidad, operativo, estratégico', porque: 'C está bien, pero A y B van al revés. Envasar mucho por hora es ir **rápido**, no hacerlo bien. Una devolución sí habla de calidad.' },
        { texto: 'Estratégico, de calidad, operativo', porque: 'B está bien. Pero el ritmo de una línea de envasado le sirve a quien lleva el turno, no a la dirección. Con el margen pasa lo contrario.' },
        { texto: 'Operativo, estratégico, de calidad', porque: 'A está bien. Una tapa mal cerrada es un **defecto**, que es calidad. Y el margen no dice si el yogur es bueno, sino si el negocio lo es.' },
      ],
      correcta: 0,
    },
    {
      id: 'e4', nivel: 1, tipo: 'test',
      contexto: 'Una cadena de ópticas quiere una IA que ordene los pedidos de cristales. Esta es la estimación para el primer año.',
      enunciado: '¿Cuál es el **ROI**?',
      codigo: 'COSTES\n  desarrollo          24.000 €\n  nube                10.000 €\n  mantenimiento        6.000 €\n\nBENEFICIOS\n  horas ahorradas     38.000 €\n  menos errores       14.000 €',
      opciones: [
        { texto: '30 %', porque: 'Costes: 40.000 €. Beneficios: 52.000 €. Se ganan 12.000 €, y 12.000 / 40.000 = 0,30. Por cada 100 € que pones, recuperas los 100 y **30 más**.' },
        { texto: '130 %', porque: 'Has hecho 52.000 / 40.000 sin **restar** antes los costes. Ese 130 incluye los 100 que ya eran tuyos: la ganancia es solo el 30.' },
        { texto: '23 %', porque: 'Los 12.000 € de ganancia están bien, pero los has dividido entre los beneficios (52.000). Se divide entre lo que **pones**: los costes.' },
        { texto: '12.000 €', porque: 'Eso es la ganancia en euros. El ROI la compara con lo invertido, y por eso es un **porcentaje**: ganar 12.000 € poniendo 40.000 no es lo mismo que poniendo un millón.' },
      ],
      correcta: 0,
    },
    {
      id: 'e5', nivel: 1, tipo: 'test',
      contexto: 'Una inmobiliaria usará IA generativa para escribir los anuncios de sus pisos. Una persona del equipo leerá cada anuncio antes de publicarlo. Este es el presupuesto del primer año.',
      enunciado: '¿Qué costes **faltan**?',
      codigo: 'programar la herramienta  9.000 €\npagar la IA por su uso    1.200 €\nguardar los anuncios\nen la nube                  600 €',
      opciones: [
        { texto: 'Los operativos', porque: 'Faltan las **horas de quien revisa** y el mantenimiento. Son los que más se olvidan, porque no llega ninguna factura con su nombre. Y se repiten todos los años.' },
        { texto: 'Los de desarrollo', porque: 'Ese sí está: son los 9.000 € de programar la herramienta. Se paga una vez.' },
        { texto: 'Los tecnológicos', porque: 'Están los dos: el uso de la IA y la nube. Es lo que se alquila para que funcione.' },
        { texto: 'Ninguno: quien revisa ya está en la plantilla', porque: 'Su sueldo ya se paga, sí, pero esas horas dejan de ir a **otra cosa**. Si no las cuentas, el ROI sale más bonito de lo que es.' },
      ],
      correcta: 0,
    },

    // ---------- Nivel 5 · Decidir ----------
    {
      id: 'e6', nivel: 5, tipo: 'test',
      contexto: 'Caso real. En febrero de 2024, **Klarna** (pagos a plazos) presentó los resultados del primer mes de su chatbot:\n• Llevaba dos de cada tres chats, el trabajo de unas 700 personas\n• Resolvía en menos de 2 minutos lo que antes costaba 11\n• La satisfacción media era como la de los agentes humanos\n\nEn mayo de 2025, su director reconoció que el coste había pesado demasiado y que la calidad se había resentido. Sin dejar la IA, volvieron a contratar personas.',
      enunciado: 'Tu empresa prepara un chatbot parecido. En el panel ya están el coste por consulta, los minutos y las consultas por hora. ¿Qué añades?',
      opciones: [
        { texto: 'La satisfacción por tipo de consulta, y cuántos clientes acaban pidiendo una persona', porque: 'Los tres que hay son de **eficiencia**: faltan los de calidad. Y por tipo de consulta, porque una media buena puede esconder a quienes tenían un problema difícil. **Qué le diría a la dirección:** los dos lados del panel pesan lo mismo, y siempre habrá una salida para hablar con alguien.' },
        { texto: 'Los idiomas que habla y las horas que está disponible', porque: 'Son ventajas del chatbot, pero no cambian de un mes a otro ni dicen si el cliente se fue contento. Son **datos**, no KPI.' },
        { texto: 'El ahorro en sueldos de cada mes', porque: 'Es otro número de coste, y ya tienes uno. Es justo el lado de la balanza que en Klarna **pesó demasiado**.' },
        { texto: 'Nada: si resuelve en 2 minutos, el cliente está contento', porque: 'Rápido no quiere decir bien. Una respuesta genérica también llega en 2 minutos. Para saber si sirvió, hay que **preguntar**.' },
      ],
      correcta: 0,
    },
    {
      id: 'e7', nivel: 5, tipo: 'test',
      contexto: 'Una tienda de electrodomésticos ha hecho un piloto: **1.000 consultas** las contestó el equipo, y otras 1.000 parecidas, un chatbot. En cada grupo había 600 de "¿dónde está mi pedido?" y 400 de averías. El equipo cuesta **4 €** por consulta; el chatbot, **0,50 €**.',
      enunciado: 'La tabla dice cuántos clientes quedaron satisfechos. ¿Qué recomiendas?',
      codigo: '                 equipo  chatbot\n¿Y mi pedido?      88 %     90 %\nAverías            83 %     40 %\n\nEn total           86 %     70 %',
      opciones: [
        { texto: 'El chatbot para los pedidos, y el equipo para las averías', porque: 'El 70 % escondía **dos historias**. Con el reparto: 540 + 332 = **872 satisfechos** de 1.000, más que los 860 de ahora. Y cuesta 300 + 1.600 = **1.900 €**, en vez de 4.000. **Qué le diría a la responsable:** ampliad solo la parte que ha funcionado.' },
        { texto: 'El chatbot para todo: cuesta ocho veces menos', porque: 'Ahorra 3.500 € de cada 4.000, es verdad. Pero en averías deja descontentos a **240 de 400** clientes, que además son los que ya tenían un problema.' },
        { texto: 'El equipo para todo: 86 % es más que 70 %', porque: 'Has mirado solo el total. En los pedidos, el chatbot gusta un poco **más** que el equipo y cuesta mucho menos. Descartarlo entero es tirar la parte buena.' },
        { texto: 'Ampliar el chatbot a todas las tiendas y volver a medir en un año', porque: 'El piloto ya ha avisado de que con las averías falla. Ampliar sin arreglarlo es repetir ese fallo **miles de veces** antes de volver a mirar.' },
      ],
      correcta: 0,
    },
    {
      id: 'e8', nivel: 5, tipo: 'test',
      contexto: 'En una residencia de mayores se marcha mucha gente del equipo. La dirección quiere que se queden. Recursos Humanos tiene un panel con 34 indicadores que nadie abre, y te pide que lo dejes en lo que importa.',
      enunciado: '¿Con qué te quedas?',
      opciones: [
        { texto: 'Rotación, absentismo y satisfacción del equipo', porque: 'Los tres hablan del objetivo y se **complementan**: la rotación dice cuántos se han ido, y los otros dos pueden avisar antes. **Qué le diría a la dirección:** mirad los tres juntos cada trimestre y decidid quién actúa si uno empeora.' },
        { texto: 'Solo la rotación, que es justo el problema', porque: 'Es el más importante, pero llega **tarde**: cuando sube, esas personas ya no están. Hace falta algo que avise antes, como una encuesta al equipo.' },
        { texto: 'Número de empleados, edad media y turnos de cada día', porque: 'Son **datos** para organizarse. Pueden seguir iguales mientras se va media plantilla y entra otra media.' },
        { texto: 'Los 34, pero con colores: verde, amarillo y rojo', porque: 'Queda más bonito y sigue sin decir por dónde empezar. Menos indicadores y más importantes: así alguien los abrirá.' },
      ],
      correcta: 0,
    },
    {
      id: 'e9', nivel: 5, tipo: 'test',
      contexto: 'Una empresa de envíos usa desde enero una IA que planifica las rutas y pide transporte urgente cuando ve riesgo de retraso. Por cada paquete que llega tarde, devuelve **5 €** al cliente.',
      enunciado: 'El jefe de logística enseña la primera fila y pide que se le felicite. Haz la cuenta **para 100 envíos**. ¿Qué le dices?',
      codigo: '              ene     feb     mar\na su hora    82 %    88 %    95 %\ncoste por\nenvío      5,10 €  5,90 €  7,40 €',
      opciones: [
        { texto: 'Que llega mejor, pero cada 100 envíos cuestan 165 € más, contando ya las devoluciones', porque: 'Enero: 510 € + 18 tardíos × 5 € = **600 €**. Marzo: 740 € + 5 × 5 € = **765 €**. La mejora existe y se está pagando cara. **Qué le diría:** mira cuántos urgentes hacían falta de verdad, y si los clientes puntuales vuelven a comprar más.' },
        { texto: 'Que enhorabuena: con menos devoluciones, la mejora se paga sola', porque: 'Las devoluciones bajan de 90 € a 25 € cada 100 envíos: **65 € menos**. Pero el transporte sube de 510 € a 740 €: **230 € más**. No se paga sola.' },
        { texto: 'Que hay que volver a lo de enero, que era lo más barato', porque: 'Era lo más barato y también lo peor: 18 de cada 100 paquetes, tarde. El coste solo es **un lado** de la balanza. Antes de deshacerlo todo, busca un punto medio.' },
        { texto: 'Que quite la fila del coste: a logística se la mide por la puntualidad', porque: 'Es el error contrario al de Klarna: allí pesó demasiado el coste, y aquí nadie lo miraría. Con transporte urgente para todo se llega al 100 %, y a la ruina.' },
      ],
      correcta: 0,
    },
    {
      id: 'e10', nivel: 5, tipo: 'test',
      contexto: 'Una tienda que vende cajas de té por suscripción se anuncia en tres sitios. El **LTV** de la tabla es lo que deja cada cliente mientras sigue suscrito, **sin** descontar lo que costó conseguirlo.',
      enunciado: 'Hay 3.000 € más para anuncios. ¿Dónde los pones?',
      codigo: '            gasto  clientes   LTV\nbuscador  6.000 €       150  90 €\nredes     4.000 €       200  15 €\ncorreo    1.000 €        20  70 €',
      opciones: [
        { texto: 'En el buscador', porque: 'Conseguir un cliente (**CAC**) cuesta 6.000 / 150 = 40 €, y deja 90 €: quedan **50 €** por cliente. Es el que más deja. **Qué le diría a Marketing:** subid poco a poco, porque los siguientes clientes pueden salir más caros que los primeros.' },
        { texto: 'En las redes, que es donde menos cuesta cada cliente', porque: 'El CAC es el más bajo: 20 €. Pero cada cliente deja solo 15 €: se **pierden 5 €** con cada uno. Cuantos más traigas, más pierdes.' },
        { texto: 'En el correo, que es donde menos se gasta', porque: 'Que se gaste poco no significa que salga barato: 1.000 / 20 = 50 € por cliente, el CAC **más alto**. Deja 70 €, así que quedan 20 €. Gana, pero menos que el buscador.' },
        { texto: '1.000 € en cada uno, para no arriesgar', porque: 'Parece prudente, y mete un tercio del dinero en redes, donde ya sabes que se pierde. Repartir a partes iguales es **no usar** los datos que tienes.' },
      ],
      correcta: 0,
    },
    {
      id: 'e11', nivel: 5, tipo: 'test',
      contexto: 'Un fabricante de sillas solo puede pagar **un** proyecto de IA este año. Su norma: lo invertido tiene que recuperarse en **menos de 12 meses**. Hay dos candidatos, uno lee las facturas y el otro prevé la demanda.',
      enunciado: '¿Cuál recomiendas?',
      codigo: '               facturas   demanda\npuesta en\nmarcha         12.000 €  45.000 €\ngasto al mes      500 €   1.000 €\nahorro al mes   2.000 €   4.000 €',
      opciones: [
        { texto: 'El de facturas: se paga en 8 meses', porque: 'Cada mes deja 2.000 − 500 = 1.500 €, y 12.000 / 1.500 = **8 meses**. El de demanda deja 3.000 €, y 45.000 / 3.000 = **15 meses**: no cumple. **Qué le diría a la dirección:** empezad por este y volved a mirar el otro el año que viene.' },
        { texto: 'El de facturas: se paga en 6 meses', porque: 'El proyecto es ese, pero la cuenta no: has hecho 12.000 / 2.000 y has olvidado los **500 € de gasto** de cada mes. Con un descuido así, un proyecto que no cumple la norma puede parecer que sí.' },
        { texto: 'El de demanda: ahorra el doble cada mes', porque: 'Ahorra el doble, y su puesta en marcha cuesta **casi cuatro veces más**. El ahorro, sin lo que hay que poner delante, no dice nada.' },
        { texto: 'El de demanda: a dos años gana más dinero', porque: 'Es cierto: 27.000 € frente a 24.000 €. Pero se salta la norma, y arriesga 45.000 € en vez de 12.000 € por ganar un poco más. Si la norma os parece mala, se discute **antes** de elegir, no al ver el resultado.' },
      ],
      correcta: 0,
    },
    {
      id: 'e12', nivel: 5, tipo: 'test',
      contexto: 'Una aseguradora quiere una IA que lea los partes de accidente. El proveedor promete un **ROI del 200 %**: cuesta 20.000 € al año y ahorra 60.000 €. Tú has pedido un piloto de dos meses en una oficina, y has pasado lo que salió a un año y a todas las oficinas.',
      enunciado: 'En el piloto, una persona revisó todo lo que leía la IA. ¿Qué le dices a la dirección?',
      codigo: '                promesa    piloto\nahorro         60.000 €  45.000 €\npago al\nproveedor      20.000 €  20.000 €\nhoras de\nrevisión              ?  16.000 €',
      opciones: [
        { texto: 'Que el ROI realista es del 25 %: compensa, y conviene ampliar por fases', porque: 'Costes: 20.000 + 16.000 = 36.000 €. Y (45.000 − 36.000) / 36.000 = **25 %**. Es mucho menos de lo prometido y sigue siendo positivo. **Qué le diría a la dirección:** es una estimación con una sola oficina; añadid tres o cuatro más y repetid la cuenta antes de seguir.' },
        { texto: 'Que el ROI es del 125 %, menos de lo prometido pero enorme', porque: 'Has usado el ahorro real, bien, y has olvidado las **horas de revisión**. (45.000 − 20.000) / 20.000 da 125 %, pero alguien se pasa el año leyendo partes, y eso cuesta 16.000 €.' },
        { texto: 'Que el ROI es del 200 %: el proveedor conoce su producto', porque: 'Conoce su producto, no **tus** partes. Y tiene algo que venderte. Cuando hay datos propios, mandan sobre la promesa.' },
        { texto: 'Que lo descarten: ha ahorrado 15.000 € menos de lo prometido', porque: 'Que la promesa fuera exagerada no hace malo el proyecto. La pregunta no es si llega a 60.000 €, sino si ahorra **más de lo que cuesta**, y lo hace por 9.000 €.' },
      ],
      correcta: 0,
    },
  ],

  chuleta: {
    bullets: [
      '**KPI** = número + objetivo. Relevante, medible, accionable y temporal. Si nadie hace nada cuando cambia, es solo un dato.',
      '**Tres pisos**: métrica (quien hace el trabajo) → KPI (quien lleva el equipo) → KSI (la dirección).',
      '**Tres tipos**: operativo (¿rápido?) · de calidad (¿bien?) · estratégico (¿gana la empresa?).',
      '**Elegir**: pocos, equilibrados, que todos entiendan, y revisarlos de vez en cuando. Cada uno de rapidez o coste, con otro de calidad.',
      '**Klarna**: el coste pesó demasiado y la calidad bajó. Mira la satisfacción **por tipo de caso**, no solo la media.',
      '**Piloto**: elige los KPI antes, prueba en pequeño, compara, ajusta y amplía lo que funcione.',
      '**Clientes**: CAC = gasto / clientes nuevos. Si el **LTV** no supera al CAC, cada cliente te cuesta dinero.',
      '**ROI** = `(beneficios − costes) / costes × 100`. **Recuperación** = puesta en marcha / (ahorro − gasto de cada mes). No olvides las horas de revisión.',
    ],
  },

  test: [
    {
      pregunta: 'Un proyecto costó **10.000 €** y su ROI fue del **−20 %**. ¿Cuánto dinero trajo?',
      opciones: ['8.000 €', '12.000 €', '2.000 €', 'Nada: el ROI es negativo'],
      correcta: 0,
      explicacion: 'Un ROI de −20 % quiere decir que se **perdió** el 20 % de lo invertido: 2.000 €. Trajo los otros 8.000. Compruébalo: (8.000 − 10.000) / 10.000 = −0,20. Si no hubiera traído nada, el ROI sería del −100 %.',
    },
    {
      pregunta: 'Un taller tiene desde hace diez años el KPI "Facturas enviadas por fax sin errores". Hace tres que nadie usa el fax, y siempre sale 100 %. ¿Qué haces?',
      opciones: [
        'Quitarlo: ya no ayuda a decidir nada',
        'Dejarlo: es el único que siempre está en verde',
        'Subir el objetivo al 110 %',
        'Medirlo cada día en vez de cada mes',
      ],
      correcta: 0,
      explicacion: 'Los KPI **caducan**. Conviene repasarlos de vez en cuando y preguntarse si aún sirven. Un indicador que siempre está perfecto ocupa el sitio de otro que haría falta, como los errores en las facturas por correo.',
    },
    {
      pregunta: '¿Cuál de estos indicadores de Recursos Humanos es **cualitativo**, es decir, recoge lo que la gente percibe?',
      opciones: [
        'Cómo describe el equipo el ambiente de trabajo, en entrevistas',
        'Los días que se tarda en cubrir una vacante',
        'El porcentaje de la plantilla que hace los cursos',
        'Las horas de baja de cada mes',
      ],
      correcta: 0,
      explicacion: 'Los otros tres se **cuentan** y salen de un registro. El ambiente hay que preguntarlo: es más lento, y a cambio explica por qué se mueven los demás.',
    },
    {
      pregunta: 'La web de una academia pasa de **20.000 visitas y 400 matrículas** a **50.000 visitas y 500 matrículas** después de una campaña. Marketing celebra el tráfico. ¿Qué ha pasado con la conversión?',
      opciones: [
        'Ha bajado del 2 % al 1 %',
        'Ha subido: hay 100 matrículas más',
        'Ha subido del 1 % al 2 %',
        'No ha cambiado: suben las dos cosas',
      ],
      correcta: 0,
      explicacion: '400 / 20.000 = 2 % y 500 / 50.000 = 1 %. Llega mucha más gente, y con menos ganas de apuntarse. Para saber si la campaña compensa falta un dato: cuánto ha costado cada una de esas **100 matrículas** de más.',
    },
    {
      pregunta: 'Una cadena de **80 gimnasios** quiere una IA que avise de qué socios están a punto de darse de baja. ¿Cómo empiezas?',
      opciones: [
        'En 4 gimnasios, con los KPI ya elegidos, y comparando con otros 4 parecidos que no la usen',
        'En 4 gimnasios, y al acabar se elige qué número enseñar',
        'En los 80 a la vez, para tener más datos',
        'En los 80 a la vez, si el ROI que promete el proveedor pasa del 100 %',
      ],
      correcta: 0,
      explicacion: 'Un **piloto** pequeño, con los KPI decididos antes, para no quedarse con el que salga bonito. Los otros 4 sirven para comparar: si las bajas caen en los 8, no ha sido la IA, sino otra cosa, como la época del año.',
    },
  ],
};
