'use strict';

const { leerFilas } = require('../utils/tablas');

const INDICE_UNICO = 'clientes_codigo_unico';
const PERMISO = 'Clientes';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Clientes y el permiso de su pantalla, que se le asigna al rol admin. En una
  // base nueva todavia no hay roles: el permiso lo carga despues el seeder
  // admin-inicial, con los demas.
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.createTable(
        'clientes',
        {
          id: { type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true },
          codigo: { type: Sequelize.STRING, allowNull: false },
          nombre: { type: Sequelize.STRING, allowNull: false },
          telefono: { type: Sequelize.STRING, allowNull: true },
          direccion: { type: Sequelize.STRING, allowNull: true },
          created_at: { type: Sequelize.DATE, allowNull: false },
          updated_at: { type: Sequelize.DATE, allowNull: false },
        },
        { transaction }
      );
      await queryInterface.addIndex('clientes', {
        fields: ['codigo'],
        unique: true,
        name: INDICE_UNICO,
        transaction,
      });

      const roles = await leerFilas(queryInterface, 'roles', {
        attributes: ['id', 'nombre'],
        transaction,
      });
      if (roles.length === 0) return;

      const now = new Date();
      const fechas = { created_at: now, updated_at: now };
      await queryInterface.bulkInsert('permisos', [{ nombre: PERMISO, ...fechas }], {
        transaction,
      });

      const admin = roles.find((rol) => rol.nombre === 'admin');
      if (!admin) return;

      const [permiso] = await leerFilas(queryInterface, 'permisos', {
        where: { nombre: PERMISO },
        attributes: ['id'],
        transaction,
      });
      await queryInterface.bulkInsert(
        'rol_permisos',
        [{ rol_id: admin.id, permiso_id: permiso.id, ...fechas }],
        { transaction }
      );
    });
  },

  // La clave foranea de rol_permisos (ON DELETE CASCADE) les quita el permiso a
  // los roles que lo tenian.
  async down(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
      await queryInterface.bulkDelete('permisos', { nombre: PERMISO }, { transaction });
      await queryInterface.dropTable('clientes', { transaction });
    });
  },
};
