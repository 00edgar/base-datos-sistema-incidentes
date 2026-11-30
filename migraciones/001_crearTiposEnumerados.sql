DO $$
BEGIN
  CREATE TYPE "EstadoIncidente" AS ENUM ('Abierto', 'En progreso', 'Resuelto', 'Cerrado');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "PrioridadIncidente" AS ENUM ('Baja', 'Media', 'Alta', 'Critica');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "EstadoArticulo" AS ENUM ('Activo', 'Inactivo');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  CREATE TYPE "EstadoConsultaIA" AS ENUM ('Pendiente', 'Respondida', 'Sin resultados', 'Error');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
