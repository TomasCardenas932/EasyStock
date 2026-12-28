'use strict';

const { leerFilas } = require('../utils/tablas');

const PERMISO = 'Comprobantes';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // Permiso de la pantalla de comprobantes de cada cliente, que se le asigna al
  // rol admin. En una base nueva todavia no hay roles: el permiso lo carga
  // despues el seeder admin-inicial, con los demas.
  async up(queryInterface) {
    await queryInterface.sequelize.transaction(async (transaction) => {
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
    await queryInterface.bulkDelete('permisos', { nombre: PERMISO });
  },
};
