import { useCallback, useState, type KeyboardEvent } from 'react'
import { LIMITE_VENTAS, listarVentas, type Periodo } from '../../api/ventas.js'
import type { OpcionesRequest } from '../../api/http.js'
import { formatoFecha, formatoPesos } from '../../pages/entidades.js'
import { useListado } from '../../pages/listado.js'
import Boton from '../Boton.jsx'
import Esqueleto from '../Esqueleto.jsx'
import InspeccionarCompra from './InspeccionarCompra.jsx'
import {
  ELEGIDA,
  ESTADO,
  ESTADO_ERROR,
  FILTRO,
  LIMPIAR,
  LISTADO,
  MONO,
  NUM,
  TABLA,
  TD,
  TH,
  TH_NUM,
  TITULO,
} from '../../clases.js'

// Tope de los campos de fecha: sin el, el anio admite mas de cuatro digitos.
const FECHA_MAXIMA = '9999-12-31'

type Props = {
  clienteId: number
  periodo: Periodo
  onPeriodo: (periodo: Periodo) => void
}

// Compras de un cliente, filtradas por periodo. Se elige una para inspeccionarla.
// Al cambiar de cliente se monta de nuevo (key): no quedan compras del anterior.
const ComprasCliente = ({ clienteId, periodo, onPeriodo }: Props) => {
  const { desde, hasta } = periodo
  const listar = useCallback(
    (_: string, opciones: OpcionesRequest) => listarVentas(clienteId, { desde, hasta }, opciones),
    [clienteId, desde, hasta],
  )
  const { lista: ventas, cargando, error } = useListado(listar)
  const [seleccionadaId, setSeleccionadaId] = useState<number | null>(null)
  const [inspeccionando, setInspeccionando] = useState(false)

  // Solo cuenta como seleccionada si esta a la vista.
  const seleccionada = error ? undefined : ventas.find((venta) => venta.id === seleccionadaId)

  // Un click marca la compra; otro click sobre la misma la desmarca.
  const alternarSeleccion = (id: number) => {
    setSeleccionadaId((actual) => (actual === id ? null : id))
  }

  const handleTeclaFila = (e: KeyboardEvent, id: number) => {
    if (e.key === ' ') {
      e.preventDefault()
      alternarSeleccion(id)
    }
  }

  const filtrando = desde !== '' || hasta !== ''

  return (
    <>
      <div className="mb-2 flex flex-wrap items-end gap-3">
        <div>
          <label className={TITULO} htmlFor="compras-desde">
            Desde
          </label>
          <input
            className={FILTRO}
            id="compras-desde"
            type="date"
            max={hasta || FECHA_MAXIMA}
            value={desde}
            onChange={(e) => onPeriodo({ desde: e.target.value, hasta })}
          />
        </div>
        <div>
          <label className={TITULO} htmlFor="compras-hasta">
            Hasta
          </label>
          <input
            className={FILTRO}
            id="compras-hasta"
            type="date"
            min={desde}
            max={FECHA_MAXIMA}
            value={hasta}
            onChange={(e) => onPeriodo({ desde, hasta: e.target.value })}
          />
        </div>
        {filtrando && (
          <button
            type="button"
            className={`${LIMPIAR} py-3`}
            onClick={() => onPeriodo({ desde: '', hasta: '' })}
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="mb-2 flex items-center justify-between gap-4">
        <p className="text-sm" role="status">
          {!cargando &&
            !error &&
            (ventas.length === LIMITE_VENTAS
              ? `Se muestran las ${LIMITE_VENTAS} mas recientes: filtra por fecha para ver las anteriores`
              : `${ventas.length} ${ventas.length === 1 ? 'compra' : 'compras'}`)}
        </p>
        <Boton
          type="button"
          variante="primario"
          onClick={() => setInspeccionando(true)}
          disabled={!seleccionada}
        >
          Inspeccionar
        </Boton>
      </div>

      {cargando && <Esqueleto texto="Cargando compras..." />}

      {error && (
        <p className={ESTADO_ERROR} role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && ventas.length === 0 && (
        <p className={ESTADO}>
          {filtrando ? 'El cliente no tiene compras en ese periodo.' : 'El cliente no tiene compras.'}
        </p>
      )}

      {!cargando && !error && ventas.length > 0 && (
        <div className={LISTADO}>
          <table className={TABLA}>
            <thead className="sticky top-0 z-1">
              <tr>
                <th className={TH}>Compra</th>
                <th className={TH}>Fecha y hora</th>
                <th className={TH}>Usuario</th>
                <th className={TH_NUM}>Total</th>
              </tr>
            </thead>
            <tbody>
              {ventas.map((venta) => (
                <tr
                  key={venta.id}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                  tabIndex={0}
                  aria-selected={venta.id === seleccionadaId}
                  onClick={() => alternarSeleccion(venta.id)}
                  onKeyDown={(e) => handleTeclaFila(e, venta.id)}
                >
                  <td className={`${TD} ${MONO} ${ELEGIDA}`}>#{venta.id}</td>
                  <td className={`${TD} ${ELEGIDA}`}>{formatoFecha.format(new Date(venta.fecha))}</td>
                  <td className={`${TD} ${ELEGIDA}`}>{venta.usuarioNombre ?? '-'}</td>
                  <td className={`${TD} ${NUM} ${ELEGIDA}`}>{formatoPesos.format(venta.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {inspeccionando && seleccionada && (
        <InspeccionarCompra ventaId={seleccionada.id} onClose={() => setInspeccionando(false)} />
      )}
    </>
  )
}

export default ComprasCliente
