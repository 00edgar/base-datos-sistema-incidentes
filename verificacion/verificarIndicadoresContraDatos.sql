-- Responsable: Dev2 | Historia ClickUp: 2.4.3 | RF06
-- Comprobaciones contra los datos iniciales de origin/develop.

-- Los seeds originales contienen 5 categorias, 10 usuarios y 150 incidentes.
SELECT 'categorias' AS entidad,
       5 AS cantidadEsperada,
       COUNT(*) AS cantidadActual,
       COUNT(*) = 5 AS coincideCantidad
FROM categorias
UNION ALL
SELECT 'usuarios',
       10,
       COUNT(*),
       COUNT(*) = 10
FROM usuarios
UNION ALL
SELECT 'incidentes',
       150,
       COUNT(*),
       COUNT(*) = 150
FROM incidentes;

SELECT COUNT(*) AS totalIncidentes,
       COALESCE(SUM(incidente.estado IN ('Resuelto', 'Cerrado')), 0) AS totalResueltosOCerrados
FROM incidentes AS incidente;

-- La fecha de cierre debe ser igual o posterior a la fecha de creacion.
SELECT COUNT(*) AS incidentesConFechaCierreAnterior
FROM incidentes AS incidente
WHERE incidente.fechaCierre IS NOT NULL
  AND incidente.fechaCierre < incidente.fechaCreacion;

SELECT COUNT(*) AS incidentesConFechaCierreInconsistente
FROM incidentes AS incidente
WHERE (incidente.estado NOT IN ('Resuelto', 'Cerrado') AND incidente.fechaCierre IS NOT NULL)
   OR (incidente.estado IN ('Resuelto', 'Cerrado') AND incidente.fechaCierre IS NULL);

-- Confirma que cada incidente apunta a una categoria existente.
SELECT COUNT(*) AS incidentesSinCategoria
FROM incidentes AS incidente
LEFT JOIN categorias AS categoria
  ON incidente.idCategoria = categoria.id
WHERE categoria.id IS NULL;

-- Cantidad y porcentaje por categoria. La suma redondeada debe ser 100.
WITH conteoPorCategoria AS (
  SELECT categoria.id AS categoriaId,
         categoria.nombre AS nombreCategoria,
         COUNT(incidente.id) AS cantidadIncidentes,
         ROUND(
           COUNT(incidente.id) * 100.0
           / NULLIF((SELECT COUNT(*) FROM incidentes), 0),
           2
         ) AS porcentaje
  FROM categorias AS categoria
  LEFT JOIN incidentes AS incidente
    ON incidente.idCategoria = categoria.id
  GROUP BY categoria.id, categoria.nombre
)
SELECT categoriaId,
       nombreCategoria,
       cantidadIncidentes,
       porcentaje
FROM conteoPorCategoria
ORDER BY cantidadIncidentes DESC, nombreCategoria;

SELECT COALESCE(SUM(cantidadIncidentes), 0) AS sumaCantidadCategorias,
       (SELECT COUNT(*) FROM incidentes) AS totalIncidentes,
       COALESCE(SUM(porcentajeRedondeado), 0) AS sumaPorcentajesCategorias,
       COALESCE(SUM(cantidadIncidentes), 0) = (SELECT COUNT(*) FROM incidentes) AS coincideTotalCategorias
FROM (
  SELECT COUNT(incidente.id) AS cantidadIncidentes,
         ROUND(
           COUNT(incidente.id) * 100.0
           / NULLIF((SELECT COUNT(*) FROM incidentes), 0),
           2
         ) AS porcentajeRedondeado
  FROM categorias AS categoria
  LEFT JOIN incidentes AS incidente
    ON incidente.idCategoria = categoria.id
  GROUP BY categoria.id, categoria.nombre
) AS categoriasCalculadas;

-- Cantidad y porcentaje por prioridad. La suma redondeada debe ser 100.
WITH conteoPorPrioridad AS (
  SELECT incidente.prioridad,
         COUNT(*) AS cantidadIncidentes,
         ROUND(
           COUNT(*) * 100.0
           / NULLIF((SELECT COUNT(*) FROM incidentes), 0),
           2
         ) AS porcentaje
  FROM incidentes AS incidente
  GROUP BY incidente.prioridad
)
SELECT prioridad,
       cantidadIncidentes,
       porcentaje
FROM conteoPorPrioridad
ORDER BY FIELD(prioridad, 'Baja', 'Media', 'Alta', 'Critica');

SELECT COALESCE(SUM(cantidadIncidentes), 0) AS sumaCantidadPrioridades,
       (SELECT COUNT(*) FROM incidentes) AS totalIncidentes,
       COALESCE(SUM(porcentajeRedondeado), 0) AS sumaPorcentajesPrioridades,
       COALESCE(SUM(cantidadIncidentes), 0) = (SELECT COUNT(*) FROM incidentes) AS coincideTotalPrioridades
FROM (
  SELECT COUNT(*) AS cantidadIncidentes,
         ROUND(
           COUNT(*) * 100.0
           / NULLIF((SELECT COUNT(*) FROM incidentes), 0),
           2
         ) AS porcentajeRedondeado
  FROM incidentes
  GROUP BY prioridad
) AS prioridadesCalculadas;
