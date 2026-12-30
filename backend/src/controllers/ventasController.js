const { Op } = require('sequelize');
const { sequelize, Venta } = require('../models');

// Las verificaciones corren antes, en middlewares/ventasMiddleware.js:
// req.venta trae las lineas con los datos de la base, las unidades a descontar
// de cada producto, ya chequeadas contra el stock, el cliente y la forma de pago.
const registrarVenta = async (req, res) => {
  const { articulos, unidades, cliente, formaPago } = req.venta;
  // El usuario de la sesion queda en la venta y en sus movimientos.
  const autor = req.sesion.autor();

  // Descuento de stock y alta de la venta van juntos: si algo falla en el
  // medio, no queda stock descontado sin venta ni venta sin descontar.
  const venta = await sequelize.transaction(async (transaction) => {
    // BRD v1.2, regla 6: al confirmar la venta se descuentan las unidades.
    // Otra venta pudo descontar entre la verificacion del middleware y esta
    // transaccion: con el stock que quedo, el modelo rechaza un negativo y no
    // se guarda nada. decrement no valida por su cuenta.
    for (const [producto, cantidad] of unidades) {
      await producto.decrement('stock', { by: cantidad, transaction });
      await producto.reload({ transaction });
      await producto.validate({ fields: ['stock'] });
    }

    const total = articulos.reduce(
      (suma, articulo) => suma + articulo.precio * articulo.cantidad,
      0
    );
    return Venta.create(
      {
        articulos,
        total,
        clienteId: cliente.id,
        clienteNombre: cliente.nombre,
        formaPago,
        usuarioId: autor.id,
        usuarioNombre: autor.nombre,
      },
      { transaction, autor }
    );
  });

  res.status(201).json(venta);
};

// Ventas que devuelve como mucho el listado: las del Mostrador crecen sin parar.
// Las anteriores se encuentran filtrando por fecha. La pantalla usa el mismo
// numero (frontend/src/api/ventas.ts).
const LIMITE = 500;

// Ventas de un cliente, de la mas nueva a la mas vieja. desde y hasta son dias
// en hora local, los dos incluidos: hasta corta al empezar el dia siguiente.
const obtenerVentas = async (req, res) => {
  const { clienteId, desde, hasta } = req.query;
  const fecha = {};
  if (desde) fecha[Op.gte] = new Date(`${desde}T00:00`);
  if (hasta) {
    fecha[Op.lt] = new Date(`${hasta}T00:00`);
    fecha[Op.lt].setDate(fecha[Op.lt].getDate() + 1);
  }

  const ventas = await Venta.findAll({
    where: { clienteId, ...((desde || hasta) && { fecha }) },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: LIMITE,
  });

  res.json(ventas);
};

const obtenerVentaId = async (req, res) => {
  res.json(req.venta);
};

module.exports = {
  obtenerVentas,
  obtenerVentaId,
  registrarVenta,
};
