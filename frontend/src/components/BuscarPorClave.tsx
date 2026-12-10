import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import './abm.css'

// T: lo que devuelve obtener (el registro encontrado).
type Props<T> = {
  descripcion: string
  etiqueta: string
  placeholder: string
  mensajeVacio: string
  obtener: (clave: string) => Promise<T>
  onEncontrado: (registro: T) => void
  onCancelar: () => void
}

const BuscarPorClave = <T,>({
  descripcion,
  etiqueta,
  placeholder,
  mensajeVacio,
  obtener,
  onEncontrado,
  onCancelar,
}: Props<T>) => {
  const [clave, setClave] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [buscando, setBuscando] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()

  // Enfoca el campo tambien al volver desde la confirmacion de baja.
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!clave.trim()) {
      setError(mensajeVacio)
      return
    }

    setBuscando(true)
    setError(null)
    try {
      onEncontrado(await obtener(clave))
    } catch (err) {
      setError((err as Error).message)
      setBuscando(false)
    }
  }

  return (
    <form className="abm-form" onSubmit={handleSubmit} noValidate>
      <p className="form-descripcion">{descripcion}</p>

      <div className="form-campo">
        <label htmlFor={id}>{etiqueta}</label>
        <input
          ref={inputRef}
          id={id}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={clave}
          onChange={(e) => {
            setClave(e.target.value)
            setError(null)
          }}
          disabled={buscando}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          data-autofocus=""
        />
        {error && (
          <span id={`${id}-error`} className="form-error">
            {error}
          </span>
        )}
      </div>

      <div className="form-acciones">
        <button type="button" className="btn btn-secundario" onClick={onCancelar} disabled={buscando}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primario" disabled={buscando}>
          {buscando ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
    </form>
  )
}

export default BuscarPorClave
