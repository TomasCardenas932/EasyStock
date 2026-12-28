const { Model } = require('sequelize');

// 'venta' es de las ventas anteriores a 'compra': un movimiento por articulo.
const TIPOS = ['alta', 'baja', 'modificacion', 'venta', 'compra', 'entrada'];
const ENTIDADES = ['producto', 'proveedor', 'categoria', 'cliente', 'venta'];

const INDICE_UNICO = 'movimientos_identificador_unico';

// Los movimientos los generan los hooks de Producto, Proveedor, Categoria,
// Cliente y Venta cada vez que se guarda una de esas operaciones. El unico que se carga a mano es
// la entrada de stock (controllers/movimientosController.js).
module.exports = (sequelize, DataTypes) => {
  class Movimiento extends Model {
    // Guarda un movimiento con su identificador: el tipo, "#" y el numero que
    // le toca dentro de ese tipo (alta#1, alta#2, venta#1...). Los movimientos
    // no se borran, asi que ese numero es la cantidad de movimientos del tipo
    // mas uno. Corre en la transaccion de la operacion que lo genera, que es
    // IMMEDIATE (config/config.js): otra operacion no puede guardar un
    // movimiento entre la cuenta y el alta, y dos no reciben el mismo numero.
    // Una cantidad en 0 (o sin cantidad) se guarda vacia: el movimiento no
    // cambio el stock de ningun articulo. Una compra lleva el numero de su
    // venta (compra#7 es la venta 7). autor es el usuario que hizo la
    // operacion (Usuario#autor); sin autor, como en los seeders, queda vacio.
    static async registrar(
      { tipo, entidad, detalle, cantidad, referencia, ventaId },
      { transaction, autor }
    ) {
      const numero = ventaId ?? (await Movimiento.count({ where: { tipo }, transaction })) + 1;
      return Movimiento.create(
        {
          identificador: `${tipo}#${numero}`,
          tipo,
          entidad,
          detalle,
          cantidad: cantidad || null,
          referencia,
          ventaId: ventaId ?? null,
          usuarioId: autor?.id ?? null,
          usuarioNombre: autor?.nombre ?? null,
        },
        { transaction }
      );
    }
  }

  Movimiento.init(
    {
      identificador: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: {
          name: INDICE_UNICO,
          msg: 'Ya existe un movimiento con ese identificador',
        },
        validate: {
          notNull: { msg: 'El identificador del movimiento es obligatorio' },
          notEmpty: { msg: 'El identificador del movimiento es obligatorio' },
        },
      },
      tipo: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'El tipo de movimiento es obligatorio' },
          isIn: { args: [TIPOS], msg: `El tipo de movimiento debe ser ${TIPOS.join(', ')}` },
        },
      },
      entidad: {
        // Tabla sobre la que se hizo la operacion.
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'La entidad del movimiento es obligatoria' },
          isIn: { args: [ENTIDADES], msg: `La entidad debe ser ${ENTIDADES.join(', ')}` },
        },
      },
      detalle: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
          notNull: { msg: 'El detalle del movimiento es obligatorio' },
          notEmpty: { msg: 'El detalle del movimiento es obligatorio' },
        },
      },
      cantidad: {
        // Unidades de stock que sumo (positivo) o resto (negativo). Vacio si
        // no cambio el stock de ningun articulo.
        type: DataTypes.INTEGER,
        allowNull: true,
        validate: {
          isInt: { msg: 'La cantidad del movimiento debe ser un numero entero' },
        },
      },
      referencia: {
        // Factura o remito de una entrada de stock. Opcional, y vacio en los
        // demas movimientos.
        type: DataTypes.STRING,
        allowNull: true,
      },
      ventaId: {
        // Venta de una compra, y vacio en los demas movimientos. Sin clave
        // foranea, como usuarioId.
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      usuarioId: {
        // Usuario que hizo la operacion (BRD, CB-07). Sin clave foranea: el
        // movimiento queda aunque el usuario se de de baja.
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      usuarioNombre: {
        // Nombre y apellido del usuario al momento de la operacion.
        type: DataTypes.STRING,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Movimiento',
      tableName: 'movimientos',
      underscored: true,
      // La fecha es la de alta del registro, igual que en las ventas. Un
      // movimiento no se edita, asi que no lleva updated_at.
      createdAt: 'fecha',
      updatedAt: false,
    }
  );

  return Movimiento;
};
