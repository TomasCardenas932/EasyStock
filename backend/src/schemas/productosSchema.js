const Joi = require('joi');
const { esquemaBusqueda } = require('./busquedaSchema');

const texto = (etiqueta) => Joi.string().trim().label(etiqueta);
const enteroNoNegativo = (etiqueta) => Joi.number().integer().min(0).label(etiqueta);
// Opcionales: null (o '') deja el campo vacio.
const opcional = (etiqueta) => enteroNoNegativo(etiqueta).allow(null).empty('');

// Porcentaje que un precio al publico le suma al costo: con decimales, y
// negativo si el precio va por debajo del costo.
const porcentaje = (etiqueta) =>
  Joi.number().min(-100).label(etiqueta).allow(null).empty('').messages({
    'number.base': '{#label} debe ser un numero',
    'number.min': '{#label} no puede ser menor a -100',
  });

const CAMPOS = {
  codigo: texto('El codigo').required(),
  nombre: texto('El nombre').required(),
  // Sin stock, el modelo lo da de alta en 0.
  stock: enteroNoNegativo('El stock'),
  costo: enteroNoNegativo('El costo').required(),
  // Los precios al publico se calculan con el costo y estos porcentajes. Se
  // puede cargar solo el costo y fijar el precio despues (BRD v1.2, regla 2).
  porcentajePublico: porcentaje('El porcentaje 1'),
  porcentajePublico2: porcentaje('El porcentaje 2'),
  porcentajePublico3: porcentaje('El porcentaje 3'),
  porcentajePublico4: porcentaje('El porcentaje 4'),
  // Sin umbral el articulo no genera avisos de reposicion (BRD v1.3, AR-8).
  umbralMinimo: opcional('El umbral minimo'),
  proveedorId: opcional('El proveedor'),
  categoriaId: opcional('La categoria'),
};

// Carga desde Excel: solo estos campos. Todos quedan con stock 0 y con el
// proveedor elegido (sin el, sin proveedor); los codigos repetidos los frena
// verificarCodigosImportados.
const esquemaImportacion = Joi.object({
  proveedorId: CAMPOS.proveedorId,
  productos: Joi.array()
    .items(
      Joi.object({
        codigo: CAMPOS.codigo,
        nombre: CAMPOS.nombre,
        costo: CAMPOS.costo,
        // Las listas traen el precio en pesos: se guarda como porcentaje del
        // costo (importarProductos), que con costo 0 no se puede calcular.
        precioPublico: opcional('El precio publico').when('costo', {
          is: 0,
          then: Joi.valid(null).messages({ 'any.only': '{#label} necesita un costo mayor a 0' }),
        }),
      })
    )
    .min(1)
    .required()
    .label('La lista de articulos'),
});

// Listado: el texto del buscador y, opcional, solo los articulos de una
// categoria o de un proveedor (su id).
const idFiltro = (etiqueta) =>
  Joi.number().integer().min(1).label(etiqueta).messages({ 'number.min': '{#label} no es valido' });
const esquemaListado = esquemaBusqueda.keys({
  categoriaId: idFiltro('La categoria'),
  proveedorId: idFiltro('El proveedor'),
});

const esquemaCodigo = Joi.object({ codigo: texto('El codigo').required() });

// Proveedor del articulo de :codigo, para cuando el codigo se repite entre
// proveedores (BRD, regla 13): su id, o "ninguno" para el articulo sin
// proveedor. Sin el parametro, el codigo solo tiene que alcanzar.
const esquemaProveedorDelCodigo = Joi.object({
  proveedorId: Joi.alternatives()
    .try(
      Joi.number().integer().min(1).messages({ 'number.min': '{#label} no es valido' }),
      Joi.string().valid('ninguno')
    )
    .label('El proveedor')
    .messages({ 'alternatives.types': '{#label} debe ser un id o "ninguno"' }),
});

const esquemaAlta = Joi.object(CAMPOS);

// En la modificacion viajan solo los campos que cambian.
const esquemaModificacion = esquemaAlta.fork(['codigo', 'nombre', 'costo'], (campo) =>
  campo.optional()
);

module.exports = {
  esquemaListado,
  esquemaCodigo,
  esquemaProveedorDelCodigo,
  esquemaAlta,
  esquemaModificacion,
  esquemaImportacion,
};
