import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/shared/ui'
import { userByEmail, validatedEmail } from '../access/accounts'
import { CurrencySelect } from '../ui/CurrencySelect'
import { money, units } from '../currencies'
import type { Currency } from '../currencies'
import { balance } from '../ledger'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, act, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'
import { executeWallet } from './walletService'
import type { WalletCommand } from './walletService'

const titles = { topup: 'Agregar dinero', withdraw: 'Retirar dinero', send: 'Enviar dinero' }

export function MoneyPage({ kind }: { kind: keyof typeof titles }) {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [currency, setCurrency] = useState<Currency>('USD')
  const operation = useOperation()
  const title = titles[kind]
  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>{title}</h1>
        <p>
          {kind === 'send'
            ? 'Transfiere a otra cuenta de Irovak.'
            : 'Operación simulada con dinero ficticio.'}
        </p>
      </header>
      <section className="core-panel core-stack core-form">
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            const input = String(data.get('amount'))
            const recipient = String(data.get('recipient') ?? '').trim()
            try {
              const amount = units(input)
              if (kind !== 'topup' && amount > balance(state, user.id, currency))
                throw new Error('El saldo disponible es insuficiente.')
              const match = Object.hasOwn(state.users, recipient)
                ? state.users[recipient]
                : userByEmail(state, recipient)
              if (kind === 'send' && !match) {
                if (!recipient.includes('@'))
                  throw new Error('No encontramos ese identificador. Introduce un correo válido.')
                validatedEmail(recipient)
              }
              if (match?.id === user.id)
                throw new Error('Selecciona una cuenta distinta a la tuya.')
              const label = match
                ? match.name + ' (' + match.email + ')'
                : recipient + ' (cuenta nueva)'
              const description =
                kind === 'send'
                  ? 'Enviarás ' + money(amount, currency) + ' a ' + label + '.'
                  : (kind === 'topup' ? 'Recargarás ' : 'Retirarás ') +
                    money(amount, currency) +
                    ' de forma simulada.'
              const command: WalletCommand =
                kind === 'send'
                  ? { kind, input, currency, recipient: match?.id ?? recipient }
                  : { kind, input, currency }
              const id = crypto.randomUUID()
              operation.confirm(
                title,
                description,
                () =>
                  act(user.id, (draft, actor, now) =>
                    executeWallet(draft, actor.id, command, now, id),
                  ),
                'Operación completada.',
              )
            } catch (error) {
              operation.fail(error)
            }
          }}
        >
          {kind === 'send' && (
            <label>
              Correo o identificador del destinatario
              <input name="recipient" required maxLength={254} />
            </label>
          )}
          <CurrencySelect label="Moneda" value={currency} onChange={setCurrency} />
          <p>
            Saldo disponible · <strong>{money(balance(state, user.id, currency), currency)}</strong>
          </p>
          <label>
            Monto
            <input
              name="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              required
            />
          </label>
          <div className="core-actions">
            <Button type="submit" disabled={operation.busy}>
              Revisar operación
            </Button>
            <Link className="core-link" to={kind === 'send' ? '/recibir' : '/billetera'}>
              {kind === 'send' ? 'Recibir dinero' : 'Volver a billetera'}
            </Link>
          </div>
        </form>
        <OperationFeedback operation={operation} />
      </section>
    </div>
  )
}
