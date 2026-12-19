'use strict';

const { leerFilas } = require('../utils/tablas');
const { precioDe, porcentajeDe } = require('../utils/precios');

// Sufijo de las columnas de cada uno de los cuatro precios.
const SUFIJOS = ['', '_2', '_3', '_4'];

// Reemplaza las cuatro columnas de origen por las de destino, calculadas para
// cada articulo a partir de su costo. DROP COLUMN de SQLite, como en
// proveedor-contacto: las columnas no tienen indices ni claves y la tabla no se
// rearma.
const reemplazar = (queryInterface, origen, destino, type, calcular) =>
  queryInterface.sequelize.transaction(async (transaction) => {
    for (const sufijo of SUFIJOS) {
      await queryInterface.addColumn(
        'productos',
        destino + sufijo,
        { type, allowNull: true },
        { transaction }
      );
    }
    for (const fila of await leerFilas(queryInterface, 'productos', { transaction })) {
      const valores = SUFIJOS.map((s) => [destino + s, calcular(fila.costo, fila[origen + s])]);
      await queryInterface.bulkUpdate(
        'productos',
        Object.fromEntries(valores),
        { id: fila.id },
        { transaction }
      );
    }
    for (const sufijo of SUFIJOS) {
      await queryInterface.sequelize.query(`ALTER TABLE productos DROP COLUMN ${origen + sufijo}`, {
        transaction,
      });
    }
  });

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // De cada precio al publico se guarda el porcentaje que le suma al costo, y
  // el precio se calcula (utils/precios.js). Los precios ya cargados pasan al
  // porcentaje que da ese mismo precio. Con costo 0 no hay porcentaje posible:
  // esos articulos quedan sin precio y el Dashboard los avisa.
  up: (queryInterface, Sequelize) =>
    reemplazar(queryInterface, 'precio_publico', 'porcentaje_publico', Sequelize.FLOAT, porcentajeDe),

  down: (queryInterface, Sequelize) =>
    reemplazar(queryInterface, 'porcentaje_publico', 'precio_publico', Sequelize.INTEGER, precioDe),
};
