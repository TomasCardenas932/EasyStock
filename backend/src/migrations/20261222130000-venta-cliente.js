'use strict';

const { reconstruirTabla } = require('../utils/tablas');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Cliente de cada venta, con su nombre al momento de vender. cliente_id no
  // lleva clave foranea, como usuario_id: la venta queda aunque el cliente se de
  // de baja. Las ventas anteriores quedan a nombre del Mostrador (cliente 0).
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.addColumn(
        'ventas',
        'cliente_id',
        { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        { transaction }
      );
      await queryInterface.addColumn(
        'ventas',
        'cliente_nombre',
        { type: Sequelize.STRING, allowNull: false, defaultValue: 'Mostrador' },
        { transaction }
      );
    });
  },

  // La tabla se rearma sin las dos columnas (removeColumn pierde el
  // AUTOINCREMENT del id), como estaba antes de esta migracion.
  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction((transaction) =>
      reconstruirTabla(
        queryInterface,
        'ventas',
        {
          id: { type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true },
          articulos: { type: Sequelize.JSON, allowNull: false },
          fecha: { type: Sequelize.DATE, allowNull: false },
          total: { type: Sequelize.INTEGER, allowNull: false },
          usuario_id: { type: Sequelize.INTEGER, allowNull: true },
          usuario_nombre: { type: Sequelize.STRING, allowNull: true },
        },
        { transaction }
      )
    );
  },
};
