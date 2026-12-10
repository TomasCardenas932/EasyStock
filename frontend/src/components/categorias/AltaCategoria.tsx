import Modal from '../Modal.jsx'
import NombreForm from '../NombreForm.jsx'
import { crearCategoria, type DatosCategoria } from '../../api/categorias.js'

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

const AltaCategoria = ({ onClose, onExito }: Props) => {
  const handleGuardar = async (datos: DatosCategoria) => {
    const creada = await crearCategoria(datos)
    onExito(`Categoria ${creada.nombre} dada de alta`)
  }

  return (
    <Modal titulo="Alta de categoria" onClose={onClose}>
      <NombreForm
        placeholder="Ej: Frenos"
        textoGuardar="Dar de alta"
        onGuardar={handleGuardar}
        onCancelar={onClose}
      />
    </Modal>
  )
}

export default AltaCategoria
