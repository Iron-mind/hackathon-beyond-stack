import { useLayoutEffect, useRef, useId } from 'react'
import type { ReactNode } from 'react'
import { Button } from '@/shared/ui'

export function Modal({
  title,
  children,
  onClose,
  busy = false,
}: {
  title: string
  children: ReactNode
  onClose?: () => void
  busy?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useLayoutEffect(() => {
    const dialog = ref.current
    const trigger = document.activeElement
    dialog?.showModal()
    return () => {
      dialog?.close()
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className="core-modal"
      ref={ref}
      aria-labelledby={heading}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose?.()
      }}
    >
      <div className="core-stack">
        <header className="core-row">
          <h2 id={heading}>{title}</h2>
          {onClose && (
            <Button variant="ghost" onClick={onClose} disabled={busy} aria-label="Cerrar">
              ×
            </Button>
          )}
        </header>
        {children}
      </div>
    </dialog>
  )
}
