import { createContext, useContext } from 'react'
import type { UsuarioSesion } from '../api/sesion.js'

// usuario: undefined mientras se verifica el token guardado, null sin sesion.
// permisos: los nombres de los permisos del rol.
type Sesion = {
  usuario: UsuarioSesion | null | undefined
  permisos: string[]
  cerradaAMano: boolean
  iniciar: (email: string, contrasena: string) => Promise<void>
  cerrar: () => void
}

export const SesionContext = createContext<Sesion>({
  usuario: null,
  permisos: [],
  cerradaAMano: false,
  iniciar: async () => {},
  cerrar: () => {},
})

export const useSesion = () => useContext(SesionContext)
