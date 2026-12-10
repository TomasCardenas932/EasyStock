import Modal from '../Modal.jsx'
import ProductoForm from './ProductoForm.jsx'
import { crearProducto, type DatosProducto } from '../../api/productos.js'

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

const AltaProducto = ({ onClose, onExito }: Props) => {
  const handleGuardar = async (datos: DatosProducto) => {
    const creado = await crearProducto(datos)
    onExito(`Articulo ${creado.codigo} dado de alta`)
  }

  return (
    <Modal titulo="Alta de articulo" onClose={onClose}>
      <ProductoForm textoGuardar="Dar de alta" onGuardar={handleGuardar} onCancelar={onClose} />
    </Modal>
  )
}

export default AltaProducto
