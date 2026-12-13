const Joi = require('joi');
const { esquemasNombre } = require('./nombreSchema');

// Aumento del costo de los articulos de una categoria, en porcentaje: mayor a
// 0 y con decimales. El tope frena un error de tipeo (1000 en vez de 10).
const esquemaAumento = Joi.object({
  porcentaje: Joi.number()
    .greater(0)
    .max(1000)
    .required()
    .label('El porcentaje')
    .messages({
      'number.base': '{#label} debe ser un numero',
      'number.greater': '{#label} debe ser mayor a 0',
      'number.max': '{#label} no puede ser mayor a 1000',
    }),
});

module.exports = {
  ...esquemasNombre('El nombre'),
  esquemaAumento,
};
