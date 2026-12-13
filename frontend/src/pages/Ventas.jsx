import { useEffect, useState } from 'react'
import { listarProductos } from '../api/productos.js'
import { registrarVenta } from '../api/ventas.js'
import AgregarArticulo from '../components/ventas/AgregarArticulo.jsx'
import iconoCarrito from '../media/carro-de-la-compra.png'
import { formatoPesos, formatoPrecio } from './entidades.js'
import Boton from '../components/Boton.jsx'
import {
  BUSCADOR_INPUT,
  CONTENEDOR,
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

// Fila elegida: fondo marcado y barra a la izquierda, como el item activo de
// la sidebar.
const ELEGIDA =
  'in-aria-selected:bg-accent-soft in-aria-selected:font-semibold in-aria-selected:text-accent-text first:in-aria-selected:shadow-[inset_3px_0_0_var(--accent-indicator)]'

// La columna derecha es angosta: celdas mas compactas para que entren sin
// scroll horizontal.
const TH_CHICO =
  'bg-accent-strong px-2.5 py-2 text-[13px] font-semibold tracking-[0.3px] whitespace-nowrap text-on-accent'
const TD_CHICO = `${FILA} px-2.5 py-2 whitespace-nowrap`

const TITULO = 'mb-2 block text-sm font-semibold text-fg'

// Listado de consulta para el mostrador: solo lo que hace falta para vender.
function Ventas() {
  const [articulos, setArticulos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [busqueda, setBusqueda] = useState('')
  const [busquedaAplicada, setBusquedaAplicada] = useState('')
  const [seleccionadoId, setSeleccionadoId] = useState(null)
  // La venta en curso vive solo en esta pantalla: cerrar la sesion la descarta
  // sin pedir confirmacion (regla 4).
  const [agregados, setAgregados] = useState([])
  // Articulo que espera confirmacion y cantidad antes de sumarse a la venta.
  const [porAgregar, setPorAgregar] = useState(null)
  const [registrando, setRegistrando] = useState(false)
  // Resultado del ultimo intento de registrar la venta: { tipo, texto }.
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function cargarArticulos() {
      try {
        setArticulos(await listarProductos(busquedaAplicada, { signal: controller.signal }))
        setError(null)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('No se pudieron cargar los articulos. Verifica que el backend este corriendo.')
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false)
      }
    }

    cargarArticulos()
    return () => controller.abort()
  }, [busquedaAplicada])

  // Espera a que el usuario deje de escribir antes de consultar al backend.
  useEffect(() => {
    const timer = setTimeout(() => setBusquedaAplicada(busqueda), 300)
    return () => clearTimeout(timer)
  }, [busqueda])

  // Solo cuenta como seleccionado si esta a la vista
  const seleccionado = articulos.find((articulo) => articulo.id === seleccionadoId)

  // Enter abre la confirmacion para el articulo resaltado.
  useEffect(() => {
    function handleEnter(e) {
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
  function confirmarAgregado(cantidad) {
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
    setResultado(null)
  }

  // El aviso de exito se va solo; un error queda a la vista hasta el proximo
  // cambio en la venta.
  useEffect(() => {
    if (resultado?.tipo !== 'exito') return
    const timer = setTimeout(() => setResultado(null), 4000)
    return () => clearTimeout(timer)
  }, [resultado])

  async function handleRegistrar() {
    setRegistrando(true)
    setResultado(null)
    try {
      const venta = await registrarVenta(
        agregados.map((agregado) => ({ productoId: agregado.id, cantidad: agregado.cantidad })),
      )
      setAgregados([])
      setResultado({
        tipo: 'exito',
        texto: `Venta #${venta.id} registrada por ${formatoPesos.format(venta.total)}`,
      })
    } catch (err) {
      setResultado({ tipo: 'error', texto: err.message })
    } finally {
      setRegistrando(false)
    }
  }

  // Un click marca el articulo; otro click sobre el mismo lo desmarca.
  function alternarSeleccion(id) {
    setSeleccionadoId((actual) => (actual === id ? null : id))
  }

  function handleTeclaFila(e, id) {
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

  return (
    <section className="flex items-start gap-6 max-md:flex-col max-md:items-stretch">
      {/* Columna izquierda: listado de articulos y, debajo, el boton para
          registrar la venta. */}
      <div className="flex min-w-0 flex-[0_0_60%] flex-col gap-6 max-md:basis-auto">
        <div className="flex max-h-[calc((100vh-var(--topbar-height))*0.75)] flex-col">
          {cargando && <p className={ESTADO}>Cargando articulos...</p>}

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
          {resultado && (
            <p
              // El mensaje toma el ancho que deja el boton, para no empujarlo a otra fila.
              className={`flex-[1_1_200px] px-3.5 py-2.5 text-sm font-semibold ${
                resultado.tipo === 'error'
                  ? 'border-l-4 border-danger bg-danger-soft text-fg'
                  : 'rounded-md bg-accent text-on-accent'
              }`}
              role={resultado.tipo === 'error' ? 'alert' : 'status'}
            >
              {resultado.texto}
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
      <div className="flex h-[calc((100vh-var(--topbar-height))*0.75)] min-w-0 flex-1 flex-col gap-6 max-md:-order-1 max-md:h-auto max-md:max-h-[calc((100vh-var(--topbar-height))*0.75)]">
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
            <span className="text-[22px] font-bold text-mint-leaf tabular-nums">{formatoPesos.format(total)}</span>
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
