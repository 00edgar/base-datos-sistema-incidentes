# base-datos-sistema-incidentes

Migraciones SQL, datos iniciales y verificaciones del sistema inteligente de analisis de incidentes (PostgreSQL local, sin ORM).

> El modelo de datos vive en `migraciones/` (SQL versionado, ver `docs/migraciones.md`). El backend lo consume con el controlador `pg`.

## Estructura
```
migraciones/    001 a 005 (tipos, tablas, indices, llaves foraneas y CHECK)
seeds/          datosCatalogos.sql, datosArticulosConocimiento.sql, datosIncidentesHistoricos.sql
analitica/      consultasIndicadores.sql (los 7 indicadores, SQL real)
verificacion/   verificarIntegridadDatos.sql, verificarIndicadoresContraDatos.sql
scripts/        aplicarMigraciones.js, estadoMigraciones.js, cargarDatosIniciales.js, ejecutarArchivosSql.js
pruebas/        pruebas unitarias y de integracion (node:test)
docs/           diagramaEntidadRelacion.md, instalacionLocal.md, migraciones.md
```

## Uso
1. Crear la base con `npm run infraestructura:prepararBaseDatos` desde el repositorio backend.
2. `npm install` y copiar `.env.example` a `.env` (misma `DATABASE_URL` que el backend).
3. Aplicar el modelo: `npm run migrar` (estado con `npm run estadoMigraciones`).
4. Cargar datos: `npm run cargarDatos`.
5. Comprobar con `npm run verificarArticulos` y los scripts de `verificacion/`.
6. Pruebas: `npm run probar`.

Datos iniciales minimos: 150 incidentes, 25 articulos tecnicos, 5 categorias y 10 usuarios (sinteticos y documentados).
Cada archivo indica su responsable y su historia de ClickUp. Normas en `docs/convencionesNombres.md` y `docs/flujoGit.md`.
