import { request, type OpcionesRequest } from './http.js'

const BASE = '/api/categorias'

export type Categoria = {
  id: number
  nombre: string
  // Al darla de baja, sus articulos quedan sin categoria.
  cantidadArticulos: number
  createdAt: string
  updatedAt: string
}

export type DatosCategoria = { nombre: string }

// Igual que api/proveedores.ts: el nombre es unico e identifica a la categoria.
const urlCategoria = (nombre: string) => `${BASE}/${encodeURIComponent(nombre.trim())}`

const listarCategorias = (buscar = '', options?: OpcionesRequest) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request<Categoria[]>(BASE + query, options)
}

const obtenerCategoria = (nombre: string) => request<Categoria>(urlCategoria(nombre))

const crearCategoria = (datos: DatosCategoria) =>
  request<Categoria>(BASE, { method: 'POST', body: datos })

const actualizarCategoria = (nombre: string, datos: DatosCategoria) =>
  request<Categoria>(urlCategoria(nombre), { method: 'PUT', body: datos })

const eliminarCategoria = (nombre: string) =>
  request<null>(urlCategoria(nombre), { method: 'DELETE' })

// Sube el costo de todos los articulos de la categoria; responde { actualizados }.
const aumentarCostoCategoria = (nombre: string, porcentaje: number) =>
  request<{ actualizados: number }>(`${urlCategoria(nombre)}/aumento`, {
    method: 'POST',
    body: { porcentaje },
  })

export {
  aumentarCostoCategoria,
  eliminarCategoria,
  urlCategoria,
  listarCategorias,
  actualizarCategoria,
  obtenerCategoria,
  crearCategoria,
}
