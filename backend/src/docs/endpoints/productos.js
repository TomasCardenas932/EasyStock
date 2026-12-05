// Articulos (routes/productos.js). Las respuestas de los casos son las que dio
// la API al correr las pruebas contra la base de ejemplo.
const { ref, lista } = require('../esquemas');

const BUSCAR = {
  name: 'buscar',
  in: 'query',
  description: 'Parte del codigo o del nombre. Sin texto trae todos.',
  schema: { type: 'string' },
};

const CODIGO = {
  name: 'codigo',
  in: 'path',
  required: true,
  schema: { type: 'string' },
};

// BRD, regla 13: el codigo se puede repetir entre proveedores.
const PROVEEDOR_DEL_CODIGO = {
  name: 'proveedorId',
  in: 'query',
  description:
    'Proveedor del articulo, cuando el codigo se repite entre proveedores: su id, o "ninguno" para el articulo sin proveedor. Sin el parametro, si hay mas de un articulo con el codigo responde 409 con los candidatos.',
  schema: { oneOf: [{ type: 'integer', minimum: 1 }, { type: 'string', enum: ['ninguno'] }] },
};

const ARTICULOS = 'Articulos';

module.exports = {
  '/productos': {
    get: {
      etiqueta: 'Articulos',
      resumen: 'Lista de articulos',
      descripcion:
        'Ordenada por nombre y filtrada por codigo o nombre. Tambien la usan Ventas, para elegir que vender, y la entrada de stock de Movimientos.',
      permisos: [ARTICULOS, 'Ventas', 'Movimientos'],
      parametros: [BUSCAR],
      respuesta: lista('Producto'),
      casos: [
        {
          titulo: 'Busqueda por nombre',
          sesion: 'admin',
          query: { buscar: 'kit' },
          status: 200,
          respuesta: [
            {
              id: 20,
              codigo: 'EMB-0001',
              nombre: 'Kit de embrague Motomel Blitz 110',
              stock: 4,
              costo: 18500,
              precioPublico: null,
              umbralMinimo: 2,
              proveedorId: 2,
              createdAt: '2026-10-26T19:26:30.971Z',
              updatedAt: '2026-10-26T19:26:30.971Z',
              proveedor: { id: 2, nombre: 'Repuestos Andes' },
            },
            {
              id: 7,
              codigo: 'KIT-0002',
              nombre: 'Kit de transmision Honda CG 150',
              stock: 0,
              costo: 26500,
              precioPublico: 39800,
              umbralMinimo: 4,
              proveedorId: 2,
              createdAt: '2026-10-26T19:26:29.804Z',
              updatedAt: '2026-10-26T19:26:30.773Z',
              proveedor: { id: 2, nombre: 'Repuestos Andes' },
            },
            {
              id: 6,
              codigo: 'KIT-0001',
              nombre: 'Kit de transmision Yamaha YBR 125',
              stock: 6,
              costo: 28000,
              precioPublico: 42000,
              umbralMinimo: 3,
              proveedorId: 2,
              createdAt: '2026-10-26T19:26:29.752Z',
              updatedAt: '2026-10-26T19:26:29.752Z',
              proveedor: { id: 2, nombre: 'Repuestos Andes' },
            },
          ],
        },
        {
          titulo: 'Busqueda por codigo',
          sesion: 'admin',
          query: { buscar: 'FIL-0001' },
          status: 200,
          respuesta: [
            {
              id: 1,
              codigo: 'FIL-0001',
              nombre: 'Filtro de aceite Honda CG 150',
              stock: 24,
              costo: 3200,
              precioPublico: 5500,
              umbralMinimo: 8,
              proveedorId: 1,
              createdAt: '2026-10-26T19:26:29.478Z',
              updatedAt: '2026-10-26T19:26:30.844Z',
              proveedor: { id: 1, nombre: 'Distribuidora Moto Sur' },
            },
            {
              id: 9,
              codigo: 'FIL-0001',
              nombre: 'Filtro de aceite Honda CG 150',
              stock: 12,
              costo: 3000,
              precioPublico: 5400,
              umbralMinimo: 4,
              proveedorId: 2,
              createdAt: '2026-10-26T19:26:29.909Z',
              updatedAt: '2026-10-26T19:26:29.909Z',
              proveedor: { id: 2, nombre: 'Repuestos Andes' },
            },
          ],
        },
        {
          titulo: 'Desde Ventas, con el rol empleado',
          sesion: 'empleado',
          query: { buscar: 'cadena' },
          status: 200,
          respuesta: [
            {
              id: 8,
              codigo: 'CAD-0001',
              nombre: 'Cadena 428H x 118 eslabones',
              stock: 11,
              costo: 15400,
              precioPublico: 23900,
              umbralMinimo: 4,
              proveedorId: 2,
              createdAt: '2026-10-26T19:26:29.857Z',
              updatedAt: '2026-10-26T19:26:29.857Z',
              proveedor: { id: 2, nombre: 'Repuestos Andes' },
            },
            {
              id: 12,
              codigo: 'LUB-0003',
              nombre: 'Lubricante de cadena en aerosol 400 ml',
              stock: 7,
              costo: 5400,
              precioPublico: 8900,
              umbralMinimo: 8,
              proveedorId: 3,
              createdAt: '2026-10-26T19:26:30.067Z',
              updatedAt: '2026-10-26T19:26:30.846Z',
              proveedor: { id: 3, nombre: 'Lubricantes del Centro' },
            },
          ],
        },
        {
          titulo: 'Sin resultados',
          sesion: 'admin',
          query: { buscar: 'casco' },
          status: 200,
          respuesta: [],
        },
      ],
    },
    post: {
      etiqueta: 'Articulos',
      resumen: 'Alta de articulo',
      descripcion:
        'Registra el alta en Movimientos con el usuario de la sesion. El codigo se puede repetir solo entre proveedores distintos (regla 13).',
      permisos: [ARTICULOS],
      cuerpo: ref('ProductoAlta'),
      respuesta: ref('Producto'),
      casos: [
        {
          titulo: 'Alta con todos los datos',
          sesion: 'admin',
          body: {
            codigo: 'ACE-0001',
            nombre: 'Aceite 2T mezcla 1L',
            stock: 10,
            costo: 5200,
            precioPublico: 8900,
            umbralMinimo: 4,
            proveedorId: 3,
          },
          status: 201,
          respuesta: {
            id: 21,
            codigo: 'ACE-0001',
            nombre: 'Aceite 2T mezcla 1L',
            stock: 10,
            costo: 5200,
            precioPublico: 8900,
            umbralMinimo: 4,
            proveedorId: 3,
            createdAt: '2026-10-27T02:18:00.947Z',
            updatedAt: '2026-10-27T02:18:00.947Z',
            proveedor: { id: 3, nombre: 'Lubricantes del Centro' },
          },
        },
        {
          titulo: 'Alta sin precio ni proveedor',
          sesion: 'admin',
          body: { codigo: 'GEN-0001', nombre: 'Precintos plasticos x100', costo: 1500 },
          status: 201,
          respuesta: {
            id: 22,
            codigo: 'GEN-0001',
            nombre: 'Precintos plasticos x100',
            stock: 0,
            costo: 1500,
            precioPublico: null,
            umbralMinimo: null,
            proveedorId: null,
            createdAt: '2026-10-27T02:18:00.973Z',
            updatedAt: '2026-10-27T02:18:00.973Z',
            proveedor: null,
          },
        },
        {
          titulo: 'Codigo de otro proveedor',
          sesion: 'admin',
          body: {
            codigo: 'CAD-0001',
            nombre: 'Cadena 428H x 118 eslabones',
            costo: 14900,
            precioPublico: 23500,
            proveedorId: 1,
          },
          status: 201,
          respuesta: {
            id: 23,
            codigo: 'CAD-0001',
            nombre: 'Cadena 428H x 118 eslabones',
            stock: 0,
            costo: 14900,
            precioPublico: 23500,
            umbralMinimo: null,
            proveedorId: 1,
            createdAt: '2026-10-27T02:18:00.991Z',
            updatedAt: '2026-10-27T02:18:00.991Z',
            proveedor: { id: 1, nombre: 'Distribuidora Moto Sur' },
          },
        },
        {
          titulo: 'Faltan datos obligatorios',
          sesion: 'admin',
          body: { codigo: 'ACE-0002' },
          status: 400,
          respuesta: {
            error: 'El nombre es obligatorio',
            detalles: [
              { campo: 'nombre', mensaje: 'El nombre es obligatorio' },
              { campo: 'costo', mensaje: 'El costo es obligatorio' },
            ],
          },
        },
        {
          titulo: 'Valores negativos',
          sesion: 'admin',
          body: { codigo: 'ACE-0002', nombre: 'Aceite 2T 500 ml', stock: -1, costo: -5 },
          status: 400,
          respuesta: {
            error: 'El stock no puede ser negativo',
            detalles: [
              { campo: 'stock', mensaje: 'El stock no puede ser negativo' },
              { campo: 'costo', mensaje: 'El costo no puede ser negativo' },
            ],
          },
        },
        {
          titulo: 'Codigo repetido para el proveedor',
          sesion: 'admin',
          body: { codigo: 'KIT-0001', nombre: 'Kit de transmision', costo: 28000, proveedorId: 2 },
          status: 409,
          respuesta: {
            error: 'Ya existe un producto con ese codigo para ese proveedor',
            detalles: [
              {
                campo: 'codigo',
                mensaje: 'Ya existe un producto con ese codigo para ese proveedor',
              },
            ],
          },
        },
        {
          titulo: 'Codigo repetido sin proveedor',
          sesion: 'admin',
          body: { codigo: 'GEN-0001', nombre: 'Precintos plasticos x50', costo: 900 },
          status: 409,
          respuesta: {
            error: 'Ya existe un producto con ese codigo sin proveedor',
            detalles: [
              { campo: 'codigo', mensaje: 'Ya existe un producto con ese codigo sin proveedor' },
            ],
          },
        },
        {
          titulo: 'Proveedor inexistente',
          sesion: 'admin',
          body: { codigo: 'ACE-0003', nombre: 'Aceite 2T 4L', costo: 18000, proveedorId: 99 },
          status: 409,
          respuesta: {
            error: 'El proveedor indicado no existe o todavia tiene articulos asociados',
            detalles: [{ campo: 'proveedorId', mensaje: 'Selecciona un proveedor valido' }],
          },
        },
      ],
    },
  },

  '/productos/importar': {
    post: {
      etiqueta: 'Articulos',
      resumen: 'Carga de articulos desde Excel',
      descripcion:
        'Da de alta todos los articulos de la lista con stock 0 y con el proveedor indicado (sin proveedor si no viene), o ninguno si alguno tiene un error. Cada error trae en campo la posicion en la lista (productos.0.costo es la primera fila de datos). Registra cada alta en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      cuerpo: ref('ProductosImportacion'),
      respuesta: ref('ProductosImportados'),
      casos: [
        {
          titulo: 'Carga con y sin precio',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'RUL-0001', nombre: 'Ruleman 6201', costo: 3100, precioPublico: 5200 },
              { codigo: 'RUL-0002', nombre: 'Ruleman 6202', costo: '3400', precioPublico: null },
              // Otro proveedor ya lo tiene: sin proveedor se puede repetir (regla 13).
              { codigo: 'ZAP-0001', nombre: 'Zapatas de freno Honda Wave 110', costo: 4700 },
            ],
          },
          status: 201,
          respuesta: { creados: 3 },
        },
        {
          titulo: 'Carga para un proveedor',
          sesion: 'admin',
          body: {
            proveedorId: 4,
            productos: [
              {
                codigo: 'PAS-0003',
                nombre: 'Pastillas de freno delanteras Honda Wave 110',
                costo: 4900,
                precioPublico: 8200,
              },
            ],
          },
          status: 201,
          respuesta: { creados: 1 },
        },
        {
          titulo: 'Codigo ocupado en el proveedor',
          sesion: 'admin',
          body: {
            proveedorId: 4,
            productos: [{ codigo: 'LIQ-0001', nombre: 'Liquido de frenos DOT 4 500 ml', costo: 7300 }],
          },
          status: 409,
          respuesta: {
            error: 'Ya existe un producto con ese codigo para ese proveedor',
            detalles: [
              {
                campo: 'productos.0.codigo',
                mensaje: 'Ya existe un producto con ese codigo para ese proveedor',
              },
            ],
          },
        },
        {
          titulo: 'Proveedor inexistente',
          sesion: 'admin',
          body: {
            proveedorId: 99,
            productos: [{ codigo: 'RUL-0010', nombre: 'Ruleman 6301', costo: 3900 }],
          },
          status: 409,
          respuesta: {
            error: 'El proveedor indicado no existe o todavia tiene articulos asociados',
            detalles: [{ campo: 'proveedorId', mensaje: 'Selecciona un proveedor valido' }],
          },
        },
        {
          titulo: 'Filas con errores',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'RUL-0003', nombre: 'Ruleman 6203', costo: '$3600' },
              { codigo: 'RUL-0004', nombre: '', costo: 3900, precioPublico: -1 },
            ],
          },
          status: 400,
          respuesta: {
            error: 'El costo debe ser un numero entero',
            detalles: [
              { campo: 'productos.0.costo', mensaje: 'El costo debe ser un numero entero' },
              { campo: 'productos.1.nombre', mensaje: 'El nombre es obligatorio' },
              { campo: 'productos.1.precioPublico', mensaje: 'El precio publico no puede ser negativo' },
            ],
          },
        },
        {
          titulo: 'Codigos repetidos',
          sesion: 'admin',
          body: {
            productos: [
              { codigo: 'GEN-0001', nombre: 'Precintos plasticos x100', costo: 1500 },
              { codigo: 'RUL-0005', nombre: 'Ruleman 6205', costo: 4200 },
              { codigo: 'RUL-0005', nombre: 'Ruleman 6205 2RS', costo: 4500 },
            ],
          },
          status: 409,
          respuesta: {
            error: 'Ya existe un producto con ese codigo sin proveedor',
            detalles: [
              {
                campo: 'productos.0.codigo',
                mensaje: 'Ya existe un producto con ese codigo sin proveedor',
              },
              { campo: 'productos.2.codigo', mensaje: 'El codigo esta repetido en la lista' },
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

  '/productos/{codigo}': {
    get: {
      etiqueta: 'Articulos',
      resumen: 'Articulo por codigo',
      permisos: [ARTICULOS],
      parametros: [CODIGO, PROVEEDOR_DEL_CODIGO],
      respuesta: ref('Producto'),
      casos: [
        {
          titulo: 'Articulo encontrado',
          sesion: 'admin',
          params: { codigo: 'BUJ-0001' },
          status: 200,
          respuesta: {
            id: 4,
            codigo: 'BUJ-0001',
            nombre: 'Bujia NGK C7HSA',
            stock: 35,
            costo: 2600,
            precioPublico: 4500,
            umbralMinimo: 10,
            proveedorId: 1,
            createdAt: '2026-10-26T19:26:29.641Z',
            updatedAt: '2026-10-26T19:26:30.467Z',
            proveedor: { id: 1, nombre: 'Distribuidora Moto Sur' },
          },
        },
        {
          titulo: 'Codigo repetido, con el proveedor',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          query: { proveedorId: 2 },
          status: 200,
          respuesta: {
            id: 9,
            codigo: 'FIL-0001',
            nombre: 'Filtro de aceite Honda CG 150',
            stock: 12,
            costo: 3000,
            precioPublico: 5400,
            umbralMinimo: 4,
            proveedorId: 2,
            createdAt: '2026-10-26T19:26:29.909Z',
            updatedAt: '2026-10-26T19:26:29.909Z',
            proveedor: { id: 2, nombre: 'Repuestos Andes' },
          },
        },
        {
          titulo: 'Codigo repetido, sin el proveedor',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          status: 409,
          respuesta: {
            error: 'Hay 2 articulos con el codigo FIL-0001: indica de que proveedor es.',
            candidatos: [
              { id: 1, proveedorId: 1, proveedor: 'Distribuidora Moto Sur' },
              { id: 9, proveedorId: 2, proveedor: 'Repuestos Andes' },
            ],
          },
        },
        {
          titulo: 'Sin proveedor ("ninguno")',
          sesion: 'admin',
          params: { codigo: 'FIL-0002' },
          query: { proveedorId: 'ninguno' },
          status: 404,
          respuesta: { error: 'No existe un producto con el codigo FIL-0002 para ese proveedor' },
        },
        {
          titulo: 'Proveedor no valido',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          query: { proveedorId: 'abc' },
          status: 400,
          respuesta: {
            error: 'El proveedor debe ser un id o "ninguno"',
            detalles: [
              { campo: 'proveedorId', mensaje: 'El proveedor debe ser un id o "ninguno"' },
            ],
          },
        },
        {
          titulo: 'Codigo inexistente',
          sesion: 'admin',
          params: { codigo: 'XXX-9999' },
          status: 404,
          respuesta: { error: 'No existe un producto con el codigo XXX-9999' },
        },
      ],
    },
    put: {
      etiqueta: 'Articulos',
      resumen: 'Modificacion de articulo',
      descripcion:
        'Cambia solo los campos que viajan en el cuerpo y registra la modificacion en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      parametros: [CODIGO, PROVEEDOR_DEL_CODIGO],
      cuerpo: ref('ProductoModificacion'),
      respuesta: ref('Producto'),
      casos: [
        {
          titulo: 'Asignar precio y umbral',
          sesion: 'admin',
          params: { codigo: 'GEN-0001' },
          body: { precioPublico: 2500, umbralMinimo: 5 },
          status: 200,
          respuesta: {
            id: 22,
            codigo: 'GEN-0001',
            nombre: 'Precintos plasticos x100',
            stock: 0,
            costo: 1500,
            precioPublico: 2500,
            umbralMinimo: 5,
            proveedorId: null,
            createdAt: '2026-10-27T02:18:00.973Z',
            updatedAt: '2026-10-27T02:18:01.259Z',
            proveedor: null,
          },
        },
        {
          titulo: 'Codigo repetido, con el proveedor',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          query: { proveedorId: 2 },
          body: { precioPublico: 5600 },
          status: 200,
          respuesta: {
            id: 9,
            codigo: 'FIL-0001',
            nombre: 'Filtro de aceite Honda CG 150',
            stock: 12,
            costo: 3000,
            precioPublico: 5600,
            umbralMinimo: 4,
            proveedorId: 2,
            createdAt: '2026-10-26T19:26:29.909Z',
            updatedAt: '2026-10-27T02:18:01.305Z',
            proveedor: { id: 2, nombre: 'Repuestos Andes' },
          },
        },
        {
          titulo: 'Codigo repetido, sin el proveedor',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          body: { precioPublico: 5600 },
          status: 409,
          respuesta: {
            error: 'Hay 2 articulos con el codigo FIL-0001: indica de que proveedor es.',
            candidatos: [
              { id: 1, proveedorId: 1, proveedor: 'Distribuidora Moto Sur' },
              { id: 9, proveedorId: 2, proveedor: 'Repuestos Andes' },
            ],
          },
        },
        {
          titulo: 'Codigo ocupado en el proveedor',
          sesion: 'admin',
          params: { codigo: 'ACE-0001' },
          body: { codigo: 'LUB-0001' },
          status: 409,
          respuesta: {
            error: 'Ya existe un producto con ese codigo para ese proveedor',
            detalles: [
              {
                campo: 'codigo',
                mensaje: 'Ya existe un producto con ese codigo para ese proveedor',
              },
            ],
          },
        },
        {
          titulo: 'Costo negativo',
          sesion: 'admin',
          params: { codigo: 'ACE-0001' },
          body: { costo: -1 },
          status: 400,
          respuesta: {
            error: 'El costo no puede ser negativo',
            detalles: [{ campo: 'costo', mensaje: 'El costo no puede ser negativo' }],
          },
        },
        {
          titulo: 'Codigo inexistente',
          sesion: 'admin',
          params: { codigo: 'XXX-9999' },
          body: { stock: 5 },
          status: 404,
          respuesta: { error: 'No existe un producto con el codigo XXX-9999' },
        },
      ],
    },
    delete: {
      etiqueta: 'Articulos',
      resumen: 'Baja de articulo',
      descripcion: 'Registra la baja en Movimientos con el usuario de la sesion.',
      permisos: [ARTICULOS],
      parametros: [CODIGO, PROVEEDOR_DEL_CODIGO],
      casos: [
        { titulo: 'Baja', sesion: 'admin', params: { codigo: 'GEN-0001' }, status: 204 },
        {
          titulo: 'Codigo repetido, con el proveedor',
          sesion: 'admin',
          params: { codigo: 'CAD-0001' },
          query: { proveedorId: 1 },
          status: 204,
        },
        {
          titulo: 'Codigo repetido, sin el proveedor',
          sesion: 'admin',
          params: { codigo: 'FIL-0001' },
          status: 409,
          respuesta: {
            error: 'Hay 2 articulos con el codigo FIL-0001: indica de que proveedor es.',
            candidatos: [
              { id: 1, proveedorId: 1, proveedor: 'Distribuidora Moto Sur' },
              { id: 9, proveedorId: 2, proveedor: 'Repuestos Andes' },
            ],
          },
        },
        {
          titulo: 'Codigo inexistente',
          sesion: 'admin',
          params: { codigo: 'XXX-9999' },
          status: 404,
          respuesta: { error: 'No existe un producto con el codigo XXX-9999' },
        },
      ],
    },
  },
};
