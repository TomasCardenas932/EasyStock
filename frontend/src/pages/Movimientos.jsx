import { useState } from 'react'
import { LIMITE_MOVIMIENTOS, listarMovimientos } from '../api/movimientos.js'
import { formatoFecha } from './entidades.js'
import { useAviso, useListado } from './listado.js'
import EntradaStock from '../components/movimientos/EntradaStock.jsx'
import InspeccionarCompra from '../components/ventas/InspeccionarCompra.jsx'
import Boton from '../components/Boton.jsx'
import Esqueleto from '../components/Esqueleto.jsx'
import {
  AVISO,
  BOTONES,
  BUSCADOR,
  BUSCADOR_INPUT,
  ELEGIDA,
  ENCABEZADO,
  ESTADO,
  ESTADO_ERROR,
  FILA,
  LIMPIAR,
  LISTADO,
  MONO,
  NUM,
  PANTALLA,
  TABLA,
  TD,
  TH,
  TH_NUM,
} from '../clases.js'

// Textos para mostrar los valores que guarda el backend. Las ventas anteriores
// a las compras tienen un movimiento de tipo venta por articulo.
const TIPOS = {
  alta: 'Alta',
  baja: 'Baja',
  modificacion: 'Modificacion',
  venta: 'Venta',
  compra: 'Compra',
  entrada: 'Entrada',
}
const ENTIDADES = {
  producto: 'Articulo',
  proveedor: 'Proveedor',
  categoria: 'Categoria',
  cliente: 'Cliente',
  venta: 'Venta',
}

// Unidades de stock que sumo o resto el movimiento. Sin cantidad, el
// movimiento no cambio el stock de ningun articulo.
const formatoCantidad = (cantidad) => {
  if (cantidad == null) return '-'
  return cantidad > 0 ? `+${cantidad}` : String(cantidad)
}

// Registro de operaciones: el backend genera un movimiento en cada alta, baja,
// modificacion o venta, con el usuario que la hizo (BRD, CB-07). Aca solo se
// cargan las entradas de stock (FRD, SC004.1) y se inspeccionan las compras.
// Vienen ordenados del mas nuevo al mas viejo.
const Movimientos = () => {
  const {
    lista: movimientos,
    cargando,
    error,
    busqueda,
    setBusqueda,
    busquedaAplicada,
    recargar,
  } = useListado(listarMovimientos)
  const [cargandoEntrada, setCargandoEntrada] = useState(false)
  const [seleccionadoId, setSeleccionadoId] = useState(null)
  const [inspeccionando, setInspeccionando] = useState(false)
  const [aviso, setAviso] = useAviso()

  // Solo cuenta como seleccionada si esta a la vista.
  const compra = movimientos.find((movimiento) => movimiento.id === seleccionadoId)

  // Un click marca la compra; otro click sobre la misma la desmarca.
  const alternarSeleccion = (id) => {
    setSeleccionadoId((actual) => (actual === id ? null : id))
  }

  const handleTeclaFila = (e, id) => {
    if (e.key === ' ') {
      e.preventDefault()
      alternarSeleccion(id)
    }
  }

  // Cada entrada registrada recarga la lista, tambien las de "Registrar y
  // cargar otro", que dejan el cuadro abierto.
  const handleEntrada = (mensaje) => {
    setAviso(mensaje)
    recargar()
  }

  const buscando = busquedaAplicada.trim() !== ''

  return (
    <section className={PANTALLA}>
      <header className={ENCABEZADO}>
        <div>
          <h1>Movimientos</h1>
          {!cargando && !error && (
            <p>
              {movimientos.length === LIMITE_MOVIMIENTOS
                ? `Se muestran los ${LIMITE_MOVIMIENTOS} mas recientes: busca por fecha para ver los anteriores`
                : buscando
                  ? `${movimientos.length} movimientos encontrados`
                  : `${movimientos.length} movimientos registrados`}
            </p>
          )}
        </div>

        <div className={BOTONES}>
          <Boton
            type="button"
            variante="secundario"
            onClick={() => setInspeccionando(true)}
            disabled={!compra}
          >
            Inspeccionar
          </Boton>
          <Boton type="button" variante="primario" onClick={() => setCargandoEntrada(true)}>
            + Entrada de stock
          </Boton>
        </div>
      </header>

      <div className={BUSCADOR}>
        <label className="sr-only" htmlFor="buscador-movimientos">
          Buscar movimientos
        </label>
        <input
          className={`${BUSCADOR_INPUT} max-w-[420px]`}
          id="buscador-movimientos"
          type="search"
          autoComplete="off"
          placeholder="Buscar por fecha (dd/mm/aaaa) o identificador (#302)"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {busqueda && (
          <button type="button" className={LIMPIAR} onClick={() => setBusqueda('')}>
            Limpiar
          </button>
        )}
      </div>

      <div className={AVISO} role="status">
        {aviso}
      </div>

      {cargando && <Esqueleto texto="Cargando movimientos..." />}

      {error && <p className={ESTADO_ERROR}>{error}</p>}

      {!cargando && !error && movimientos.length === 0 && (
        <p className={ESTADO}>
          {buscando
            ? `Ningun movimiento coincide con "${busquedaAplicada}".`
            : 'Todavia no hay movimientos registrados.'}
        </p>
      )}

      {!cargando && !error && movimientos.length > 0 && (
        <div className={LISTADO}>
          <table className={TABLA}>
            <thead className="sticky top-0 z-1">
              <tr>
                <th className={TH}>Fecha y hora</th>
                <th className={TH}>Usuario</th>
                <th className={TH}>Tipo</th>
                <th className={TH}>Identificador</th>
                <th className={TH}>Entidad</th>
                <th className={TH}>Detalle</th>
                <th className={TH_NUM}>Cantidad</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((movimiento) => (
                // Solo se eligen las compras: son las que se pueden inspeccionar.
                <tr
                  key={movimiento.id}
                  {...(movimiento.ventaId != null && {
                    className:
                      'cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus',
                    tabIndex: 0,
                    'aria-selected': movimiento.id === seleccionadoId,
                    onClick: () => alternarSeleccion(movimiento.id),
                    onKeyDown: (e) => handleTeclaFila(e, movimiento.id),
                  })}
                >
                  <td className={`${TD} ${NUM} ${ELEGIDA}`}>{formatoFecha.format(new Date(movimiento.fecha))}</td>
                  {/* Los movimientos anteriores a que se registrara el usuario no lo tienen. */}
                  <td className={`${TD} ${ELEGIDA}`}>{movimiento.usuarioNombre ?? '-'}</td>
                  <td className={`${TD} ${ELEGIDA}`}>{TIPOS[movimiento.tipo] ?? movimiento.tipo}</td>
                  <td className={`${TD} ${MONO} ${ELEGIDA}`}>{movimiento.identificador}</td>
                  <td className={`${TD} ${ELEGIDA}`}>{ENTIDADES[movimiento.entidad] ?? movimiento.entidad}</td>
                  {/* El detalle puede ocupar dos lineas, asi la tabla entra a lo ancho con la columna Usuario. */}
                  <td className={`${FILA} ${ELEGIDA} min-w-[260px] px-4 py-3`}>
                    {movimiento.detalle}
                    {movimiento.referencia && (
                      <span className="block text-[13px] text-muted">Ref: {movimiento.referencia}</span>
                    )}
                  </td>
                  <td className={`${TD} ${NUM} ${ELEGIDA}`}>{formatoCantidad(movimiento.cantidad)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {inspeccionando && compra && (
        <InspeccionarCompra ventaId={compra.ventaId} onClose={() => setInspeccionando(false)} />
      )}

      {cargandoEntrada && (
        <EntradaStock onClose={() => setCargandoEntrada(false)} onRegistrada={handleEntrada} />
      )}
    </section>
  )
}

export default Movimientos
