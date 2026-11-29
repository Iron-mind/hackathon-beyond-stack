import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/ui'
import { localCurrency } from '../access/accounts'
import { convert, formatDate } from '../currencies'
import { FamilyForm } from './FamilyForm'
import { FamilyFunds } from './FamilyFunds'
import { FamilyMembers } from './FamilyMembers'
import { cancelWithdrawal, roleLabel, saveFamily } from './familyService'
import { available, reserved, transactionsFor } from '../ledger'
import { useMoney } from '../privacy'
import { Modal } from '../ui/Modal'
import { statusLabels } from '../models'
import type { DemoState, Family, User } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { act } from '../store'
import { TransactionList } from '../wallet/TransactionList'
import { useOperation } from '../ui/useOperation'
import { WithdrawalStatus } from './WithdrawalStatus'
import { AmountsToggle } from '../wallet/AmountsToggle'

export function FamilyDetails({
  family,
  state,
  user,
}: {
  family: Family
  state: DemoState
  user: User
}) {
  const fmt = useMoney()
  const [editing, setEditing] = useState(false)
  const [requestId, setRequestId] = useState(
    () =>
      state.withdrawals.find(
        (item) =>
          item.familyId === family.id && item.requestedBy === user.id && item.status === 'pending',
      )?.id,
  )
  const operation = useOperation()
  const provider = family.members[user.id] === 'provider'
  const admin = family.administratorId === user.id
  const transactions = transactionsFor(state, user.id, family.id)
  const contributed = transactions
    .filter((item) => item.type === 'contribution' && item.status === 'completed')
    .reduce((sum, item) => sum + (item.destinationAmount ?? item.amount), 0)
  const withdrawn = transactions
    .filter((item) => item.type === 'familyWithdrawal' && item.status === 'completed')
    .reduce((sum, item) => sum + item.amount, 0)
  const requests = state.withdrawals.filter(
    (item) => item.familyId === family.id && (provider || item.requestedBy === user.id),
  )
  const current = requests.find((item) => item.id === requestId)
  const funds = available(state, family)
  const local = localCurrency(user)

  return (
    <div className="core-stack">
      <Link className="core-link" to="/familias">
        ← Familias
      </Link>
      <header className="core-row core-heading">
        <div>
          <h1>{family.name}</h1>
          {family.description && <p>{family.description}</p>}
        </div>
        <span className="core-tag">{roleLabel(family, user.id)}</span>
      </header>
      <section className="core-balance">
        <div className="core-stack">
          <div className="core-inline">
            <h2>Fondo familiar disponible</h2>
            <AmountsToggle />
          </div>
          <strong>{fmt(funds)}</strong>
          <p>≈ {fmt(convert(funds, 'USD', local), local)} en moneda local</p>
          {reserved(state, family.id) > 0 && (
            <p>Reservado para retiros · {fmt(reserved(state, family.id))}</p>
          )}
        </div>
        <dl className="core-details">
          <dt>Aportes</dt>
          <dd>{fmt(contributed)}</dd>
          <dt>Retiros</dt>
          <dd>{fmt(withdrawn)}</dd>
        </dl>
      </section>
      <nav className="core-actions" aria-label="Acciones del círculo familiar">
        <Link className="btn btn--secondary" to={'/familias/' + family.id + '/planificador'}>
          Planificación familiar
        </Link>
        <Link className="btn btn--secondary" to={'/familias/' + family.id + '/objetivos'}>
          Objetivos familiares
        </Link>
        {admin && (
          <Button variant="secondary" onClick={() => setEditing(true)}>
            Editar familia
          </Button>
        )}
      </nav>
      <div className="core-grid core-grid--split">
        <FamilyFunds state={state} user={user} family={family} onRequested={setRequestId} />
        <FamilyMembers state={state} user={user} family={family} />
      </div>
      <section className="core-panel core-stack">
        <h2>Solicitudes de retiro</h2>
        {requests.length ? (
          <ul className="core-list">
            {requests.map((item) => (
              <li key={item.id} className="core-row">
                <div>
                  <strong>
                    {state.users[item.requestedBy]?.name ?? 'Integrante'} · {fmt(item.amount)}
                  </strong>
                  <small>
                    {statusLabels[item.status]} · {formatDate(item.createdAt)}
                  </small>
                  {item.reason && <p>{item.reason}</p>}
                  {item.approvedBy && (
                    <small>
                      Aprobación simulada · {state.users[item.approvedBy]?.name ?? 'Proveedor'}
                    </small>
                  )}
                </div>
                <div className="core-actions">
                  <Button variant="secondary" onClick={() => setRequestId(item.id)}>
                    Ver solicitud
                  </Button>
                  {admin && item.status === 'pending' && (
                    <Button
                      variant="ghost"
                      onClick={() =>
                        operation.confirm(
                          'Cancelar solicitud',
                          'El monto reservado volverá a estar disponible en el fondo.',
                          () =>
                            act(user.id, (draft, actor, now) =>
                              cancelWithdrawal(draft, family.id, actor.id, item.id, now),
                            ),
                          'Solicitud cancelada.',
                        )
                      }
                    >
                      Cancelar solicitud
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="core-empty">No hay solicitudes de retiro.</p>
        )}
      </section>
      <section className="core-panel core-stack">
        <h2>Movimientos familiares</h2>
        <TransactionList transactions={transactions} state={state} family />
      </section>
      {current && (
        <WithdrawalStatus
          key={current.id}
          family={family}
          request={current}
          close={() => setRequestId(undefined)}
        />
      )}
      {editing && (
        <Modal title="Editar familia" onClose={() => setEditing(false)} busy={operation.busy}>
          <FamilyForm
            family={family}
            busy={operation.busy}
            onSave={(name, description) =>
              void operation.run(async () => {
                await act(user.id, (draft, actor, now) =>
                  saveFamily(draft, actor.id, name, description, now, family.id),
                )
                setEditing(false)
              }, 'Familia actualizada.')
            }
          />
          {operation.feedback?.error && <p role="alert">{operation.feedback.message}</p>}
        </Modal>
      )}
      {!editing && <OperationFeedback operation={operation} />}
    </div>
  )
}
