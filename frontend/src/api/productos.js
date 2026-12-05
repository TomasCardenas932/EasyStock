import { request } from './http.js'

const BASE = '/api/productos'

// El codigo se repite entre proveedores (BRD, regla 13): proveedorId indica
// de cual es el articulo, y null es el articulo sin proveedor. Sin
// proveedorId, el backend rechaza el codigo repetido con los candidatos.
const urlProducto = (codigo, proveedorId) => {
  const url = `${BASE}/${encodeURIComponent(codigo.trim())}`
  return proveedorId === undefined ? url : `${url}?proveedorId=${proveedorId ?? 'ninguno'}`
}

// filtros: { categoriaId } o { proveedorId }, para traer solo los articulos de
// esa categoria o de ese proveedor.
const listarProductos = (buscar = '', options, filtros = {}) => {
  const params = new URLSearchParams(filtros)
  if (buscar.trim()) params.set('buscar', buscar.trim())
  const query = params.toString()
  return request(query ? `${BASE}?${query}` : BASE, options)
}

const obtenerProducto = (codigo, proveedorId) => request(urlProducto(codigo, proveedorId))

const crearProducto = (datos) => request(BASE, { method: 'POST', body: datos })

// Carga desde Excel: todos los articulos en un pedido, con stock 0 y el
// proveedor proveedorId (null: sin proveedor).
const importarProductos = (productos, proveedorId) =>
  request(`${BASE}/importar`, { method: 'POST', body: { productos, proveedorId } })

const actualizarProducto = (codigo, proveedorId, datos) =>
  request(urlProducto(codigo, proveedorId), { method: 'PUT', body: datos })

const eliminarProducto = (codigo, proveedorId) =>
  request(urlProducto(codigo, proveedorId), { method: 'DELETE' })

export {
  eliminarProducto,
  urlProducto,
  listarProductos,
  actualizarProducto,
  obtenerProducto,
  crearProducto,
  importarProductos,
}
