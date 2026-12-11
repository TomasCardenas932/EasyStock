import { request, type OpcionesRequest } from './http.js'
import type { Producto } from './productos.js'

// Las listas traen el proveedor de cada articulo, pero no la categoria.
type ArticuloResumen = Omit<Producto, 'categoria'>

export type Resumen = {
  articulos: number
  sinStock: number
  // Sin stock, o con el stock igual o menor a su umbral.
  paraReponer: number
  sinPrecio: number
  // Los 6 mas urgentes de reponer.
  reponer: ArticuloResumen[]
  // Los primeros 6 por codigo.
  articulosSinPrecio: ArticuloResumen[]
}

// Cantidad de articulos cargados, sin stock, para reponer y sin precio al
// publico.
const obtenerResumen = (options?: OpcionesRequest) => request<Resumen>('/api/dashboard', options)

export { obtenerResumen }
