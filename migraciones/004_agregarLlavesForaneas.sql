DO $$
BEGIN
  ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_idCategoria_fkey" FOREIGN KEY ("idCategoria") REFERENCES "Categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Incidente" ADD CONSTRAINT "Incidente_idUsuarioResponsable_fkey" FOREIGN KEY ("idUsuarioResponsable") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "ConsultaIA" ADD CONSTRAINT "ConsultaIA_idIncidente_fkey" FOREIGN KEY ("idIncidente") REFERENCES "Incidente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "RespuestaIA" ADD CONSTRAINT "RespuestaIA_idConsulta_fkey" FOREIGN KEY ("idConsulta") REFERENCES "ConsultaIA"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "FuenteRespuesta" ADD CONSTRAINT "FuenteRespuesta_idRespuesta_fkey" FOREIGN KEY ("idRespuesta") REFERENCES "RespuestaIA"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "FuenteRespuesta" ADD CONSTRAINT "FuenteRespuesta_idArticulo_fkey" FOREIGN KEY ("idArticulo") REFERENCES "ArticuloConocimiento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$
BEGIN
  ALTER TABLE "Calificacion" ADD CONSTRAINT "Calificacion_idRespuesta_fkey" FOREIGN KEY ("idRespuesta") REFERENCES "RespuestaIA"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
