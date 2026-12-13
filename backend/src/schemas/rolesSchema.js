const Joi = require('joi');
const { esquemasNombre } = require('./nombreSchema');

const { esquemaNombre, esquemaAlta, esquemaModificacion } = esquemasNombre('El nombre del rol');

// Ids de los permisos del rol. La lista reemplaza a la anterior entera.
const permisoIds = () =>
  Joi.array()
    .items(
      Joi.number()
        .integer()
        .min(1)
        .label('El permiso')
        .messages({ 'number.min': '{#label} no es valido' })
    )
    .unique()
    .label('Los permisos')
    .messages({
      'array.base': '{#label} deben ser una lista',
      'array.unique': 'Hay permisos repetidos',
      'any.required': 'Hay que indicar los permisos del rol',
    });

const esquemaPermisos = Joi.object({ permisoIds: permisoIds().required() });

module.exports = {
  esquemaNombre,
  // Sin permisos, el rol se da de alta sin ninguno.
  esquemaAlta: esquemaAlta.keys({ permisoIds: permisoIds().default([]) }),
  // Los permisos se cambian aparte, con esquemaPermisos.
  esquemaModificacion,
  esquemaPermisos,
};
