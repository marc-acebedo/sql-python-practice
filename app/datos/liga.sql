-- Liga de debate: una versión pequeña, para practicar cómo se crean y se cambian tablas.
-- Las universidades, las oradoras, los debates y los patrocinadores son inventados.
-- Nombres: TM_ = maestros (las "fichas"), DE_ = decodificadoras (código y descripción), TX_ = hechos (lo que pasa).

CREATE TABLE TM_UNIVERSIDAD (
    pk_id_universidad INT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL
);

CREATE TABLE DE_RONDA (
    pk_id_ronda INT PRIMARY KEY,
    des_ronda VARCHAR(30) NOT NULL
);

CREATE TABLE TM_ORADORA (
    pk_id_oradora INT PRIMARY KEY,
    fk_id_universidad INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE,
    FOREIGN KEY (fk_id_universidad) REFERENCES TM_UNIVERSIDAD(pk_id_universidad)
);

CREATE TABLE TX_DEBATE (
    pk_id_debate INT PRIMARY KEY,
    fk_id_ronda INT NOT NULL,
    ciudad VARCHAR(50) NOT NULL,
    fecha_debate DATE NOT NULL,
    puntuacion VARCHAR(30),
    FOREIGN KEY (fk_id_ronda) REFERENCES DE_RONDA(pk_id_ronda)
);

-- En un debate hay varias oradoras y una oradora hace varios debates (N:M): hace falta esta tabla intermedia.
CREATE TABLE TX_PARTICIPACION (
    pk_fk_id_debate INT,
    pk_fk_id_oradora INT,
    ind_ganador BOOLEAN,
    PRIMARY KEY (pk_fk_id_debate, pk_fk_id_oradora),
    FOREIGN KEY (pk_fk_id_debate) REFERENCES TX_DEBATE(pk_id_debate),
    FOREIGN KEY (pk_fk_id_oradora) REFERENCES TM_ORADORA(pk_id_oradora)
);

-- Una hoja de Excel cargada tal cual: todo junto en una sola tabla, sin claves y con datos repetidos.
CREATE TABLE EXCEL_PATROCINIOS (
    patrocinador VARCHAR(50),
    sector VARCHAR(50),
    oradora VARCHAR(100),
    importe DECIMAL(10,2)
);

INSERT INTO TM_UNIVERSIDAD (pk_id_universidad, nombre)
VALUES
(1, 'Torreblanca'),
(2, 'Montegrigio'),
(3, 'Hoshikawa'),
(4, 'Los Arrayanes'),
(5, 'Maple Ridge');

INSERT INTO DE_RONDA (pk_id_ronda, des_ronda)
VALUES
(1, 'Cuartos de final'),
(2, 'Semifinal'),
(3, 'Final');

INSERT INTO TM_ORADORA (pk_id_oradora, fk_id_universidad, nombre, fecha_nacimiento)
VALUES
(1, 1, 'Lucía Ferrer', '1998-03-14'),
(2, 2, 'Chiara Bellini', '2001-07-02'),
(3, 3, 'Aiko Tanabe', '1996-11-23'),
(4, 4, 'Martina Rojas', '1999-01-30'),
(5, 5, 'Emily Fournier', '2002-05-09'),
(6, 1, 'Noa Vidal', '2003-09-17'),
(7, 3, 'Hana Morikawa', '1997-12-05'),
(8, 2, 'Giulia Conti', '2000-04-26');

INSERT INTO TX_DEBATE (pk_id_debate, fk_id_ronda, ciudad, fecha_debate, puntuacion)
VALUES
(1, 1, 'Sevilla', '2025-07-28', '86-79'),
(2, 1, 'Sevilla', '2025-07-28', '81-80'),
(3, 1, 'Cádiz', '2025-07-28', '88-84'),
(4, 1, 'Cádiz', '2025-07-28', '79-74'),
(5, 2, 'Sevilla', '2025-07-30', '90-85'),
(6, 2, 'Sevilla', '2025-07-30', '87-72'),
(7, 3, 'Sevilla', '2025-08-01', NULL);

INSERT INTO TX_PARTICIPACION (pk_fk_id_debate, pk_fk_id_oradora, ind_ganador)
VALUES
(1, 1, True), (1, 8, False),
(2, 2, True), (2, 7, False),
(3, 3, True), (3, 6, False),
(4, 4, True), (4, 5, False),
(5, 1, True), (5, 4, False),
(6, 3, True), (6, 2, False),
(7, 1, NULL), (7, 3, NULL);

INSERT INTO EXCEL_PATROCINIOS (patrocinador, sector, oradora, importe)
VALUES
('Librería Rima', 'Cultura', 'Lucía Ferrer', 4000),
('Librería Rima', 'Cultura', 'Aiko Tanabe', 2500),
('Librería Rima', 'Cultura', 'Noa Vidal', 1000),
('Banco Litoral', 'Banca', 'Lucía Ferrer', 6000),
('Agua Serena', 'Alimentación', 'Aiko Tanabe', 3000),
('Agua Serena', 'Alimentación', 'Martina Rojas', 1500);
