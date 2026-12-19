import { useState, type SubmitEvent } from 'react'
import Modal from './Modal.jsx'
import { ApiError } from '../api/http.js'
import Boton from './Boton.jsx'
import { aNumero } from './porcentaje.js'
import { ACCIONES, AYUDA, CAMPO, CONTROL, DESCRIPCION, ERROR, ERROR_GENERAL, FORM, GRILLA, RESUMEN, SPAN } from '../clases.js'

// Hasta dos decimales, con coma o con punto: 10, 7,5 o 12.25.
const PORCENTAJE = /^\d+([.,]\d{1,2})?$/

// Los mismos limites que el backend (schemas/aumentoSchema.js).
const validar = (texto: string) => {
  if (!texto.trim()) return 'Ingresa el porcentaje'
  if (!PORCENTAJE.test(texto.trim())) return 'Ingresa un numero, por ejemplo 10 o 7,5'
  if (aNumero(texto) <= 0) return 'El porcentaje debe ser mayor a 0'
  if (aNumero(texto) > 1000) return 'El porcentaje no puede ser mayor a 1000'
  return null
}

type Props = {
  seleccionado: { nombre: string; cantidadArticulos: number }
  // Que es el seleccionado, para el resumen: Categoria o Proveedor.
  etiqueta: string
  aumentar: (nombre: string, porcentaje: number) => Promise<{ actualizados: number }>
  onClose: () => void
  onExito: (mensaje: string) => void
}

// Aumento del costo de los articulos de una categoria o de un proveedor. Se
// abre desde el menu de tres puntos de una fila: seleccionado es ese registro.
const AumentoCosto = ({ seleccionado, etiqueta, aumentar, onClose, onExito }: Props) => {
  const [texto, setTexto] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const sinArticulos = seleccionado.cantidadArticulos === 0
  const id = 'aumento-porcentaje'

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorGeneral(null)

    const errorLocal = validar(texto)
    setError(errorLocal)
    if (errorLocal) return

    setGuardando(true)
    try {
      const { actualizados } = await aumentar(seleccionado.nombre, aNumero(texto))
      const articulos = actualizados === 1 ? 'articulo' : 'articulos'
      onExito(
        `Costo aumentado un ${texto.trim()}% en ${actualizados} ${articulos} de ${seleccionado.nombre}`,
      )
    } catch (err) {
      const deCampo =
        err instanceof ApiError && err.detalles.find(({ campo }) => campo === 'porcentaje')
      if (deCampo) setError(deCampo.mensaje)
      else setErrorGeneral((err as Error).message)
      setGuardando(false)
    }
  }

  return (
    <Modal titulo="Aumentar costo" onClose={onClose}>
      <form className={FORM} onSubmit={handleSubmit} noValidate>
        <dl className={RESUMEN}>
          <dt>{etiqueta}</dt>
          <dd>{seleccionado.nombre}</dd>
          <dt>Articulos</dt>
          <dd>{seleccionado.cantidadArticulos}</dd>
        </dl>

        {sinArticulos ? (
          <p className={DESCRIPCION}>No tiene articulos: no hay costos para aumentar.</p>
        ) : (
          <div className={GRILLA}>
            <div className={`${CAMPO} ${SPAN[6]}`}>
              <label htmlFor={id}>Porcentaje de aumento</label>
              <input
                className={CONTROL}
                id={id}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="Ej: 10"
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value)
                  setError(null)
                }}
                disabled={guardando}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-ayuda ${id}-error` : `${id}-ayuda`}
                data-autofocus=""
              />
              <span id={`${id}-ayuda`} className={AYUDA}>
                Sube el costo de cada uno de sus articulos, redondeado a pesos enteros. Los
                precios publicos suben con el costo: se calculan sobre el.
              </span>
              {error && (
                <span id={`${id}-error`} className={ERROR}>
                  {error}
                </span>
              )}
            </div>
          </div>
        )}

        {errorGeneral && (
          <p className={ERROR_GENERAL} role="alert">
            {errorGeneral}
          </p>
        )}

        <div className={ACCIONES}>
          <Boton
            type="button"
            variante="secundario"
            onClick={onClose}
            disabled={guardando}
          >
            {sinArticulos ? 'Cerrar' : 'Cancelar'}
          </Boton>
          {!sinArticulos && (
            <Boton type="submit" variante="primario" disabled={guardando}>
              {guardando ? 'Aumentando...' : 'Aumentar costo'}
            </Boton>
          )}
        </div>
      </form>
    </Modal>
  )
}

export default AumentoCosto
