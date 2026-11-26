// Version de escritorio de EasyStock: una ventana de Electron con la misma
// interfaz de React, y el backend de Express corriendo dentro del programa.
// La base y el secreto de las sesiones quedan en la carpeta del usuario
// (%APPDATA%\EasyStock), fuera de la carpeta de instalacion: se conservan al
// actualizar o desinstalar el programa.
const fs = require('fs');
const path = require('path');
const { randomBytes } = require('crypto');
const { app, BrowserWindow, Menu, clipboard, dialog, shell } = require('electron');

// Puerto fijo: la direccion de la ventana es siempre la misma, y con ella lo
// que guarda el navegador (el tema elegido). Distinto del 3001 del backend de
// desarrollo, para poder tener los dos abiertos.
const HOST = '127.0.0.1';
const PUERTO = 47321;
const DIRECCION = `http://${HOST}:${PUERTO}`;

// El codigo del backend y el build de Vite (scripts/preparar.js), tal como
// estan en el repositorio: en el instalador van sin sus node_modules, y el
// backend usa los de la raiz.
const BACKEND = path.join(__dirname, 'backend', 'src');
const FRONTEND = path.join(__dirname, 'frontend', 'dist');

// Solo el usuario administrador y el rol empleado: los proveedores y
// articulos de ejemplo son para desarrollo.
const SEEDER_ADMIN = '20261022140000-admin-inicial.js';
const SEEDERS = [SEEDER_ADMIN, '20261026130000-rol-empleado.js'];

let ventana = null;
let servidor = null;
let sequelize = null;

// Se define antes de cargar el backend: config/carpetas.js y models/ leen las
// variables al cargarse. EASYSTOCK_DATOS ya definida elige otra carpeta (por
// ejemplo, para probar sin tocar la base real).
const prepararEntorno = () => {
  process.env.NODE_ENV = 'production';
  process.env.EASYSTOCK_DATOS ??= app.getPath('userData');
  process.env.EASYSTOCK_FRONTEND = FRONTEND;
  fs.mkdirSync(process.env.EASYSTOCK_DATOS, { recursive: true });
};

// Migraciones y seeders que faltan. La primera vez crea la base y el usuario
// administrador: la contrasena se genera al azar (o sale de ADMIN_CONTRASENA)
// y se devuelve para mostrarla una sola vez. Devuelve null si el
// administrador ya existia.
const prepararBase = async () => {
  const { migrar, sembrar } = require(path.join(BACKEND, 'utils', 'migraciones'));
  const contrasena = process.env.ADMIN_CONTRASENA ?? randomBytes(9).toString('base64url');

  await migrar();
  process.env.ADMIN_CONTRASENA = contrasena;
  const sembrados = await sembrar(SEEDERS);
  delete process.env.ADMIN_CONTRASENA;

  return sembrados.includes(SEEDER_ADMIN) ? contrasena : null;
};

const mostrarAdministrador = async (contrasena) => {
  const { email } = require(path.join(BACKEND, 'seeders', SEEDER_ADMIN));
  const { response } = await dialog.showMessageBox(ventana, {
    type: 'info',
    title: 'EasyStock',
    message: 'Usuario administrador creado',
    detail:
      `Email: ${email}\nContrasena: ${contrasena}\n\n` +
      'Anotala: no se vuelve a mostrar. Se cambia desde la pantalla de Usuarios.',
    buttons: ['Copiar contrasena', 'Cerrar'],
    defaultId: 0,
    noLink: true,
  });
  if (response === 0) clipboard.writeText(contrasena);
};

// Los enlaces a otros sitios se abren en el navegador del sistema, nunca
// dentro de la ventana del programa.
const abrirAfuera = (url) => {
  if (/^https?:\/\//.test(url)) shell.openExternal(url);
};

// Se muestra cuando termina de cargar la interfaz, para no ver la ventana en
// blanco.
const crearVentana = async () => {
  ventana = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: 'EasyStock',
    icon: path.join(__dirname, 'recursos', 'icono.png'),
    show: false,
  });

  ventana.webContents.setWindowOpenHandler(({ url }) => {
    abrirAfuera(url);
    return { action: 'deny' };
  });
  ventana.webContents.on('will-navigate', (evento, url) => {
    if (new URL(url).origin === DIRECCION) return;
    evento.preventDefault();
    abrirAfuera(url);
  });

  await ventana.loadURL(DIRECCION);
  ventana.show();
};

const avisarError = (err) => {
  const detalle =
    err.code === 'EADDRINUSE'
      ? `El puerto ${PUERTO} lo esta usando otro programa. Cerralo y volve a abrir EasyStock.`
      : err.stack ?? String(err);
  dialog.showErrorBox('No se pudo iniciar EasyStock', detalle);
  app.quit();
};

const arrancar = async () => {
  // Sin la barra de menu (Archivo, Editar...). En desarrollo queda, con las
  // herramientas para desarrolladores.
  if (app.isPackaged) Menu.setApplicationMenu(null);

  prepararEntorno();
  const contrasena = await prepararBase();

  const { iniciar } = require(path.join(BACKEND, 'server'));
  ({ sequelize } = require(path.join(BACKEND, 'models')));
  servidor = await iniciar({ puerto: PUERTO, host: HOST });

  await crearVentana();
  if (contrasena) await mostrarAdministrador(contrasena);
};

// Un solo EasyStock abierto a la vez: el segundo usaria la misma base y el
// mismo puerto. Abrirlo otra vez trae al frente la ventana que ya esta.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!ventana) return;
    if (ventana.isMinimized()) ventana.restore();
    ventana.focus();
  });

  app.on('window-all-closed', async () => {
    servidor?.close();
    await sequelize?.close();
    app.quit();
  });

  app.whenReady().then(arrancar).catch(avisarError);
}
