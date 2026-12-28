const { Router } = require('express');

const { registrarVenta, obtenerVentas, obtenerVentaId } = require('../controllers/ventasController');
const {
  validarId,
  validarBusqueda,
  cargarVenta,
  validarVenta,
  prepararVenta,
} = require('../middlewares/ventasMiddleware');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { COMPROBANTES, MOVIMIENTOS, VENTAS } = require('../config/permisos');

const router = Router();

// POST /api/ventas -> registra una venta y descuenta el stock de lo vendido.
router.post('/', requierePermiso(VENTAS), validarVenta, prepararVenta, registrarVenta);

// GET /api/ventas?clienteId=1&desde=2026-10-01&hasta=2026-10-31 -> ventas de un
// cliente, de la mas nueva a la mas vieja. Las fechas son opcionales.
router.get('/', requierePermiso(COMPROBANTES), validarBusqueda, obtenerVentas);

// GET /api/ventas/:id -> una venta con sus articulos. La inspeccionan las
// pantallas de Movimientos y de Comprobantes.
router.get(
  '/:id',
  requierePermiso(MOVIMIENTOS, COMPROBANTES),
  validarId,
  cargarVenta,
  obtenerVentaId
);

module.exports = router;
