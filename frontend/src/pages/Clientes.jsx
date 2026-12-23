import { useState } from 'react'
import { listarClientes } from '../api/clientes.js'
import { useAviso, useListado } from './listado.js'
import AltaCliente from '../components/clientes/AltaCliente.jsx'
import ModificarCliente from '../components/clientes/ModificarCliente.jsx'
import BajaCliente from '../components/clientes/BajaCliente.jsx'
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
  LIMPIAR,
  LISTADO,
  PANTALLA,
  TABLA,
  TD,
  TH,
} from '../clases.js'

// SC006 - Clientes: alta, modificacion y baja. La modificacion y la baja se
// eligen desde la fila del cliente.
const Clientes = () => {
  const {
    lista: clientes,
    cargando,
    error,
    busqueda,
    setBusqueda,
    busquedaAplicada,
    recargar,
  } = useListado(listarClientes)
  // Cuadro abierto: { tipo: 'alta' | 'modificar' | 'baja', cliente }.
  const [modal, setModal] = useState(null)
  const [aviso, setAviso] = useAviso()

  const handleExito = (mensaje) => {
    setModal(null)
    setAviso(mensaje)
    recargar()
  }

  const cerrarModal = () => setModal(null)
  const buscando = busquedaAplicada.trim() !== ''

  return (
    <section className={PANTALLA}>
      <header className={ENCABEZADO}>
        <div>
          <h1>Clientes</h1>
          {!cargando && !error && (
            <p>
              {buscando
                ? `${clientes.length} clientes encontrados`
                : `${clientes.length} clientes registrados`}
            </p>
          )}
        </div>

        <div className={BOTONES}>
          <Boton type="button" variante="primario" onClick={() => setModal({ tipo: 'alta' })}>
            + Alta
          </Boton>
        </div>
      </header>

      <div className={BUSCADOR}>
        <label className="sr-only" htmlFor="buscador-clientes">
          Buscar clientes
        </label>
        <input
          className={`${BUSCADOR_INPUT} max-w-[420px]`}
          id="buscador-clientes"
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

      <div className={AVISO} role="status">
        {aviso}
      </div>

      {cargando && <Esqueleto texto="Cargando clientes..." />}

      {error && <p className={ESTADO_ERROR}>{error}</p>}

      {!cargando && !error && clientes.length === 0 && (
        <p className={ESTADO}>
          {buscando
            ? `Ningun cliente coincide con "${busquedaAplicada}".`
            : 'No hay clientes cargados.'}
        </p>
      )}

      {!cargando && !error && clientes.length > 0 && (
        <div className={LISTADO}>
          <table className={TABLA}>
            <thead className="sticky top-0 z-1">
              <tr>
                <th className={TH}>Codigo</th>
                <th className={TH}>Nombre</th>
                <th className={TH}>Telefono</th>
                <th className={TH}>Direccion</th>
                <th className={TH}>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {clientes.map((cliente) => (
                <tr key={cliente.id}>
                  <td className={TD}>{cliente.codigo}</td>
                  <td className={TD}>{cliente.nombre}</td>
                  <td className={TD}>{cliente.telefono ?? '-'}</td>
                  <td className={TD}>{cliente.direccion ?? '-'}</td>
                  <td className={TD}>
                    <div className="flex justify-end gap-2">
                      <Boton
                        type="button"
                        variante="secundario"
                        tamano="chico"
                        onClick={() => setModal({ tipo: 'modificar', cliente })}
                      >
                        Modificar
                      </Boton>
                      <Boton
                        type="button"
                        variante="secundario"
                        tamano="chico"
                        onClick={() => setModal({ tipo: 'baja', cliente })}
                      >
                        Baja
                      </Boton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal?.tipo === 'alta' && <AltaCliente onClose={cerrarModal} onExito={handleExito} />}
      {modal?.tipo === 'modificar' && (
        <ModificarCliente cliente={modal.cliente} onClose={cerrarModal} onExito={handleExito} />
      )}
      {modal?.tipo === 'baja' && (
        <BajaCliente cliente={modal.cliente} onClose={cerrarModal} onExito={handleExito} />
      )}
    </section>
  )
}

export default Clientes
