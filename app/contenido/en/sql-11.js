// SQL 11 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-11.js.
export default {
  paraQue: '"Which products cost **more than the average**?" To answer you need two steps: work out the average and then compare. With a subquery you do both **in a single query**, and if the prices change tomorrow, the result updates itself. You\'ll use it to find shipments that are too expensive, customers above the norm or averages of totals.',
  explicacion: {
    bullets: [
      "A **subquery** is a `SELECT` **in brackets** inside another `SELECT`.",
      "**The inner one is worked out first.** Its result takes the place of the brackets and then the outer one runs.",
      "Write it in two steps: do the inner one, **run it on its own** and see what it returns. Then add the brackets.",
      "**It returns one value** (an average, a maximum): you compare with `=`, `>` or `<`. `WHERE unit_price > (SELECT AVG(unit_price) FROM products)`.",
      "**It returns a list** (one column with several rows): you use `IN`, or `NOT IN` for the ones that aren't there.",
      "**It returns a table**: it goes in the `FROM` (or in a `JOIN`), with an alias. Outside, only the columns of the inner `SELECT` exist.",
      "In the `HAVING` it lets you compare each **group** with an overall value.",
      "The inner one is a complete query: it has **its own** `WHERE`. The outer filter doesn't affect it.",
    ],
    sintaxis: ["Outer query: what you want to see.", "Its table.", "It's compared with whatever comes out of the brackets.", "Inner query: it's worked out first and gives a single value, 28.83.", "It can use the same table as the outer one, or another.", "It's closed. It's like having written WHERE unit_price > 28.83."],
    operadoresTitulo: "What does the inner one return? That decides where it goes",
    operadoresColumnas: ["The inner one returns", "Where you put it"],
    operadores: [
      ["WHERE or HAVING, with = > <", "WHERE Edad > (SELECT AVG(Edad) …)", "one value"],
      ["WHERE, with IN or NOT IN", "WHERE customer_id IN (SELECT customer_id …)", "a list"],
      ["FROM or JOIN, with an alias", "FROM (SELECT … GROUP BY …) AS resumen", "a table"],
    ],
    ejemplos: [
      {
        titulo: "One value in the WHERE: employees older than everyone in Almacén",
        comentarios: ["**Step 1, the inner one:** the highest age in Almacén. It gives a single value: 54 (Rosa).", "**Step 2, the outer one:** it becomes `WHERE Edad > 54`.", "You get Esteban (64) and Pilar (58)."],
        minireto: { pregunta: "Change `MAX` to `MIN`. Before running it: the youngest in Almacén is 37. Who will come out?", respuesta: "**5 people**, the ones over 37: Sonia, Rosa, Esteban, Nuria and Pilar. Now it's enough to be older than **someone** in Almacén." },
      },
      {
        titulo: "A table in the FROM: difference between the job title with the most people and the one with the fewest",
        comentarios: ["**Step 1, the inner one:** how many employees there are in each job title. It's a small table, with one row per job title.", "**Step 2, the outer one:** treats that table as if it existed and sums up `NumEmpleado`: 3 − 1 = **2**.", "You need two steps because you can't write `MAX(COUNT(1))`: an aggregate can't go inside another.", "`AS por_puesto` is the alias. In the app's version of PostgreSQL it's optional; in versions before 16, required."],
        minireto: { pregunta: "Delete the first line, the `FROM (` and the final bracket, and run only the inner query. What do you see?", respuesta: "The intermediate table: **5 job titles**. Ventas has 3 employees, Almacén 2 and the other three, 1. It's the best way to understand (and fix) a subquery." },
      },
      {
        titulo: "A list with IN: which categories have something sold out?",
        comentarios: ["**Step 1:** the list of categories (`category_id`) with a product at 0. It has repeated numbers, but `IN` doesn't mind.", "**Step 2:** for each category it checks whether its id **is in that list**.", 'Condiments, Dairy Products and Meat/Poultry come out with "Sí"; the other five, with "No".'],
        minireto: { pregunta: "Change `IN` to `NOT IN`. What happens to the `con_agotados` column?", respuesta: 'They flip: where it said "Sí" it now says "No", and the other way round. `NOT IN` asks whether it is **not** in the list.' },
      },
      {
        titulo: "Unusual quantities for that product",
        comentarios: ["**Step 1:** the average units ordered **of each product**. It's a table with two columns: `product_id` and `media`.", "**Step 2:** the `JOIN` puts that average next to each order line.", "**Step 3:** the `WHERE` leaves the lines with more than three times the norm for that product: **55**. They could be big sales or an extra zero typed by mistake."],
        minireto: { pregunta: "In the inner `SELECT`, delete `product_id,` and run it. What does the app say?", respuesta: "That `product_id` doesn't come out of the subquery. The `ON` needs it, and outside only the columns of the inner `SELECT` exist." },
      },
    ],
    erroresTipicos: [
      "Forgetting the brackets: `WHERE precio > SELECT AVG…` gives a syntax error.",
      "Using `=` when the inner one returns several rows: with a list you need `IN`.",
      "Writing `WHERE precio > AVG(precio)`: an aggregate can't go on its own in the `WHERE`; a subquery has to work it out.",
      "`NOT IN` with a `NULL` in the list **returns no rows** and doesn't warn you. Remove them inside with `WHERE columna IS NOT NULL`.",
    ],
  },
  videos: [{ duracion: "11 min chapter (starts at 1:35:16)", nota: "It uses MySQL; subqueries are written the same in PostgreSQL." }],
  ejercicios: {
    e1: {
      enunciado: "HR is preparing a succession plan and wants the employees above the average age of the staff. Look at the table: the ages add up to 360 and there are 8 people. How many rows does this query return?",
      opciones: [
        [null, "First the inner one: 360 / 8 = 45. Then, `WHERE Edad > 45`: Rosa (54), Esteban (64), Nuria (47) and Pilar (58)."],
        [null, "You're also counting Sonia, who is 40 and doesn't reach the average of 45."],
        [null, "One row is what the **inner** one returns (the average). The outer one returns everyone above it."],
        [null, "All 8 would come out without the `WHERE`. Here it filters by the average."],
      ],
    },
    e2: {
      enunciado: "The pricing team wants the products that cost **more than the average** of the catalogue. Here are a few rows of the table. Which query works?",
      opciones: [
        [null, "The inner one gives a single value, the average, and the outer one compares each price with it."],
        [null, "The `WHERE` looks at the rows one by one: there's no average yet at that point. A subquery has to work it out."],
        [null, "The inner one returns 77 prices, and with `>` you can only compare with one. The `AVG` is missing."],
        [null, "The idea is good, but the subquery always goes **in brackets**."],
      ],
    },
    e3: {
      enunciado: "Each country has its own customs and paperwork, and management wants to know whether the employees are spread too thin. **How many different countries does each employee deal with on average?** The inner query counts each one's countries; the outer one works out the average. Complete it.",
      pistas: ["You need the average function, the name of the column the outer query uses and what creates one row per employee.", "`AVG` · `paises` (the same name that appears in the first line) · `GROUP BY`."],
      explicacion: ["Step 2: the average of the `paises` column, which comes from the inner table. It gives 18.56, and the company only ships to 21 countries: almost everyone deals with almost all of them.", "Instead of a table, a subquery.", "Step 1: each employee's **distinct** countries. The alias is the name used outside.", "Each order says which employee handled it and which country it goes to.", "One row per employee: 9.", "The subquery is closed and given an alias."],
      errores: ["Trying it in a single step with `AVG(COUNT(…))`: PostgreSQL doesn't let you put an aggregate inside another."],
    },
    e4: {
      enunciado: "The pricing team is reviewing the **top end** of the catalogue: the products in `products` that cost **more than the average price** of all the products. Get `product_name` and `unit_price`. The query has to work out the average; don't type it in by hand.",
      pistas: ["Start with the inner one: which query gives the average price of `products`? Run it on its own.", "The outer one is `SELECT product_name, unit_price FROM products WHERE unit_price > ( … )`. The query for the average goes in the brackets."],
      explicacion: ["What you want to see of each product.", "The products table.", "Each price is compared with whatever comes out of the brackets.", "It's worked out first: 28.83.", "The average of the 77 products.", "**25 products** are left. That's a third, not half: a few very expensive ones (Côte de Blaye, 263.5) push the average up."],
      errores: ["Writing `WHERE unit_price > 28.83`: you get the same today, but as soon as a price changes the query will be wrong."],
    },
    e5: {
      enunciado: "Every morning, operations checks the orders from the **last day with sales**, which isn't always yesterday (there are weekends and public holidays). Get `order_id`, `customer_id` and `order_date` of the orders in `orders` placed on the **most recent date** in the table.",
      pistas: ["Which function gives the most recent date in a column? That's the inner query.", "Inside: `SELECT MAX(order_date) FROM orders`. Outside, the orders whose `order_date` is **equal** (`=`) to that value."],
      explicacion: ["The order's details.", "The orders table.", "Only the ones from one date: whichever comes out of the brackets.", "The most recent date: 1998-05-06. With dates, the maximum is the latest.", "The same table.", "You get **4 orders**. The query works for any day without touching anything."],
      errores: ["Using `ORDER BY order_date DESC LIMIT 1`: it gives a single order, and there were 4 that day."],
    },
    e6: {
      enunciado: "Customer service is going to call to apologise to the customers who have received **a late order** (`shipped_date > required_date`, in `orders`). Get `company_name` and `phone` of those customers (`customers`), **each one just once**, even if they've had several delays.",
      pistas: ["The inner one gives the **list** of customers with delays, from `orders`. As there are several, which operator do you use instead of `=`?", "Outside: `SELECT company_name, phone FROM customers WHERE customer_id IN ( … )`. Inside, only the `customer_id` column and the filter for the delays."],
      explicacion: ["Who to call and where.", "One row per customer: that's why nobody is repeated.", "The customers whose id is in the list.", "A single column: the one being compared.", "The orders.", "Only the 37 that arrived late.", "You get **28 customers**: some had more than one delay. You can do it with a `JOIN` too, but you need `DISTINCT` so as not to call twice."],
      errores: ["Using `=` instead of `IN`: the inner one returns 37 rows and gives an error.", "Putting `SELECT *` inside: `IN` compares with a single column."],
    },
    e7: {
      enunciado: "The website only shows filters in categories with **more than 10 products**. In the **inner** query, join `products` and `categories` and count each category's products; in the **outer** one, filter. Get `categoria` (`category_name`) and `productos`, from most to fewest and, if they tie, by name (A → Z).",
      pistas: ["Write and run the inner one first: `JOIN`, `GROUP BY` and `COUNT(*)`, with an alias on each column. You get 8 categories.", "Wrap it in `SELECT categoria, productos FROM ( … ) AS resumen` and after it put `WHERE productos > 10` and the `ORDER BY`."],
      explicacion: ["The two columns of the inner table, by their alias.", "The table is a subquery.", "The name and how many products it has.", "The catalogue.", "The categories, to get the name.", "The shared key.", "One row per category.", "Up to here, the intermediate table: 8 rows.", "Here `productos` is already a normal column, so you filter it with `WHERE`. In a single query it would be `HAVING COUNT(*) > 10`, and that works too.", "Confections (13) and, with 12, Beverages, Condiments and Seafood. Dairy Products has exactly 10 and doesn't get in."],
      errores: ["Putting the `WHERE productos > 10` inside: the alias doesn't exist there yet. It goes outside the brackets."],
    },
    e8: {
      enunciado: 'Management wants to know which **categories** are "expensive": the ones whose average price **is above the average price of the whole catalogue**. Get `category_name` (in `categories`) and `precio_medio`, the category\'s average price rounded to 2 decimals.',
      pistas: ["First, each category's average price (`JOIN` + `GROUP BY`). You're filtering **groups**: `WHERE` or `HAVING`?", "`HAVING AVG(P.unit_price) > ( … )`, and in the brackets, the overall average of `products`. To round: `ROUND(AVG(P.unit_price)::numeric, 2)`."],
      explicacion: ["The category and its average price, rounded.", "The products.", "The categories, to get the name.", "The shared key.", "One row per category: 8.", "It compares the average **of the group**…", "…with the **overall** average: 28.83.", "The whole catalogue, without `GROUP BY`: a single value.", "**3** are left: Meat/Poultry (54.01), Beverages (37.98) and Produce (32.37). Dairy Products just misses out, with 28.73."],
      errores: ["Putting a `GROUP BY` in the inner one too: it returns 8 averages instead of one and gives an error.", "Filtering with `WHERE unit_price > (…)`: that removes cheap **products** before grouping and changes the averages of all the categories."],
    },
    e9: {
      enunciado: "There's a transport strike in **Germany** and purchasing needs to know which products come from German suppliers. The query gives an error: run it, read the message and fix it. A clue in the data: this is what the inner query returns.",
      pistas: ["How many German suppliers are there? How many values can you compare with using `=`?", "With a list of values you don't use `=`: which operator asks whether a value **is in** a list?"],
      explicacion: ["The product and how many units are left.", "The products table.", "It used to say `=`. `IN` accepts a list of any size.", "The ids of the suppliers…", "…from the suppliers table…", "…who are German: 3.", "You get **9 products**. The ones with few units are the first to look at."],
      errores: ["Adding `LIMIT 1` to the inner one: the error goes away, but you only look at one supplier and miss the other two's products."],
    },
    e10: {
      enunciado: "The manager for **France** wants to review their expensive shipments: the French orders with a freight cost (`freight`) higher than the **average of the French orders**. The query gives no error and returns 17 orders, but they have counted **25** in their spreadsheet, and they're right. Which average is the query comparing with? Fix it.",
      pistas: ["Run only what's inside the brackets and look for that number in the table above.", "The outer `WHERE` doesn't affect the inner one. What does the subquery need so it only uses the orders from France?"],
      explicacion: ["The order, the city and what the shipment cost.", "The orders.", "This filter only applies to the outer query.", "And also, a freight cost higher than…", "…the average…", "…of the orders…", "…**from France**. That's what was missing: the average drops from 78.24 to 55.04.", "Now you get **25 orders**. The mistakes that don't warn you are the dangerous ones: always check what the inner one returns."],
      errores: ["Removing the outer filter and leaving it only inside: you get orders from every country compared with the French average."],
    },
    e11: {
      contexto: "An order that takes 15 days to leave may be normal in a country with a lot of paperwork and very unusual in another. Comparing with the overall average would be unfair: you have to compare **each order with what's usual in its country**. Logistics wants a short list of countries to look into.",
      enunciado: 'An order is "unusual" if the days it took to leave (`shipped_date - order_date`) are **more than double** the average **of its `ship_country`**. Get `ship_country` and `pedidos_raros` (how many it has) for the countries with **more than 5**, from most to fewest and, if they tie, by name (A → Z).',
      pistas: ["Go step by step: 1) each country's average days; 2) join it to `orders` with a `JOIN`, as in the last example in Learn; 3) filter the unusual orders; 4) group by country and count.", "`FROM orders O JOIN (SELECT ship_country, AVG(shipped_date - order_date) AS media FROM orders GROUP BY ship_country) AS M ON …`. Then, the `WHERE … > M.media * 2`, the `GROUP BY` and the `HAVING`."],
      explicacion: ["The country and how many unusual orders it has.", "One row per order.", "A calculated table is joined to it:", "the average days taken…", "…by the orders…", "…of each country.", "The table is called `M`.", "Each order ends up next to the average of **its** country.", "Filters **orders**: only the ones unusual for that country (83).", "They're put together by country.", "Filters **countries**: the ones with 6 or more.", "**5** are left: Germany and the United States (13), France (11), Brazil (8) and Sweden (6). Careful: the first four are the ones that buy the most. Sweden, on the other hand, only has 37 orders: 6 unusual ones is one in six, and that's where I'd start."],
      errores: ["Comparing with the overall average, `(SELECT AVG(shipped_date - order_date) FROM orders)`: you get the slow countries, not the unusual orders.", "Forgetting the inner `GROUP BY`: `ship_country` can't go on its own next to `AVG` and it gives an error."],
    },
    e12: {
      contexto: "The sales director argues that **discounts make people buy more**. The finance director says they only give money away. You're asked to look at it with data before the meeting.",
      enunciado: "Compare how many units there are **on average** in the orders with a discount and in the ones with none. Get `tipo` (`'Con descuento'` if any line of the order has a `discount` greater than 0; `'Sin descuento'` if not) and `media_unidades`, with 2 decimals. Each row of `order_details` is one product in an order, with its `quantity`.",
      pistas: ["It's two steps. Inside: **one row per order**, with its `tipo` and how many units it has. Outside: the average of those numbers for each `tipo`.", "Inside, with `GROUP BY order_id`: `SUM(quantity) AS unidades`, and the type comes from the order's highest discount: `CASE WHEN MAX(discount) > 0 THEN 'Con descuento' ELSE 'Sin descuento' END`. Outside: `AVG(unidades)` and `GROUP BY tipo`."],
      explicacion: ["Step 2: the average units per order of each type.", "Step 1: a table with one row per order.", "The order.", "If the order's highest discount is above 0, then some line has one.", "All the order's units.", "The order lines.", "One row per order.", "The intermediate table: 830 orders.", "With a discount, **72.94** units; without, **52.44**. **What you'd tell the two of them:** orders with a discount are bigger, but that doesn't prove the discount is the cause. It could be the other way round: it's given to those who already order a lot. To find out, you'd have to test it with similar customers."],
      errores: ["Counting line by line in a single step: you get the average units **per product**, not per order.", "Adding `WHERE discount > 0`: it deletes the lines with no discount, including those of orders that do have one on another line."],
    },
  },
  chuleta: {
    bullets: [
      "Subquery = a `SELECT` **in brackets** inside another. **The inner one is worked out first.**",
      "It gives **one value** → `=`, `>`, `<`: `WHERE precio > (SELECT AVG(precio) FROM t)`.",
      "It gives **a list** → `IN` / `NOT IN`: `WHERE id IN (SELECT id FROM t WHERE …)`. A single column inside.",
      "It gives **a table** → `FROM ( … ) AS alias`. Outside, only the columns of the inner `SELECT` exist.",
      "Average of a count: inside, `COUNT` + `GROUP BY`; outside, `AVG`.",
      "Comparing each row with the average **of its group**: `JOIN (SELECT id, AVG(x) … GROUP BY id) AS M ON …`.",
      "Comparing groups with an overall value: `HAVING AVG(x) > (SELECT AVG(x) FROM t)`.",
      "Each query has its own `WHERE`. If something doesn't add up, **run the inner one on its own**.",
    ],
  },
  test: [
    { pregunta: "In a query with a subquery like the ones in this topic, what is worked out first?", opciones: ["The query inside the brackets", "The outer query", "The one with fewer rows", "The one written higher up"], explicacion: "The inner one first. Its result takes the place of the brackets and the outer one runs with it." },
    { pregunta: "The inner query returns **one column with 15 customers**. How do you filter those customers' orders?", opciones: ["WHERE customer_id IN (SELECT …)", "WHERE customer_id = (SELECT …)", "WHERE customer_id > (SELECT …)", "HAVING customer_id (SELECT …)"], explicacion: "With a list you use `IN`. With `=` or `>` you can only compare with one value, and PostgreSQL gives an error if the inner one returns several rows." },
    { pregunta: "Look at the 6 shippers and the ones that appear in the orders. How many rows does this query return?", explicacion: "`NOT IN` leaves the ones that are **not** in the list. Shippers 1, 2 and 3 appear in the orders, so 3 are left: Alliance Shippers, UPS and DHL. It's another way of doing the anti-join from topic 9." },
    { pregunta: "You want the **average number of orders per customer**. What goes in the inner query?", opciones: ["Each customer's number of orders (COUNT and GROUP BY)", "The average of all the orders (AVG)", "The list of customers without repeats (DISTINCT)", "Nothing: AVG(COUNT(*)) is enough"], explicacion: "Inside you count each customer's orders and outside you average those numbers. `AVG(COUNT(*))` gives an error: an aggregate can't go inside another." },
    { pregunta: "A query has `WHERE country = 'Spain'` outside and `(SELECT AVG(freight) FROM orders)` inside. Which orders is that average from?", opciones: ["All the orders in the table", "Only the orders from Spain", "The orders that aren't from Spain", "None: it gives an error"], explicacion: "The outer `WHERE` doesn't affect the inner one. If you want the average for Spain, the filter has to go **inside** the brackets too." },
  ],
};
