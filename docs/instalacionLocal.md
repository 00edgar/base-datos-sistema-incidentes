# Instalacion local (sin contenedores)

La infraestructura (PostgreSQL, Qdrant y n8n) se instala y arranca desde el repositorio `backend-sistema-incidentes`. La guia completa, con versiones, puertos y verificacion, esta en `docs/instalacionLocal.md` de ese repositorio.

## Uso desde este repositorio
1. Seguir la guia del backend hasta tener PostgreSQL arriba y la base `incidentes` creada (`npm run infraestructura:prepararBaseDatos` en el backend).
2. En este repositorio: `npm install` y copiar `.env.example` a `.env` con la misma `DATABASE_URL` del `.env` del backend (o usar `--env ../backend-sistema-incidentes/.env`).
3. Aplicar el modelo de datos: `npm run migrar`. Comprobar con `npm run estadoMigraciones`.
4. Cargar los datos iniciales (5 categorias, 10 usuarios, 25 articulos y 150 incidentes): `npm run cargarDatos`.
5. Verificar los articulos de conocimiento (historia 1.4): `npm run verificarArticulos`.

## Requisitos
Node.js 20.12 o superior. No hace falta el cliente `psql`: los scripts usan el controlador `pg`. Si se prefiere `psql`, los archivos SQL se pueden ejecutar directamente con `psql -f`.
