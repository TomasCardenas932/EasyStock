import { useEffect, useRef, useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarPorClave from '../BuscarPorClave.jsx'
import { eliminarProveedor, obtenerProveedor, type Proveedor } from '../../api/proveedores.js'
import Boton from '../Boton.jsx'
import { ACCIONES, ADVERTENCIA, DESCRIPCION, ERROR_GENERAL, FORM, RESUMEN } from '../../clases.js'

type ConfirmarProps = {
  proveedor: Proveedor
  onVolver: () => void
  onConfirmar: () => Promise<void>
}

const ConfirmarBaja = ({ proveedor, onVolver, onConfirmar }: ConfirmarProps) => {
  const [eliminando, setEliminando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const volverRef = useRef<HTMLButtonElement>(null)

  // El backend rechaza la baja si quedan articulos: se avisa antes de intentarla.
  const conArticulos = proveedor.cantidadArticulos > 0

  // Foco en "Volver": la opcion segura ante una accion irreversible.
  useEffect(() => {
    volverRef.current?.focus()
  }, [])

  const handleConfirmar = async () => {
    setEliminando(true)
    setError(null)
    try {
      await onConfirmar()
    } catch (err) {
      setError((err as Error).message)
      setEliminando(false)
    }
  }

  return (
    <div className={FORM}>
      <p className={DESCRIPCION}>Vas a dar de baja el siguiente proveedor:</p>

      <dl className={RESUMEN}>
        <dt>Nombre</dt>
        <dd>{proveedor.nombre}</dd>
        <dt>Articulos asociados</dt>
        <dd>{proveedor.cantidadArticulos}</dd>
      </dl>

      <p className={ADVERTENCIA}>
        {conArticulos
          ? 'Este proveedor todavia tiene articulos cargados. Reasignalos o dalos de baja antes de eliminarlo.'
          : 'Esta accion no se puede deshacer. ¿Confirmas la baja?'}
      </p>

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
          onClick={onVolver}
          disabled={eliminando}
        >
          Volver
        </Boton>
        <Boton
          type="button"
          variante="primario"
          onClick={handleConfirmar}
          disabled={eliminando || conArticulos}
        >
          {eliminando ? 'Dando de baja...' : 'Confirmar baja'}
        </Boton>
      </div>
    </div>
  )
}

type Props = {
  seleccionado: Proveedor | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave,
// y Volver cierra el modal en lugar de volver a la busqueda.
const BajaProveedor = ({ seleccionado, onClose, onExito }: Props) => {
  const [proveedor, setProveedor] = useState(seleccionado)

  const handleConfirmar = async ({ nombre }: Proveedor) => {
    await eliminarProveedor(nombre)
    onExito(`Proveedor ${nombre} dado de baja`)
  }

  return (
    <Modal titulo="Baja de proveedor" onClose={onClose}>
      {proveedor ? (
        <ConfirmarBaja
          proveedor={proveedor}
          onVolver={seleccionado ? onClose : () => setProveedor(null)}
          onConfirmar={() => handleConfirmar(proveedor)}
        />
      ) : (
        <BuscarPorClave
          descripcion="Ingresa el nombre del proveedor que queres dar de baja."
          etiqueta="Nombre del proveedor"
          placeholder="Ej: Distribuidora Moto Sur"
          mensajeVacio="Ingresa el nombre del proveedor"
          obtener={obtenerProveedor}
          onEncontrado={setProveedor}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default BajaProveedor
