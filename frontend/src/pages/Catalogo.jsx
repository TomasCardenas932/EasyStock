import { useEffect, useState } from 'react'
import ENTIDADES from './entidades.js'
import MenuDesplegable from '../components/MenuDesplegable.jsx'
import Boton from '../components/Boton.jsx'
import {
  AVISO,
  BOTONES,
  BUSCADOR,
  BUSCADOR_INPUT,
  ENCABEZADO,
  ESTADO,
  ESTADO_ERROR,
  FILA,
  FILTRO,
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

// clase de cada columna en entidades.js
const CLASES = { mono: MONO, num: NUM }

// Fila elegida: fondo marcado y una barra a la izquierda, que la distingue de
// la que tiene el mouse encima.
const ELEGIDA = 'in-aria-selected:bg-accent-soft first:in-aria-selected:shadow-[inset_4px_0_0_var(--accent)]'

// Conmutador entre las tablas del sistema: los botones de ABM y el buscador
// son los mismos, solo cambia la entidad que se esta viendo.
const OPCION_TABLA =
  'cursor-pointer rounded border border-transparent px-[18px] py-2 text-sm font-semibold text-muted hover:not-aria-pressed:bg-surface hover:not-aria-pressed:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus aria-pressed:cursor-default aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent'

function Catalogo() {
  const [claveEntidad, setClaveEntidad] = useState(ENTIDADES[0].clave)
  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [version, setVersion] = useState(0)
  const [busqueda, setBusqueda] = useState('')
  const [busquedaAplicada, setBusquedaAplicada] = useState('')
  const [modal, setModal] = useState(null)
  const [aviso, setAviso] = useState(null)
  // Id del registro elegido con un click en la tabla: Modificar y Baja operan
  // sobre el sin pedir la clave. Se guarda el id y no el registro, asi despues
  // de recargar la lista toma los datos nuevos, y si el registro ya no esta
  // (dado de baja, o fuera de la busqueda) no queda nada seleccionado.
  const [idSeleccionado, setIdSeleccionado] = useState(null)
  // Filtro del listado (entidades con filtros, como Articulos): campo por el
  // que se filtra ('' sin filtro), id elegido en el desplegable ('' ninguno
  // todavia) y la lista del desplegable (null mientras se carga).
  const [campoFiltro, setCampoFiltro] = useState('')
  const [idFiltro, setIdFiltro] = useState('')
  const [opcionesFiltro, setOpcionesFiltro] = useState(null)

  const entidad = ENTIDADES.find((e) => e.clave === claveEntidad)
  const filtro = entidad.filtros?.find((f) => f.campo === campoFiltro)
  // Terminacion de los textos que concuerdan con la entidad: los/las, cargados/cargadas.
  const o = entidad.femenino ? 'a' : 'o'

  useEffect(() => {
    const controller = new AbortController()

    async function cargarRegistros() {
      try {
        const filtros = campoFiltro && idFiltro ? { [campoFiltro]: idFiltro } : {}
        setRegistros(
          await entidad.listar(busquedaAplicada, { signal: controller.signal }, filtros),
        )
        setError(null)
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            `No se pudieron cargar ${entidad.femenino ? 'las' : 'los'} ${entidad.plural}. Verifica que el backend este corriendo.`,
          )
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false)
      }
    }

    cargarRegistros()
    return () => controller.abort()
  }, [entidad, version, busquedaAplicada, campoFiltro, idFiltro])

  // Lista del desplegable del filtro elegido. Si falla queda vacia: el resto
  // de la pantalla sigue usable.
  useEffect(() => {
    if (!filtro) return
    const controller = new AbortController()
    filtro
      .listar('', { signal: controller.signal })
      .then(setOpcionesFiltro)
      .catch((err) => {
        if (err.name !== 'AbortError') setOpcionesFiltro([])
      })
    return () => controller.abort()
  }, [filtro])

  // Espera a que el usuario deje de escribir antes de consultar al backend.
  useEffect(() => {
    const timer = setTimeout(() => setBusquedaAplicada(busqueda), 300)
    return () => clearTimeout(timer)
  }, [busqueda])

  useEffect(() => {
    if (!aviso) return
    const timer = setTimeout(() => setAviso(null), 4000)
    return () => clearTimeout(timer)
  }, [aviso])

  // Al cambiar de tabla la busqueda anterior no aplica: se limpia junto con el
  // aviso, y el efecto de carga vuelve a pedir la lista nueva.
  function cambiarEntidad(clave) {
    if (clave === claveEntidad) return
    setClaveEntidad(clave)
    setRegistros([])
    setCargando(true)
    setBusqueda('')
    setBusquedaAplicada('')
    setModal(null)
    setAviso(null)
    setError(null)
    // Los ids se repiten entre tablas.
    setIdSeleccionado(null)
    setCampoFiltro('')
    setIdFiltro('')
  }

  // Cambiar entre categoria y proveedor descarta lo elegido en el desplegable.
  function cambiarCampoFiltro(campo) {
    setCampoFiltro(campo)
    setIdFiltro('')
    setOpcionesFiltro(null)
  }

  function handleExito(mensaje) {
    setModal(null)
    setAviso(mensaje)
    setVersion((v) => v + 1)
  }

  const ModalActivo = modal ? entidad.modales[modal] : null
  const seleccionado = registros.find((r) => r.id === idSeleccionado) ?? null

  // Click (o Enter / espacio) sobre una fila: la elige, o la suelta si ya estaba elegida.
  function alternarSeleccion(id) {
    setIdSeleccionado((actual) => (actual === id ? null : id))
  }
  const sinRegistros = registros.length === 0
  const buscando = busquedaAplicada.trim() !== ''
  const filtrando = Boolean(filtro && idFiltro)
  const ningun = `Ningun${entidad.femenino ? 'a' : ''} ${entidad.singular}`

  return (
    <section className={PANTALLA}>
      <div
        className="mb-5 inline-flex gap-1 self-start rounded-md border border-line bg-surface-muted p-1"
        role="group" aria-label="Tabla a mostrar">
        {ENTIDADES.map((opcion) => (
          <button
            key={opcion.clave}
            type="button"
            className={OPCION_TABLA}
            aria-pressed={opcion.clave === claveEntidad}
            onClick={() => cambiarEntidad(opcion.clave)}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      <header className={ENCABEZADO}>
        <div>
          <h1>{entidad.titulo}</h1>
          {!cargando && !error && (
            <p>
              {buscando || filtrando
                ? `${registros.length} ${entidad.plural} encontrad${o}s`
                : `${registros.length} ${entidad.plural} registrad${o}s`}
            </p>
          )}
        </div>

        <div className={BOTONES}>
          <Boton type="button" variante="primario" onClick={() => setModal('alta')}>
            + Alta
          </Boton>
          <Boton type="button" variante="secundario" onClick={() => setModal('modificar')}>
            Modificar
          </Boton>
          <Boton type="button" variante="secundario" onClick={() => setModal('baja')}>
            Baja
          </Boton>
          {entidad.menuExcel && (
            <MenuDesplegable
              texto="Importar Excel"
              opciones={entidad.menuExcel.map(({ texto, modal: clave }) => ({
                texto,
                onClick: () => setModal(clave),
              }))}
            />
          )}
        </div>
      </header>

      <div className={BUSCADOR}>
        <label className="sr-only" htmlFor="buscador">
          {entidad.buscador.etiqueta}
        </label>
        <input
          className={`${BUSCADOR_INPUT} max-w-[420px]`}
          id="buscador"
          type="search"
          autoComplete="off"
          placeholder={entidad.buscador.placeholder}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {entidad.filtros && (
          <>
            <label className="sr-only" htmlFor="filtro-campo">
              Filtrar por
            </label>
            <select
              className={FILTRO}
              id="filtro-campo"
              value={campoFiltro}
              onChange={(e) => cambiarCampoFiltro(e.target.value)}
            >
              <option value="">Sin filtro</option>
              {entidad.filtros.map((f) => (
                <option key={f.campo} value={f.campo}>
                  Filtrar por {f.etiqueta.toLowerCase()}
                </option>
              ))}
            </select>
          </>
        )}
        {filtro && (
          <>
            <label className="sr-only" htmlFor="filtro-valor">
              {filtro.etiqueta}
            </label>
            <select
              className={FILTRO}
              id="filtro-valor"
              value={idFiltro}
              disabled={!opcionesFiltro}
              onChange={(e) => setIdFiltro(e.target.value)}
            >
              <option value="">
                {!opcionesFiltro
                  ? 'Cargando...'
                  : opcionesFiltro.length === 0
                    ? `No hay ${filtro.plural} cargad${filtro.femenino ? 'a' : 'o'}s`
                    : filtro.elegir}
              </option>
              {(opcionesFiltro ?? []).map((opcion) => (
                <option key={opcion.id} value={String(opcion.id)}>
                  {opcion.nombre}
                </option>
              ))}
            </select>
          </>
        )}
        {busqueda && (
          <button type="button" className={LIMPIAR} onClick={() => setBusqueda('')}>
            Limpiar
          </button>
        )}
      </div>

      <div className={AVISO} role="status">
        {aviso}
      </div>

      {cargando && <p className={ESTADO}>Cargando {entidad.plural}...</p>}

      {error && <p className={ESTADO_ERROR}>{error}</p>}

      {!cargando && !error && sinRegistros && (
        <p className={ESTADO}>
          {buscando &&
            `${ningun} coincide con "${busquedaAplicada}"${filtrando ? ' y el filtro elegido' : ''}.`}
          {!buscando && filtrando && `${ningun} coincide con el filtro elegido.`}
          {!buscando && !filtrando && `No hay ${entidad.plural} cargad${o}s.`}
        </p>
      )}

      {!cargando && !error && !sinRegistros && (
        <div className={LISTADO}>
          <table className={TABLA}>
            <caption className="sr-only">
              Elegi una fila con un click, o con Enter, para modificarla o darla de baja
            </caption>
            <thead className="sticky top-0 z-1">
              <tr>
                {entidad.columnas.map((columna) => (
                  <th key={columna.titulo} className={columna.clase === 'num' ? TH_NUM : TH}>
                    {columna.titulo}
                  </th>
                ))}
                {entidad.acciones && (
                  <th className={`${TH_NUM} w-[1%]`}>
                    <span className="sr-only">Acciones</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {registros.map((registro) => (
                <tr
                  key={registro.id}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                  tabIndex={0}
                  aria-selected={registro.id === idSeleccionado}
                  onClick={() => alternarSeleccion(registro.id)}
                  onKeyDown={(e) => {
                    // Las teclas sobre el menu de la fila son del menu.
                    if (e.target !== e.currentTarget) return
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    alternarSeleccion(registro.id)
                  }}
                >
                  {entidad.columnas.map((columna) => (
                    <td
                      key={columna.titulo}
                      className={`${TD} ${CLASES[columna.clase] ?? ''} ${ELEGIDA}`}
                    >
                      {columna.valor(registro)}
                    </td>
                  ))}
                  {entidad.acciones && (
                    // Un click en el menu no elige ni suelta la fila.
                    // Menu de tres puntos: la columna se ajusta al boton.
                    <td
                      className={`${FILA} ${ELEGIDA} w-[1%] px-4 py-1.5 text-right`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MenuDesplegable
                        etiqueta={`Acciones de ${registro.nombre}`}
                        opciones={entidad.acciones.map(({ texto, modal: clave }) => ({
                          texto,
                          onClick: () => {
                            setIdSeleccionado(registro.id)
                            setModal(clave)
                          },
                        }))}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {ModalActivo && (
        <ModalActivo
          seleccionado={seleccionado}
          onClose={() => setModal(null)}
          onExito={handleExito}
        />
      )}
    </section>
  )
}

export default Catalogo
