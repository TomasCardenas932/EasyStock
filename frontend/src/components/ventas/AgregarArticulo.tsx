import { useState, type KeyboardEvent, type SubmitEvent } from 'react'
import Modal from '../Modal.jsx'
import type { Producto } from '../../api/productos.js'
import { formatoPrecio } from '../../pages/entidades.js'
import Boton from '../Boton.jsx'
import { ACCIONES, CAMPO, CONTROL, ERROR, FORM, RESUMEN } from '../../clases.js'

const CAMPO_CANTIDAD = 'agregar-cantidad'

type Props = {
  articulo: Producto
  onClose: () => void
  onConfirmar: (cantidad: number) => void
}

// Confirmacion antes de sumar un articulo a la venta: muestra que se va a
// agregar y pide la cantidad (1 por defecto).
const AgregarArticulo = ({ articulo, onClose, onConfirmar }: Props) => {
  const [cantidad, setCantidad] = useState('1')
  const [error, setError] = useState<string | null>(null)

  const numero = Number(cantidad)
  const cantidadValida = Number.isInteger(numero) && numero >= 1

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!cantidadValida) {
      setError('Ingresa una cantidad entera mayor a 0')
      return
    }
    onConfirmar(numero)
  }

  // Si se mantiene apretado el Enter que abrio el cuadro, las repeticiones
  // llegan a este campo y confirmarian sin que el usuario elija la cantidad.
  const handleTecla = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && e.repeat) e.preventDefault()
  }

  return (
    <Modal titulo="Agregar articulo" onClose={onClose}>
      <form className={FORM} onSubmit={handleSubmit} noValidate>
        <dl className={RESUMEN}>
          <dt>Codigo</dt>
          <dd className="font-mono">{articulo.codigo}</dd>
          <dt>Nombre</dt>
          <dd>{articulo.nombre}</dd>
          <dt>Precio</dt>
          <dd>{formatoPrecio(articulo.precioPublico)}</dd>
          <dt>Subtotal</dt>
          <dd>
            {cantidadValida && articulo.precioPublico != null
              ? formatoPrecio(articulo.precioPublico * numero)
              : '-'}
          </dd>
        </dl>

        <div className={CAMPO}>
          <label htmlFor={CAMPO_CANTIDAD}>Cantidad</label>
          <input
            className={CONTROL}
            id={CAMPO_CANTIDAD}
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={cantidad}
            onChange={(e) => {
              setCantidad(e.target.value)
              setError(null)
            }}
            onFocus={(e) => e.target.select()}
            onKeyDown={handleTecla}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${CAMPO_CANTIDAD}-error` : undefined}
            data-autofocus
          />
          {error && (
            <span id={`${CAMPO_CANTIDAD}-error`} className={ERROR}>
              {error}
            </span>
          )}
        </div>

        <div className={ACCIONES}>
          <Boton type="button" variante="secundario" onClick={onClose}>
            Cancelar
          </Boton>
          <Boton type="submit" variante="primario">
            Agregar
          </Boton>
        </div>
      </form>
    </Modal>
  )
}

export default AgregarArticulo
