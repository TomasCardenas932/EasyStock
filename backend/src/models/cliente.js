const { Model } = require('sequelize');

const INDICE_UNICO = 'clientes_codigo_unico';

module.exports = (sequelize, DataTypes) => {
  class Cliente extends Model {}

  Cliente.init(
    {
      codigo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          name: INDICE_UNICO,
          msg: 'Ya existe un cliente con ese codigo',
        },
        validate: {
          notNull: { msg: 'El codigo es obligatorio' },
          notEmpty: { msg: 'El codigo es obligatorio' },
        },
      },
      // Nombre completo.
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'El nombre es obligatorio' },
          notEmpty: { msg: 'El nombre es obligatorio' },
        },
      },
      telefono: DataTypes.STRING,
      direccion: DataTypes.STRING,
    },
    {
      sequelize,
      modelName: 'Cliente',
      tableName: 'clientes',
      underscored: true,
      // Cada alta, modificacion o baja queda en el registro de movimientos,
      // con la transaccion de la operacion, como en Proveedor.
      hooks: {
        afterCreate: (cliente, opciones) => registrar('alta', cliente, opciones),
        afterUpdate: (cliente, opciones) => registrar('modificacion', cliente, opciones),
        afterDestroy: (cliente, opciones) => registrar('baja', cliente, opciones),
      },
    }
  );

  function registrar(tipo, cliente, { transaction, autor }) {
    return sequelize.models.Movimiento.registrar(
      { tipo, entidad: 'cliente', detalle: `${cliente.codigo} - ${cliente.nombre}` },
      { transaction, autor }
    );
  }

  return Cliente;
};
