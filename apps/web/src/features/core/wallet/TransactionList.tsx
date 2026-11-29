import { useState } from 'react'
import { Button } from '@/shared/ui'
import { formatDate } from '../currencies'
import { Modal } from '../ui/Modal'
import { statusLabels, transactionLabels } from '../models'
import { useMoney } from '../privacy'
import type { DemoState, Transaction } from '../models'

function isIncome(transaction: Transaction) {
  return ['topup', 'receive', 'familyWithdrawal'].includes(transaction.type)
}
function isOutflow(transaction: Transaction) {
  return (
    ['send', 'withdraw', 'exchange', 'buy', 'sell'].includes(transaction.type) ||
    (transaction.type === 'contribution' && transaction.note === 'Desde billetera personal')
  )
}

export function TransactionList({
  transactions,
  state,
  family = false,
}: {
  transactions: Transaction[]
  state: DemoState
  family?: boolean
}) {
  const fmt = useMoney()
  const [selected, setSelected] = useState<string>()
  const details = transactions.find((transaction) => transaction.id === selected)
  if (!transactions.length) return <p className="core-empty">No hay transacciones para mostrar.</p>
  return (
    <>
      <ul className="core-list">
        {transactions.map((transaction) => {
          const incoming = family ? transaction.type === 'contribution' : isIncome(transaction)
          const outgoing = family ? transaction.type === 'familyWithdrawal' : isOutflow(transaction)
          const amount =
            family && incoming
              ? (transaction.destinationAmount ?? transaction.amount)
              : transaction.amount
          const currency = family ? 'USD' : transaction.currency
          const completed = transaction.status === 'completed'
          return (
            <li key={transaction.id}>
              <button
                className="core-list__action"
                type="button"
                onClick={() => setSelected(transaction.id)}
              >
                <span className="core-inline">
                  <span className="core-symbol" aria-hidden="true">
                    {incoming ? '↓' : outgoing ? '↑' : '↔'}
                  </span>
                  <span>
                    <strong>{transactionLabels[transaction.type]}</strong>
                    <small>
                      {formatDate(transaction.createdAt)} · {statusLabels[transaction.status]}
                    </small>
                  </span>
                </span>
                <strong className={incoming && completed ? 'core-positive' : undefined}>
                  {completed && (incoming ? '+' : outgoing ? '−' : '')}
                  {fmt(amount, currency)}
                </strong>
              </button>
            </li>
          )
        })}
      </ul>
      {details && (
        <Modal title={transactionLabels[details.type]} onClose={() => setSelected(undefined)}>
          <dl className="core-details">
            <dt>Identificador</dt>
            <dd>
              <code>{details.id}</code>
            </dd>
            <dt>Monto</dt>
            <dd>{fmt(details.amount, details.currency)}</dd>
            <dt>Estado</dt>
            <dd>{statusLabels[details.status]}</dd>
            <dt>Fecha y hora</dt>
            <dd>{formatDate(details.createdAt)}</dd>
            {details.completedAt && (
              <>
                <dt>Resolución</dt>
                <dd>{formatDate(details.completedAt)}</dd>
              </>
            )}
            {details.sourceId && (
              <>
                <dt>Origen</dt>
                <dd>{state.users[details.sourceId]?.name ?? details.sourceId}</dd>
              </>
            )}
            {details.destinationId && (
              <>
                <dt>Destino</dt>
                <dd>{state.users[details.destinationId]?.name ?? details.destinationId}</dd>
              </>
            )}
            {details.familyId && (
              <>
                <dt>Familia</dt>
                <dd>{state.families[details.familyId]?.name ?? details.familyId}</dd>
              </>
            )}
            {details.destinationAmount !== undefined && (
              <>
                <dt>Monto acreditado</dt>
                <dd>{fmt(details.destinationAmount, details.destinationCurrency)}</dd>
              </>
            )}
            {details.rate !== undefined && (
              <>
                <dt>Tasa simulada</dt>
                <dd>{details.rate.toLocaleString('es-CO', { maximumSignificantDigits: 6 })}</dd>
              </>
            )}
            {details.fee !== undefined && (
              <>
                <dt>Comisión</dt>
                <dd>{fmt(details.fee, details.currency)}</dd>
              </>
            )}
            {details.note && (
              <>
                <dt>Detalle</dt>
                <dd>{details.note}</dd>
              </>
            )}
          </dl>
          <div>
            <Button variant="secondary" onClick={() => setSelected(undefined)}>
              Volver
            </Button>
          </div>
        </Modal>
      )}
    </>
  )
}
