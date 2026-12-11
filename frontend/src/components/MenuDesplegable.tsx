import { useEffect, useRef, useState } from 'react'
import './MenuDesplegable.css'

type Opcion = { texto: string; onClick: () => void }
type Props = { texto: string; opciones: Opcion[] }

// Boton que abre una lista de opciones ({ texto, onClick }). Se cierra al
// elegir, con un click afuera o con Escape, que devuelve el foco al boton,
// igual que el menu del usuario del Topbar.
const MenuDesplegable = ({ texto, opciones }: Props) => {
  const [abierto, setAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)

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

  return (
    <div className="menu-desplegable" ref={menuRef}>
      <button
        ref={botonRef}
        type="button"
        className="btn btn-secundario menu-desplegable-boton"
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((actual) => !actual)}
      >
        {texto}
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d="M7 10l5 5 5-5H7Z" />
        </svg>
      </button>

      {abierto && (
        <ul className="menu-desplegable-lista" role="menu">
          {opciones.map((opcion) => (
            <li key={opcion.texto} role="none">
              <button
                type="button"
                role="menuitem"
                className="menu-desplegable-opcion"
                onClick={() => {
                  setAbierto(false)
                  opcion.onClick()
                }}
              >
                {opcion.texto}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default MenuDesplegable
