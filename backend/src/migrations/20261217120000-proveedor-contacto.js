'use strict';

const COLUMNAS = ['contacto', 'direccion', 'pagina_web', 'email'];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Datos de contacto del proveedor, todos opcionales: los proveedores cargados
  // antes quedan sin ellos.
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const columna of COLUMNAS) {
        await queryInterface.addColumn(
          'proveedores',
          columna,
          { type: Sequelize.STRING, allowNull: true },
          { transaction }
        );
      }
    });
  },

  // DROP COLUMN de SQLite (desde 3.35) y no removeColumn ni reconstruirTabla:
  // esos rearman la tabla, y borrar la original aplicaria el ON DELETE RESTRICT
  // de los articulos que apuntan a sus proveedores. Las columnas no tienen
  // indices ni claves, asi que SQLite las quita sin rearmar nada.
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      for (const columna of COLUMNAS) {
        await queryInterface.sequelize.query(`ALTER TABLE proveedores DROP COLUMN ${columna}`, {
          transaction,
        });
      }
    });
  },
};
