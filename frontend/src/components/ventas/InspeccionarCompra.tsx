import { useEffect, useState } from 'react'
import Modal from '../Modal.jsx'
import Esqueleto from '../Esqueleto.jsx'
import { obtenerVenta, type Venta } from '../../api/ventas.js'
import { formatoPesos } from '../../pages/entidades.js'
import { CONTENEDOR, ERROR_GENERAL, FILA, NUM, TABLA, TD, TH, TH_NUM } from '../../clases.js'

type Props = { ventaId: number; onClose: () => void }

// Lo que se vendio en una compra: nombre, cantidad y precio de cada articulo, y
// el total.
const InspeccionarCompra = ({ ventaId, onClose }: Props) => {
  const [venta, setVenta] = useState<Venta | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    obtenerVenta(ventaId, { signal: controller.signal })
      .then(setVenta)
      .catch((err: Error) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
    return () => controller.abort()
  }, [ventaId])

  return (
    <Modal titulo={`Compra #${ventaId}`} onClose={onClose}>
      {error && (
        <p className={ERROR_GENERAL} role="alert">
          {error}
        </p>
      )}

      {!venta && !error && <Esqueleto texto="Cargando compra..." filas={3} />}

      {venta && (
        <div className={CONTENEDOR}>
          <table className={TABLA}>
            <thead>
              <tr>
                <th className={TH}>Nombre</th>
                <th className={TH_NUM}>Cantidad</th>
                <th className={TH_NUM}>Precio</th>
              </tr>
            </thead>
            <tbody>
              {/* Un articulo puede estar en mas de una linea: la clave es su posicion. */}
              {venta.articulos.map((articulo, posicion) => (
                <tr key={posicion}>
                  <td className={`${FILA} px-4 py-3`}>{articulo.nombre}</td>
                  <td className={`${TD} ${NUM}`}>{articulo.cantidad}</td>
                  <td className={`${TD} ${NUM}`}>{formatoPesos.format(articulo.precio)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-line-strong text-base font-bold text-fg">
              <tr>
                <th className="px-4 py-3 text-left" scope="row" colSpan={2}>
                  Total
                </th>
                <td className={`px-4 py-3 ${NUM}`}>{formatoPesos.format(venta.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </Modal>
  )
}

export default InspeccionarCompra
