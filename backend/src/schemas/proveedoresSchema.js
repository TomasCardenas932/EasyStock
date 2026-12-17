const Joi = require('joi');
const { esquemasNombre } = require('./nombreSchema');
const { esquemaAumento } = require('./aumentoSchema');

const { esquemaNombre, esquemaAlta, esquemaModificacion } = esquemasNombre('El nombre');

// Datos de contacto, opcionales: null deja el campo sin dato; vacio, como si
// no viniera.
const opcional = (etiqueta) => Joi.string().trim().allow(null).empty('').label(etiqueta);

const CONTACTO = {
  contacto: opcional('El contacto'),
  direccion: opcional('La direccion'),
  paginaWeb: opcional('La pagina web'),
  email: opcional('El email').email().messages({ 'string.email': '{#label} no es valido' }),
};

module.exports = {
  esquemaNombre,
  esquemaAlta: esquemaAlta.keys(CONTACTO),
  esquemaModificacion: esquemaModificacion.keys(CONTACTO),
  esquemaAumento,
};
