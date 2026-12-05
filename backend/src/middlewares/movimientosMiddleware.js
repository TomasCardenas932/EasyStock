const { Producto } = require('../models');
const ErrorHttp = require('../Excepciones/ErrorHttp');
const { validar } = require('./validar');
const { esquemaBusqueda, esquemaEntrada, esquemaPedido } = require('../schemas/movimientosSchema');

const validarBusqueda = validar({ query: esquemaBusqueda });

const validarEntrada = validar({ body: esquemaEntrada });

const validarPedido = validar({ body: esquemaPedido });

// Deja en req.producto el articulo al que se le suma el stock.
const cargarProductoEntrada = async (req, res, next) => {
  const producto = await Producto.findByPk(req.body.productoId);
  if (!producto) {
    throw new ErrorHttp(404, 'El articulo de la entrada ya no existe');
  }
  req.producto = producto;
  next();
};

// Deja en req.productos el articulo de cada fila del pedido, en el mismo
// orden. El codigo tiene que ser de un solo articulo: si se repite entre
// proveedores (BRD, regla 13) no se sabe a cual sumarle. Se juntan todos los
// problemas, cada uno con su posicion en la lista, para corregir el archivo de
// una vez.
const cargarProductosPedido = async (req, res, next) => {
  const codigos = req.body.productos.map(({ codigo }) => codigo);
  const encontrados = await Producto.findAll({ where: { codigo: codigos } });
  const vistos = new Set();
  const detalles = [];

  req.productos = codigos.map((codigo, posicion) => {
    const candidatos = encontrados.filter((producto) => producto.codigo === codigo);
    let mensaje = null;
    if (vistos.has(codigo)) mensaje = 'El codigo esta repetido en la lista';
    else if (candidatos.length === 0) mensaje = 'No existe un articulo con ese codigo';
    else if (candidatos.length > 1) {
      mensaje = `Hay ${candidatos.length} articulos con ese codigo, de distintos proveedores`;
    }
    if (mensaje) detalles.push({ campo: `productos.${posicion}.codigo`, mensaje });
    vistos.add(codigo);
    return candidatos[0];
  });

  if (detalles.length > 0) throw new ErrorHttp(409, detalles[0].mensaje, { detalles });
  next();
};

module.exports = {
  validarBusqueda,
  validarEntrada,
  cargarProductoEntrada,
  validarPedido,
  cargarProductosPedido,
};
