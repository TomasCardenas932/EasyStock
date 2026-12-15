import { useEffect, useState } from 'react'
import NumberFlow from '@number-flow/react'
import { obtenerResumen } from '../api/dashboard.js'
import { useSesion } from '../sesion/SesionContext.js'
import { ESTADOS, cantidadSugerida, estadoStock } from './reposicion.js'
import { BARRA, ESTADO_ERROR, FILA, NUM, TABLA, TD } from '../clases.js'

const PANEL = 'flex min-w-0 flex-col overflow-hidden rounded-md border border-line bg-surface'
const PANEL_VACIO = 'px-6 pb-6'
// Al pie del panel aunque la lista sea mas corta que el panel de al lado.
const PANEL_PIE = 'mt-auto border-t border-line px-6 py-3 text-sm'

// La tabla del panel lleva el encabezado claro: el stormy-teal queda para las
// tablas de las pantallas de ABM.
const TH_PANEL =
  'bg-accent-faint px-4 py-3 text-[13px] font-semibold tracking-[0.3px] whitespace-nowrap text-accent-text first:pl-6 last:pr-6'
const TD_PANEL = `${TD} first:pl-6 last:pr-6`
// Con tres cuartos del ancho, nombre y proveedor pasan a otra linea en vez de
// obligar a desplazar la tabla.
const TD_LARGO = `${FILA} min-w-[140px] px-4 py-3 last:pr-6`
const FUERTE = 'font-bold text-fg'

// Los recuadros con los totales, y su esqueleto mientras carga.
const GRILLA_RECUADROS =
  'm-0 grid list-none grid-cols-4 gap-6 p-0 max-lg:grid-cols-2 max-lg:gap-4 max-xs:grid-cols-1'
const RECUADRO = 'flex min-h-[132px] flex-col gap-1 rounded-md border p-6 max-xs:min-h-0 max-xs:p-5'

const ESTADO_STOCK = {
  sinStock: 'border-alerta bg-alerta text-alerta-text',
  bajo: 'border-danger bg-surface text-danger',
}

const formatoFecha = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

// "Sin stock" se pinta en sandy-brown cuando hay articulos en cero: es lo primero
// que hay que reponer (FRD, regla 1).
const RECUADROS = [
  { clave: 'articulos', texto: 'Articulos cargados' },
  { clave: 'sinStock', texto: 'Sin stock', destacado: true },
  { clave: 'paraReponer', texto: 'Para reponer (sin stock o stock ≤ umbral)' },
  { clave: 'sinPrecio', texto: 'Sin precio al publico' },
]

// FRD, regla 1: los articulos mas urgentes de reponer, primero los que no
// tienen stock. total es la cantidad de articulos para reponer.
const ArticulosParaReponer = ({ articulos, total }) => {
  return (
    <section className={PANEL} aria-labelledby="dashboard-reponer">
      <header className="px-6 pt-6 pb-4">
        <h2 id="dashboard-reponer" className="mb-1 text-xl">
          Articulos para reponer
        </h2>
        <p className="text-sm">Primero los que no tienen stock. Cantidad sugerida = 2 × umbral − stock.</p>
      </header>

      {articulos.length === 0 ? (
        <p className={PANEL_VACIO}>No hay articulos para reponer.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className={TABLA}>
            <thead>
              <tr>
                <th className={`${TH_PANEL} text-left`}>Estado</th>
                <th className={`${TH_PANEL} text-left`}>Codigo</th>
                <th className={`${TH_PANEL} text-left`}>Nombre</th>
                <th className={`${TH_PANEL} text-right`}>Stock</th>
                <th className={`${TH_PANEL} text-right`}>Umbral</th>
                <th className={`${TH_PANEL} text-right`}>Pedir</th>
                <th className={`${TH_PANEL} text-left`}>Proveedor</th>
              </tr>
            </thead>
            <tbody>
              {articulos.map((articulo) => {
                const estado = estadoStock(articulo)
                return (
                  <tr key={articulo.id}>
                    <td className={TD_PANEL}>
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ESTADO_STOCK[estado]}`}
                      >
                        {ESTADOS[estado]}
                      </span>
                    </td>
                    <td className={`${TD_PANEL} font-mono text-soft`}>{articulo.codigo}</td>
                    <td className={TD_LARGO}>{articulo.nombre}</td>
                    <td className={`${TD_PANEL} ${NUM} ${estado === 'sinStock' ? FUERTE : ''}`}>
                      {articulo.stock}
                    </td>
                    <td className={`${TD_PANEL} ${NUM}`}>{articulo.umbralMinimo ?? '-'}</td>
                    <td className={`${TD_PANEL} ${NUM} ${FUERTE}`}>{cantidadSugerida(articulo) ?? '-'}</td>
                    <td className={TD_LARGO}>{articulo.proveedor?.nombre ?? '-'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {articulos.length < total && (
        <p className={PANEL_PIE}>
          Se muestran los {articulos.length} mas urgentes de {total} articulos para reponer.
        </p>
      )}
    </section>
  )
}

// FRD, regla 2: los articulos sin precio al publico, que no se pueden vender
// hasta que se les asigne uno. total es la cantidad de articulos sin precio.
const ArticulosSinPrecio = ({ articulos, total }) => {
  return (
    <section className={PANEL} aria-labelledby="dashboard-sin-precio">
      <header className="px-6 pt-6 pb-4">
        <h2 id="dashboard-sin-precio" className="mb-1 text-xl">
          Sin precio al publico
        </h2>
        <p className="text-sm">No se pueden vender hasta asignarles precio.</p>
      </header>

      {articulos.length === 0 ? (
        <p className={PANEL_VACIO}>Todos los articulos tienen precio.</p>
      ) : (
        <ul className="m-0 list-none p-0">
          {articulos.map((articulo) => (
            <li key={articulo.id} className="flex flex-col gap-0.5 border-t border-line px-6 py-3">
              <span className="text-sm font-semibold wrap-anywhere text-fg">
                <span className="font-mono font-bold">{articulo.codigo}</span> {articulo.nombre}
              </span>
              <span className="text-[13px] text-muted">
                {articulo.proveedor?.nombre ?? 'Sin proveedor'}
              </span>
            </li>
          ))}
        </ul>
      )}

      {articulos.length < total && (
        <p className={PANEL_PIE}>
          Se muestran {articulos.length} de {total} articulos sin precio.
        </p>
      )}
    </section>
  )
}

// NumberFlow anima solo cuando el valor cambia: arranca en 0 y en el cuadro
// siguiente pasa al valor, asi el numero sube al aparecer.
const Contador = ({ valor }) => {
  const [mostrado, setMostrado] = useState(0)

  useEffect(() => {
    const cuadro = requestAnimationFrame(() => setMostrado(valor))
    return () => cancelAnimationFrame(cuadro)
  }, [valor])

  return <NumberFlow value={mostrado} locales="es-AR" />
}

const saludo = (fecha) => {
  const hora = fecha.getHours()
  if (hora >= 5 && hora < 12) return 'Buenos dias'
  if (hora >= 12 && hora < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

// FRD, SC001: mensaje de encabezado con el nombre del empleado (regla 0) y
// el estado del inventario. Los datos se piden cada vez que se abre la
// pantalla, asi reflejan las ventas y entradas que se hayan cargado.
const Dashboard = () => {
  const { usuario } = useSesion()
  const [ahora] = useState(() => new Date())
  // { articulos, sinStock, paraReponer, sinPrecio, reponer, articulosSinPrecio,
  // fecha } o null mientras carga. Las dos listas traen solo los primeros
  // articulos, ya ordenados.
  const [resumen, setResumen] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    const cargarResumen = async () => {
      try {
        const datos = await obtenerResumen({ signal: controller.signal })
        setResumen({ ...datos, fecha: new Date() })
      } catch (err) {
        // El mensaje lo arma http.ts: el del backend, o el de sin conexion.
        if (err.name !== 'AbortError') setError(err.message)
      }
    }

    cargarResumen()
    return () => controller.abort()
  }, [])

  return (
    <section>
      <header className="mb-6">
        <h1>
          {saludo(ahora)}, {usuario.nombre} {usuario.apellido}
        </h1>
        {resumen && (
          <p>
            Este es el estado del inventario al {formatoFecha.format(resumen.fecha)}. Se recalcula
            con cada venta, entrada de stock o modificacion de un articulo.
          </p>
        )}
      </header>

      {!resumen && !error && (
        <div role="status" className={GRILLA_RECUADROS}>
          <span className="sr-only">Cargando el estado del inventario...</span>
          {RECUADROS.map(({ clave }) => (
            <div key={clave} className={`${RECUADRO} border-line bg-surface`}>
              <div className={`h-10 w-20 ${BARRA}`} />
              <div className={`mt-1 h-4 w-3/4 ${BARRA}`} />
            </div>
          ))}
        </div>
      )}

      {error && <p className={ESTADO_ERROR}>{error}</p>}

      {resumen && (
        <ul className={GRILLA_RECUADROS}>
          {RECUADROS.map(({ clave, texto, destacado }) => {
            const destacar = destacado && resumen[clave] > 0
            return (
              <li
                key={clave}
                className={`${RECUADRO} ${
                  destacar ? 'border-alerta bg-alerta text-alerta-text' : 'border-line bg-surface text-fg'
                }`}
              >
                <strong className="text-4xl leading-[1.1] font-bold tabular-nums">
                  <Contador valor={resumen[clave]} />
                </strong>
                <span className={destacar ? 'text-[15px]' : 'text-[15px] text-muted'}>{texto}</span>
              </li>
            )
          })}
        </ul>
      )}

      {/* Reposicion ocupa tres cuartos del ancho y los articulos sin precio el
          cuarto restante. Los dos paneles toman el alto del mas largo. */}
      {resumen && (
        <div className="mt-8 grid grid-cols-[minmax(0,3fr)_minmax(0,1fr)] gap-6 max-lg:grid-cols-1">
          <ArticulosParaReponer articulos={resumen.reponer} total={resumen.paraReponer} />
          <ArticulosSinPrecio articulos={resumen.articulosSinPrecio} total={resumen.sinPrecio} />
        </div>
      )}
    </section>
  )
}

export default Dashboard
