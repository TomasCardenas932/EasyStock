const Joi = require('joi');

const nombre = () => Joi.string().trim().label('El nombre');

const esquemaNombre = Joi.object({ nombre: nombre().required() });

const esquemaAlta = Joi.object({ nombre: nombre().required() });

// En la modificacion viajan solo los campos que cambian.
const esquemaModificacion = Joi.object({ nombre: nombre() });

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
  esquemaNombre,
  esquemaAlta,
  esquemaModificacion,
  esquemaAumento,
};
