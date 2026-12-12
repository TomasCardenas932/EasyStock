const { Router } = require('express');

const {
  obtenerCategorias,
  obtenerCategoriaNombre,
  crearCategoria,
  modificarCategoria,
  bajaCategoria,
  aumentarCosto,
} = require('../controllers/categoriasController');
const { validarBusqueda } = require('../middlewares/validar');
const { requierePermiso } = require('../middlewares/sesionMiddleware');
const { ARTICULOS } = require('../config/permisos');
const {
  validarNombre,
  validarAlta,
  validarModificacion,
  validarAumento,
  cargarCategoria,
} = require('../middlewares/categoriasMiddleware');

const router = Router();

// GET /api/categorias?buscar=texto -> lista de categorias, filtrada por nombre.
// Tambien alimenta el selector de categoria del ABM de articulos.
router.get('/', requierePermiso(ARTICULOS), validarBusqueda, obtenerCategorias);

// GET /api/categorias/:nombre -> una categoria
router.get('/:nombre', requierePermiso(ARTICULOS), validarNombre, cargarCategoria, obtenerCategoriaNombre);

// POST /api/categorias -> alta
router.post('/', requierePermiso(ARTICULOS), validarAlta, crearCategoria);

// PUT /api/categorias/:nombre -> modificacion
router.put(
  '/:nombre',
  requierePermiso(ARTICULOS),
  validarNombre,
  validarModificacion,
  cargarCategoria,
  modificarCategoria
);

// DELETE /api/categorias/:nombre -> baja: sus articulos quedan sin categoria.
router.delete('/:nombre', requierePermiso(ARTICULOS), validarNombre, cargarCategoria, bajaCategoria);

// POST /api/categorias/:nombre/aumento { porcentaje } -> sube el costo de
// todos sus articulos.
router.post(
  '/:nombre/aumento',
  requierePermiso(ARTICULOS),
  validarNombre,
  validarAumento,
  cargarCategoria,
  aumentarCosto
);

module.exports = router;
