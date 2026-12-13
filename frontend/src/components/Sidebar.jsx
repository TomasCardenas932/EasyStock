import { NavLink } from 'react-router'
import PANTALLAS from '../pages/pantallas.js'

// Solo se muestran las pantallas para las que el rol del usuario tiene un
// permiso con el mismo nombre que la etiqueta.
function Sidebar({ sections = PANTALLAS, permisos = [] }) {
  const habilitadas = sections.filter((section) => permisos.includes(section.label))

  return (
    <aside className="w-[220px] flex-[0_0_220px] overflow-y-auto border-r border-line bg-surface py-5 max-md:w-full max-md:flex-none max-md:border-r-0 max-md:border-b max-md:py-2">
      <nav aria-label="Navegacion principal">
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0 max-md:flex-row max-md:flex-wrap max-md:gap-1 max-md:px-2">
          {habilitadas.map((section) => (
            <li key={section.id}>
              <NavLink to={section.path} className="block border-l-3 border-transparent px-5 py-2.5 text-[15px] text-fg no-underline select-none hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus aria-[current=page]:border-accent-indicator aria-[current=page]:bg-accent-soft aria-[current=page]:font-semibold aria-[current=page]:text-accent-text max-md:rounded max-md:border-l-0 max-md:px-3 max-md:py-2 max-md:aria-[current=page]:bg-accent max-md:aria-[current=page]:text-on-accent">
                {section.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
