import { request, type OpcionesRequest } from './http.js'

const BASE = '/api/proveedores'

// Datos de contacto, opcionales: null sin dato.
type Contacto = {
  contacto: string | null
  direccion: string | null
  paginaWeb: string | null
  email: string | null
}

export type Proveedor = Contacto & {
  id: number
  nombre: string
  // Con alguno no se puede dar de baja.
  cantidadArticulos: number
  createdAt: string
  updatedAt: string
}

export type DatosProveedor = Contacto & { nombre: string }

// El nombre es unico, asi que identifica al proveedor igual que el codigo a un
// articulo. Se codifica porque suele llevar espacios.
const urlProveedor = (nombre: string) => `${BASE}/${encodeURIComponent(nombre.trim())}`

const listarProveedores = (buscar = '', options?: OpcionesRequest) => {
  const query = buscar.trim() ? `?buscar=${encodeURIComponent(buscar.trim())}` : ''
  return request<Proveedor[]>(BASE + query, options)
}

const obtenerProveedor = (nombre: string) => request<Proveedor>(urlProveedor(nombre))

const crearProveedor = (datos: DatosProveedor) =>
  request<Proveedor>(BASE, { method: 'POST', body: datos })

const actualizarProveedor = (nombre: string, datos: DatosProveedor) =>
  request<Proveedor>(urlProveedor(nombre), { method: 'PUT', body: datos })

const eliminarProveedor = (nombre: string) =>
  request<null>(urlProveedor(nombre), { method: 'DELETE' })

// Sube el costo de todos los articulos del proveedor; responde { actualizados }.
const aumentarCostoProveedor = (nombre: string, porcentaje: number) =>
  request<{ actualizados: number }>(`${urlProveedor(nombre)}/aumento`, {
    method: 'POST',
    body: { porcentaje },
  })

export {
  aumentarCostoProveedor,
  eliminarProveedor,
  urlProveedor,
  listarProveedores,
  actualizarProveedor,
  obtenerProveedor,
  crearProveedor,
}
