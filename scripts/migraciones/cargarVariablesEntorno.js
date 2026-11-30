import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const carpetaRaizRepositorio = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function extraerRutaEntorno(argumentos) {
  const posicion = argumentos.indexOf('--env');
  if (posicion === -1) return null;
  const ruta = argumentos[posicion + 1];
  if (!ruta) throw new Error('Falta la ruta despues de --env');
  return path.resolve(ruta);
}

export function cargarVariablesEntorno(argumentos = process.argv.slice(2)) {
  const rutaIndicada = extraerRutaEntorno(argumentos);
  const rutaPorDefecto = path.join(carpetaRaizRepositorio, '.env');
  const rutaEntorno = rutaIndicada ?? (existsSync(rutaPorDefecto) ? rutaPorDefecto : null);
  if (rutaIndicada && !existsSync(rutaIndicada)) {
    throw new Error(`No existe el archivo de entorno ${rutaIndicada}`);
  }
  if (rutaEntorno) process.loadEnvFile(rutaEntorno);
  return { urlBaseDatos: process.env.DATABASE_URL ?? '', carpetaRaizRepositorio };
}
