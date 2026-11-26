// En la version de escritorio el servidor corre dentro del programa; en
// desarrollo es el backend aparte (npm run dev).
const SIN_CONEXION =
  'No se pudo conectar con el servidor. Cerra y volve a abrir EasyStock (en desarrollo, verifica que el backend este corriendo).'

// El token de la sesion vive en sessionStorage: sobrevive a recargar la
// pagina, pero al cerrar la pestana (o el programa de escritorio) hay que
// volver a iniciar sesion. Si el navegador bloquea el storage, la sesion dura
// hasta recargar.
const CLAVE_TOKEN = 'easystock.token'
let tokenEnMemoria = null

const leerToken = () => {
  try {
    return sessionStorage.getItem(CLAVE_TOKEN) ?? tokenEnMemoria
  } catch {
    return tokenEnMemoria
  }
}

export const hayToken = () => leerToken() !== null

export const guardarToken = (token) => {
  tokenEnMemoria = token
  try {
    sessionStorage.setItem(CLAVE_TOKEN, token)
  } catch {
    // Queda solo en memoria.
  }
}

export const borrarToken = () => {
  tokenEnMemoria = null
  try {
    sessionStorage.removeItem(CLAVE_TOKEN)
  } catch {
    // No habia nada guardado.
  }
}

// Lo registra el proveedor de sesion: cuando el backend rechaza el token
// (vencido o invalido) la app vuelve a la pantalla de inicio de sesion.
let avisarSesionVencida = () => {}

export const alVencerSesion = (callback) => {
  avisarSesionVencida = callback
}

// datos: el cuerpo completo de la respuesta, para los errores que traen algo
// mas que el mensaje (por ejemplo, los candidatos de un codigo repetido).
export class ApiError extends Error {
  constructor(mensaje, status, detalles = [], datos = null) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.detalles = detalles
    this.datos = datos
  }
}

export const request = async (url, { body, ...options } = {}) => {
  const token = leerToken()
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(url, {
      ...options,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError(SIN_CONEXION, 0)
  }

  // Un 401 con token es una sesion que ya no vale. Sin token es el inicio de
  // sesion rechazado: lo muestra la pantalla de login.
  if (res.status === 401 && token) {
    borrarToken()
    avisarSesionVencida()
  }

  if (res.status === 204) return null

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(data?.error ?? SIN_CONEXION, res.status, data?.detalles ?? [], data)
  }
  return data
}
