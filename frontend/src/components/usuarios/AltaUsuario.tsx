import Modal from '../Modal.jsx'
import UsuarioForm from './UsuarioForm.jsx'
import { crearUsuario, type DatosUsuario } from '../../api/usuarios.js'

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

const AltaUsuario = ({ onClose, onExito }: Props) => {
  // En el alta el formulario exige la contrasena: los datos llegan completos.
  const handleGuardar = async (datos: Partial<DatosUsuario>) => {
    const creado = await crearUsuario(datos as DatosUsuario)
    onExito(`Usuario ${creado.nombre} ${creado.apellido} dado de alta`)
  }

  return (
    <Modal titulo="Alta de usuario" onClose={onClose}>
      <UsuarioForm textoGuardar="Dar de alta" onGuardar={handleGuardar} onCancelar={onClose} />
    </Modal>
  )
}

export default AltaUsuario
