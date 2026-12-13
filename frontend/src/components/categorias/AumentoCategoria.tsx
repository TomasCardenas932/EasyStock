import { useState, type FormEvent } from 'react'
import Modal from '../Modal.jsx'
import { ApiError } from '../../api/http.js'
import { aumentarCostoCategoria, type Categoria } from '../../api/categorias.js'
import Boton from '../Boton.jsx'
import { ACCIONES, AYUDA, CAMPO, CONTROL, DESCRIPCION, ERROR, ERROR_GENERAL, FORM, GRILLA, RESUMEN, SPAN } from '../../clases.js'

// Hasta dos decimales, con coma o con punto: 10, 7,5 o 12.25.
const PORCENTAJE = /^\d+([.,]\d{1,2})?$/

const aNumero = (texto: string) => Number(texto.trim().replace(',', '.'))

// Los mismos limites que el backend (schemas/categoriasSchema.js).
function validar(texto: string) {
  if (!texto.trim()) return 'Ingresa el porcentaje'
  if (!PORCENTAJE.test(texto.trim())) return 'Ingresa un numero, por ejemplo 10 o 7,5'
  if (aNumero(texto) <= 0) return 'El porcentaje debe ser mayor a 0'
  if (aNumero(texto) > 1000) return 'El porcentaje no puede ser mayor a 1000'
  return null
}

type Props = {
  seleccionado: Categoria
  onClose: () => void
  onExito: (mensaje: string) => void
}

// Se abre desde el menu de tres puntos de una fila: seleccionado es esa categoria.
const AumentoCategoria = ({ seleccionado: categoria, onClose, onExito }: Props) => {
  const [texto, setTexto] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)
  const sinArticulos = categoria.cantidadArticulos === 0
  const id = 'aumento-porcentaje'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorGeneral(null)

    const errorLocal = validar(texto)
    setError(errorLocal)
    if (errorLocal) return

    setGuardando(true)
    try {
      const { actualizados } = await aumentarCostoCategoria(categoria.nombre, aNumero(texto))
      const articulos = actualizados === 1 ? 'articulo' : 'articulos'
      onExito(
        `Costo aumentado un ${texto.trim()}% en ${actualizados} ${articulos} de ${categoria.nombre}`,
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
          <dt>Categoria</dt>
          <dd>{categoria.nombre}</dd>
          <dt>Articulos</dt>
          <dd>{categoria.cantidadArticulos}</dd>
        </dl>

        {sinArticulos ? (
          <p className={DESCRIPCION}>
            Esta categoria no tiene articulos: no hay costos para aumentar.
          </p>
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
                Sube el costo de cada articulo de la categoria, redondeado a pesos enteros. El
                precio publico no cambia.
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

export default AumentoCategoria
