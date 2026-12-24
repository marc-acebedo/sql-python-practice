// Lista ordenada de todos los temas, en el orden recomendado para aprenderlos.
// Un tema con `archivo` ya se puede estudiar; los demás salen como "Próximamente".
// `tituloEn` es el título en inglés, y `enIngles: true` dice que sus textos ya están traducidos en contenido/en/.
// tipo: 'practica' (con código), 'teoria' (tipo test + chuleta) o 'caso' (caso real).

export const ITINERARIOS = [
  { id: 'sql', nombre: 'SQL' },
  { id: 'python', nombre: 'Python' },
];

export const ETAPAS = {
  1: { nombre: 'Fundamentos', nombreEn: 'Fundamentals' },
  2: { nombre: 'Intermedio', nombreEn: 'Intermediate' },
  3: { nombre: 'Casos reales', nombreEn: 'Real cases' },
};

export const TEMAS = [
  // ---------- SQL ----------
  { id: 'sql-01', itinerario: 'sql', etapa: 1, tipo: 'teoria', titulo: 'Bases de datos relacionales', tituloEn: 'Relational databases', archivo: 'sql-01.js', enIngles: true },
  { id: 'sql-02', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'SELECT y WHERE', tituloEn: 'SELECT and WHERE', archivo: 'sql-02.js', enIngles: true },
  { id: 'sql-03', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Ordenar, limitar, alias y DISTINCT', tituloEn: 'Sorting, limiting, aliases and DISTINCT', archivo: 'sql-03.js', enIngles: true },
  { id: 'sql-04', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Filtros con texto y nulos', tituloEn: 'Filtering text and nulls', archivo: 'sql-04.js', enIngles: true },
  { id: 'sql-05', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Funciones y fechas', tituloEn: 'Functions and dates', archivo: 'sql-05.js', enIngles: true },
  { id: 'sql-06', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Funciones de agregado', tituloEn: 'Aggregate functions', archivo: 'sql-06.js', enIngles: true },
  { id: 'sql-07', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'GROUP BY y HAVING', tituloEn: 'GROUP BY and HAVING', archivo: 'sql-07.js', enIngles: true },
  { id: 'sql-08', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'CASE WHEN', tituloEn: 'CASE WHEN', archivo: 'sql-08.js', enIngles: true },
  { id: 'sql-09', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'JOINs', tituloEn: 'JOINs', archivo: 'sql-09.js', enIngles: true },
  { id: 'sql-10', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'UNION y UNION ALL', tituloEn: 'UNION and UNION ALL', archivo: 'sql-10.js', enIngles: true },
  { id: 'sql-11', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Subconsultas', tituloEn: 'Subqueries', archivo: 'sql-11.js', enIngles: true },
  { id: 'sql-12', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'CTE (WITH)', tituloEn: 'CTEs (WITH)', archivo: 'sql-12.js', enIngles: true },
  { id: 'sql-13', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Funciones de ventana: ranking', tituloEn: 'Window functions: ranking', archivo: 'sql-13.js', enIngles: true },
  { id: 'sql-14', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Funciones de ventana: acumulados, LAG y LEAD', tituloEn: 'Window functions: running totals, LAG and LEAD', archivo: 'sql-14.js', enIngles: true },
  { id: 'sql-15', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Diseño de bases de datos y DDL', tituloEn: 'Database design and DDL', archivo: 'sql-15.js', enIngles: true },
  { id: 'sql-16', itinerario: 'sql', etapa: 2, tipo: 'teoria', titulo: 'Arquitecturas de datos y gobierno del dato', tituloEn: 'Data architectures and data governance', archivo: 'sql-16.js', enIngles: true },
  { id: 'sql-caso-a', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: 'La promesa de los 10 días', tituloEn: 'The 10-day promise', archivo: 'sql-caso-a.js', enIngles: true },
  { id: 'sql-caso-b', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: '¿Hace falta contratar?', tituloEn: 'Do we need to hire?', archivo: 'sql-caso-b.js', enIngles: true },
  { id: 'sql-caso-c', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: '¿A quién le damos el bonus?', tituloEn: 'Who gets the bonus?', archivo: 'sql-caso-c.js', enIngles: true },
  { id: 'sql-caso-d', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: 'Campeonato universitario de debate', tituloEn: 'University debating championship', archivo: 'sql-caso-d.js', enIngles: true },

  // ---------- Python ----------
  { id: 'py-01', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Primeros pasos: variables, print e input', tituloEn: 'First steps: variables, print and input', archivo: 'py-01.js', enIngles: true },
  { id: 'py-02', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Variables y tipos: números y textos', tituloEn: 'Variables and types: numbers and text', archivo: 'py-02.js', enIngles: true },
  { id: 'py-03', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Listas, tuplas, diccionarios y None', tituloEn: 'Lists, tuples, dictionaries and None', archivo: 'py-03.js', enIngles: true },
  { id: 'py-04', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Operadores', tituloEn: 'Operators', archivo: 'py-04.js', enIngles: true },
  { id: 'py-05', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Condicionales: if, elif, else', tituloEn: 'Conditionals: if, elif, else', archivo: 'py-05.js', enIngles: true },
  { id: 'py-06', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Bucles: for y while', tituloEn: 'Loops: for and while', archivo: 'py-06.js', enIngles: true },
  { id: 'py-07', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'range, enumerate, zip y list comprehensions', tituloEn: 'range, enumerate, zip and list comprehensions', archivo: 'py-07.js', enIngles: true },
  { id: 'py-08', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Funciones', tituloEn: 'Functions', archivo: 'py-08.js', enIngles: true },
  { id: 'py-09', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Módulos y gestión de errores', tituloEn: 'Modules and error handling', archivo: 'py-09.js', enIngles: true },
  { id: 'py-10', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: Series, DataFrames y cargar datos', tituloEn: 'Pandas: Series, DataFrames and loading data', archivo: 'py-10.js', enIngles: true },
  { id: 'py-11', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: explorar y seleccionar', tituloEn: 'Pandas: exploring and selecting', archivo: 'py-11.js', enIngles: true },
  { id: 'py-12', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: nulos, duplicados y groupby', tituloEn: 'Pandas: nulls, duplicates and groupby', archivo: 'py-12.js', enIngles: true },
  { id: 'py-13', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: combinar y guardar', tituloEn: 'Pandas: combining and saving', archivo: 'py-13.js', enIngles: true },
  { id: 'py-14', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'NumPy', tituloEn: 'NumPy', archivo: 'py-14.js', enIngles: true },
  { id: 'py-15', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Visualización: Matplotlib y Seaborn', tituloEn: 'Visualisation: Matplotlib and Seaborn', archivo: 'py-15.js', enIngles: true },
  { id: 'py-17', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: qué es y visualizar para explorar', tituloEn: 'EDA: what it is, and plotting to explore', archivo: 'py-17.js', enIngles: true },
  { id: 'py-18', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: análisis descriptivo', tituloEn: 'EDA: descriptive analysis', archivo: 'py-18.js', enIngles: true },
  { id: 'py-19', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: valores nulos y atípicos', tituloEn: 'EDA: missing values and outliers', archivo: 'py-19.js', enIngles: true },
  { id: 'py-20', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: variables categóricas', tituloEn: 'EDA: categorical variables', archivo: 'py-20.js', enIngles: true },
  { id: 'py-21', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: correlaciones', tituloEn: 'EDA: correlations', archivo: 'py-21.js', enIngles: true },
  { id: 'py-22', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: normalización y estandarización', tituloEn: 'EDA: normalisation and standardisation', archivo: 'py-22.js', enIngles: true },
  { id: 'py-23', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: datos desbalanceados', tituloEn: 'EDA: imbalanced data', archivo: 'py-23.js', enIngles: true },
  { id: 'py-24', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: series temporales', tituloEn: 'EDA: time series', archivo: 'py-24.js', enIngles: true },
  { id: 'py-25', itinerario: 'python', etapa: 2, tipo: 'teoria', titulo: 'Introducción a la IA', tituloEn: 'Introduction to AI', archivo: 'py-25.js', enIngles: true },
  { id: 'py-26', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Primer modelo de Machine Learning', tituloEn: 'Your first Machine Learning model', archivo: 'py-26.js', enIngles: true },
  { id: 'py-27', itinerario: 'python', etapa: 2, tipo: 'teoria', titulo: 'KPIs e implantación de IA', tituloEn: 'KPIs and rolling out AI', archivo: 'py-27.js', enIngles: true },
  { id: 'py-caso-a', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'EDA completo: Telco Customer Churn', tituloEn: 'Full EDA: Telco Customer Churn', archivo: 'py-caso-a.js', enIngles: true },
  { id: 'py-caso-b', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Ofertas de LinkedIn', tituloEn: 'LinkedIn job posts', archivo: 'py-caso-b.js', enIngles: true },
  { id: 'py-caso-c', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Canales de YouTube', tituloEn: 'YouTube channels', archivo: 'py-caso-c.js', enIngles: true },
  { id: 'py-caso-e', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Detección de cáncer de mama', tituloEn: 'Breast cancer detection', archivo: 'py-caso-e.js', enIngles: true },
];
