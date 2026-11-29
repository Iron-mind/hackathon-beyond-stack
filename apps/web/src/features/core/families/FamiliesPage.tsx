import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '@/shared/ui'
import { money } from '../currencies'
import { FamilyForm } from './FamilyForm'
import { roleLabel, saveFamily } from './familyService'
import { available } from '../ledger'
import { Modal } from '../ui/Modal'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, act, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'

export function FamiliesPage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()
  const operation = useOperation()
  const families = Object.values(state.families).filter((family) => family.members[user.id])
  return (
    <div className="core-stack">
      <header className="core-row core-heading">
        <div>
          <h1>Familias</h1>
          <p>Consulta tus fondos compartidos y organiza los aportes en familia.</p>
        </div>
        <Button onClick={() => setCreating(true)}>Nueva familia</Button>
      </header>
      {families.length ? (
        <div className="core-grid core-grid--split">
          {families.map((family) => {
            const roles = Object.values(family.members)
            const pending = state.withdrawals.filter(
              (item) =>
                item.familyId === family.id &&
                item.status === 'pending' &&
                (family.members[user.id] === 'provider' || item.requestedBy === user.id),
            ).length
            return (
              <article className="core-panel core-stack" key={family.id}>
                <div className="core-row">
                  <h2>{family.name}</h2>
                  <span className="core-tag">{roleLabel(family, user.id)}</span>
                </div>
                {family.description && <p>{family.description}</p>}
                <div>
                  <p>Saldo compartido</p>
                  <strong className="core-figure">{money(family.balance)}</strong>
                </div>
                {family.balance !== available(state, family) && (
                  <p>Disponible · {money(available(state, family))}</p>
                )}
                <p>
                  {roles.filter((role) => role === 'provider').length} proveedores ·{' '}
                  {roles.filter((role) => role === 'member').length} integrantes
                </p>
                {pending > 0 && (
                  <p>
                    {pending} {pending === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'}
                  </p>
                )}
                <div>
                  <Link className="btn btn--secondary" to={'/familias/' + family.id}>
                    Ver fondo familiar
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <p className="core-empty">
          Aún no perteneces a una familia. Puedes crear un círculo para empezar.
        </p>
      )}
      {creating && (
        <Modal title="Nueva familia" onClose={() => setCreating(false)} busy={operation.busy}>
          <FamilyForm
            busy={operation.busy}
            onSave={(name, description) =>
              void operation.run(async () => {
                const id = await act(user.id, (draft, actor, now) =>
                  saveFamily(draft, actor.id, name, description, now),
                )
                navigate('/familias/' + id)
              }, 'Familia creada.')
            }
          />
          <OperationFeedback operation={operation} />
        </Modal>
      )}
    </div>
  )
}
