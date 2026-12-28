# SQL & Python practice app

A browser-based app to **practise SQL and Python every day**, from zero to real-world analyst tasks. I built it with Claude Code while studying the Master in Data Analytics for Business (UPF Barcelona School of Management), to practise beyond the classroom: I decide the content and structure and review the work; the code is written by the AI. The interface and the content are in **Spanish and English** (there is a button to switch); the names in the practice data stay in Spanish.

**Live demo:** https://marcacebedo.com/sql-python-practice/

![Home screen: daily streak, today's goal and the map of topics](docs/inicio.jpg)

## What it does

- **Two learning paths, SQL and Python**, each split into topics that build on each other.
- Every topic has the same structure: *what it is for* (a business use case), a short explanation in bullet points with runnable examples, 8–12 exercises at five levels (warm-up quiz, fill in the blanks, write from scratch, fix the bug, challenge), a cheat sheet and a final 5-question quiz.
- Most exercises ask you to **write the code from scratch**, with increasing difficulty.
- **Automatic correction with useful feedback**: instead of "wrong", the app explains what failed (*"your query returns 12 rows and it should return 9: check the filter"*). Error messages from PostgreSQL and Python are explained in plain language, with a hint about what usually causes them.

![A corrected SQL exercise: your result next to the expected one, with the differences highlighted](docs/ejercicio-corregido.jpg)

## How it works

It is a **static website**: plain HTML, CSS and JavaScript (ES modules), with no framework and no build step. Everything runs in the browser, so it can be hosted for free on GitHub Pages.

| Part | How |
|---|---|
| SQL engine | [PGlite](https://pglite.dev/): real **PostgreSQL** compiled to WebAssembly, not a simulation. The practice databases (Northwind, a small films database, an employees table, an orders table and two made-up tennis tournaments, a small one and a full one with 14 tables) are loaded from SQL scripts in `app/datos/`. Every run is undone at the end, so you can create, change or delete tables without breaking anything. |
| Python engine | [Pyodide](https://pyodide.org/) (CPython compiled to WebAssembly), running in a **Web Worker** so that an infinite loop never freezes the page: it is stopped after 10 seconds. pandas is available for the data-analysis topics. |
| SQL correction | Your query and the solution are run on the same database and the results are compared (rows, columns and values; row order only matters when the exercise asks for `ORDER BY`). The mismatch is diagnosed: missing or extra rows, a wrong column, a missing `ROUND`, a `CASE` label written differently… Typical `JOIN` mistakes (a missing `ON`, an alias not used, an ambiguous column) get their own message. When the exercise changes the database, what is compared is how the tables end up: columns, types, keys and rows. |
| Python correction | Your code runs with a set of checks (for example `total == precio * unidades`), and what it prints is compared with the solution's output. Some checks run your code again with different data, so a condition that is only right by chance (`>=` instead of `>`) is not accepted. Typical beginner mistakes get their own message (a text without quotes, `print = x`, a variable name in quotes, text + number, a `split` separator that is not in the text…). |
| Code editor | [CodeMirror 5](https://codemirror.net/5/): syntax highlighting, auto-indentation and `Ctrl + Enter` to run. |
| Progress | Saved in the browser (`localStorage`): daily streak, daily goal, topic status (not started · in progress · mastered) and statistics for the last 8 weeks. It can be exported to and imported from a file. |
| Spaced repetition | Every exercise you fail (or solve by looking at the solution) comes back after 1, 3, 7 and 14 days. If you fail it again, it goes back to 1 day. |

The libraries are loaded from the jsDelivr CDN, so the app needs an internet connection the first time it is opened.

## Topics

**SQL · Fundamentals**
1. Relational databases (theory, all quiz questions based on real situations): keys and referential integrity, ACID, SQL versus NoSQL, operational versus analytical databases, star versus snowflake schemas, views and indexes
2. SELECT and WHERE
3. Sorting, LIMIT, aliases and DISTINCT
4. Text and NULL filters (LIKE, BETWEEN, IS NULL…)
5. Functions and dates
6. Aggregate functions
7. GROUP BY and HAVING
8. CASE WHEN

**SQL · Intermediate**
1. JOINs (`INNER`, `LEFT`, `RIGHT`, `FULL`, `CROSS`, table aliases, anti-joins, chaining several joins)
2. UNION and UNION ALL (stacking results, source labels, total rows, top N of each list)
3. Subqueries (a value in `WHERE` or `HAVING`, a list with `IN`, a table in `FROM` or `JOIN`)
4. CTEs with `WITH` (naming a step, reusing it, several and chained CTEs, avoiding duplicated sums after a join)
5. Window functions: ranking (`ROW_NUMBER`, `RANK`, `DENSE_RANK`, `PARTITION BY`, ties, top N per group)
6. Window functions: running totals, `LAG` and `LEAD` (share of a total, yearly running totals, month-over-month growth, `FIRST_VALUE`, Pareto analysis)
7. Database design and DDL (primary and foreign keys, naming, normalising, `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE`)
8. Data architectures and data governance (theory, all quiz questions based on real situations): data warehouse, data lake and lakehouse, a central data team versus data mesh, who owns each piece of data, naming standards, and range, list and hash partitioning

**SQL · Real-world cases** (a business request solved step by step, ending with a recommendation)
1. "Your order leaves our warehouse in 10 days or less": should Northwind drop that promise? Checking the data, measuring the problem, testing each suspect (quarter, country, shipper, order size), finding two different problems behind one percentage (weekends, and orders stuck in the warehouse), today's list of orders to chase, and what to tell the operations director
2. Hire two more sales reps, or organise the work better? Workload per employee year over year, how orders and customers are shared out, average sale per order, how often a customer's rep changes from one order to the next, whether there are sales territories, the five customers for a trial, who should look after each one, and what to tell the managing director
3. Who deserves the profit bonus? Checking the prices, splitting the loss into old prices, discounts and freight, finding the day the price list changed, ranking the team by total and per 100 sold, quarter-over-quarter changes, whether the same person wins every time, who gives the biggest discounts, whether discounts really sell more, and what to tell the finance director
4. Were the judges fair? An anonymous complaint about a university debating championship (14 tables, made-up data): checking the debate records, how often the judge came from a speaker's university, whether a neutral judge was free that day, whether those speakers won more, titles counted twice in pairs, who earned the prize money, rivals who shared a mentor, judges who keep meeting the same speakers, and what to tell the integrity director

**Python · Fundamentals**
1. First steps: code, comments, variables, `print` and `input`
2. Variables and types: numbers and text (`type()`, conversions, string indexing, `split`, `lower`)
3. Lists, tuples, dictionaries and `None`
4. Operators: arithmetic (`//`, `%`), assignment (`+=`), comparison, `and`/`or`/`not`, `in` and precedence
5. Conditionals: `if`, `elif`, `else`, indentation, the order of the conditions, and one choice versus several independent rules
6. Loops: `for`, `while`, counters and running sums, nested loops, `break`, `continue` and `pass`
7. Iterating better: `range`, `enumerate`, `zip`, `dict.items()` and list comprehensions (filtering versus transforming)
8. Functions: `def`, parameters and default values, `return` versus `print`, returning two results, docstrings and f-strings
9. Modules and error handling: `import`, dates with `datetime`, `try`/`except`, `raise` and `assert`, retries and data-quality reports

**Python · Intermediate**
1. pandas: Series, DataFrames and loading data (from a dictionary, a list of lists or a CSV; `sep`, `encoding`, `shape`, `columns`, `head`)
2. pandas: exploring and selecting (`info`, `describe`, `loc`/`iloc`, filters with `&` and `|`, `value_counts`, `sort_values`, `idxmax`)
3. pandas: cleaning and grouping (missing values, duplicates, new columns, `str.contains`, `groupby` and `agg`, minimum group sizes)
4. pandas: combining and saving (`concat`, `merge` with `inner`/`left`/`outer`, rows with no match, totals inflated by repeated keys, `to_csv`)
5. NumPy: arrays and tables (`array`, `arange`, `zeros`, `reshape`), calculations without loops, slicing and `copy`, `axis`, boolean filters, normalising
6. Charts: Matplotlib and Seaborn (bars, lines, histograms, box plots, scatter plots, subplots, choosing the right chart and spotting misleading ones)
7. Exploratory data analysis: a first look at a new dataset, outliers and missing data, shapes of a distribution, violin plots, heatmaps with `crosstab`, Pareto charts and hidden third variables
8. Descriptive analysis: centre, spread, percentiles and shape (`std`, `quantile`, `mode`, `skew`, `kurtosis`), impossible values, column types, turning text into numbers (`"1.2k"`) and dates (`strptime`)
9. Missing values and outliers: hidden gaps (`"?"`, `"-"`), filling with the mean, median or mode (also by group), the IQR rule, fixing versus removing versus keeping, and cleaning text with regular expressions (`re.sub`, `re.findall`)
10. Categorical variables: nominal, ordinal and binary, turning them into numbers (`map`, `get_dummies`, `LabelEncoder` and its alphabetical-order trap), grouping rare categories, and preparing a table for a model
11. Correlations: reading the coefficient, what it misses (curves, single outliers, hidden third variables), correlation matrices and heatmaps, redundant columns, multicollinearity with the VIF (`statsmodels`) and `drop_first`
12. Scaling: min-max normalisation and standardisation (by hand and with scikit-learn), weighted scores, what an outlier does to each one, `fit` versus `transform` on new data, distances (finding similar rows, matched controls for a pilot) and a first look at K-Means
13. Imbalanced data: why accuracy misleads, the confusion matrix, precision, recall, F1 and AUC-ROC, choosing a threshold by the cost of each mistake, undersampling and oversampling with pandas, and splitting before balancing to avoid data leakage
14. Time series: real dates (`to_datetime`, `.dt`), trend, seasonality and noise, measuring a trend with `polyfit`, filling gaps (`interpolate`, `ffill`, `bfill`), moving averages with `rolling`, outliers with a global versus a moving IQR, and wide to long tables with `melt`
15. Introduction to AI (theory, all quiz questions based on real situations): narrow and general AI, supervised, unsupervised and reinforcement learning, from decision trees to deep learning, predictive versus generative AI, bias (the COMPAS case) and the EU AI Act
16. A first machine learning model: features and target, `train_test_split`, decision trees with scikit-learn (`fit`, `predict`), `classification_report`, drawing and reading the tree, feature importance, overfitting, data leakage (a perfect score is a warning), and using the model on new customers
17. KPIs and rolling out AI (theory, all quiz questions based on real situations): what makes a good KPI, balancing efficiency and quality (the Klarna case), KPIs by business area, CAC and LTV, pilots, costs and benefits, ROI and payback time

**Python · Real-world cases** (a business request solved step by step, ending with a recommendation)
1. Why are customers leaving, and would a 20% discount for everyone help? A full exploratory analysis of a telecom company (made-up data, with the same columns as the well-known Telco Customer Churn dataset): listing what is wrong with the file, unifying text, gaps that are really an answer, repairing impossible fees, how much money is lost, ranking the suspects by correlation, churn by contract and by time as a customer (`pd.cut`), testing the price by comparing customers with the same internet, whether technical support helps, who to call and what each plan costs, and what to tell the sales director
2. "87% of job ads ask for AI": should an online academy spend its budget on an AI course? Real LinkedIn job ads from India: ads repeated in everything but the number of applicants, reproducing the headline figure, testing it on a case with a known answer (a bank teller), proving that the file matches letters and not words (`ML` inside `HTML`), counting whole words, classifying job titles with a function and `apply`, the tool with the most ads that has no column at all, what is asked of beginners, checking whether the conclusion survives without the biggest company, and what to tell the director
3. "Let's just sponsor the three biggest YouTube channels": where should a language app spend 60,000 euros? Made-up channels and prices: cleaning the file without losing useful rows, testing whether more videos means more subscribers, huge channels that nobody watches any more, fixing an agency's misleading chart (shared axes and the right denominator), Spanish-speaking channels and views per video (and the division by zero that ranks first), joining a hand-written price list, cost per thousand views, a bargain that was only one viral month (median versus mean), a function that spends the budget in order, and what to tell the marketing director
4. "Our software detects 100% of malignant tumours, so you can stop looking at the rest": should a hospital lab buy it? Real, anonymous breast cancer samples (with a made-up hospital and vendor): using one column to catch errors in another, repairing instead of deleting, ranking 30 measurements by how well they separate the two groups, a function that keeps only the ones that do not repeat each other, measuring the rule the lab uses today, one exam for everybody, fixing the vendor's figures (the best of 20 runs, and the recall of the wrong class), sorting the queue by suspicion with `predict_proba`, what it would cost not to look, and what to tell the head of the lab

## Run it locally

You only need Python 3 (it is used as a small web server; the app itself does not need it):

```bash
python servidor.py 8000
```

Then open http://localhost:8000. On Windows you can just double-click `abrir-app.bat`.

The app has to be served over HTTP (opening `index.html` directly from the file system does not work, because of the ES modules and the Web Worker).

**Tests:** http://localhost:8000/pruebas.html checks the correction engines, the translated error messages, the progress logic and every exercise of every topic (that each solution passes its own checks, that the buggy code is rejected, and so on). It takes about a minute (less from the console, which runs independent parts at the same time).

To run the same tests from the console, without opening a browser window (headless Edge or Chrome, driven by [Playwright](https://playwright.dev/python/)):

```bash
pip install playwright
python pruebas.py      # prints OK or FALLO (fail); the exit code is 0 or 1
```

## Project structure

```
app/
  index.html, estilos.css   the page and its styles
  js/                       app code: router, topic screen, SQL and Python engines, progress
  contenido/                topics and exercises, kept apart from the code (one file per topic)
  datos/                    SQL scripts of the practice databases and CSV files for pandas
  pruebas.html              automated tests
docs/                       screenshots for this README
.github/workflows/pages.yml publishes app/ on GitHub Pages
```

New topics are added by writing a file in `app/contenido/` and registering it in `app/contenido/temas.js`, without touching the app code.

## About the content

The explanations and exercises are written for this app. No course materials (slides, notebooks or assignments) are included in this repository. This is a personal project: it is not affiliated with, reviewed by or endorsed by UPF Barcelona School of Management.

**Licence:** the code is released under the [MIT licence](LICENSE); each dataset keeps its own licence, shown in the table below.

The large datasets are published under an open licence, listed below. The films, employees and orders tables and the two debating competitions (`liga.sql` and `debate.sql`) are made up. The other CSV files (stores, customers, orders, invoices, campaigns, songs, video channels…) are **made up**, except the ones in this table. `spotify.csv`, `youtube.csv` and `canales.csv` are made up too: they have the same columns as the well-known Kaggle datasets, but no song, artist, channel or figure is real. The same goes for `telco_clientes.csv` and `telco_limpio.csv`, which follow the columns of the Telco Customer Churn dataset.

| File in `app/datos/` | Source | Licence |
|---|---|---|
| `netflix.csv` | [Netflix TV Shows and Movies](https://www.kaggle.com/datasets/victorsoeiro/netflix-tv-shows-and-movies) (Kaggle, Victor Soeiro), without the description column | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain) |
| `linkedin.csv` | [LinkedIn Tech Jobs](https://www.kaggle.com/datasets/joebeachcapital/linkedin-jobs) (Kaggle, Joakim Arvidsson), unmodified | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) for the database, [DbCL 1.0](https://opendatacommons.org/licenses/dbcl/1-0/) for its contents |
| `ofertas_unicas.csv` | Derived from `linkedin.csv`: ads that only differ in the number of applicants are kept once (706 of 811 rows). Nothing else is changed | Same as `linkedin.csv`: ODbL 1.0 / DbCL 1.0 |
| `world_population.csv` | World Bank, World Development Indicators: [Population, total](https://data.worldbank.org/indicator/SP.POP.TOTL) and [Land area](https://data.worldbank.org/indicator/AG.LND.TOTL.K2), downloaded in December 2026 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `coursera.csv`, `coursera_skills.csv` | [Multi-Platform Online Courses Dataset](https://www.kaggle.com/datasets/everydaycodings/multi-platform-online-courses-dataset) (Kaggle, Kumar Saksham), the Coursera file split into two; duplicates removed from the second one | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain) |
| `inspecciones.csv` | [Chicago Food Inspections](https://www.kaggle.com/datasets/chicago/chicago-food-inspections) (Kaggle, City of Chicago), a random sample of 5,000 inspections of restaurants and schools, without names, licence numbers, addresses, coordinates or violation notes | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain) |
| `pinguinos.csv` | [Palmer Archipelago (Antarctica) penguin data](https://www.kaggle.com/datasets/parulpandey/palmer-archipelago-antarctica-penguin-data) (Kaggle, Parul Pandey), from [palmerpenguins](https://github.com/allisonhorst/palmerpenguins) (Horst, Hill and Gorman, 2020) and Gorman, Williams and Fraser (2014). Two of the three species, with one flipper length changed on purpose, to practise finding errors | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain) |
| `fraude_tarjeta.csv` | [Credit Card Fraud Detection](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) (Kaggle, Machine Learning Group, ULB), anonymous card transactions: a sample of 10,000 rows with eight of the columns, rounded, and with more fraud than the full dataset. This file is shared under the same licence | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) for the database, [DbCL 1.0](https://opendatacommons.org/licenses/dbcl/1-0/) for its contents |
| `cancer_mama.csv` | [Breast Cancer Wisconsin (Diagnostic)](https://doi.org/10.24432/C5DW2B) (UCI Machine Learning Repository; Wolberg, Mangasarian, Street and Street, 1993), anonymous samples. Only the column names have been changed (translated into Spanish) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `muestras_lab.csv` | Derived from `cancer_mama.csv`, with errors added on purpose to practise cleaning: 15 repeated rows, 8 diagnoses with spaces or in lower case, 6 radii multiplied by ten and an empty column | Same as `cancer_mama.csv`: CC BY 4.0 |
| `northwind_ddl_full.sql`, `northwind_data.sql` | Northwind sample database, © Microsoft Corporation ([SQL Server samples](https://github.com/microsoft/sql-server-samples)), in its [PostgreSQL version](https://github.com/pthom/northwind_psql) | [MIT](https://github.com/microsoft/sql-server-samples/blob/master/license.txt) (original), [Ms-PL](https://github.com/pthom/northwind_psql/blob/master/LICENSE) (PostgreSQL version) |

Changes made to the World Bank data: regional totals removed, short country names, continents and a few missing capitals added, and rank, density, growth and share of the world calculated from the original figures. Kosovo's area is not from the World Bank, and West Bank and Gaza is left out because it has no population data for 1970 and 1980.
