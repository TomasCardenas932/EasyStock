const Joi = require('joi');
const MOSTRADOR = require('../config/mostrador');

const texto = (etiqueta) => Joi.string().trim().label(etiqueta);

// Opcional: null deja el campo sin dato; vacio, como si no viniera.
const opcional = (etiqueta) => texto(etiqueta).allow(null).empty('');

const esquemaId = Joi.object({
  id: Joi.number()
    .integer()
    .min(1)
    .required()
    .label('El cliente')
    .messages({ 'number.min': '{#label} no es valido' }),
});

const esquemaAlta = Joi.object({
  codigo: texto('El codigo')
    .invalid(MOSTRADOR.codigo)
    .required()
    .messages({ 'any.invalid': `El codigo ${MOSTRADOR.codigo} es del cliente ${MOSTRADOR.nombre}` }),
  nombre: texto('El nombre').required(),
  telefono: opcional('El telefono'),
  direccion: opcional('La direccion'),
});

// En la modificacion viajan solo los campos que cambian.
const esquemaModificacion = esquemaAlta.fork(['codigo', 'nombre'], (campo) => campo.optional());

module.exports = {
  esquemaId,
  esquemaAlta,
  esquemaModificacion,
};
