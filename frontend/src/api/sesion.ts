import { borrarToken, guardarToken, request } from './http.js'
import type { Permiso, RolResumen } from './roles.js'
import type { Usuario } from './usuarios.js'

// El usuario de la sesion trae tambien los permisos de su rol.
export type UsuarioSesion = Omit<Usuario, 'rol'> & {
  rol: (RolResumen & { permisos: Permiso[] }) | null
}

const BASE = '/api/sesion'

// Devuelve el usuario, con su rol y permisos. El token queda guardado y viaja
// en todas las llamadas siguientes.
const iniciarSesion = async (email: string, contrasena: string) => {
  const { token, usuario } = await request<{ token: string; usuario: UsuarioSesion }>(BASE, {
    method: 'POST',
    body: { email, contrasena },
  })
  guardarToken(token)
  return usuario
}

const obtenerSesion = () => request<UsuarioSesion>(BASE)

// El token no se guarda en el backend: alcanza con olvidarlo.
const cerrarSesion = () => borrarToken()

export { cerrarSesion, iniciarSesion, obtenerSesion }
