import { abrirConexion } from './conexionBaseDatos.js';
import { leerMigraciones } from './leerMigraciones.js';

const sentenciaCrearRegistro = `
  CREATE TABLE IF NOT EXISTS "RegistroMigraciones" (
    "version" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "checksum" TEXT NOT NULL,
    "fechaAplicacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RegistroMigraciones_pkey" PRIMARY KEY ("version")
  )`;

export class ErrorMigracion extends Error {
  constructor(mensaje, { nombreArchivo = null, causa = null } = {}) {
    super(mensaje);
    this.name = 'ErrorMigracion';
    this.nombreArchivo = nombreArchivo;
    this.causa = causa;
  }
}

async function consultarChecksumsAplicados(cliente) {
  const { rows } = await cliente.query('SELECT "version", "checksum" FROM "RegistroMigraciones"');
  return new Map(rows.map((fila) => [fila.version, fila.checksum]));
}

export async function aplicarMigraciones({ urlBaseDatos, esquema, carpetaMigraciones }) {
  const migraciones = await leerMigraciones(carpetaMigraciones);
  const { cliente, esquema: esquemaUsado } = await abrirConexion({ urlBaseDatos, esquema });
  const claveBloqueo = `migraciones:${esquemaUsado}`;
  const aplicadas = [];
  const yaAplicadas = [];
  try {
    await cliente.query('SELECT pg_advisory_lock(hashtext($1))', [claveBloqueo]);
    await cliente.query(sentenciaCrearRegistro);
    const checksumsAplicados = await consultarChecksumsAplicados(cliente);
    for (const migracion of migraciones) {
      const checksumAplicado = checksumsAplicados.get(migracion.version);
      if (checksumAplicado !== undefined) {
        if (checksumAplicado !== migracion.checksum) {
          throw new ErrorMigracion(
            `La migracion ${migracion.nombreArchivo} ya se aplico y su contenido cambio. Cree una migracion nueva en lugar de editarla.`,
            { nombreArchivo: migracion.nombreArchivo },
          );
        }
        yaAplicadas.push(migracion.nombreArchivo);
        continue;
      }
      await cliente.query('BEGIN');
      try {
        await cliente.query(migracion.contenidoSql);
        await cliente.query(
          'INSERT INTO "RegistroMigraciones" ("version", "nombre", "checksum") VALUES ($1, $2, $3)',
          [migracion.version, migracion.nombre, migracion.checksum],
        );
        await cliente.query('COMMIT');
      } catch (error) {
        await cliente.query('ROLLBACK');
        throw new ErrorMigracion(`Fallo la migracion ${migracion.nombreArchivo}: ${error.message}`, {
          nombreArchivo: migracion.nombreArchivo,
          causa: error,
        });
      }
      aplicadas.push(migracion.nombreArchivo);
    }
    return { aplicadas, yaAplicadas, esquema: esquemaUsado };
  } finally {
    await cliente.query('SELECT pg_advisory_unlock(hashtext($1))', [claveBloqueo]).catch(() => {});
    await cliente.end();
  }
}

export async function consultarEstadoMigraciones({ urlBaseDatos, esquema, carpetaMigraciones }) {
  const migraciones = await leerMigraciones(carpetaMigraciones);
  const { cliente } = await abrirConexion({ urlBaseDatos, esquema });
  try {
    const existeRegistro = await cliente.query(`SELECT to_regclass('"RegistroMigraciones"') AS tabla`);
    const checksumsAplicados = existeRegistro.rows[0].tabla ? await consultarChecksumsAplicados(cliente) : new Map();
    return migraciones.map((migracion) => {
      const checksumAplicado = checksumsAplicados.get(migracion.version);
      let estado = 'Pendiente';
      if (checksumAplicado !== undefined) {
        estado = checksumAplicado === migracion.checksum ? 'Aplicada' : 'Modificada';
      }
      return { nombreArchivo: migracion.nombreArchivo, estado };
    });
  } finally {
    await cliente.end();
  }
}
