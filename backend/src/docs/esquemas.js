// Esquemas de los datos que entran y salen de la API, para la documentacion
// de Swagger (docs/openapi.js). Siguen a los esquemas Joi de schemas/ y a los
// modelos de models/.
const FORMAS_PAGO = Object.values(require('../config/formasPago'));

const ref = (nombre) => ({ $ref: `#/components/schemas/${nombre}` });
const lista = (nombre) => ({ type: 'array', items: ref(nombre) });

const entero = (description) => ({ type: 'integer', description });
const enteroOpcional = (description) => ({ type: 'integer', nullable: true, description });
const texto = (description) => ({ type: 'string', description });
const fecha = (description) => ({ type: 'string', format: 'date-time', description });

const FECHAS = {
  createdAt: fecha('Alta del registro'),
  updatedAt: fecha('Ultima modificacion'),
};

// Contrasena de un alta o una modificacion de usuario (schemas/usuariosSchema.js).
const CONTRASENA_NUEVA = {
  type: 'string',
  format: 'password',
  minLength: 6,
  pattern: '^\\S+$',
  description: 'Al menos 6 caracteres, sin espacios',
};

// Datos de contacto de un proveedor (schemas/proveedoresSchema.js): null los
// deja sin dato.
const textoOpcional = (description) => ({ type: 'string', nullable: true, description });
const CONTACTO_PROVEEDOR = {
  contacto: textoOpcional('Persona o telefono'),
  direccion: textoOpcional(),
  paginaWeb: textoOpcional(),
  email: { ...textoOpcional(), format: 'email' },
};

// Datos de un cliente (schemas/clientesSchema.js).
const DATOS_CLIENTE = {
  codigo: texto('No se puede repetir. El 0 es del Mostrador'),
  nombre: texto('Nombre completo'),
  telefono: textoOpcional(),
  direccion: textoOpcional(),
};

// Precios al publico de un articulo: se guardan los porcentajes y los precios
// se calculan (utils/precios.js). El 2, el 3 y el 4 no cuentan para saber si esta
// sin precio ni se usan en las ventas.
const porcentajeOpcional = (description) => ({ type: 'number', minimum: -100, nullable: true, description });
const PORCENTAJES = {
  porcentajePublico: porcentajeOpcional('Se le suma al costo. null (o vacio) deja el articulo sin precio'),
  porcentajePublico2: porcentajeOpcional('Como el primero, para el precio 2'),
  porcentajePublico3: porcentajeOpcional('Como el primero, para el precio 3'),
  porcentajePublico4: porcentajeOpcional('Como el primero, para el precio 4'),
};
const PRECIOS = {
  precioPublico: enteroOpcional(
    'En pesos, calculado con el costo y su porcentaje. Sin precio no se puede vender (regla 2).'
  ),
  precioPublico2: enteroOpcional('Calculado, en pesos'),
  precioPublico3: enteroOpcional('Calculado, en pesos'),
  precioPublico4: enteroOpcional('Calculado, en pesos'),
};

const ESQUEMAS = {
  Error: {
    type: 'object',
    required: ['error'],
    properties: {
      error: texto('Mensaje para mostrarle al usuario'),
      detalles: {
        type: 'array',
        description: 'Un mensaje por cada campo con problemas',
        items: {
          type: 'object',
          properties: { campo: texto('Campo del cuerpo o del parametro'), mensaje: texto() },
        },
      },
      candidatos: {
        type: 'array',
        description: 'Articulos con el codigo pedido, cuando se repite entre proveedores (regla 13)',
        items: {
          type: 'object',
          properties: {
            id: entero(),
            proveedorId: enteroOpcional(),
            proveedor: { type: 'string', nullable: true },
          },
        },
      },
    },
  },

  Credenciales: {
    type: 'object',
    required: ['email', 'contrasena'],
    properties: {
      email: { type: 'string', format: 'email', description: 'Sin distinguir mayusculas' },
      contrasena: { type: 'string', format: 'password' },
    },
  },
  Sesion: {
    type: 'object',
    properties: {
      token: texto('Token para el encabezado "Authorization: Bearer <token>". Vence a las 8 horas.'),
      usuario: ref('UsuarioDeLaSesion'),
    },
  },
  UsuarioDeLaSesion: {
    allOf: [
      ref('Usuario'),
      {
        type: 'object',
        properties: {
          rol: {
            type: 'object',
            nullable: true,
            properties: { id: entero(), nombre: texto(), permisos: lista('PermisoResumen') },
          },
        },
      },
    ],
  },

  ProveedorResumen: {
    type: 'object',
    nullable: true,
    properties: { id: entero(), nombre: texto() },
  },
  CategoriaResumen: {
    type: 'object',
    nullable: true,
    properties: { id: entero(), nombre: texto() },
  },
  Producto: {
    type: 'object',
    properties: {
      id: entero(),
      codigo: texto('Se repite solo entre proveedores distintos'),
      nombre: texto(),
      stock: entero(),
      costo: entero('En pesos'),
      ...PORCENTAJES,
      ...PRECIOS,
      umbralMinimo: enteroOpcional('Sin umbral solo se sugiere reponer cuando no hay stock'),
      proveedorId: enteroOpcional(),
      categoriaId: enteroOpcional(),
      ...FECHAS,
      proveedor: ref('ProveedorResumen'),
      categoria: ref('CategoriaResumen'),
    },
  },
  ProductoAlta: {
    type: 'object',
    required: ['codigo', 'nombre', 'costo'],
    properties: {
      codigo: texto(),
      nombre: texto(),
      stock: entero('Sin stock, el articulo se da de alta con 0'),
      costo: entero(),
      ...PORCENTAJES,
      umbralMinimo: enteroOpcional('null (o vacio) lo deja sin umbral'),
      proveedorId: enteroOpcional('null (o vacio) lo deja sin proveedor'),
      categoriaId: enteroOpcional('null (o vacio) lo deja sin categoria'),
    },
  },
  ProductosImportacion: {
    type: 'object',
    required: ['productos'],
    properties: {
      proveedorId: enteroOpcional('Proveedor de todos los articulos. null (o sin el) los deja sin proveedor'),
      productos: {
        type: 'array',
        minItems: 1,
        description: 'Filas del Excel, en orden. Todos se dan de alta con stock 0.',
        items: {
          type: 'object',
          required: ['codigo', 'nombre', 'costo'],
          properties: {
            codigo: texto(),
            nombre: texto(),
            costo: entero(),
            precioPublico: enteroOpcional(
              'En pesos: se guarda como porcentaje del costo. null (o vacio) lo deja sin precio'
            ),
          },
        },
      },
    },
  },
  ProductosImportados: {
    type: 'object',
    properties: { creados: entero('Cantidad de articulos dados de alta') },
  },
  ProductoModificacion: {
    type: 'object',
    description: 'Solo los campos que cambian',
    properties: {
      codigo: texto(),
      nombre: texto(),
      stock: entero(),
      costo: entero(),
      ...PORCENTAJES,
      umbralMinimo: enteroOpcional(),
      proveedorId: enteroOpcional(),
      categoriaId: enteroOpcional(),
    },
  },

  Proveedor: {
    type: 'object',
    properties: {
      id: entero(),
      nombre: texto(),
      ...CONTACTO_PROVEEDOR,
      ...FECHAS,
      cantidadArticulos: entero('Articulos que tiene asociados: con alguno no se puede dar de baja'),
    },
  },
  ProveedorDatos: {
    type: 'object',
    required: ['nombre'],
    properties: { nombre: texto('No se puede repetir'), ...CONTACTO_PROVEEDOR },
  },
  ProveedorModificacion: {
    type: 'object',
    properties: { nombre: texto('No se puede repetir'), ...CONTACTO_PROVEEDOR },
  },

  Categoria: {
    type: 'object',
    properties: {
      id: entero(),
      nombre: texto(),
      ...FECHAS,
      cantidadArticulos: entero('Articulos de la categoria: al darla de baja quedan sin categoria'),
    },
  },
  CategoriaDatos: {
    type: 'object',
    required: ['nombre'],
    properties: { nombre: texto('No se puede repetir') },
  },
  CategoriaModificacion: {
    type: 'object',
    properties: { nombre: texto('No se puede repetir') },
  },

  Cliente: {
    type: 'object',
    properties: { id: entero(), ...DATOS_CLIENTE, ...FECHAS },
  },
  ClienteDatos: {
    type: 'object',
    required: ['codigo', 'nombre'],
    properties: DATOS_CLIENTE,
  },
  ClienteModificacion: {
    type: 'object',
    properties: DATOS_CLIENTE,
  },

  Aumento: {
    type: 'object',
    required: ['porcentaje'],
    properties: {
      porcentaje: {
        type: 'number',
        description: 'Porcentaje que sube el costo, mayor a 0 y hasta 1000. Acepta decimales.',
      },
    },
  },
  AumentoAplicado: {
    type: 'object',
    properties: { actualizados: entero('Cantidad de articulos de la categoria o del proveedor') },
  },

  Venta: {
    type: 'object',
    properties: {
      id: entero(),
      articulos: {
        type: 'array',
        description: 'Codigo, nombre y precio tomados de la base al registrar la venta',
        items: {
          type: 'object',
          properties: {
            productoId: entero(),
            codigo: texto(),
            nombre: texto(),
            precio: entero(),
            cantidad: entero(),
          },
        },
      },
      total: entero(),
      clienteId: entero('0 es el Mostrador'),
      clienteNombre: texto('Nombre del cliente al momento de la venta'),
      formaPago: {
        type: 'string',
        nullable: true,
        enum: [...FORMAS_PAGO, null],
        description: 'null en las ventas anteriores a este dato',
      },
      usuarioId: enteroOpcional('Usuario de la sesion que registro la venta'),
      usuarioNombre: { type: 'string', nullable: true },
      fecha: fecha(),
    },
  },
  VentaAlta: {
    type: 'object',
    required: ['formaPago', 'articulos'],
    properties: {
      clienteId: entero('Cliente de la venta. Sin este campo, o con 0, es el Mostrador'),
      formaPago: {
        type: 'string',
        enum: FORMAS_PAGO,
        description: 'cuenta_corriente, solo con un cliente que no sea el Mostrador',
      },
      articulos: {
        type: 'array',
        minItems: 1,
        items: {
          type: 'object',
          required: ['productoId', 'cantidad'],
          properties: { productoId: entero(), cantidad: { type: 'integer', minimum: 1 } },
        },
      },
    },
  },

  Movimiento: {
    type: 'object',
    properties: {
      id: entero(),
      identificador: texto(
        'Tipo, "#" y numero dentro del tipo (alta#1, entrada#3...). El de una compra es el de su venta'
      ),
      tipo: { type: 'string', enum: ['alta', 'baja', 'modificacion', 'venta', 'compra', 'entrada'] },
      entidad: { type: 'string', enum: ['producto', 'proveedor', 'categoria', 'cliente', 'venta'] },
      detalle: texto(),
      cantidad: enteroOpcional('Unidades que cambiaron en el stock'),
      referencia: { type: 'string', nullable: true, description: 'Factura o remito de una entrada' },
      ventaId: enteroOpcional('Venta de una compra (GET /ventas/{id})'),
      usuarioId: enteroOpcional('Usuario de la sesion que hizo la operacion'),
      usuarioNombre: { type: 'string', nullable: true },
      fecha: fecha(),
    },
  },
  EntradaStock: {
    type: 'object',
    required: ['productoId', 'cantidad'],
    properties: {
      productoId: entero(),
      cantidad: { type: 'integer', minimum: 1 },
      referencia: { type: 'string', nullable: true, maxLength: 100 },
    },
  },
  EntradaRegistrada: {
    type: 'object',
    properties: { movimiento: ref('Movimiento'), producto: ref('Producto') },
  },
  Pedido: {
    type: 'object',
    required: ['productos'],
    properties: {
      productos: {
        type: 'array',
        minItems: 1,
        description: 'Filas del Excel, en orden.',
        items: {
          type: 'object',
          required: ['codigo', 'cantidad', 'costo'],
          properties: {
            codigo: texto('Codigo de un solo articulo'),
            cantidad: entero('Unidades que se suman al stock, 1 o mas'),
            costo: entero('Reemplaza al costo anterior'),
          },
        },
      },
    },
  },
  PedidoRegistrado: {
    type: 'object',
    properties: { actualizados: entero('Cantidad de articulos que sumaron stock') },
  },

  Dashboard: {
    type: 'object',
    properties: {
      articulos: entero('Articulos cargados'),
      sinStock: entero(),
      paraReponer: entero('Sin stock, o con el stock igual o menor a su umbral'),
      sinPrecio: entero(),
      reponer: { ...lista('Producto'), description: 'Los 6 mas urgentes de reponer' },
      articulosSinPrecio: { ...lista('Producto'), description: 'Los primeros 6 por codigo' },
    },
  },

  Usuario: {
    type: 'object',
    description: 'La contrasena nunca sale en las respuestas',
    properties: {
      id: entero(),
      nombre: texto(),
      apellido: texto(),
      email: { type: 'string', format: 'email' },
      telefono: { type: 'string', example: '11 12345678' },
      rolId: enteroOpcional(),
      ...FECHAS,
      rol: { type: 'object', nullable: true, properties: { id: entero(), nombre: texto() } },
    },
  },
  UsuarioAlta: {
    type: 'object',
    required: ['nombre', 'apellido', 'email', 'telefono', 'contrasena'],
    properties: {
      nombre: texto(),
      apellido: texto(),
      email: { type: 'string', format: 'email', description: 'No se puede repetir' },
      telefono: { type: 'string', pattern: '^\\d{2} \\d{8}$', example: '11 12345678' },
      contrasena: CONTRASENA_NUEVA,
      rolId: enteroOpcional('null (o vacio) deja al usuario sin rol'),
    },
  },
  UsuarioModificacion: {
    type: 'object',
    description: 'Solo los campos que cambian. Sin contrasena se conserva la que tenia.',
    properties: {
      nombre: texto(),
      apellido: texto(),
      email: { type: 'string', format: 'email', description: 'No se puede repetir' },
      telefono: { type: 'string', pattern: '^\\d{2} \\d{8}$' },
      contrasena: CONTRASENA_NUEVA,
      rolId: enteroOpcional(),
    },
  },

  Rol: {
    type: 'object',
    properties: { id: entero(), nombre: texto(), ...FECHAS, permisos: lista('PermisoResumen') },
  },
  RolAlta: {
    type: 'object',
    required: ['nombre'],
    properties: {
      nombre: texto(),
      permisoIds: { type: 'array', items: { type: 'integer' }, uniqueItems: true, default: [] },
    },
  },
  RolModificacion: {
    type: 'object',
    properties: { nombre: texto() },
  },
  RolPermisos: {
    type: 'object',
    required: ['permisoIds'],
    properties: {
      permisoIds: {
        type: 'array',
        description: 'Reemplaza a la lista anterior entera',
        items: { type: 'integer' },
        uniqueItems: true,
      },
    },
  },

  Permiso: {
    type: 'object',
    properties: { id: entero(), nombre: texto('El de una pantalla'), ...FECHAS },
  },
  PermisoResumen: {
    type: 'object',
    properties: { id: entero(), nombre: texto() },
  },
  PermisoDatos: {
    type: 'object',
    required: ['nombre'],
    properties: { nombre: texto('No se puede repetir') },
  },
  PermisoModificacion: {
    type: 'object',
    properties: { nombre: texto('No se puede repetir') },
  },
};

module.exports = { ESQUEMAS, ref, lista };
