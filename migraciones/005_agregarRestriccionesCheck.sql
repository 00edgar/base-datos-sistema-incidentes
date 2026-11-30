DO $$
BEGIN
  ALTER TABLE "Calificacion" ADD CONSTRAINT "chk_puntuacion_1_5" CHECK (puntuacion >= 1 AND puntuacion <= 5);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "FuenteRespuesta" ADD CONSTRAINT "chk_similitud_0_1" CHECK (similitud >= 0 AND similitud <= 1);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Incidente" ADD CONSTRAINT "chk_fechaCierre" CHECK ("fechaCierre" IS NULL OR "fechaCierre" >= "fechaCreacion");
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
