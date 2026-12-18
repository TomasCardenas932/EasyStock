const { Proveedor } = require('../models');
const { validar } = require('./validar');
const { cargarPorNombre } = require('./cargarPorNombre');
const {
  esquemaNombre,
  esquemaAlta,
  esquemaModificacion,
  esquemaAumento,
} = require('../schemas/proveedoresSchema');

const validarNombre = validar({ params: esquemaNombre });

const validarAlta = validar({ body: esquemaAlta });

const validarModificacion = validar({ body: esquemaModificacion });

const validarAumento = validar({ body: esquemaAumento });

const cargarProveedor = cargarPorNombre(Proveedor, 'proveedor', 'un proveedor');

module.exports = {
  validarNombre,
  validarAlta,
  validarModificacion,
  validarAumento,
  cargarProveedor,
};
