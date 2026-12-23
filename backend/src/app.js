const express = require('express');
const { ForeignKeyConstraintError, ValidationError, UniqueConstraintError } = require('sequelize');
const productosRouter = require('./routes/productos');
const proveedoresRouter = require('./routes/proveedores');
const categoriasRouter = require('./routes/categorias');
const clientesRouter = require('./routes/clientes');
const ventasRouter = require('./routes/ventas');
const movimientosRouter = require('./routes/movimientos');
const dashboardRouter = require('./routes/dashboard');
const usuariosRouter = require('./routes/usuarios');
const rolesRouter = require('./routes/roles');
const permisosRouter = require('./routes/permisos');
const sesionRouter = require('./routes/sesion');
const docsRouter = require('./routes/docs');
const { requiereSesion } = require('./middlewares/sesionMiddleware');
const ErrorHttp = require('./Excepciones/ErrorHttp');
const { frontend } = require('./config/carpetas');

const app = express();

// La carga de articulos desde Excel manda la lista entera en un pedido.
app.use(express.json({ limit: '5mb' }));

app.use('/api/sesion', sesionRouter);

// Documentacion de la API (Swagger UI), en /api/docs y en /api-docs. Se ve sin
// sesion; para probar los endpoints hay que iniciarla desde la propia pagina.
app.use(['/api/docs', '/api-docs'], docsRouter);

// Todo lo que sigue necesita una sesion iniciada (FRD, regla 15).
app.use('/api', requiereSesion);

app.use('/api/productos', productosRouter);
app.use('/api/proveedores', proveedoresRouter);
app.use('/api/categorias', categoriasRouter);
app.use('/api/clientes', clientesRouter);
app.use('/api/ventas', ventasRouter);
app.use('/api/movimientos', movimientosRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/usuarios', usuariosRouter);
app.use('/api/roles', rolesRouter);
app.use('/api/permisos', permisosRouter);

// Version de escritorio: el mismo servidor entrega la interfaz. En desarrollo
// la entrega Vite, que redirige /api a este servidor (vite.config.js). Se
// carga solo aca: express.static necesita la carpeta del build.
if (frontend) {
  app.use(require('./routes/interfaz'));
}

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

app.use((err, req, res, next) => {
  // Verificacion que fallo en un middleware: ya trae status y mensaje.
  if (err instanceof ErrorHttp) {
    return res.status(err.status).json({ error: err.message, ...err.extra });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo de la solicitud no es JSON valido' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Los datos enviados superan el tamano permitido' });
  }

  // Se intento apuntar a un proveedor que no existe, o dar de baja un
  // proveedor que todavia tiene articulos cargados (ON DELETE RESTRICT).
  if (err instanceof ForeignKeyConstraintError) {
    return res.status(409).json({
      error: 'El proveedor indicado no existe o todavia tiene articulos asociados',
      detalles: [{ campo: 'proveedorId', mensaje: 'Selecciona un proveedor valido' }],
    });
  }

  // UniqueConstraintError hereda de ValidationError: se evalua primero.
  if (err instanceof UniqueConstraintError || err instanceof ValidationError) {
    const status = err instanceof UniqueConstraintError ? 409 : 400;
    const detalles = err.errors.map((e) => ({ campo: e.path, mensaje: e.message }));
    return res.status(status).json({ error: detalles[0]?.mensaje ?? 'Datos invalidos', detalles });
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

module.exports = app;
