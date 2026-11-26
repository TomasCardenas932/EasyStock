'use strict';

const { enDatos } = require('./carpetas');

// Las transacciones toman el lock de escritura de SQLite al empezar
// (IMMEDIATE): si dos operaciones escriben a la vez, la segunda espera a que
// termine la primera. Con el modo por defecto (DEFERRED) dos ventas podian
// leer el mismo stock, y dos movimientos el mismo numero de identificador.
const transactionType = 'IMMEDIATE';

module.exports = {
  development: {
    dialect: 'sqlite',
    storage: enDatos('easystock.dev.sqlite'),
    seederStorage: 'sequelize',
    logging: false,
    transactionType,
  },
  test: {
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
    transactionType,
  },
  production: {
    dialect: 'sqlite',
    storage: enDatos('easystock.sqlite'),
    seederStorage: 'sequelize',
    logging: false,
    transactionType,
  },
};
