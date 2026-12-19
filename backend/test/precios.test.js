// Precio al publico calculado (utils/precios.js) y la migracion que pasa los
// precios guardados a porcentajes: ningun articulo puede cambiar de precio.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';

const { sequelize, Sequelize } = require('../src/models');
const { precioDe, porcentajeDe } = require('../src/utils/precios');
const migracion = require('../src/migrations/20261218130000-producto-porcentajes');

after(() => sequelize.close());

test('El precio es el costo mas el porcentaje, en pesos enteros', () => {
  assert.equal(precioDe(1000, 50), 1500);
  assert.equal(precioDe(150, 15), 173);
  assert.equal(precioDe(1000, 0), 1000);
  assert.equal(precioDe(1000, -10), 900);
  assert.equal(precioDe(1000, null), null);
});

test('El porcentaje de un precio devuelve exactamente ese precio', () => {
  assert.equal(porcentajeDe(1000, 1500), 50);
  for (const costo of [1, 3, 7, 999, 3200, 35000, 1234567, 98765432]) {
    for (const precio of [0, 1, 500, 12345, 54000, 7654321, 123456789]) {
      assert.equal(precioDe(costo, porcentajeDe(costo, precio)), precio, `${costo} y ${precio}`);
    }
  }
  assert.equal(porcentajeDe(1000, null), null);
  assert.equal(porcentajeDe(0, 1500), null);
});

test('La migracion conserva los precios, en los dos sentidos', async () => {
  const queryInterface = sequelize.getQueryInterface();
  const { INTEGER } = Sequelize;
  await queryInterface.createTable('productos', {
    id: { type: INTEGER, primaryKey: true },
    costo: { type: INTEGER, allowNull: false },
    precio_publico: { type: INTEGER, allowNull: true },
    precio_publico_2: { type: INTEGER, allowNull: true },
    precio_publico_3: { type: INTEGER, allowNull: true },
    precio_publico_4: { type: INTEGER, allowNull: true },
  });
  const fila = (id, costo, p1, p2, p3, p4) => ({
    id,
    costo,
    precio_publico: p1,
    precio_publico_2: p2,
    precio_publico_3: p3,
    precio_publico_4: p4,
  });
  const filas = [
    fila(1, 35000, 54001, 51999, 48123, 35000),
    fila(2, 1000, 900, null, 1500, null),
    fila(3, 1000, null, null, null, null),
  ];
  // Con costo 0 no hay porcentaje posible: el articulo queda sin precio.
  await queryInterface.bulkInsert('productos', [...filas, fila(4, 0, 500, null, null, null)]);

  await migracion.up(queryInterface, Sequelize);
  assert.deepEqual(Object.keys(await queryInterface.describeTable('productos')), [
    'id',
    'costo',
    'porcentaje_publico',
    'porcentaje_publico_2',
    'porcentaje_publico_3',
    'porcentaje_publico_4',
  ]);

  await migracion.down(queryInterface, Sequelize);
  const [quedan] = await sequelize.query('SELECT * FROM productos ORDER BY id');
  assert.deepEqual(quedan, [...filas, fila(4, 0, null, null, null, null)]);
});
