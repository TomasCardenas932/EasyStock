import { request, type OpcionesRequest } from './http.js'
import type { RolResumen } from './roles.js'

// La contrasena nunca viene en las respuestas.
export type Usuario = {
  id: number
  nombre: string
  apellido: string
  email: string
  telefono: string
  rolId: number | null
  rol: RolResumen | null
  createdAt: string
  updatedAt: string
}

// Alta: todo obligatorio salvo el rol (sin rol viaja null o no viaja). La
// modificacion manda solo lo que cambia: sin contrasena se conserva la que
// tenia.
export type DatosUsuario = {
  nombre: string
  apellido: string
  email: string
  telefono: string
  contrasena: string
  rolId?: number | null
}

const BASE = '/api/usuarios'

// El nombre se puede repetir: cada usuario se identifica por su id.
const urlUsuario = (id: number) => `${BASE}/${id}`

const listarUsuarios = (buscar = '', options?: OpcionesRequest) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request<Usuario[]>(BASE + query, options)
}

const crearUsuario = (datos: DatosUsuario) =>
  request<Usuario>(BASE, { method: 'POST', body: datos })

const actualizarUsuario = (id: number, datos: Partial<DatosUsuario>) =>
  request<Usuario>(urlUsuario(id), { method: 'PUT', body: datos })

const eliminarUsuario = (id: number) => request<null>(urlUsuario(id), { method: 'DELETE' })

export { listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario }
