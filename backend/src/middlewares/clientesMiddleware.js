const { Cliente } = require('../models');
const ErrorHttp = require('../Excepciones/ErrorHttp');
const { validar } = require('./validar');
const { esquemaId, esquemaAlta, esquemaModificacion } = require('../schemas/clientesSchema');

const validarId = validar({ params: esquemaId });

const validarAlta = validar({ body: esquemaAlta });

const validarModificacion = validar({ body: esquemaModificacion });

// Busca el cliente de :id y lo deja en req.cliente.
const cargarCliente = async (req, res, next) => {
  const { id } = req.params;
  const cliente = await Cliente.findByPk(id);

  if (!cliente) {
    throw new ErrorHttp(404, `No existe un cliente con el id ${id}`);
  }

  req.cliente = cliente;
  next();
};

module.exports = {
  validarId,
  validarAlta,
  validarModificacion,
  cargarCliente,
};
