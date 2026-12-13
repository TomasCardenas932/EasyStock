import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LISTA_MENU, OPCION_MENU, claseBoton } from '../clases.js'

// Boton de tres puntos: el menu de cada fila de una tabla.
const PUNTOS =
  'inline-grid size-8 cursor-pointer place-items-center rounded-md p-0 text-muted hover:bg-line hover:text-fg aria-expanded:bg-line aria-expanded:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

const FLECHA = 'M7 10l5 5 5-5H7Z'
const TRES_PUNTOS =
  'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'

type Opcion = { texto: string; onClick: () => void }
type Props = { texto?: string; etiqueta?: string; opciones: Opcion[] }

// Boton que abre una lista de opciones ({ texto, onClick }). Se cierra al
// elegir, con un click afuera, al desplazar la pagina o con Escape, que
// devuelve el foco al boton, igual que el menu del usuario del Topbar. Sin
// texto, el boton son tres puntos y etiqueta lo nombra para los lectores de
// pantalla (el menu de cada fila de una tabla).
const MenuDesplegable = ({ texto, etiqueta, opciones }: Props) => {
  const [abierto, setAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const botonRef = useRef<HTMLButtonElement>(null)
  const listaRef = useRef<HTMLUListElement>(null)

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

    // La lista queda fija en la pantalla: si la pagina se mueve, se cierra.
    function cerrar() {
      setAbierto(false)
    }

    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleTecla)
    document.addEventListener('scroll', cerrar, true)
    window.addEventListener('resize', cerrar)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleTecla)
      document.removeEventListener('scroll', cerrar, true)
      window.removeEventListener('resize', cerrar)
    }
  }, [abierto])

  // La lista es fija (position: fixed) para que no la recorte una tabla con
  // scroll. Se alinea con el borde derecho del boton, abajo, o arriba si abajo
  // no entra.
  useLayoutEffect(() => {
    const lista = listaRef.current
    if (!abierto || !botonRef.current || !lista) return
    const boton = botonRef.current.getBoundingClientRect()
    const abajo = boton.bottom + 6
    const entra = abajo + lista.offsetHeight <= window.innerHeight
    lista.style.top = `${entra ? abajo : boton.top - 6 - lista.offsetHeight}px`
    lista.style.right = `${document.documentElement.clientWidth - boton.right}px`
  }, [abierto])

  return (
    <div className="relative" ref={menuRef}>
      <button
        ref={botonRef}
        type="button"
        className={texto ? claseBoton('secundario') : PUNTOS}
        aria-label={texto ? undefined : etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        onClick={() => setAbierto((actual) => !actual)}
      >
        {texto}
        <svg
          viewBox="0 0 24 24"
          width={texto ? 16 : 20}
          height={texto ? 16 : 20}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d={texto ? FLECHA : TRES_PUNTOS} />
        </svg>
      </button>

      {abierto && (
        <ul ref={listaRef} className={`${LISTA_MENU} fixed`} role="menu">
          {opciones.map((opcion) => (
            <li key={opcion.texto} role="none">
              <button
                type="button"
                role="menuitem"
                className={OPCION_MENU}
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
