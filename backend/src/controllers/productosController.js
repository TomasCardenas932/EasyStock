const { Op } = require('sequelize');
const { sequelize, Producto, Proveedor, Categoria } = require('../models');
const { contiene } = require('../utils/busqueda');
const { porcentajeDe } = require('../utils/precios');

// El proveedor y la categoria viajan como objetos anidados: la tabla del ABM
// muestra sus nombres.
const INCLUIR_RELACIONES = [
  { model: Proveedor, as: 'proveedor', attributes: ['id', 'nombre'] },
  { model: Categoria, as: 'categoria', attributes: ['id', 'nombre'] },
];

// El JOIN con proveedores y categorias trae otras columnas `nombre`: sin
// calificar, SQLite las rechaza por ambiguas.
// categoriaId y proveedorId, si vienen, dejan solo los articulos de esa
// categoria o de ese proveedor.
const obtenerProductos = async (req, res) => {
  const { buscar, categoriaId, proveedorId } = req.query;
  const productos = await Producto.findAll({
    where: {
      [Op.or]: [contiene('Producto.codigo', buscar), contiene('Producto.nombre', buscar)],
      ...(categoriaId && { categoriaId }),
      ...(proveedorId && { proveedorId }),
    },
    include: INCLUIR_RELACIONES,
    order: [['nombre', 'ASC']],
  });

  res.json(productos);
};

const obtenerProdCodigo = async (req, res) => {
  res.json(await req.producto.reload({ include: INCLUIR_RELACIONES }));
};

// El usuario de la sesion queda en el movimiento de cada operacion.
const crearProducto = async (req, res) => {
  const producto = await sequelize.transaction((transaction) =>
    Producto.create(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.status(201).json(await producto.reload({ include: INCLUIR_RELACIONES }));
};

// Carga desde Excel: entran todos o ninguno, asi el archivo corregido se puede
// volver a cargar entero. Un proveedor que no existe lo frena la clave foranea
// (app.js responde 409). Cada alta queda en Movimientos, como la de a una. El
// precio del archivo se guarda como porcentaje del costo.
const importarProductos = async (req, res) => {
  const { productos, proveedorId = null } = req.body;
  await sequelize.transaction(async (transaction) => {
    for (const { precioPublico, ...datos } of productos) {
      const porcentajePublico = porcentajeDe(datos.costo, precioPublico);
      await Producto.create(
        { ...datos, porcentajePublico, stock: 0, proveedorId },
        { transaction, autor: req.sesion.autor() }
      );
    }
  });
  res.status(201).json({ creados: productos.length });
};

const modificarProducto = async (req, res) => {
  await sequelize.transaction((transaction) =>
    req.producto.update(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.json(await req.producto.reload({ include: INCLUIR_RELACIONES }));
};

const bajaProducto = async (req, res) => {
  await sequelize.transaction((transaction) =>
    req.producto.destroy({ transaction, autor: req.sesion.autor() })
  );
  res.status(204).end();
};

module.exports = {
  obtenerProductos,
  obtenerProdCodigo,
  crearProducto,
  importarProductos,
  modificarProducto,
  bajaProducto,
};
