import { useState, type SubmitEvent } from 'react'
import Modal from '../Modal.jsx'
import Boton from '../Boton.jsx'
import { registrarVenta, type FormaPago, type Venta } from '../../api/ventas.js'
import { formatoPesos } from '../../pages/entidades.js'
import { FORMAS_PAGO, MOSTRADOR, textoCliente, type ClienteVenta } from './tipos.js'
import {
  ACCIONES,
  ERROR_GENERAL,
  FORM,
  NOMBRE_TARJETA,
  RADIO,
  RESUMEN,
  TARJETA,
  TITULO,
} from '../../clases.js'

type Props = {
  cliente: ClienteVenta
  articulos: { id: number; cantidad: number }[]
  total: number
  onClose: () => void
  onExito: (venta: Venta) => void
}

// Ultimo paso de una venta: muestra a quien se le vende y el total, y pide la
// forma de pago. Ninguna viene marcada: como despues no se muestra, una elegida
// por descuido no se notaria.
const ConfirmarVenta = ({ cliente, articulos, total, onClose, onExito }: Props) => {
  const [formaPago, setFormaPago] = useState<FormaPago | null>(null)
  const [registrando, setRegistrando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const formas = FORMAS_PAGO.filter(
    ({ valor }) => valor !== 'cuenta_corriente' || cliente.id !== MOSTRADOR.id,
  )
  const unidades = articulos.reduce((suma, { cantidad }) => suma + cantidad, 0)

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!formaPago || registrando) return

    setRegistrando(true)
    setError(null)
    try {
      onExito(
        await registrarVenta(
          cliente.id,
          formaPago,
          articulos.map(({ id, cantidad }) => ({ productoId: id, cantidad })),
        ),
      )
    } catch (err) {
      setError((err as Error).message)
      setRegistrando(false)
    }
  }

  // Con el registro en curso no se cierra: la venta se podria cargar dos veces.
  const handleClose = () => {
    if (!registrando) onClose()
  }

  return (
    <Modal titulo="Confirmar venta" onClose={handleClose}>
      <form className={FORM} onSubmit={handleSubmit}>
        <dl className={RESUMEN}>
          <dt>Cliente</dt>
          <dd>{textoCliente(cliente)}</dd>
          <dt>Unidades</dt>
          <dd>{unidades}</dd>
          <dt>Total</dt>
          <dd>{formatoPesos.format(total)}</dd>
        </dl>

        <fieldset className="m-0 min-w-0 border-0 p-0" disabled={registrando}>
          <legend className={TITULO}>Forma de pago</legend>
          <div className="grid grid-cols-2 gap-2 max-xs:grid-cols-1">
            {formas.map(({ valor, nombre }, posicion) => (
              <label key={valor} className={TARJETA}>
                <input
                  type="radio"
                  name="forma-pago"
                  className={RADIO}
                  required
                  checked={valor === formaPago}
                  onChange={() => setFormaPago(valor)}
                  data-autofocus={posicion === 0 ? '' : undefined}
                />
                <span className={NOMBRE_TARJETA}>{nombre}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p className={ERROR_GENERAL} role="alert">
            {error}
          </p>
        )}

        <div className={ACCIONES}>
          <Boton type="button" variante="secundario" onClick={handleClose} disabled={registrando}>
            Volver
          </Boton>
          <Boton type="submit" variante="primario" disabled={!formaPago || registrando}>
            {registrando ? 'Registrando...' : 'Confirmar venta'}
          </Boton>
        </div>
      </form>
    </Modal>
  )
}

export default ConfirmarVenta
