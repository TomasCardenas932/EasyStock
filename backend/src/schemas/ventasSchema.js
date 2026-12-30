const Joi = require('joi');
const MENSAJES = require('./mensajes');
const MOSTRADOR = require('../config/mostrador');
const FORMAS_PAGO = require('../config/formasPago');

const SIN_ARTICULOS = 'La venta tiene que tener al menos un articulo';

const esquemaId = Joi.object({
  id: Joi.number()
    .integer()
    .min(1)
    .required()
    .label('La venta')
    .messages({ 'number.min': '{#label} no es valida' }),
});

// Dia de un filtro (aaaa-mm-dd, como lo manda <input type="date">). Vacio no
// filtra.
const dia = Joi.string()
  .empty('')
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((valor, { error }) =>
    Number.isNaN(Date.parse(`${valor}T00:00`)) ? error('string.pattern.base') : valor
  )
  .messages({
    'string.pattern.base': '{#label} no es una fecha valida (aaaa-mm-dd)',
    'dia.anterior': 'La fecha desde no puede ser posterior a la fecha hasta',
  });

// Ventas de un cliente (0 es el Mostrador) entre dos dias, los dos incluidos.
const esquemaBusqueda = Joi.object({
  clienteId: Joi.number().integer().min(0).required().label('El cliente'),
  desde: dia.label('La fecha desde'),
  hasta: dia
    .label('La fecha hasta')
    .custom((hasta, { state, error }) =>
      state.ancestors[0].desde > hasta ? error('dia.anterior') : hasta
    ),
});

const esquemaVenta = Joi.object({
  // Sin cliente, la venta es del Mostrador.
  clienteId: Joi.number().integer().min(0).default(MOSTRADOR.id).label('El cliente'),
  formaPago: Joi.valid(...Object.values(FORMAS_PAGO))
    .required()
    .label('La forma de pago')
    .messages({
      'any.required': '{#label} es obligatoria',
      'any.only': '{#label} no es valida',
    }),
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
  esquemaId,
  esquemaBusqueda,
  esquemaVenta,
};
