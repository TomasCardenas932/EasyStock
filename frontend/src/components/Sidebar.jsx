import { Link, NavLink, matchPath, useLocation } from 'react-router'
import PANTALLAS from '../pages/pantallas.js'

const ENLACE =
  'border-l-3 border-transparent px-5 py-2.5 text-[15px] text-fg no-underline select-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current=page]:border-accent-indicator aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent-text max-md:rounded max-md:border-l-0 max-md:px-3 max-md:py-2 max-md:aria-[current=page]:bg-accent max-md:aria-[current=page]:text-on-accent'

// Entrada de un grupo: abre su primera pantalla habilitada. Las pantallas del
// grupo se ven solo mientras una de ellas esta abierta.
function Grupo({ nombre, pantallas }) {
  const { pathname } = useLocation()
  const abierto = pantallas.some((pantalla) => matchPath(pantalla.path, pathname))

  return (
    <li className="max-md:flex max-md:flex-wrap max-md:gap-1">
      <Link
        to={pantallas[0].path}
        aria-expanded={abierto}
        className={`${ENLACE} group flex items-center justify-between gap-1 aria-expanded:font-semibold`}
      >
        {nombre}
        <svg
          className="group-aria-expanded:rotate-180"
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M7 10l5 5 5-5H7Z" />
        </svg>
      </Link>

      {abierto && (
        <ul
          aria-label={nombre}
          className="m-0 flex list-none flex-col gap-0.5 p-0 pt-0.5 max-md:flex-row max-md:flex-wrap max-md:gap-1 max-md:pt-0"
        >
          {pantallas.map((pantalla) => (
            <li key={pantalla.id}>
              <NavLink to={pantalla.path} className={`${ENLACE} block md:pl-9`}>
                {pantalla.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

// Solo se muestran las pantallas para las que el rol del usuario tiene un
// permiso con el mismo nombre que la etiqueta.
function Sidebar({ sections = PANTALLAS, permisos = [] }) {
  const habilitadas = sections.filter((section) => permisos.includes(section.label))
  const entradas = Object.entries(Object.groupBy(habilitadas, ({ grupo, label }) => grupo ?? label))

  return (
    <aside className="w-[220px] flex-[0_0_220px] overflow-y-auto border-r border-line bg-surface py-5 max-md:w-full max-md:flex-none max-md:border-r-0 max-md:border-b max-md:py-2">
      <nav aria-label="Navegacion principal">
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0 max-md:flex-row max-md:flex-wrap max-md:gap-1 max-md:px-2">
          {entradas.map(([nombre, pantallas]) =>
            pantallas[0].grupo ? (
              <Grupo key={nombre} nombre={nombre} pantallas={pantallas} />
            ) : (
              <li key={nombre}>
                <NavLink to={pantallas[0].path} className={`${ENLACE} block`}>
                  {nombre}
                </NavLink>
              </li>
            ),
          )}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
