const { Op } = require('sequelize');
const { sequelize, Cliente } = require('../models');
const { contiene } = require('../utils/busqueda');

// Las verificaciones corren antes, en middlewares/clientesMiddleware.js:
// req.body llega validado y limpio, y req.cliente es el cliente de :id.

// Sin texto buscado trae todos los clientes.
const obtenerClientes = async (req, res) => {
  const { buscar } = req.query;
  const clientes = await Cliente.findAll({
    where: { [Op.or]: [contiene('codigo', buscar), contiene('nombre', buscar)] },
    order: [
      ['nombre', 'ASC'],
      ['codigo', 'ASC'],
    ],
  });

  res.json(clientes);
};

const obtenerClienteId = async (req, res) => {
  res.json(req.cliente);
};

// En una transaccion con su movimiento, que lleva el usuario de la sesion.
// Recien creado, el modelo no trae los campos que no vinieron: reload los
// completa con null.
const crearCliente = async (req, res) => {
  const cliente = await sequelize.transaction((transaction) =>
    Cliente.create(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.status(201).json(await cliente.reload());
};

const modificarCliente = async (req, res) => {
  const cliente = await sequelize.transaction((transaction) =>
    req.cliente.update(req.body, { transaction, autor: req.sesion.autor() })
  );
  res.json(cliente);
};

const bajaCliente = async (req, res) => {
  await sequelize.transaction((transaction) =>
    req.cliente.destroy({ transaction, autor: req.sesion.autor() })
  );
  res.status(204).end();
};

module.exports = {
  obtenerClientes,
  obtenerClienteId,
  crearCliente,
  modificarCliente,
  bajaCliente,
};
