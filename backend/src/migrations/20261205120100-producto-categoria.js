'use strict';

const { reconstruirTabla } = require('../utils/tablas');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Categoria del articulo, opcional. SET NULL: dar de baja una categoria deja
  // a sus articulos sin categoria, en lugar de frenar la baja como con los
  // proveedores.
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('productos', 'categoria_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: { model: 'categorias', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });
  },

  // SQLite no quita una columna con clave foranea, y removeColumn no conserva
  // los indices unicos ni el ON DELETE del proveedor: la tabla se rearma con la
  // definicion que tenia antes de esta migracion.
  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction((transaction) =>
      reconstruirTabla(
        queryInterface,
        'productos',
        {
          id: { type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true },
          codigo: { type: Sequelize.STRING, allowNull: false },
          nombre: { type: Sequelize.STRING, allowNull: false },
          stock: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
          costo: { type: Sequelize.INTEGER, allowNull: false },
          precio_publico: { type: Sequelize.INTEGER, allowNull: true },
          proveedor_id: {
            type: Sequelize.INTEGER,
            allowNull: true,
            references: { model: 'proveedores', key: 'id' },
            onUpdate: 'CASCADE',
            onDelete: 'RESTRICT',
          },
          created_at: { type: Sequelize.DATE, allowNull: false },
          updated_at: { type: Sequelize.DATE, allowNull: false },
          umbral_minimo: { type: Sequelize.INTEGER, allowNull: true },
        },
        {
          indices: [
            { fields: ['codigo', 'proveedor_id'], unique: true, name: 'productos_codigo_proveedor' },
            {
              fields: ['codigo'],
              unique: true,
              name: 'productos_codigo_sin_proveedor',
              where: { proveedor_id: null },
            },
          ],
          transaction,
        }
      )
    );
  },
};
