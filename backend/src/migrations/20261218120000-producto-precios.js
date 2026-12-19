'use strict';

const COLUMNAS = ['precio_publico_2', 'precio_publico_3', 'precio_publico_4'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Hasta cuatro precios al publico por articulo, los tres nuevos opcionales.
  // El primero sigue en precio_publico: es el que usan las ventas y el que
  // decide si un articulo esta sin precio.
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const columna of COLUMNAS) {
        await queryInterface.addColumn(
          'productos',
          columna,
          { type: Sequelize.INTEGER, allowNull: true },
          { transaction }
        );
      }
    });
  },

  // DROP COLUMN de SQLite, como en proveedor-contacto: las columnas no tienen
  // indices ni claves y la tabla no se rearma.
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const columna of COLUMNAS) {
        await queryInterface.sequelize.query(`ALTER TABLE productos DROP COLUMN ${columna}`, {
          transaction,
        });
      }
    });
  },
};
