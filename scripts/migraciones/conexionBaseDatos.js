import pg from 'pg';

const patronNombreEsquema = /^[A-Za-z_][A-Za-z0-9_]{0,62}$/;

export function separarEsquemaDeUrl(urlBaseDatos) {
  const url = new URL(urlBaseDatos);
  const esquema = url.searchParams.get('schema') || 'public';
  url.searchParams.delete('schema');
  return { urlConexion: url.toString(), esquema };
}

export function validarNombreEsquema(esquema) {
  if (!patronNombreEsquema.test(esquema)) {
    throw new Error(`Nombre de esquema no valido: ${esquema}`);
  }
  return esquema;
}

export async function abrirConexion({ urlBaseDatos, esquema }) {
  if (!urlBaseDatos) {
    throw new Error('Falta DATABASE_URL. Defina la variable de entorno o use --env con la ruta del archivo .env.');
  }
  const separada = separarEsquemaDeUrl(urlBaseDatos);
  const esquemaFinal = validarNombreEsquema(esquema ?? separada.esquema);
  const cliente = new pg.Client({ connectionString: separada.urlConexion });
  await cliente.connect();
  if (esquemaFinal !== 'public') {
    await cliente.query(`CREATE SCHEMA IF NOT EXISTS "${esquemaFinal}"`);
  }
  await cliente.query(`SET search_path TO "${esquemaFinal}"`);
  await cliente.query("SET TIME ZONE 'UTC'");
  return { cliente, esquema: esquemaFinal };
}
