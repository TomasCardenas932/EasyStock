import type { Cliente } from '../../api/clientes.js'

// Tipos de venta. Los que no estan disponibles se pueden elegir, pero todavia
// llevan a una pantalla provisoria.
export const TIPOS = [
  { nombre: 'Factura', detalle: 'Registra la venta y descuenta el stock.', disponible: true },
  { nombre: 'Remito', detalle: 'Entrega de mercaderia al cliente.', disponible: false },
  { nombre: 'Presupuesto', detalle: 'Cotizacion de articulos para el cliente.', disponible: false },
] as const

export type TipoVenta = (typeof TIPOS)[number]
export type ClienteVenta = Pick<Cliente, 'id' | 'codigo' | 'nombre' | 'telefono'>

// Cliente 0, el de las ventas sin cliente. No viene en la lista del backend
// (backend/src/config/mostrador.js).
export const MOSTRADOR: ClienteVenta = { id: 0, codigo: '0', nombre: 'Mostrador', telefono: null }

export const VENTA_POR_DEFECTO: { tipo: TipoVenta; cliente: ClienteVenta } = {
  tipo: TIPOS[0],
  cliente: MOSTRADOR,
}

export const textoCliente = ({ codigo, nombre }: ClienteVenta) => `${codigo} - ${nombre}`
