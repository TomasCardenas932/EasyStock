'use strict';

const fs = require('fs');
const { randomBytes } = require('crypto');
const { enDatos } = require('./carpetas');

// Firma de los tokens de sesion. El secreto sale de la variable de entorno
// SESION_SECRETO; sin ella, de un archivo local que se genera al azar la
// primera vez que arranca el servidor y no se sube al repositorio
// (.gitignore). Ningun secreto queda escrito en el codigo: con uno conocido
// cualquiera podria firmar un token valido. En produccion la variable es
// obligatoria, salvo en la version de escritorio (EASYSTOCK_DATOS): ahi nadie
// define variables, y el archivo queda en la carpeta del usuario de Windows.
// Las pruebas usan uno al azar que dura lo que la corrida.
const ARCHIVO_LOCAL = enDatos('sesion.secreto');

const nuevoSecreto = () => randomBytes(32).toString('hex');

// El archivo se conserva entre reinicios: las sesiones abiertas siguen
// valiendo despues de reiniciar el servidor.
function secretoLocal() {
  if (!fs.existsSync(ARCHIVO_LOCAL)) {
    fs.writeFileSync(ARCHIVO_LOCAL, nuevoSecreto(), { mode: 0o600 });
  }
  return fs.readFileSync(ARCHIVO_LOCAL, 'utf8');
}

function secretoSinVariable() {
  if (process.env.NODE_ENV === 'test') return nuevoSecreto();
  if (process.env.NODE_ENV === 'production' && !process.env.EASYSTOCK_DATOS) return null;
  return secretoLocal();
}

const secreto = process.env.SESION_SECRETO ?? secretoSinVariable();

if (!secreto) {
  throw new Error('Falta la variable de entorno SESION_SECRETO');
}

module.exports = {
  secreto,
  // Un turno de trabajo: despues hay que volver a iniciar sesion.
  duracion: '8h',
};
