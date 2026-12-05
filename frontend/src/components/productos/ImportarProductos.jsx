import { useEffect, useId, useState } from 'react'
import CargaExcel from '../CargaExcel.jsx'
import { importarProductos } from '../../api/productos.js'
import { listarProveedores } from '../../api/proveedores.js'

// El precio al publico es opcional: la columna puede no estar.
const COLUMNAS = [
  { titulo: 'codigo', campo: 'codigo', obligatoria: true, texto: true },
  { titulo: 'nombre', campo: 'nombre', obligatoria: true, texto: true },
  { titulo: 'costo', campo: 'costo', obligatoria: true },
  { titulo: 'precio al publico', campo: 'precioPublico' },
]

// Todos los articulos del archivo quedan con el proveedor que se elige aca.
function ImportarProductos({ onClose, onExito }) {
  // null mientras se cargan: el selector queda deshabilitado hasta tener lista.
  const [proveedores, setProveedores] = useState(null)
  const [errorProveedores, setErrorProveedores] = useState(null)
  // '' es sin proveedor, como en el alta de a uno.
  const [proveedorId, setProveedorId] = useState('')
  const id = useId()

  useEffect(() => {
    const controller = new AbortController()

    async function cargarProveedores() {
      try {
        setProveedores(await listarProveedores('', { signal: controller.signal }))
      } catch (err) {
        if (err.name === 'AbortError') return
        // Sin la lista se puede cargar igual, sin proveedor.
        setProveedores([])
        setErrorProveedores('No se pudo cargar la lista de proveedores.')
      }
    }

    cargarProveedores()
    return () => controller.abort()
  }, [])

  async function enviar(productos, archivo) {
    const proveedor = proveedores.find((opcion) => String(opcion.id) === proveedorId)
    const { creados } = await importarProductos(productos, proveedor?.id ?? null)
    const cargados = creados === 1 ? '1 articulo cargado' : `${creados} articulos cargados`
    return proveedor
      ? `${cargados} para ${proveedor.nombre} desde ${archivo}`
      : `${cargados} sin proveedor desde ${archivo}`
  }

  const cargando = proveedores === null

  return (
    <CargaExcel
      titulo="Carga de articulos desde Excel"
      descripcion="La primera fila del archivo tiene que tener las columnas codigo, nombre, costo y, si queres, precio al publico. Los importes van sin el signo $. Todos los articulos se dan de alta con stock 0 y con el proveedor que elijas."
      columnas={COLUMNAS}
      textoBoton="Cargar articulos"
      enviar={enviar}
      onClose={onClose}
      onExito={onExito}
    >
      <div className="form-campo">
        <label htmlFor={id}>Proveedor de los articulos</label>
        <select
          id={id}
          value={proveedorId}
          onChange={(event) => setProveedorId(event.target.value)}
          disabled={cargando}
          aria-describedby={errorProveedores ? `${id}-error` : undefined}
          data-autofocus=""
        >
          <option value="">{cargando ? 'Cargando proveedores...' : 'Sin proveedor'}</option>
          {(proveedores ?? []).map((proveedor) => (
            <option key={proveedor.id} value={String(proveedor.id)}>
              {proveedor.nombre}
            </option>
          ))}
        </select>
        {errorProveedores && (
          <span id={`${id}-error`} className="form-error">
            {errorProveedores}
          </span>
        )}
      </div>
    </CargaExcel>
  )
}

export default ImportarProductos
