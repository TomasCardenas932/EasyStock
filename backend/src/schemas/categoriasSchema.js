const { esquemasNombre } = require('./nombreSchema');
const { esquemaAumento } = require('./aumentoSchema');

module.exports = {
  ...esquemasNombre('El nombre'),
  esquemaAumento,
};
