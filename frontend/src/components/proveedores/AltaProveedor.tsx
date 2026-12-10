import Modal from '../Modal.jsx'
import NombreForm from '../NombreForm.jsx'
import { crearProveedor, type DatosProveedor } from '../../api/proveedores.js'

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

const AltaProveedor = ({ onClose, onExito }: Props) => {
  const handleGuardar = async (datos: DatosProveedor) => {
    const creado = await crearProveedor(datos)
    onExito(`Proveedor ${creado.nombre} dado de alta`)
  }

  return (
    <Modal titulo="Alta de proveedor" onClose={onClose}>
      <NombreForm
        placeholder="Ej: Distribuidora Moto Sur"
        textoGuardar="Dar de alta"
        onGuardar={handleGuardar}
        onCancelar={onClose}
      />
    </Modal>
  )
}

export default AltaProveedor
