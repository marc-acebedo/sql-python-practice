// SQL 2 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-02.js.
export default {
  paraQue: "An orders table can have thousands of rows and many columns. With `SELECT` you choose **which columns** to see and with `WHERE` you keep **only the rows you care about**: for example, the orders shipped to Portugal with a freight cost of more than €100.",
  explicacion: {
    bullets: [
      "A `SELECT` query tells the database **what information you want back**: out of tons of data, only what you need.",
      "`SELECT` chooses the **columns**, `FROM` says which **table** they come from and `WHERE` filters the **rows**.",
      "`SELECT *` brings **all** the columns. It's useful for a quick look at a table.",
      "`WHERE` is optional: without it you get every row.",
      "**Text** goes in single quotes (`'España'`) and written the same as in the table. **Numbers**, without quotes (`2011`).",
      "Keywords work the same in capitals or lower case (`select` = `SELECT`), but text doesn't: `'españa'` isn't `'España'`.",
      "SQL commands are divided into 4 groups: **DDL** (defining tables, such as `CREATE TABLE`), **DML** (manipulating data), **DCL** (permissions) and **TCL** (transactions).",
    ],
    sintaxis: [
      "The columns you want to see, separated by commas (or `*` for all of them).",
      "The table the data comes from.",
      "The condition: only the rows that meet it come out.",
      "End of the query. In the app it's optional.",
    ],
    operadores: ["equal to", "not equal to", "less than, greater than, less than or equal, greater than or equal", "is in the list", "**both** conditions are met", "**at least one** is met", "the opposite"],
    ejemplos: [
      {
        titulo: "Employees over 50",
        comentarios: [
          "`SELECT Nombre, Posición`: for each employee we only want these two columns.",
          "`FROM Empleados`: the data comes from the Empleados table (8 rows).",
          "`WHERE Edad > 50`: only Rosa (54), Esteban (64) and Pilar (58) get through.",
        ],
        minireto: {
          pregunta: "Change `Edad > 50` to `Posición = 'Ventas'`. Before running it: how many rows will come out?",
          respuesta: "3: Iván, Esteban and Pilar. Esteban and Pilar came out before too, because they are also over 50.",
        },
      },
      {
        titulo: "Two actors by their id",
        comentarios: [
          "`SELECT nombre`: just the actor's name.",
          "`FROM actor`: the actors table (10 rows).",
          "`WHERE pk_id_actor = 1 OR pk_id_actor = 10`: the row gets through if its id is 1 **or** if it's 10.",
        ],
        minireto: {
          pregunta: "Change `OR` to `AND`. What do you think will come out?",
          respuesta: "No rows: no actor has id 1 and id 10 at the same time. With `AND` both conditions have to be met in the same row.",
        },
      },
    ],
    erroresTipicos: [
      "Writing text without quotes or with double quotes: `WHERE genero = Drama` or `\"Drama\"`. PostgreSQL thinks it's a column. The right way is `'Drama'`.",
      "Putting a comma after the last column: `SELECT titulo, FROM peliculas`.",
      "Writing the value differently from the table (`'españa'`, `'Ciencia ficcion'`): there's no error, but you get 0 rows.",
      "Mixing `AND` and `OR` without brackets: `AND` is applied before `OR` and the filter doesn't do what you think.",
      "Writing numbers with thousand separators: `sueldo > 1.000.000` gives an error. You write `1000000`.",
    ],
  },
  video: { nota: "It uses SQL Server, but `SELECT` and `WHERE` are written the same as in PostgreSQL. At the end it also covers `LIKE` and `IS NULL`, which we'll see in topic 4." },
  ejercicios: {
    e1: {
      enunciado: "Look at the `peliculas` table. What does this query return?",
      opciones: [
        ["El paso del norte, La trinchera blanca and Hotel Invierno", "They are the films from 2016, 2018 and 2024: the only ones after 2015."],
        ["Órbita cero, El paso del norte, La trinchera blanca and Hotel Invierno", 'Órbita cero is from 2015, and `>` means "greater than": it doesn\'t include 2015. To include it you\'d write `>= 2015`.'],
        ["All the columns of El paso del norte, La trinchera blanca and Hotel Invierno", "Only the `titulo` column comes out, because it's the only one in the `SELECT`. You'd get all the columns with `SELECT *`."],
        ["An error, because 2015 needs quotes", "Numbers are written without quotes. The query is correct."],
      ],
    },
    e2: {
      enunciado: "Look at the `actor` table. How many rows does this query return?",
      opciones: [
        [null, "You'd get 0 with `AND`, because nobody is from both countries at once. With `OR` it's enough for one of the two conditions to be met."],
        [null, "Those are only the ones from Spain. With `OR` you also get the ones from Portugal."],
        [null, "Nerea Salvatierra and Iker Montalbán (España) and Inês Valadares (Portugal)."],
        [null, "The `WHERE` leaves out the actors who are from neither Spain nor Portugal."],
      ],
    },
    e3: {
      enunciado: "Complete the query to get the names of the actors from Spain (España).",
      pistas: ["The first gap is the clause that filters rows.", 'The second gap is the operator that means "equal to".'],
      explicacion: ["We only want the name.", "From the actors table.", "Only the rows whose country is exactly España."],
      errores: ["Using `==` (as in Python): in SQL, equals is a single `=`."],
    },
    e4: {
      enunciado: "Get the **title** (`titulo`) and the **director** of all the films directed by Olivia Serra.",
      pistas: ["You need two columns in the `SELECT` and one condition in the `WHERE`.", "Compare the `director` column with the text `'Olivia Serra'`, in single quotes."],
      explicacion: ["The two columns the task asks for, separated by a comma.", "From the films table.", "Only her films. You get 5: Memoria prestada, El último tren nocturno, Órbita cero, La trinchera blanca and Hotel Invierno."],
      errores: ["Writing just `'Serra'`: with `=` the text has to be exactly the same as in the table.", "Using double quotes: `\"Olivia Serra\"` is read as the name of a column."],
    },
    e5: {
      enunciado: "Get the **role** (`rol`) and the **salary** (`sueldo`) of the parts in the cast with a salary of **€500,000 or more**.",
      pistas: ["The data is in the `reparto` table.", '"€500,000 or more" includes exactly €500,000: use `>=`, and write the number without separators.'],
      explicacion: ["The two columns asked for.", "The table that links actors and films, with their role and salary.", '"Or more" includes exactly 500,000 (Carla Monte earns precisely that). You get 9 parts.'],
      errores: ["Using `>`: you lose the part that earns exactly €500,000.", "Writing `500.000`: there's no error, but for SQL it's 500 (the point is the decimal) and all 17 parts come out. `500,000` does give an error. Numbers go without thousand separators."],
    },
    e6: {
      enunciado: "Get the **name** (`nombre`) and the **country of origin** (`pais_origen`) of the actors who are **not** from Argentina.",
      pistas: ['You need the "not equal to" operator.', "In SQL, \"not equal to\" is written `<>`. `NOT pais_origen = 'Argentina'` also works."],
      explicacion: ["The two columns asked for.", "From the actors table.", "Every row except the ones from Argentina: 7 actors come out."],
      errores: ["Writing `!=`: in PostgreSQL it works too, but here we use `<>`, which is the standard."],
    },
    e7: {
      enunciado: "Get the **title** (`titulo`) and the **genre** (`genero`) of the films whose genre is **Drama, Bélico or Aventura**. Use a list of values.",
      pistas: ['There\'s an operator that checks whether a value "is in the list".', "`WHERE genero IN ('Drama', 'Bélico', 'Aventura')`: each text in single quotes and the list in brackets."],
      explicacion: ["The two columns asked for.", "From the films table.", "The row gets through if its genre is in the list. You get 3: El paso del norte, La trinchera blanca and Hotel Invierno."],
      errores: ["Writing the genres without the accent (`'Belico'`): the text has to be identical to the table's.", "Using `=` with a list: `genero = ('Drama', 'Bélico')` gives an error. With a list you use `IN`."],
    },
    e8: {
      enunciado: "Get the **title** (`titulo`) and the **release year** (`anio_estreno`) of Olivia Serra's films released **in 2015 or later**.",
      pistas: ["There are two conditions that have to be met at once.", "Join `director = 'Olivia Serra'` and `anio_estreno >= 2015` with `AND`."],
      explicacion: ["The two columns asked for.", "From the films table.", "First condition: that it's one of Serra's…", "…and also (`AND`) from 2015 or later. You get 3: Órbita cero, La trinchera blanca and Hotel Invierno."],
      errores: ["Using `> 2015`: you lose Órbita cero, which is from exactly 2015.", "Using `OR`: you'd get all of Serra's and also everything from 2015 onwards."],
    },
    e9: {
      enunciado: "This query wants the title of the films in the Drama genre, but it gives an error. Fix it.",
      pistas: ["Run it and read the error: what does PostgreSQL think `Drama` is?", "Text goes in single quotes."],
      explicacion: ["This line was fine.", "So was this one.", "Without quotes, PostgreSQL looks for a **column** called drama. With single quotes, it's the **text** Drama."],
      errores: ["Using double quotes (`\"Drama\"`): in PostgreSQL double quotes are also for column names."],
    },
    e10: {
      enunciado: "We want the title and the year of the **Ciencia Ficción or Acción** films released **after 2012**. The query gives no error, but it returns one film too many. Fix it.",
      pistas: ["Run it: which film shouldn't be there and what year is it from?", "`AND` is applied before `OR`. Use brackets so the `OR` is worked out first, or use `IN`."],
      explicacion: ["This line was fine.", "So was this one.", "The brackets make it choose the genre first…", "…and then apply the year to both genres. Without brackets, the year only applied to Acción and Memoria prestada (2011) slipped in."],
      errores: ["Another equally good solution: `WHERE genero IN ('Ciencia Ficción', 'Acción') AND anio_estreno > 2012`."],
    },
    e11: {
      contexto: "Production wants to review the best-paid parts in **Memoria prestada** (film 11) and **El paso del norte** (film 12) before negotiating a sequel.",
      enunciado: "Get **all the data** of the cast of those two films with a salary of **more than a million**.",
      pistas: ['"All the data" means all the columns. The films are identified by `pk_fk_id_pelicula`.', "Combine a list with `IN` and a salary comparison with `AND`."],
      explicacion: ["All the columns of the cast.", "The table with the salaries.", "Only Memoria prestada and El paso del norte…", "…and, of those parts, the ones above a million. Both are Bruno Iriarte's: Andrés Vela and Capitán Roca."],
      errores: ["Using `OR` instead of `AND`: you'd get every part in those two films, even the low-paid ones, and also the ones above a million in any other."],
    },
    e12: {
      contexto: "Northwind's logistics team thinks that shipments to **France** are expensive. Before renegotiating with the shipping companies, they want to see the orders with a shipping cost (`freight`) of **more than 100**.",
      enunciado: "Get the **order id**, the **customer id** and the **shipping cost** of the orders shipped to France with a `freight` of more than 100. Use the `orders` table and look at its columns in the tables panel.",
      pistas: ["Look in `orders` for the column with the shipping country. Northwind's data is in English.", "The condition is `ship_country = 'France'` and also (`AND`) a `freight` greater than 100."],
      explicacion: ["The order id, the customer id and the shipping cost.", "The orders table (830 rows).", "Only the orders shipped to France. In the table it's in English: 'France'.", "And with a shipping cost of more than 100. You get 13 orders."],
      errores: ["Writing `'Francia'`: Northwind's data is in English and you'd get 0 rows.", "Using `country`: that column is in `customers`. In `orders`, the shipping country is `ship_country`."],
    },
  },
  chuleta: {
    bullets: [
      null,
      "`*` = all the columns. Without `WHERE` you get every row.",
      "Compare: `=`, `<>` (not equal), `<`, `>`, `<=`, `>=`.",
      "Combine: `AND` (both), `OR` (at least one), `NOT` (the opposite).",
      null,
      "Text in single quotes and written the same as in the table (`'España'`). Numbers without quotes or separators (`10000000`).",
      "`AND` goes before `OR`: if you mix them, use brackets.",
      "Groups of commands: **DDL** (define), **DML** (manipulate), **DCL** (permissions), **TCL** (transactions).",
    ],
  },
  test: [
    {
      pregunta: "`CREATE TABLE` defines the structure of a table. Which group of commands does it belong to?",
      opciones: ["DDL", "DML", "DCL", "TCL"],
      explicacion: "DDL (Data Definition Language) is the group of commands that define the structure: creating, changing or deleting tables.",
    },
    { pregunta: "Which query returns the actors from Spain or Portugal?", explicacion: "`IN` checks whether the value is in the list. With `AND` you'd get 0 rows, `=` doesn't accept a list and text needs quotes." },
    {
      pregunta: "What does `<>` mean in a `WHERE`?",
      opciones: ["Not equal to", "Less than or equal to", "Is in the list", "Greater than"],
      explicacion: '`<>` is "not equal to": `pais_origen <> \'España\'` lets through everything that isn\'t España.',
    },
    {
      pregunta: "You write `WHERE genero = 'drama'` and get 0 rows, although Hotel Invierno is a Drama. Why?",
      opciones: ["Because the text has to be exactly the same as in the table, capitals included", "Because text goes in double quotes", "Because `=` doesn't work with text", "Because `SELECT *` is missing"],
      explicacion: "In the table it's written 'Drama', with a capital D. Keywords work the same in capitals or lower case, but text doesn't.",
    },
    { pregunta: "Look at the `peliculas` table. How many rows does this query return?", explicacion: "Of Serra's 5 films, only Memoria prestada (2011) is before 2013. El último tren nocturno is from 2013 and `<` doesn't include 2013." },
  ],
};
