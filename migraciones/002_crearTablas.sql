CREATE TABLE IF NOT EXISTS "Usuario" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "area" TEXT NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Categoria" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,

    CONSTRAINT "Categoria_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Incidente" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "idCategoria" INTEGER NOT NULL,
    "prioridad" "PrioridadIncidente" NOT NULL,
    "estado" "EstadoIncidente" NOT NULL DEFAULT 'Abierto',
    "fechaCreacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fechaCierre" TIMESTAMP(3),
    "idUsuarioResponsable" INTEGER NOT NULL,

    CONSTRAINT "Incidente_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ArticuloConocimiento" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "problema" TEXT NOT NULL,
    "sintomas" TEXT NOT NULL,
    "causa" TEXT NOT NULL,
    "solucion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "EstadoArticulo" NOT NULL DEFAULT 'Activo',
    "verificado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ArticuloConocimiento_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "ConsultaIA" (
    "id" SERIAL NOT NULL,
    "idIncidente" INTEGER NOT NULL,
    "pregunta" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado" "EstadoConsultaIA" NOT NULL DEFAULT 'Pendiente',

    CONSTRAINT "ConsultaIA_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "RespuestaIA" (
    "id" SERIAL NOT NULL,
    "idConsulta" INTEGER NOT NULL,
    "respuesta" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RespuestaIA_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "FuenteRespuesta" (
    "id" SERIAL NOT NULL,
    "idRespuesta" INTEGER NOT NULL,
    "idArticulo" INTEGER NOT NULL,
    "similitud" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "FuenteRespuesta_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "Calificacion" (
    "id" SERIAL NOT NULL,
    "idRespuesta" INTEGER NOT NULL,
    "puntuacion" INTEGER NOT NULL,
    "comentario" TEXT,

    CONSTRAINT "Calificacion_pkey" PRIMARY KEY ("id")
);
