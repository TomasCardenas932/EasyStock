// Categorias de articulos (routes/categorias.js). Las respuestas de los casos
// son las que dio la API al correr las pruebas contra la base de ejemplo, que
// no trae categorias: el alta va antes que la lista para que tenga datos.
const { ref, lista } = require('../esquemas');

const NOMBRE = {
  name: 'nombre',
  in: 'path',
  required: true,
  schema: { type: 'string' },
};

const ARTICULOS = 'Articulos';

module.exports = {
  '/categorias': {
    post: {
      etiqueta: 'Categorias',
      resumen: 'Alta de categoria',
      descripcion: 'Registra el alta en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      cuerpo: ref('CategoriaDatos'),
      respuesta: ref('Categoria'),
      casos: [
        {
          titulo: 'Alta',
          sesion: 'admin',
          body: { nombre: 'Frenos' },
          status: 201,
          respuesta: {
            id: 1,
            nombre: 'Frenos',
            updatedAt: '2026-12-05T15:00:00.000Z',
            createdAt: '2026-12-05T15:00:00.000Z',
            cantidadArticulos: 0,
          },
        },
        {
          titulo: 'Otra alta',
          sesion: 'admin',
          body: { nombre: 'Lubricantes' },
          status: 201,
          respuesta: {
            id: 2,
            nombre: 'Lubricantes',
            updatedAt: '2026-12-05T15:00:00.100Z',
            createdAt: '2026-12-05T15:00:00.100Z',
            cantidadArticulos: 0,
          },
        },
        {
          titulo: 'Falta el nombre',
          sesion: 'admin',
          body: {},
          status: 400,
          respuesta: {
            error: 'El nombre es obligatorio',
            detalles: [{ campo: 'nombre', mensaje: 'El nombre es obligatorio' }],
          },
        },
        {
          titulo: 'Nombre repetido',
          sesion: 'admin',
          body: { nombre: 'Frenos' },
          status: 409,
          respuesta: {
            error: 'Ya existe una categoria con ese nombre',
            detalles: [{ campo: 'nombre', mensaje: 'Ya existe una categoria con ese nombre' }],
          },
        },
      ],
    },
    get: {
      etiqueta: 'Categorias',
      resumen: 'Lista de categorias',
      descripcion:
        'Ordenada y filtrada por nombre, con la cantidad de articulos de cada una. Tambien alimenta el selector de categoria del ABM de articulos.',
      permisos: [ARTICULOS],
      parametros: [
        {
          name: 'buscar',
          in: 'query',
          description: 'Parte del nombre. Sin texto trae todas.',
          schema: { type: 'string' },
        },
      ],
      respuesta: lista('Categoria'),
      casos: [
        {
          titulo: 'Busqueda por nombre',
          sesion: 'admin',
          query: { buscar: 'lubri' },
          status: 200,
          respuesta: [
            {
              id: 2,
              nombre: 'Lubricantes',
              createdAt: '2026-12-05T15:00:00.100Z',
              updatedAt: '2026-12-05T15:00:00.100Z',
              cantidadArticulos: 0,
            },
          ],
        },
        {
          titulo: 'Sin texto: todas',
          sesion: 'admin',
          status: 200,
          respuesta: [
            {
              id: 1,
              nombre: 'Frenos',
              createdAt: '2026-12-05T15:00:00.000Z',
              updatedAt: '2026-12-05T15:00:00.000Z',
              cantidadArticulos: 0,
            },
            {
              id: 2,
              nombre: 'Lubricantes',
              createdAt: '2026-12-05T15:00:00.100Z',
              updatedAt: '2026-12-05T15:00:00.100Z',
              cantidadArticulos: 0,
            },
          ],
        },
      ],
    },
  },

  '/categorias/{nombre}': {
    get: {
      etiqueta: 'Categorias',
      resumen: 'Categoria por nombre',
      permisos: [ARTICULOS],
      parametros: [NOMBRE],
      respuesta: ref('Categoria'),
      casos: [
        {
          titulo: 'Categoria encontrada',
          sesion: 'admin',
          params: { nombre: 'Frenos' },
          status: 200,
          respuesta: {
            id: 1,
            nombre: 'Frenos',
            createdAt: '2026-12-05T15:00:00.000Z',
            updatedAt: '2026-12-05T15:00:00.000Z',
            cantidadArticulos: 0,
          },
        },
        {
          titulo: 'Nombre inexistente',
          sesion: 'admin',
          params: { nombre: 'Cubiertas' },
          status: 404,
          respuesta: { error: 'No existe una categoria con el nombre Cubiertas' },
        },
      ],
    },
    put: {
      etiqueta: 'Categorias',
      resumen: 'Modificacion de categoria',
      descripcion: 'Registra la modificacion en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      parametros: [NOMBRE],
      cuerpo: ref('CategoriaModificacion'),
      respuesta: ref('Categoria'),
      casos: [
        {
          titulo: 'Cambio de nombre',
          sesion: 'admin',
          params: { nombre: 'Lubricantes' },
          body: { nombre: 'Aceites y lubricantes' },
          status: 200,
          respuesta: {
            id: 2,
            nombre: 'Aceites y lubricantes',
            createdAt: '2026-12-05T15:00:00.100Z',
            updatedAt: '2026-12-05T15:00:00.200Z',
            cantidadArticulos: 0,
          },
        },
        {
          titulo: 'Nombre repetido',
          sesion: 'admin',
          params: { nombre: 'Aceites y lubricantes' },
          body: { nombre: 'Frenos' },
          status: 409,
          respuesta: {
            error: 'Ya existe una categoria con ese nombre',
            detalles: [{ campo: 'nombre', mensaje: 'Ya existe una categoria con ese nombre' }],
          },
        },
        {
          titulo: 'Nombre vacio',
          sesion: 'admin',
          params: { nombre: 'Aceites y lubricantes' },
          body: { nombre: '' },
          status: 400,
          respuesta: {
            error: 'El nombre es obligatorio',
            detalles: [{ campo: 'nombre', mensaje: 'El nombre es obligatorio' }],
          },
        },
        {
          titulo: 'Nombre inexistente',
          sesion: 'admin',
          params: { nombre: 'Cubiertas' },
          body: { nombre: 'Cubiertas y camaras' },
          status: 404,
          respuesta: { error: 'No existe una categoria con el nombre Cubiertas' },
        },
      ],
    },
    delete: {
      etiqueta: 'Categorias',
      resumen: 'Baja de categoria',
      descripcion:
        'Sus articulos quedan sin categoria. Registra la baja en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      parametros: [NOMBRE],
      casos: [
        {
          titulo: 'Baja',
          sesion: 'admin',
          params: { nombre: 'Aceites y lubricantes' },
          status: 204,
        },
        {
          titulo: 'Nombre inexistente',
          sesion: 'admin',
          params: { nombre: 'Cubiertas' },
          status: 404,
          respuesta: { error: 'No existe una categoria con el nombre Cubiertas' },
        },
      ],
    },
  },

  '/categorias/{nombre}/aumento': {
    post: {
      etiqueta: 'Categorias',
      resumen: 'Aumento de costo de los articulos de una categoria',
      descripcion:
        'Sube el costo de cada articulo de la categoria el porcentaje indicado, redondeado a pesos enteros; sus precios al publico, que se calculan sobre el costo, suben con el. Cada costo que cambia queda en Movimientos como modificacion, con el usuario de la sesion. Se aplica a todos o a ninguno.',
      permisos: [ARTICULOS],
      parametros: [NOMBRE],
      cuerpo: ref('Aumento'),
      respuesta: ref('AumentoAplicado'),
      casos: [
        {
          titulo: 'Categoria sin articulos',
          sesion: 'admin',
          params: { nombre: 'Frenos' },
          body: { porcentaje: 10 },
          status: 200,
          respuesta: { actualizados: 0 },
        },
        {
          titulo: 'Falta el porcentaje',
          sesion: 'admin',
          params: { nombre: 'Frenos' },
          body: {},
          status: 400,
          respuesta: {
            error: 'El porcentaje es obligatorio',
            detalles: [{ campo: 'porcentaje', mensaje: 'El porcentaje es obligatorio' }],
          },
        },
        {
          titulo: 'Porcentaje no valido',
          sesion: 'admin',
          params: { nombre: 'Frenos' },
          body: { porcentaje: 0 },
          status: 400,
          respuesta: {
            error: 'El porcentaje debe ser mayor a 0',
            detalles: [{ campo: 'porcentaje', mensaje: 'El porcentaje debe ser mayor a 0' }],
          },
        },
        {
          titulo: 'Nombre inexistente',
          sesion: 'admin',
          params: { nombre: 'Cubiertas' },
          body: { porcentaje: 10 },
          status: 404,
          respuesta: { error: 'No existe una categoria con el nombre Cubiertas' },
        },
      ],
    },
  },
};
