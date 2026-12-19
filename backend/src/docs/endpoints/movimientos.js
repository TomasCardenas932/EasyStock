// Movimientos (routes/movimientos.js). Las respuestas de los casos son las que
// dio la API al correr las pruebas contra la base de ejemplo.
const { ref, lista } = require('../esquemas');

const MOVIMIENTOS = 'Movimientos';
const ARTICULOS = 'Articulos';

module.exports = {
  '/movimientos': {
    get: {
      etiqueta: 'Movimientos',
      resumen: 'Registro de operaciones',
      descripcion:
        'Del mas nuevo al mas viejo, filtrado por fecha o por numero de identificador, y como mucho los 500 mas recientes. Cada movimiento guarda el usuario que hizo la operacion.',
      permisos: [MOVIMIENTOS],
      parametros: [
        {
          name: 'buscar',
          in: 'query',
          description:
            'Fecha (dd/mm/aaaa, o el comienzo: "24/10") o numero de identificador ("#3"). El dia y el mes de un digito se completan con un cero. Sin texto trae los mas recientes.',
          schema: { type: 'string' },
        },
      ],
      respuesta: lista('Movimiento'),
      casos: [
        {
          titulo: 'Busqueda por identificador',
          sesion: 'admin',
          query: { buscar: '#3' },
          status: 200,
          respuesta: [
            {
              id: 52,
              identificador: 'baja#3',
              tipo: 'baja',
              entidad: 'proveedor',
              detalle: 'Accesorios Rider SRL',
              cantidad: null,
              referencia: null,
              usuarioId: 1,
              usuarioNombre: 'Tomas Cardenas',
              fecha: '2026-10-27T02:18:01.912Z',
            },
            {
              id: 47,
              identificador: 'modificacion#3',
              tipo: 'modificacion',
              entidad: 'producto',
              detalle: 'FIL-0001 - Filtro de aceite Honda CG 150',
              cantidad: null,
              referencia: null,
              usuarioId: 1,
              usuarioNombre: 'Tomas Cardenas',
              fecha: '2026-10-27T02:18:01.307Z',
            },
            {
              id: 27,
              identificador: 'venta#3',
              tipo: 'venta',
              entidad: 'producto',
              detalle: 'KIT-0002 - Kit de transmision Honda CG 150',
              cantidad: -1,
              referencia: null,
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-21T14:40:01.000Z',
            },
            {
              id: 3,
              identificador: 'alta#3',
              tipo: 'alta',
              entidad: 'proveedor',
              detalle: 'Lubricantes del Centro',
              cantidad: null,
              referencia: null,
              usuarioId: 2,
              usuarioNombre: 'Martina Gomez',
              fecha: '2026-10-19T12:07:38.000Z',
            },
          ],
        },
        {
          titulo: 'Busqueda por fecha',
          sesion: 'admin',
          query: { buscar: '21/10/2026' },
          status: 200,
          respuesta: [
            {
              id: 28,
              identificador: 'venta#4',
              tipo: 'venta',
              entidad: 'producto',
              detalle: 'CUB-0001 - Cubierta trasera 90/90-18',
              cantidad: -1,
              referencia: null,
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-21T14:40:01.000Z',
            },
            {
              id: 27,
              identificador: 'venta#3',
              tipo: 'venta',
              entidad: 'producto',
              detalle: 'KIT-0002 - Kit de transmision Honda CG 150',
              cantidad: -1,
              referencia: null,
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-21T14:40:01.000Z',
            },
          ],
        },
        {
          titulo: 'Comienzo de la fecha',
          sesion: 'admin',
          query: { buscar: '25/10' },
          status: 200,
          respuesta: [
            {
              id: 36,
              identificador: 'venta#12',
              tipo: 'venta',
              entidad: 'producto',
              detalle: 'LUB-0003 - Lubricante de cadena en aerosol 400 ml',
              cantidad: -2,
              referencia: null,
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-25T13:20:04.000Z',
            },
            {
              id: 35,
              identificador: 'venta#11',
              tipo: 'venta',
              entidad: 'producto',
              detalle: 'FIL-0001 - Filtro de aceite Honda CG 150',
              cantidad: -1,
              referencia: null,
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-25T13:20:04.000Z',
            },
          ],
        },
        {
          titulo: 'Busqueda no valida',
          sesion: 'admin',
          query: { buscar: 'aceite' },
          status: 400,
          respuesta: {
            error: 'Busca por fecha (dd/mm/aaaa) o por numero de identificador (#302)',
            detalles: [
              {
                campo: 'buscar',
                mensaje: 'Busca por fecha (dd/mm/aaaa) o por numero de identificador (#302)',
              },
            ],
          },
        },
      ],
    },
  },

  '/movimientos/entradas': {
    post: {
      etiqueta: 'Movimientos',
      resumen: 'Entrada de stock',
      descripcion:
        'Suma las unidades al stock del articulo y registra la entrada, con la factura o el remito como referencia opcional (regla 7). Responde con el movimiento y con el articulo y su stock nuevo.',
      permisos: [MOVIMIENTOS],
      cuerpo: ref('EntradaStock'),
      respuesta: ref('EntradaRegistrada'),
      casos: [
        {
          titulo: 'Entrada con referencia',
          sesion: 'admin',
          body: { productoId: 7, cantidad: 6, referencia: 'Remito 0001-00004512' },
          status: 201,
          respuesta: {
            movimiento: {
              id: 57,
              identificador: 'entrada#1',
              tipo: 'entrada',
              entidad: 'producto',
              detalle: 'KIT-0002 - Kit de transmision Honda CG 150',
              cantidad: 6,
              referencia: 'Remito 0001-00004512',
              usuarioId: 1,
              usuarioNombre: 'Tomas Cardenas',
              fecha: '2026-10-27T02:18:02.232Z',
            },
            producto: {
              id: 7,
              codigo: 'KIT-0002',
              nombre: 'Kit de transmision Honda CG 150',
              stock: 6,
              costo: 26500,
              porcentajePublico: 50.19,
              porcentajePublico2: null,
              porcentajePublico3: null,
              porcentajePublico4: null,
              precioPublico: 39800,
              precioPublico2: null,
              precioPublico3: null,
              precioPublico4: null,
              umbralMinimo: 4,
              proveedorId: 2,
              categoriaId: null,
              createdAt: '2026-10-26T19:26:29.804Z',
              updatedAt: '2026-10-27T02:18:02.228Z',
            },
          },
        },
        {
          titulo: 'Entrada sin referencia',
          sesion: 'admin',
          body: { productoId: 13, cantidad: 12 },
          status: 201,
          respuesta: {
            movimiento: {
              id: 58,
              identificador: 'entrada#2',
              tipo: 'entrada',
              entidad: 'producto',
              detalle: 'LIQ-0001 - Liquido de frenos DOT 4 250 ml',
              cantidad: 12,
              referencia: null,
              usuarioId: 1,
              usuarioNombre: 'Tomas Cardenas',
              fecha: '2026-10-27T02:18:02.277Z',
            },
            producto: {
              id: 13,
              codigo: 'LIQ-0001',
              nombre: 'Liquido de frenos DOT 4 250 ml',
              stock: 12,
              costo: 4100,
              porcentajePublico: 63.41,
              porcentajePublico2: null,
              porcentajePublico3: null,
              porcentajePublico4: null,
              precioPublico: 6700,
              precioPublico2: null,
              precioPublico3: null,
              precioPublico4: null,
              umbralMinimo: 6,
              proveedorId: 4,
              categoriaId: null,
              createdAt: '2026-10-26T19:26:30.119Z',
              updatedAt: '2026-10-27T02:18:02.274Z',
            },
          },
        },
        {
          titulo: 'Cantidad en cero',
          sesion: 'admin',
          body: { productoId: 7, cantidad: 0 },
          status: 400,
          respuesta: {
            error: 'La cantidad debe ser mayor a 0',
            detalles: [{ campo: 'cantidad', mensaje: 'La cantidad debe ser mayor a 0' }],
          },
        },
        {
          titulo: 'Articulo inexistente',
          sesion: 'admin',
          body: { productoId: 999, cantidad: 1 },
          status: 404,
          respuesta: { error: 'El articulo de la entrada ya no existe' },
        },
      ],
    },
  },

  '/movimientos/pedidos': {
    post: {
      etiqueta: 'Articulos',
      resumen: 'Pedido desde Excel',
      descripcion:
        'A cada articulo, buscado por su codigo, le suma la cantidad al stock (una entrada en Movimientos) y le pone el costo nuevo (una modificacion, si cambio). Entran todos o ninguno: cada error trae en campo la posicion en la lista (productos.0.costo es la primera fila de datos). Se carga desde la pantalla de Articulos.',
      permisos: [ARTICULOS],
      cuerpo: ref('Pedido'),
      respuesta: ref('PedidoRegistrado'),
      casos: [
        {
          titulo: 'Pedido con costo nuevo',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'LUB-0002', cantidad: 12, costo: 7200 },
              // Mismo costo: solo suma stock.
              { codigo: 'CAM-0001', cantidad: '10', costo: 6100 },
            ],
          },
          status: 201,
          respuesta: { actualizados: 2 },
        },
        {
          titulo: 'Filas con errores',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'LUB-0002', cantidad: 0, costo: 7200 },
              { codigo: 'CAM-0001', cantidad: 5, costo: '$6100' },
            ],
          },
          status: 400,
          respuesta: {
            error: 'La cantidad debe ser mayor a 0',
            detalles: [
              { campo: 'productos.0.cantidad', mensaje: 'La cantidad debe ser mayor a 0' },
              { campo: 'productos.1.costo', mensaje: 'El costo debe ser un numero entero' },
            ],
          },
        },
        {
          titulo: 'Codigos que no se pueden usar',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'FIL-0001', cantidad: 4, costo: 3300 },
              { codigo: 'XXX-9999', cantidad: 1, costo: 100 },
              { codigo: 'LUB-0002', cantidad: 6, costo: 7200 },
              { codigo: 'LUB-0002', cantidad: 2, costo: 7200 },
            ],
          },
          status: 409,
          respuesta: {
            error: 'Hay 2 articulos con ese codigo, de distintos proveedores',
            detalles: [
              {
                campo: 'productos.0.codigo',
                mensaje: 'Hay 2 articulos con ese codigo, de distintos proveedores',
              },
              { campo: 'productos.1.codigo', mensaje: 'No existe un articulo con ese codigo' },
              { campo: 'productos.3.codigo', mensaje: 'El codigo esta repetido en la lista' },
            ],
          },
        },
        {
          titulo: 'Lista vacia',
          sesion: 'admin',
          body: { productos: [] },
          status: 400,
          respuesta: {
            error: 'La lista de articulos no puede estar vacia',
            detalles: [
              { campo: 'productos', mensaje: 'La lista de articulos no puede estar vacia' },
            ],
          },
        },
      ],
    },
  },
};
