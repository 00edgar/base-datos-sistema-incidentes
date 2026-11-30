import { readFile } from 'node:fs/promises';
import { abrirConexion } from './conexionBaseDatos.js';

export async function ejecutarArchivosSql({ urlBaseDatos, esquema, rutasArchivos }) {
  const { cliente } = await abrirConexion({ urlBaseDatos, esquema });
  const resultados = [];
  try {
    for (const rutaArchivo of rutasArchivos) {
      const contenidoSql = (await readFile(rutaArchivo, 'utf8')).replace(/^﻿/, '');
      try {
        await cliente.query('BEGIN');
        const resultado = await cliente.query(contenidoSql);
        await cliente.query('COMMIT');
        const ultimaConsulta = Array.isArray(resultado) ? resultado[resultado.length - 1] : resultado;
        resultados.push({ rutaArchivo, filas: ultimaConsulta?.rows ?? [] });
      } catch (error) {
        await cliente.query('ROLLBACK');
        throw new Error(`Fallo ${rutaArchivo}: ${error.message}`);
      }
    }
    return resultados;
  } finally {
    await cliente.end();
  }
}
