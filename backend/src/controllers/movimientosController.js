const { Op, fn, col, where } = require('sequelize');
const { sequelize, Movimiento } = require('../models');
const { empiezaCon } = require('../utils/busqueda');

// "#" y numero del identificador (alta#12 -> #12), para buscar por numero.
const NUMERO = fn('substr', col('identificador'), fn('instr', col('identificador'), '#'));

// Fecha en hora local, con el formato de la pantalla, para buscar por fecha o
// por su comienzo (25/10).
const FECHA = fn('strftime', '%d/%m/%Y', col('fecha'), 'localtime');

// Movimientos que devuelve como mucho el listado: cada operacion suma al menos
// uno y la tabla crece sin parar. Los anteriores se encuentran buscando por
// fecha. La pantalla usa el mismo numero (frontend/src/api/movimientos.ts).
const LIMITE = 500;

// El id desempata movimientos guardados en el mismo instante (los articulos de
// un mismo pedido).
const obtenerMovimientos = async (req, res) => {
  const { buscar } = req.query;
  const movimientos = await Movimiento.findAll({
    where: { [Op.or]: [where(NUMERO, buscar), empiezaCon(FECHA, buscar)] },
    order: [
      ['fecha', 'DESC'],
      ['id', 'DESC'],
    ],
    limit: LIMITE,
  });

  res.json(movimientos);
};

// FRD, regla 7: la entrada suma la cantidad al stock del articulo y queda en
// Movimientos (CA-2). Las dos cosas van en la transaccion de la operacion: si
// falla una, no queda ninguna, y el movimiento lleva el usuario de la sesion
// (autor). increment no corre los hooks de Producto, asi que no se registra
// ademas una modificacion. Deja en producto el stock que quedo.
async function sumarStock(producto, { cantidad, referencia }, { transaction, autor }) {
  await producto.increment('stock', { by: cantidad, transaction });
  await producto.reload({ transaction });
  return Movimiento.registrar(
    {
      tipo: 'entrada',
      entidad: 'producto',
      detalle: `${producto.codigo} - ${producto.nombre}`,
      cantidad,
      referencia,
    },
    { transaction, autor }
  );
}

// Responde con el stock que quedo, para que la pantalla muestre de cuanto a
// cuanto paso.
const registrarEntrada = async (req, res) => {
  const { producto } = req;
  const movimiento = await sequelize.transaction((transaction) =>
    sumarStock(producto, req.body, { transaction, autor: req.sesion.autor() })
  );
  res.status(201).json({ movimiento, producto });
};

// Pedido desde Excel: cada articulo toma el costo nuevo, que queda en
// Movimientos como modificacion si cambio, y suma las unidades como una
// entrada. Entran todos o ninguno, asi el archivo corregido se puede volver a
// cargar entero.
const registrarPedido = async (req, res) => {
  const { productos } = req.body;
  await sequelize.transaction(async (transaction) => {
    const opciones = { transaction, autor: req.sesion.autor() };
    for (const [posicion, { cantidad, costo }] of productos.entries()) {
      const producto = req.productos[posicion];
      await producto.update({ costo }, opciones);
      await sumarStock(producto, { cantidad, referencia: null }, opciones);
    }
  });
  res.status(201).json({ actualizados: productos.length });
};

module.exports = {
  obtenerMovimientos,
  registrarEntrada,
  registrarPedido,
};
