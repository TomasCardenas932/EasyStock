// Cuentas con porcentajes de los formularios, sobre el texto de los campos.

export const ENTERO_NO_NEGATIVO = /^\d+$/

// Porcentaje que un precio le suma al costo, con coma o con punto: 40, 7,5 o
// 54.286. Negativo si el precio va por debajo del costo.
export const PORCENTAJE_PRECIO = /^-?\d+([.,]\d+)?$/

export const aNumero = (texto: string) => Number(texto.trim().replace(',', '.'))

// Precio al publico en pesos enteros. Es la cuenta del backend
// (utils/precios.js), que es la que vale: aca solo se muestra mientras se
// escribe. null si alguno de los dos falta o no es valido.
export const precioConPorcentaje = (costo: string, porcentaje: string) =>
  ENTERO_NO_NEGATIVO.test(costo.trim()) && PORCENTAJE_PRECIO.test(porcentaje.trim())
    ? Math.round((Number(costo) * (100 + aNumero(porcentaje))) / 100)
    : null
