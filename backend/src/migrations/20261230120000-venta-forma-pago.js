'use strict';

const { reconstruirTabla } = require('../utils/tablas');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Forma de pago de cada venta (config/formasPago.js). Las anteriores quedan en
  // null: no se sabe como se pagaron.
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('ventas', 'forma_pago', {
      type: Sequelize.STRING,
      allowNull: true,
    });
  },

  // La tabla se rearma sin la columna (removeColumn pierde el AUTOINCREMENT
  // del id), como estaba antes de esta migracion.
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
          cliente_id: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
          cliente_nombre: { type: Sequelize.STRING, allowNull: false, defaultValue: 'Mostrador' },
        },
        { transaction }
      )
    );
  },
};
