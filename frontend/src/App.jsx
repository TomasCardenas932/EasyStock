import { Navigate, Outlet, Route, Routes } from 'react-router'
import Topbar from './components/Topbar.jsx'
import Sidebar from './components/Sidebar.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'
import ConPermiso from './components/ConPermiso.jsx'
import Login from './pages/Login.jsx'
import PANTALLAS, { MENU_USUARIO } from './pages/pantallas.js'
import { useSesion } from './sesion/SesionContext.js'

// Estructura de las pantallas con sesion: encabezado con el nombre del
// empleado (FRD, CA-10), barra lateral y la pantalla elegida. El menu del
// usuario muestra solo las pantallas para las que el rol tiene permiso.
function Principal() {
  const { usuario, permisos, cerrar } = useSesion()
  const menu = MENU_USUARIO.filter((pantalla) => permisos.includes(pantalla.label))

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Topbar
        appName="EasyStock"
        userName={`${usuario.nombre} ${usuario.apellido}`}
        menu={menu}
        onCerrarSesion={cerrar}
      />

      <div className="flex min-h-[calc(100vh-var(--topbar-height))] flex-1 items-stretch max-md:flex-col">
        <Sidebar permisos={permisos} />

        <main className="min-w-0 flex-1 p-8 max-md:px-4 max-md:py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RutaProtegida>
            <Principal />
          </RutaProtegida>
        }
      >
        {[...PANTALLAS, ...MENU_USUARIO].map(({ id, label, path, componente: Pantalla }) => (
          <Route
            key={id}
            path={path}
            element={
              <ConPermiso permiso={label}>
                <Pantalla />
              </ConPermiso>
            }
          />
        ))}
        {/* "/" y cualquier direccion que no existe van al Dashboard. */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}

export default App
