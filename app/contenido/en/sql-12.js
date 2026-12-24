// SQL 12 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-12.js.
export default {
  paraQue: "Management asks for a monthly report with orders, delays and workload. That's several calculations, and with subqueries you end up with brackets inside brackets. With a **CTE** you give each step a name and the query reads **from top to bottom**, like a recipe. It's the usual way of writing long queries in a company, because someone else has to be able to understand them.",
  explicacion: {
    bullets: [
      "A **CTE** is a subquery **with a name**, written **before** the query that uses it.",
      "You create it with `WITH nombre AS ( … )`. Then you use it in the `FROM` or in a `JOIN`, like any table.",
      "It's **temporary**: it exists only while that query runs. It doesn't save anything in the database.",
      "A CTE **prepares** data, it doesn't show it. At the end you always need a `SELECT` that uses it.",
      "**Several CTEs**: a single `WITH`, and a **comma** between one and the next. There's no comma after the last one.",
      "A CTE can use the ones **written before** it. That's how steps are chained.",
      "**CTE or subquery?** For a single value, a subquery is enough. With several steps, or if you use the same result **more than once**, a CTE is better.",
      "`COALESCE(columna, 0)` puts a `0` where there's a `NULL`. It's handy after a `LEFT JOIN` between two CTEs, when one of them is missing rows.",
    ],
    sintaxis: ["Starts the CTE. You choose the name: make it say what it contains.", "A normal query. Give each calculation an alias: it's the name you'll use outside.", "Where the data comes from.", "One row per customer.", "Ends the CTE. If there were another, a comma would go here.", "The final query: the one that shows the result.", "Uses the CTE as if it were a table."],
    ejemplos: [
      {
        titulo: "From subquery to CTE: the same calculation, in reading order",
        comentarios: ["It's the second example from topic 11. What used to go inside the `FROM ( … )` now goes **at the top and with a name**.", "**Step 1:** `por_puesto` has one row per job title, with its number of employees.", "**Step 2:** the final query sums up that table: 3 − 1 = **2**."],
        minireto: { pregunta: "Change the last two lines to `SELECT * FROM por_puesto`. What do you see?", respuesta: "The intermediate table: **5 job titles** with their number of employees. It's the trick for checking a CTE: look at what's inside before going on." },
      },
      {
        titulo: "With the names of the columns in brackets",
        comentarios: ["The names of the columns can go **next to the name of the CTE**, instead of with `AS` inside.", "They go in the same order as the `SELECT`: `order_id` becomes `pedido`; `ship_country`, `pais`; and `freight`, `coste`.", "The most expensive shipment cost **1007.64**. Both ways work; in this topic we use aliases inside, which you can see next to each calculation."],
        minireto: { pregunta: "In the final `SELECT`, change `coste` to `freight`. Will it work?", respuesta: "No. Outside the CTE the column no longer has that name: only `pedido`, `pais` and `coste` exist." },
      },
      {
        titulo: "Two CTEs and a LEFT JOIN: Italy's weight in each month of 1997",
        comentarios: ["**Step 1:** all the orders of each month. **Step 2:** only Italy's. Between the two CTEs, a comma and no other `WITH`.", "**Step 3:** they're joined by month. The `LEFT JOIN` keeps the 12 months, even if one has no orders from Italy.", "In April and May there were none: they aren't in `pedidos_italia` and you'd get `NULL`. `COALESCE` changes it to **0**."],
        minireto: { pregunta: "Change `LEFT JOIN` to `JOIN`. How many months will be left?", respuesta: "**10**: April and May disappear. In a report, a month that's missing without warning is worse than a month with a 0." },
      },
      {
        titulo: "Chained CTEs: the countries that buy more than the average",
        comentarios: ["**Step 1, `total_pedido`:** what each order adds up to, with its discount. One row per order.", "**Step 2, `ventas_pais`:** uses the previous CTE and adds up each country's orders. One row per country: 21.", "**Step 3:** `ventas_pais` is used **twice**, to show the countries and to work out the average. With subqueries you'd have to write it out in full twice.", "You only get **5 out of 21**: the United States, Germany, Austria, Brazil and France. A few very large countries push the average up."],
        minireto: { pregunta: "Change the final query (from `SELECT ship_country, ventas`) to `SELECT * FROM total_pedido`. How many rows come out?", respuesta: "**830**, one per order. With a chain of CTEs you can look at any step by changing only the end." },
      },
    ],
    erroresTipicos: [
      "Repeating the `WITH` in each CTE. You write it **once**; the others go after a comma.",
      "Forgetting the comma between two CTEs, or putting an extra one before the final query.",
      "Asking outside for a column the CTE doesn't have in its `SELECT`. It's usually the one you need for the `ON`.",
      "Joining a table with several rows per order and then adding up the freight: **it's added repeatedly** and no error warns you. Sum up first, in the CTE.",
    ],
  },
  videos: [{ duracion: "the chapter starts at 1:58:55", nota: "It uses MySQL; `WITH` is written the same in PostgreSQL." }],
  ejercicios: {
    e1: {
      enunciado: "HR wants to know which job titles have **more than one person**, so there's always someone left during holidays. Look at the table. How many rows does this query return?",
      opciones: [
        [null, "The CTE has 5 rows, one per job title. The final `WHERE` leaves the ones with more than one person: Ventas (3) and Almacén (2)."],
        [null, "Those are the rows of the CTE, one per job title. You still have to apply the `WHERE personas > 1` of the final query."],
        [null, "Those are the rows of the Empleados table. The CTE has already grouped them by job title."],
        ["None: it gives an error, because the count goes in a `HAVING`", "You'd need the `HAVING` **inside**, with `COUNT(*)`. Outside, `personas` is already a normal column and you filter it with `WHERE`."],
      ],
    },
    e2: {
      enunciado: "You're going to prepare a report with two calculations: each shipper's orders (`envios`) and the ones that arrived late (`retrasos`). Which outline is written correctly?",
      opciones: [
        [null, "A single `WITH`, a comma between the two CTEs and the final query with no comma before it."],
        [null, "The `WITH` is written just once, before the first CTE."],
        [null, "The last comma shouldn't be there: commas separate CTEs, and what comes next is already the final query."],
        [null, "The final query is missing. The CTEs prepare the tables, but they don't show anything."],
      ],
    },
    e3: {
      enunciado: "Sales wants to know the **average order value**: how much money an order brings in on average. In `order_details` each row is one **product** in an order, so first you have to add up each one's lines. Complete the query.",
      pistas: ["You need the word that opens a CTE, the column that creates one row per order, the column you average and the name of the temporary table.", "`WITH` · `order_id` · `total` (the alias inside) · `total_pedido` (the name that goes after `WITH`)."],
      explicacion: ["Creates the temporary table `total_pedido`.", "Adds up each order's lines, with their discount.", "One row per product in each order.", "Becomes one row per order: 830.", "End of the CTE.", "The average of those 830 totals: **1525.05**.", "The CTE, used like a table."],
      errores: ["Doing `AVG(quantity * unit_price * (1 - discount))` directly: that's the average per **line**, not per order, and it comes out much lower."],
    },
    e4: {
      enunciado: "Marketing is designing a loyalty programme and needs to know **how many times a customer buys**. With a CTE, count each customer's orders (`orders`). Then sum up those counts in **one row** with `minimo`, `media` (2 decimals) and `maximo`.",
      pistas: ["First the CTE: one row per customer with their number of orders. Check it with `SELECT * FROM` and its name.", "`WITH pedidos_cliente AS (SELECT customer_id, COUNT(*) AS pedidos …)`. The final query uses `MIN`, `AVG` and `MAX` on `pedidos`."],
      explicacion: ["The temporary table.", "Each customer and their orders.", "One row per order.", "One row per customer: 89.", "End of the CTE.", "Three summaries of the same column: **1**, **9.33** and **31**.", 'With a maximum so far from the average, a single reward "at 10 orders" wouldn\'t motivate the most loyal ones: several levels would work better.'],
      errores: ["Writing `AVG(COUNT(*))` in a single query: an aggregate can't go inside another. That's why you need two steps."],
    },
    e5: {
      enunciado: "The cheapest product in each category is the one that attracts new customers. If there are others **almost as cheap**, they compete with each other. With a CTE, work out each category's minimum price (`products`). Then get `product_name`, `unit_price` and `diferencia` (how much more it costs than the cheapest in **its** category, with 2 decimals) of the products with a difference of **less than 3**, **without** the cheapest one itself.",
      pistas: ["The CTE has one row per category: `category_id` and its minimum price. Which column do you join it to `products` with?", "Final query: `FROM products P JOIN min_producto M ON P.category_id = M.category_id`. The difference is `P.unit_price - M.mas_barato`: it has to be less than 3 and greater than 0."],
      explicacion: ["The temporary table.", "The lowest price in each category. You need `category_id` to join afterwards.", "The catalogue.", "One row per category: 8.", "End of the CTE.", "The product, its price and how much more it costs.", "The catalogue again, now product by product.", "Next to each product…", "…the minimum price of **its** category.", "The ones that come close.", "Leaves out the cheapest, which has a difference of 0. **3** are left: Zaanse koeken (0.30), Sir Rodney's Scones (0.80) and Tunnbröd (2.00). The first two are sweets: there you have three products fighting for the same customer."],
      errores: ["Forgetting `category_id` in the `SELECT` of the CTE: without it there's no way to do the `JOIN`."],
    },
    e6: {
      enunciado: "Some categories depend on a single product: if it fails, the whole category sinks. The first CTE, `ventas`, adds up what each product has brought in (`quantity * unit_price * (1 - discount)`, in `order_details`) with its `category_id`; the second, `totales`, adds up `ventas` by category. Get `category_id`, `product_name` and `porcentaje` (the product's weight in its category, from 0 to 100 and with 1 decimal) of the products that make up **more than 40%**.",
      pistas: ["You need two things in the same row: what the **product** brings in (`ventas`) and what its **category** brings in (`totales`). The second CTE comes from the first: `FROM ventas GROUP BY category_id`.", "Final query: `FROM ventas V JOIN totales T ON V.category_id = T.category_id`. The percentage is `V.facturado / T.total * 100`, and the filter, `V.facturado / T.total > 0.4`."],
      explicacion: ["First CTE: one row per product.", "Its category and its name, which are in `products`.", "Everything that has been charged for it.", "The order lines.", "The catalogue.", "The shared key.", "One group per product.", "Comma: another CTE is coming.", "Second CTE: one row per category.", "Adds up the products from the first.", "A CTE can read from the previous one.", "One group per category: 8.", "The last one, no comma.", "The category and the product.", "The part divided by the whole.", "Each product…", "…with the total…", "…of **its** category.", "You get **4**: Côte de Blaye (52.8% of the drinks), Thüringer Rostbratwurst (49.3% of the meat), Gnocchi di nonna Alice (44.5%) and Manjimup Dried Apples (41.8%). The second is also withdrawn already: meat is left without half its sales."],
      errores: ["Using the price in `products` instead of the one in `order_details`: the catalogue one is today's, not what the customer paid.", "Dividing by the whole company's sales: it measures something else, and no product would reach 40%."],
    },
    e7: {
      enunciado: "Management wants to know in which countries the company is **growing**. To compare like with like, use the first quarter (from 1 January to 31 March). With **two CTEs**, count the orders of each `ship_country` in that period of 1997 and in that of 1998 (`orders`). Get `ship_country`, `pedidos_1997` and `pedidos_1998` of the countries that have placed **at least double** the orders and that already had **5 or more** in 1997.",
      pistas: ["The two CTEs are almost the same: only the dates and the alias of the count change. Between them, a comma and no other `WITH`.", "Date filter: `order_date BETWEEN '1997-01-01' AND '1997-03-31'`. In the final query, join the CTEs by `ship_country` and add `WHERE B.pedidos_1998 >= A.pedidos_1997 * 2 AND A.pedidos_1997 >= 5`."],
      explicacion: ["First CTE.", "Each country's orders.", "The orders.", "From January to March 1997.", "One row per country.", "The comma shows that another CTE is coming.", "Second CTE, without repeating `WITH`.", "The same, with another alias.", "The same table.", "The same months, a year later.", "One row per country.", "It's the last one: no comma.", "The before and the after, side by side.", "The first temporary table…", "…with the second…", "…by country.", "At least double.", "And with a reasonable base: going from 1 to 3 orders is three times as many, but it tells you nothing. **4** are left: Germany, Brazil, the United States and Venezuela."],
      errores: ["Comparing the whole of 1997 with the whole of 1998: the 1998 data ends at the start of May, and it would look as if almost every country were falling."],
    },
    e8: {
      enunciado: "Sales wants to give a dedicated account manager to the customers who place **more than double the average number of orders**. With a CTE, count each customer's orders and **use it twice**: to show the customers and to work out the average. Get `company_name` (in `customers`) and `pedidos`, from most to fewest and, if they tie, by name (A → Z).",
      pistas: ["The CTE is the same as in exercise 4. In the final query, the average comes from reading the **same** CTE again.", "`WHERE P.pedidos > 2 * (SELECT AVG(pedidos) FROM pedidos_cliente)`. For the name, a `JOIN` with `customers`."],
      explicacion: ["The temporary table.", "Each customer's orders.", "The orders.", "One row per customer.", "End of the CTE.", "The name and how many they have.", "**First use** of the CTE: the list of customers.", "To get the name.", "The shared key.", "**Second use**: the average, 9.33. Double is 18.65.", "You get **5**: Save-a-lot Markets (31), Ernst Handel (30), QUICK-Stop (28), and Folk och fä HB and Hungry Owl All-Night Grocers, with 19."],
      errores: ["Writing `WHERE pedidos > 2 * AVG(pedidos)`: an aggregate can't go on its own in the `WHERE`. A subquery that reads the CTE works it out."],
    },
    e9: {
      enunciado: "Purchasing is going to renegotiate the contract with the shippers and wants to see each one's shipments and delays. The query gives an error: run it, read the message and fix it. Which columns does the `envios_distribuidor` table have? And which one does the `ON` need?",
      pistas: ["Put `SELECT * FROM envios_distribuidor` at the end instead of the final query. Can you tell which shipper each row belongs to?", "Grouping by a column doesn't make it come out in the result: it also has to be in the `SELECT` of the CTE."],
      explicacion: ["The temporary table.", "**`ship_via`** was missing: the shipper's id.", "Adds a 1 for each late shipment.", "The orders.", "One row per shipper.", "End of the CTE.", "What purchasing will see.", "The shippers.", "Joined to the temporary table…", "…by the id, which now does exist. United Package has 16 delays out of 326 shipments; Speedy Express, 12 out of 249; and Federal Shipping, 9 out of 255. In proportion, the best is Federal Shipping (3.5%, against almost 5%)."],
      errores: ["Removing the `ON` so it doesn't give an error: then each shipper would be put with everyone's numbers."],
    },
    e10: {
      enunciado: "The manager for **Spain** is comparing sales with what is spent on transport (`freight`). The query gives no error and the sales are right, but for Bólido Comidas preparadas the freight comes out as **444.10**, and the carrier's invoices add up to **191.17**. Look at its three orders: how many times is each freight cost being added? Fix it.",
      pistas: ["The CTE is called `total_pedido`, but does it have one row per order, or one for each product in the order? Look at it with `SELECT * FROM total_pedido`.", "The CTE has to end up with **one row per order** before the `JOIN`: add up its amounts and group by `order_id`."],
      explicacion: ["The temporary table.", "Now with `SUM`: the order's total, not each line's.", "One row per product.", "**What was missing:** it leaves a single row per order.", "End of the CTE.", "The customer.", "It was right before and it's right now.", "Each freight cost is added **once**. Before, an order with 3 products added it 3 times.", "One row per order.", "One row per order with another the same: nothing is repeated.", "The shared key.", "For the name and the country.", "The shared key.", "Only Spain.", "You get 4 customers. For the one that buys most, Godos Cocina Típica, the freight drops from 1701.56 to **568.27**: with the wrong figure, it looked three times as expensive to serve."],
      errores: ["Trying `SUM(DISTINCT O.freight)`: here it would give the same, but if two orders had the same freight cost, one would disappear."],
    },
    e11: {
      contexto: "Orders keep going up and management is delighted: they believe the sales team **keeps bringing in new customers**, and they want to reward them. First, they ask you for a **month by month** table to check it.",
      enunciado: "Get one row per **year and month** of `order_date`, in chronological order, with: `anio`, `mes` (number), `total_pedidos`, `clientes` (the **distinct** ones who bought that month), `nuevos` (the ones who placed **their first order** that month; **0** if there are none) and `pct_nuevos` (the new ones divided by the month's customers, from 0 to 100 and with 2 decimals).",
      pistas: ["Three CTEs: one with the totals for each year and month; another with the date of each customer's **first** order (`MIN(order_date)`); and another that counts how many of those dates fall in each month. At the end, a `LEFT JOIN` by **both** columns: year and month.", "The third comes from the second: `SELECT EXTRACT(YEAR FROM fecha) AS anio, EXTRACT(MONTH FROM fecha) AS mes, COUNT(*) AS nuevos FROM primer_pedido GROUP BY anio, mes`. Outside: `COALESCE(N.nuevos, 0)`, and multiply by `100.0` before dividing, so as not to lose the decimals."],
      explicacion: ["First CTE: each month's volume.", "Year and month separately: January 1997 and January 1998 can't be mixed.", "How many orders and how many distinct customers.", "The orders.", "One row per month: 23.", "Comma: another CTE is coming.", "Second CTE: when each customer started.", "Their earliest date.", "The same table.", "One row per customer: 89.", "Comma: one more is coming.", "Third CTE: how many started in each month.", "The same two columns, so they can be joined.", "Each row is a new customer.", "Reads from the previous CTE.", "Only the months with a new customer appear.", "The last one, no comma.", "The month and its volume.", "A 0 in the months that aren't in `nuevos_mes`.", "The `100.0` with decimals avoids integer division.", "The one with **all** the months goes first.", "That way none is lost.", "They're joined by year **and** month.", "Orders go from 22 to 74 a month, but in the whole of 1998 just **one** new customer arrives, in January. **What you'd tell management:** the company is growing because the usual customers are buying more, not because others are arriving. The first months don't count: everyone looks new there because the table starts in July 1996."],
      errores: ["Joining only by month: January 1997 is also put with January 1998, and you get extra rows with mixed-up numbers.", "Using `JOIN` instead of `LEFT JOIN`: the 6 months with no new customers disappear."],
    },
    e12: {
      contexto: 'An investor is thinking of buying into the company. One of their first questions is: "What happens if your best customers leave?". If a few account for almost all the sales, the risk is high and they\'ll offer less money. Finance needs **a single number** to answer.',
      enunciado: "Work out what percentage of total sales comes from the **10 customers who buy the most**. Return one row with `porcentaje_top10` (from 0 to 100, with 1 decimal). The amount of each line in `order_details` is `quantity * unit_price * (1 - discount)`, and `orders` says which customer each order belongs to.",
      pistas: ["Three steps: 1) each customer's sales; 2) a second CTE that reads the first and keeps the 10 largest; 3) divide the sum of those 10 by the sum of all of them.", "Second CTE: `SELECT … FROM ventas_cliente ORDER BY ventas DESC LIMIT 10`. In the final query, the overall total is `(SELECT SUM(ventas) FROM ventas_cliente)`. Before `ROUND`, convert with `::numeric`."],
      explicacion: ["Step 1.", "What each customer has bought.", "Says who each order belongs to.", "Has the amounts. Here the lines repeat the order, but it doesn't matter: only line amounts are added up.", "The shared key.", "One row per customer: 89.", "Comma: another CTE is coming.", "Step 2.", "The same columns.", "Reads the previous CTE.", "The ones who buy the most, first.", "Keeps 10.", "The last one, no comma.", "Step 3: the sum of the 10 divided by the sum of all of them.", "It gives **45.0**. **What you'd tell the investor:** 10 of the 89 customers, one in nine, make up almost half the sales. It's a real risk, and it's worth also showing them what is being done to keep those customers."],
      errores: ["Putting the `LIMIT 10` in the final query: it applies **after** adding up, so it doesn't cut the customers and you get 100.", "Dividing by the sales in `top10` instead of those in `ventas_cliente`: you also get 100."],
    },
  },
  chuleta: {
    bullets: [
      "CTE = a subquery **with a name**, written first: `WITH nombre AS (SELECT …) SELECT … FROM nombre`.",
      "It's temporary: it only exists in that query. It always ends with a final `SELECT`.",
      "Several: **one** `WITH` and **commas** between them: `WITH a AS (…), b AS (…) SELECT …`. After the last one, no comma.",
      "Chaining: `b` can read `a` if `a` is **written before** it.",
      "Outside, only the columns of the CTE's `SELECT` exist. Include the one you need for the `ON`.",
      "Using it twice: `WHERE n > (SELECT AVG(n) FROM nombre)`.",
      "Sum up to **one row per order** before joining, or you'll add the freight repeatedly.",
      "`LEFT JOIN` + `COALESCE(x, 0)`: keeps every row and changes the `NULL`s to 0.",
    ],
  },
  test: [
    { pregunta: "What happens to a CTE when the query ends?", opciones: ["It disappears: it only exists during that query", "It's saved as a new table in the database", "It stays available until you close the program", "It replaces the original table"], explicacion: "It's a temporary table that only works for its own query. If you need it in another, you have to write it again." },
    { pregunta: "Look at each shipper's shipments. Which number does this query return?", explicacion: "The CTE has 3 rows, one per shipper. The `WHERE` leaves the ones above 250 (326 and 255) and `COUNT(*)` counts **those rows**: 2. To add up the shipments you'd need `SUM(total)`, which gives 581." },
    { pregunta: "You have `WITH a AS (…), b AS (…)`. What can each one read?", opciones: ["`b` can read `a`, but `a` can't read `b`", "`a` can read `b`, but `b` can't read `a`", "Both can read each other", "Neither: only the final query can read the CTEs"], explicacion: "A CTE only knows the ones written before it. That's why the steps are written in the order they're worked out." },
    { pregunta: "When is a CTE most worthwhile compared with a subquery?", opciones: ["When you use the same intermediate result twice", "When you compare with a single average in the WHERE", "When the query only reads one table and sorts it", "When you want to save the result for tomorrow"], explicacion: "With the CTE you write the calculation once and use it as many times as you like. To compare with a single average a subquery is enough, and neither of the two saves anything." },
    { pregunta: "You join `orders` (one row per order) to `order_details` (one row per product) and do `SUM(freight)`. What happens?", opciones: ["Each order's freight is added as many times as it has products", "It comes out right: the JOIN doesn't repeat rows", "PostgreSQL gives a repeated column error", "Only the freight of orders with one product is added"], explicacion: "The `JOIN` repeats the order's row for each of its products, and the freight with it. No error warns you. Solution: sum up `order_details` to one row per order in a CTE and join afterwards." },
  ],
};
