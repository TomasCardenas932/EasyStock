import { useState } from 'react'
import { listarUsuarios } from '../api/usuarios.js'
import { useAviso, useListado } from './listado.js'
import AltaUsuario from '../components/usuarios/AltaUsuario.jsx'
import ModificarUsuario from '../components/usuarios/ModificarUsuario.jsx'
import BajaUsuario from '../components/usuarios/BajaUsuario.jsx'
import { useSesion } from '../sesion/SesionContext.js'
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

// SC005 - Administracion de usuarios (FRD, AR-11): alta, modificacion y baja
// de los usuarios y el rol de cada uno. Se abre desde el menu del usuario, con
// el permiso Usuarios. Como el nombre se puede repetir, la modificacion y la
// baja se eligen desde la fila del usuario.
const Usuarios = () => {
  const { usuario: sesion } = useSesion()
  const {
    lista: usuarios,
    cargando,
    error,
    busqueda,
    setBusqueda,
    busquedaAplicada,
    recargar,
  } = useListado(listarUsuarios)
  // Cuadro abierto: { tipo: 'alta' | 'modificar' | 'baja', usuario }.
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
          <h1>Usuarios</h1>
          {!cargando && !error && (
            <p>
              {buscando
                ? `${usuarios.length} usuarios encontrados`
                : `${usuarios.length} usuarios registrados`}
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
        <label className="sr-only" htmlFor="buscador-usuarios">
          Buscar usuarios
        </label>
        <input
          className={`${BUSCADOR_INPUT} max-w-[420px]`}
          id="buscador-usuarios"
          type="search"
          autoComplete="off"
          placeholder="Buscar por nombre o apellido"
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

      {cargando && <Esqueleto texto="Cargando usuarios..." />}

      {error && <p className={ESTADO_ERROR}>{error}</p>}

      {!cargando && !error && usuarios.length === 0 && (
        <p className={ESTADO}>
          {buscando
            ? `Ningun usuario coincide con "${busquedaAplicada}".`
            : 'No hay usuarios cargados.'}
        </p>
      )}

      {!cargando && !error && usuarios.length > 0 && (
        <div className={LISTADO}>
          <table className={TABLA}>
            <thead className="sticky top-0 z-1">
              <tr>
                <th className={TH}>Apellido</th>
                <th className={TH}>Nombre</th>
                <th className={TH}>Email</th>
                <th className={TH}>Telefono</th>
                <th className={TH}>Rol</th>
                <th className={TH}>
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((usuario) => {
                // El usuario de la sesion no puede darse de baja.
                const propio = usuario.id === sesion.id
                return (
                  <tr key={usuario.id}>
                    <td className={TD}>{usuario.apellido}</td>
                    <td className={TD}>
                      {usuario.nombre}
                      {propio && <span className="ml-1.5 text-[13px] text-muted">(vos)</span>}
                    </td>
                    <td className={TD}>{usuario.email}</td>
                    <td className={TD}>{usuario.telefono}</td>
                    <td className={TD}>{usuario.rol?.nombre ?? 'Sin rol'}</td>
                    <td className={TD}>
                      {/* Botones de cada fila, mas chicos que los del encabezado. */}
                      <div className="flex justify-end gap-2">
                        <Boton
                          type="button"
                          variante="secundario"
                          tamano="chico"
                          onClick={() => setModal({ tipo: 'modificar', usuario })}
                        >
                          Modificar
                        </Boton>
                        <Boton
                          type="button"
                          variante="secundario"
                          tamano="chico"
                          onClick={() => setModal({ tipo: 'baja', usuario })}
                          disabled={propio}
                          title={propio ? 'No podes darte de baja a vos mismo' : undefined}
                        >
                          Baja
                        </Boton>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal?.tipo === 'alta' && <AltaUsuario onClose={cerrarModal} onExito={handleExito} />}
      {modal?.tipo === 'modificar' && (
        <ModificarUsuario
          usuario={modal.usuario}
          propio={modal.usuario.id === sesion.id}
          onClose={cerrarModal}
          onExito={handleExito}
        />
      )}
      {modal?.tipo === 'baja' && (
        <BajaUsuario usuario={modal.usuario} onClose={cerrarModal} onExito={handleExito} />
      )}
    </section>
  )
}

export default Usuarios
