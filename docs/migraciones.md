# Migraciones SQL (PostgreSQL)

El modelo de datos se define con SQL puro en la carpeta `migraciones/`. No se usa ningun ORM: el backend consulta PostgreSQL con el controlador `pg` y sentencias parametrizadas.

## Archivos
| Migracion | Contenido |
|---|---|
| `001_crearTiposEnumerados.sql` | Enumerados `EstadoIncidente`, `PrioridadIncidente`, `EstadoArticulo` y `EstadoConsultaIA` |
| `002_crearTablas.sql` | Las 8 tablas con llaves primarias, valores por defecto y `NOT NULL` |
| `003_crearIndices.sql` | Indices simples, compuestos y unicos |
| `004_agregarLlavesForaneas.sql` | Las 7 llaves foraneas con sus politicas `ON DELETE` y `ON UPDATE` |
| `005_agregarRestriccionesCheck.sql` | `chk_puntuacion_1_5`, `chk_similitud_0_1` y `chk_fechaCierre` |

El DDL resultante es identico al que generaba el esquema anterior: se comprobo con `pg_dump --schema-only` sobre dos bases limpias, sin diferencias.

## Uso
```bash
npm install
npm run migrar
npm run estadoMigraciones
```
`migrar` lee `DATABASE_URL` del entorno o de `.env` (tambien acepta `--env <ruta>`). Si la URL trae `?schema=nombre` usa ese esquema. Cada migracion pendiente se ejecuta en una transaccion junto con su registro: si falla, no queda nada a medias.

## Reglas para agregar o cambiar el modelo
1. Nunca editar una migracion ya aplicada. El ejecutor guarda el checksum SHA-256 de cada archivo en la tabla `"RegistroMigraciones"` y se detiene con error si cambia.
2. Crear un archivo nuevo con el siguiente numero y un nombre en camelCase, por ejemplo `006_agregarRestriccionesTextosNoVacios.sql`. El formato obligatorio es `NNN_nombreEnCamelCase.sql`.
3. Escribir el SQL de forma idempotente cuando sea posible (`IF NOT EXISTS`, bloques `DO` que ignoran `duplicate_object`).
4. Mantener los nombres de tablas y columnas en camelCase entre comillas dobles: los repositorios del backend y los scripts de `seeds/` dependen de ellos.
5. Actualizar `docs/diagramaEntidadRelacion.md` y correr `npm run probar`.

## Pruebas
`npm run probar` ejecuta pruebas unitarias del lector de migraciones y pruebas de integracion contra PostgreSQL real. Estas usan `DATABASE_URL` y trabajan en un esquema temporal que borran al terminar; si la variable no esta definida o la base no responde, se omiten indicando el motivo.
