const { Categoria } = require('../models');
const ErrorHttp = require('../Excepciones/ErrorHttp');
const { validar } = require('./validar');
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

const cargarCategoria = async (req, res, next) => {
  const { nombre } = req.params;
  const categoria = await Categoria.findOne({ where: { nombre } });

  if (!categoria) {
    throw new ErrorHttp(404, `No existe una categoria con el nombre ${nombre}`);
  }

  req.categoria = categoria;
  next();
};

module.exports = {
  validarNombre,
  validarAlta,
  validarModificacion,
  validarAumento,
  cargarCategoria,
};
