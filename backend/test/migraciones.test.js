// Copia de la base antes de migrar (utils/migraciones.js): la version de
// escritorio corre las migraciones pendientes sobre la base del comercio cada
// vez que arranca. node --test corre cada archivo en su propio proceso: la
// configuracion de aca no se mezcla con la de endpoints.test.js.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { test, after } = require('node:test');
const assert = require('node:assert/strict');

// Base en un archivo de una carpeta temporal, como la de escritorio. Se elige
// antes de cargar los modelos.
const DATOS = fs.mkdtempSync(path.join(os.tmpdir(), 'easystock-'));
process.env.NODE_ENV = 'production';
process.env.EASYSTOCK_DATOS = DATOS;
process.env.ADMIN_CONTRASENA = 'demo-tomas';

const { sequelize, Sequelize } = require('../src/models');
const { migrar, sembrar } = require('../src/utils/migraciones');

const MIGRACIONES = path.join(__dirname, '..', 'src', 'migrations');
const ULTIMA = fs
  .readdirSync(MIGRACIONES)
  .filter((archivo) => archivo.endsWith('.js'))
  .sort()
  .at(-1);

const copias = () => fs.readdirSync(DATOS).filter((archivo) => archivo.endsWith('.bak'));

after(async () => {
  await sequelize.close();
  fs.rmSync(DATOS, { recursive: true, force: true });
});

test('Base nueva: migra sin copiar', async () => {
  await migrar();
  assert.deepEqual(copias(), []);
});

test('Base con una migracion pendiente: la copia queda de antes de migrar', async () => {
  // Deshace la ultima migracion para que vuelva a quedar pendiente.
  await require(path.join(MIGRACIONES, ULTIMA)).down(sequelize.getQueryInterface(), Sequelize);
  await sequelize.query('DELETE FROM SequelizeMeta WHERE name = ?', { replacements: [ULTIMA] });

  assert.deepEqual(await migrar(), [ULTIMA]);
  assert.equal(copias().length, 1);

  const copia = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(DATOS, copias()[0]),
    logging: false,
  });
  const [filas] = await copia.query('SELECT name FROM SequelizeMeta WHERE name = ?', {
    replacements: [ULTIMA],
  });
  await copia.close();
  assert.deepEqual(filas, []);
});

test('Sin migraciones pendientes no copia otra vez', async () => {
  assert.deepEqual(await migrar(), []);
  assert.equal(copias().length, 1);
});

test('Base ya sembrada: los permisos nuevos quedan en el rol admin y en ningun otro', async () => {
  await sembrar(['20261022140000-admin-inicial.js', '20261026130000-rol-empleado.js']);

  const queryInterface = sequelize.getQueryInterface();
  for (const archivo of [
    '20261222120000-create-cliente.js',
    '20261227130000-permiso-comprobantes.js',
  ]) {
    const migracion = require(path.join(MIGRACIONES, archivo));
    await migracion.down(queryInterface);
    await migracion.up(queryInterface, Sequelize);
  }

  const [roles] = await sequelize.query(
    `SELECT permisos.nombre AS permiso, roles.nombre FROM roles
     JOIN rol_permisos ON rol_permisos.rol_id = roles.id
     JOIN permisos ON permisos.id = rol_permisos.permiso_id
     WHERE permisos.nombre IN ('Clientes', 'Comprobantes')
     ORDER BY permisos.nombre`
  );
  assert.deepEqual(roles, [
    { permiso: 'Clientes', nombre: 'admin' },
    { permiso: 'Comprobantes', nombre: 'admin' },
  ]);
});
