// Ventas (routes/ventas.js). Las respuestas de los casos son las que dio la API
// al correr las pruebas contra la base de ejemplo.
const { ref, lista } = require('../esquemas');

module.exports = {
  '/ventas': {
    post: {
      etiqueta: 'Ventas',
      resumen: 'Registro de venta',
      descripcion:
        'Descuenta el stock de lo vendido y guarda la venta con su cliente, la forma de pago y el usuario de la sesion; queda en Movimientos como una sola compra. Codigo, nombre y precio salen de la base. Si un articulo no tiene precio o no alcanza el stock no se registra nada (reglas 2 y 5).',
      permisos: ['Ventas'],
      cuerpo: ref('VentaAlta'),
      respuesta: ref('Venta'),
      casos: [
        {
          titulo: 'Venta registrada',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 4, cantidad: 2 }, { productoId: 8, cantidad: 1 }] },
          status: 201,
          respuesta: {
            id: 7,
            articulos: [
              {
                productoId: 4,
                codigo: 'BUJ-0001',
                nombre: 'Bujia NGK C7HSA',
                precio: 4500,
                cantidad: 2,
              },
              {
                productoId: 8,
                codigo: 'CAD-0001',
                nombre: 'Cadena 428H x 118 eslabones',
                precio: 23900,
                cantidad: 1,
              },
            ],
            total: 32900,
            clienteId: 0,
            clienteNombre: 'Mostrador',
            formaPago: 'efectivo',
            usuarioId: 3,
            usuarioNombre: 'Juan Lopez',
            fecha: '2026-10-27T02:18:01.986Z',
          },
        },
        {
          titulo: 'Articulo repetido en la venta',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 10, cantidad: 1 }, { productoId: 10, cantidad: 2 }] },
          status: 201,
          respuesta: {
            id: 8,
            articulos: [
              {
                productoId: 10,
                codigo: 'LUB-0001',
                nombre: 'Aceite 4T 10W40 1L',
                precio: 12500,
                cantidad: 1,
              },
              {
                productoId: 10,
                codigo: 'LUB-0001',
                nombre: 'Aceite 4T 10W40 1L',
                precio: 12500,
                cantidad: 2,
              },
            ],
            total: 37500,
            clienteId: 0,
            clienteNombre: 'Mostrador',
            formaPago: 'efectivo',
            usuarioId: 3,
            usuarioNombre: 'Juan Lopez',
            fecha: '2026-10-27T02:18:02.028Z',
          },
        },
        {
          titulo: 'Sin articulos',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [] },
          status: 400,
          respuesta: {
            error: 'La venta tiene que tener al menos un articulo',
            detalles: [
              { campo: 'articulos', mensaje: 'La venta tiene que tener al menos un articulo' },
            ],
          },
        },
        {
          titulo: 'Sin forma de pago',
          sesion: 'empleado',
          body: { articulos: [{ productoId: 4, cantidad: 1 }] },
          status: 400,
          respuesta: {
            error: 'La forma de pago es obligatoria',
            detalles: [{ campo: 'formaPago', mensaje: 'La forma de pago es obligatoria' }],
          },
        },
        {
          titulo: 'Forma de pago no valida',
          sesion: 'empleado',
          body: { formaPago: 'trueque', articulos: [{ productoId: 4, cantidad: 1 }] },
          status: 400,
          respuesta: {
            error: 'La forma de pago no es valida',
            detalles: [{ campo: 'formaPago', mensaje: 'La forma de pago no es valida' }],
          },
        },
        {
          titulo: 'Cuenta corriente sin cliente',
          sesion: 'empleado',
          body: { formaPago: 'cuenta_corriente', articulos: [{ productoId: 4, cantidad: 1 }] },
          status: 400,
          respuesta: { error: 'Para vender en cuenta corriente hay que elegir un cliente' },
        },
        {
          titulo: 'Cantidad en cero',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 4, cantidad: 0 }] },
          status: 400,
          respuesta: {
            error: 'La cantidad debe ser mayor a 0',
            detalles: [
              { campo: 'articulos.0.cantidad', mensaje: 'La cantidad debe ser mayor a 0' },
            ],
          },
        },
        {
          titulo: 'Articulo sin precio',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 20, cantidad: 1 }] },
          status: 400,
          respuesta: {
            error: 'El articulo EMB-0001 no tiene precio al publico: asignale uno antes de venderlo',
          },
        },
        {
          titulo: 'Articulo inexistente',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 999, cantidad: 1 }] },
          status: 404,
          respuesta: { error: 'Uno de los articulos de la venta ya no existe' },
        },
        {
          titulo: 'Cliente inexistente',
          sesion: 'empleado',
          body: { clienteId: 999, formaPago: 'efectivo', articulos: [{ productoId: 4, cantidad: 1 }] },
          status: 404,
          respuesta: { error: 'El cliente de la venta ya no existe' },
        },
        {
          titulo: 'Stock insuficiente',
          sesion: 'empleado',
          body: { formaPago: 'efectivo', articulos: [{ productoId: 4, cantidad: 1 }, { productoId: 18, cantidad: 5 }] },
          status: 409,
          respuesta: { error: 'No hay stock suficiente de CUB-0001: se pidieron 5 y hay 3' },
        },
      ],
    },
    get: {
      etiqueta: 'Ventas',
      resumen: 'Ventas de un cliente',
      descripcion:
        'De la mas nueva a la mas vieja, y como mucho las 500 mas recientes. desde y hasta son dias (aaaa-mm-dd), los dos incluidos y opcionales.',
      permisos: ['Comprobantes'],
      parametros: [
        {
          name: 'clienteId',
          in: 'query',
          required: true,
          description: '0 es el Mostrador',
          schema: { type: 'integer' },
        },
        { name: 'desde', in: 'query', schema: { type: 'string', format: 'date' } },
        { name: 'hasta', in: 'query', schema: { type: 'string', format: 'date' } },
      ],
      respuesta: lista('Venta'),
      casos: [
        {
          titulo: 'Entre dos dias',
          sesion: 'admin',
          query: { clienteId: 0, desde: '2026-10-21', hasta: '2026-10-22' },
          status: 200,
          respuesta: [
            {
              id: 3,
              articulos: [
                {
                  productoId: 13,
                  codigo: 'LIQ-0001',
                  nombre: 'Liquido de frenos DOT 4 250 ml',
                  precio: 6700,
                  cantidad: 2,
                },
                {
                  productoId: 15,
                  codigo: 'PAS-0002',
                  nombre: 'Pastillas de freno traseras Honda Titan 150',
                  precio: 9800,
                  cantidad: 2,
                },
              ],
              total: 33000,
              clienteId: 0,
              clienteNombre: 'Mostrador',
              formaPago: 'efectivo',
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-22T19:05:00.000Z',
            },
            {
              id: 2,
              articulos: [
                {
                  productoId: 7,
                  codigo: 'KIT-0002',
                  nombre: 'Kit de transmision Honda CG 150',
                  precio: 39800,
                  cantidad: 1,
                },
                {
                  productoId: 18,
                  codigo: 'CUB-0001',
                  nombre: 'Cubierta trasera 90/90-18',
                  precio: 54000,
                  cantidad: 1,
                },
              ],
              total: 93800,
              clienteId: 0,
              clienteNombre: 'Mostrador',
              formaPago: 'efectivo',
              usuarioId: 3,
              usuarioNombre: 'Juan Lopez',
              fecha: '2026-10-21T14:40:00.000Z',
            },
          ],
        },
        {
          titulo: 'Cliente sin ventas',
          sesion: 'admin',
          query: { clienteId: 999 },
          status: 200,
          respuesta: [],
        },
        {
          titulo: 'Falta el cliente',
          sesion: 'admin',
          query: { desde: '2026-10-21' },
          status: 400,
          respuesta: {
            error: 'El cliente es obligatorio',
            detalles: [{ campo: 'clienteId', mensaje: 'El cliente es obligatorio' }],
          },
        },
        {
          titulo: 'Fecha no valida',
          sesion: 'admin',
          query: { clienteId: 0, desde: '2026-13-01' },
          status: 400,
          respuesta: {
            error: 'La fecha desde no es una fecha valida (aaaa-mm-dd)',
            detalles: [
              { campo: 'desde', mensaje: 'La fecha desde no es una fecha valida (aaaa-mm-dd)' },
            ],
          },
        },
        {
          titulo: 'Periodo al reves',
          sesion: 'admin',
          query: { clienteId: 0, desde: '2026-10-22', hasta: '2026-10-21' },
          status: 400,
          respuesta: {
            error: 'La fecha desde no puede ser posterior a la fecha hasta',
            detalles: [
              { campo: 'hasta', mensaje: 'La fecha desde no puede ser posterior a la fecha hasta' },
            ],
          },
        },
      ],
    },
  },

  '/ventas/{id}': {
    get: {
      etiqueta: 'Ventas',
      resumen: 'Una venta',
      descripcion:
        'La venta con sus articulos, como se registro. La usan las pantallas de Movimientos, con el ventaId del movimiento, y de Comprobantes para inspeccionar una compra.',
      permisos: ['Movimientos', 'Comprobantes'],
      parametros: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
      respuesta: ref('Venta'),
      casos: [
        {
          titulo: 'Venta con dos articulos',
          sesion: 'admin',
          params: { id: 7 },
          status: 200,
          respuesta: {
            id: 7,
            articulos: [
              {
                productoId: 4,
                codigo: 'BUJ-0001',
                nombre: 'Bujia NGK C7HSA',
                precio: 4500,
                cantidad: 2,
              },
              {
                productoId: 8,
                codigo: 'CAD-0001',
                nombre: 'Cadena 428H x 118 eslabones',
                precio: 23900,
                cantidad: 1,
              },
            ],
            total: 32900,
            clienteId: 0,
            clienteNombre: 'Mostrador',
            formaPago: 'efectivo',
            usuarioId: 3,
            usuarioNombre: 'Juan Lopez',
            fecha: '2026-10-27T02:18:01.986Z',
          },
        },
        {
          titulo: 'Id no valido',
          sesion: 'admin',
          params: { id: 'abc' },
          status: 400,
          respuesta: {
            error: 'La venta debe ser un numero entero',
            detalles: [{ campo: 'id', mensaje: 'La venta debe ser un numero entero' }],
          },
        },
        {
          titulo: 'Id inexistente',
          sesion: 'admin',
          params: { id: 999 },
          status: 404,
          respuesta: { error: 'No existe una venta con el id 999' },
        },
      ],
    },
  },
};
