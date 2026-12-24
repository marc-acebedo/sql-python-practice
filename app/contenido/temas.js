// Lista ordenada de todos los temas, en el orden recomendado para aprenderlos.
// Un tema con `archivo` ya se puede estudiar; los demás salen como "Próximamente".
// tipo: 'practica' (con código), 'teoria' (tipo test + chuleta) o 'caso' (caso real).

export const ITINERARIOS = [
  { id: 'sql', nombre: 'SQL' },
  { id: 'python', nombre: 'Python' },
];

export const ETAPAS = { 1: 'Fundamentos', 2: 'Intermedio', 3: 'Casos reales' };

export const TEMAS = [
  // ---------- SQL ----------
  { id: 'sql-01', itinerario: 'sql', etapa: 1, tipo: 'teoria', titulo: 'Bases de datos relacionales', archivo: 'sql-01.js' },
  { id: 'sql-02', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'SELECT y WHERE', archivo: 'sql-02.js' },
  { id: 'sql-03', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Ordenar, limitar, alias y DISTINCT', archivo: 'sql-03.js' },
  { id: 'sql-04', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Filtros con texto y nulos', archivo: 'sql-04.js' },
  { id: 'sql-05', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Funciones y fechas', archivo: 'sql-05.js' },
  { id: 'sql-06', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'Funciones de agregado', archivo: 'sql-06.js' },
  { id: 'sql-07', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'GROUP BY y HAVING', archivo: 'sql-07.js' },
  { id: 'sql-08', itinerario: 'sql', etapa: 1, tipo: 'practica', titulo: 'CASE WHEN', archivo: 'sql-08.js' },
  { id: 'sql-09', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'JOINs', archivo: 'sql-09.js' },
  { id: 'sql-10', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'UNION y UNION ALL', archivo: 'sql-10.js' },
  { id: 'sql-11', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Subconsultas', archivo: 'sql-11.js' },
  { id: 'sql-12', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'CTE (WITH)', archivo: 'sql-12.js' },
  { id: 'sql-13', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Funciones de ventana: ranking', archivo: 'sql-13.js' },
  { id: 'sql-14', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Funciones de ventana: acumulados, LAG y LEAD', archivo: 'sql-14.js' },
  { id: 'sql-15', itinerario: 'sql', etapa: 2, tipo: 'practica', titulo: 'Diseño de bases de datos y DDL', archivo: 'sql-15.js' },
  { id: 'sql-16', itinerario: 'sql', etapa: 2, tipo: 'teoria', titulo: 'Arquitecturas de datos y gobierno del dato', archivo: 'sql-16.js' },
  { id: 'sql-caso-a', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: 'La promesa de los 10 días', archivo: 'sql-caso-a.js' },
  { id: 'sql-caso-b', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: '¿Hace falta contratar?', archivo: 'sql-caso-b.js' },
  { id: 'sql-caso-c', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: '¿A quién le damos el bonus?', archivo: 'sql-caso-c.js' },
  { id: 'sql-caso-d', itinerario: 'sql', etapa: 3, tipo: 'caso', titulo: 'Campeonato universitario de debate', archivo: 'sql-caso-d.js' },

  // ---------- Python ----------
  { id: 'py-01', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Primeros pasos: variables, print e input', archivo: 'py-01.js' },
  { id: 'py-02', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Variables y tipos: números y textos', archivo: 'py-02.js' },
  { id: 'py-03', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Listas, tuplas, diccionarios y None', archivo: 'py-03.js' },
  { id: 'py-04', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Operadores', archivo: 'py-04.js' },
  { id: 'py-05', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Condicionales: if, elif, else', archivo: 'py-05.js' },
  { id: 'py-06', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Bucles: for y while', archivo: 'py-06.js' },
  { id: 'py-07', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'range, enumerate, zip y list comprehensions', archivo: 'py-07.js' },
  { id: 'py-08', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Funciones', archivo: 'py-08.js' },
  { id: 'py-09', itinerario: 'python', etapa: 1, tipo: 'practica', titulo: 'Módulos y gestión de errores', archivo: 'py-09.js' },
  { id: 'py-10', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: Series, DataFrames y cargar datos', archivo: 'py-10.js' },
  { id: 'py-11', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: explorar y seleccionar', archivo: 'py-11.js' },
  { id: 'py-12', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: nulos, duplicados y groupby', archivo: 'py-12.js' },
  { id: 'py-13', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Pandas: combinar y guardar', archivo: 'py-13.js' },
  { id: 'py-14', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'NumPy', archivo: 'py-14.js' },
  { id: 'py-15', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Visualización: Matplotlib y Seaborn', archivo: 'py-15.js' },
  { id: 'py-17', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: qué es y visualizar para explorar', archivo: 'py-17.js' },
  { id: 'py-18', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: análisis descriptivo', archivo: 'py-18.js' },
  { id: 'py-19', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: valores nulos y atípicos', archivo: 'py-19.js' },
  { id: 'py-20', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: variables categóricas', archivo: 'py-20.js' },
  { id: 'py-21', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: correlaciones', archivo: 'py-21.js' },
  { id: 'py-22', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: normalización y estandarización', archivo: 'py-22.js' },
  { id: 'py-23', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: datos desbalanceados', archivo: 'py-23.js' },
  { id: 'py-24', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'EDA: series temporales', archivo: 'py-24.js' },
  { id: 'py-25', itinerario: 'python', etapa: 2, tipo: 'teoria', titulo: 'Introducción a la IA', archivo: 'py-25.js' },
  { id: 'py-26', itinerario: 'python', etapa: 2, tipo: 'practica', titulo: 'Primer modelo de Machine Learning', archivo: 'py-26.js' },
  { id: 'py-27', itinerario: 'python', etapa: 2, tipo: 'teoria', titulo: 'KPIs e implantación de IA', archivo: 'py-27.js' },
  { id: 'py-caso-a', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'EDA completo: Telco Customer Churn', archivo: 'py-caso-a.js' },
  { id: 'py-caso-b', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Ofertas de LinkedIn', archivo: 'py-caso-b.js' },
  { id: 'py-caso-c', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Canales de YouTube', archivo: 'py-caso-c.js' },
  { id: 'py-caso-e', itinerario: 'python', etapa: 3, tipo: 'caso', titulo: 'Detección de cáncer de mama', archivo: 'py-caso-e.js' },
];
