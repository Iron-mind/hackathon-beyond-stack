import { Button } from '@/shared/ui'
import type { DemoState, User } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { initials, switchAccount } from './accounts'
import { act } from '../store'
import { useOperation } from '../ui/useOperation'

export function AccountMenu({ state, user }: { state: DemoState; user: User }) {
  const operation = useOperation()
  const users = Object.values(state.users).sort((a, b) => a.name.localeCompare(b.name, 'es'))
  return (
    <>
      <div className="core-account">
        <span className="core-avatar" aria-hidden="true">
          {initials(user.name)}
        </span>
        <div className="core-account__selector">
          <select
            aria-label="Cambiar cuenta de demostración"
            value={user.id}
            disabled={operation.busy}
            onChange={(event) => {
              const id = event.target.value
              void operation.run(
                () => act(user.id, (draft, _, now) => switchAccount(draft, id, now)),
                'Cuenta cambiada.',
              )
            }}
          >
            {users.map((account) => (
              <option value={account.id} key={account.id}>
                {account.name} · {account.email}
              </option>
            ))}
          </select>
        </div>
        <Button
          variant="ghost"
          disabled={operation.busy}
          onClick={() =>
            void operation.run(
              () =>
                act(user.id, (draft) => {
                  draft.session = null
                }),
              'Sesión cerrada.',
            )
          }
        >
          Salir
        </Button>
      </div>
      <OperationFeedback operation={operation} />
    </>
  )
}
