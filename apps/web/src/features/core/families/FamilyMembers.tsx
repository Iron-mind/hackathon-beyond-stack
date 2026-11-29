import { Button } from '@/shared/ui'
import { countryName } from '../currencies'
import { addMember, changeMember, roleLabel } from './familyService'
import type { DemoState, Family, Role, User } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { act } from '../store'
import { useOperation } from '../ui/useOperation'

export function FamilyMembers({
  state,
  family,
  user,
}: {
  state: DemoState
  family: Family
  user: User
}) {
  const admin = family.administratorId === user.id
  const operation = useOperation()
  return (
    <section className="core-panel core-stack">
      <h2>Miembros del círculo</h2>
      <ul className="core-list">
        {Object.entries(family.members).map(([id, role]) => {
          const member = state.users[id]
          if (!member) return null
          return (
            <li className="core-row" key={id}>
              <div>
                <strong>{member.name}</strong>
                <small>
                  {roleLabel(family, id)} · {countryName(member.country) ?? 'País sin indicar'}
                </small>
              </div>
              {admin && id !== user.id && (
                <div className="core-actions">
                  <select
                    aria-label={'Rol de ' + member.name}
                    value={role}
                    disabled={operation.busy}
                    onChange={(event) => {
                      const next = event.target.value as Role
                      void operation.run(
                        () =>
                          act(user.id, (draft, actor, now) =>
                            changeMember(draft, family.id, actor.id, id, next, now),
                          ),
                        'Rol actualizado.',
                      )
                    }}
                  >
                    <option value="provider">Proveedor</option>
                    <option value="member">Integrante</option>
                  </select>
                  <Button
                    variant="ghost"
                    disabled={operation.busy}
                    aria-label={'Quitar a ' + member.name}
                    onClick={() =>
                      operation.confirm(
                        'Quitar miembro',
                        '¿Quieres quitar a ' + member.name + ' de esta familia?',
                        () =>
                          act(user.id, (draft, actor, now) =>
                            changeMember(draft, family.id, actor.id, id, null, now),
                          ),
                        'Miembro eliminado.',
                      )
                    }
                  >
                    Quitar
                  </Button>
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {admin && (
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const form = event.currentTarget
            const fields = new FormData(form)
            void operation.run(async () => {
              await act(user.id, (draft, actor, now) =>
                addMember(
                  draft,
                  family.id,
                  actor.id,
                  String(fields.get('email')),
                  fields.get('role') as Role,
                  now,
                ),
              )
              form.reset()
            }, 'Familiar conectado.')
          }}
        >
          <h3>Conectar a un familiar</h3>
          <div className="core-fields">
            <label>
              Correo electrónico
              <input type="email" name="email" required maxLength={254} />
            </label>
            <label>
              Rol
              <select name="role">
                <option value="provider">Proveedor</option>
                <option value="member">Integrante</option>
              </select>
            </label>
          </div>
          <div>
            <Button type="submit" disabled={operation.busy}>
              Conectar familiar
            </Button>
          </div>
        </form>
      )}
      <OperationFeedback operation={operation} />
    </section>
  )
}
