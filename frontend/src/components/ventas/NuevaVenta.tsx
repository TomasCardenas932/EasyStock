import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { listarClientes } from '../../api/clientes.js'
import { useListado } from '../../pages/listado.js'
import Boton from '../Boton.jsx'
import { MOSTRADOR, TIPOS, textoCliente, type ClienteVenta, type TipoVenta } from './tipos.js'
import {
  AVISO,
  BUSCADOR_INPUT,
  ELEGIDA,
  LIMPIAR,
  LISTADO,
  MONO,
  PANTALLA,
  TABLA,
  TD,
  TH,
} from '../../clases.js'

const TITULO = 'mb-2 block p-0 text-sm font-semibold text-fg'

type Datos = { tipo: TipoVenta; cliente: ClienteVenta }
type Props = Datos & {
  aviso: string | null
  onContinuar: (datos: Datos) => void
}

// Paso previo a la venta: que se hace (factura, remito o presupuesto) y para
// que cliente. tipo y cliente: los elegidos al entrar. aviso: el resultado de
// la venta anterior.
const NuevaVenta = ({ tipo: tipoInicial, cliente: clienteInicial, aviso, onContinuar }: Props) => {
  const [tipo, setTipo] = useState(tipoInicial)
  const [cliente, setCliente] = useState(clienteInicial)
  const { lista, cargando, error, busqueda, setBusqueda, busquedaAplicada } =
    useListado(listarClientes)
  const continuarRef = useRef<HTMLButtonElement>(null)

  // Con el foco en el boton, una venta comun arranca con un Enter. Sin scroll:
  // en pantallas angostas el boton queda abajo de todo.
  useEffect(() => {
    continuarRef.current?.focus({ preventScroll: true })
  }, [])

  // Espacio elige el cliente de la fila; Enter lo elige y sigue.
  const handleTeclaFila = (e: KeyboardEvent, elegido: ClienteVenta) => {
    if (e.key === ' ') {
      e.preventDefault()
      setCliente(elegido)
    }
    if (e.key === 'Enter' && !e.repeat) {
      e.preventDefault()
      onContinuar({ tipo, cliente: elegido })
    }
  }

  const buscando = busquedaAplicada.trim() !== ''

  return (
    <section className={PANTALLA}>
      <header className="mb-6">
        <h1>Nueva venta</h1>
        <p>Elegi el tipo de venta y el cliente.</p>
      </header>

      <div className={AVISO} role="status">
        {aviso}
      </div>

      <div className="flex min-h-0 flex-1 gap-6 max-md:flex-col">
        <fieldset className="-mx-1 mt-0 -mb-1 min-w-0 max-w-[408px] flex-[0_0_35%] overflow-y-auto border-0 px-1 pt-0 pb-1 max-md:max-w-none max-md:flex-none">
          <legend className={TITULO}>Tipo de venta</legend>
          <div className="flex flex-col gap-2">
            {TIPOS.map((opcion) => (
              <label
                key={opcion.nombre}
                className="group flex cursor-pointer items-center gap-3 rounded-md border border-line bg-surface p-4 hover:border-line-hover has-checked:border-accent-indicator has-checked:bg-accent-faint has-checked:ring-1 has-checked:ring-accent-indicator has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
              >
                <input
                  type="radio"
                  name="tipo-venta"
                  className="size-[18px] flex-none cursor-pointer accent-accent outline-none"
                  checked={opcion.nombre === tipo.nombre}
                  onChange={() => setTipo(opcion)}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-fg group-has-checked:text-accent-text">
                      {opcion.nombre}
                    </span>
                    {!opcion.disponible && (
                      <span className="rounded bg-danger-soft px-2 py-0.5 text-xs font-semibold text-danger">
                        Proximamente
                      </span>
                    )}
                  </span>
                  <span className="block text-[13px] text-muted">{opcion.detalle}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <label className={TITULO} htmlFor="venta-buscar-cliente">
            Cliente
          </label>
          <div className="mb-2 flex flex-wrap gap-2">
            <input
              className={`${BUSCADOR_INPUT} min-w-0`}
              id="venta-buscar-cliente"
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
                  <th className={TH}>Telefono</th>
                </tr>
              </thead>
              <tbody>
                {/* El Mostrador va siempre primero, tambien al buscar. */}
                {[MOSTRADOR, ...lista].map((fila) => (
                  <tr
                    key={fila.id}
                    className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                    tabIndex={0}
                    aria-selected={fila.id === cliente.id}
                    onClick={() => setCliente(fila)}
                    onKeyDown={(e) => handleTeclaFila(e, fila)}
                  >
                    <td className={`${TD} ${MONO} ${ELEGIDA}`}>{fila.codigo}</td>
                    <td className={`${TD} ${ELEGIDA}`}>{fila.nombre}</td>
                    <td className={`${TD} ${ELEGIDA}`}>{fila.telefono ?? '-'}</td>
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
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-md border border-line bg-surface px-4 py-3">
        <p className="min-w-0 font-semibold wrap-anywhere text-fg" role="status">
          {tipo.nombre} para {textoCliente(cliente)}
        </p>
        <Boton
          ref={continuarRef}
          type="button"
          variante="primario"
          tamano="grande"
          onClick={() => onContinuar({ tipo, cliente })}
        >
          Continuar
        </Boton>
      </div>
    </section>
  )
}

export default NuevaVenta
