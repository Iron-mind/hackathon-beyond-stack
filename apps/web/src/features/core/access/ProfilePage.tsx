import { useState } from 'react'
import { Button } from '@/shared/ui'
import { initials, localCurrency, updateProfile } from './accounts'
import { CountrySelect } from './CountrySelect'
import type { Country } from '../currencies'
import { OperationFeedback } from '../ui/OperationFeedback'
import { act, resetDemo, useDemo, activeUser } from '../store'
import { useOperation } from '../ui/useOperation'

export function ProfilePage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [country, setCountry] = useState<Country | ''>(user.country ?? '')
  const operation = useOperation()
  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>Perfil</h1>
        <p>Datos y preferencias de tu cuenta.</p>
      </header>
      <section className="core-panel core-stack">
        <div className="core-inline">
          <span className="core-avatar" aria-hidden="true">
            {initials(user.name)}
          </span>
          <div>
            <h2>{user.name}</h2>
            <p>Moneda local · {localCurrency(user)}</p>
          </div>
        </div>
        <p>
          Identificador <code>{user.id}</code>
        </p>
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            if (!country) return
            const data = new FormData(event.currentTarget)
            void operation.run(
              () =>
                act(user.id, (draft, actor, now) =>
                  updateProfile(
                    draft,
                    actor,
                    { name: String(data.get('name')), email: String(data.get('email')), country },
                    now,
                  ),
                ),
              'Perfil actualizado.',
            )
          }}
        >
          <div className="core-fields">
            <label>
              Nombre
              <input name="name" defaultValue={user.name} required maxLength={100} />
            </label>
            <label>
              Correo electrónico
              <input name="email" type="email" defaultValue={user.email} required maxLength={254} />
            </label>
            <CountrySelect value={country} onChange={setCountry} />
          </div>
          <div>
            <Button type="submit" disabled={operation.busy}>
              Guardar perfil
            </Button>
          </div>
        </form>
      </section>
      <section className="core-panel core-stack">
        <h2>Datos de demostración</h2>
        <p>
          Restaura las cuentas, los saldos y la familia del escenario inicial de este navegador.
        </p>
        <div>
          <Button
            variant="secondary"
            disabled={operation.busy}
            onClick={() =>
              operation.confirm(
                'Reiniciar la demo',
                'Se reemplazarán las cuentas y las operaciones locales de Irovak. Volverás a la pantalla de inicio de sesión.',
                () => resetDemo(user.id),
                'Datos de demostración restaurados.',
              )
            }
          >
            Reiniciar demo
          </Button>
        </div>
      </section>
      <OperationFeedback operation={operation} />
    </div>
  )
}
