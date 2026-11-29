import { Link, useParams } from 'react-router'
import { FamilyDetails } from './FamilyDetails'
import { activeUser, useDemo } from '../store'

export function FamilyPage() {
  const { familyId } = useParams()
  const { state } = useDemo()
  const user = activeUser(state)!
  const family = familyId ? state.families[familyId] : undefined
  if (!family?.members[user.id])
    return (
      <section className="core-panel core-stack">
        <h1>Familia no disponible</h1>
        <Link className="core-link" to="/familias">
          Volver a familias
        </Link>
      </section>
    )
  return <FamilyDetails key={family.id} family={family} state={state} user={user} />
}
