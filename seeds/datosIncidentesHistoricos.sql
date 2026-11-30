WITH categoriasOrdenadas AS (
  SELECT "id", (row_number() OVER (ORDER BY "id") - 1)::int AS posicion FROM "Categoria"
),
usuariosOrdenados AS (
  SELECT "id", (row_number() OVER (ORDER BY "id") - 1)::int AS posicion FROM "Usuario"
),
cantidades AS (
  SELECT
    (SELECT COUNT(*) FROM categoriasOrdenadas)::int AS totalCategorias,
    (SELECT COUNT(*) FROM usuariosOrdenados)::int AS totalUsuarios
),
incidentesBase AS (
  SELECT
    numero,
    'Incidente historico ' || lpad(numero::text, 3, '0') AS titulo,
    'Descripcion del incidente historico numero ' || numero AS descripcion,
    (numero * 7) % 5 AS posicionCategoria,
    (numero * 3 + numero / 10) % 10 AS posicionUsuario,
    (ARRAY['Baja', 'Media', 'Alta', 'Critica'])[(numero * 3) % 4 + 1]::"PrioridadIncidente" AS prioridad,
    CASE
      WHEN (numero * 7) % 10 <= 2 THEN 'Abierto'
      WHEN (numero * 7) % 10 <= 4 THEN 'En progreso'
      WHEN (numero * 7) % 10 <= 7 THEN 'Resuelto'
      ELSE 'Cerrado'
    END::"EstadoIncidente" AS estado,
    date_trunc('hour', LOCALTIMESTAMP(3)) - ((3 + (numero * 13) % 87) * INTERVAL '1 day') - ((numero * 5) % 24 * INTERVAL '1 hour') AS fechaCreacion,
    1 + (numero * 11) % 72 AS horasHastaCierre
  FROM generate_series(1, 150) AS numero
)
INSERT INTO "Incidente" ("titulo", "descripcion", "idCategoria", "prioridad", "estado", "fechaCreacion", "fechaCierre", "idUsuarioResponsable")
SELECT
  base.titulo,
  base.descripcion,
  categoria."id",
  base.prioridad,
  base.estado,
  base.fechaCreacion,
  CASE WHEN base.estado IN ('Resuelto', 'Cerrado') THEN base.fechaCreacion + (base.horasHastaCierre * INTERVAL '1 hour') END,
  usuario."id"
FROM incidentesBase AS base
CROSS JOIN cantidades
JOIN categoriasOrdenadas AS categoria ON categoria.posicion = base.posicionCategoria % cantidades.totalCategorias
JOIN usuariosOrdenados AS usuario ON usuario.posicion = base.posicionUsuario % cantidades.totalUsuarios
WHERE NOT EXISTS (SELECT 1 FROM "Incidente" AS existente WHERE existente."titulo" = base.titulo)
ORDER BY base.numero;
