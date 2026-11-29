import { Link, useParams } from 'react-router'
import { available, walletTotal } from '../ledger'
import { PlanWorkspace } from './PlanWorkspace'
import { activeUser, useDemo } from '../store'

export function PlannerPage() {
  const { familyId } = useParams()
  const { state } = useDemo()
  const user = activeUser(state)!
  const family = familyId ? state.families[familyId] : undefined
  if (familyId && !family?.members[user.id])
    return (
      <section className="core-panel core-stack">
        <h1>Familia no disponible</h1>
        <Link className="core-link" to="/familias">
          Volver a familias
        </Link>
      </section>
    )
  const key = family?.id ?? user.id
  return (
    <PlanWorkspace
      key={key}
      actorId={user.id}
      familyId={family?.id}
      familyName={family?.name}
      stored={state.plans[key]}
      reference={family ? available(state, family) : walletTotal(state, user.id)}
      canEdit={!family || family.administratorId === user.id}
    />
  )
}
