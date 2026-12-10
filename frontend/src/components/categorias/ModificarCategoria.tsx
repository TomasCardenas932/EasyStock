import { useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarPorClave from '../BuscarPorClave.jsx'
import NombreForm from '../NombreForm.jsx'
import {
  actualizarCategoria,
  obtenerCategoria,
  type Categoria,
  type DatosCategoria,
} from '../../api/categorias.js'

type Props = {
  seleccionado: Categoria | null
  onClose: () => void
  onExito: (mensaje: string) => void
}

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave.
const ModificarCategoria = ({ seleccionado, onClose, onExito }: Props) => {
  const [categoria, setCategoria] = useState(seleccionado)

  const handleGuardar = async ({ nombre }: Categoria, datos: DatosCategoria) => {
    const actualizada = await actualizarCategoria(nombre, datos)
    onExito(`Categoria ${actualizada.nombre} modificada`)
  }

  return (
    <Modal titulo="Modificar categoria" onClose={onClose}>
      {categoria ? (
        <NombreForm
          registro={categoria}
          placeholder="Ej: Frenos"
          textoGuardar="Guardar cambios"
          onGuardar={(datos) => handleGuardar(categoria, datos)}
          onCancelar={onClose}
        />
      ) : (
        <BuscarPorClave
          descripcion="Ingresa el nombre de la categoria que queres modificar."
          etiqueta="Nombre de la categoria"
          placeholder="Ej: Frenos"
          mensajeVacio="Ingresa el nombre de la categoria"
          obtener={obtenerCategoria}
          onEncontrado={setCategoria}
          onCancelar={onClose}
        />
      )}
    </Modal>
  )
}

export default ModificarCategoria
