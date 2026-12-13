import { useEffect, useId, useRef, type ReactNode, type SyntheticEvent } from 'react'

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
    <dialog ref={ref} className="m-auto max-h-[calc(100vh-32px)] w-[min(640px,calc(100%-32px))] rounded-lg border border-line-strong bg-surface p-0 text-fg shadow-modal backdrop:bg-[rgb(var(--sombra)/0.55)]" aria-labelledby={tituloId} onCancel={handleCancel}>
      <header className="flex items-center justify-between gap-4 bg-accent-strong px-6 py-4 text-on-accent max-xs:px-4 max-xs:py-3.5">
        <h2 id={tituloId} className="m-0 text-lg text-on-accent">{titulo}</h2>
        <button type="button" className="grid size-8 cursor-pointer place-items-center rounded border border-teal-600 p-0 text-[22px] leading-none text-on-accent hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-accent" aria-label="Cerrar" onClick={onClose}>
          &times;
        </button>
      </header>
      <div className="p-6 max-xs:p-4">{children}</div>
    </dialog>
  )
}

export default Modal
