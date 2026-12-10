import { useEffect, useRef, useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarPorClave from '../BuscarPorClave.jsx'
import { eliminarCategoria, obtenerCategoria, type Categoria } from '../../api/categorias.js'
import '../abm.css'

type ConfirmarProps = {
  categoria: Categoria
  onVolver: () => void
  onConfirmar: () => Promise<void>
}

const ConfirmarBaja = ({ categoria, onVolver, onConfirmar }: ConfirmarProps) => {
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
    <div className="abm-form">
      <p className="form-descripcion">Vas a dar de baja la siguiente categoria:</p>

      <dl className="abm-resumen">
        <dt>Nombre</dt>
        <dd>{categoria.nombre}</dd>
        <dt>Articulos asociados</dt>
        <dd>{categoria.cantidadArticulos}</dd>
      </dl>

      {/* A diferencia de un proveedor, la baja no se frena: el backend deja a
          sus articulos sin categoria. */}
      <p className="baja-advertencia">
        {categoria.cantidadArticulos === 1 && 'Su articulo va a quedar sin categoria. '}
        {categoria.cantidadArticulos > 1 &&
          `Sus ${categoria.cantidadArticulos} articulos van a quedar sin categoria. `}
        Esta accion no se puede deshacer. ¿Confirmas la baja?
      </p>

      {error && (
        <p className="form-error-general" role="alert">
          {error}
        </p>
      )}

      <div className="form-acciones">
        <button
          ref={volverRef}
          type="button"
          className="btn btn-secundario"
          onClick={onVolver}
          disabled={eliminando}
        >
          Volver
        </button>
        <button
          type="button"
          className="btn btn-primario"
          onClick={handleConfirmar}
          disabled={eliminando}
        >
          {eliminando ? 'Dando de baja...' : 'Confirmar baja'}
        </button>
      </div>
    </div>
  )
}

type Props = {
  seleccionado: Categoria | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave,
// y Volver cierra el modal en lugar de volver a la busqueda.
const BajaCategoria = ({ seleccionado, onClose, onExito }: Props) => {
  const [categoria, setCategoria] = useState(seleccionado)

  const handleConfirmar = async ({ nombre }: Categoria) => {
    await eliminarCategoria(nombre)
    onExito(`Categoria ${nombre} dada de baja`)
  }

  return (
    <Modal titulo="Baja de categoria" onClose={onClose}>
      {categoria ? (
        <ConfirmarBaja
          categoria={categoria}
          onVolver={seleccionado ? onClose : () => setCategoria(null)}
          onConfirmar={() => handleConfirmar(categoria)}
        />
      ) : (
        <BuscarPorClave
          descripcion="Ingresa el nombre de la categoria que queres dar de baja."
          etiqueta="Nombre de la categoria"
          placeholder="Ej: Frenos"
          mensajeVacio="Ingresa el nombre de la categoria"
          obtener={obtenerCategoria}
          onEncontrado={setCategoria}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default BajaCategoria
