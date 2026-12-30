import { request, type OpcionesRequest } from './http.js'

const BASE = '/api/ventas'

// Las mismas que acepta el backend (backend/src/config/formasPago.js).
export type FormaPago = 'efectivo' | 'transferencia' | 'debito' | 'credito' | 'cuenta_corriente'

// Codigo, nombre y precio (en pesos) los toma el backend de la base al
// registrar la venta.
export type Venta = {
  id: number
  articulos: { productoId: number; codigo: string; nombre: string; precio: number; cantidad: number }[]
  total: number
  clienteId: number
  clienteNombre: string
  // Uso interno, no se muestra. null en las ventas anteriores a este dato.
  formaPago: FormaPago | null
  usuarioId: number | null
  usuarioNombre: string | null
  fecha: string
}

// clienteId: 0 es el Mostrador. De cada articulo viajan solo el producto y la
// cantidad: el backend toma codigo, nombre y precio de la base y calcula el
// total.
const registrarVenta = (
  clienteId: number,
  formaPago: FormaPago,
  articulos: { productoId: number; cantidad: number }[],
) => request<Venta>(BASE, { method: 'POST', body: { clienteId, formaPago, articulos } })

// Ventas que devuelve como mucho el listado: el backend corta en el mismo
// numero (LIMITE en controllers/ventasController.js).
export const LIMITE_VENTAS = 500

// Dias aaaa-mm-dd, los dos incluidos; '' no filtra.
export type Periodo = { desde: string; hasta: string }

// Ventas de un cliente, de la mas nueva a la mas vieja. Trae las LIMITE_VENTAS
// mas recientes del periodo.
const listarVentas = (clienteId: number, { desde, hasta }: Periodo, options?: OpcionesRequest) =>
  request<Venta[]>(
    `${BASE}?${new URLSearchParams({ clienteId: String(clienteId), desde, hasta })}`,
    options,
  )

const obtenerVenta = (id: number, options?: OpcionesRequest) =>
  request<Venta>(`${BASE}/${id}`, options)

export { registrarVenta, listarVentas, obtenerVenta }
