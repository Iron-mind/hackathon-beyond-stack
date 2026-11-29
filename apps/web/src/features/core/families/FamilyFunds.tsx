import { useState } from 'react'
import { Button } from '@/shared/ui'
import { CurrencySelect } from '../ui/CurrencySelect'
import { convert, money, units } from '../currencies'
import type { Currency } from '../currencies'
import { contribute, requestWithdrawal } from './familyService'
import { available, balance } from '../ledger'
import type { DemoState, Family, User } from '../models'
import { OperationFeedback } from '../ui/OperationFeedback'
import { act } from '../store'
import { useOperation } from '../ui/useOperation'

export function FamilyFunds({
  state,
  family,
  user,
  onRequested,
}: {
  state: DemoState
  family: Family
  user: User
  onRequested: (id: string) => void
}) {
  const provider = family.members[user.id] === 'provider'
  const [direct, setDirect] = useState(false)
  const [currency, setCurrency] = useState<Currency>('USD')
  const operation = useOperation()
  const title = provider ? 'Agregar fondos' : 'Solicitar retiro'
  return (
    <section className="core-panel core-stack">
      <h2>{title}</h2>
      <form
        className="core-stack"
        onSubmit={(event) => {
          event.preventDefault()
          const fields = new FormData(event.currentTarget)
          const input = String(fields.get('amount'))
          try {
            const amount = units(input)
            const id = crypto.randomUUID()
            if (provider) {
              const origin = direct ? 'direct' : currency
              const received = direct ? amount : convert(amount, currency, 'USD')
              operation.confirm(
                title,
                (direct ? 'Recarga directa simulada' : 'Débito de ' + money(amount, currency)) +
                  ' · ' +
                  family.name +
                  ' recibe ' +
                  money(received) +
                  '.',
                () =>
                  act(user.id, (draft, actor, now) =>
                    contribute(draft, family.id, actor.id, input, origin, now, id),
                  ),
                'Aporte acreditado al fondo familiar.',
              )
            } else {
              if (amount > available(state, family))
                throw new Error('El monto supera el fondo disponible.')
              operation.confirm(
                title,
                'Solicitarás ' +
                  money(amount) +
                  ' de ' +
                  family.name +
                  '. La aprobación es simulada.',
                async () => {
                  await act(user.id, (draft, actor, now) =>
                    requestWithdrawal(
                      draft,
                      family.id,
                      actor.id,
                      input,
                      String(fields.get('reason')),
                      now,
                      id,
                    ),
                  )
                  onRequested(id)
                },
                'Solicitud registrada.',
              )
            }
          } catch (error) {
            operation.fail(error)
          }
        }}
      >
        {provider && (
          <>
            <label>
              Origen de los fondos
              <select
                value={direct ? 'direct' : 'wallet'}
                onChange={(event) => setDirect(event.target.value === 'direct')}
              >
                <option value="wallet">Billetera personal</option>
                <option value="direct">Recarga directa simulada</option>
              </select>
            </label>
            {!direct && (
              <>
                <CurrencySelect label="Moneda de origen" value={currency} onChange={setCurrency} />
                <p>
                  Disponible en billetera · {money(balance(state, user.id, currency), currency)}
                </p>
              </>
            )}
          </>
        )}
        <label>
          Monto en {provider && !direct ? currency : 'USD'}
          <input name="amount" required type="number" min="0.01" step="0.01" inputMode="decimal" />
        </label>
        {!provider && (
          <label>
            Motivo (opcional)
            <textarea name="reason" maxLength={300} />
          </label>
        )}
        <div>
          <Button type="submit" disabled={operation.busy}>
            {provider ? 'Revisar aporte' : 'Revisar retiro'}
          </Button>
        </div>
      </form>
      <OperationFeedback operation={operation} />
    </section>
  )
}
