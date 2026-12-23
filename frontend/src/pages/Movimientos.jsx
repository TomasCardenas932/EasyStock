import { useState } from 'react'
import { LIMITE_MOVIMIENTOS, listarMovimientos } from '../api/movimientos.js'
import { useAviso, useListado } from './listado.js'
import EntradaStock from '../components/movimientos/EntradaStock.jsx'
import Boton from '../components/Boton.jsx'
import Esqueleto from '../components/Esqueleto.jsx'
import {
  AVISO,
  BOTONES,
  BUSCADOR,
  BUSCADOR_INPUT,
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

const formatoFecha = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

// Textos para mostrar los valores que guarda el backend.
const TIPOS = {
  alta: 'Alta',
  baja: 'Baja',
  modificacion: 'Modificacion',
  venta: 'Venta',
  entrada: 'Entrada',
}
const ENTIDADES = {
  producto: 'Articulo',
  proveedor: 'Proveedor',
  categoria: 'Categoria',
  cliente: 'Cliente',
}

// Unidades de stock que sumo o resto el movimiento. Sin cantidad, el
// movimiento no cambio el stock de ningun articulo.
const formatoCantidad = (cantidad) => {
  if (cantidad == null) return '-'
  return cantidad > 0 ? `+${cantidad}` : String(cantidad)
}

// Registro de operaciones: el backend genera un movimiento en cada alta, baja,
// modificacion o venta, con el usuario que la hizo (BRD, CB-07). Aca solo se cargan las entradas de stock (FRD,
// SC004.1). Vienen ordenados del mas nuevo al mas viejo.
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
  const [aviso, setAviso] = useAviso()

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
                <tr key={movimiento.id}>
                  <td className={`${TD} ${NUM}`}>{formatoFecha.format(new Date(movimiento.fecha))}</td>
                  {/* Los movimientos anteriores a que se registrara el usuario no lo tienen. */}
                  <td className={TD}>{movimiento.usuarioNombre ?? '-'}</td>
                  <td className={TD}>{TIPOS[movimiento.tipo] ?? movimiento.tipo}</td>
                  <td className={`${TD} ${MONO}`}>{movimiento.identificador}</td>
                  <td className={TD}>{ENTIDADES[movimiento.entidad] ?? movimiento.entidad}</td>
                  {/* El detalle puede ocupar dos lineas, asi la tabla entra a lo ancho con la columna Usuario. */}
                  <td className={`${FILA} min-w-[260px] px-4 py-3`}>
                    {movimiento.detalle}
                    {movimiento.referencia && (
                      <span className="block text-[13px] text-muted">Ref: {movimiento.referencia}</span>
                    )}
                  </td>
                  <td className={`${TD} ${NUM}`}>{formatoCantidad(movimiento.cantidad)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {cargandoEntrada && (
        <EntradaStock onClose={() => setCargandoEntrada(false)} onRegistrada={handleEntrada} />
      )}
    </section>
  )
}

export default Movimientos
