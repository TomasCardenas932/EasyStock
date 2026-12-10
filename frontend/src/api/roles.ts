import { request, type OpcionesRequest } from './http.js'

export type Permiso = { id: number; nombre: string }

// Como viene dentro de un usuario: sin permisos ni fechas.
export type RolResumen = { id: number; nombre: string }

export type Rol = RolResumen & { permisos: Permiso[]; createdAt: string; updatedAt: string }

// Roles con sus permisos, para elegir el de cada usuario.
const listarRoles = (options?: OpcionesRequest) => request<Rol[]>('/api/roles', options)

export { listarRoles }
