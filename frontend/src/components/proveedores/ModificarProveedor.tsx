import { useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarPorClave from '../BuscarPorClave.jsx'
import NombreForm from '../NombreForm.jsx'
import {
  actualizarProveedor,
  obtenerProveedor,
  type DatosProveedor,
  type Proveedor,
} from '../../api/proveedores.js'

type Props = {
  seleccionado: Proveedor | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave.
const ModificarProveedor = ({ seleccionado, onClose, onExito }: Props) => {
  const [proveedor, setProveedor] = useState(seleccionado)

  const handleGuardar = async ({ nombre }: Proveedor, datos: DatosProveedor) => {
    const actualizado = await actualizarProveedor(nombre, datos)
    onExito(`Proveedor ${actualizado.nombre} modificado`)
  }

  return (
    <Modal titulo="Modificar proveedor" onClose={onClose}>
      {proveedor ? (
        <NombreForm
          registro={proveedor}
          placeholder="Ej: Distribuidora Moto Sur"
          textoGuardar="Guardar cambios"
          onGuardar={(datos) => handleGuardar(proveedor, datos)}
          onCancelar={onClose}
        />
      ) : (
        <BuscarPorClave
          descripcion="Ingresa el nombre del proveedor que queres modificar."
          etiqueta="Nombre del proveedor"
          placeholder="Ej: Distribuidora Moto Sur"
          mensajeVacio="Ingresa el nombre del proveedor"
          obtener={obtenerProveedor}
          onEncontrado={setProveedor}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default ModificarProveedor
