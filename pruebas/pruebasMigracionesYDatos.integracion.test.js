import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import pg from 'pg';
import { aplicarMigraciones, consultarEstadoMigraciones } from '../scripts/migraciones/aplicarMigraciones.js';
import { abrirConexion, separarEsquemaDeUrl } from '../scripts/migraciones/conexionBaseDatos.js';
import { ejecutarArchivosSql } from '../scripts/migraciones/ejecutarArchivosSql.js';

const urlBaseDatos = process.env.DATABASE_URL ?? '';
const carpetaRaiz = path.resolve(import.meta.dirname, '..');
const carpetaMigraciones = path.join(carpetaRaiz, 'migraciones');

async function baseDatosDisponible() {
  if (!urlBaseDatos) return 'DATABASE_URL no esta definida';
  const cliente = new pg.Client({ connectionString: separarEsquemaDeUrl(urlBaseDatos).urlConexion });
  try {
    await cliente.connect();
    await cliente.end();
    return null;
  } catch (error) {
    return `PostgreSQL no responde: ${error.message}`;
  }
}

const motivoOmision = await baseDatosDisponible();

describe('migraciones y datos iniciales contra PostgreSQL real', { skip: motivoOmision ?? false }, () => {
  const esquema = `pruebas_${process.pid}_${Date.now()}`;
  let carpetaTemporal;

  async function consultar(sentencia, parametros = []) {
    const { cliente } = await abrirConexion({ urlBaseDatos, esquema });
    try {
      return (await cliente.query(sentencia, parametros)).rows;
    } finally {
      await cliente.end();
    }
  }

  async function intentarSentencia(sentencia) {
    const { cliente } = await abrirConexion({ urlBaseDatos, esquema });
    try {
      await cliente.query(sentencia);
      return null;
    } catch (error) {
      return error;
    } finally {
      await cliente.end();
    }
  }

  before(async () => {
    carpetaTemporal = await mkdtemp(path.join(os.tmpdir(), 'migracionesIntegracion-'));
  });

  after(async () => {
    const { cliente } = await abrirConexion({ urlBaseDatos, esquema: 'public' });
    await cliente.query(`DROP SCHEMA IF EXISTS "${esquema}" CASCADE`);
    await cliente.end();
    await rm(carpetaTemporal, { recursive: true, force: true });
  });

  it('aplica todas las migraciones en orden sobre un esquema vacio', async () => {
    const resultado = await aplicarMigraciones({ urlBaseDatos, esquema, carpetaMigraciones });
    assert.equal(resultado.aplicadas.length, 5);
    assert.equal(resultado.yaAplicadas.length, 0);
    const tablas = await consultar(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = $1 AND table_name <> 'RegistroMigraciones' ORDER BY 1`,
      [esquema],
    );
    assert.deepEqual(tablas.map((fila) => fila.table_name), [
      'ArticuloConocimiento', 'Calificacion', 'Categoria', 'ConsultaIA', 'FuenteRespuesta', 'Incidente', 'RespuestaIA', 'Usuario',
    ]);
  });

  it('al repetir la ejecucion no vuelve a aplicar nada', async () => {
    const resultado = await aplicarMigraciones({ urlBaseDatos, esquema, carpetaMigraciones });
    assert.equal(resultado.aplicadas.length, 0);
    assert.equal(resultado.yaAplicadas.length, 5);
    const estados = await consultarEstadoMigraciones({ urlBaseDatos, esquema, carpetaMigraciones });
    assert.ok(estados.every((fila) => fila.estado === 'Aplicada'));
  });

  it('cada archivo de migracion se puede ejecutar de nuevo sin error (idempotente)', async () => {
    const archivos = [
      '001_crearTiposEnumerados.sql',
      '002_crearTablas.sql',
      '003_crearIndices.sql',
      '004_agregarLlavesForaneas.sql',
      '005_agregarRestriccionesCheck.sql',
    ].map((nombre) => path.join(carpetaMigraciones, nombre));
    await ejecutarArchivosSql({ urlBaseDatos, esquema, rutasArchivos: archivos });
  });

  it('crea los cuatro tipos enumerados con sus valores', async () => {
    const filas = await consultar(
      `SELECT t.typname AS tipo, string_agg(e.enumlabel, ',' ORDER BY e.enumsortorder) AS valores
       FROM pg_type t JOIN pg_enum e ON e.enumtypid = t.oid JOIN pg_namespace n ON n.oid = t.typnamespace
       WHERE n.nspname = $1 GROUP BY t.typname ORDER BY t.typname`,
      [esquema],
    );
    assert.deepEqual(filas, [
      { tipo: 'EstadoArticulo', valores: 'Activo,Inactivo' },
      { tipo: 'EstadoConsultaIA', valores: 'Pendiente,Respondida,Sin resultados,Error' },
      { tipo: 'EstadoIncidente', valores: 'Abierto,En progreso,Resuelto,Cerrado' },
      { tipo: 'PrioridadIncidente', valores: 'Baja,Media,Alta,Critica' },
    ]);
  });

  it('crea las siete llaves foraneas con sus politicas de borrado', async () => {
    const filas = await consultar(
      `SELECT conname, confdeltype FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace
       WHERE n.nspname = $1 AND contype = 'f' ORDER BY conname`,
      [esquema],
    );
    assert.equal(filas.length, 7);
    const politicas = Object.fromEntries(filas.map((fila) => [fila.conname, fila.confdeltype]));
    assert.equal(politicas.Incidente_idCategoria_fkey, 'r');
    assert.equal(politicas.ConsultaIA_idIncidente_fkey, 'c');
    assert.equal(politicas.FuenteRespuesta_idArticulo_fkey, 'r');
  });

  it('rechaza un incidente con categoria inexistente', async () => {
    await consultar(`INSERT INTO "Usuario" ("nombre","correo","area") VALUES ('A','a@a.com','X')`);
    const error = await intentarSentencia(
      `INSERT INTO "Incidente" ("titulo","descripcion","idCategoria","prioridad","idUsuarioResponsable")
       VALUES ('t','d',999,'Alta',(SELECT MAX("id") FROM "Usuario"))`,
    );
    assert.equal(error?.code, '23503');
  });

  it('rechaza calificaciones fuera de 1 a 5 y similitudes fuera de 0 a 1', async () => {
    await consultar(`INSERT INTO "Categoria" ("nombre") VALUES ('Prueba')`);
    await consultar(
      `INSERT INTO "Incidente" ("titulo","descripcion","idCategoria","prioridad","idUsuarioResponsable")
       VALUES ('t','d',(SELECT MAX("id") FROM "Categoria"),'Alta',(SELECT MAX("id") FROM "Usuario"))`,
    );
    await consultar(`INSERT INTO "ConsultaIA" ("idIncidente","pregunta") VALUES ((SELECT MAX("id") FROM "Incidente"),'p')`);
    await consultar(`INSERT INTO "RespuestaIA" ("idConsulta","respuesta") VALUES ((SELECT MAX("id") FROM "ConsultaIA"),'r')`);
    await consultar(
      `INSERT INTO "ArticuloConocimiento" ("titulo","problema","sintomas","causa","solucion") VALUES ('t','p','s','c','s')`,
    );
    const puntuacionCero = await intentarSentencia(
      `INSERT INTO "Calificacion" ("idRespuesta","puntuacion") VALUES ((SELECT MAX("id") FROM "RespuestaIA"),0)`,
    );
    const puntuacionSeis = await intentarSentencia(
      `INSERT INTO "Calificacion" ("idRespuesta","puntuacion") VALUES ((SELECT MAX("id") FROM "RespuestaIA"),6)`,
    );
    const similitudAlta = await intentarSentencia(
      `INSERT INTO "FuenteRespuesta" ("idRespuesta","idArticulo","similitud")
       VALUES ((SELECT MAX("id") FROM "RespuestaIA"),(SELECT MAX("id") FROM "ArticuloConocimiento"),1.5)`,
    );
    assert.equal(puntuacionCero?.code, '23514');
    assert.equal(puntuacionSeis?.code, '23514');
    assert.equal(similitudAlta?.code, '23514');
  });

  it('rechaza una fecha de cierre anterior a la de creacion', async () => {
    const error = await intentarSentencia(
      `INSERT INTO "Incidente" ("titulo","descripcion","idCategoria","prioridad","idUsuarioResponsable","fechaCreacion","fechaCierre")
       VALUES ('t','d',(SELECT MAX("id") FROM "Categoria"),'Alta',(SELECT MAX("id") FROM "Usuario"),'2026-01-02','2026-01-01')`,
    );
    assert.equal(error?.code, '23514');
  });

  it('detecta una migracion aplicada cuyo contenido cambio', async () => {
    const carpetaModificada = path.join(carpetaTemporal, 'modificada');
    await cp(carpetaMigraciones, carpetaModificada, { recursive: true });
    const archivo = path.join(carpetaModificada, '001_crearTiposEnumerados.sql');
    await writeFile(archivo, `${await readFile(archivo, 'utf8')}\nSELECT 1;\n`);
    await assert.rejects(
      aplicarMigraciones({ urlBaseDatos, esquema, carpetaMigraciones: carpetaModificada }),
      /ya se aplico y su contenido cambio/,
    );
    const estados = await consultarEstadoMigraciones({ urlBaseDatos, esquema, carpetaMigraciones: carpetaModificada });
    assert.equal(estados[0].estado, 'Modificada');
  });

  it('una migracion con error se revierte completa y no queda registrada', async () => {
    const carpetaConError = path.join(carpetaTemporal, 'conError');
    await cp(carpetaMigraciones, carpetaConError, { recursive: true });
    await writeFile(
      path.join(carpetaConError, '006_conError.sql'),
      'CREATE TABLE "TablaTemporalDePrueba" ("id" INTEGER);\nSELECT * FROM "TablaQueNoExiste";\n',
    );
    await assert.rejects(
      aplicarMigraciones({ urlBaseDatos, esquema, carpetaMigraciones: carpetaConError }),
      /Fallo la migracion 006_conError.sql/,
    );
    const tabla = await consultar(`SELECT to_regclass('"TablaTemporalDePrueba"') AS tabla`);
    assert.equal(tabla[0].tabla, null);
    const registradas = await consultar(`SELECT COUNT(*)::int AS total FROM "RegistroMigraciones"`);
    assert.equal(registradas[0].total, 5);
  });

  it('carga los datos iniciales y se puede repetir sin duplicar', async () => {
    const archivos = ['datosCatalogos.sql', 'datosArticulosConocimiento.sql', 'datosIncidentesHistoricos.sql'].map((nombre) =>
      path.join(carpetaRaiz, 'seeds', nombre),
    );
    const { cliente } = await abrirConexion({ urlBaseDatos, esquema });
    await cliente.query('TRUNCATE "Incidente", "Usuario", "Categoria", "ArticuloConocimiento", "ConsultaIA", "RespuestaIA", "FuenteRespuesta", "Calificacion" RESTART IDENTITY CASCADE');
    await cliente.end();
    await ejecutarArchivosSql({ urlBaseDatos, esquema, rutasArchivos: archivos });
    await ejecutarArchivosSql({ urlBaseDatos, esquema, rutasArchivos: archivos });
    const [conteos] = await consultar(
      `SELECT (SELECT COUNT(*) FROM "Categoria")::int AS categorias, (SELECT COUNT(*) FROM "Usuario")::int AS usuarios,
              (SELECT COUNT(*) FROM "ArticuloConocimiento")::int AS articulos, (SELECT COUNT(*) FROM "Incidente")::int AS incidentes`,
    );
    assert.deepEqual(conteos, { categorias: 5, usuarios: 10, articulos: 25, incidentes: 150 });
  });

  it('los incidentes historicos son variados y coherentes', async () => {
    const [resumen] = await consultar(
      `SELECT COUNT(DISTINCT "idCategoria")::int AS categorias, COUNT(DISTINCT "prioridad")::int AS prioridades,
              COUNT(DISTINCT "estado")::int AS estados, COUNT(DISTINCT "idUsuarioResponsable")::int AS usuarios,
              COUNT(*) FILTER (WHERE "estado" IN ('Resuelto','Cerrado') AND "fechaCierre" > "fechaCreacion")::int AS "cerradosValidos",
              COUNT(*) FILTER (WHERE "estado" IN ('Resuelto','Cerrado'))::int AS cerrados,
              COUNT(*) FILTER (WHERE "estado" IN ('Abierto','En progreso') AND "fechaCierre" IS NOT NULL)::int AS "abiertosConCierre",
              COUNT(*) FILTER (WHERE "fechaCreacion" > LOCALTIMESTAMP)::int AS "enElFuturo"
       FROM "Incidente"`,
    );
    assert.equal(resumen.categorias, 5);
    assert.equal(resumen.prioridades, 4);
    assert.equal(resumen.estados, 4);
    assert.equal(resumen.usuarios, 10);
    assert.equal(resumen.cerradosValidos, resumen.cerrados);
    assert.ok(resumen.cerrados > 0);
    assert.equal(resumen.abiertosConCierre, 0);
    assert.equal(resumen.enElFuturo, 0);
  });

  it('el script de verificacion de articulos termina bien con los datos cargados', async () => {
    const [resultado] = await ejecutarArchivosSql({
      urlBaseDatos,
      esquema,
      rutasArchivos: [path.join(carpetaRaiz, 'verificacion', 'verificarArticulosConocimiento.sql')],
    });
    assert.equal(resultado.filas.length, 5);
  });
});
