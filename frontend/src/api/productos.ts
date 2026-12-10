import { request, type OpcionesRequest } from './http.js'

const BASE = '/api/productos'

// Importes en pesos, enteros. null: sin precio (no se puede vender), sin
// umbral, sin proveedor o sin categoria.
export type Producto = {
  id: number
  codigo: string
  nombre: string
  stock: number
  costo: number
  precioPublico: number | null
  umbralMinimo: number | null
  proveedorId: number | null
  categoriaId: number | null
  createdAt: string
  updatedAt: string
  proveedor: { id: number; nombre: string } | null
  categoria: { id: number; nombre: string } | null
}

export type DatosProducto = Omit<Producto, 'id' | 'createdAt' | 'updatedAt' | 'proveedor' | 'categoria'>

// Los articulos con un codigo repetido, en el 409 que responde el backend
// cuando no se dice de que proveedor es (ApiError.datos.candidatos).
export type Candidato = { id: number; proveedorId: number | null; proveedor: string | null }

// Una fila de un Excel, con las columnas ya ordenadas: el backend valida los
// valores.
export type FilaExcel = Record<string, unknown>

// El codigo se repite entre proveedores (BRD, regla 13): proveedorId indica
// de cual es el articulo, y null es el articulo sin proveedor. Sin
// proveedorId, el backend rechaza el codigo repetido con los candidatos.
const urlProducto = (codigo: string, proveedorId?: number | null) => {
  const url = `${BASE}/${encodeURIComponent(codigo.trim())}`
  return proveedorId === undefined ? url : `${url}?proveedorId=${proveedorId ?? 'ninguno'}`
}

// filtros: { categoriaId } o { proveedorId }, para traer solo los articulos de
// esa categoria o de ese proveedor.
const listarProductos = (buscar = '', options?: OpcionesRequest, filtros: Record<string, string> = {}) => {
  const params = new URLSearchParams(filtros)
  if (buscar.trim()) params.set('buscar', buscar.trim())
  const query = params.toString()
  return request<Producto[]>(query ? `${BASE}?${query}` : BASE, options)
}

const obtenerProducto = (codigo: string, proveedorId?: number | null) =>
  request<Producto>(urlProducto(codigo, proveedorId))

const crearProducto = (datos: DatosProducto) =>
  request<Producto>(BASE, { method: 'POST', body: datos })

// Carga desde Excel: todos los articulos en un pedido, con stock 0 y el
// proveedor proveedorId (null: sin proveedor).
const importarProductos = (productos: FilaExcel[], proveedorId: number | null) =>
  request<{ creados: number }>(`${BASE}/importar`, { method: 'POST', body: { productos, proveedorId } })

const actualizarProducto = (codigo: string, proveedorId: number | null, datos: Partial<DatosProducto>) =>
  request<Producto>(urlProducto(codigo, proveedorId), { method: 'PUT', body: datos })

const eliminarProducto = (codigo: string, proveedorId: number | null) =>
  request<null>(urlProducto(codigo, proveedorId), { method: 'DELETE' })

export {
  eliminarProducto,
  urlProducto,
  listarProductos,
  actualizarProducto,
  obtenerProducto,
  crearProducto,
  importarProductos,
}
