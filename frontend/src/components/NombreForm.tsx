import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { ApiError } from '../api/http.js'
import Boton from './Boton.jsx'
import { ACCIONES, CAMPO, CONTROL, ERROR, ERROR_GENERAL, FORM, GRILLA, OPCIONAL, SPAN } from '../clases.js'

// Lo unico que guardan proveedores y categorias.
type Datos = { nombre: string }
type Campo = { name: keyof Datos; label: string; span: number; opcional?: boolean }
type Valores = Record<string, string>
type Errores = Record<string, string | undefined>

// Proveedores y categorias solo guardan su nombre: el formulario pide ese
// unico dato.
const CAMPOS: Campo[] = [{ name: 'nombre', label: 'Nombre', span: 6 }]

const valoresIniciales = (registro?: Datos): Valores =>
  Object.fromEntries(
    CAMPOS.map(({ name }) => [name, registro?.[name] == null ? '' : String(registro[name])]),
  )

const validar = (valores: Valores) => {
  const errores: Errores = {}
  for (const campo of CAMPOS) {
    if (!valores[campo.name].trim() && !campo.opcional) {
      errores[campo.name] = `${campo.label} es obligatorio`
    }
  }
  return errores
}

const aDatos = (valores: Valores): Datos => ({ nombre: valores.nombre.trim() })

type Props = {
  registro?: Datos
  placeholder: string
  textoGuardar: string
  onGuardar: (datos: Datos) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de proveedores y de
// categorias. registro: el que se modifica; placeholder: ejemplo de nombre.
const NombreForm = ({ registro, placeholder, textoGuardar, onGuardar, onCancelar }: Props) => {
  const [valores, setValores] = useState(() => valoresIniciales(registro))
  const [errores, setErrores] = useState<Errores>({})
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  // Enfoca el primer campo tambien cuando el formulario aparece en un segundo paso.
  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [])

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setValores((prev) => ({ ...prev, [name]: value }))
    setErrores((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorGeneral(null)

    const erroresLocales = validar(valores)
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) return

    setGuardando(true)
    try {
      await onGuardar(aDatos(valores))
    } catch (err) {
      const deCampo: Errores = {}
      if (err instanceof ApiError) {
        for (const { campo, mensaje } of err.detalles) {
          if (campo !== null && campo in valores) deCampo[campo] ??= mensaje
        }
      }
      setErrores(deCampo)
      if (Object.keys(deCampo).length === 0) setErrorGeneral((err as Error).message)
      setGuardando(false)
    }
  }

  return (
    <form ref={formRef} className={FORM} onSubmit={handleSubmit} noValidate>
      <div className={GRILLA}>
        {CAMPOS.map((campo) => {
          const id = `nombre-form-${campo.name}`
          const error = errores[campo.name]
          return (
            <div key={campo.name} className={`${CAMPO} ${SPAN[campo.span]}`}>
              <label htmlFor={id}>
                {campo.label}
                {campo.opcional && <span className={OPCIONAL}> (opcional)</span>}
              </label>
              <input
                className={CONTROL}
                id={id}
                name={campo.name}
                type="text"
                autoComplete="off"
                placeholder={placeholder}
                value={valores[campo.name]}
                onChange={handleChange}
                disabled={guardando}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                data-autofocus={campo.name === CAMPOS[0].name ? '' : undefined}
              />
              {error && (
                <span id={`${id}-error`} className={ERROR}>
                  {error}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {errorGeneral && (
        <p className={ERROR_GENERAL} role="alert">
          {errorGeneral}
        </p>
      )}

      <div className={ACCIONES}>
        <Boton type="button" variante="secundario" onClick={onCancelar} disabled={guardando}>
          Cancelar
        </Boton>
        <Boton type="submit" variante="primario" disabled={guardando}>
          {guardando ? 'Guardando...' : textoGuardar}
        </Boton>
      </div>
    </form>
  )
}

export default NombreForm
