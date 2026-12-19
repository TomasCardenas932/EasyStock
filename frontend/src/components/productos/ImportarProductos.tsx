import { useEffect, useId, useState } from 'react'
import CargaExcel from '../CargaExcel.jsx'
import { importarProductos, type FilaExcel } from '../../api/productos.js'
import { listarProveedores, type Proveedor } from '../../api/proveedores.js'
import { CAMPO, CONTROL, ERROR } from '../../clases.js'

// El precio al publico es opcional: la columna puede no estar.
const COLUMNAS = [
  { titulo: 'codigo', campo: 'codigo', obligatoria: true, texto: true },
  { titulo: 'nombre', campo: 'nombre', obligatoria: true, texto: true },
  { titulo: 'costo', campo: 'costo', obligatoria: true },
  { titulo: 'precio al publico', campo: 'precioPublico' },
]

type Props = { onClose: () => void; onExito: (mensaje: string) => void }

// Todos los articulos del archivo quedan con el proveedor que se elige aca.
const ImportarProductos = ({ onClose, onExito }: Props) => {
  // null mientras se cargan: el selector queda deshabilitado hasta tener lista.
  const [proveedores, setProveedores] = useState<Proveedor[] | null>(null)
  const [errorProveedores, setErrorProveedores] = useState<string | null>(null)
  // '' es sin proveedor, como en el alta de a uno.
  const [proveedorId, setProveedorId] = useState('')
  const id = useId()

  useEffect(() => {
    const controller = new AbortController()

    const cargarProveedores = async () => {
      try {
        setProveedores(await listarProveedores('', { signal: controller.signal }))
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
        // Sin la lista se puede cargar igual, sin proveedor.
        setProveedores([])
        setErrorProveedores('No se pudo cargar la lista de proveedores.')
      }
    }

    cargarProveedores()
    return () => controller.abort()
  }, [])

  const enviar = async (productos: FilaExcel[], archivo: string) => {
    // Sin la lista, proveedorId es '' (el selector esta deshabilitado).
    const proveedor = proveedores?.find((opcion) => String(opcion.id) === proveedorId)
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
      descripcion="La primera fila del archivo tiene que tener las columnas codigo, nombre, costo y, si queres, precio al publico. Los importes van sin el signo $. El precio se guarda como un porcentaje sobre el costo: si despues cambia el costo, cambia el precio. Todos los articulos se dan de alta con stock 0 y con el proveedor que elijas."
      columnas={COLUMNAS}
      textoBoton="Cargar articulos"
      enviar={enviar}
      onClose={onClose}
      onExito={onExito}
    >
      <div className={CAMPO}>
        <label htmlFor={id}>Proveedor de los articulos</label>
        <select
          className={CONTROL}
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
          <span id={`${id}-error`} className={ERROR}>
            {errorProveedores}
          </span>
        )}
      </div>
    </CargaExcel>
  )
}

export default ImportarProductos
