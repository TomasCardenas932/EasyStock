'use strict';

// Cliente por defecto de las ventas: el que compra en el mostrador, sin
// identificarse. No es un registro de la tabla clientes, asi que no se puede
// modificar ni dar de baja; los ids de la tabla empiezan en 1 y su codigo queda
// reservado (schemas/clientesSchema.js).
const MOSTRADOR = { id: 0, codigo: '0', nombre: 'Mostrador' };

module.exports = MOSTRADOR;
