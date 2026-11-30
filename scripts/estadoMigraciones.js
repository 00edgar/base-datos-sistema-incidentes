import path from 'node:path';
import { consultarEstadoMigraciones } from './migraciones/aplicarMigraciones.js';
import { cargarVariablesEntorno } from './migraciones/cargarVariablesEntorno.js';

try {
  const { urlBaseDatos, carpetaRaizRepositorio } = cargarVariablesEntorno();
  const estados = await consultarEstadoMigraciones({
    urlBaseDatos,
    carpetaMigraciones: path.join(carpetaRaizRepositorio, 'migraciones'),
  });
  estados.forEach(({ estado, nombreArchivo }) => console.log(`${estado.padEnd(10)} ${nombreArchivo}`));
  if (estados.some(({ estado }) => estado === 'Modificada')) process.exit(1);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
