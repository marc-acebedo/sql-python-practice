// SQL 4 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-04.js.
export default {
  paraQue: "At work you filter by less exact conditions: the customers whose job title **contains** a word, the products **between** two prices or the orders that **haven't been shipped yet** (empty shipping date). To search inside text you use `LIKE`; for ranges, `BETWEEN`; and for empty values, `IS NULL`.",
  explicacion: {
    bullets: [
      "`LIKE` compares with a **pattern**: `%` means \"any text, even none\". `'C%'` = starts with C; `'%Manager%'` = contains Manager.",
      "`NOT LIKE` is the opposite: the rows that **don't** match the pattern.",
      "`LIKE` is case-sensitive: `'%owner%'` doesn't find \"Owner\". That's why you use `UPPER(columna) LIKE '%OWNER%'`.",
      '`BETWEEN a AND b` is "between a and b", **both ends included**. It works with numbers and dates.',
      "`NULL` is an **empty or unknown** value. You don't compare it with `=`: you ask with `IS NULL` or `IS NOT NULL`.",
      "`UPPER(texto)` turns text into capitals.",
      "`CONCAT(a, ' ', b)` joins several texts into one. So does the `||` operator: `first_name || ' ' || last_name`. They only differ with empty values: if one piece is `NULL`, `CONCAT` skips it and with `||` the whole result is `NULL`.",
    ],
    sintaxis: ["Joins first and last name with a space in between.", "The table.", "Pattern: the job title contains SALES, in capitals or lower case.", "And the region isn't empty."],
    operadoresTitulo: "New operators and functions",
    operadores: ["starts with C", 'contains "er" anywhere', "doesn't match the pattern", "between a and b, **included**", "is empty", "isn't empty", "text in capitals", "joins texts"],
    ejemplos: [
      {
        titulo: "Contacts who own their company",
        comentarios: [
          '`UPPER(contact_title)`: turns the job title into capitals ("Owner" → "OWNER").',
          "`LIKE '%OWNER%'`: keeps the job titles that contain OWNER in any position.",
          'You get 18 customers: the ones that say "Owner" and one that says "Owner/Marketing Assistant".',
        ],
        minireto: { pregunta: "Change `LIKE` to `NOT LIKE`. There are 91 customers: how many rows will come out?", respuesta: "73 (91 − 18): all the ones who aren't owners." },
      },
      {
        titulo: "Example: orders that haven't been shipped yet",
        comentarios: ["`shipped_date` is the shipping date. If the order hasn't left, it's empty (`NULL`).", '`IS NULL` asks "is it empty?". In the table, empty values show as NULL.', "You get 21 orders, all from April and May 1998."],
        minireto: { pregunta: "Change `IS NULL` to `= NULL`. What do you think will happen?", respuesta: "There's no error, but you get 0 rows: comparing something with NULL using `=` is never true. For empty values, always `IS NULL`." },
      },
    ],
    erroresTipicos: [
      "Forgetting the `%`: `LIKE 'Manager'` only finds the exact text \"Manager\".",
      "Writing the pattern with different capitals: `LIKE '%manager%'` doesn't find \"Sales Manager\". Use `UPPER(…)` with the pattern in capitals.",
      "Writing `= NULL` instead of `IS NULL`: there's no error, but you get 0 rows.",
      "Forgetting that `BETWEEN` includes both ends: `BETWEEN 10 AND 20` includes 10 and 20.",
      "Writing dates without quotes: `BETWEEN 1997-07-01 AND …` is a subtraction. They go as text: `'1997-07-01'`.",
    ],
  },
  videos: [
    { duracion: "12 min chapter (starts at 21:47)", nota: "It uses MySQL. The `LIKE` part with `%` is at the end of the chapter. In MySQL `LIKE` isn't case-sensitive; in PostgreSQL it is." },
    { duracion: "11 min chapter (starts at 1:15:10)", nota: "`UPPER` and `CONCAT` work the same in PostgreSQL. Some of the other functions in the video are MySQL only." },
  ],
  ejercicios: {
    e1: {
      enunciado: "Look at the `peliculas` table. What does this query return?",
      opciones: [
        ["El paso del norte and El último tren nocturno", "`'El%'` = starts with \"El\" and then anything."],
        ['No rows, because no film is called "El"', 'Without `%` it would look for the exact text "El". The `%` allows any text to follow.'],
        ["El paso del norte, El último tren nocturno and Hotel Invierno", "Hotel Invierno contains \"el\", but it doesn't start with \"El\". For \"contains\" the pattern would be `'%el%'`."],
        ["All the films", 'The pattern only lets through the titles that start with "El".'],
      ],
    },
    e2: {
      enunciado: "Look at the `employees` table: some employees have no region. How many rows does this query return?",
      opciones: [
        [null, "Comparing with `= NULL` is never true, not even when the region is empty. For empty values you use `IS NULL`."],
        [null, "There are 4 employees with no region, but they'd come out with `IS NULL`, not with `= NULL`."],
        [null, "5 is the number of those who do have a region (WA)."],
        ["An error", "There's no error: the query runs, but it returns no rows."],
      ],
    },
    e3: {
      enunciado: "Complete the query to get the products with a price **between 50 and 100** (included).",
      pistas: ["It's the operator that filters by a range.", "You write `BETWEEN valor1 AND valor2`."],
      explicacion: ["Name and price.", "The products table.", "Between 50 and 100, both included. It's the same as `unit_price >= 50 AND unit_price <= 100`. You get 5."],
      errores: ["Writing `BETWEEN 50, 100`: between the two values goes `AND`, not a comma."],
    },
    e4: {
      enunciado: "Get the **name** (`product_name`) of the products whose name **starts with C**.",
      pistas: ["Use `LIKE` with a pattern.", "\"Starts with C\" is `'C%'`: the C and then anything."],
      explicacion: ["Just the name.", "The products table.", "Starts with a capital C. You get 9: Camembert Pierrot, Carnarvon Tigers, Chai…"],
      errores: ["Writing `'%C%'`: that is \"contains a C\" and you get many more.", "Writing `'c%'` in lower case: `LIKE` is case-sensitive and you wouldn't get any."],
    },
    e5: {
      enunciado: "Get the **order id**, the **customer id** and the **order date** of the orders that **haven't been shipped yet** (their `shipped_date` is empty).",
      pistas: ["An empty value is `NULL`.", "To ask whether it's empty `=` won't do: you use `IS NULL`."],
      explicacion: ["The three columns.", "The orders table.", "Only the ones with no shipping date: 21 orders."],
      errores: ["Writing `shipped_date = NULL`: you get 0 rows."],
    },
    e6: {
      enunciado: 'There\'s an offer on reinforced cardboard boxes for **bottles**. Get the **name** and the **format** (`product_name`, `quantity_per_unit`) of the products whose format **contains the word "bottles"**, however it\'s written.',
      pistas: ['"Contains" is a pattern with `%` before and after.', "So as not to depend on capitals, turn the format into capitals with `UPPER()` and look for `'%BOTTLES%'`."],
      explicacion: ["The product and its format.", "The catalogue.", 'The format in capitals contains BOTTLES. You get 11 products, such as Chang ("24 - 12 oz bottles").'],
      errores: ["`UPPER(quantity_per_unit) LIKE '%bottles%'`: the text is already in capitals, so the pattern has to be too.", "`LIKE 'bottles'` without `%`: it would only find a format that was exactly \"bottles\"."],
    },
    e7: {
      enunciado: "For each employee get their **full name in a single column** (first name, a space and last name) and their **job title** (`title`).",
      pistas: ["The first name is in `first_name` and the last name in `last_name`.", "Join them with `CONCAT(first_name, ' ', last_name)`: the `' '` in the middle is the space."],
      explicacion: ['Joins first name, space and last name: "Nancy Davolio". The alias gives the column a name.', "The job title.", "The 9 employees."],
      errores: ['Forgetting the space: `CONCAT(first_name, last_name)` gives "NancyDavolio".', "Another equally good way: `first_name || ' ' || last_name`."],
    },
    e8: {
      enunciado: "Get the **id** and the **date** of the orders placed in **July 1997** (from the 1st to the 31st, included).",
      pistas: ["Use `BETWEEN` with two dates.", "Dates go in single quotes and in year-month-day format: `'1997-07-01'`."],
      explicacion: ["The id and the date.", "The orders table.", "From 1 to 31 July, both included. You get 33 orders."],
      errores: ["Writing the date the way it's written in Spain (`'01/07/1997'`): always use year-month-day.", "Writing the dates without quotes: PostgreSQL reads them as a subtraction (1997 − 7 − 1)."],
    },
    e9: {
      enunciado: "We want the customers **with no region** (the `region` column is empty). The query gives no error, but it returns 0 rows. Fix it.",
      pistas: ["The problem is how it asks about an empty value.", "`NULL` isn't compared with `=`."],
      explicacion: ["The same.", "The same.", "With `IS NULL` you get the 60 customers with no region."],
      errores: ["Writing `region = ''`: an empty text isn't the same as `NULL`, and you get 0 rows."],
    },
    e10: {
      enunciado: 'A chain of shops asks about the **sauces** in the catalogue. The query looks for the products with "sauce" in the name, but it returns 0 rows. Fix it.',
      pistas: ["Look at how the names are written in the table (open the tables panel).", "`LIKE` is case-sensitive. Either you write the pattern the same as in the table, or you compare everything in capitals."],
      explicacion: ["The same.", "The same.", "Everything in capitals: it works however the name is written. `LIKE '%Sauce%'` works too. You get 2: Northwoods Cranberry Sauce and Louisiana Fiery Hot Pepper Sauce."],
      errores: ["Writing `UPPER(product_name) LIKE '%sauce%'`: a lower-case pattern will never match text in capitals."],
    },
    e11: {
      contexto: "Purchasing wants to renegotiate prices with the suppliers in **France, Germany and Italy** (`France`, `Germany`, `Italy`). If the contact is a salesperson, they can't decide the price. That's why Purchasing wants to start with the contacts who are **not** in sales.",
      enunciado: 'From `suppliers`, get the columns **empresa**, **contacto**, **cargo** and **pais** (from `company_name`, `contact_name`, `contact_title` and `country`) of the suppliers in those three countries whose job title **doesn\'t contain "sales"**, however it\'s written. Sort them by country and, within each country, by contact.',
      pistas: ["There are two conditions: the job title must **not** contain SALES and the country must be one of the three.", "`UPPER(contact_title) NOT LIKE '%SALES%' AND country IN ('France', 'Germany', 'Italy')`, and then `ORDER BY country, contact_name`."],
      explicacion: ["The four columns, with their names in Spanish.", "The suppliers table.", "The ones who aren't in sales…", "…in those three countries.", "You get **3** out of 8: Martin Bein and Sven Petersen (Germany) and Giovanni Giudici (Italy). In France all three contacts are in sales: there you'll have to ask for someone else."],
      errores: ["Using `OR` between the two conditions: you'd also get the salespeople in those countries and the non-salespeople from all over the world.", "Writing the countries in Spanish: you get 0 rows."],
    },
    e12: {
      contexto: "Customer service wants to call the customers with **unshipped** orders whose deadline (`required_date`) is **before 1 June 1998**: they are the ones most at risk of arriving late.",
      enunciado: "Get the **order id**, the **customer id** and the **deadline** of those orders.",
      pistas: ["Two conditions: that it hasn't been shipped and that the deadline is before a date.", null],
      explicacion: ["Order, customer and deadline.", "The orders table.", "That it hasn't been shipped yet…", "…and that the deadline is before 1 June. You get 10 orders."],
      errores: ["Using `<= '1998-06-01'`: the task says \"before\", so 1 June doesn't count. You'd get 11 orders: 11068 slips in, as it's due on exactly that day.", "Forgetting `IS NULL`: you'd also get all the orders already shipped."],
    },
  },
  chuleta: {
    bullets: [
      "`LIKE 'C%'` starts with C · `LIKE '%er%'` contains \"er\" · `%` = any text.",
      "`NOT LIKE`: doesn't match the pattern. `LIKE` is case-sensitive.",
      "Without depending on capitals: `UPPER(col) LIKE '%OWNER%'`.",
      "`BETWEEN a AND b`: between a and b, **included**. With dates too: `'1997-07-01'`.",
      "`IS NULL` / `IS NOT NULL` for empty values. Never `= NULL`.",
      "`CONCAT(a, ' ', b)` or `a || ' ' || b` to join texts. If something is `NULL`, `||` gives `NULL`; `CONCAT` skips it.",
    ],
  },
  test: [
    { pregunta: "Which names does `WHERE nombre LIKE '%son'` find?", opciones: ['The ones ending in "son"', 'The ones starting with "son"', 'The ones that are exactly "son"', 'The ones containing "son" anywhere'], explicacion: 'The `%` goes first: any text and then "son" at the end. For "contains" you\'d need `%` on both sides.' },
    { pregunta: "How do you look for the orders **with no shipping date**?", explicacion: "Empty values are `NULL` and you ask about them with `IS NULL`. With `= NULL` no rows come out." },
    { pregunta: "Does a product priced at exactly 20 get through `WHERE unit_price BETWEEN 10 AND 20`?", opciones: ["Yes: BETWEEN includes both ends", "No: only the ones below 20 get through", "Only if you write BETWEEN 10 AND 20.0", "It depends on the database"], explicacion: "`BETWEEN 10 AND 20` is equivalent to `>= 10 AND <= 20`." },
    { pregunta: "What is `UPPER(city)` for in `WHERE UPPER(city) LIKE '%BERLIN%'`?", opciones: ['To find "Berlin" whether it\'s written in capitals or lower case', "To make the result come out in capitals", "Because LIKE only works with capitals", "To remove the spaces"], explicacion: "`LIKE` is case-sensitive. By turning the city into capitals and searching in capitals, it doesn't matter how it was written. The result doesn't change: `UPPER` is only in the `WHERE`." },
    { pregunta: "Look at the `actor` table. How many rows does this query return?", explicacion: 'Only Renzo Alfieri: "Alfieri" contains "Al" with a capital A. Malena, Montalbán, Salvatierra and Valadares have "al" in lower case, and `LIKE` is case-sensitive.' },
  ],
};
