const { sequelize, Categoria, Producto } = require('../models');
const { fn, col } = require('sequelize');
const { contiene } = require('../utils/busqueda');

// Igual que proveedoresController.js. Las verificaciones corren antes, en
// middlewares/categoriasMiddleware.js: req.body llega validado y limpio, y
// req.categoria es la categoria de :nombre.

// Cuenta de articulos de cada categoria: la tabla del ABM la muestra y la baja
// avisa cuantos quedan sin categoria.
const CON_CANTIDAD_ARTICULOS = {
  attributes: { include: [[fn('COUNT', col('productos.id')), 'cantidadArticulos']] },
  include: [{ association: 'productos', attributes: [] }],
  group: ['Categoria.id'],
};

// Sin texto buscado trae todas las categorias.
const obtenerCategorias = async (req, res) => {
  const categorias = await Categoria.findAll({
    where: contiene('Categoria.nombre', req.query.buscar),
    ...CON_CANTIDAD_ARTICULOS,
    order: [['nombre', 'ASC']],
  });

  res.json(categorias);
};

const obtenerCategoriaNombre = async (req, res) => {
  res.json(await req.categoria.reload(CON_CANTIDAD_ARTICULOS));
};

// En una transaccion con su movimiento, que lleva el usuario de la sesion.
const crearCategoria = async (req, res) => {
  const categoria = await sequelize.transaction((transaction) =>
    Categoria.create(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.status(201).json(await categoria.reload(CON_CANTIDAD_ARTICULOS));
};

const modificarCategoria = async (req, res) => {
  await sequelize.transaction((transaction) =>
    req.categoria.update(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.json(await req.categoria.reload(CON_CANTIDAD_ARTICULOS));
};

// Sus articulos quedan sin categoria (ON DELETE SET NULL).
const bajaCategoria = async (req, res) => {
  await sequelize.transaction((transaction) =>
    req.categoria.destroy({ transaction, autor: req.sesion.autor() })
  );
  res.status(204).end();
};

// Cada articulo de la categoria sube el porcentaje pedido, redondeado a pesos
// enteros, y queda en Movimientos como modificacion si su costo cambio. Entran
// todos o ninguno, como en el pedido desde Excel.
const aumentarCosto = async (req, res) => {
  const { porcentaje } = req.body;
  const actualizados = await sequelize.transaction(async (transaction) => {
    const opciones = { transaction, autor: req.sesion.autor() };
    const productos = await Producto.findAll({
      where: { categoriaId: req.categoria.id },
      transaction,
    });
    for (const producto of productos) {
      // Multiplica antes de dividir: con un porcentaje entero la cuenta es
      // exacta y un ,5 redondea siempre para arriba.
      const costo = Math.round((producto.costo * (100 + porcentaje)) / 100);
      await producto.update({ costo }, opciones);
    }
    return productos.length;
  });
  res.json({ actualizados });
};

module.exports = {
  obtenerCategorias,
  obtenerCategoriaNombre,
  crearCategoria,
  modificarCategoria,
  bajaCategoria,
  aumentarCosto,
};
