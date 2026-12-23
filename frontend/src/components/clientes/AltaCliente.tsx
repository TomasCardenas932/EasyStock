import Modal from '../Modal.jsx'
import ClienteForm from './ClienteForm.jsx'
import { crearCliente, type DatosCliente } from '../../api/clientes.js'

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

const AltaCliente = ({ onClose, onExito }: Props) => {
  const handleGuardar = async (datos: DatosCliente) => {
    const creado = await crearCliente(datos)
    onExito(`Cliente ${creado.nombre} dado de alta`)
  }

  return (
    <Modal titulo="Alta de cliente" onClose={onClose}>
      <ClienteForm textoGuardar="Dar de alta" onGuardar={handleGuardar} onCancelar={onClose} />
    </Modal>
  )
}

export default AltaCliente
