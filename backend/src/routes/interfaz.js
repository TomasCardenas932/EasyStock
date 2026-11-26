const express = require('express');
const { frontend } = require('../config/carpetas');
const { entregarIndex } = require('../controllers/interfazController');

const router = express.Router();

// GET /assets/..., /favicon.svg... -> archivos del build de Vite
router.use(express.static(frontend));

// GET cualquier otra direccion que no sea de la API -> index.html
router.get(/^\/(?!api(\/|$))/, entregarIndex);

module.exports = router;
