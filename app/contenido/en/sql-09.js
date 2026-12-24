// SQL 9 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-09.js.
export default {
  paraQue: 'A company\'s data is split across several tables: the order stores the shipper\'s **number**, but its name is in another table. With a `JOIN` you put the two together and answer things like "which shipper carries the orders that arrive late?" or "which customers have never bought anything?". It\'s the most common question in SQL technical tests.',
  explicacion: {
    bullets: [
      "A `JOIN` **combines rows from two tables** using a column they have in common (the **key**): the `ON` says which column in one table goes with which in the other.",
      "The key doesn't always have the same name in both tables: in Northwind, the order stores the shipper in `ship_via` and the shippers table calls it `shipper_id`.",
      "**Table alias**: `FROM orders O` calls the table `O`. After that the columns are written `O.order_id`. It's required when a column is in both tables (`employee_id`), and once you've given the alias, the table is **no longer** called by its name.",
      "`INNER JOIN` (or just `JOIN`): you get **only the rows that have a match** in both tables.",
      "`LEFT JOIN`: you get **all the rows of the table on the left** (the one in the `FROM`). If one has no match, the other table's columns come out empty (`NULL`). `RIGHT JOIN` is the same, but with the table on the right.",
      "`FULL OUTER JOIN`: every row from both tables, whether they have a match or not. `CROSS JOIN`: **every** possible **combination** (without `ON`).",
      "**Anti-join**: `LEFT JOIN … WHERE B.clave IS NULL` leaves only the rows of A **with no match** in B: customers with no orders, shippers with no shipments…",
      "You can **chain** several `JOIN`s, each with its `ON`: product → category → supplier. After them come `WHERE`, `GROUP BY` and `ORDER BY` as usual.",
    ],
    sintaxis: ["The columns, with their table's alias in front.", "The table on the left, with its alias.", "The type of JOIN and the other table, with its alias.", "The condition that joins the rows: each table's key.", "After the JOIN, the rest of the query as usual."],
    operadoresTitulo: "Types of JOIN (table A with IDs 1 and 2; table B with IDs 2 and 3)",
    operadoresColumnas: ["JOIN", "Which rows come out"],
    operadores: ["only the ones with a match in both", "all of A's; with no match, B is NULL", "all of B's; with no match, A is NULL", "all of A's and all of B's", "A's rows with no match (anti-join)", "each row of A with each row of B (no ON)"],
    ejemplos: [
      {
        titulo: "Each film with the parts in its cast",
        comentarios: [
          "`FROM peliculas P` and `INNER JOIN reparto R`: the two tables, with the aliases `P` and `R`.",
          "`ON P.pk_id_pelicula = R.pk_fk_id_pelicula`: each part in the cast goes with the film whose id matches.",
          "You get **17 rows**, one per part: Memoria prestada comes out 5 times because it has 5 actors. La trinchera blanca **doesn't come out**: it has nobody in the cast.",
        ],
        minireto: { pregunta: "Change `INNER JOIN` to `LEFT JOIN`. Before running it: how many rows will come out and what happens to La trinchera blanca?", respuesta: "**18 rows**: the 17 from before plus La trinchera blanca, with an empty `rol` (`NULL`). The `LEFT JOIN` doesn't leave out any film, even if it has no match." },
      },
      {
        titulo: "The most expensive shipments and their shipper's name",
        comentarios: [
          "`orders` stores the shipper as a number (`ship_via`); the name is in `shippers`.",
          "`ON O.ship_via = S.shipper_id`: the key has a different name in each table, but it's the same data.",
          "`WHERE`: after the JOIN you filter as usual. You get the 13 shipments above €500, each with its shipper: United Package has 10.",
        ],
        minireto: { pregunta: "Remove the `ON` line and run it. What does the app tell you?", respuesta: "That the `ON` is missing: without it, PostgreSQL doesn't know which shipper goes with each order." },
      },
      {
        titulo: "Two JOINs in a row (product, category and supplier)",
        comentarios: [
          "The first `JOIN` brings the category name; the second, the supplier's. Each with its `ON`.",
          "Both new tables are joined to `products`, which is the one with the two keys (`category_id` and `supplier_id`).",
          "The `WHERE` leaves the 5 sold-out products: now you know which supplier to call.",
        ],
        minireto: { pregunta: "Write `SELECT P.product_name, company_name …`, without the `S.`. Does it work? And with `category_id` without an alias?", respuesta: "`company_name` does work: it's only in `suppliers` (out of the three tables). `category_id` gives an **ambiguous** column error: it's in `products` and in `categories`, and you have to say which: `P.category_id`." },
      },
      {
        titulo: "Anti-join: shippers that haven't carried any order",
        comentarios: ["`LEFT JOIN`: you get every shipper, including the ones with no orders (with the columns of `orders` empty).", "`WHERE O.order_id IS NULL`: keeps only those, the ones that found no match.", "You get 3: Alliance Shippers, UPS and DHL. The other three have carried orders."],
        minireto: { pregunta: "Change `LEFT JOIN` to `JOIN`. How many rows come out now? Why?", respuesta: "**None**. With `INNER JOIN` the shippers with no orders are gone, so there's no row left with an empty `order_id`." },
      },
    ],
    erroresTipicos: [
      "Forgetting the `ON`: each `JOIN` needs its condition. Without it, an error (or, with `CROSS JOIN`, every combination).",
      "**Ambiguous** column: `employee_id` is in `orders` and in `employees`. You have to say which: `O.employee_id`.",
      "Using the table's name after giving it an alias: with `FROM orders O`, you write `O.order_id`, not `orders.order_id`.",
      'Using `INNER JOIN` when you\'re asked for "all" (including the ones with no match): rows are lost. For that there\'s the `LEFT JOIN`, with the table you want complete in the `FROM`.',
    ],
  },
  ejercicios: {
    e1: {
      enunciado: "Look at the two tables. How many rows does this query return?",
      opciones: [
        [null, "The 17 parts in the cast, each with its film, plus **La trinchera blanca** (id 16), which has no cast: the `LEFT JOIN` leaves it with an empty `rol`."],
        [null, "An `INNER JOIN` would give that, as it skips La trinchera blanca. The `LEFT JOIN` doesn't leave out any film."],
        [null, "There are 8 films, but a film with several actors comes out once **for each part**."],
        [null, "That's 8 × 17: every combination. It would be a `CROSS JOIN`, without `ON`."],
      ],
    },
    e2: {
      enunciado: "Logistics wants the **6 shippers** in the `shippers` table, each with its orders, **including the ones that haven't carried any**. Which `FROM` and `JOIN` do you need?",
      opciones: [
        [null, "The table you want complete (`shippers`) goes in the `FROM`, and the `LEFT JOIN` keeps the shippers with no orders, with `NULL` in the columns of `orders`."],
        [null, "The `INNER JOIN` only leaves the ones with a match: the 3 shippers with no orders disappear."],
        [null, "This way the complete table is `orders`: you get every order, but a shipper with no orders never comes out."],
        [null, "The `CROSS JOIN` puts each shipper with **every** order, whether it's theirs or not."],
      ],
    },
    e3: {
      enunciado: "The sales rep for **Portugal** wants their orders with the company's name, not its code. Complete the query. In `orders`, the customer is in `customer_id`, the same as in `customers`.",
      pistas: ["You need the word that joins the second table, the one that introduces the condition and the alias of `customers`.", "`JOIN` · `ON` · `C` (the alias you gave `customers` in the `JOIN` line)."],
      explicacion: ["The order and its date (from `orders`) and the company's name (from `customers`).", "The orders table, with the alias `O`.", "The customers table is joined, with the alias `C`. `JOIN` on its own is the same as `INNER JOIN`.", "Each order goes with the customer that has the same id.", "Only the ones from Portugal: 13 orders from 2 companies."],
      errores: ["Writing `customer_id` without an alias in the `ON`: it's in both tables, and PostgreSQL doesn't know which one you mean."],
    },
    e4: {
      enunciado: "With the films database: get the **name** (`nombre`) of each actor (`actor`) next to the **role** (`rol`) they played (`reparto`). Each actor comes out once for each part.",
      pistas: ["The name is in `actor` and the role in `reparto`. Which column in `reparto` says which actor it is?", null],
      explicacion: ["The name (from `actor`) and the part (from `reparto`).", "The actors table, with the alias `A`.", "The cast is joined, with the alias `R`.", "The key: the actor's id, which in `reparto` is a foreign key (fk). You get 17 rows: Bruno Iriarte, for example, comes out 3 times."],
      errores: ["Joining by `pk_fk_id_pelicula`: it's the **film's** id, not the actor's, and it matches each actor with parts that aren't theirs."],
    },
    e5: {
      enunciado: "Some orders **haven't been shipped yet** (empty `shipped_date`) and someone has to explain why. List them with the **full name** of the employee in charge, in a single column (`first_name`, a space and `last_name`). Get `order_id` and `responsable`.",
      pistas: ["First the `JOIN` between `orders` and `employees`; then, the `WHERE` for the ones with no shipping date. You join the full name with `CONCAT` (topic 4).", 'The key has the same name in both tables: `ON O.employee_id = E.employee_id`. That\'s why you have to put the alias in front. And "empty" is `IS NULL`.'],
      explicacion: ["The order and the employee's full name: first name, a space and last name.", "The orders.", "The employees.", "The same column in both tables: with the alias in front, there's no doubt which is which.", "The 21 pending orders. Margaret Peacock has 5 and Laura Callahan, 4."],
      errores: ["Writing `ON employee_id = employee_id`: PostgreSQL doesn't know which table each one is from (ambiguous column).", "Writing `= NULL`: there's no error, but you get 0 rows.", 'Forgetting the space: `CONCAT(E.first_name, E.last_name)` gives "NancyDavolio".'],
    },
    e6: {
      enunciado: "Purchasing wants to talk to the suppliers that have left us with **a withdrawn product** (`discontinued = 1` in `products`). Get a list **without repeats** with their name (`company_name`, in `suppliers`).",
      pistas: ["Join `products` to `suppliers` by `supplier_id`, filter the withdrawn ones and keep only the supplier's name.", "A supplier comes out as many times as it has withdrawn products: `SELECT DISTINCT S.company_name` leaves one of each."],
      explicacion: ["The supplier's name, without repeats.", "The products.", "Their suppliers.", "The shared key.", "Only the 10 withdrawn products. 9 suppliers are left: Plutzer has two."],
      errores: ["Forgetting the `DISTINCT`: you get 10 rows, and purchasing would call Plutzer twice."],
    },
    e7: {
      enunciado: "Purchasing wants to know **how many products** there are in each category, but with the category's **name** (it's in `categories`), not its number. Get `category_name` and `num_productos`.",
      pistas: ["First the `JOIN` to have the category name on each product; then, group as in topic 7.", null],
      explicacion: ["The category's name and how many products it has.", "The products.", "Their categories.", "Each product with its category.", "One group per category: you get 8. Confections has 13 products, the most of all."],
      errores: ["Grouping by `category_id` and showing `category_name`: the name isn't in the `GROUP BY` and it gives an error. Group by the column you show."],
    },
    e8: {
      enunciado: "A customer calls about order **10273** and all you can see is codes. For each line of that order, get the product's name (`product_name`), its category's (`category_name`) and the quantity (`quantity`).",
      pistas: ["You need **two** `JOIN`s, in a chain: from `order_details` to `products`, and from `products` to `categories`.", "`JOIN products P ON D.product_id = P.product_id` and then `JOIN categories C ON P.category_id = C.category_id`."],
      explicacion: ["One column from each table.", "The order's lines, with the product's id.", "First JOIN: the product…", "…joined by `product_id`.", "Second JOIN: the category…", "…which is in `products`, not in the order's lines.", "5 lines. The largest, 60 units of Boston Crab Meat (Seafood)."],
      errores: ["Joining `categories` to `order_details`: they have no column in common. You have to go through `products`.", "Putting both `ON`s together at the end: each `ON` goes right after its `JOIN`."],
    },
    e9: {
      enunciado: "This query should get the **late** orders with the employee's number and name (`order_id`, `employee_id` and `first_name`), but it gives an error. It has **two** mistakes to do with aliases: run it, read the message and fix them one at a time.",
      pistas: ["The first mistake is in the `ON`: you gave `orders` an alias in the `FROM`. What is it called now?", "The second: `employee_id` is in both tables. In the `SELECT`, say which: `O.employee_id`."],
      explicacion: ["`employee_id` is in `orders` and in `employees`: you have to say which (either works, because the `ON` makes them equal). `order_id` is only in `orders`, but it's clearer with the alias.", "From here on, `orders` is called `O`.", "And `employees` is called `E`.", "It used to say `orders.employee_id`: with an alias, you have to use the alias.", "The 37 late orders."],
      errores: ["Removing the aliases from the `FROM` so that `orders.employee_id` works: that's fine too, but then every column is written with the table's long name."],
    },
    e10: {
      enunciado: "Marketing wants the **customers who haven't placed any order** (`company_name`), to send them an offer. This query gives no error, but it **returns no rows**. Fix it.",
      pistas: ["With `JOIN` (which is `INNER JOIN`), do the customers with no match in `orders` come out?", "To keep the ones with **no** match, they have to be there first: change the type of `JOIN`."],
      explicacion: ["The customer's name.", "All the customers.", "With `LEFT JOIN` you get them all, including the ones with no orders (with the columns of `orders` empty).", "Each customer with their orders.", "Keeps the ones with no match: 2 customers (Paris spécialités and FISSA)."],
      errores: ["Writing `WHERE O.order_id = NULL`: with `NULL` it's always `IS NULL` (topic 4)."],
    },
    e11: {
      contexto: "If a country has suppliers **and** customers, the product can go straight from one to the other without passing through the warehouse. Logistics wants to know, in **each country with suppliers**, how many suppliers and how many customers there are. Countries with no suppliers don't matter, but one with suppliers and no customers does have to come out (with 0).",
      enunciado: "Join `suppliers` and `customers` by country (`country`) and get `country`, `proveedores` and `clientes`.",
      pistas: ["The table you want complete is the suppliers one: it goes in the `FROM`, with a `LEFT JOIN` to customers. Then, `GROUP BY S.country`.", "Careful when counting: in France there are 3 suppliers and 11 customers, and the JOIN creates 3 × 11 = 33 rows. Count each one just once with `COUNT(DISTINCT S.supplier_id)` and `COUNT(DISTINCT C.customer_id)`."],
      explicacion: ["The country (from the suppliers table).", "How many **distinct** suppliers: the JOIN repeats each one once per customer in its country.", "How many distinct customers. `COUNT` doesn't count `NULL`s, so the countries with no customers give 0.", "All the countries with suppliers.", "`LEFT` so as not to lose the countries with no customers.", 'The "key" here is the country: it isn\'t an id, but it works for matching.', "One row per country: 16. The best ones to try are the United States (4 and 13), France and Germany (3 and 11 each)."],
      errores: ["Using `COUNT(*)`: in France you'd get 33 in both columns, because it counts the rows of the JOIN, not the companies.", "Using `JOIN` instead of `LEFT JOIN`: Australia, Japan, the Netherlands and Singapore disappear, as they have no customers."],
    },
    e12: {
      contexto: "Logistics is going to renegotiate the contracts with the shippers and wants to see **how many orders each one has carried**. There are 6 shippers in the `shippers` table, and some haven't carried any: they have to come out too, with **0**.",
      enunciado: "Get `company_name` and `pedidos` for the 6 shippers, sorted from **most to fewest orders** and, if they tie, by name (A → Z).",
      pistas: ["All the shippers, with or without orders: `shippers` in the `FROM` and a `LEFT JOIN` to `orders`. Then, group and sort.", "For the ones with no orders to give 0, count a column from `orders`: `COUNT(O.order_id)`. `COUNT(*)` would count the row with `NULL` and give 1."],
      explicacion: ["`COUNT(columna)` doesn't count `NULL`s: a shipper with no orders gives 0.", "The 6 shippers.", "`LEFT` so the ones with no orders aren't lost.", "Each table's key.", "One group per shipper.", "From most to fewest: United Package (326), Federal Shipping (255), Speedy Express (249) and the three with no orders, by name."],
      errores: ["`COUNT(*)`: Alliance Shippers, DHL and UPS come out with 1 instead of 0.", "`JOIN` instead of `LEFT JOIN`: you only get 3 shippers."],
    },
  },
  chuleta: {
    bullets: [
      "`FROM A JOIN B ON A.clave = B.clave`: puts each row of A with the ones in B that have the same key.",
      "Alias: `FROM orders O` → `O.order_id`. With an alias, the table is no longer called by its name.",
      "Column in both tables (ambiguous): put the alias in front, `O.employee_id`.",
      "`INNER JOIN` (= `JOIN`): only the rows with a match. `LEFT JOIN`: all the ones on the left (no match, `NULL`).",
      "`RIGHT JOIN`: all the ones on the right. `FULL OUTER JOIN`: all from both. `CROSS JOIN`: every combination.",
      "Anti-join: `LEFT JOIN … WHERE B.clave IS NULL` → A's rows with no match.",
      "Several JOINs in a row, each with its `ON`. When counting after a LEFT JOIN: `COUNT(B.columna)` (`NULL`s don't count).",
    ],
  },
  test: [
    { pregunta: "Which rows does an `INNER JOIN` return?", opciones: ["Only the ones with a match in both tables", "All the ones in the table on the left", "All the ones in both tables", "Every possible combination"], explicacion: "Only the rows whose key appears in both tables. All the ones on the left is the `LEFT JOIN`; all from both, the `FULL OUTER JOIN`; and every combination, the `CROSS JOIN`." },
    { pregunta: "In a `LEFT JOIN`, what happens to a row of the table on the left that has no match?", opciones: ["It comes out, with the other table's columns empty (NULL)", "It doesn't come out", "It comes out repeated once for each row of the other table", "It gives an error"], explicacion: "The `LEFT JOIN` keeps every row on the left. If they find no match, what comes from the other table is `NULL`. That's why it works for the anti-join (`WHERE B.clave IS NULL`)." },
    { pregunta: "Look at the tables. What does this query return?", opciones: ["La trinchera blanca", "No rows", "All 8 films", "Cartas a Lisboa"], explicacion: "It's an anti-join: the only film with nobody in the cast is La trinchera blanca (id 16), so it's the only one left with the columns of `reparto` empty." },
    { pregunta: "With `FROM orders O JOIN employees E ON …`, why does `SELECT employee_id` give an error?", opciones: ["Because employee_id is in both tables and there's no way to know which", "Because employee_id doesn't exist in either table", "Because in a JOIN you can't choose columns, only *", "Because it has to be written in quotes"], explicacion: "It's an **ambiguous** column: it's in `orders` and in `employees`. You fix it by saying which table you want it from: `O.employee_id` or `E.employee_id`." },
    { pregunta: "Table A has IDs 1 and 2, and table B has IDs 2 and 3. How many rows does `A FULL OUTER JOIN B ON A.ID = B.ID` give?", explicacion: "You get all the ones from both tables: 1 (no match in B), 2 (with a match) and 3 (no match in A). The 2 comes out just once because they are matched." },
  ],
};
