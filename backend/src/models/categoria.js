const { Model } = require('sequelize');

const INDICE_UNICO = 'categorias_nombre_unico';

module.exports = (sequelize, DataTypes) => {
  class Categoria extends Model {
    static associate(models) {
      Categoria.hasMany(models.Producto, { foreignKey: 'categoriaId', as: 'productos' });
    }
  }

  Categoria.init(
    {
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          name: INDICE_UNICO,
          msg: 'Ya existe una categoria con ese nombre',
        },
        validate: {
          notNull: { msg: 'El nombre es obligatorio' },
          notEmpty: { msg: 'El nombre es obligatorio' },
        },
      },
    },
    {
      sequelize,
      modelName: 'Categoria',
      tableName: 'categorias',
      underscored: true,
      // Cada alta, modificacion o baja queda en el registro de movimientos,
      // con la transaccion de la operacion, como en Proveedor. La baja deja a
      // sus articulos sin categoria (ON DELETE SET NULL, en la base): esos
      // cambios no pasan por los hooks de Producto ni quedan en Movimientos.
      hooks: {
        afterCreate: (categoria, opciones) => registrar('alta', categoria, opciones),
        afterUpdate: (categoria, opciones) => registrar('modificacion', categoria, opciones),
        afterDestroy: (categoria, opciones) => registrar('baja', categoria, opciones),
      },
    }
  );

  function registrar(tipo, categoria, { transaction, autor }) {
    return sequelize.models.Movimiento.registrar(
      { tipo, entidad: 'categoria', detalle: categoria.nombre },
      { transaction, autor }
    );
  }

  return Categoria;
};
