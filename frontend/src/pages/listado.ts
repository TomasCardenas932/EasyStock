import { useEffect, useState } from 'react'
import type { OpcionesRequest } from '../api/http.js'

// Pide la lista para el texto buscado. Tiene que ser siempre la misma funcion
// (una de api/ o un useCallback): cuando cambia, la lista se vuelve a pedir.
type Listar<T> = (buscar: string, opciones: OpcionesRequest) => Promise<T[]>

// Lista de una pantalla con buscador. Espera a que se deje de escribir para
// pedirla y cancela el pedido anterior. El error es el mensaje que arma
// http.ts: el del backend, o el de sin conexion.
export function useListado<T>(listar: Listar<T>) {
  const [lista, setLista] = useState<T[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  const [busquedaAplicada, setBusquedaAplicada] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function cargar() {
      try {
        setLista(await listar(busquedaAplicada, { signal: controller.signal }))
        setError(null)
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setCargando(false)
      }
    }

    cargar()
    return () => controller.abort()
  }, [listar, busquedaAplicada, version])

  // Espera a que el usuario deje de escribir antes de consultar al backend.
  useEffect(() => {
    const timer = setTimeout(() => setBusquedaAplicada(busqueda), 300)
    return () => clearTimeout(timer)
  }, [busqueda])

  return {
    lista,
    cargando,
    error,
    busqueda,
    setBusqueda,
    busquedaAplicada,
    recargar: () => setVersion((v) => v + 1),
    // Al pasar a otra lista (otra tabla del catalogo) no queda nada de la
    // anterior: ni las filas, ni la busqueda, ni el error.
    reiniciar: () => {
      setLista([])
      setCargando(true)
      setError(null)
      setBusqueda('')
      setBusquedaAplicada('')
    },
  }
}

// Aviso de exito que se va solo a los 4 segundos.
export function useAviso() {
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(timer)
  }, [aviso])

  return [aviso, setAviso] as const
}
