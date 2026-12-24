// SQL 8 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-08.js.
export default {
  paraQue: 'Purchasing wants the products **marked**: do they need restocking, yes or no? HR wants to know who is close to retiring, and sales wants each order with its size: "Pequeño", "Mediano" or "Grande". With `CASE WHEN` you create a new column with a **label** depending on some conditions, and with `GROUP BY` you count how many rows there are in each **segment**.',
  explicacion: {
    bullets: [
      "`CASE` is SQL's **\"if… then… otherwise…\"** (the IF-THEN-ELSE of other languages). It creates a **new column** whose value depends on some conditions.",
      "It goes through the `WHEN`s **in order** and returns the `THEN` of the **first one that is met**. The next ones aren't looked at.",
      "`ELSE` is the value when none is met. If there's no `ELSE`, those rows come out **empty (`NULL`)**.",
      "It **always** ends with `END`. After that, `AS nombre` gives the column its name.",
      "Conditions are written as in the `WHERE`: `>`, `=`, `BETWEEN`, `IN`, `IS NULL`, `AND`/`OR` and functions such as `DATE_PART`.",
      "The result can be a **label** (`'Caro'`, in quotes), **`True`/`False`** (without quotes) or a number. Every `THEN` and the `ELSE`, of the same type.",
      "**Segmenting**: a `GROUP BY` on the alias of the `CASE` counts how many rows there are for each label. Inside an aggregate, `SUM(CASE WHEN … THEN 1 ELSE 0 END)` counts the rows that meet something.",
    ],
    sintaxis: ["Starts the column with conditions.", "If the condition is met, the row gets this label. There can be several WHENs.", "If no WHEN is met (optional; without it, NULL).", "Closes the CASE (required) and gives the column its name."],
    operadoresTitulo: "What CASE is used for",
    operadoresColumnas: ["Use", "What it does"],
    operadores: ["gives a text depending on the condition", "marks whether it's met or not (without quotes)", "several WHENs, from the most demanding to the least", "GROUP BY on the alias of the CASE", "adds 1 for each row that meets it"],
    ejemplos: [
      {
        titulo: "Who is retiring soon?",
        comentarios: [
          "`WHERE Edad > 50`: first the over-50s are kept: Rosa (54), Esteban (64) and Pilar (58).",
          "`WHEN Edad > 60 THEN 'Se jubila pronto'`: Esteban is 64, so he gets that label.",
          "`ELSE 'Le quedan años'`: Rosa and Pilar don't meet the `WHEN`, so they get the one in the `ELSE`.",
          "`END AS DesEdad`: closes the `CASE` and calls the new column `DesEdad`.",
        ],
        minireto: { pregunta: "Delete the `ELSE` line and run it. What comes out in `DesEdad` for Rosa and Pilar?", respuesta: 'It comes out empty (`NULL`): they don\'t meet the `WHEN` and there\'s no `ELSE` any more to give them a value. Esteban is still "Se jubila pronto".' },
      },
      {
        titulo: "Products by stock level",
        comentarios: [
          "`units_in_stock` is the units left of each product in the warehouse.",
          "Each `WHEN` looks at a range; the `ELSE` collects the ones that don't fit in any.",
          "`GROUP BY existencias`: groups by the label of the `CASE` and `COUNT(*)` counts the products at each level. You can group by the alias.",
          "You get 29 with few units, 28 normal and 20 with many: all 77 products.",
        ],
        minireto: { pregunta: "There are three products with **exactly 20 units**. Which level do they come out in? Look at the two `BETWEEN`s.", respuesta: "In 'Pocas'. `BETWEEN 0 AND 20` includes 20, and the `CASE` keeps the **first** `WHEN` that is met, so it never gets to the 'Normal' one. To stop them overlapping, `BETWEEN 0 AND 19` is better." },
      },
    ],
    erroresTipicos: [
      "Forgetting the `END`: it gives a syntax error. Every `CASE` closes with `END` (and then the `AS`).",
      "Putting the `WHEN`s in the wrong order: with `WHEN Edad >= 30` before `WHEN Edad >= 60`, nobody reaches '60+'. Go from the most demanding to the least.",
      "Forgetting the `ELSE`: the rows that don't meet any `WHEN` come out empty (`NULL`).",
      "Using the alias of the `CASE` in the `WHERE` (`WHERE gama = 'Caro'`): it gives an error, because the `WHERE` goes before the aliases. Repeat the condition: `WHERE unit_price >= 50`.",
    ],
  },
  videos: [{ nota: "It uses MySQL, but `CASE WHEN … THEN … ELSE … END` is written the same in PostgreSQL. It does age ranges and pay rises depending on conditions." }],
  ejercicios: {
    e1: {
      enunciado: "Look at the Empleados table. What does this query return for **Sonia** (40)?",
      opciones: [
        ["'Media'", "40 isn't less than 30, so the first `WHEN` isn't met. 40 is less than 50: she gets 'Media' and it doesn't look any further."],
        ["'Junior'", "Only the under-30s get 'Junior' (Lucas, who is 26). Sonia is 40."],
        ["'Sénior'", "The `ELSE` is only for those who don't meet any `WHEN`, and Sonia meets `Edad < 50`."],
        ["NULL (empty)", "You'd get `NULL` if no `WHEN` were met and there were no `ELSE`. Here one is met."],
      ],
    },
    e2: {
      enunciado: "Look at the Empleados table. In this query the `WHEN`s are in this order. Which label comes out for **Esteban** (64)?",
      opciones: [
        ["'Adulto'", "64 > 30 is met in the **first** `WHEN`, and the `CASE` keeps that one. It never gets to look at the 'Sénior' one. That's why ranges go from the most demanding to the least."],
        ["'Sénior'", "Esteban meets both conditions, but the `CASE` keeps the **first** one that is met: `Edad > 30`."],
        ["'Adulto' and 'Sénior' (two rows)", "A `CASE` returns **a single value** per row: the one from the first `WHEN` that is met."],
        ["An error, because the conditions overlap", "SQL doesn't give an error if they overlap: the first one that is met simply wins."],
      ],
    },
    e3: {
      enunciado: "Every morning, the warehouse wants to see which products have to be ordered. Complete the query: get each product with a `hay_que_pedir` column that is **True** if there are fewer units left (`units_in_stock`) than its warning level (`reorder_level`) and **False** otherwise.",
      pistas: ['They are the four keywords of the structure: the one that starts it, the one after the condition, the "otherwise" one and the one that closes it.', null],
      explicacion: ["The product, what's left and its warning level.", "Starts the new column.", "If there's less left than the warning level, `True`. Without quotes: it's a true/false, not a text.", "Otherwise, `False`.", "Closes the `CASE` and gives it a name. Of the 77 products, 18 come out as `True`."],
      errores: ["Writing `'True'` in quotes: that way it's a text, not a true/false."],
    },
    e4: {
      enunciado: "The warehouse wants the list of **all the products** with their stock and an `estado` column that says **'Agotado'** if `units_in_stock` is 0 and **'Disponible'** otherwise. Get `product_name`, `units_in_stock` and `estado`.",
      pistas: ["A column with two possible labels: one `WHEN` for the condition and an `ELSE` for the rest.", null],
      explicacion: ["The product and its stock.", "Starts the column with conditions.", 'No units → "Agotado" (sold out).', 'All the others → "Disponible" (available).', "Closes the `CASE` and names the column. All 77 products come out; 5 are sold out."],
      errores: ["Adding a `WHERE units_in_stock = 0`: then you only get the 5 sold-out ones, and the task asks for **all** the products.", "The labels have to be written the same as in the task: `'agotado'` (in lower case) is a different text."],
    },
    e5: {
      enunciado: "To organise the catalogue, put each product in a **price range** (`unit_price`): **'Barato'** if it costs less than 20, **'Medio'** if it costs from 20 to less than 50 and **'Caro'** if it costs 50 or more. Get `product_name`, `unit_price` and `gama`.",
      pistas: ["Three labels: two `WHEN`s and an `ELSE`. Think about what order to put them in: the `CASE` keeps the **first** one that is met.", "Start with the cheapest: `WHEN unit_price < 20 THEN 'Barato'`. The next one, `WHEN unit_price < 50`, is only looked at by the ones at 20 or more."],
      explicacion: ["The product and its price.", "Starts the classification.", "Below 20.", "Only the ones at 20 or more get here (the cheap ones already have a label), so `< 50` is enough.", "The rest: 50 or more.", "All 77 products come out: 39 cheap, 31 medium and 7 expensive."],
      errores: ["Putting `WHEN unit_price < 50 THEN 'Medio'` first: the cheap ones also meet `< 50` and none would come out as 'Barato'.", "Using `<= 20` instead of `< 20`: one product costs exactly 20 and would fall in 'Barato' instead of 'Medio'."],
    },
    e6: {
      enunciado: "Shipments to Spain and Portugal are going to leave from a new warehouse. List **all the orders** with `order_id`, `ship_country` and an `almacen_nuevo` column that is **True** if the order goes to **Spain or Portugal** (`Spain`, `Portugal`) and **False** otherwise.",
      pistas: ['For "one of these two" you can use `IN` (topic 2).', "`WHEN ship_country IN ('Spain', 'Portugal') THEN True ELSE False`. `True` and `False` go **without quotes**."],
      explicacion: ["The order and its country.", "Starts the True/False column.", "One of the two countries → `True`.", "Any other → `False`.", "All 830 orders come out; 36 will go to the new warehouse."],
      errores: ["`THEN 'True' ELSE 'False'` with quotes gives texts, not true/false.", "`ship_country = 'Spain' OR 'Portugal'` gives an error: you have to repeat the column on each side of the `OR`, or use `IN`."],
    },
    e7: {
      enunciado: "Logistics wants the **status of each order from 1998**: **'Pendiente'** if it hasn't been shipped yet (empty `shipped_date`), **'Con retraso'** if it was shipped after the required date and **'A tiempo'** for the rest. Get `order_id` and `estado`.",
      pistas: ["Three labels and a year filter in the `WHERE`. How do you ask whether a column is empty? (topic 4).", "Use `WHEN shipped_date IS NULL THEN 'Pendiente'`. If you leave it out, the pending ones end up in the `ELSE` as 'A tiempo'."],
      explicacion: ["The order.", "Starts the status.", "No shipping date: it hasn't left yet. With `= NULL` it wouldn't work (topic 4).", "It was shipped later than requested.", "The rest: shipped on time.", "Closes the `CASE`.", "The orders table.", "Only the ones from 1998: 270 orders (21 pending, 8 late and 241 on time)."],
      errores: ["Without the `WHEN … IS NULL`, the comparison `shipped_date > required_date` with an empty date isn't met, and the 21 pending ones come out as 'A tiempo'.", "`WHEN shipped_date = NULL` is never met: with nulls, always `IS NULL`."],
    },
    e8: {
      enunciado: "Now sum up the price ranges: **how many products** are there in each one? Use the same ranges: **'Barato'** (less than 20), **'Medio'** (from 20 to less than 50) and **'Caro'** (50 or more). Get the `gama` and the number of products.",
      pistas: ["It's the `CASE` from the price range exercise, plus a `COUNT(*)`. To get one row per range, group (topic 7).", "Group by the alias of the `CASE`: `GROUP BY gama`."],
      explicacion: ["Two columns: the range and the count.", "The same classification as before…", "…less than 20,", "…from 20 to less than 50,", "…and 50 or more.", "With the alias `gama`, so you can group by it.", "How many products there are in each range.", "The products table.", "One group per label: Barato 39, Medio 31 and Caro 7."],
      errores: ["Grouping by `unit_price`: you get one group for each different price, not per range.", "Forgetting the `GROUP BY`: it gives an error, because the `CASE` is left loose next to `COUNT(*)`."],
    },
    e9: {
      enunciado: "Purchasing wants to see which products are **discontinued**: the `discontinued` column is 1 if it is and 0 if not. The query should turn it into **'Sí'** / **'No'**, but it gives an error. Fix it.",
      pistas: ["Run it and read the error. Go over the four parts of a `CASE`: are they all there?", "The word that **closes** the `CASE` is missing, right before the `AS`."],
      explicacion: ["The product.", "Starts the column.", "A 1 means discontinued.", "The rest (the 0s).", "The missing `END`: without it, PostgreSQL doesn't know where the `CASE` ends. You get 77 products; 10 discontinued."],
      errores: ["Putting the `END` after the `AS descatalogado`: it also gives an error. The order is `END AS nombre`."],
    },
    e10: {
      enunciado: "HR wants to classify the staff: **'Sénior'** at 60 or over, **'Adulto'** from 30 to 59 and **'Joven'** under 30. The query works, but **Esteban (64) comes out as 'Adulto'**. Fix it.",
      pistas: ["Esteban meets `Edad >= 30` **and** `Edad >= 60`. Which of the two does the `CASE` keep?", "Change the order of the `WHEN`s: the most demanding first (`>= 60`), then `>= 30`."],
      explicacion: ["The name and the age.", "Starts the classification.", "The most demanding range first: this is where Esteban (64) goes.", "Only the under-60s get here: from 30 to 59.", "The rest: Lucas (26).", "Now it's right: 1 senior, 6 adults and 1 young person.", "The staff table."],
      errores: ['There\'s no error message: the query "works" but classifies wrongly. That\'s why you have to look at the result, not just check that it runs.'],
    },
    e11: {
      contexto: 'The website is going to promise "your order leaves within 5 days". Before publishing it, management wants to know **how many orders would really have met it**.',
      enunciado: "Classify the orders in `orders` by the days they took to leave (`shipped_date - order_date`) and get **how many** there are of each type. The labels: **'Sin enviar'** (empty `shipped_date`), **'Rápido'** (5 days or fewer), **'Normal'** (from 6 to 10) and **'Lento'** (more than 10). Get the label and the number of orders.",
      pistas: ["First the `CASE` that gives each order its label; then group by that label and count. Start with the ones that have no shipping date.", "`WHEN shipped_date IS NULL THEN 'Sin enviar'`, then `WHEN shipped_date - order_date <= 5 …`, `<= 10 …` and `ELSE`. Give it an alias and use `GROUP BY` with that alias."],
      explicacion: ["Two columns: the label and the count.", "Each order's label:", "The ones that haven't left, on their own: 21.", "5 days or fewer: 274.", "Only the ones above 5 get here: 393.", "The rest, more than 10 days: 142.", "The alias, to group by it.", "How many there are of each type.", "All 830 orders.", "4 rows. **What you'd tell management:** don't publish it. Only 274 of the 809 shipped orders left within 5 days: one in three."],
      errores: ["Forgetting the ones with an empty date: they fall in the `ELSE` and get counted as `'Lento'`, when they haven't left yet.", "Putting `<= 10` first: the fast ones meet it too and would come out as normal."],
    },
    e12: {
      contexto: "The new catalogue is being prepared and management wants to know **in which categories the most products have been dropped**. In `products`, `discontinued` is **1** if the product has been withdrawn and **0** if it's still on sale.",
      enunciado: "For each category (`category_id`), get the **number of products** and **how many of them are withdrawn**, in a single query.",
      pistas: ["You can't filter the withdrawn ones in the `WHERE`: you'd lose the total number of products. Count the withdrawn ones **inside** the aggregate.", "`SUM(CASE WHEN discontinued = 1 THEN 1 ELSE 0 END)` adds 1 for each withdrawn product and 0 for the others."],
      explicacion: ["The category.", "All its products.", "Each withdrawn one is worth 1 and the others 0: the sum is the number of withdrawn products.", "The catalogue.", "8 rows. The worst is 6, meat: 4 of its 6 products are withdrawn. In 3, 4 and 8 there are none."],
      errores: ["Adding `WHERE discontinued = 1`: the products column no longer counts them all, and the categories with none withdrawn disappear.", "`COUNT(CASE WHEN … THEN 1 ELSE 0 END)` counts **every** row (0 isn't empty). With `COUNT`, remove the `ELSE`; or use `SUM`."],
    },
  },
  chuleta: {
    bullets: [
      "`CASE WHEN condición THEN valor … ELSE valor END AS nombre`: a new column depending on conditions.",
      "It keeps the **first** `WHEN` that is met: ranges from the most demanding to the least.",
      "Without `ELSE`, anything that doesn't meet a `WHEN` comes out as `NULL`.",
      "It always closes with `END`, and then the `AS`.",
      "Labels in quotes (`'Caro'`); `True`/`False` without quotes.",
      "Segmenting: `GROUP BY` on the alias of the `CASE` → one row per label.",
      "Counting what meets a condition: `SUM(CASE WHEN … THEN 1 ELSE 0 END)`.",
      "The alias of the `CASE` works in `GROUP BY` and `ORDER BY`, not in the `WHERE`.",
    ],
  },
  test: [
    { pregunta: "What does the `CASE` statement do?", opciones: ["Goes through the conditions and returns the value of the first one that is met", "Returns the values of all the conditions that are met", "Filters the rows that meet the condition, like the WHERE", "Sorts the rows according to the conditions"], explicacion: "It's like an IF-THEN-ELSE: it looks at the `WHEN`s in order and returns the `THEN` of the first one that is met. It doesn't remove rows: it adds a column." },
    { pregunta: "Look at the Empleados table. What comes out in `area` for **Lucas**?", opciones: ["NULL (empty)", "'Finanzas'", "'Logística'", "An error, because the ELSE is missing"], explicacion: "Lucas is in Diseño: he doesn't meet any `WHEN` and, as there's no `ELSE`, you get `NULL`. The `ELSE` is optional, so there's no error." },
    { pregunta: "You want an `es_caro` column that is true/false. Which one is right?", explicacion: "`True`/`False` go without quotes (with quotes they are texts). The third has no `END` and the fourth has no `WHEN`: both give an error." },
    { pregunta: "In the `SELECT` you have `CASE … END AS gama`. Where can you use the alias `gama`?", opciones: ["In the GROUP BY and in the ORDER BY, but not in the WHERE", "In the WHERE and in the GROUP BY", "Anywhere in the query", "Nowhere: a CASE can't have an alias"], explicacion: "`GROUP BY gama` works in PostgreSQL. In the `WHERE` it doesn't exist yet: repeat the condition, for example `WHERE unit_price >= 50`." },
    { pregunta: "What does `SUM(CASE WHEN shipped_date > required_date THEN 1 ELSE 0 END)` work out?", opciones: ["How many orders arrived late", "How many days of delay there are in total", "The total number of orders, late or not", "It gives an error: you can't put a CASE inside SUM"], explicacion: "Each late order adds a 1 and the others a 0, so the sum is the number of late ones. You can use it with `GROUP BY` to get it by shipper, by year…" },
  ],
};
