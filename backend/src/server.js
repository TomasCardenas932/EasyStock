const { once } = require('events');
const app = require('./app');
const { sequelize } = require('./models');

// Conecta la base y deja la API escuchando. host: la version de escritorio
// escucha solo en 127.0.0.1, para que no se pueda entrar desde otra PC de la
// red. Si el puerto esta ocupado, rechaza con el error de listen (EADDRINUSE):
// once rechaza cuando el servidor emite 'error' antes de 'listening'.
const iniciar = async ({ puerto, host } = {}) => {
  await sequelize.authenticate();
  const servidor = app.listen(puerto, host);
  await once(servidor, 'listening');
  return servidor;
};

// node src/server.js (npm run dev / npm start). La version de escritorio
// carga este archivo y llama a iniciar por su cuenta.
if (require.main === module) {
  const PORT = process.env.PORT || 3001;

  iniciar({ puerto: PORT })
    .then(() => console.log(`API EasyStock escuchando en http://localhost:${PORT}`))
    .catch((err) => {
      console.error('No se pudo iniciar la API:', err);
      process.exit(1);
    });
}

module.exports = { iniciar };
