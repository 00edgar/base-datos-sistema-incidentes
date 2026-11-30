import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { separarEsquemaDeUrl, validarNombreEsquema } from '../scripts/migraciones/conexionBaseDatos.js';
import { calcularChecksum, leerMigraciones } from '../scripts/migraciones/leerMigraciones.js';

describe('leerMigraciones', () => {
  let carpetaTemporal;

  before(async () => {
    carpetaTemporal = await mkdtemp(path.join(os.tmpdir(), 'migracionesPrueba-'));
  });

  after(async () => {
    await rm(carpetaTemporal, { recursive: true, force: true });
  });

  async function prepararCarpeta(archivos) {
    const carpeta = await mkdtemp(path.join(carpetaTemporal, 'caso-'));
    for (const [nombre, contenido] of Object.entries(archivos)) {
      await writeFile(path.join(carpeta, nombre), contenido);
    }
    return carpeta;
  }

  it('ordena por numero de version y calcula el checksum del contenido', async () => {
    const carpeta = await prepararCarpeta({
      '010_segunda.sql': 'SELECT 2;',
      '002_primera.sql': 'SELECT 1;',
    });
    const migraciones = await leerMigraciones(carpeta);
    assert.deepEqual(migraciones.map((migracion) => migracion.nombreArchivo), ['002_primera.sql', '010_segunda.sql']);
    assert.equal(migraciones[0].checksum, calcularChecksum('SELECT 1;'));
    assert.equal(migraciones[0].version, '002');
    assert.equal(migraciones[0].nombre, 'primera');
  });

  it('ignora la marca de orden de bytes al calcular el checksum', async () => {
    const carpeta = await prepararCarpeta({ '001_conMarca.sql': '﻿SELECT 1;' });
    const [migracion] = await leerMigraciones(carpeta);
    assert.equal(migracion.contenidoSql, 'SELECT 1;');
    assert.equal(migracion.checksum, calcularChecksum('SELECT 1;'));
  });

  it('rechaza archivos con un nombre que no cumple el formato', async () => {
    const carpeta = await prepararCarpeta({ 'crear_tablas.sql': 'SELECT 1;' });
    await assert.rejects(leerMigraciones(carpeta), /no cumple el formato/);
  });

  it('rechaza versiones repetidas', async () => {
    const carpeta = await prepararCarpeta({ '001_uno.sql': 'SELECT 1;', '001_dos.sql': 'SELECT 2;' });
    await assert.rejects(leerMigraciones(carpeta), /repetida/);
  });

  it('ignora archivos que no son sql', async () => {
    const carpeta = await prepararCarpeta({ '001_uno.sql': 'SELECT 1;', 'notas.txt': 'texto' });
    assert.equal((await leerMigraciones(carpeta)).length, 1);
  });

  it('las migraciones reales del repositorio tienen versiones consecutivas desde 001', async () => {
    const migraciones = await leerMigraciones(path.resolve(import.meta.dirname, '../migraciones'));
    assert.deepEqual(
      migraciones.map((migracion) => migracion.numeroVersion),
      migraciones.map((_, posicion) => posicion + 1),
    );
  });
});

describe('conexionBaseDatos', () => {
  it('separa el parametro schema de la url de conexion', () => {
    const { urlConexion, esquema } = separarEsquemaDeUrl('postgresql://usuario:clave@localhost:5432/incidentes?schema=pruebas');
    assert.equal(esquema, 'pruebas');
    assert.equal(urlConexion.includes('schema'), false);
  });

  it('usa public cuando la url no indica esquema', () => {
    assert.equal(separarEsquemaDeUrl('postgresql://usuario:clave@localhost:5432/incidentes').esquema, 'public');
  });

  it('rechaza nombres de esquema peligrosos', () => {
    assert.throws(() => validarNombreEsquema('x"; DROP SCHEMA public; --'), /no valido/);
    assert.equal(validarNombreEsquema('pruebas_01'), 'pruebas_01');
  });
});
