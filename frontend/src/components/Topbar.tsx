import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { TEMA_CLARO, TEMA_OSCURO, elegirTema, temaActual } from '../tema.js'
import { LISTA_MENU, OPCION_MENU } from '../clases.js'

type OpcionMenu = { id: string; path: string; texto: string }
type Props = {
  appName?: string
  userName?: string
  menu?: OpcionMenu[]
  onCerrarSesion?: () => void
}

// Arranca con el tema que aplico main.jsx: el login y la app muestran el
// mismo estado aunque cada uno tenga su topbar.
const SwitchTema = () => {
  const [oscuro, setOscuro] = useState(() => temaActual() === TEMA_OSCURO)

  const alternar = () => {
    elegirTema(oscuro ? TEMA_CLARO : TEMA_OSCURO)
    setOscuro(!oscuro)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={oscuro}
      aria-label="Modo oscuro"
      className="group relative h-7 w-[52px] flex-none cursor-pointer rounded-full border border-teal-600 bg-teal-800 p-0 hover:border-mint-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-accent"
      title={oscuro ? 'Pasar a modo claro' : 'Pasar a modo oscuro'}
      onClick={alternar}
    >
      <span
        className="absolute top-0.5 left-0.5 grid size-[22px] place-items-center rounded-full bg-sandy-brown text-deep-walnut transition-transform duration-150 group-aria-checked:translate-x-6 group-aria-checked:bg-mint-leaf motion-reduce:transition-none"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
          {oscuro ? (
            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4.5" />
              <path
                d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </>
          )}
        </svg>
      </span>
    </button>
  )
}

// Sin userName (pantalla de inicio de sesion) se muestran solo la marca y el
// switch de tema. El nombre del usuario abre un menu con las pantallas de
// menu (cada una: { id, path, texto }) y, al final, la opcion de cerrar
// sesion.
const Topbar = ({ appName = 'EasyStock', userName, menu = [], onCerrarSesion }: Props) => {
  const [abierto, setAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)
  const conMenu = menu.length > 0 || Boolean(onCerrarSesion)

  // El menu se cierra con un click afuera o con Escape, que devuelve el foco
  // al boton.
  useEffect(() => {
    if (!abierto) return

    const handleClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setAbierto(false)
    }
    const handleTecla = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setAbierto(false)
      botonRef.current?.focus()
    }

    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleTecla)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleTecla)
    }
  }, [abierto])

  const usuario = (
    <>
      <span className="text-[15px] whitespace-nowrap text-on-accent max-xs:hidden">{userName}</span>
      <span
        className="grid size-[34px] place-items-center rounded-full border border-mint-leaf bg-teal-800 text-mint-200"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
        </svg>
      </span>
    </>
  )

  return (
    <header className="sticky top-0 z-10 flex h-(--topbar-height) items-center justify-between gap-4 border-b border-teal-800 bg-accent-strong px-6 text-on-accent max-xs:px-4">
      <span className="text-xl font-bold tracking-[0.5px] text-mint-leaf">{appName}</span>

      <div className="flex items-center gap-4">
        <SwitchTema />

        {userName && (
          <div className="flex items-center gap-2.5">
            {conMenu ? (
              <div className="relative" ref={menuRef}>
                <button
                  ref={botonRef}
                  type="button"
                  className="flex cursor-pointer items-center gap-2.5 rounded border border-transparent py-1 pr-1.5 pl-2.5 text-on-accent hover:border-teal-600 hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-accent aria-expanded:border-teal-600 aria-expanded:bg-teal-800"
                  aria-haspopup="menu"
                  aria-expanded={abierto}
                  onClick={() => setAbierto((actual) => !actual)}
                >
                  {usuario}
                  <svg
                    className="text-mint-200"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M7 10l5 5 5-5H7Z" />
                  </svg>
                </button>

                {abierto && (
                  <ul className={`${LISTA_MENU} absolute top-[calc(100%+8px)] right-0`} role="menu">
                    {menu.map((opcion) => (
                      <li key={opcion.id} role="none">
                        <Link
                          role="menuitem"
                          to={opcion.path}
                          className={OPCION_MENU}
                          onClick={() => setAbierto(false)}
                        >
                          {opcion.texto}
                        </Link>
                      </li>
                    ))}
                    {menu.length > 0 && onCerrarSesion && (
                      <li role="separator" className="my-1.5 h-px bg-line" />
                    )}
                    {onCerrarSesion && (
                      <li role="none">
                        <button
                          type="button"
                          role="menuitem"
                          className={OPCION_MENU}
                          onClick={() => {
                            setAbierto(false)
                            onCerrarSesion()
                          }}
                        >
                          Cerrar sesion
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ) : (
              usuario
            )}
          </div>
        )}
      </div>
    </header>
  )
}

export default Topbar
