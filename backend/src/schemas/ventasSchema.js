const Joi = require('joi');
const MENSAJES = require('./mensajes');
const MOSTRADOR = require('../config/mostrador');

const SIN_ARTICULOS = 'La venta tiene que tener al menos un articulo';

const esquemaVenta = Joi.object({
  // Sin cliente, la venta es del Mostrador.
  clienteId: Joi.number().integer().min(0).default(MOSTRADOR.id).label('El cliente'),
  articulos: Joi.array()
    .items(
      Joi.object({
        productoId: Joi.number().integer().min(1).required().label('El articulo'),
        cantidad: Joi.number()
          .integer()
          .min(1)
          .required()
          .label('La cantidad')
          .messages({
            'any.required': '{#label} es obligatoria',
            'number.min': '{#label} debe ser mayor a 0',
          }),
      })
        .messages(MENSAJES)
    )
    .min(1)
    .required()
    .messages({
      'any.required': SIN_ARTICULOS,
      'array.base': SIN_ARTICULOS,
      'array.min': SIN_ARTICULOS,
    }),
});

module.exports = {
  esquemaVenta,
};
