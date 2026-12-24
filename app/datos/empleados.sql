-- Plantilla de una tienda de muebles, para los ejemplos con pocas filas.
-- TODO es inventado.

CREATE TABLE Empleados (
    Nombre VARCHAR(50),
    Apellidos VARCHAR(50),
    Edad INT,
    Posición VARCHAR(50)
);

INSERT INTO Empleados (Nombre, Apellidos, Edad, Posición)
VALUES
('Sonia', 'Prieto', 40, 'Encargada'),
('Iván', 'Castro', 34, 'Ventas'),
('Rosa', 'Medina', 54, 'Almacén'),
('Lucas', 'Pons', 26, 'Diseño'),
('Esteban', 'Rey', 64, 'Ventas'),
('Nuria', 'Campos', 47, 'Caja'),
('Hugo', 'Beltrán', 37, 'Almacén'),
('Pilar', 'Sanz', 58, 'Ventas');
