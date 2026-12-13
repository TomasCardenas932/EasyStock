import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import BuscarPorClave from '../BuscarPorClave.jsx'
import { ApiError } from '../../api/http.js'
import { obtenerProducto, type Candidato, type Producto } from '../../api/productos.js'
import Boton from '../Boton.jsx'
import { ACCIONES, CAMPO, CONTROL, DESCRIPCION, ERROR_GENERAL, FORM } from '../../clases.js'

type ElegirProps = {
  codigo: string
  candidatos: Candidato[]
  onEncontrado: (producto: Producto) => void
  onVolver: () => void
}

// Segundo paso cuando el codigo esta en mas de un proveedor: se elige de cual
// es el articulo y se lo busca con ese proveedor.
const ElegirProveedor = ({ codigo, candidatos, onEncontrado, onVolver }: ElegirProps) => {
  const [elegido, setElegido] = useState(String(candidatos[0].id))
  const [error, setError] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)
  const selectRef = useRef<HTMLSelectElement>(null)
  const id = useId()

  useEffect(() => {
    selectRef.current?.focus()
  }, [])

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    // elegido sale de las opciones del selector, que son los candidatos.
    const candidato = candidatos.find((c) => String(c.id) === elegido)!

    setBuscando(true)
    setError(null)
    try {
      onEncontrado(await obtenerProducto(codigo, candidato.proveedorId))
    } catch (err) {
      setError((err as Error).message)
      setBuscando(false)
    }
  }

  return (
    <form className={FORM} onSubmit={handleSubmit} noValidate>
      <p className={DESCRIPCION}>
        El codigo <strong className="font-mono">{codigo}</strong> esta cargado en {candidatos.length}{' '}
        proveedores. Elegi de cual es el articulo.
      </p>

      <div className={CAMPO}>
        <label htmlFor={id}>Proveedor</label>
        <select
          className={CONTROL}
          ref={selectRef}
          id={id}
          value={elegido}
          onChange={(e) => setElegido(e.target.value)}
          disabled={buscando}
        >
          {candidatos.map((candidato) => (
            <option key={candidato.id} value={String(candidato.id)}>
              {candidato.proveedor ?? 'Sin proveedor'}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className={ERROR_GENERAL} role="alert">
          {error}
        </p>
      )}

      <div className={ACCIONES}>
        <Boton type="button" variante="secundario" onClick={onVolver} disabled={buscando}>
          Volver
        </Boton>
        <Boton type="submit" variante="primario" disabled={buscando}>
          {buscando ? 'Buscando...' : 'Continuar'}
        </Boton>
      </div>
    </form>
  )
}

type Props = {
  descripcion: string
  onEncontrado: (producto: Producto) => void
  onCancelar: () => void
}

// Busca el articulo por codigo para modificarlo o darlo de baja. Si el codigo
// se repite entre proveedores, el backend no opera sobre ninguno y devuelve
// los candidatos (BRD, regla 13): se pide elegir el proveedor.
const BuscarProducto = ({ descripcion, onEncontrado, onCancelar }: Props) => {
  // Mientras se elige el proveedor.
  const [repetido, setRepetido] = useState<{ codigo: string; candidatos: Candidato[] } | null>(null)

  const obtener = async (codigo: string) => {
    try {
      return await obtenerProducto(codigo)
    } catch (err) {
      const datos = err instanceof ApiError ? (err.datos as { candidatos?: Candidato[] } | null) : null
      if (!datos?.candidatos) throw err
      setRepetido({ codigo: codigo.trim(), candidatos: datos.candidatos })
      return null
    }
  }

  if (repetido) {
    return (
      <ElegirProveedor
        codigo={repetido.codigo}
        candidatos={repetido.candidatos}
        onEncontrado={onEncontrado}
        onVolver={() => setRepetido(null)}
      />
    )
  }

  return (
    <BuscarPorClave
      descripcion={descripcion}
      etiqueta="Codigo del articulo"
      placeholder="Ej: FIL-0001"
      mensajeVacio="Ingresa el codigo del articulo"
      obtener={obtener}
      onEncontrado={(producto) => producto && onEncontrado(producto)}
      onCancelar={onCancelar}
    />
  )
}

export default BuscarProducto
