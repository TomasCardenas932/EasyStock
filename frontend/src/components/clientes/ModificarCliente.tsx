import Modal from '../Modal.jsx'
import ClienteForm from './ClienteForm.jsx'
import { actualizarCliente, type Cliente, type DatosCliente } from '../../api/clientes.js'

type Props = {
  cliente: Cliente
  onClose: () => void
  onExito: (mensaje: string) => void
}

// El cliente llega elegido desde su fila del listado.
const ModificarCliente = ({ cliente, onClose, onExito }: Props) => {
  const handleGuardar = async (datos: DatosCliente) => {
    const actualizado = await actualizarCliente(cliente.id, datos)
    onExito(`Cliente ${actualizado.nombre} modificado`)
  }

  return (
    <Modal titulo="Modificar cliente" onClose={onClose}>
      <ClienteForm
        cliente={cliente}
        textoGuardar="Guardar cambios"
        onGuardar={handleGuardar}
        onCancelar={onClose}
      />
    </Modal>
  )
}

export default ModificarCliente
