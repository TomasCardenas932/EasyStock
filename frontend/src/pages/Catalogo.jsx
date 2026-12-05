import { useEffect, useState } from 'react'
import ENTIDADES from './entidades.js'
import MenuDesplegable from '../components/MenuDesplegable.jsx'
import './Catalogo.css'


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

  const entidad = ENTIDADES.find((e) => e.clave === claveEntidad)
  // Terminacion de los textos que concuerdan con la entidad: los/las, cargados/cargadas.
  const o = entidad.femenino ? 'a' : 'o'

  useEffect(() => {
    const controller = new AbortController()

    async function cargarRegistros() {
      try {
        setRegistros(await entidad.listar(busquedaAplicada, { signal: controller.signal }))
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
  }, [entidad, version, busquedaAplicada])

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

  return (
    <section className="catalogo">
      <div className="catalogo-conmutador" role="group" aria-label="Tabla a mostrar">
        {ENTIDADES.map((opcion) => (
          <button
            key={opcion.clave}
            type="button"
            className="catalogo-conmutador-opcion"
            aria-pressed={opcion.clave === claveEntidad}
            onClick={() => cambiarEntidad(opcion.clave)}
          >
            {opcion.etiqueta}
          </button>
        ))}
      </div>

      <header className="catalogo-header">
        <div>
          <h1>{entidad.titulo}</h1>
          {!cargando && !error && (
            <p>
              {buscando
                ? `${registros.length} ${entidad.plural} encontrad${o}s`
                : `${registros.length} ${entidad.plural} registrad${o}s`}
            </p>
          )}
        </div>

        <div className="catalogo-acciones">
          <button type="button" className="btn btn-primario" onClick={() => setModal('alta')}>
            + Alta
          </button>
          <button
            type="button"
            className="btn btn-secundario"
            onClick={() => setModal('modificar')}
          >
            Modificar
          </button>
          <button
            type="button"
            className="btn btn-secundario"
            onClick={() => setModal('baja')}
          >
            Baja
          </button>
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

      <div className="catalogo-buscador">
        <label className="sr-only" htmlFor="buscador">
          {entidad.buscador.etiqueta}
        </label>
        <input
          id="buscador"
          type="search"
          autoComplete="off"
          placeholder={entidad.buscador.placeholder}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        {busqueda && (
          <button
            type="button"
            className="catalogo-buscador-limpiar"
            onClick={() => setBusqueda('')}
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="catalogo-aviso" role="status">
        {aviso}
      </div>

      {cargando && <p className="catalogo-estado">Cargando {entidad.plural}...</p>}

      {error && <p className="catalogo-estado is-error">{error}</p>}

      {!cargando && !error && sinRegistros && (
        <p className="catalogo-estado">
          {buscando
            ? `Ningun${entidad.femenino ? 'a' : ''} ${entidad.singular} coincide con "${busquedaAplicada}".`
            : `No hay ${entidad.plural} cargad${o}s.`}
        </p>
      )}

      {!cargando && !error && !sinRegistros && (
        <div className="tabla-contenedor catalogo-tabla">
          <table className="tabla">
            <caption className="sr-only">
              Elegi una fila con un click, o con Enter, para modificarla o darla de baja
            </caption>
            <thead>
              <tr>
                {entidad.columnas.map((columna) => (
                  <th key={columna.titulo} className={columna.clase === 'num' ? 'num' : undefined}>
                    {columna.titulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {registros.map((registro) => (
                <tr
                  key={registro.id}
                  tabIndex={0}
                  aria-selected={registro.id === idSeleccionado}
                  onClick={() => alternarSeleccion(registro.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    alternarSeleccion(registro.id)
                  }}
                >
                  {entidad.columnas.map((columna) => (
                    <td key={columna.titulo} className={columna.clase}>
                      {columna.valor(registro)}
                    </td>
                  ))}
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
