import { useEffect, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { listarProductos } from '../api/productos.js'
import { useAviso, useListado } from './listado.js'
import { registrarVenta } from '../api/ventas.js'
import AgregarArticulo from '../components/ventas/AgregarArticulo.jsx'
import NuevaVenta from '../components/ventas/NuevaVenta.jsx'
import { VENTA_POR_DEFECTO, textoCliente } from '../components/ventas/tipos.js'
import iconoCarrito from '../media/carro-de-la-compra.png'
import { PESOS, formatoPesos, formatoPrecio } from './entidades.js'
import Boton from '../components/Boton.jsx'
import Esqueleto from '../components/Esqueleto.jsx'
import {
  BUSCADOR_INPUT,
  CONTENEDOR,
  ELEGIDA,
  ERROR_GENERAL,
  ESTADO,
  ESTADO_ERROR,
  FILA,
  LIMPIAR,
  MONO,
  NUM,
  TABLA,
  TD,
  TH,
  TH_NUM,
} from '../clases.js'

// Comun a las dos tablas: si no entran, scrollean dentro de su caja.
const CAJA = `${CONTENEDOR} min-h-0 flex-1 overflow-y-auto`

// La columna derecha es angosta: celdas mas compactas para que entren sin
// scroll horizontal.
const TH_CHICO =
  'bg-accent-strong px-2.5 py-2 text-[13px] font-semibold tracking-[0.3px] whitespace-nowrap text-on-accent'
const TD_CHICO = `${FILA} px-2.5 py-2 whitespace-nowrap`

const TITULO = 'mb-2 block text-sm font-semibold text-fg'

// SC003 - Ventas. Primero se elige el tipo de venta y el cliente (NuevaVenta) y
// despues se cargan los articulos. El listado es de consulta: solo lo que hace
// falta para vender.
const Ventas = () => {
  const {
    lista: articulos,
    cargando,
    error,
    busqueda,
    setBusqueda,
    busquedaAplicada,
  } = useListado(listarProductos)
  // Tipo de venta y cliente. eligiendo: esta a la vista el paso para elegirlos.
  const [datos, setDatos] = useState(VENTA_POR_DEFECTO)
  const [eligiendo, setEligiendo] = useState(true)
  const [seleccionadoId, setSeleccionadoId] = useState(null)
  // La venta en curso vive solo en esta pantalla: cerrar la sesion la descarta
  // sin pedir confirmacion (regla 4).
  const [agregados, setAgregados] = useState([])
  // Articulo que espera confirmacion y cantidad antes de sumarse a la venta.
  const [porAgregar, setPorAgregar] = useState(null)
  const [registrando, setRegistrando] = useState(false)
  // La venta registrada se avisa en el paso de elegir, al que se vuelve. El
  // error queda a la vista hasta el proximo cambio en la venta.
  const [aviso, setAviso] = useAviso()
  const [errorVenta, setErrorVenta] = useState(null)

  // Solo cuenta como seleccionado si esta a la vista
  const seleccionado = articulos.find((articulo) => articulo.id === seleccionadoId)

  // Enter abre la confirmacion para el articulo resaltado.
  useEffect(() => {
    const handleEnter = (e) => {
      if (e.key !== 'Enter' || e.repeat || !seleccionado || porAgregar) return
      if (e.target.closest('input, textarea, select, button, a')) return

      e.preventDefault()
      setPorAgregar(seleccionado)
    }

    document.addEventListener('keydown', handleEnter)
    return () => document.removeEventListener('keydown', handleEnter)
  }, [seleccionado, porAgregar])

  // Si el articulo ya estaba en la venta se suma la cantidad a su fila en vez
  // de repetirlo.
  const confirmarAgregado = (cantidad) => {
    const articulo = porAgregar
    setAgregados((actuales) =>
      actuales.some((agregado) => agregado.id === articulo.id)
        ? actuales.map((agregado) =>
            agregado.id === articulo.id
              ? { ...agregado, cantidad: agregado.cantidad + cantidad }
              : agregado,
          )
        : [
            ...actuales,
            {
              id: articulo.id,
              codigo: articulo.codigo,
              nombre: articulo.nombre,
              precioPublico: articulo.precioPublico,
              cantidad,
            },
          ],
    )
    setPorAgregar(null)
    setSeleccionadoId(null)
    setErrorVenta(null)
  }

  const handleContinuar = (elegidos) => {
    setDatos(elegidos)
    setEligiendo(false)
    setAviso(null)
  }

  // Los articulos ya agregados se conservan. Sin seleccion, Enter no abre la
  // confirmacion de un articulo que no esta a la vista.
  const handleCambiar = () => {
    setSeleccionadoId(null)
    setErrorVenta(null)
    setEligiendo(true)
  }

  const handleRegistrar = async () => {
    setRegistrando(true)
    setErrorVenta(null)
    try {
      const venta = await registrarVenta(
        datos.cliente.id,
        agregados.map((agregado) => ({ productoId: agregado.id, cantidad: agregado.cantidad })),
      )
      // La proxima venta arranca de cero.
      setAgregados([])
      setBusqueda('')
      setDatos(VENTA_POR_DEFECTO)
      handleCambiar()
      setAviso(
        `Venta #${venta.id} registrada a ${venta.clienteNombre} por ${formatoPesos.format(venta.total)}`,
      )
    } catch (err) {
      setErrorVenta(err.message)
    } finally {
      setRegistrando(false)
    }
  }

  // Un click marca el articulo; otro click sobre el mismo lo desmarca.
  const alternarSeleccion = (id) => {
    setSeleccionadoId((actual) => (actual === id ? null : id))
  }

  const handleTeclaFila = (e, id) => {
    if (e.key === ' ') {
      e.preventDefault()
      alternarSeleccion(id)
    }
  }

  const buscando = busquedaAplicada.trim() !== ''
  // Un articulo sin precio publico no suma.
  const total = agregados.reduce(
    (suma, agregado) => suma + (agregado.precioPublico ?? 0) * agregado.cantidad,
    0,
  )

  if (eligiendo) return <NuevaVenta {...datos} aviso={aviso} onContinuar={handleContinuar} />

  // En pantallas angostas la columna derecha sube (-order-1): la barra, mas.
  const barra = (
    <div className="-order-2 flex w-full flex-wrap items-center justify-between gap-x-8 gap-y-3 rounded-md border border-line bg-surface px-4 py-3">
      <dl className="m-0 flex min-w-0 flex-wrap gap-x-8 gap-y-1 [&_dd]:m-0 [&_dd]:font-semibold [&_dd]:wrap-anywhere [&_dd]:text-fg [&_div]:flex [&_div]:items-baseline [&_div]:gap-2 [&_dt]:text-sm [&_dt]:text-muted">
        <div>
          <dt>Tipo</dt>
          <dd>{datos.tipo.nombre}</dd>
        </div>
        <div>
          <dt>Cliente</dt>
          <dd>{textoCliente(datos.cliente)}</dd>
        </div>
      </dl>
      <Boton type="button" variante="secundario" onClick={handleCambiar} disabled={registrando}>
        Cambiar
      </Boton>
    </div>
  )

  if (!datos.tipo.disponible) {
    return (
      <section className="flex flex-col gap-6">
        {barra}
        <div className={`${ESTADO} py-16 text-center`}>
          <h1>{datos.tipo.nombre}</h1>
          <p>Proximamente. Esta pantalla todavia no esta disponible.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="flex flex-wrap items-start gap-6 max-md:flex-col max-md:items-stretch">
      {barra}

      {/* Columna izquierda: listado de articulos y, debajo, el boton para
          registrar la venta. */}
      <div className="flex min-w-0 flex-[0_0_60%] flex-col gap-6 max-md:basis-auto">
        <div className="flex max-h-[calc((100vh-var(--topbar-height))*0.75-5.75rem)] flex-col">
          {cargando && <Esqueleto texto="Cargando articulos..." />}

          {error && <p className={ESTADO_ERROR}>{error}</p>}

          {!cargando && !error && articulos.length === 0 && (
            <p className={ESTADO}>
              {buscando
                ? `Ningun articulo coincide con "${busquedaAplicada}".`
                : 'No hay articulos cargados.'}
            </p>
          )}

          {!cargando && !error && articulos.length > 0 && (
            <div className={CAJA}>
              <table className={TABLA}>
                <thead className="sticky top-0 z-1">
                  <tr>
                    <th className={TH}>Codigo</th>
                    <th className={TH}>Nombre</th>
                    <th className={TH_NUM}>Precio publico</th>
                  </tr>
                </thead>
                <tbody>
                  {articulos.map((articulo) => (
                    <tr
                      key={articulo.id}
                      className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                      tabIndex={0}
                      aria-selected={articulo.id === seleccionadoId}
                      onClick={() => alternarSeleccion(articulo.id)}
                      onKeyDown={(e) => handleTeclaFila(e, articulo.id)}
                    >
                      <td className={`${TD} ${MONO} ${ELEGIDA}`}>{articulo.codigo}</td>
                      {/* Los nombres largos bajan de linea en vez de forzar scroll horizontal. */}
                      <td className={`${FILA} px-4 py-3 ${ELEGIDA}`}>{articulo.nombre}</td>
                      <td className={`${TD} ${NUM} ${ELEGIDA}`}>
                        {formatoPrecio(articulo.precioPublico)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-4">
          {errorVenta && (
            // El mensaje toma el ancho que deja el boton, para no empujarlo a otra fila.
            <p className={`flex-[1_1_200px] ${ERROR_GENERAL}`} role="alert">
              {errorVenta}
            </p>
          )}
          <Boton
            type="button"
            variante="primario"
            tamano="grande"
            onClick={handleRegistrar}
            disabled={agregados.length === 0 || registrando}
          >
            {/* El PNG es negro sobre transparente: se invierte para que se vea
                blanco sobre el fondo verde del boton. */}
            <img src={iconoCarrito} alt="" className="size-[22px] invert" />
            {registrando ? 'Registrando...' : 'Registrar venta'}
          </Boton>
        </div>
      </div>

      {/* Columna derecha: buscador arriba y articulos agregados debajo. En
          pantallas angostas pasa arriba del listado. */}
      <div className="flex h-[calc((100vh-var(--topbar-height))*0.75-5.75rem)] min-w-0 flex-1 flex-col gap-6 max-md:-order-1 max-md:h-auto max-md:max-h-[calc((100vh-var(--topbar-height))*0.75)]">
        <div className="rounded-md border border-line bg-surface p-4">
          <label className={TITULO} htmlFor="ventas-buscar">
            Buscar articulo
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              className={`${BUSCADOR_INPUT} min-w-0`}
              id="ventas-buscar"
              type="search"
              autoComplete="off"
              placeholder="Codigo o nombre"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
            {busqueda && (
              <button type="button" className={LIMPIAR} onClick={() => setBusqueda('')}>
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Ocupa todo el alto que deja el buscador: la tabla se estira y el total
            queda siempre al fondo de la columna. */}
        <div className="flex min-h-0 flex-1 flex-col">
          <h2 className={TITULO}>Articulos agregados</h2>

          {/* La caja se muestra siempre, aunque este vacia, para que llegue
              hasta el total sin dejar un hueco en la columna. */}
          <div className={CAJA}>
            <table className="w-full border-collapse text-[13px]">
              <thead className="sticky top-0 z-1">
                <tr>
                  <th className={`${TH_CHICO} text-left`}>Codigo</th>
                  <th className={`${TH_CHICO} text-left`}>Nombre</th>
                  <th className={`${TH_CHICO} text-right`}>Cant.</th>
                  <th className={`${TH_CHICO} text-right`}>Precio</th>
                </tr>
              </thead>
              <tbody>
                {agregados.map((agregado) => (
                  <tr key={agregado.id}>
                    <td className={`${TD_CHICO} ${MONO}`}>{agregado.codigo}</td>
                    {/* El nombre toma el ancho que sobra y se corta con "..." para que
                        codigo, cantidad y precio siempre se vean. El nombre completo
                        queda en el title. */}
                    <td className={`${FILA} w-full max-w-0 truncate px-2.5 py-2`} title={agregado.nombre}>
                      {agregado.nombre}
                    </td>
                    <td className={`${TD_CHICO} ${NUM}`}>{agregado.cantidad}</td>
                    <td className={`${TD_CHICO} ${NUM}`}>{formatoPrecio(agregado.precioPublico)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {agregados.length === 0 && (
              <p className="p-4 text-center text-sm">
                Selecciona un articulo y apreta Enter para agregarlo.
              </p>
            )}
          </div>

          <div
            className="mt-3 flex shrink-0 items-baseline justify-between gap-4 rounded-md bg-accent-strong px-4 py-3.5 text-on-accent"
            role="status"
          >
            <span className="text-sm font-semibold tracking-[0.3px]">Total</span>
            {/* mint-leaf sobre stormy-teal llega al contraste de texto grande, no al
                de texto comun: sirve para el monto pero no para la etiqueta. */}
            {/* El lector de pantalla anuncia el texto, no los digitos que giran. */}
            <span className="text-[22px] font-bold text-mint-leaf tabular-nums">
              <NumberFlow value={total} locales="es-AR" format={PESOS} aria-hidden />
              <span className="sr-only">{formatoPesos.format(total)}</span>
            </span>
          </div>
        </div>
      </div>

      {porAgregar && (
        <AgregarArticulo
          articulo={porAgregar}
          onClose={() => setPorAgregar(null)}
          onConfirmar={confirmarAgregado}
        />
      )}
    </section>
  )
}

export default Ventas
