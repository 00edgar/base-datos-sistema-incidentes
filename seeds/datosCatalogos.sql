INSERT INTO "Categoria" ("nombre", "descripcion")
VALUES
  ('Software', 'Fallos de sistema operativo, instalaciones, actualizaciones y antivirus'),
  ('Hardware', 'Fallos de equipos, impresoras, discos, monitores y perifericos'),
  ('Conectividad', 'Fallos de red, Wi-Fi, VPN, DNS y proxy'),
  ('Aplicaciones', 'Fallos de aplicaciones corporativas, correo y ofimatica'),
  ('Servicios informáticos', 'Cuentas, permisos, copias de seguridad y servidores de archivos')
ON CONFLICT ("nombre") DO UPDATE SET "descripcion" = EXCLUDED."descripcion";

INSERT INTO "Usuario" ("nombre", "correo", "area")
VALUES
  ('Ana Pérez', 'ana.perez@empresa.com', 'Soporte'),
  ('Luis Gomez', 'luis.gomez@empresa.com', 'Soporte'),
  ('María López', 'maria.lopez@empresa.com', 'Infraestructura'),
  ('Carlos Ruiz', 'carlos.ruiz@empresa.com', 'Infraestructura'),
  ('Sofía Díaz', 'sofia.diaz@empresa.com', 'Redes'),
  ('Jorge Castillo', 'jorge.castillo@empresa.com', 'Redes'),
  ('Elena Torres', 'elena.torres@empresa.com', 'Desarrollo'),
  ('Miguel Herrera', 'miguel.herrera@empresa.com', 'Desarrollo'),
  ('Lucía Méndez', 'lucia.mendez@empresa.com', 'Seguridad'),
  ('Pedro Navarro', 'pedro.navarro@empresa.com', 'Seguridad')
ON CONFLICT ("correo") DO UPDATE SET "nombre" = EXCLUDED."nombre", "area" = EXCLUDED."area";
