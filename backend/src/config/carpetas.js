'use strict';

const path = require('path');

// Carpeta de la base SQLite y del secreto de las sesiones. Por defecto es
// src/database. La version de escritorio la cambia con la variable de entorno
// EASYSTOCK_DATOS (la carpeta del usuario en %APPDATA%): dentro del instalador
// src/ es de solo lectura, y la base no se pierde al actualizar el programa.
const DATOS = process.env.EASYSTOCK_DATOS ?? path.join(__dirname, '..', 'database');

module.exports = {
  enDatos: (archivo) => path.join(DATOS, archivo),

  // Build de Vite que entrega el mismo servidor (version de escritorio). Sin
  // la variable EASYSTOCK_FRONTEND la interfaz la entrega Vite (npm run dev).
  frontend: process.env.EASYSTOCK_FRONTEND,
};
