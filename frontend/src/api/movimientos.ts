import { request, type OpcionesRequest } from './http.js'
import type { FilaExcel, Producto } from './productos.js'

const BASE = '/api/movimientos'

export type Movimiento = {
  id: number
  // Tipo, "#" y numero dentro del tipo (alta#1, entrada#3...). El de
  // una compra es el de su venta.
  identificador: string
  tipo: 'alta' | 'baja' | 'modificacion' | 'venta' | 'compra' | 'entrada'
  entidad: 'producto' | 'proveedor' | 'categoria' | 'cliente' | 'venta'
  detalle: string
  // Unidades que cambiaron en el stock.
  cantidad: number | null
  // Factura o remito de una entrada.
  referencia: string | null
  // Venta de una compra, para ver sus articulos.
  ventaId: number | null
  usuarioId: number | null
  usuarioNombre: string | null
  fecha: string
}

export type Entrada = { productoId: number; cantidad: number; referencia?: string | null }

// Movimientos que devuelve como mucho el listado: el backend corta en el
// mismo numero (LIMITE en controllers/movimientosController.js).
export const LIMITE_MOVIMIENTOS = 500

// Busca solo por fecha (dd/mm/aaaa o su principio) o por numero de
// identificador (#302). Trae los LIMITE_MOVIMIENTOS mas recientes.
const listarMovimientos = (buscar = '', options?: OpcionesRequest) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request<Movimiento[]>(BASE + query, options)
}

// Suma unidades al stock de un articulo. Responde con el movimiento (el de
// una entrada siempre trae cantidad) y el articulo con su stock nuevo.
const registrarEntrada = (entrada: Entrada) =>
  request<{ movimiento: Movimiento & { cantidad: number }; producto: Producto }>(`${BASE}/entradas`, {
    method: 'POST',
    body: entrada,
  })

// Pedido desde Excel: [{ codigo, cantidad, costo }]. Suma las cantidades al
// stock y reemplaza los costos; responde con cuantos articulos actualizo.
const registrarPedido = (productos: FilaExcel[]) =>
  request<{ actualizados: number }>(`${BASE}/pedidos`, { method: 'POST', body: { productos } })

export { listarMovimientos, registrarEntrada, registrarPedido }
