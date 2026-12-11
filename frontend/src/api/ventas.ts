import { request } from './http.js'

const BASE = '/api/ventas'

// Codigo, nombre y precio (en pesos) los toma el backend de la base al
// registrar la venta.
export type Venta = {
  id: number
  articulos: { productoId: number; codigo: string; nombre: string; precio: number; cantidad: number }[]
  total: number
  usuarioId: number | null
  usuarioNombre: string | null
  fecha: string
}

// Solo viajan el producto y la cantidad: el backend toma codigo, nombre y
// precio de la base y calcula el total.
const registrarVenta = (articulos: { productoId: number; cantidad: number }[]) =>
  request<Venta>(BASE, { method: 'POST', body: { articulos } })

export { registrarVenta }
