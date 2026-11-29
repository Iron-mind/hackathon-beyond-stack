import { Button } from '@/shared/ui'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'

export function ReceivePage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const operation = useOperation()
  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>Recibir dinero</h1>
        <p>Comparte tu correo o identificador con otra cuenta de Irovak.</p>
      </header>
      <section className="core-panel core-stack core-form">
        {[
          ['Nombre', user.name],
          ['Correo', user.email],
          ['Identificador', user.id],
        ].map(([label, value]) => (
          <div className="core-row" key={label}>
            <div>
              <small>{label}</small>
              <p>{value}</p>
            </div>
            <Button
              variant="secondary"
              aria-label={'Copiar ' + label.toLowerCase()}
              disabled={operation.busy}
              onClick={() =>
                void operation.run(() => navigator.clipboard.writeText(value), 'Dato copiado.')
              }
            >
              Copiar
            </Button>
          </div>
        ))}
        <OperationFeedback operation={operation} />
      </section>
    </div>
  )
}
