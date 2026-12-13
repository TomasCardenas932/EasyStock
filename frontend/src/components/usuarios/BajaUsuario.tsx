import { useEffect, useRef, useState } from 'react'
import Modal from '../Modal.jsx'
import { eliminarUsuario, type Usuario } from '../../api/usuarios.js'
import Boton from '../Boton.jsx'
import { ACCIONES, ADVERTENCIA, DESCRIPCION, ERROR_GENERAL, FORM, RESUMEN } from '../../clases.js'

type Props = {
  usuario: Usuario
  onClose: () => void
  onExito: (mensaje: string) => void
}

// El usuario llega elegido desde su fila del listado.
const BajaUsuario = ({ usuario, onClose, onExito }: Props) => {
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
      await eliminarUsuario(usuario.id)
      onExito(`Usuario ${usuario.nombre} ${usuario.apellido} dado de baja`)
    } catch (err) {
      setError((err as Error).message)
      setEliminando(false)
    }
  }

  return (
    <Modal titulo="Baja de usuario" onClose={onClose}>
      <div className={FORM}>
        <p className={DESCRIPCION}>Vas a dar de baja el siguiente usuario:</p>

        <dl className={RESUMEN}>
          <dt>Nombre</dt>
          <dd>
            {usuario.nombre} {usuario.apellido}
          </dd>
          <dt>Email</dt>
          <dd>{usuario.email}</dd>
          <dt>Telefono</dt>
          <dd>{usuario.telefono}</dd>
          <dt>Rol</dt>
          <dd>{usuario.rol?.nombre ?? 'Sin rol'}</dd>
        </dl>

        <p className={ADVERTENCIA}>
          No va a poder volver a iniciar sesion. Esta accion no se puede deshacer. ¿Confirmas la
          baja?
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

export default BajaUsuario
