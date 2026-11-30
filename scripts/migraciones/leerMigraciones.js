import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const patronNombreMigracion = /^(\d{3,})_([A-Za-z][A-Za-z0-9]*)\.sql$/;

export function calcularChecksum(contenidoSql) {
  return createHash('sha256').update(contenidoSql).digest('hex');
}

export async function leerMigraciones(carpetaMigraciones) {
  const nombresArchivo = (await readdir(carpetaMigraciones)).filter((nombre) => nombre.endsWith('.sql'));
  const migraciones = [];
  for (const nombreArchivo of nombresArchivo) {
    const coincidencia = patronNombreMigracion.exec(nombreArchivo);
    if (!coincidencia) {
      throw new Error(`El archivo ${nombreArchivo} no cumple el formato NNN_nombreEnCamelCase.sql`);
    }
    const contenidoLeido = await readFile(path.join(carpetaMigraciones, nombreArchivo), 'utf8');
    const contenidoSql = contenidoLeido.replace(/^﻿/, '');
    migraciones.push({
      version: coincidencia[1],
      numeroVersion: Number(coincidencia[1]),
      nombre: coincidencia[2],
      nombreArchivo,
      contenidoSql,
      checksum: calcularChecksum(contenidoSql),
    });
  }
  migraciones.sort((primera, segunda) => primera.numeroVersion - segunda.numeroVersion);
  const versionesVistas = new Set();
  for (const migracion of migraciones) {
    if (versionesVistas.has(migracion.numeroVersion)) {
      throw new Error(`La version ${migracion.version} esta repetida en la carpeta de migraciones`);
    }
    versionesVistas.add(migracion.numeroVersion);
  }
  return migraciones;
}
