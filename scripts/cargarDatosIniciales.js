import path from 'node:path';
import { ejecutarArchivosSql } from './migraciones/ejecutarArchivosSql.js';
import { cargarVariablesEntorno } from './migraciones/cargarVariablesEntorno.js';

const archivosEnOrden = [
  'seeds/datosCatalogos.sql',
  'seeds/datosArticulosConocimiento.sql',
  'seeds/datosIncidentesHistoricos.sql',
];

try {
  const { urlBaseDatos, carpetaRaizRepositorio } = cargarVariablesEntorno();
  for (const archivo of archivosEnOrden) {
    await ejecutarArchivosSql({ urlBaseDatos, rutasArchivos: [path.join(carpetaRaizRepositorio, archivo)] });
    console.log(`Cargado ${archivo}`);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
