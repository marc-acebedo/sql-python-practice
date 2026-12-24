// SQL 7 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-07.js.
export default {
  paraQue: 'In topic 6 you got **one** number for the whole table: 37 late orders. But management wants the detail: "how many late ones **per year**?", "which shipper has the most?", "which countries have more than 50 orders?". With `GROUP BY` you get one result **for each group**, and with `HAVING` you keep only the groups you care about.',
  explicacion: {
    bullets: [
      "`GROUP BY columna` puts together the rows that have the **same value** in that column. The aggregate (`COUNT`, `SUM`, `AVG`…) is worked out **in each group**: you get one row per group.",
      "The `SELECT` can only have the **columns in the `GROUP BY`** and **aggregate functions**. Any other column gives an error.",
      "You can group by **several columns**, separated by commas: `GROUP BY ship_via, anio` gives one group for each combination of shipper and year.",
      "`HAVING` filters **groups** using the result of an aggregate: `HAVING COUNT(1) > 1`. It's optional and goes after the `GROUP BY`.",
      "**`WHERE` or `HAVING`**: the `WHERE` removes **rows before** grouping; the `HAVING` removes **groups afterwards**. If the condition has `COUNT`, `SUM`… it's `HAVING`.",
      "Order of the clauses: `SELECT` · `FROM` · `WHERE` · `GROUP BY` · `HAVING` · `ORDER BY` (and `LIMIT`). You can use them all at once.",
      "In PostgreSQL you can group and sort by the **alias** (`GROUP BY anio`), but you **can't** use it in the `HAVING`: there you repeat the function (`HAVING COUNT(*) > 5`).",
    ],
    sintaxis: ["The group's column and each group's aggregate.", "The table.", "1. Removes rows before grouping (optional).", "2. One group for each position.", "3. Removes the groups that don't meet the condition (optional).", "4. Sorts the result (optional)."],
    operadoresTitulo: "The clauses, in the order you write them",
    operadoresColumnas: ["Clause", "What it does"],
    operadores: ["which columns and aggregates come out", "from which table", "filters rows, before grouping", "forms the groups", "filters groups, with an aggregate", "sorts the result", "keeps the first rows"],
    ejemplos: [
      {
        titulo: "Employees by position, with all the clauses",
        comentarios: [
          "`WHERE Posición <> 'Caja'`: before grouping, Nuria, who runs the till, is left out.",
          "`GROUP BY Posición`: 4 groups are left: Ventas (3), Almacén (2), Encargada (1) and Diseño (1).",
          "`HAVING COUNT(1) > 1`: only the groups with more than one employee → Ventas and Almacén.",
          "`ORDER BY COUNT(1) DESC`: from most to fewest employees. Ventas 3, Almacén 2.",
        ],
        minireto: { pregunta: "Delete the `HAVING` line and run it. How many rows come out now?", respuesta: "4: Ventas 3, Almacén 2, and Encargada and Diseño with 1 each. Without `HAVING` no group is removed (Caja is still out because of the `WHERE`)." },
      },
      {
        titulo: "Expensive shipments in each year",
        comentarios: ["`WHERE`: first only the 73 orders with more than €200 of freight are kept.", "`GROUP BY anio`: they are grouped by the year of the order. You can use the alias `anio`.", "`COUNT(*)` counts each year's: 8 in 1996, 39 in 1997 and 26 in 1998 (8 + 39 + 26 = 73)."],
        minireto: { pregunta: "Add `ship_via` to the `SELECT` and to the `GROUP BY` (`GROUP BY anio, ship_via`). What changes?", respuesta: "Now you get one row for each combination of year and shipper: 9 rows (3 years × 3 shippers). For example, shipper 2 carried 15 expensive shipments in 1997." },
      },
    ],
    erroresTipicos: [
      "Putting a column in the `SELECT` that isn't in the `GROUP BY`: `SELECT ship_country, ship_city, COUNT(*) … GROUP BY ship_country` gives an error.",
      "Filtering an aggregate in the `WHERE` (`WHERE COUNT(*) > 5`): it gives an error. It goes in the `HAVING`.",
      "Writing the `WHERE` after the `GROUP BY`: the order is `WHERE` → `GROUP BY` → `HAVING`.",
      "Using the alias in the `HAVING` (`HAVING pedidos > 50`): it gives an error. Repeat the function: `HAVING COUNT(*) > 50`.",
    ],
  },
  videos: [
    { nota: "It uses MySQL: `GROUP BY` with `AVG`, `MAX`, `MIN` and `COUNT` is written the same as in PostgreSQL. At the end it goes over `ORDER BY` (topic 3)." },
    { nota: "The difference between filtering rows (`WHERE`) and filtering groups (`HAVING`). The same in PostgreSQL, except that here you can't use the alias in the `HAVING`." },
  ],
  ejercicios: {
    e1: {
      enunciado: "Look at the Empleados table. What does this query return?",
      opciones: [
        ["Ventas 3 and Almacén 2", "5 groups are formed (one per position) and the `HAVING` leaves only the ones with more than 1 employee."],
        ["All 5 positions, each with its number of employees", "You'd get that without the `HAVING`. Here the groups with a single employee are removed."],
        ["A single row with the number 8", "That would be without `GROUP BY`: with it you get one row for each position."],
        ["An error: COUNT can't be used with GROUP BY", "Exactly the opposite: `GROUP BY` is almost always used with an aggregate such as `COUNT`."],
      ],
    },
    e2: {
      enunciado: "You want the countries with **more than 10 late orders**. In which order do you write the clauses?",
      opciones: [
        ["SELECT · FROM · WHERE · GROUP BY · HAVING · ORDER BY", "It's the right order: the `WHERE` filters the late ones, they are grouped by country and the `HAVING` filters the groups."],
        ["SELECT · FROM · GROUP BY · WHERE · HAVING · ORDER BY", "The `WHERE` always goes **before** the `GROUP BY`: it filters rows before grouping."],
        ["SELECT · FROM · WHERE · HAVING · GROUP BY · ORDER BY", "The `HAVING` filters groups, so it goes **after** forming them with `GROUP BY`."],
        ["SELECT · FROM · ORDER BY · WHERE · GROUP BY · HAVING", "The `ORDER BY` goes almost at the end: only the `LIMIT` goes after it."],
      ],
    },
    e3: {
      enunciado: "A product has to be restocked when there are fewer units left (`units_in_stock`) than its warning level (`reorder_level`). Complete the query to get **how many products have to be restocked in each category**.",
      pistas: ["The first gap is the function that **counts** rows.", "The second gap is the clause that forms one group for each category (two words)."],
      explicacion: ["The category.", "How many products there are in each group.", "The catalogue.", "Before grouping, only the ones below the warning level: 18.", "One group per category: you get 7. Category 6 doesn't appear, because it has none."],
      errores: ["Without `GROUP BY` you get an error: `category_id` can't be left loose next to `COUNT(*)`."],
    },
    e4: {
      enunciado: "To review the catalogue: get, **for each category** (`category_id`), the **number of products** and their **average price** rounded to **2 decimals**.",
      pistas: ["Group by `category_id` and put that column and two aggregates in the `SELECT`.", "`COUNT(*)` and `ROUND(AVG(unit_price)::numeric, 2)`, with `GROUP BY category_id`."],
      explicacion: ["The group's column.", "How many products each category has.", "Each category's average price, rounded (`unit_price` is `real`).", "The products table.", "One group per category: 8 rows. Category 6 is the most expensive on average (54.01)."],
      errores: ["Forgetting `category_id` in the `SELECT`: you get the numbers, but you don't know which category each one belongs to."],
    },
    e5: {
      enunciado: "If a supplier lets us down, how many products can't we sell? Get, **for each supplier** (`supplier_id`), **how many products** they supply us with. They are in the `products` table.",
      pistas: ["`products` has one row per product, with its supplier's id. Group by supplier and count.", null],
      explicacion: ["The supplier.", "How many rows (products) there are in the group.", "The catalogue.", "One group per supplier: 29 rows. Suppliers 7, 8 and 12 supply 5 products each; supplier 10, just 1."],
      errores: ["Grouping by `product_id`: each product would be its own group and you'd get 77 rows with a 1."],
    },
    e6: {
      enunciado: "The company wants to grow in southern Europe. How many orders have come from **Spain, Italy and Portugal** (`Spain`, `Italy`, `Portugal`) **in each year**? Get the country (`ship_country`), the year of the order and the number of orders.",
      pistas: ["Filter the three countries with `WHERE` and group by **two** columns: the country and the year.", "`GROUP BY ship_country, anio` (or repeat `EXTRACT(YEAR FROM order_date)` instead of the alias)."],
      explicacion: ["The destination country.", "The year of the order.", "The orders for each combination.", "The orders table.", "Only those three countries.", "One group for each country and year: 9 rows. Spain goes from 5 orders in 1997 to 12 in 1998, even though 1998 only runs until May."],
      errores: ["Grouping only by `ship_country`: it gives an error, because the year is left loose in the `SELECT`.", "The order of the columns inside the `GROUP BY` doesn't matter: `GROUP BY anio, ship_country` forms the same groups."],
    },
    e7: {
      enunciado: "Logistics wants to know which countries we ship a lot to: get the **shipping countries** (`ship_country`) with **more than 50 orders** and how many orders each one has.",
      pistas: ['Group by country and count. The condition "more than 50" is about the **result of the count**: `WHERE` or `HAVING`?', "`HAVING COUNT(*) > 50`, after the `GROUP BY ship_country`."],
      explicacion: ["The country.", "Each country's orders.", "The orders table.", "One group per country (21 countries).", "The groups with more than 50 are kept: Germany and the USA (122 each), Brazil (83), France (77) and the UK (56)."],
      errores: ["`WHERE COUNT(*) > 50` gives an error: the `WHERE` can't use aggregates.", "`HAVING pedidos > 50` gives an error in PostgreSQL: the alias doesn't exist yet in the `HAVING`."],
    },
    e8: {
      enunciado: "The most ordered products can never run out. Get the **products that appear in more than 50 orders**. In `order_details` there's one row for each product in each order. Get the `product_id` and the number of orders.",
      pistas: ["Group the lines by product and count how many each one has.", "Filter the groups with `HAVING COUNT(*) > 50`."],
      explicacion: ["The product.", "How many orders it's in: each row is a different order.", "The order lines.", "One group per product (77).", "Only 4 go above 50: product 59 (54 orders) and products 24, 31 and 60 (51 each). Product 56 stays at exactly 50, and doesn't get in."],
      errores: ["Putting `COUNT(*) > 50` in the `WHERE`: it gives an error, because there are no groups yet at that point.", "Using `SUM(quantity)`: that's the units sold, not the orders."],
    },
    e9: {
      enunciado: "We want the number of orders **by shipping country and city**, but the query gives an error. Fix it.",
      pistas: ['Run it and read the error: which column is "loose"?', "All the columns in the `SELECT` that aren't aggregates have to be in the `GROUP BY`."],
      explicacion: ["Country, city and count.", "The orders table.", "One group for each country–city pair: 70 rows. For example, Sevilla (Spain) has 10."],
      errores: ["Removing `ship_city` from the `SELECT` also removes the error, but then you don't get what is asked for: the orders by city."],
    },
    e10: {
      enunciado: "Sales wants the customers who have placed **20 orders or more**, with their number of orders. The query gives an error. Fix it.",
      pistas: ["Run it: the error says you can't use an aggregate in the `WHERE`.", "The condition on `COUNT(*)` goes in the `HAVING`, **after** the `GROUP BY`."],
      explicacion: ["The customer and their orders.", "The orders table.", "One group per customer.", "Only the groups with 20 or more: SAVEA (31), ERNSH (30) and QUICK (28)."],
      errores: ["Moving the line but leaving `WHERE` before the `GROUP BY` with the `COUNT`: it still gives an error. It has to be `HAVING`."],
    },
    e11: {
      contexto: "Logistics can open a small warehouse in **three countries** so that orders leave sooner. It wants to put them where most orders are delayed in the central warehouse.",
      enunciado: 'An order is "slow" if it takes **more than 20 days** to leave (`shipped_date - order_date`). Get the `ship_country` and the **number of slow orders** of the **3 countries** that have the most, **from most to fewest**.',
      pistas: ["Filter the slow ones, group by country and count. Then sort and keep the first few.", "`ORDER BY COUNT(*) DESC` and `LIMIT 3` at the end (topic 3)."],
      explicacion: ["The country.", "Its slow orders.", "The orders table.", "Only the ones that took more than 20 days.", "One group per country.", "From most to fewest (`ORDER BY lentos DESC` works too).", "The United States (12), Germany (9) and France (8). Careful: they are also among the ones that buy the most. Before opening anything, you should look at what **share** of their orders leaves late."],
      errores: ["Forgetting the `DESC`: you'd get the countries with the **fewest** slow orders.", "Putting the `LIMIT` before the `ORDER BY`: it gives an error; `LIMIT` always goes at the end."],
    },
    e12: {
      contexto: "Management wants to look after the **products that keep the company going**: the ones that have brought in more than **45,000** in total. The amount of each line is `quantity × unit_price × (1 − discount)`.",
      enunciado: "Get the `product_id` and the **revenue** (`facturado`, rounded to **2 decimals**) of the products above 45000, **from highest to lowest revenue**.",
      pistas: ['Group the lines by product and add up the amount of each one. The condition "above 45000" is about that sum.', "In the `HAVING` repeat the whole `SUM(…)` (the alias doesn't work there) and sort with `ORDER BY facturado DESC`."],
      explicacion: ["The product.", "The sum of all its sales, rounded.", "The order lines.", "One group per product.", "Only the ones that bring in the most. You have to repeat the calculation: the alias `facturado` doesn't exist in the `HAVING`.", "In the `ORDER BY` the alias does work. You get 5 out of 77; the first, product 38, brings in 141396.74 all by itself."],
      errores: ["Putting the condition in the `WHERE`: it gives an error, because it's about a sum.", "Rounding each line before adding up: the total is off by a few cents. Add up first and round at the end."],
    },
  },
  chuleta: {
    bullets: [
      "`GROUP BY col`: one row **per group**; the aggregate is worked out in each group.",
      "In the `SELECT`: only columns from the `GROUP BY` and aggregates.",
      "Several columns: `GROUP BY a, b` → one group per combination.",
      "`WHERE` filters **rows** before · `HAVING` filters **groups** afterwards.",
      "If the condition has `COUNT`, `SUM`, `AVG`… → `HAVING`.",
      "Order: `SELECT` · `FROM` · `WHERE` · `GROUP BY` · `HAVING` · `ORDER BY` · `LIMIT`.",
      "The alias works in `GROUP BY` and `ORDER BY`, not in `HAVING`.",
    ],
  },
  test: [
    { pregunta: "What is `HAVING` for?", opciones: ["Filtering groups using the result of an aggregate", "Filtering rows before grouping", "Sorting the groups", "Choosing which column to group by"], explicacion: "`HAVING` filters **groups** after the `GROUP BY` (for example, `HAVING COUNT(1) > 1`). Rows are filtered earlier with `WHERE`." },
    { pregunta: "Look at the Empleados table. How many rows does the query return?", explicacion: "One row for each distinct position: Encargada, Ventas, Almacén, Diseño and Caja. The 8 employees are split into 5 groups." },
    { pregunta: "You want the customers with **more than 10 orders**. Which condition do you write?", explicacion: "The condition is about each group's count, so it goes in the `HAVING`. The `WHERE` doesn't accept aggregates and always goes before the `GROUP BY`." },
    { pregunta: "`SELECT ship_country, ship_city, COUNT(*) FROM orders GROUP BY ship_country` gives an error. Why?", opciones: ["Because ship_city is in the SELECT and not in the GROUP BY", "Because you can only group by one column", "Because COUNT(*) has to go first", "Because a HAVING is missing"], explicacion: "Each country has several cities: a country's row has no room for a single city. Either you put `ship_city` in the `GROUP BY`, or you remove it from the `SELECT`." },
    { pregunta: "In PostgreSQL, if you put `COUNT(*) AS pedidos` in the `SELECT`, where can you use the alias `pedidos`?", opciones: ["In the ORDER BY, but not in the HAVING or the WHERE", "In the HAVING and in the ORDER BY", "Anywhere in the query", "Nowhere"], explicacion: "`ORDER BY pedidos DESC` works. In the `HAVING` and the `WHERE` you have to repeat the function: `HAVING COUNT(*) > 5`." },
  ],
};
