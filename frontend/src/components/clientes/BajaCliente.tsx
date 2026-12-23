import { useEffect, useRef, useState } from 'react'
import Modal from '../Modal.jsx'
import { eliminarCliente, type Cliente } from '../../api/clientes.js'
import Boton from '../Boton.jsx'
import { ACCIONES, ADVERTENCIA, DESCRIPCION, ERROR_GENERAL, FORM, RESUMEN } from '../../clases.js'

type Props = {
  cliente: Cliente
  onClose: () => void
  onExito: (mensaje: string) => void
}

// El cliente llega elegido desde su fila del listado.
const BajaCliente = ({ cliente, onClose, onExito }: Props) => {
  const [eliminando, setEliminando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const volverRef = useRef<HTMLButtonElement>(null)

  // Foco en "Volver": la opcion segura ante una accion irreversible.
  useEffect(() => {
    volverRef.current?.focus()
  }, [])

  const handleConfirmar = async () => {
    setEliminando(true)
    setError(null)
    try {
      await eliminarCliente(cliente.id)
      onExito(`Cliente ${cliente.nombre} dado de baja`)
    } catch (err) {
      setError((err as Error).message)
      setEliminando(false)
    }
  }

  return (
    <Modal titulo="Baja de cliente" onClose={onClose}>
      <div className={FORM}>
        <p className={DESCRIPCION}>Vas a dar de baja el siguiente cliente:</p>

        <dl className={RESUMEN}>
          <dt>Codigo</dt>
          <dd>{cliente.codigo}</dd>
          <dt>Nombre</dt>
          <dd>{cliente.nombre}</dd>
          <dt>Telefono</dt>
          <dd>{cliente.telefono ?? '-'}</dd>
          <dt>Direccion</dt>
          <dd>{cliente.direccion ?? '-'}</dd>
        </dl>

        <p className={ADVERTENCIA}>Esta accion no se puede deshacer. ¿Confirmas la baja?</p>

        {error && (
          <p className={ERROR_GENERAL} role="alert">
            {error}
          </p>
        )}

        <div className={ACCIONES}>
          <Boton
            ref={volverRef}
            type="button"
            variante="secundario"
            onClick={onClose}
            disabled={eliminando}
          >
            Volver
          </Boton>
          <Boton
            type="button"
            variante="primario"
            onClick={handleConfirmar}
            disabled={eliminando}
          >
            {eliminando ? 'Dando de baja...' : 'Confirmar baja'}
          </Boton>
        </div>
      </div>
    </Modal>
  )
}

export default BajaCliente
