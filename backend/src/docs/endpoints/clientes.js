// Clientes (routes/clientes.js). Las respuestas de los casos son las que dio la
// API al correr las pruebas contra la base de ejemplo, que no trae clientes: el
// alta va antes que la lista para que tenga datos.
const { ref, lista } = require('../esquemas');

const ID = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
};

const CLIENTES = 'Clientes';
const VENTAS = 'Ventas';
const COMPROBANTES = 'Comprobantes';

const MARIA = {
  id: 1,
  codigo: 'CLI-0001',
  nombre: 'Maria Fernandez',
  telefono: '351 4567890',
  direccion: 'Av. Colon 1450, Cordoba',
  createdAt: '2026-12-22T15:00:00.000Z',
  updatedAt: '2026-12-22T15:00:00.000Z',
};

const CARLOS = {
  id: 2,
  codigo: 'CLI-0002',
  nombre: 'Carlos Ruiz',
  telefono: null,
  direccion: null,
  createdAt: '2026-12-22T15:00:00.100Z',
  updatedAt: '2026-12-22T15:00:00.100Z',
};

const CODIGO_REPETIDO = {
  error: 'Ya existe un cliente con ese codigo',
  detalles: [{ campo: 'codigo', mensaje: 'Ya existe un cliente con ese codigo' }],
};

const ID_INEXISTENTE = { error: 'No existe un cliente con el id 99' };

module.exports = {
  '/clientes': {
    post: {
      etiqueta: 'Clientes',
      resumen: 'Alta de cliente',
      descripcion:
        'Solo el codigo y el nombre son obligatorios. Registra el alta en Movimientos con el usuario de la sesion.',
      permisos: [CLIENTES],
      cuerpo: ref('ClienteDatos'),
      respuesta: ref('Cliente'),
      casos: [
        {
          titulo: 'Alta',
          sesion: 'admin',
          body: {
            codigo: 'CLI-0001',
            nombre: 'Maria Fernandez',
            telefono: '351 4567890',
            direccion: 'Av. Colon 1450, Cordoba',
          },
          status: 201,
          respuesta: MARIA,
        },
        {
          titulo: 'Solo los obligatorios',
          sesion: 'admin',
          body: { codigo: 'CLI-0002', nombre: 'Carlos Ruiz' },
          status: 201,
          respuesta: CARLOS,
        },
        {
          titulo: 'Faltan el codigo y el nombre',
          sesion: 'admin',
          body: { telefono: '351 4567890' },
          status: 400,
          respuesta: {
            error: 'El codigo es obligatorio',
            detalles: [
              { campo: 'codigo', mensaje: 'El codigo es obligatorio' },
              { campo: 'nombre', mensaje: 'El nombre es obligatorio' },
            ],
          },
        },
        {
          titulo: 'Codigo repetido',
          sesion: 'admin',
          body: { codigo: 'CLI-0001', nombre: 'Lucia Gomez' },
          status: 409,
          respuesta: CODIGO_REPETIDO,
        },
        {
          titulo: 'Codigo reservado para el Mostrador',
          sesion: 'admin',
          body: { codigo: ' 0 ', nombre: 'Lucia Gomez' },
          status: 400,
          respuesta: {
            error: 'El codigo 0 es del cliente Mostrador',
            detalles: [{ campo: 'codigo', mensaje: 'El codigo 0 es del cliente Mostrador' }],
          },
        },
        {
          titulo: 'Rol empleado, sin el permiso',
          sesion: 'empleado',
          body: { codigo: 'CLI-0003', nombre: 'Lucia Gomez' },
          status: 403,
          respuesta: {
            error: 'Tu rol no tiene permiso para esta operacion (hace falta: Clientes)',
          },
        },
      ],
    },
    get: {
      etiqueta: 'Clientes',
      resumen: 'Lista de clientes',
      descripcion:
        'Ordenada por nombre y filtrada por codigo o nombre. No incluye al Mostrador, el cliente 0 de las ventas.',
      permisos: [CLIENTES, VENTAS, COMPROBANTES],
      parametros: [
        {
          name: 'buscar',
          in: 'query',
          description: 'Parte del codigo o del nombre. Sin texto trae todos.',
          schema: { type: 'string' },
        },
      ],
      respuesta: lista('Cliente'),
      casos: [
        {
          titulo: 'Busqueda por codigo',
          sesion: 'admin',
          query: { buscar: 'cli-0001' },
          status: 200,
          respuesta: [MARIA],
        },
        {
          titulo: 'Busqueda por nombre',
          sesion: 'admin',
          query: { buscar: 'ruiz' },
          status: 200,
          respuesta: [CARLOS],
        },
        {
          titulo: 'Sin texto: todos',
          sesion: 'admin',
          status: 200,
          respuesta: [CARLOS, MARIA],
        },
        {
          titulo: 'Rol empleado, para elegir el cliente de una venta',
          sesion: 'empleado',
          query: { buscar: 'ruiz' },
          status: 200,
          respuesta: [CARLOS],
        },
      ],
    },
  },

  '/clientes/{id}': {
    get: {
      etiqueta: 'Clientes',
      resumen: 'Cliente por id',
      permisos: [CLIENTES],
      parametros: [ID],
      respuesta: ref('Cliente'),
      casos: [
        {
          titulo: 'Cliente encontrado',
          sesion: 'admin',
          params: { id: 1 },
          status: 200,
          respuesta: MARIA,
        },
        {
          titulo: 'Id inexistente',
          sesion: 'admin',
          params: { id: 99 },
          status: 404,
          respuesta: ID_INEXISTENTE,
        },
      ],
    },
    put: {
      etiqueta: 'Clientes',
      resumen: 'Modificacion de cliente',
      descripcion: 'Registra la modificacion en Movimientos con el usuario de la sesion.',
      permisos: [CLIENTES],
      parametros: [ID],
      cuerpo: ref('ClienteModificacion'),
      respuesta: ref('Cliente'),
      casos: [
        {
          titulo: 'Cambio de codigo y sin telefono',
          sesion: 'admin',
          params: { id: 1 },
          body: { codigo: 'CLI-0010', telefono: null },
          status: 200,
          respuesta: { ...MARIA, codigo: 'CLI-0010', telefono: null },
        },
        {
          titulo: 'Codigo repetido',
          sesion: 'admin',
          params: { id: 1 },
          body: { codigo: 'CLI-0002' },
          status: 409,
          respuesta: CODIGO_REPETIDO,
        },
        {
          titulo: 'Nombre vacio',
          sesion: 'admin',
          params: { id: 1 },
          body: { nombre: '' },
          status: 400,
          respuesta: {
            error: 'El nombre es obligatorio',
            detalles: [{ campo: 'nombre', mensaje: 'El nombre es obligatorio' }],
          },
        },
        {
          titulo: 'Id inexistente',
          sesion: 'admin',
          params: { id: 99 },
          body: { nombre: 'Lucia Gomez' },
          status: 404,
          respuesta: ID_INEXISTENTE,
        },
      ],
    },
    delete: {
      etiqueta: 'Clientes',
      resumen: 'Baja de cliente',
      descripcion: 'Registra la baja en Movimientos con el usuario de la sesion.',
      permisos: [CLIENTES],
      parametros: [ID],
      casos: [
        { titulo: 'Baja', sesion: 'admin', params: { id: 1 }, status: 204 },
        {
          titulo: 'Id inexistente',
          sesion: 'admin',
          params: { id: 99 },
          status: 404,
          respuesta: ID_INEXISTENTE,
        },
      ],
    },
  },
};
