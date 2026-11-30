CREATE UNIQUE INDEX IF NOT EXISTS "Usuario_correo_key" ON "Usuario"("correo");
CREATE INDEX IF NOT EXISTS "Usuario_area_idx" ON "Usuario"("area");

CREATE UNIQUE INDEX IF NOT EXISTS "Categoria_nombre_key" ON "Categoria"("nombre");

CREATE INDEX IF NOT EXISTS "Incidente_idCategoria_idx" ON "Incidente"("idCategoria");
CREATE INDEX IF NOT EXISTS "Incidente_idUsuarioResponsable_idx" ON "Incidente"("idUsuarioResponsable");
CREATE INDEX IF NOT EXISTS "Incidente_estado_idx" ON "Incidente"("estado");
CREATE INDEX IF NOT EXISTS "Incidente_prioridad_idx" ON "Incidente"("prioridad");
CREATE INDEX IF NOT EXISTS "Incidente_fechaCreacion_idx" ON "Incidente"("fechaCreacion");
CREATE INDEX IF NOT EXISTS "Incidente_fechaCierre_idx" ON "Incidente"("fechaCierre");
CREATE INDEX IF NOT EXISTS "Incidente_idCategoria_estado_fechaCreacion_idx" ON "Incidente"("idCategoria", "estado", "fechaCreacion");
CREATE INDEX IF NOT EXISTS "Incidente_prioridad_fechaCreacion_idx" ON "Incidente"("prioridad", "fechaCreacion");

CREATE UNIQUE INDEX IF NOT EXISTS "ArticuloConocimiento_titulo_key" ON "ArticuloConocimiento"("titulo");
CREATE INDEX IF NOT EXISTS "ArticuloConocimiento_estado_verificado_idx" ON "ArticuloConocimiento"("estado", "verificado");
CREATE INDEX IF NOT EXISTS "ArticuloConocimiento_fecha_idx" ON "ArticuloConocimiento"("fecha");

CREATE INDEX IF NOT EXISTS "ConsultaIA_idIncidente_idx" ON "ConsultaIA"("idIncidente");
CREATE INDEX IF NOT EXISTS "ConsultaIA_estado_idx" ON "ConsultaIA"("estado");
CREATE INDEX IF NOT EXISTS "ConsultaIA_idIncidente_fecha_idx" ON "ConsultaIA"("idIncidente", "fecha");

CREATE INDEX IF NOT EXISTS "RespuestaIA_idConsulta_idx" ON "RespuestaIA"("idConsulta");
CREATE INDEX IF NOT EXISTS "RespuestaIA_fecha_idx" ON "RespuestaIA"("fecha");

CREATE INDEX IF NOT EXISTS "FuenteRespuesta_idRespuesta_idx" ON "FuenteRespuesta"("idRespuesta");
CREATE INDEX IF NOT EXISTS "FuenteRespuesta_idArticulo_idx" ON "FuenteRespuesta"("idArticulo");
CREATE UNIQUE INDEX IF NOT EXISTS "FuenteRespuesta_idRespuesta_idArticulo_key" ON "FuenteRespuesta"("idRespuesta", "idArticulo");

CREATE UNIQUE INDEX IF NOT EXISTS "Calificacion_idRespuesta_key" ON "Calificacion"("idRespuesta");
