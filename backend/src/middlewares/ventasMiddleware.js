const { Cliente, Producto, Venta } = require('../models');
const MOSTRADOR = require('../config/mostrador');
const { CUENTA_CORRIENTE } = require('../config/formasPago');
const ErrorHttp = require('../Excepciones/ErrorHttp');
const { validar } = require('./validar');
const { esquemaId, esquemaBusqueda, esquemaVenta } = require('../schemas/ventasSchema');

const validarId = validar({ params: esquemaId });

const validarBusqueda = validar({ query: esquemaBusqueda });

const validarVenta = validar({ body: esquemaVenta });

// Verifica contra la base que la venta se pueda registrar y deja en req.venta:
// - articulos: las lineas con codigo, nombre y precio tomados de la base.
// - unidades: cuanto descontar de cada producto, sumando las lineas repetidas.
// - cliente: el de la venta, o el Mostrador.
// - formaPago: como se pago. El Mostrador no tiene cuenta corriente.

const prepararVenta = async (req, res, next) => {
  const { articulos: pedidos, clienteId, formaPago } = req.body;
  if (formaPago === CUENTA_CORRIENTE && clienteId === MOSTRADOR.id) {
    throw new ErrorHttp(400, 'Para vender en cuenta corriente hay que elegir un cliente');
  }

  const cliente = clienteId === MOSTRADOR.id ? MOSTRADOR : await Cliente.findByPk(clienteId);
  if (!cliente) {
    throw new ErrorHttp(404, 'El cliente de la venta ya no existe');
  }

  const productos = await Producto.findAll({
    where: { id: pedidos.map((pedido) => pedido.productoId) },
  });
  const porId = new Map(productos.map((producto) => [producto.id, producto]));

  const articulos = [];
  const unidades = new Map();

  for (const { productoId, cantidad } of pedidos) {
    const producto = porId.get(productoId);
    if (!producto) {
      throw new ErrorHttp(404, 'Uno de los articulos de la venta ya no existe');
    }
    if (producto.precioPublico == null) {
      throw new ErrorHttp(
        400,
        `El articulo ${producto.codigo} no tiene precio al publico: asignale uno antes de venderlo`
      );
    }

    articulos.push({
      productoId: producto.id,
      codigo: producto.codigo,
      nombre: producto.nombre,
      precio: producto.precioPublico,
      cantidad,
    });
    unidades.set(producto, (unidades.get(producto) ?? 0) + cantidad);
  }

  // Si no alcanza el stock se bloquea la venta entera e informa la existencia
  for (const [producto, cantidad] of unidades) {
    if (producto.stock < cantidad) {
      throw new ErrorHttp(
        409,
        `No hay stock suficiente de ${producto.codigo}: se pidieron ${cantidad} y hay ${producto.stock}`
      );
    }
  }

  req.venta = { articulos, unidades, cliente, formaPago };
  next();
};

// Busca la venta de :id y la deja en req.venta.
const cargarVenta = async (req, res, next) => {
  const { id } = req.params;
  const venta = await Venta.findByPk(id);

  if (!venta) {
    throw new ErrorHttp(404, `No existe una venta con el id ${id}`);
  }

  req.venta = venta;
  next();
};

module.exports = {
  validarId,
  validarBusqueda,
  cargarVenta,
  validarVenta,
  prepararVenta,
};
