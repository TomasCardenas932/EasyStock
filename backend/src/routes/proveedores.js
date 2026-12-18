const { Router } = require('express');

const {
  obtenerProveedores,
  obtenerProvNombre,
  crearProveedor,
  modificarProveedor,
  bajaProveedor,
  aumentarCosto,
} = require("../controllers/proveedoresController.js")
const { validarBusqueda } = require('../middlewares/validar');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { ARTICULOS } = require('../config/permisos');
const {
  validarNombre,
  validarAlta,
  validarModificacion,
  validarAumento,
  cargarProveedor,
} = require('../middlewares/proveedoresMiddleware');

const router = Router();

// GET /api/proveedores?buscar=texto -> lista de proveedores, filtrada por nombre.
// Tambien alimenta el selector de proveedores del ABM de articulos.
router.get('/', requierePermiso(ARTICULOS), validarBusqueda, obtenerProveedores);

// GET /api/proveedores/:nombre -> un proveedor
router.get('/:nombre', requierePermiso(ARTICULOS), validarNombre, cargarProveedor, obtenerProvNombre);

// POST /api/proveedores -> alta
router.post('/', requierePermiso(ARTICULOS), validarAlta, crearProveedor);

// PUT /api/proveedores/:nombre -> modificacion
router.put(
  '/:nombre',
  requierePermiso(ARTICULOS),
  validarNombre,
  validarModificacion,
  cargarProveedor,
  modificarProveedor
);

// DELETE /api/proveedores/:nombre -> baja.
router.delete('/:nombre', requierePermiso(ARTICULOS), validarNombre, cargarProveedor, bajaProveedor);

// POST /api/proveedores/:nombre/aumento { porcentaje } -> sube el costo de
// todos sus articulos.
router.post(
  '/:nombre/aumento',
  requierePermiso(ARTICULOS),
  validarNombre,
  validarAumento,
  cargarProveedor,
  aumentarCosto
);

module.exports = router;
