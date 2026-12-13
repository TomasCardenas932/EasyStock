const Joi = require('joi');

// Esquemas de las tablas que se buscan por :nombre (categorias, proveedores,
// permisos y roles). etiqueta es el nombre del campo en los mensajes.
const esquemasNombre = (etiqueta) => {
  const nombre = () => Joi.string().trim().label(etiqueta);

  return {
    esquemaNombre: Joi.object({ nombre: nombre().required() }),
    esquemaAlta: Joi.object({ nombre: nombre().required() }),
    // En la modificacion viajan solo los campos que cambian.
    esquemaModificacion: Joi.object({ nombre: nombre() }),
  };
};

module.exports = { esquemasNombre };
