# Uso de inteligencia artificial

## Tarea 2.4 - Consultas SQL analiticas y verificacion

Se utilizo asistencia de IA para implementar y revisar los archivos:

- `analitica/consultasIndicadores.sql`: se agregaron las siete consultas RF06 para MySQL 8, con variables opcionales `@fechaInicio`, `@fechaFin`, `@categoriaId` y `@prioridad`.
- `verificacion/verificarIndicadoresContraDatos.sql`: se agregaron comprobaciones de conteos contra los datos originales, coherencia de fechas, relacion entre incidentes y categorias, y suma de cantidades por categoria y prioridad.

## Decisiones tecnicas

- Se uso exclusivamente SQL para MySQL 8 y los nombres reales definidos en las migraciones.
- Los filtros opcionales se aplican cuando la variable correspondiente no es `NULL`.
- Los porcentajes se redondean a dos decimales con `ROUND` y las divisiones usan `NULLIF` para evitar division entre cero.
- La tasa de resolucion considera como resueltos los estados `Resuelto` y `Cerrado`.
- La relacion de incidentes con categorias usa `incidentes.idCategoria` y `categorias.id`, como define la migracion.
