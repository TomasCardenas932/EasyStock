'use strict';

const { reconstruirTabla } = require('../utils/tablas');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Venta de cada movimiento de compra, para ver sus articulos desde la pantalla
  // de Movimientos. Sin clave foranea, como cliente_id en ventas. Las ventas
  // anteriores conservan sus movimientos, uno por articulo, sin este dato.
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('movimientos', 'venta_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  // La tabla se rearma sin la columna (removeColumn pierde el AUTOINCREMENT
  // del id), con el indice del identificador.
  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction((transaction) =>
      reconstruirTabla(
        queryInterface,
        'movimientos',
        {
          id: { type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true },
          fecha: { type: Sequelize.DATE, allowNull: false },
          tipo: { type: Sequelize.STRING, allowNull: false },
          entidad: { type: Sequelize.STRING, allowNull: false },
          detalle: { type: Sequelize.STRING, allowNull: false },
          identificador: { type: Sequelize.STRING, allowNull: false },
          cantidad: { type: Sequelize.INTEGER, allowNull: true },
          referencia: { type: Sequelize.STRING, allowNull: true },
          usuario_id: { type: Sequelize.INTEGER, allowNull: true },
          usuario_nombre: { type: Sequelize.STRING, allowNull: true },
        },
        {
          indices: [{ fields: ['identificador'], unique: true, name: 'movimientos_identificador_unico' }],
          transaction,
        }
      )
    );
  },
};
