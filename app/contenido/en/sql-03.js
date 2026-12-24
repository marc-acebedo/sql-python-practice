// SQL 3 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-03.js.
export default {
  paraQue: "A report reads better when it's **sorted** and has **clear column names**, and often you only care about the first few: the 5 most expensive products or the last 3 orders. That's what `ORDER BY`, `AS` and `LIMIT` are for. And `DISTINCT` removes repeated rows: for example, to see the list of countries without repeats.",
  explicacion: {
    bullets: [
      "`ORDER BY columna` **sorts** the result. By default, from lowest to highest (`ASC`); with `DESC`, from highest to lowest.",
      "You can sort by **several columns**: `ORDER BY country, contact_name` sorts by country and, within each country, by name.",
      'With `LIMIT n` you keep the **first n rows**. Together with `ORDER BY … DESC` it gives the "top n".',
      "`AS` gives an **alias** (another name) to a column in the result: `company_name AS compania`.",
      "If the alias has spaces, it goes in **double quotes**: `AS \"Nombre completo\"`. Also if you want to keep the capitals: without quotes, `AS Total` comes out as `total`.",
      "`SELECT DISTINCT` removes the **repeated rows** from the result.",
      "The order of the clauses is fixed: `SELECT … FROM … WHERE … ORDER BY … LIMIT`.",
    ],
    sintaxis: ["The columns (with `DISTINCT`, no repeats) and their alias with `AS`.", "The table.", "How it's sorted: `ASC` (by default) or `DESC`. You can use the alias.", "How many rows you want at most. Always at the end."],
    operadoresTitulo: "The new pieces",
    operadoresColumnas: ["Piece", "What it does"],
    operadores: ["sorts from lowest to highest (A→Z, 1→9, oldest dates first)", "sorts from highest to lowest", "sorts by `a` and, if they tie, by `b`", "keeps the first n rows", "changes the name of the column in the result", "removes the repeated rows"],
    ejemplos: [
      {
        titulo: "The cast sorted by salary",
        comentarios: [
          "`SELECT …`: the actor's id, the film's id and the salary.",
          "`FROM reparto`: the table with the salary for each part.",
          "`ORDER BY sueldo DESC`: the highest salary first (Iriarte in El paso del norte, 1.9 million).",
        ],
        minireto: { pregunta: "Add `LIMIT 1` at the end. Which row do you think will be left?", respuesta: "Only the one with the highest salary: actor 1 (Bruno Iriarte), film 12 (El paso del norte), 1,900,000. With `ORDER BY … DESC LIMIT 1` you get the maximum with its whole row." },
      },
      {
        titulo: "Customers in Spain for the CRM",
        comentarios: [
          "`company_name AS compania`: the column comes out in the result with the name `compania`.",
          "`WHERE country = 'Spain'`: only the customers in Spain (Northwind is in English).",
          "`ORDER BY contact_name`: in alphabetical order of the contact. Without `ORDER BY`, the order isn't guaranteed.",
        ],
        minireto: { pregunta: "Change the first line to `SELECT DISTINCT city AS ciudad` (remove the other two columns and the `ORDER BY`). How many rows will come out?", respuesta: "3: Barcelona, Madrid and Sevilla. There are 5 customers in Spain, but 3 are in Madrid and `DISTINCT` leaves each city just once." },
      },
    ],
    erroresTipicos: [
      "Putting `ORDER BY` before the `WHERE`: the order of the clauses is fixed and it gives a syntax error.",
      'Forgetting `DESC` when you want "the most expensive": without it you get the cheapest.',
      'Using `LIMIT` without `ORDER BY`: you keep any old rows, not "the first" of anything.',
      "Giving an alias with spaces and no double quotes: `AS Nombre completo` gives an error. It's `AS \"Nombre completo\"`.",
      "Thinking that `DISTINCT` only affects the first column: it removes **whole** repeated rows.",
    ],
  },
  videos: [
    { duracion: "3 min chapter (starts at 47:41)", nota: "It uses MySQL: `LIMIT` and `AS` are written the same as in PostgreSQL." },
    { nota: "The `ORDER BY` part is in the second half. We'll see `GROUP BY` in topic 7." },
  ],
  ejercicios: {
    e1: {
      enunciado: "Look at the `peliculas` table. Which film comes out **first** with this query?",
      opciones: [
        ["Hotel Invierno", "It's the one from 2024, the highest year. With `DESC` the order goes from highest to lowest."],
        ["Cartas a Lisboa", "Cartas a Lisboa (1998) is the oldest: it would come first with `ASC` (or with nothing), not with `DESC`."],
        ["Memoria prestada", "Memoria prestada is from 2011. `ORDER BY` doesn't leave the rows in the table's order: it sorts them by year."],
        ["An error, because anio_estreno isn't in the SELECT", "You can sort by a column even if you don't show it. The query is correct."],
      ],
    },
    e2: {
      enunciado: "Look at the `peliculas` table. How many rows does this query return?",
      opciones: [
        [null, "Olivia Serra, Helena Prats, Samuel Ibarra and Marta Kessler. Serra appears 5 times in the table, but `DISTINCT` leaves her just once."],
        [null, "There are 8 films, but `DISTINCT` removes the repeated directors."],
        [null, "5 is the number of Serra's films. The query returns distinct directors."],
        [null, "`DISTINCT` doesn't keep just one: it leaves **each** distinct value once."],
      ],
    },
    e3: {
      enunciado: "Complete the query to see the title and the year of the films, **from newest to oldest**.",
      pistas: ["The first gap is the clause that sorts (it's two words).", "From newest to oldest is from the highest year to the lowest."],
      explicacion: ["The two columns.", "The films table.", "`DESC` sorts from highest to lowest: Hotel Invierno (2024) first, Cartas a Lisboa (1998) last."],
      errores: ["Writing just `ORDER` or `SORT BY`: in SQL it's the two words `ORDER BY`."],
    },
    e4: {
      enunciado: "Get the **title** (`titulo`) and the **release year** (`anio_estreno`) of all the films, **from oldest to newest**.",
      pistas: ["You need `ORDER BY` with the year column.", "From oldest to newest is from lowest to highest: it's the default order (`ASC`)."],
      explicacion: ["The two columns.", "The table.", "Without `DESC` it sorts from lowest to highest. Writing `ASC` works too."],
      errores: ["Putting `DESC`: it would come out the other way round."],
    },
    e5: {
      enunciado: "Get the list of **genres** (`genero`) in the `peliculas` table, **without repeating** any.",
      pistas: ["You only need one column.", "The word that removes repeats goes right after `SELECT`."],
      explicacion: ["Each genre comes out just once (Ciencia Ficción is in the table 2 times).", "You get 7 genres."],
      errores: ["Writing `DISTINCT` after the column (`SELECT genero DISTINCT`): it goes before."],
    },
    e6: {
      enunciado: "In Northwind, get the **name** (`product_name`) and the **price** (`unit_price`) of the **5 most expensive products**, from most to least expensive.",
      pistas: ["First sort all the products by price, from highest to lowest.", "Then keep the first 5 rows with `LIMIT`."],
      explicacion: ["Name and price.", "The products table (77).", "From most to least expensive…", "…and only the first 5. The most expensive is Côte de Blaye (263.5)."],
      errores: ["Forgetting `DESC`: you'd get the 5 cheapest.", "Putting `LIMIT` before `ORDER BY`: `LIMIT` always goes at the end."],
    },
    e7: {
      enunciado: "A buyer is travelling to the **United States** and wants a contact list of the suppliers there (`suppliers`, with `country` equal to `USA`). Get three columns called **proveedor**, **contacto** and **ciudad** (they come from `company_name`, `contact_name` and `city`), sorted by the **contact's name**.",
      pistas: ["Each column has its alias with `AS`. First you filter the country and then you sort.", "`WHERE country = 'USA'` and then `ORDER BY contact_name`."],
      explicacion: ["Each column, with a name that makes sense in the contact list.", "The suppliers table.", "Only the ones in the United States (4).", "In alphabetical order of the contact: Cheryl Saylor first. `ORDER BY contacto`, using the alias, works too."],
      errores: ["Writing `'Estados Unidos'`: in Northwind the countries are in English.", "Sorting by `company_name`: the list is searched by person, not by company."],
    },
    e8: {
      enunciado: "Get the **cities** of the customers in **Brazil** (`Brazil`), **without repeats** and **in alphabetical order**.",
      pistas: ["Combine `DISTINCT`, `WHERE` and `ORDER BY`.", null],
      explicacion: ["Each city once: there are 9 customers, but Sao Paulo has 4 and Rio de Janeiro, 3.", "The customers table.", "Only Brazil.", "From A to Z: Campinas, Resende, Rio de Janeiro and Sao Paulo. You get 4 cities."],
      errores: ["Forgetting `DISTINCT`: you get 9 rows, with Sao Paulo four times."],
    },
    e9: {
      enunciado: "This query wants Olivia Serra's films sorted by year, but it gives an error. Fix it.",
      pistas: ["The lines are written correctly: the problem is where each one is.", "The order is `SELECT … FROM … WHERE … ORDER BY`."],
      explicacion: ["The same.", "The same.", "The filter goes **before** sorting…", "…and the sorting, after. You get Serra's 5, from Memoria prestada (2011) to Hotel Invierno (2024)."],
      errores: ["Thinking that the order of the clauses doesn't matter: in SQL it's always the same."],
    },
    e10: {
      enunciado: "Sales wants the **3 most expensive products**, but this query returns the 3 cheapest. Fix it.",
      pistas: ["Run it: in what order do the prices come out?", "With nothing added, `ORDER BY` goes from lowest to highest."],
      explicacion: ["The same.", "The same.", "With `DESC` the most expensive goes first…", "…and `LIMIT 3` keeps the 3 most expensive: Côte de Blaye, Thüringer Rostbratwurst and Mishi Kobe Niku."],
      errores: ["Changing `LIMIT 3` to something else: the problem was the order, not the limit."],
    },
    e11: {
      contexto: "Logistics wants to review the most expensive shipments: the **5** orders with the highest shipping cost (`freight`).",
      enunciado: "Get the **order id**, the **shipping country** and the **freight** of those 5 orders, from most to least expensive.",
      pistas: ["Look in the tables panel for the name of the shipping country column in `orders`.", "Sort by `freight` from highest to lowest and keep 5."],
      explicacion: ["Order, shipping country and shipping cost.", "The orders table.", "From the most to the least expensive shipment.", "The top 5. The most expensive is order 10540 (1007.64)."],
      errores: ["Using `country`: in `orders` the column is `ship_country`."],
    },
    e12: {
      contexto: "Marketing is preparing a campaign in **France and Spain** and wants to load the customers into the CRM. The format asks for three columns called **compania**, **ciudad** and **pais**, sorted by country, then by city and, if they match, by company.",
      enunciado: "Write the query on `customers` (columns `company_name`, `city` and `country`).",
      pistas: ["For the two countries, use `IN ('France', 'Spain')`.", "Sort by three columns separated by commas: country, city and company."],
      explicacion: ["The three columns with the CRM's names.", "The customers table.", "Only France and Spain (16 customers).", "First France and then Spain; within each country, by city; and in the cities with several customers (Nantes, Paris, Madrid), by company."],
      errores: ["Sorting only by country and city: Nantes, Paris and Madrid have 2 or 3 customers each and their order would be left to chance.", "Writing the countries in Spanish: you get 0 rows."],
    },
  },
  chuleta: {
    bullets: [
      "`ORDER BY col` sorts from lowest to highest (`ASC`); `ORDER BY col DESC`, from highest to lowest.",
      "`ORDER BY a, b`: by `a` and, if they tie, by `b`.",
      "`LIMIT n`: the first n rows. With `ORDER BY … DESC` = top n.",
      "`col AS alias`: another name in the result. With spaces or capitals: `AS \"Nombre completo\"`.",
      "`SELECT DISTINCT`: removes the repeated rows.",
      "Fixed order: `SELECT · FROM · WHERE · ORDER BY · LIMIT`.",
    ],
  },
  test: [
    { pregunta: "If you write `ORDER BY precio` without `ASC` or `DESC`, how is it sorted?", opciones: ["From lowest to highest", "From highest to lowest", "In the table's order", "It gives an error"], explicacion: "The default order is `ASC`, from lowest to highest. For the opposite you have to write `DESC`." },
    { pregunta: "Which query returns the **3 most recent films**?", explicacion: "First you sort from the highest year to the lowest and then `LIMIT 3`. Without `DESC` you get the 3 oldest; `LIMIT` before `ORDER BY` gives an error, and `TOP` doesn't exist in PostgreSQL." },
    { pregunta: "What is `DISTINCT` for?", opciones: ["Removing the repeated rows from the result", "Sorting without repeats", "Counting rows", "Changing the name of a column"], explicacion: "`SELECT DISTINCT` leaves each distinct row just once. Sorting is `ORDER BY`, counting is `COUNT` and renaming is `AS`." },
    { pregunta: "Which of these aliases gives an **error**?", opciones: ["contact_name AS Nombre completo", "contact_name AS nombre", "contact_name AS \"Nombre completo\"", "contact_name nombre"], explicacion: "An alias with spaces needs double quotes. `AS` is optional (`contact_name nombre` works too), but it's clearer to include it." },
    { pregunta: "Look at the `peliculas` table. What does this query return?", opciones: ["Cartas a Lisboa and Un verano en Cadaqués", "Hotel Invierno and La trinchera blanca", "Cartas a Lisboa and Memoria prestada", "All 8 films, sorted"], explicacion: "Without `DESC` it sorts from the lowest year to the highest: Cartas a Lisboa (1998) and Un verano en Cadaqués (2009) are the first two." },
  ],
};
