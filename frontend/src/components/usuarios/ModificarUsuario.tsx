import Modal from '../Modal.jsx'
import UsuarioForm from './UsuarioForm.jsx'
import { actualizarUsuario, type DatosUsuario, type Usuario } from '../../api/usuarios.js'

type Props = {
  usuario: Usuario
  propio: boolean
  onClose: () => void
  onExito: (mensaje: string) => void
}

// El usuario llega elegido desde su fila del listado. propio: es el de la
// sesion, que no puede cambiarse el rol.
const ModificarUsuario = ({ usuario, propio, onClose, onExito }: Props) => {
  const handleGuardar = async (datos: Partial<DatosUsuario>) => {
    const actualizado = await actualizarUsuario(usuario.id, datos)
    onExito(`Usuario ${actualizado.nombre} ${actualizado.apellido} modificado`)
  }

  return (
    <Modal titulo="Modificar usuario" onClose={onClose}>
      <UsuarioForm
        usuario={usuario}
        rolFijo={propio}
        textoGuardar="Guardar cambios"
        onGuardar={handleGuardar}
        onCancelar={onClose}
      />
    </Modal>
  )
}

export default ModificarUsuario
