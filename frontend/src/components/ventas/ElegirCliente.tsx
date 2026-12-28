import type { KeyboardEvent } from 'react'
import { listarClientes } from '../../api/clientes.js'
import { useListado } from '../../pages/listado.js'
import { MOSTRADOR, type ClienteVenta } from './tipos.js'
import {
  BUSCADOR_INPUT,
  ELEGIDA,
  LIMPIAR,
  LISTADO,
  MONO,
  TABLA,
  TD,
  TH,
  TITULO,
} from '../../clases.js'

type Props = {
  // null: todavia no hay un cliente elegido.
  clienteId: number | null
  onElegir: (cliente: ClienteVenta) => void
  // Enter en una fila. Sin onEnter la elige, como Espacio.
  onEnter?: (cliente: ClienteVenta) => void
  // Suma la columna Telefono, si la lista tiene lugar.
  conTelefono?: boolean
}

// Buscador y lista de clientes para elegir uno, con el Mostrador incluido. Va
// dentro de una columna flex: la lista toma el alto que sobra.
const ElegirCliente = ({ clienteId, onElegir, onEnter = onElegir, conTelefono = false }: Props) => {
  const { lista, cargando, error, busqueda, setBusqueda, busquedaAplicada } =
    useListado(listarClientes)

  const handleTeclaFila = (e: KeyboardEvent, elegido: ClienteVenta) => {
    if (e.key === ' ') {
      e.preventDefault()
      onElegir(elegido)
    }
    if (e.key === 'Enter' && !e.repeat) {
      e.preventDefault()
      onEnter(elegido)
    }
  }

  const buscando = busquedaAplicada.trim() !== ''

  return (
    <>
      <label className={TITULO} htmlFor="buscar-cliente">
        Cliente
      </label>
      <div className="mb-2 flex flex-wrap gap-2">
        <input
          className={`${BUSCADOR_INPUT} min-w-0`}
          id="buscar-cliente"
          type="search"
          autoComplete="off"
          placeholder="Buscar por codigo o nombre"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {busqueda && (
          <button type="button" className={LIMPIAR} onClick={() => setBusqueda('')}>
            Limpiar
          </button>
        )}
      </div>

      <div className={`${LISTADO} flex-1`}>
        <table className={TABLA}>
          <thead className="sticky top-0 z-1">
            <tr>
              <th className={TH}>Codigo</th>
              <th className={`${TH} w-full`}>Nombre</th>
              {conTelefono && <th className={TH}>Telefono</th>}
            </tr>
          </thead>
          <tbody>
            {/* El Mostrador va siempre primero, tambien al buscar. */}
            {[MOSTRADOR, ...lista].map((fila) => (
              <tr
                key={fila.id}
                className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                tabIndex={0}
                aria-selected={fila.id === clienteId}
                onClick={() => onElegir(fila)}
                onKeyDown={(e) => handleTeclaFila(e, fila)}
              >
                <td className={`${TD} ${MONO} ${ELEGIDA}`}>{fila.codigo}</td>
                <td className={`${TD} ${ELEGIDA}`}>{fila.nombre}</td>
                {conTelefono && <td className={`${TD} ${ELEGIDA}`}>{fila.telefono ?? '-'}</td>}
              </tr>
            ))}
          </tbody>
        </table>

        {error ? (
          <p className="p-4 text-sm font-medium text-danger" role="alert">
            {error}
          </p>
        ) : (
          lista.length === 0 && (
            <p className="p-4 text-center text-sm">
              {cargando && 'Cargando clientes...'}
              {!cargando &&
                (buscando
                  ? `Ningun cliente coincide con "${busquedaAplicada}".`
                  : 'No hay clientes cargados.')}
            </p>
          )
        )}
      </div>
    </>
  )
}

export default ElegirCliente
