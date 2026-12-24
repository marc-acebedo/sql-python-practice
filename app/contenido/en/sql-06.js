// SQL 6 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-06.js.
export default {
  paraQue: '"How many orders arrived late?", "how long does a shipment take on average?", "how much has this customer spent?". They are the first questions in any report, and you don\'t answer them with a list of rows but with **a number**. Aggregate functions sum up many rows in a single value: a total, an average, a maximum.',
  explicacion: {
    bullets: [
      "An **aggregate function** takes many rows and returns **a single value**: `COUNT(*)` on `orders` → `830`.",
      "**COUNT** counts: `COUNT(*)` and `COUNT(1)` count **rows** (both do the same). `COUNT(columna)` only counts the values that **aren't null**.",
      "`COUNT(DISTINCT columna)` counts the **distinct** values: 830 orders, but only 89 distinct customers.",
      "**SUM** adds up, **AVG** gives the average, **MIN** the lowest and **MAX** the highest. `MIN` and `MAX` also work with dates and text.",
      "**Nulls are ignored**: `AVG(shipped_date - order_date)` averages only the orders that have already been shipped.",
      "The **`WHERE` goes first**: the rows are chosen first and then summed up. `COUNT(*) … WHERE shipped_date > required_date` counts only the late ones.",
      "You can put a calculation inside the function (`AVG(shipped_date - order_date)`) and several functions in the same `SELECT`.",
      "Without `GROUP BY` (topic 7), the `SELECT` can **only** have aggregate functions: `SELECT customer_id, COUNT(*)` gives an error.",
    ],
    sintaxis: ["How many rows are left.", "The average of a calculation, rounded to 2 decimals.", "The table.", "Optional: filters the rows BEFORE summing them up."],
    operadoresTitulo: "Aggregate functions",
    operadoresColumnas: ["Function", "What it returns"],
    operadores: ["the number of rows", "how many non-null values the column has", "how many distinct values there are", "the sum of all the values", "the average (the mean)", "the lowest value (or the oldest date)", "the highest value (or the most recent date)"],
    ejemplos: [
      {
        titulo: "Summing up the Empleados table",
        comentarios: ["`COUNT(1)`: counts the rows → 8 employees.", "`AVG(Edad)`: the average of the 8 ages → 45.", "`MIN` and `MAX`: the lowest age (26) and the highest (64).", "The 8 rows are summed up in **a single one**, with 4 columns."],
        minireto: { pregunta: "Add `WHERE Posición = 'Ventas'` at the end. How many employees are left and what is their average age?", respuesta: "3 people in Ventas (Iván, Esteban and Pilar), with an average of 52 years. The `WHERE` chooses the rows and then only those are summed up." },
      },
      {
        titulo: "Three ways of counting",
        comentarios: ["`COUNT(*)`: every row in `orders` → 830 orders.", "`COUNT(shipped_date)`: only the ones with a shipping date → 809 (the other 21 haven't been shipped yet: their date is empty).", "`COUNT(DISTINCT customer_id)`: each customer counts once, even with many orders → 89 customers."],
        minireto: { pregunta: "Add `WHERE shipped_date > required_date` (the late orders). Which three numbers will come out?", respuesta: "37, 37 and 28: there are 37 late orders (all of them have a shipping date, of course) and they belong to 28 distinct customers." },
      },
    ],
    erroresTipicos: [
      "Mixing a normal column with an aggregate and no `GROUP BY`: `SELECT customer_id, COUNT(*) FROM orders` gives an error. That's topic 7.",
      "Using `COUNT(columna)` to count rows: if the column has nulls, you get fewer. To count rows, `COUNT(*)` or `COUNT(1)`.",
      "Forgetting the `DISTINCT` when counting customers or countries: `COUNT(customer_id)` in `orders` counts orders, not customers.",
      "Putting an aggregate in the `WHERE` (`WHERE COUNT(*) > 5`): it gives an error. To filter by an aggregate there's `HAVING` (topic 7).",
    ],
  },
  videos: [{ duracion: "10 min chapter (starts at 33:54)", nota: "It uses MySQL, but `AVG`, `MAX`, `MIN` and `COUNT` are written the same. It mixes the functions with `GROUP BY`, which we'll see in topic 7: focus on the functions." }],
  ejercicios: {
    e1: {
      enunciado: "Look at the Empleados table. What does this query return?",
      opciones: [
        [null, "There are 3 people in Ventas (Iván, Esteban and Pilar). The `WHERE` leaves those 3 rows and `COUNT(1)` counts them."],
        [null, "8 is all the employees: you'd get that without the `WHERE`."],
        [null, "`COUNT(1)` doesn't always return 1: the 1 isn't what gets counted, it just says \"count every row\"."],
        ["Ventas", "`COUNT` returns a number, not text: how many rows there are."],
      ],
    },
    e2: {
      enunciado: "Look at these 8 orders: some haven't been shipped yet. Which two numbers does the query return?",
      opciones: [
        [null, "`COUNT(*)` counts all 8 rows; `COUNT(shipped_date)` skips the 4 with an empty shipping date (`NULL`)."],
        [null, "`COUNT(columna)` doesn't count nulls: the orders with no shipping date don't add up."],
        [null, "`COUNT(*)` counts every row, whether it has nulls or not."],
        [null, "It's the other way round: `COUNT(*)` never gives less than `COUNT(columna)`."],
      ],
    },
    e3: {
      enunciado: "Each order has a deadline (`required_date`). Complete the query that works out **how many days customers give on average**, with **2 decimals**.",
      pistas: ["The first gap is the function that works out the *average*.", "The second gap is the number of decimals the task asks for."],
      explicacion: ["For each order, the days between the order date and the deadline; `AVG` averages them and `ROUND` leaves it with 2 decimals → 27.88 days, about four weeks.", "The name of the column.", "The orders table."],
      errores: ["Subtracting the other way round (`order_date - required_date`): the average comes out negative.", "Here `ROUND` works without `::numeric`: subtracting dates gives whole days and their average is already NUMERIC."],
    },
    e4: {
      enunciado: "The warehouse claims that almost nothing takes more than **three weeks** to leave. Check it: **how many** orders took more than 21 days from being placed (`order_date`) to being shipped (`shipped_date`)?",
      pistas: ["First filter the slow orders with `WHERE` and then count them.", "`COUNT(*)` with `WHERE shipped_date - order_date > 21`."],
      explicacion: ["Counts the rows left after the filter.", "The orders table.", "Only the ones that took more than 21 days. You get 57 out of 830: almost 7 in every 100."],
      errores: ["Without the `WHERE` you get all 830 orders.", "Unshipped orders (empty `shipped_date`) don't get through: a subtraction with a null gives null, and never meets the condition."],
    },
    e5: {
      enunciado: "Management is preparing the report for the **first quarter of 1998**. Count the orders placed **from 1 January to 31 March 1998**, both days included.",
      pistas: ["Filter by the order date and count the rows.", "Dates go in quotes and in year-month-day format: `BETWEEN '1998-01-01' AND '1998-03-31'`."],
      explicacion: ["`order_id` is never null, so counting that column is the same as counting rows.", "The orders table.", "Both ends are included. You get 182."],
      errores: ["Writing the date as `01/01/1998`: PostgreSQL wants it like this: `'1998-01-01'`.", "Using `>` and `<` instead of `>=` and `<=`: the orders from the first and last day are left out."],
    },
    e6: {
      enunciado: "Marketing wants to know Northwind's reach: how many **distinct customers** have placed an order and to how many **distinct countries** have orders been shipped? Two columns, from the `orders` table.",
      pistas: ["In `orders` each customer and each country appears many times (once per order): you have to count the **distinct** values.", "`COUNT(DISTINCT customer_id)` and `COUNT(DISTINCT ship_country)`, separated by a comma."],
      explicacion: ["Each customer counts just once → 89.", "Each shipping country, once → 21.", "The orders: this way you only get the customers who have ordered something (there are 91 in `customers`)."],
      errores: ["Without `DISTINCT` you get 830 and 830: you'd be counting orders.", "Writing `DISTINCT COUNT(customer_id)`: the `DISTINCT` goes **inside** the brackets."],
    },
    e7: {
      enunciado: "To review the catalogue's prices: get the **lowest** price, the **highest** and the **average price** (rounded to **2 decimals**) of all the products.",
      pistas: ["It's three functions in the same `SELECT`: `MIN`, `MAX` and `AVG`, all on `unit_price`.", "`unit_price` is `real`: to round the average, `ROUND(AVG(unit_price)::numeric, 2)` (topic 5)."],
      explicacion: ["The lowest price → 2.5.", "The highest → 263.5.", "The average of the 77 products, converted to NUMERIC and rounded → 28.83.", "The products table."],
      errores: ["`ROUND(AVG(unit_price), 2)` gives an error: the average of a `real` isn't NUMERIC. Convert it with `::numeric`.", "Without rounding you get 28.83389…: the checker will tell you that the `ROUND` is missing."],
    },
    e8: {
      enunciado: "Accounting has to charge order **10324** and is missing the total. The amount of each line is `quantity × unit_price × (1 − discount)`; add them up and **round to 2 decimals**.",
      pistas: ["The order's lines are in `order_details`: filter order 10324 and add up the amount of each line with `SUM(…)`.", "The whole calculation goes inside `SUM`. The result is `real`: convert it with `::numeric` before `ROUND(…, 2)`."],
      explicacion: ["`SUM` adds up the amount of the 5 lines; `::numeric` converts it and `ROUND` leaves it with 2 decimals.", "The name of the column.", "The order lines (an order has one row per product).", "Only order 10324 → 5275.71."],
      errores: ["Forgetting the brackets in `(1 - discount)`: without them it multiplies first and the discount comes out wrong.", "Adding up just `quantity * unit_price`: 4 of the 5 lines have a 15% discount, and the customer would be overcharged."],
    },
    e9: {
      enunciado: "The catalogue has 77 products and we want to know how many have **ever** been sold. The query gives no error, but it says 2155, and that's impossible. Fix it.",
      pistas: ["Look at the data: product 11 appears in many orders. How many times are you counting it?", "Each product has to count just once: a word is missing inside the `COUNT`."],
      explicacion: ["Counts each product once, even if it's in many orders → 77: the whole catalogue has been sold at some point.", "The order lines: 2155 rows."],
      errores: ["`COUNT(product_id)` gives 2155: it counts order lines, not products.", "Counting the rows in `products`: it gives 77, but that's what is in the catalogue, not what has been sold. Here they match by chance."],
    },
    e10: {
      enunciado: "We want the **highest** and the **lowest** shipping cost (`freight`) of all the orders, but the query gives an error. Fix it so it returns only those two values.",
      pistas: ['Run it and read the error: it says a column "can\'t be left loose" next to an aggregate function.', "The result is a single row for all the orders: which `order_id` would it put there? One column has to go."],
      explicacion: ["The most expensive shipment → 1007.64.", "The cheapest → 0.02.", "All the orders."],
      errores: ["Without `GROUP BY`, the `SELECT` can only have aggregate functions: `order_id` can't be summed up in one row.", "Knowing **which** order has the maximum shipping cost needs a subquery or `ORDER BY … LIMIT 1` (topics 3 and 11)."],
    },
    e11: {
      contexto: "The customers in **Brazil** say their orders take a long time to leave. Before calling the warehouse, the area manager wants three figures in a single table.",
      enunciado: "For the orders with `ship_country` equal to `Brazil`, get: **how many have already been shipped** (the ones with a `shipped_date`), the **average days they took to leave** (shipping date − order date, rounded to **2 decimals**) and the **worst case** in days.",
      pistas: ["Filter the country with `WHERE` and put three functions in the `SELECT`: `COUNT`, `AVG` and `MAX`. Careful: `COUNT(*)` also counts the ones still unshipped.", "`COUNT(shipped_date)` skips the empty ones. The subtraction `shipped_date - order_date` goes inside `AVG(…)` and `MAX(…)`."],
      explicacion: ["Counts only the ones with a shipping date → 81. There are 83 orders: 2 are still pending.", "On average they leave in 8.14 days. `AVG` skips the empty ones too.", "The worst, 37 days.", "The orders table.", "Only Brazil. **What you'd tell the manager:** that the average is normal, but there's some case of more than a month. The complaints probably come from there."],
      errores: ["Using `COUNT(*)`: you get 83, because it also counts the 2 unshipped orders.", "Settling for the average: 8 days doesn't seem much, and the problem is in the worst case."],
    },
    e12: {
      contexto: 'The sales team is going to visit the customer **ALFKI** (Alfreds Futterkiste) and wants a quick "profile" of their history.',
      enunciado: "For the orders of the customer `ALFKI`, get in one row: the **number of orders**, the date of their **first order**, the date of their **last order** and the **total spent on shipping** (`freight`, rounded to **2 decimals**).",
      pistas: ["Filter with `WHERE customer_id = 'ALFKI'` and sum up with four functions.", "`MIN` and `MAX` on `order_date` give the oldest and the most recent date; the spending is `SUM(freight)`, converted to NUMERIC to round it."],
      explicacion: ["ALFKI has placed 6 orders.", "The oldest date: 1997-08-25.", "The most recent: 1998-04-09.", "The sum of their 6 shipments → 225.58.", "The orders table.", "Only ALFKI's (the id is text: it goes in quotes)."],
      errores: ["Writing `'alfki'` in lower case: text is compared as it is and no rows come out.", "Thinking that `MIN` and `MAX` only work with numbers: with dates they give the oldest and the most recent."],
    },
  },
  chuleta: {
    bullets: [
      "An aggregate sums up many rows in **a single value**.",
      "Counting rows: `COUNT(*)` or `COUNT(1)`. `COUNT(col)` doesn't count nulls.",
      "Distinct values: `COUNT(DISTINCT col)` (the `DISTINCT` goes inside).",
      "`SUM` adds up · `AVG` average · `MIN` lowest · `MAX` highest (dates too).",
      "Nulls are ignored. The `WHERE` filters **before** summing up.",
      "Average of a `real` with decimals: `ROUND(AVG(x)::numeric, 2)`.",
      "Without `GROUP BY`, only aggregates in the `SELECT`: no loose columns.",
    ],
  },
  test: [
    { pregunta: "What does `COUNT(shipped_date)` count?", opciones: ["The rows where shipped_date isn't null", "Every row in the table", "The distinct shipping dates", "The sum of the dates"], explicacion: "`COUNT(columna)` skips the nulls. To count every row, `COUNT(*)` or `COUNT(1)`; for the distinct ones, `COUNT(DISTINCT shipped_date)`." },
    { pregunta: "Look at the Empleados table. Which number does the query return?", explicacion: "The highest age is 64 (Esteban) and the lowest 26 (Lucas): 64 − 26 = 38. You can do sums with the results of aggregates." },
    { pregunta: "How do you count how many **distinct customers** have placed orders?", explicacion: "The `DISTINCT` goes inside `COUNT`. Without it you count orders (830), not customers (89)." },
    { pregunta: "`SELECT customer_id, COUNT(*) FROM orders` gives an error. Why?", opciones: ["Because without GROUP BY you can't mix a normal column with an aggregate", "Because COUNT(*) can't be used with orders", "Because the WHERE is missing", "Because customer_id is text"], explicacion: "The aggregate sums everything up in one row, and there isn't a single `customer_id` to put next to it. To count **each** customer's orders you need `GROUP BY` (topic 7)." },
    { pregunta: "In `SELECT COUNT(*) FROM orders WHERE shipped_date > required_date`, what is done first?", opciones: ["The WHERE chooses the late orders and then COUNT counts them", "COUNT counts the 830 orders and then the WHERE filters the result", "They are done at the same time", "It depends on the order they are written in"], explicacion: "The `WHERE` filters the rows **before** summing them up: that's why you get 37 and not 830." },
  ],
};
