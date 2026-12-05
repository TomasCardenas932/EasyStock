import { useState } from 'react'
import Modal from '../Modal.jsx'
import BuscarPorClave from '../BuscarPorClave.jsx'
import NombreForm from '../NombreForm.jsx'
import { actualizarCategoria, obtenerCategoria } from '../../api/categorias.js'

// seleccionado: el elegido en la tabla. Con el se saltea la busqueda por clave.
function ModificarCategoria({ seleccionado, onClose, onExito }) {
  const [categoria, setCategoria] = useState(seleccionado)

  async function handleGuardar(datos) {
    const actualizada = await actualizarCategoria(categoria.nombre, datos)
    onExito(`Categoria ${actualizada.nombre} modificada`)
  }

  return (
    <Modal titulo="Modificar categoria" onClose={onClose}>
      {categoria ? (
        <NombreForm
          registro={categoria}
          placeholder="Ej: Frenos"
          textoGuardar="Guardar cambios"
          onGuardar={handleGuardar}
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
