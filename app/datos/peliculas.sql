-- Base de datos de cine (actor, peliculas, reparto).
-- TODO es inventado: actores, películas, papeles y sueldos.

CREATE TABLE ACTOR (
    pk_id_actor INT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE,
    pais_origen VARCHAR(50)
);

CREATE TABLE PELICULAS (
    pk_id_pelicula INT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    anio_estreno INT,
    genero VARCHAR(50),
    director VARCHAR(100)
);

CREATE TABLE REPARTO (
    pk_fk_id_actor INT,
    pk_fk_id_pelicula INT,
    rol VARCHAR(100),
    sueldo DECIMAL(12,2),
    fecha_participacion DATE,
    PRIMARY KEY (pk_fk_id_actor, pk_fk_id_pelicula),
    FOREIGN KEY (pk_fk_id_actor) REFERENCES ACTOR(pk_id_actor),
    FOREIGN KEY (pk_fk_id_pelicula) REFERENCES PELICULAS(pk_id_pelicula)
);

INSERT INTO ACTOR (pk_id_actor, nombre, fecha_nacimiento, pais_origen)
VALUES
(1, 'Bruno Iriarte', '1978-05-19', 'Argentina'),
(2, 'Ginevra Tosi', '1983-02-07', 'Italia'),
(3, 'Facundo Olmedo', '1985-08-30', 'Argentina'),
(4, 'Dario Venier', '1979-12-11', 'Italia'),
(5, 'Inês Valadares', '1981-06-03', 'Portugal'),
(6, 'Tomás Arrau', '1972-10-22', 'Chile'),
(7, 'Nerea Salvatierra', '1990-03-15', 'España'),
(8, 'Iker Montalbán', '1975-07-28', 'España'),
(9, 'Malena Quiroga', '1988-01-09', 'Argentina'),
(10, 'Renzo Alfieri', '1976-11-04', 'Italia');

INSERT INTO PELICULAS (pk_id_pelicula, titulo, anio_estreno, genero, director)
VALUES
(10, 'Cartas a Lisboa', 1998, 'Romance', 'Helena Prats'),
(11, 'Memoria prestada', 2011, 'Ciencia Ficción', 'Olivia Serra'),
(12, 'El paso del norte', 2016, 'Aventura', 'Samuel Ibarra'),
(13, 'El último tren nocturno', 2013, 'Acción', 'Olivia Serra'),
(14, 'Órbita cero', 2015, 'Ciencia Ficción', 'Olivia Serra'),
(15, 'Un verano en Cadaqués', 2009, 'Comedia', 'Marta Kessler'),
(16, 'La trinchera blanca', 2018, 'Bélico', 'Olivia Serra'),
(17, 'Hotel Invierno', 2024, 'Drama', 'Olivia Serra');

-- La trinchera blanca (16) no tiene reparto a propósito: sirve para ver la diferencia entre INNER y LEFT JOIN.
INSERT INTO REPARTO (pk_fk_id_actor, pk_fk_id_pelicula, rol, sueldo, fecha_participacion)
VALUES
-- Cartas a Lisboa (10)
(1, 10, 'Mateo', 240000.00, '1997-05-12'),
(2, 10, 'Clara Duarte', 210000.00, '1997-05-12'),

-- Memoria prestada (11)
(1, 11, 'Andrés Vela', 1400000.00, '2010-03-08'),
(3, 11, 'Nico', 320000.00, '2010-03-08'),
(4, 11, 'El coleccionista', 240000.00, '2010-03-08'),
(5, 11, 'Irene Vela', 380000.00, '2010-03-08'),
(6, 11, 'Doctor Salas', 210000.00, '2010-03-08'),

-- El paso del norte (12)
(1, 12, 'Capitán Roca', 1900000.00, '2015-01-19'),
(4, 12, 'Lope', 720000.00, '2015-01-19'),

-- El último tren nocturno (13)
(4, 13, 'El revisor', 810000.00, '2012-09-03'),
(5, 13, 'Carla Monte', 500000.00, '2012-09-03'),
(9, 13, 'Vera', 760000.00, '2012-09-03'),
(10, 13, 'Inspector Lobo', 1400000.00, '2012-09-03'),

-- Órbita cero (14)
(9, 14, 'Comandante Ríos', 590000.00, '2014-06-16'),

-- Un verano en Cadaqués (15)
(7, 15, 'Berta', 160000.00, '2008-07-01'),
(8, 15, 'Julián', 210000.00, '2008-07-01'),

-- Hotel Invierno (17)
(6, 17, 'Señor Klein', 980000.00, '2023-02-06');
