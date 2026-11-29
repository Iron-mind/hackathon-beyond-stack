import { useEffect, useState } from 'react'
import { Button } from '@/shared/ui'
import { money } from '../currencies'
import { visualWait } from './familyService'
import { Modal } from '../ui/Modal'
import { statusLabels } from '../models'
import type { Family, Withdrawal } from '../models'

export function WithdrawalStatus({
  family,
  request,
  close,
}: {
  family: Family
  request: Withdrawal
  close: () => void
}) {
  const [now, setNow] = useState(Date.now)
  const pending = request.status === 'pending'
  useEffect(() => {
    if (!pending) return
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [pending])
  const seconds = Math.max(0, Math.ceil((request.createdAt + visualWait - now) / 1000))
  return (
    <Modal title="Solicitud de retiro" onClose={close}>
      <p>
        {family.name} · <strong>{money(request.amount)}</strong>
      </p>
      <p role="status">
        {statusLabels[request.status]}
        {request.status === 'completed' && ' · Fondos acreditados en tu billetera.'}
      </p>
      {pending && (
        <>
          <p className="core-inline">
            <span className="core-spinner" aria-hidden="true"></span>Esperando la aprobación de un
            proveedor.
          </p>
          <p>
            <time dateTime={'PT' + seconds + 'S'}>{String(seconds).padStart(2, '0')} s</time> de
            espera visual restante
          </p>
        </>
      )}
      <p>La aprobación de esta solicitud es simulada.</p>
      <div>
        <Button variant="secondary" onClick={close}>
          {pending ? 'Seguir en segundo plano' : 'Entendido'}
        </Button>
      </div>
    </Modal>
  )
}
