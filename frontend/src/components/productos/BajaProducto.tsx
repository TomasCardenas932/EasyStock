import { useEffect, useRef, useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarProducto from './BuscarProducto.jsx'
import { eliminarProducto, type Producto } from '../../api/productos.js'
import Boton from '../Boton.jsx'
import { ACCIONES, ADVERTENCIA, DESCRIPCION, ERROR_GENERAL, FORM, RESUMEN } from '../../clases.js'

type ConfirmarProps = {
  producto: Producto
  onVolver: () => void
  onConfirmar: () => Promise<void>
}

const ConfirmarBaja = ({ producto, onVolver, onConfirmar }: ConfirmarProps) => {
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
      await onConfirmar()
    } catch (err) {
      setError((err as Error).message)
      setEliminando(false)
    }
  }

  return (
    <div className={FORM}>
      <p className={DESCRIPCION}>Vas a dar de baja el siguiente articulo:</p>

      <dl className={RESUMEN}>
        <dt>Codigo</dt>
        <dd className="font-mono">{producto.codigo}</dd>
        <dt>Nombre</dt>
        <dd>{producto.nombre}</dd>
        <dt>Proveedor</dt>
        <dd>{producto.proveedor?.nombre ?? 'Sin proveedor'}</dd>
        <dt>Stock actual</dt>
        <dd>{producto.stock}</dd>
      </dl>

      <p className={ADVERTENCIA}>
        Esta accion no se puede deshacer. ¿Confirmas la baja?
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
        <Boton type="button" variante="primario" onClick={handleConfirmar} disabled={eliminando}>
          {eliminando ? 'Dando de baja...' : 'Confirmar baja'}
        </Boton>
      </div>
    </div>
  )
}

type Props = {
  seleccionado: Producto | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave,
// y Volver cierra el modal en lugar de volver a la busqueda.
const BajaProducto = ({ seleccionado, onClose, onExito }: Props) => {
  const [producto, setProducto] = useState(seleccionado)

  const handleConfirmar = async ({ codigo, proveedorId }: Producto) => {
    await eliminarProducto(codigo, proveedorId)
    onExito(`Articulo ${codigo} dado de baja`)
  }

  return (
    <Modal titulo="Baja de articulo" onClose={onClose}>
      {producto ? (
        <ConfirmarBaja
          producto={producto}
          onVolver={seleccionado ? onClose : () => setProducto(null)}
          onConfirmar={() => handleConfirmar(producto)}
        />
      ) : (
        <BuscarProducto
          descripcion="Ingresa el codigo del articulo que queres dar de baja."
          onEncontrado={setProducto}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default BajaProducto
