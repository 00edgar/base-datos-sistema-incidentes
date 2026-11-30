import path from 'node:path';
import { ejecutarArchivosSql } from './migraciones/ejecutarArchivosSql.js';
import { cargarVariablesEntorno } from './migraciones/cargarVariablesEntorno.js';

try {
  const argumentos = process.argv.slice(2).filter((argumento, posicion, lista) => argumento !== '--env' && lista[posicion - 1] !== '--env');
  if (argumentos.length === 0) throw new Error('Indique al menos un archivo .sql');
  const { urlBaseDatos, carpetaRaizRepositorio } = cargarVariablesEntorno();
  const resultados = await ejecutarArchivosSql({
    urlBaseDatos,
    rutasArchivos: argumentos.map((argumento) => path.resolve(carpetaRaizRepositorio, argumento)),
  });
  for (const { rutaArchivo, filas } of resultados) {
    console.log(`Ejecutado ${path.relative(carpetaRaizRepositorio, rutaArchivo)}`);
    if (filas.length > 0) console.table(filas);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
