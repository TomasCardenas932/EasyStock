import Modal from '../Modal.jsx'
import NombreForm from '../NombreForm.jsx'
import { crearCategoria } from '../../api/categorias.js'

function AltaCategoria({ onClose, onExito }) {
  async function handleGuardar(datos) {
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
