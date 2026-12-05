import { request } from './http.js'

const BASE = '/api/categorias'

// Igual que api/proveedores.js: el nombre es unico e identifica a la categoria.
const urlCategoria = (nombre) => `${BASE}/${encodeURIComponent(nombre.trim())}`

const listarCategorias = (buscar = '', options) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request(BASE + query, options)
}

const obtenerCategoria = (nombre) => request(urlCategoria(nombre))

const crearCategoria = (datos) => request(BASE, { method: 'POST', body: datos })

const actualizarCategoria = (nombre, datos) =>
  request(urlCategoria(nombre), { method: 'PUT', body: datos })

const eliminarCategoria = (nombre) => request(urlCategoria(nombre), { method: 'DELETE' })

export {
  eliminarCategoria,
  urlCategoria,
  listarCategorias,
  actualizarCategoria,
  obtenerCategoria,
  crearCategoria,
}
