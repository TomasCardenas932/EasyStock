import { useEffect, useId, useRef, useState, type SubmitEvent } from 'react'
import Boton from './Boton.jsx'
import { ACCIONES, CAMPO, CONTROL, DESCRIPCION, ERROR, FORM } from '../clases.js'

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
    <form className={FORM} onSubmit={handleSubmit} noValidate>
      <p className={DESCRIPCION}>{descripcion}</p>

      <div className={CAMPO}>
        <label htmlFor={id}>{etiqueta}</label>
        <input
          className={CONTROL}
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
          <span id={`${id}-error`} className={ERROR}>
            {error}
          </span>
        )}
      </div>

      <div className={ACCIONES}>
        <Boton type="button" variante="secundario" onClick={onCancelar} disabled={buscando}>
          Cancelar
        </Boton>
        <Boton type="submit" variante="primario" disabled={buscando}>
          {buscando ? 'Buscando...' : 'Buscar'}
        </Boton>
      </div>
    </form>
  )
}

export default BuscarPorClave
