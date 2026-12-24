-- Pedidos de una tienda con dos locales, para los ejemplos de funciones de ventana. Hay empates a propósito.
-- TODO es inventado.

CREATE TABLE Ordenes (
    orden_id VARCHAR(10),
    orden_fecha DATE,
    cliente VARCHAR(50),
    ciudad VARCHAR(50),
    importe INT
);

INSERT INTO Ordenes (orden_id, orden_fecha, cliente, ciudad, importe)
VALUES
('A01', '2025-03-03', 'Marina Soler', 'Valencia', 800),
('A02', '2025-03-05', 'Teo Barrios', 'Valencia', 1600),
('A03', '2025-03-06', 'Aitor Lasa', 'Bilbao', 400),
('A04', '2025-03-10', 'Irene Zubia', 'Bilbao', 900),
('A05', '2025-03-11', 'Pablo Otero', 'Bilbao', 600),
('A06', '2025-03-14', 'Leire Goñi', 'Bilbao', 1500),
('A07', '2025-03-19', 'Sara Ibáñez', 'Bilbao', 900),
('A08', '2025-03-21', 'Omar Vives', 'Valencia', 300),
('A09', '2025-03-27', 'Julia Ferri', 'Valencia', 300),
('A10', '2025-03-31', 'Nora Etxea', 'Bilbao', 100);
