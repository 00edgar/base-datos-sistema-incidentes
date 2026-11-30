# Mapa de archivos de la base de datos por responsable

Archivos agrupados por responsable. Los que contienen `TODO` o lanzan `ErrorNoImplementado` son los que hay que programar.

## Dev1

| Archivo | Historia ClickUp | RF |
|---|---|---|
| `seeds/datosArticulosConocimiento.sql` | 1.4.2 | RF02 |

## Dev2

| Archivo | Historia ClickUp | RF |
|---|---|---|
| `analitica/consultasIndicadores.sql` | 2.4 | RF06 |
| `seeds/datosCatalogos.sql` | 1.7.1 | RF01, RF06 |
| `seeds/datosIncidentesHistoricos.sql` | 1.7.2 | RF01, RF06 |
| `verificacion/verificarIndicadoresContraDatos.sql` | 2.4.3 | RF06 |
| `verificacion/verificarIntegridadDatos.sql` | 1.6.2 | RF01-RF08 |


## Cambio transversal: PostgreSQL con migraciones SQL (reemplaza a Prisma)

| Archivo | Descripcion |
|---|---|
| `migraciones/001_crearTiposEnumerados.sql` a `005_agregarRestriccionesCheck.sql` | Modelo de datos versionado |
| `scripts/aplicarMigraciones.js` y `scripts/estadoMigraciones.js` | Ejecutor de migraciones con registro de control |
| `scripts/cargarDatosIniciales.js` y `scripts/ejecutarArchivosSql.js` | Carga de semillas y ejecucion de verificaciones con `pg` |
| `pruebas/` | Pruebas unitarias y de integracion contra PostgreSQL |
