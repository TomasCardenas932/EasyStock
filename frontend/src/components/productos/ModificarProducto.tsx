import { useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarProducto from './BuscarProducto.jsx'
import ProductoForm from './ProductoForm.jsx'
import { actualizarProducto, type DatosProducto, type Producto } from '../../api/productos.js'

type Props = {
  seleccionado: Producto | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave.
const ModificarProducto = ({ seleccionado, onClose, onExito }: Props) => {
  const [producto, setProducto] = useState(seleccionado)

  const handleGuardar = async ({ codigo, proveedorId }: Producto, datos: DatosProducto) => {
    // Con el proveedor que tenia, por si el codigo se repite (regla 13).
    const actualizado = await actualizarProducto(codigo, proveedorId, datos)
    onExito(`Articulo ${actualizado.codigo} modificado`)
  }

  return (
    <Modal titulo="Modificar articulo" onClose={onClose}>
      {producto ? (
        <ProductoForm
          producto={producto}
          textoGuardar="Guardar cambios"
          onGuardar={(datos) => handleGuardar(producto, datos)}
          onCancelar={onClose}
        />
      ) : (
        <BuscarProducto
          descripcion="Ingresa el codigo del articulo que queres modificar."
          onEncontrado={setProducto}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default ModificarProducto
