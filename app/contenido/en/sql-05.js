// SQL 5 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-05.js.
export default {
  paraQue: 'Almost every report is about dates: "the orders from 1998", "December\'s sales", "how many days a shipment takes" or "each employee\'s age". With the date functions you get the year or the month out of a date and work out the days between two dates. And with `ROUND` you leave amounts with 2 decimals.',
  explicacion: {
    bullets: [
      "A **function** takes values in brackets and returns a result: `ROUND(34.6761, 2)` → `34.68`.",
      "Each database has its own date functions. In Oracle you'll see `SYSDATE` or `ADD_MONTHS`; here we use **PostgreSQL**: today's date is `current_date` (or `NOW()`).",
      "`EXTRACT(YEAR FROM fecha)` gets the year. `MONTH`, `DAY`… work too. `DATE_PART('month', fecha)` does the same, written another way.",
      "**Subtracting two dates** gives the days between them: `shipped_date - order_date` = days the shipment took.",
      "`age(fecha)` works out the time from that date until today. With `DATE_PART('year', age(birth_date))` you get the age in years.",
      "`ROUND(número, decimales)` rounds. If the column is a `real` number (like Northwind's prices), you have to convert it first: `ROUND(x::numeric, 2)` or `ROUND(CAST(x AS NUMERIC), 2)`.",
      "You can use functions in the `SELECT` (to create columns) and in the `WHERE` (to filter).",
    ],
    sintaxis: ["A calculated column: the days between two dates.", "The table.", "Filters by the year of the date.", "And by the month (2 = February)."],
    operadoresTitulo: "Functions in this topic (PostgreSQL)",
    operadoresColumnas: ["Function", "What it does"],
    operadores: ["today's date (`SYSDATE` in Oracle)", "the year (or `MONTH`, `DAY`) of a date", "the same, written another way", "days between two dates", "time from that date until today", "rounds n to d decimals", "converts x to a NUMERIC number", "text in capitals"],
    ejemplos: [
      {
        titulo: "Functions without a table",
        comentarios: ["`current_date`: today's date (in Oracle it was `SYSDATE`).", "`ROUND(34.6761, 2)`: rounds to 2 decimals → 34.68.", "You don't need `FROM`: no table is being read."],
        minireto: { pregunta: "Change the `2` in `ROUND` to a `0`. Which number will come out?", respuesta: "35: with 0 decimals it rounds to the nearest whole number (34.67 is closer to 35 than to 34)." },
      },
      {
        titulo: "The orders from 1998",
        comentarios: ["`EXTRACT(YEAR FROM order_date)`: it keeps only the year of each date.", "`= 1998`: the year is a number, without quotes.", "You get 270 orders, from January to 6 May: that's where the table ends."],
        minireto: { pregunta: "Add `AND DATE_PART('month', order_date) = 2`. Which orders are left?", respuesta: "Only the ones from February 1998 (54 orders). `DATE_PART('month', …)` gets the month, the same as `EXTRACT(MONTH FROM …)`." },
      },
    ],
    erroresTipicos: [
      "Writing `EXTRACT(YEAR, order_date)` with a comma: it's `EXTRACT(YEAR FROM order_date)`.",
      "Using Oracle functions (`SYSDATE`, `ADD_MONTHS`) in PostgreSQL: they give an error. Here it's `current_date`.",
      "`ROUND(precio, 2)` with a `real` column gives an error: convert it first with `::numeric` or `CAST(… AS NUMERIC)`.",
      "Comparing the year as text: `EXTRACT(YEAR FROM order_date) = '1998'` works, but the year is a number: better without quotes.",
    ],
  },
  ejercicios: {
    e1: {
      enunciado: "What does `SELECT ROUND(12.3456, 1)` return?",
      opciones: [
        [null, "It rounds to 1 decimal: 12.3456 is closer to 12.3 than to 12.4."],
        [null, "That would be with 2 decimals: `ROUND(12.3456, 2)`."],
        [null, "That would be with 0 decimals."],
        [null, "For 12.4 the second decimal digit would have to be 5 or more, and it's a 4."],
      ],
    },
    e2: {
      enunciado: "Look at the data for these orders. Which number does the query return?",
      opciones: [
        [null, "From 4 to 16 July 1996 there are 12 days. Subtracting two dates gives the days between them."],
        [null, "It would be negative the other way round (`order_date - shipped_date`): the shipping date is the later one."],
        [null, "16 is the day of the month of the shipment, not the difference."],
        ["An error: dates can't be subtracted", "In PostgreSQL you can subtract two dates: the result is in days."],
      ],
    },
    e3: {
      enunciado: "Accounting is closing the **1997** financial year. Complete the query to get that year's orders.",
      pistas: ['The first gap is the function that "extracts" a part of the date.', "The second gap is the year, without quotes."],
      explicacion: ["The id and the date.", "The orders table.", "The year of the date has to be 1997: 408 orders."],
      errores: ["Writing `YEAR(order_date)`: that's how it is in MySQL. In PostgreSQL it's `EXTRACT(YEAR FROM …)`."],
    },
    e4: {
      enunciado: "After the summer, restaurants fill their pantries again. To prepare that campaign, get the **id**, the **customer** (`customer_id`) and the **date** of the orders placed in **September**, in any year.",
      pistas: ["You have to get the **month** out of the order date.", null],
      explicacion: ["The order, the customer and the date.", "The orders table.", "The month is September, in 1996 or in 1997. You get 60 orders."],
      errores: ["Writing `'September'` or `'septiembre'`: the month comes out as a number (9)."],
    },
    e5: {
      enunciado: "Get the **order id** and the **days it took to ship** (column `dias`) for the orders that took **more than 30 days**.",
      pistas: ["The shipping days are the shipping date minus the order date.", "Use that same subtraction in the `SELECT` (with an alias) and in the `WHERE`."],
      explicacion: ["Subtracting the dates gives the days; the alias gives them a name.", "The orders table.", "Only the ones that took more than 30 days: 20 orders."],
      errores: ["Using the alias in the `WHERE` (`WHERE dias > 30`): it gives an error, because the `WHERE` is worked out before the aliases of the `SELECT`.", "Subtracting the other way round: you'd get negative numbers."],
    },
    e6: {
      enunciado: "The company pays a bonus depending on how many years you've been there. Get the **first name**, the **last name** and the **years of service** (`antiguedad`) of each employee. The date they joined is in `hire_date`; work out the years with `age()`.",
      pistas: ["`age(fecha)` gives the time that has passed from that date until today.", "`age(hire_date)` gives years, months and days, and `DATE_PART('year', …)` keeps the years."],
      explicacion: ["First and last name.", "The full years from the day they joined until today. As it depends on today's date, the result changes over time.", "The 9 employees."],
      errores: ["Using `EXTRACT(YEAR FROM hire_date)`: that's the year they joined, not the years they've been there.", "Subtracting years (`2026 - EXTRACT(YEAR FROM hire_date)`): it's wrong for anyone who hasn't reached their anniversary yet this year, and it stops working next year."],
    },
    e7: {
      enunciado: "Get the **name** and the **price with VAT** (price × 1.21, **rounded to 2 decimals**) of the products in category 1 (`category_id = 1`). Call the column `precio_iva`.",
      pistas: ["`unit_price` is a `real` number: `ROUND(…, 2)` doesn't work with it directly.", "Convert it with `unit_price::numeric` (or `CAST(… AS NUMERIC)`), multiply by 1.21 and round."],
      explicacion: ["The name.", "Price converted to NUMERIC, with 21% VAT and rounded to 2 decimals. Chai: 18 → 21.78.", "The products table.", "Only category 1 (drinks): 12 products."],
      errores: ["Writing `1,21` with a comma: decimals in SQL use a point.", 'Rounding without converting: you get the error "`ROUND` with decimals needs a NUMERIC number".'],
    },
    e8: {
      enunciado: "Get the **id** and the **date** of the orders from **March 1998**. Use one function for the year and another (or the same one) for the month.",
      pistas: ["It's two conditions joined with `AND`: one for the year and one for the month.", null],
      explicacion: ["The id and the date.", "The orders table.", "Year 1998…", "…and month 3 (March). You get 73 orders."],
      errores: ["Another equally good way: `WHERE order_date BETWEEN '1998-03-01' AND '1998-03-31'`."],
    },
    e9: {
      enunciado: "A customer asks for the invoice of order 10273, line by line: `quantity × unit_price × (1 − discount)`, with 2 decimals. The query gives an error. Fix it.",
      pistas: ["Run it and read the error.", "The calculation gives a `real` number: convert it with `CAST(… AS NUMERIC)` before rounding."],
      explicacion: ["The same.", "First you convert the calculation to NUMERIC and then you round it. `(…)::numeric` works too.", "The order lines.", "Order 10273 has 5 lines."],
      errores: ["Converting only one part (`quantity::numeric * unit_price …`): the result is still `real` and the error doesn't go away."],
    },
    e10: {
      enunciado: "We want the orders from 1997, but the query gives an error. Fix it.",
      pistas: ["The error is inside the brackets of `EXTRACT`.", "There's no comma between the part of the date and the column."],
      explicacion: ["The same.", "The same.", "`EXTRACT` is written with `FROM` inside. You get 408 orders."],
      errores: ["Another solution: `DATE_PART('year', order_date) = 1997` (this one does have a comma)."],
    },
    e11: {
      contexto: "Several customers complain that in **1997** some orders took more than a month to leave the warehouse. Customer service wants the list so they can apologise.",
      enunciado: "Get the **order id**, the **customer** (`customer_id`) and the **days it took to leave** (shipping date − order date, column `dias_espera`) for the orders placed in 1997 that took **more than 30 days**.",
      pistas: ["Subtracting two dates gives days. The year is the one in `order_date`.", "In the `WHERE`, repeat the subtraction: `shipped_date - order_date > 30`. You can't use the alias `dias_espera` there."],
      explicacion: ["How many days each customer waited.", "The orders table.", "Only the ones that took more than a month…", "…placed in 1997. You get 14; the worst, 10660 and 10777, with 37 days."],
      errores: ["Subtracting the other way round (`order_date - shipped_date`): you get negative numbers and none is above 30.", "Looking at the year of `shipped_date`: a December order may have left in January of the following year."],
    },
    e12: {
      contexto: 'HR is studying how old people are when they join the company. Management boasts of hiring "young talent", and you\'re asked for the list of those who joined at **under 35**.',
      enunciado: "Get the **full name** (first name, space and last name, in one column) and the **age when they joined** (`edad_al_entrar`) of those employees. `age()` also accepts two dates: `age(hire_date, birth_date)` gives the time that passed from birth to joining.",
      pistas: ["The years are `DATE_PART('year', age(hire_date, birth_date))`; the full name, with `CONCAT` (topic 4).", "Repeat the age calculation in the `WHERE` with `< 35` (you can't use the alias there)."],
      explicacion: ["Full name in one column.", "Their age on the day they joined. The most recent date first and then the older one.", "The employees.", "You get 4 out of 9: Janet Leverling and Anne Dodsworth (28), Michael Suyama (30) and Robert King (33). **What you'd tell management:** more than half joined at 35 or over."],
      errores: ["Writing the dates the other way round, `age(birth_date, hire_date)`: you get negative ages.", "Using `age(birth_date)`: it gives **today's** age, not the one they had when they joined."],
    },
  },
  chuleta: {
    bullets: [
      "Today: `current_date` (Oracle: `SYSDATE`).",
      "Year: `EXTRACT(YEAR FROM f)` · Month: `DATE_PART('month', f)` or `EXTRACT(MONTH FROM f)`.",
      "Days between dates: `fecha1 - fecha2`.",
      "Age: `DATE_PART('year', age(birth_date))`.",
      "Rounding: `ROUND(x, 2)`. If x is `real`: `ROUND(x::numeric, 2)` or `ROUND(CAST(x AS NUMERIC), 2)`.",
      "You can't use an alias from the `SELECT` in the `WHERE`: repeat the calculation.",
    ],
  },
  test: [
    { pregunta: "How do you get today's date in PostgreSQL?", explicacion: "`current_date` (or `NOW()`). `SYSDATE` is from Oracle, another database." },
    { pregunta: "What do you write to keep the orders from **1997**?", explicacion: "You have to get the year out of the date with `EXTRACT(YEAR FROM …)`. A full date isn't equal to a number, `EXTRACT` has no comma and `YEAR()` is from MySQL." },
    { pregunta: "What does `shipped_date - order_date` give?", opciones: ["The days between the two dates", "An error", "The months between the two dates", "The older date"], explicacion: "In PostgreSQL, subtracting two dates gives a whole number of days." },
    { pregunta: "`ROUND(unit_price, 2)` gives an error in Northwind. Why?", opciones: ["Because unit_price is real and ROUND with decimals needs NUMERIC", "Because ROUND doesn't exist in PostgreSQL", "Because you can only round to 0 decimals", "Because the FROM is missing"], explicacion: "You fix it by converting first: `ROUND(unit_price::numeric, 2)` or `ROUND(CAST(unit_price AS NUMERIC), 2)`." },
    { pregunta: "Look at the data. How many days did order 10249 take to ship?", explicacion: "From 5 to 10 July 1996 there are 5 days." },
  ],
};
