import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from 'react'
import './Modal.css'

type Props = { titulo: string; onClose: () => void; children: ReactNode }

const Modal = ({ titulo, onClose, children }: Props) => {
  const ref = useRef<HTMLDialogElement>(null)
  const tituloId = useId()

  useEffect(() => {
    const dialog = ref.current!
    const focoPrevio = document.activeElement as HTMLElement | null
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => {
      dialog.close()
      focoPrevio?.focus?.()
    }
  }, [])

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault()
    onClose()
  }

  return (
    <dialog ref={ref} className="modal" aria-labelledby={tituloId} onCancel={handleCancel}>
      <header className="modal-header">
        <h2 id={tituloId}>{titulo}</h2>
        <button type="button" className="modal-cerrar" aria-label="Cerrar" onClick={onClose}>
          &times;
        </button>
      </header>
      <div className="modal-cuerpo">{children}</div>
    </dialog>
  )
}

export default Modal
