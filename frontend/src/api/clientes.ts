import { request, type OpcionesRequest } from './http.js'

// telefono y direccion son opcionales: null sin dato.
export type DatosCliente = {
  codigo: string
  nombre: string
  telefono: string | null
  direccion: string | null
}

export type Cliente = DatosCliente & {
  id: number
  createdAt: string
  updatedAt: string
}

const BASE = '/api/clientes'

// El codigo se puede modificar: cada cliente se identifica por su id.
const urlCliente = (id: number) => `${BASE}/${id}`

const listarClientes = (buscar = '', options?: OpcionesRequest) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request<Cliente[]>(BASE + query, options)
}

const crearCliente = (datos: DatosCliente) =>
  request<Cliente>(BASE, { method: 'POST', body: datos })

const actualizarCliente = (id: number, datos: DatosCliente) =>
  request<Cliente>(urlCliente(id), { method: 'PUT', body: datos })

const eliminarCliente = (id: number) => request<null>(urlCliente(id), { method: 'DELETE' })

export { listarClientes, crearCliente, actualizarCliente, eliminarCliente }
