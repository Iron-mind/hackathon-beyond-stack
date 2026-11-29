import { Button } from '@/shared/ui'
import { Modal } from './Modal'
import type { useOperation } from './useOperation'

export function OperationFeedback({ operation }: { operation: ReturnType<typeof useOperation> }) {
  const { busy, confirmation, feedback } = operation
  return (
    <>
      {feedback && (
        <div
          className={feedback.error ? 'core-toast core-toast--error' : 'core-toast'}
          role={feedback.error ? 'alert' : 'status'}
        >
          {feedback.message}
        </div>
      )}
      {busy && !confirmation && <p role="status">Procesando…</p>}
      {confirmation && (
        <Modal title={confirmation.title} busy={busy} onClose={operation.close}>
          <p>{confirmation.description}</p>
          <div className="core-actions">
            <Button variant="secondary" disabled={busy} onClick={operation.close}>
              Cancelar
            </Button>
            <Button
              disabled={busy}
              onClick={() => void operation.run(confirmation.work, confirmation.success)}
            >
              {busy ? 'Procesando…' : 'Confirmar'}
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
