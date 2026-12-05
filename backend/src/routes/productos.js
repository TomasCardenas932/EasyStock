const { Router } = require('express');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { ARTICULOS, VENTAS, MOVIMIENTOS } = require('../config/permisos');

const {
  obtenerProductos,
  obtenerProdCodigo,
  crearProducto,
  importarProductos,
  modificarProducto,
  bajaProducto,
} = require('../controllers/productosController');

const {
  validarListado,
  validarCodigo,
  validarAlta,
  validarModificacion,
  cargarProducto,
  verificarCodigoLibre,
  verificarCategoria,
  validarImportacion,
  verificarCodigosImportados,
} = require('../middlewares/productosMiddleware');

const router = Router();

// GET /api/productos?buscar=texto&categoriaId=1&proveedorId=2 -> lista de
// articulos, filtrada por codigo o nombre y, opcional, por categoria o proveedor.
// Tambien la usan la pantalla de Ventas para elegir que vender y la entrada de
// stock de Movimientos para elegir el articulo.
router.get(
  '/',
  requierePermiso(ARTICULOS, VENTAS, MOVIMIENTOS),
  validarListado,
  obtenerProductos
);

// GET /api/productos/:codigo -> un articulo
router.get('/:codigo', requierePermiso(ARTICULOS), validarCodigo, cargarProducto, obtenerProdCodigo);

// POST /api/productos -> alta
router.post(
  '/',
  requierePermiso(ARTICULOS),
  validarAlta,
  verificarCodigoLibre,
  verificarCategoria,
  crearProducto
);

// POST /api/productos/importar -> alta de varios, desde un Excel
router.post(
  '/importar',
  requierePermiso(ARTICULOS),
  validarImportacion,
  verificarCodigosImportados,
  importarProductos
);

// PUT /api/productos/:codigo -> modificacion
router.put(
  '/:codigo',
  requierePermiso(ARTICULOS),
  validarCodigo,
  validarModificacion,
  cargarProducto,
  verificarCodigoLibre,
  verificarCategoria,
  modificarProducto
);

// DELETE /api/productos/:codigo -> baja
router.delete('/:codigo', requierePermiso(ARTICULOS), validarCodigo, cargarProducto, bajaProducto);

module.exports = router;
