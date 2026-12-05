const { Router } = require('express');

const {
  obtenerMovimientos,
  registrarEntrada,
  registrarPedido,
} = require('../controllers/movimientosController');
const {
  validarBusqueda,
  validarEntrada,
  cargarProductoEntrada,
  validarPedido,
  cargarProductosPedido,
} = require('../middlewares/movimientosMiddleware');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { ARTICULOS, MOVIMIENTOS } = require('../config/permisos');

const router = Router();

// GET /api/movimientos?buscar=texto -> registro de operaciones, del mas nuevo
// al mas viejo, filtrado por fecha o por numero de identificador
router.get('/', requierePermiso(MOVIMIENTOS), validarBusqueda, obtenerMovimientos);

// POST /api/movimientos/entradas -> suma unidades al stock de un articulo y
// registra la entrada
router.post(
  '/entradas',
  requierePermiso(MOVIMIENTOS),
  validarEntrada,
  cargarProductoEntrada,
  registrarEntrada
);

// POST /api/movimientos/pedidos -> pedido desde un Excel: suma las unidades al
// stock de cada articulo y le pone el costo nuevo. Pide el permiso de
// Articulos, la pantalla desde la que se carga.
router.post(
  '/pedidos',
  requierePermiso(ARTICULOS),
  validarPedido,
  cargarProductosPedido,
  registrarPedido
);

module.exports = router;
