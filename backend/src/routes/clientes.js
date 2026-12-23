const { Router } = require('express');
const { validarBusqueda } = require('../middlewares/validar');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { CLIENTES, VENTAS } = require('../config/permisos');

const {
  obtenerClientes,
  obtenerClienteId,
  crearCliente,
  modificarCliente,
  bajaCliente,
} = require('../controllers/clientesController');

const {
  validarId,
  validarAlta,
  validarModificacion,
  cargarCliente,
} = require('../middlewares/clientesMiddleware');

const router = Router();

// GET /api/clientes?buscar=texto -> lista de clientes, filtrada por codigo o
// nombre. Tambien la usa la pantalla de Ventas para elegir a quien se vende.
router.get('/', requierePermiso(CLIENTES, VENTAS), validarBusqueda, obtenerClientes);

// El resto de las rutas son solo de la pantalla de clientes.
router.use(requierePermiso(CLIENTES));

// GET /api/clientes/:id -> un cliente
router.get('/:id', validarId, cargarCliente, obtenerClienteId);

// POST /api/clientes -> alta
router.post('/', validarAlta, crearCliente);

// PUT /api/clientes/:id -> modificacion
router.put('/:id', validarId, validarModificacion, cargarCliente, modificarCliente);

// DELETE /api/clientes/:id -> baja
router.delete('/:id', validarId, cargarCliente, bajaCliente);

module.exports = router;
