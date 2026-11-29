import { useState } from 'react'
import { Button } from '@/shared/ui'
import { updateProfile } from './accounts'
import { CountrySelect } from './CountrySelect'
import type { Country } from '../currencies'
import { Modal } from '../ui/Modal'
import type { User } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { act } from '../store'
import { useOperation } from '../ui/useOperation'

export function CountryPrompt({ user }: { user: User }) {
  const [country, setCountry] = useState<Country | ''>('')
  const operation = useOperation()
  return (
    <Modal title="¿En qué país resides?" busy={operation.busy}>
      <p>Elige el país para ver el equivalente de tus saldos en moneda local.</p>
      <form
        className="core-stack"
        onSubmit={(event) => {
          event.preventDefault()
          if (!country) return
          void operation.run(
            () =>
              act(user.id, (state, actor, now) =>
                updateProfile(state, actor, { ...actor, country }, now),
              ),
            'País guardado.',
          )
        }}
      >
        <CountrySelect value={country} onChange={setCountry} />
        <Button type="submit" disabled={operation.busy}>
          Guardar país
        </Button>
      </form>
      <OperationFeedback operation={operation} />
    </Modal>
  )
}
