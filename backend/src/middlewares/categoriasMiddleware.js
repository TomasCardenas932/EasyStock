const { Categoria } = require('../models');
const { validar } = require('./validar');
const { cargarPorNombre } = require('./cargarPorNombre');
const {
  esquemaNombre,
  esquemaAlta,
  esquemaModificacion,
  esquemaAumento,
} = require('../schemas/categoriasSchema');

const validarNombre = validar({ params: esquemaNombre });

const validarAlta = validar({ body: esquemaAlta });

const validarModificacion = validar({ body: esquemaModificacion });

const validarAumento = validar({ body: esquemaAumento });

const cargarCategoria = cargarPorNombre(Categoria, 'categoria', 'una categoria');

module.exports = {
  validarNombre,
  validarAlta,
  validarModificacion,
  validarAumento,
  cargarCategoria,
};
