const path = require('path');
const { frontend } = require('../config/carpetas');

// Las pantallas de React (/dashboard, /ventas...) no son archivos: reciben
// index.html y las resuelve react-router en la ventana.
const entregarIndex = (req, res) => {
  res.sendFile(path.join(frontend, 'index.html'));
};

module.exports = {
  entregarIndex,
};
