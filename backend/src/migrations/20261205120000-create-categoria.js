'use strict';

const INDICE_UNICO = 'categorias_nombre_unico';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Categoria de los articulos: solo un nombre, que no se repite.
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'categorias',
        {
          id: { type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true },
          nombre: { type: Sequelize.STRING, allowNull: false },
          created_at: { type: Sequelize.DATE, allowNull: false },
          updated_at: { type: Sequelize.DATE, allowNull: false },
        },
        { transaction }
      );
      await queryInterface.addIndex('categorias', {
        fields: ['nombre'],
        unique: true,
        name: INDICE_UNICO,
        transaction,
      });
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('categorias');
  },
};
