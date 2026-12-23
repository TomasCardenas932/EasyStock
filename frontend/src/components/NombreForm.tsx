import { useEffect, useRef, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { ApiError } from '../api/http.js'
import Boton from './Boton.jsx'
import Obligatorio from './Obligatorio.jsx'
import { ACCIONES, CAMPO, CONTROL, ERROR, ERROR_GENERAL, FORM, GRILLA, SPAN } from '../clases.js'

// Campo ademas del nombre. Los obligatorios, como el codigo de un cliente, van
// antes; los opcionales, como los datos de contacto de un proveedor, despues.
type Extra<K extends string> = {
  name: K
  label: string
  placeholder: string
  type?: 'email' | 'url'
  span: number
  obligatorio?: boolean
}
type Datos<K extends string> = { nombre: string } & Record<K, string | null>
type Errores = Record<string, string | undefined>

// K: los nombres de los extras. Se deduce solo de extras (NoInfer en el resto):
// sin extras queda en never y los datos son solo el nombre.
type Props<K extends string> = {
  registro?: { nombre: string } & Partial<Record<NoInfer<K>, string | null>>
  etiqueta?: string
  placeholder: string
  extras?: readonly Extra<K>[]
  textoGuardar: string
  onGuardar: (datos: NoInfer<Datos<K>>) => Promise<void>
  onCancelar: () => void
}

// Formulario compartido por el alta y la modificacion de proveedores, de
// categorias y de clientes: el nombre, obligatorio, y los extras. registro: el
// que se modifica; etiqueta y placeholder: los del nombre.
const NombreForm = <K extends string = never>({
  registro,
  etiqueta = 'Nombre',
  placeholder,
  extras = [],
  textoGuardar,
  onGuardar,
  onCancelar,
}: Props<K>) => {
  const campos: Extra<string>[] = [
    ...extras.filter((extra) => extra.obligatorio),
    { name: 'nombre', label: etiqueta, placeholder, span: 6, obligatorio: true },
    ...extras.filter((extra) => !extra.obligatorio),
  ]
  const [valores, setValores] = useState(() => {
    const inicial: Record<string, string | null | undefined> = registro ?? {}
    return Object.fromEntries(campos.map(({ name }) => [name, inicial[name] ?? '']))
  })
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

    const erroresLocales: Errores = {}
    for (const { name, label, obligatorio } of campos) {
      if (obligatorio && !valores[name].trim()) erroresLocales[name] = `${label} es obligatorio`
    }
    setErrores(erroresLocales)
    if (Object.keys(erroresLocales).length > 0) return

    setGuardando(true)
    try {
      // Un extra vacio viaja como null: lo deja sin dato.
      const datos = Object.fromEntries(campos.map(({ name }) => [name, valores[name].trim() || null]))
      await onGuardar(datos as Datos<K>)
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
        {campos.map((campo) => {
          const id = `nombre-form-${campo.name}`
          const error = errores[campo.name]
          return (
            <div key={campo.name} className={`${CAMPO} ${SPAN[campo.span]}`}>
              <label htmlFor={id}>
                {campo.label}
                {campo.obligatorio && <Obligatorio />}
              </label>
              <input
                className={CONTROL}
                id={id}
                name={campo.name}
                type={campo.type ?? 'text'}
                autoComplete="off"
                placeholder={campo.placeholder}
                value={valores[campo.name]}
                onChange={handleChange}
                disabled={guardando}
                required={campo.obligatorio}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                data-autofocus={campo.obligatorio ? '' : undefined}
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
