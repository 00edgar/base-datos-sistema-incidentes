import path from 'node:path';
import { aplicarMigraciones } from './migraciones/aplicarMigraciones.js';
import { cargarVariablesEntorno } from './migraciones/cargarVariablesEntorno.js';

try {
  const { urlBaseDatos, carpetaRaizRepositorio } = cargarVariablesEntorno();
  const resultado = await aplicarMigraciones({
    urlBaseDatos,
    carpetaMigraciones: path.join(carpetaRaizRepositorio, 'migraciones'),
  });
  resultado.yaAplicadas.forEach((nombre) => console.log(`Ya aplicada  ${nombre}`));
  resultado.aplicadas.forEach((nombre) => console.log(`Aplicada     ${nombre}`));
  console.log(`Migraciones al dia en el esquema ${resultado.esquema}: ${resultado.aplicadas.length} nuevas, ${resultado.yaAplicadas.length} previas.`);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
