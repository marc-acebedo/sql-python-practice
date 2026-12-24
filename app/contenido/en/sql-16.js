// SQL 16 in English: only the texts. The rest (code, data, correct answers) comes from ../sql-16.js.
export default {
  aviso: "A **theory** topic: there is no code. The companies and the data in the examples are made up.",
  paraQue: "In a meeting, Marketing says there are 48,200 active customers and Finance, 27,900. Nobody has added up wrongly: nobody had decided **what an active customer is**. When a company grows, the hard part is no longer writing the query, but knowing **where the data is, what it means and who answers for it**. That's what this topic is about.",
  explicacion: {
    bullets: [
      "**Data governance:** deciding who is in charge of each piece of data and under what rules: what it means, who corrects it, who can see it. It isn't a program you install, it's **agreements between people**. The reference book is the DAMA one.",
      "A very practical agreement is **names**. In columns, the start says what's inside: `IMP_` amount, `PCT_` percentage, `NUM_` number, `IND_` yes or no. In tables, `TM_` master, `TX_` facts, `TAGG_` data already added up.",
      "**Partitioning** is splitting a huge table into pieces following a rule. You still query **one** table, but the database only opens the pieces it needs. The column that decides the piece is the **partition key**.",
      "**Data Warehouse:** data that's already **clean and in tables**, ready for reports. Before storing it, you decide what goes in and in what shape.",
      "**Data Lake:** there's room for **everything, just as it arrives**: tables, photos, audio, texts. It's flexible and grows easily. It's mostly used by data science teams.",
      "**Data Lakehouse:** brings the two together. It stores everything, like the lake, and lets you build reliable reports on top, like the warehouse.",
      "**Centralised approach:** a single data team serves the whole company. It works well until there are too many requests and it becomes a **bottleneck**.",
      "**Data Mesh:** each area (**domain**) looks after its own data and offers it well prepared to the others. The idea is Zhamak Dehghani's, from 2019. It's a way of **organising teams**, not a type of database.",
    ],
    diagrama: {
      titulo: "A sales table split by year",
      pie: "To you it's a single table, `tx_venta`. If you ask for the sales of March 2026, the database opens **only the last** partition: 9 million rows instead of 88.",
    },
    operadoresTitulo: "The words you'll hear at the office",
    operadoresColumnas: ["Concept", "What it is", "Example"],
    operadores: [
      ["Splitting by **consecutive ranges**. The most used, almost always with dates.", "Card payments: one partition per day", "Range"],
      ["Splitting by a **list of values** that you write.", "Contracts: one partition per area", "List"],
      ["A calculation on the key shares the rows out in **similar parts**. For when there's no clear criterion.", "Moving a huge table in 8 parts at once", "Hash"],
      ["A copy of **how everything was** at one moment: each day (`FD`) or each month (`FH`).", "Each night's stock", "Snapshot (FD, FH)"],
      ["**Slowly changing** dimension: data that changes from time to time. Each version is usually kept with its dates.", "Bar Lino: Reus until March, Tarragona afterwards", "SCD"],
      ["A piece of data with an **owner, a description and monitored quality**, designed for others to use.", "The shipments table that Logistics offers to everyone", "Data as a product"],
      ["What that product **promises** to whoever uses it.", "These columns, up to date every morning at 7:00", "Data contract"],
      ["The **shared tools** that let each area work without asking for help. A platform team maintains it.", "Where to store things, a table search, alerts", "Self-service platform"],
      ["People from several areas agree on the **shared rules**. Each area follows them at home.", "How a customer code is written", "Federated governance"],
    ],
    erroresTipicos: [
      "Setting up a data lake without writing down what each file is. After a year nobody can find anything, and the lake is a **swamp**.",
      "Splitting a table by date and then querying it **without filtering by date**. The database has to open every partition and you gain nothing.",
      'Believing that data mesh is "everyone does as they like". Without shared rules, one area\'s data doesn\'t fit with another\'s.',
      "Using names only you understand, with spaces or accents: `ventas año buena (2)`. Better without `ñ`, without spaces and so that someone else understands them.",
    ],
  },
  ejercicios: {
    e1: {
      contexto: "First day at a chain of sports shops. You're given access to the `tx_venta` table, with no explanation. The company follows the naming rules you've seen in this topic.",
      enunciado: "Going only by the names of the columns, what happened with sale **9002**?",
      opciones: [
        ["It was for €45.50, with no discount, and it was returned", "`imp_` is an amount, `pct_` a percentage and `ind_` a yes (1) or no (0) answer. You've understood a new table without asking anyone: that's what naming rules are for."],
        ["It was for €45.50, with a €1 discount", "The discount is in `pct_descuento` and it's 0. Besides, `pct_` is a percentage: a 10 would be 10%, not €10."],
        ["It was for €45.50 and one of the units was returned", "The 1 isn't a quantity. `ind_` only says yes or no. If it counted units, the column would be called `num_devueltas`."],
        ["It was for 12 units, at €45.50", "The 12 is in `fk_tienda`: it's the number of the **shop**, and it points to another table. Nothing here says how many units were sold."],
      ],
    },
    e2: {
      contexto: "An insurance company has split its three largest tables, each with a different rule.",
      enunciado: "Look at which rows go to each partition. What type of partitioning does each table have, **from top to bottom**?",
      opciones: [
        ["Range, List, Hash", "Payments go by date **ranges**, contracts by a **list** of policies written by hand and customers by a **calculation** that shares them out equally."],
        ["List, Range, Hash", 'The first two are the wrong way round. A month is a consecutive range of days: Range. "Hogar y Vida" (home and life) isn\'t a range, it\'s two chosen values: List.'],
        ["Range, Hash, List", "The first is right. But with the contracts someone has decided which policies go together, and that's List. In Hash you don't decide: the calculation does."],
        ["Hash, List, Range", "The middle one is right. With the payments you know which partition each date is in, so it's Range. With the customers a calculation is in charge: Hash."],
      ],
    },
    e3: {
      contexto: "A supermarket has its `tx_venta` table split **by month**, according to the date of the sale. It has no indexes.",
      enunciado: "You ask for the sales of shop 7 **between 10 February and 5 March**. How many rows does the database have to read?",
      opciones: [
        ["7,600,000: February's and March's", "Your date filter touches two months, so it opens those two partitions and skips the others. Inside each one it does look at every row, because the days and the shop don't decide the piece."],
        ["15,600,000: the whole table's", "That would happen **without** partitions, or if you didn't filter by date. Here the database knows there's nothing you need in January or April."],
        ["3,600,000: February's", "The first five days of March are in another partition. If it only opened February's, you'd be missing sales."],
        ["Only shop 7's on those dates", "Those are the ones it **returns**. To find them it has to read more: the table is split by month, not by shop."],
      ],
    },
    e4: {
      contexto: "A hotel chain has a data warehouse with its bookings, and uses it for each morning's reports. Now it wants to store four more things.",
      enunciado: "Three fit well in the warehouse. Which one calls for a **data lake**?",
      opciones: [
        ["The 300,000 photos and audio messages that customers send with their complaints", "They aren't rows and columns, and nobody knows yet what will be done with them. The lake stores them just as they arrive, and the data science team will decide later."],
        ["The amount and date of each restaurant bill", "It has a fixed shape and will be used in reports: that's exactly what a warehouse stores."],
        ["The list of hotels, with their city and their stars", "It's a small, tidy table. In the warehouse it would be a dimension, for grouping bookings by city."],
        ["The occupied nights of each hotel, month by month", "It's data that's already summed up and in table form. It fits the warehouse very well, for example in a `TAGG_` table."],
      ],
    },
    e5: {
      contexto: 'An online shop works with **data mesh**. Marketing uses the returns table, which belongs to Logistics. One day they see that the reason "Talla" (size) is also written "talla " and "TALLA", and that because of that their dashboard counts it three times.',
      enunciado: "Whose job is it to fix it?",
      opciones: [
        ["Logistics, in its table", "In data mesh, whoever produces the data answers for its quality. It's fixed once, at the source, and it reaches **everyone** who uses it in good shape."],
        ["Marketing, in its dashboard", "Its dashboard would be right, but Finance and Customer Service would still see three reasons. What Marketing does have to do is let them know."],
        ["The platform team", "That team maintains the **tools**: where it's stored, the table search, the alerts. It doesn't know the reasons for returns or answer for them."],
        ["The data governance group", 'That group agrees on the **rule** ("reasons come from a closed list"). Following it in each table is up to the area that owns it.'],
      ],
    },
    e6: {
      contexto: 'Management committee of an online shop. Three areas bring three different figures for "active customers", and next year\'s budget depends on that figure. You check the three queries: **none has mistakes**.',
      enunciado: "The director asks you which is the right one. What do you say?",
      opciones: [
        ["That each one answers a different question. You need to agree on a single definition, with an owner, and give the others another name", "It's a **governance** problem, not an SQL one. For an income budget, I'd suggest starting from who buys. **What you'd tell the director:** decide today with the Sales one, leaving in writing what it counts; and have the Marketing one renamed \"customers who read the email\"."],
        ["Finance's: it's the lowest and it's about money collected", 'It looks cautious, but "this year" changes size: in January very few customers would come out and in December, many. And next year you\'d argue about the same thing again.'],
        ["The average of the three: about 35,900", "The sum works, but the result isn't anything: it doesn't count who buys, or who pays, or who reads. Nobody could explain it or repeat it."],
        ["Marketing's: it's the highest, so nobody is left out", "It counts people who open an email even if they never buy. With it you'd expect income from people who may only be looking."],
      ],
    },
    e7: {
      contexto: 'A hardware store with two shops saves a **snapshot** of its stock every night in `tx_stock_fd`. Purchasing has to decide today, 4 March at night, whether to order more drills. A colleague has added up the whole column: "There are 174, don\'t order any".',
      enunciado: "Before Purchasing takes that advice, you look at the drill's rows. What do you tell them?",
      opciones: [
        ["That there are 51, and they go down by about 7 a day", "In a daily snapshot, each date repeats **all** the stock: only the last one counts, 31 + 20. And comparing snapshots you see the pace: 65, 58, 51. **What you'd tell Purchasing:** at this rate there's a week left; if the supplier takes longer, order today."],
        ["That there are 174, as the colleague says", "That counts the same drills **three times**, once a night. It's the classic mistake with snapshots: you add up across shops, but never across dates."],
        ["That there are 58, the average of the three days", "That average (65, 58 and 51) says how many there were **on average** these days. Purchasing needs to know how many are left tonight."],
        ["That there are 31, what it says on the last date", "The date is the right one, but you've only kept Reus. You still have to add the 20 in Salou, which are from that same night."],
      ],
    },
    e8: {
      contexto: 'A dental clinic wants to send an email to its patients in Girona over the age of 60, to offer them a check-up. Marketing asks you for access to `tm_paciente` "to go faster".',
      enunciado: "These are the columns in the table. What do you do?",
      opciones: [
        ["Give them a view with only the name and email of those who meet the conditions and accept advertising", "Marketing has what it needs and nothing more: you use the age, the city and the consent to **filter**. Health data is among the most protected by European law. And before it's sent, have it confirmed by whoever is in charge of data protection."],
        ["Give them the whole table: they work at the same company", "They'd see every patient's diagnosis, which isn't needed for an email. Working at the same company doesn't give you the right to see everything."],
        ["Give them the table without names or emails, so it's anonymous", "Without emails they can't send anything. And it isn't anonymous either: the health card tells you who each person is, and the diagnosis is still there."],
        ["Tell them no: you don't run campaigns with patient data", "Data governance isn't there to block, but to use data **well**. The request is reasonable if it's limited to those who have given consent."],
      ],
    },
    e9: {
      contexto: "A bank has 900 million card payments in a single table, and it's painfully slow. This is what is done with it:\n• Almost every query asks for **the last few days or weeks**\n• Each month the payments from the **oldest** month are deleted, and it takes a whole night\n• 94% of the payments are by debit card",
      enunciado: "How would you split the table?",
      opciones: [
        ["Range, by payment date: one partition per month", "It helps with both things. Queries open only the last month or two. And to delete the oldest one you remove **its whole partition**, almost instantly, instead of searching for millions of rows."],
        ["Hash, by card number: 36 equal parts", "The split would be perfect, but this week's payments would be in **all 36**. Every query would open them all, and so would each month's deletion."],
        ["List, by type of card: debit and credit", "The debit partition would have 94% of the rows: about 846 million. It's almost the same table as before, and nobody filters by that."],
        ["Range, by amount: from €0 to €20, from €20 to €100…", "The type is right, but the column isn't. Queries filter by date, and yesterday's payments would be spread over **all** the amount ranges."],
      ],
    },
    e10: {
      contexto: "A phone company is changing systems and has to copy its customers table in one weekend. There are **8 processes** that can copy at the same time, one partition each. The copy ends when **the slowest** finishes. In 2025 a campaign brought in 7 out of every 10 customers.",
      enunciado: "The technical team suggests splitting by country. You look at how many customers there are in each one. What do you recommend?",
      opciones: [
        ["Hash, by customer number, in 8 parts", "You get 8 parts of about 7 million, and the 8 processes finish almost at the same time. Here you don't need each piece to mean something, only for them to **weigh about the same**."],
        ["List, by country, as the team suggests", "3 processes would work and the other 5 would do nothing. Worse: Spain's would copy 52 of the 56 million, so it would take almost as long as without splitting."],
        ["Range, by sign-up year", "It's usually a good idea for **querying** by date. But the 2025 piece would have about 39 million, and the whole copy would be waiting for it."],
        ["Don't split it: that way no row is lost", "Nothing is lost when splitting: each row goes to **one** partition and only one. Without splitting, one process copies everything and the other 7 watch."],
      ],
    },
    e11: {
      contexto: "A delivery company has two systems:\n• A **warehouse** with the orders, for management's reports\n• A **data lake** with the delivery photos, the customers' messages and another copy of the orders, for data science\n\nThe two copies of the orders hardly ever match, and two people spend half the week finding out why. Now they want a model that uses the orders, the photos and the messages **together**.",
      enunciado: "They're going to renew the systems and ask for your opinion. What do you suggest?",
      opciones: [
        ["A lakehouse, with the orders just once", "Reports and data science would read **the same** orders, next to the photos and the messages. No more reconciling copies. It isn't free: you have to move the data and learn the system, so it's best to start with the orders."],
        ["Keeping only the warehouse", "The reports would be just as good, but a warehouse is designed for tables. The photos and the messages would have nowhere to go, and without them there's no model."],
        ["Keeping only the data lake and doing the reports with the files just as they arrive", "There would be a single copy, but not cleaned. Management would lose the checked tables it relies on, and each report would have to fix the data by itself."],
        ["Keeping both and hiring someone else to reconcile the copies", "You pay more for the same problem. As long as there are **two** copies updated separately, they'll go on not matching."],
      ],
    },
    e12: {
      contexto: 'A company of 3,000 people has **one** central data team, with 6 analysts. Requests pile up, and the team asks so often what each piece of data means that the areas say "they\'d finish sooner themselves". Sales and Logistics already have people who know SQL. Human Resources and Legal don\'t.',
      enunciado: "Management wants to get rid of the queue. You look at the pending requests. What do you recommend?",
      opciones: [
        ["Starting a data mesh with Sales and Logistics, with shared rules and a shared platform", "Those two areas are **84 of the 92** requests, they know their data and they have people to work on it. The central team keeps the platform and serves the others, now with no queue. If it works after a few months, you extend it."],
        ["Moving all four areas to data mesh on the same day", "Human Resources and Legal have nobody who can maintain their data. You'd be giving them a job they can't do, and they only add up to 8 requests."],
        ["Letting each area set up its own database, with its own rules", "The queue disappears and another problem arrives: each one will name things its own way, and nobody will be able to combine Sales with Logistics. Data mesh gives autonomy, but with **shared rules**."],
        ["Hiring 6 more analysts for the central team", "It helps for a few months, but part of the jam comes from the team not knowing each business. The new ones would ask the same areas the same questions."],
      ],
    },
  },
  chuleta: {
    bullets: [
      "**Data governance**: what each piece of data means, who answers for it, who can see it and under what rules. It's agreements, not a program.",
      "**Columns**: `PK_` `FK_` keys · `COD_` code · `IMP_` amount · `NUM_` number · `PCT_` percentage · `IND_` yes or no · `FECHA_` date · `DES_` description.",
      "**Tables**: `TM_` master · `DE_` codes · `TD_` dimension · `TX_` facts · `TAGG_` already added up · `TAUX_` auxiliary. `FD` and `FH`, daily and monthly snapshot: **you don't add them up across dates**.",
      "**Partitions**: **Range** by consecutive ranges (dates) · **List** by chosen values (areas) · **Hash** in similar parts. Choose the column you **filter** by.",
      "**Warehouse**: clean tables, for reports. **Lake**: everything, just as it arrives, for data science. **Lakehouse**: both in one place.",
      "**Centralised**: one team for everyone; simple, but it can be a bottleneck.",
      "**Data mesh**: each area looks after its data and offers it as a **product**. It needs a shared platform and shared rules.",
    ],
  },
  test: [
    { pregunta: "You're going to create a table with the sales **already added up by month**. With this topic's naming rules, what do you call it?", explicacion: "`TAGG_` tells you the data is already aggregated: whoever uses it will know there are no individual sales in there. `TM_` is for master tables, such as customers or products. The other two don't say what's inside, and the last one has spaces, brackets and an `ñ`." },
    { pregunta: "An insurance company has one team for Home, another for Car and another for Life. Each one queries **only its own** contracts. How would you split the contracts table?", opciones: ["List, by type of insurance", "Hash, by contract number", "Range, by signing date", "Range, by the price of the insurance"], explicacion: "There are few types and you know them: you write the list and each team opens only its partition. With the other three, the Car contracts would be spread all over the place." },
    { pregunta: "For two years, a company has dumped every file it could into its data lake. Today nobody knows what each one is or whether it's up to date. What was missing?", opciones: ["Governance: an owner and a description for each file", "Space: they needed a larger server", "Partitions: the files should have been split with Hash", "Files: with more data it would be easier to understand"], explicacion: "The lake accepts everything, so **people** have to provide the order. More space or more files would only make the swamp bigger." },
    { pregunta: 'An accountancy firm of 40 people wants a monthly report with its invoices, its customers and its hours of work. Everything is in tables. A provider offers it a lakehouse "because it\'s the most modern thing". What do you recommend?', opciones: ["A data warehouse: it's tables and it's for reports", "The lakehouse, in case they store videos one day", "A data lake, which is more flexible", "A data mesh, with a data team per department"], explicacion: "You choose by what you **need**, not by what's new. If one day there are photos or audio to analyse, you look at it again. And data mesh solves queues of requests in large companies: there are none here." },
    { pregunta: "In a **data mesh**, each area takes care of its data. What is still **shared** by all of them?", opciones: ["The platform and some minimum rules", "A central team that does all the reports", "The tables: anyone can correct another area's", "Nothing: each area chooses its tools and its rules"], explicacion: "Shared tools stop each area from setting up the same thing on its own, and the rules make the data **fit** together. Tables are corrected by their owner: the others use them and report any mistake they see." },
  ],
};
