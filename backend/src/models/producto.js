const { Model } = require('sequelize');
const { precioDe } = require('../utils/precios');

// Un codigo se repite solo entre proveedores distintos. Los productos sin
// proveedor los cubre otro indice, parcial: productos_codigo_sin_proveedor
// (ver la migracion 20261022130000).
const INDICE_UNICO = 'productos_codigo_proveedor';

const enteroNoNegativo = (campo) => ({
  isInt: { msg: `${campo} debe ser un numero entero` },
  min: { args: [0], msg: `${campo} no puede ser negativo` },
});

module.exports = (sequelize, DataTypes) => {
  // Porcentaje que un precio al publico le suma al costo. Negativo si el precio
  // va por debajo del costo.
  const porcentajePublico = (field, etiqueta) => ({
    type: DataTypes.FLOAT,
    allowNull: true,
    field,
    validate: {
      isFloat: { msg: `${etiqueta} debe ser un numero` },
      min: { args: [-100], msg: `${etiqueta} no puede ser menor a -100` },
    },
  });

  // El precio no se guarda: sale del costo y de su porcentaje.
  const precioPublico = (porcentaje) => ({
    type: DataTypes.VIRTUAL(DataTypes.INTEGER, ['costo', porcentaje]),
    get() {
      return precioDe(this.costo, this[porcentaje]);
    },
  });

  class Producto extends Model {
    static associate(models) {
      Producto.belongsTo(models.Proveedor, { foreignKey: 'proveedorId', as: 'proveedor' });
      Producto.belongsTo(models.Categoria, { foreignKey: 'categoriaId', as: 'categoria' });
    }
  }

  Producto.init(
    {
      codigo: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          name: INDICE_UNICO,
          msg: 'Ya existe un producto con ese codigo para ese proveedor',
        },
        validate: {
          notNull: { msg: 'El codigo es obligatorio' },
          notEmpty: { msg: 'El codigo es obligatorio' },
        },
      },
      nombre: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'El nombre es obligatorio' },
          notEmpty: { msg: 'El nombre es obligatorio' },
        },
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
          notNull: { msg: 'El stock es obligatorio' },
          ...enteroNoNegativo('El stock'),
        },
      },
      costo: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
          notNull: { msg: 'El costo es obligatorio' },
          ...enteroNoNegativo('El costo'),
        },
      },
      // Hasta cuatro precios. El primero es el que usan las ventas y el que
      // decide si el articulo esta sin precio.
      porcentajePublico: porcentajePublico('porcentaje_publico', 'El porcentaje 1'),
      porcentajePublico2: porcentajePublico('porcentaje_publico_2', 'El porcentaje 2'),
      porcentajePublico3: porcentajePublico('porcentaje_publico_3', 'El porcentaje 3'),
      porcentajePublico4: porcentajePublico('porcentaje_publico_4', 'El porcentaje 4'),
      precioPublico: precioPublico('porcentajePublico'),
      precioPublico2: precioPublico('porcentajePublico2'),
      precioPublico3: precioPublico('porcentajePublico3'),
      precioPublico4: precioPublico('porcentajePublico4'),
      umbralMinimo: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'umbral_minimo',
        validate: enteroNoNegativo('El umbral minimo'),
      },
      proveedorId: {
        // Clave foranea contra `proveedores`. La asociacion expone el objeto
        // completo bajo `proveedor`.
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'proveedor_id',
        unique: INDICE_UNICO,
        validate: enteroNoNegativo('El proveedor'),
      },
      categoriaId: {
        // Clave foranea contra `categorias`, opcional.
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'categoria_id',
        validate: enteroNoNegativo('La categoria'),
      },
    },
    {
      sequelize,
      modelName: 'Producto',
      tableName: 'productos',
      underscored: true,
      // Cada alta, modificacion o baja queda en el registro de movimientos.
      // Se guarda con la transaccion de la operacion: si una falla, no queda
      // ninguna de las dos. El descuento de stock de una venta no pasa por
      // aca (decrement no corre hooks): lo registra la venta.
      // La cantidad es el stock que suma o resta cada operacion: el inicial en
      // el alta, la diferencia en la modificacion (previous todavia tiene el
      // valor anterior) y el que quedaba en la baja. El usuario que la hizo
      // llega como autor en las opciones de la operacion.
      hooks: {
        afterCreate: (producto, opciones) =>
          registrar('alta', producto, producto.stock, opciones),
        afterUpdate: (producto, opciones) =>
          registrar('modificacion', producto, producto.stock - producto.previous('stock'), opciones),
        afterDestroy: (producto, opciones) =>
          registrar('baja', producto, -producto.stock, opciones),
      },
    }
  );

  function registrar(tipo, producto, cantidad, { transaction, autor }) {
    return sequelize.models.Movimiento.registrar(
      { tipo, entidad: 'producto', detalle: `${producto.codigo} - ${producto.nombre}`, cantidad },
      { transaction, autor }
    );
  }

  return Producto;
};
