// SQL 1 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-01.js.
export default {
  aviso: "A **theory** topic: there is no code. The companies and the data in the examples are made up.",
  paraQue: "Almost everything you analyse in a company will come from a **database**. Before asking it anything, it helps to know what's behind it: why the information is split into tables, who stops bad data getting in, and why a heavy report can bring a shop's tills to a halt. With these ideas you'll know **which database to ask** and **when not to trust** what it answers.",
  explicacion: {
    bullets: [
      "A **relational** database stores information in **tables**. Each **row** is a record (a customer) and each **column** an attribute (their city). The idea is Edgar F. Codd's, from 1970.",
      "Why several tables and not one giant Excel? To write each piece of data **only once**. If a customer moves house, you correct one row, not a hundred. That's **normalising**.",
      "The **primary key** (PK) is each row's ID card: it's never repeated and never empty. There's one per table, although it can be made of **several columns together**.",
      "The **foreign key** (FK) is the thread that joins two tables: each order records its customer's number, which is the PK of the customers table.",
      "**Referential integrity:** with the foreign key switched on, the database rejects an order from a customer who doesn't exist. It won't let you delete a customer who still has orders either.",
      "**NoSQL** is the other big group: databases without fixed tables, for very varied data or data that arrives at full speed. There are document (MongoDB), key-value (Redis), graph (Neo4j) and column (Cassandra) ones.",
      "An **operational** database keeps the business running: it charges, books, ships. An **informational** database is for **analysing**: it keeps the history and is updated every so often.",
      "The ones for analysis usually have a **fact table** in the centre (the sales) with its **dimensions** around it (product, store…). If each dimension is a single table, it's a **star** model. If it's split into several, it's a **snowflake**.",
    ],
    diagrama: {
      titulo: "A star model: the sales in the centre",
      pie: 'You read `1 — N` as "one to many": a product appears in **many** sales, and each sale is of **one** product. The word "Lácteos" (dairy) is repeated in every dairy product. In a **snowflake**, `categoria` would move out to its own table.',
    },
    operadoresTitulo: "The words you'll hear in the office",
    operadoresColumnas: ["Concept", "What it is", "Example"],
    operadores: [
      ["The **four guarantees** of a relational database. They are the next four rows.", "That's why banks use relational databases", "ACID"],
      ["An operation with several steps is done **completely or not at all**.", "If the money leaves one account, it reaches the other", "Atomicity"],
      ["Only what meets the **rules** is saved.", "An order with no customer is rejected", "Consistency"],
      ["Two operations at the same time **don't tread on each other**.", "Two people book and each one gets a different seat", "Isolation"],
      ["What's confirmed **isn't lost**, even if the system goes down.", "The power goes out and yesterday's purchase is still there", "Durability"],
      ["The usual in NoSQL: it prefers to answer fast, and the data **ends up** matching.", "A \"like\" that takes a few seconds to show", "BASE"],
      ["**Vertical:** a more powerful server (relational). **Horizontal:** more servers (NoSQL).", "A bigger van or more vans", "Scaling"],
      ["A **saved query** with a name. It doesn't store data: it looks it up every time you open it.", "`ventas_norte`, always up to date", "View"],
      ["A shortcut to **find rows** without reading the whole table. In exchange, it takes up space and each change costs a little more.", "The index at the back of a book", "Index"],
    ],
    erroresTipicos: [
      "Choosing as primary key something that can be **repeated or changed**: a name, a phone number, an email. Better a code of your own.",
      "Running the report on five years of sales against the database that **is charging** the customers.",
      'Thinking that NoSQL is "the modern thing" and replaces relational. They are for different jobs, and many companies use **both**.',
      "Believing that a view is a **copy** of the data, or that it makes the query faster. It only saves you writing it again.",
    ],
  },
  ejercicios: {
    e1: {
      contexto: "A bike shop is moving its customer notebook to a database.",
      enunciado: "These are the first four customers. What would you use as the **primary key**?",
      opciones: [
        ["`codigo`", "It's different in every row, it's never missing and it doesn't change even if the customer moves or gets a new phone. The shop assigns it, so the shop controls it."],
        ["`nombre`", "There are two Ana Ruiz (C-101 and C-103). The database would reject the second one, or you'd end up mixing both people's purchases."],
        ["`telefono`", "Pau and Sara share 600333444. And even if it weren't repeated today, people change their number."],
        ["`nombre` and `ciudad` together", "A key can have several columns, yes. But both Ana Ruiz are from Girona: the pair is repeated too."],
      ],
    },
    e2: {
      contexto: "A coffee distributor keeps its customers in one table and its orders in another. In `pedidos`, `fk_cliente` is a foreign key that points to `pk_cliente`.",
      enunciado: "Four new orders arrive, each on its own. Which one does the database reject **because of the foreign key**?",
      opciones: [
        ["Order 504, customer 4, €60", "Customer 4 isn't in `clientes`. Without this protection the order would go in and nobody would know who to charge."],
        ["Order 504, customer 1, €60", "It's accepted. Bar Lino already has two orders and can have more: what can't be repeated is the **primary** key, not the foreign one."],
        ["Order 504, customer 2, €60", "It's accepted. Hotel Duna hadn't ordered anything yet, but it exists in `clientes`, and that's the only thing checked."],
        ["Order 503, customer 2, €60", "It's rejected too, but for another reason: order 503 already exists and the **primary** key can't be repeated. Customer 2 is fine."],
      ],
    },
    e3: {
      enunciado: "Ana sends €200 to Luis. The bank does it in two steps: take €200 from Ana and add €200 to Luis. Right **between the two steps** the server goes down. When it's back, Ana still has her €200 and Luis hasn't received anything. Which guarantee did its job?",
      opciones: [
        ["Atomicity: both steps go together or neither does", "As the second step was never done, the database undoes the first. Ana will have to send it again, but no money has vanished."],
        ["Durability: what's confirmed isn't lost", "This one protects what was already **confirmed**. Here the transfer was left half done: there was nothing confirmed to keep."],
        ["Isolation: two operations at the same time don't tread on each other", "There's only **one** operation, Ana's. Isolation would be needed if someone else touched the same account at that moment."],
        ["None: the bank has lost the transfer", "It isn't a failure, it's the protection working. The serious thing would be Ana missing €200 and Luis not getting them."],
      ],
    },
    e4: {
      contexto: "On Monday you create the view `ventas_norte`, which shows only the sales in the north area. That day it shows 120. On Tuesday 30 more from that area go into the sales table, and nobody touches the view.",
      enunciado: "On Wednesday, your boss opens `ventas_norte`. How many sales do they see?",
      opciones: [
        ["150: the view looks the data up again every time it's opened", "A view only stores the **question**, not the answer. When it's opened on Wednesday, it searches the table as it is on Wednesday."],
        ["120: the view saved Monday's data", "That would be a **copy** in another table or in an Excel. The view doesn't store any rows."],
        ["30: it only shows what has come in since it was created", "The view doesn't keep track of what you'd already seen. It shows everything that meets the condition: the north area."],
        ["None: it has to be created again when the table changes", "The definition stays saved in the database. You create it once and it always works."],
      ],
    },
    e5: {
      enunciado: "You want the sales by **category name** (Lácteos, Bebidas…) and your company has these four tables. Which model is it and how many tables do you have to join to the sales one?",
      opciones: [
        ["Snowflake, and you have to join three", "The sale knows its product, the product its subcategory and the subcategory its category. You have to follow the whole chain. It's the price of not repeating any text."],
        ["Snowflake, and one is enough: `dim_categoria`", "That is the model, but `tx_ventas` doesn't store the category: only `fk_producto`. There's no direct thread between the two."],
        ["Star, and one is enough: `dim_producto`", "It would be if `dim_producto` had the category name inside. Here it only has `fk_subcategoria`, a number."],
        ["Star, and you have to join three", "Three is right, but in a star each dimension is **a single table**. This one is split into product, subcategory and category."],
      ],
    },
    e6: {
      contexto: "A distributor writes its orders down in a single table. Marketing wants to invite the customers from Tarragona to a trade fair. Bar Lino moved from Reus to Tarragona in March, but in April someone copied the city from an old order.",
      enunciado: "With this table, nobody knows for sure which city Bar Lino is in. Which change stops it **happening again**?",
      opciones: [
        ["A customers table, with one row per customer and their city. In the orders, just the customer's number", "The city is written in a single place, so it can't contradict itself. **What you'd tell Marketing:** for now, call Bar Lino to confirm. And a warning: this way only today's city is kept. If you care about where they were before, you have to store the dates as well."],
        ["One more column in the orders, `ciudad_actual`, so the old one isn't lost", "It would be **another** piece of data repeated in every order. Where there was one city that could be wrong, now there are two."],
        ["One orders table for each city", "Bar Lino would be in the Reus one **and** in the Tarragona one: the same problem, harder to spot. And to add up the sales you'd have to put them all together."],
        ["Go over the table every month and correct the cities that don't match", "It fixes this month's, but the error can come back with the next order. If possible, it's better for the design to **prevent** it."],
      ],
    },
    e7: {
      contexto: "An online shop has a single database. Every day at 12:00 a report on five years of sales is run on it. It takes 20 minutes and, meanwhile, the website is so slow that some customers abandon their purchase halfway. Management looks at that report on Mondays, to decide the week's purchasing.",
      enunciado: "You're asked for a solution. What do you suggest?",
      opciones: [
        ["Copy the data every night to a database just for analysis and run the report there", "You separate the **operational** database from the **informational** one: the website stops suffering and you analyse without fear. The price is that you'll see the data up to yesterday. To decide the week's purchasing, that's plenty."],
        ["Change the shop's database for a NoSQL one, which is faster", "The shop charges customers and updates stock: it needs the ACID guarantees. Besides, the report would still compete with the customers for the same server."],
        ["Delete the sales from more than a year ago", "The report would run faster, but you'd lose the history. Without it you can't compare this Christmas with earlier ones."],
        ["Run the report every hour, so there's less to work out each time", "Each time it adds up all five years again. You'd have the website slow for 20 minutes of **every** hour."],
      ],
    },
    e8: {
      contexto: "A scooter rental company has to store two things:\n• **The payments:** each ride takes money off a customer's balance.\n• **The signals:** 8,000 scooters send their position every second. Each model sends different data, and the models change every few months.",
      enunciado: "The technical lead wants your opinion. Where would you store each thing?",
      opciones: [
        ["The payments in a relational database and the signals in a NoSQL one", "With money nothing can fail to add up: ACID. There are huge numbers of signals and each brings its own data: a flexible schema and more servers when needed. If one position is lost, another arrives a second later."],
        ["Everything in a NoSQL database, which copes with more volume", 'The volume is in the signals, not in the payments. With data that "ends up matching", a customer could spend the same balance twice.'],
        ["Everything in a relational database, which is safer", "For the payments, perfect. But it's 8,000 rows per second, and you'd have to change the table's columns with each new model."],
        ["The payments in a NoSQL one and the signals in a relational one", "Exactly the wrong way round: the money is left without strict guarantees, and the data that changes shape, in rigid tables."],
      ],
    },
    e9: {
      contexto: 'A chain of gyms stores one row per member. When someone changes plan, the new plan is written **over** the old one. The director asks: "How many members went from Básico to Premium in March 2025?".',
      enunciado: "This is part of the table. What do you answer?",
      opciones: [
        ["That you can't tell from this table. From now on, each change should be saved as a new row, with its date", 'The operational database only knows the **present**. To count changes you need the history, and that\'s what an informational database keeps. Saying "we can\'t know, and this is what we need" is a good analyst\'s answer.'],
        ["One: S-01, who is Premium and has a date in March", "That date is the **joining** one. S-01 signed up in March, and we don't know whether they started on Premium or changed later."],
        ["Two: S-02 and S-04, who were already members before March and are Premium today", "They are Premium today, but maybe they were from day one or changed in June. The table doesn't say."],
        ["Three: everyone who has the Premium plan now", "That answers another question: how many Premium there are **now**. It doesn't say which plan they came from or when they changed."],
      ],
    },
    e10: {
      contexto: 'There is **one** ticket left for a concert. Marta and Joan press "Buy" at the same instant, and both get the confirmation. The technician looks at the log: both purchases read "1 left" at the same time, and neither knew the other was under way.',
      enunciado: "Management wants to know what went wrong before opening sales for the next concert. Which guarantee was missing?",
      opciones: [
        ["Isolation: the two purchases trod on each other. The second had to wait for the first", 'With isolation, Joan would have read "0 left" and a "sorry". **What you\'d tell management:** don\'t open sales until you\'ve tested many purchases at once, because the more people come in, the more it will happen.'],
        ["Atomicity: one of the purchases was left half done", "Both were done **completely**: payment and confirmation. That's exactly the problem."],
        ["Durability: the system lost the first purchase", "Nothing has been lost: both are still saved. There's one too many, not one missing."],
        ["Referential integrity: the ticket didn't exist", "The ticket existed. That rule makes sure you don't point to something that **doesn't exist**, not that two people don't buy the same thing at once."],
      ],
    },
    e11: {
      contexto: "An insurance company has a table with 12 million customers and 30 columns. The phone support team looks each customer up by their **email**, and the screen takes 40 seconds. The table gets new entries and changes all day.",
      enunciado: "What do you suggest to make the search fast?",
      opciones: [
        ["Create an index on the email column", "Right now the database reads all 12 million rows to find one. With the index it goes straight to it. The cost is small: some space and a little more work for each new entry."],
        ["Create an index on each of the 30 columns, just in case", "The email would be fast, but each new entry would have to update **30** indexes. In a table that changes all day, you fix the searches and ruin the new entries."],
        ["Create a view with the search by email", "The view stores the question, not a shortcut. Inside, the database would still read all 12 million rows."],
        ["Use the email as the primary key instead of the customer number", "The search would be fast, but some families share an email and people change it. When they do, their policies and claims would have to be corrected too."],
      ],
    },
    e12: {
      contexto: "A supermarket is setting up a database for its reports:\n• 800 million sales\n• 20,000 products, each with its brand and its category\n• 60 store managers who will open the dashboards every morning, almost always by category\n• Once or twice a year the name of some category changes",
      enunciado: "The team can't agree on how to organise the tables. What do you recommend?",
      opciones: [
        ["Star: the sales in the centre and a single products table, with the brand and the category inside", "The 60 managers join **one** table and that's it: it's fast and easy to understand. Some text is repeated, but only in 20,000 rows: almost nothing next to 800 million. And changing a name once a year is easy to live with."],
        ["Snowflake: brand and category in separate tables, to save space", "What takes up space is the 800 million sales, and that doesn't change. You'd save on the small table and, in exchange, each dashboard would join more tables every morning. It pays off when the **dimensions** are huge or change a lot."],
        ["A single table, with the name, the brand and the category written in each sale", "You wouldn't have to join anything, but you'd repeat that text **800 million** times. And changing a category would mean touching millions of rows."],
        ["None: let the dashboards read straight from the tills' database", "Sixty people asking for summaries while customers are paying: queues at the tills. Reports go in an **informational** database, kept apart."],
      ],
    },
  },
  chuleta: {
    bullets: [
      "**Table** = rows (records) + columns (attributes). Each piece of data, written only once: **normalising**.",
      "**PK**: identifies the row; never repeated, never missing. **FK**: points to another table's PK and won't let you point to something that doesn't exist.",
      "**ACID**: **A**tomicity (all or nothing) · **C**onsistency (meets the rules) · **I**solation (they don't tread on each other) · **D**urability (it isn't lost).",
      "**Relational**: fixed schema and strict guarantees (money, orders). **NoSQL**: flexible schema and lots of volume (sensors, social media).",
      "**Operational**: the business running, keeps the **present**. **Informational**: for analysis, keeps the **history**.",
      "**Star**: each dimension, one table; fast, repeats text. **Snowflake**: split dimensions; no repeats, but more to join.",
      "**View**: a query with a name, always up to date. It doesn't store data or speed anything up.",
      "**Index**: finds rows faster. Put it where you **search**, not on every column.",
    ],
  },
  test: [
    {
      pregunta: "Which of these sentences about the primary key is **true**?",
      opciones: ["It can be made of two columns together", "A table can have several primary keys", "It can be left empty if the value isn't known yet", "It can be repeated, as long as another column is different"],
      explicacion: "There's **one** primary key per table, but it can have several columns: for example, the order number and the product number. Then what isn't repeated is the pair. And it can never be empty.",
    },
    {
      pregunta: 'You pay for a train ticket and see "Purchase confirmed". A second later the power goes out in the data centre. When it\'s back, your ticket **is still there**. Which guarantee is it?',
      opciones: ["Durability", "Atomicity", "Isolation", "Consistency"],
      explicacion: "The purchase was already **confirmed**, and what's confirmed isn't lost. If the power had gone out halfway through the purchase, atomicity would act: it would be undone completely.",
    },
    {
      pregunta: "A pharmacy has an operational database and an informational one. Which question would you ask the **informational** one?",
      opciones: ["How have sales of flu remedies changed over the last five winters?", "Are there any boxes of this syrup left right now?", "Has the receipt I'm closing been paid yet?", "Which customer picked up their order a minute ago?"],
      explicacion: "It needs **history** and a lot of adding up. The other three are about this moment: the operational one answers them, as it's up to the second. The informational one is updated every so often.",
    },
    {
      pregunta: "A website sells all sorts: a phone has 40 features and a T-shirt, 5. New features appear every week. What does it gain by storing the product sheets in a **document** database (NoSQL)?",
      opciones: ["Each sheet can have its own fields, without changing any table first", "The sheets can be joined to the orders more easily", "The database checks that no sheet has a missing value", "No servers are needed"],
      explicacion: "It's the **flexible schema**. In a table, the T-shirt would have 35 empty columns. The next two advantages, joining data and enforcing the rules, are the strong point of **relational** ones.",
    },
    {
      pregunta: "Your company moves its reports from a snowflake to a **star**. What does it accept in exchange for simpler, faster queries?",
      opciones: ["Some text being repeated in the dimensions", "Having to join more tables in each query", "Losing the old sales", "The sales no longer having foreign keys"],
      explicacion: 'In the star, "Lácteos" is written in every dairy product. It takes a bit more space, and changing that name touches several rows. Joining more tables is exactly what happens in the **snowflake**.',
    },
  ],
};
