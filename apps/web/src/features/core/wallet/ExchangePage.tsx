import { useState } from 'react'
import { Button } from '@/shared/ui'
import { localCurrency } from '../access/accounts'
import { CurrencySelect } from '../ui/CurrencySelect'
import { exchangeFeeBps, money, percent, quoteExchange, units } from '../currencies'
import type { Currency } from '../currencies'
import { balance } from '../ledger'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, act, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'
import { executeWallet } from './walletService'

export function ExchangePage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [from, setFrom] = useState<Currency>('USD')
  const [to, setTo] = useState<Currency>('USDT')
  const [input, setInput] = useState('')
  const operation = useOperation()
  const funds = balance(state, user.id, from)
  let quote: ReturnType<typeof quoteExchange> | undefined
  try {
    if (from !== to) quote = quoteExchange(units(input, true), from, to)
  } catch {
    /* Se valida al enviar. */
  }
  const local = localCurrency(user)
  const quoteText = quote ? money(quote.received, to) : '—'
  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>Intercambio</h1>
        <p>Convierte divisas y stablecoins con tasas fijas de demostración.</p>
      </header>
      <section className="core-panel core-stack core-form">
        <div className="core-actions">
          <Button
            variant="secondary"
            onClick={() => {
              setFrom('USD')
              setTo('USDT')
            }}
          >
            Comprar USDT
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setFrom('USD')
              setTo('USDC')
            }}
          >
            Comprar USDC
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setFrom('USDT')
              setTo(local)
            }}
          >
            Vender USDT
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setFrom('USDC')
              setTo(local)
            }}
          >
            Vender USDC
          </Button>
        </div>
        <form
          className="core-stack"
          onSubmit={(event) => {
            event.preventDefault()
            try {
              const amount = units(input)
              if (amount > funds) throw new Error('El saldo disponible es insuficiente.')
              if (!quote?.received)
                throw new Error('Selecciona dos monedas distintas y un monto convertible.')
              const id = crypto.randomUUID()
              operation.confirm(
                'Confirmar intercambio',
                'Cambiarás ' +
                  money(amount, from) +
                  ' por ' +
                  quoteText +
                  '. Comisión: ' +
                  money(quote.fee, from) +
                  '.',
                () =>
                  act(user.id, (draft, actor, now) =>
                    executeWallet(
                      draft,
                      actor.id,
                      { kind: 'exchange', currency: from, destination: to, input },
                      now,
                      id,
                    ),
                  ),
                'Conversión completada.',
              )
            } catch (error) {
              operation.fail(error)
            }
          }}
        >
          <div className="core-fields">
            <CurrencySelect label="Moneda de origen" value={from} onChange={setFrom} />
            <CurrencySelect label="Moneda de destino" value={to} onChange={setTo} />
          </div>
          <div className="core-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setFrom(to)
                setTo(from)
              }}
            >
              ⇄ Invertir monedas
            </Button>
          </div>
          <div className="core-row">
            <p>Disponible · {money(funds, from)}</p>
            <Button variant="ghost" onClick={() => setInput(String(funds / 100))}>
              Usar máximo
            </Button>
          </div>
          <label>
            Monto de origen
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              type="number"
              inputMode="decimal"
              required
              min="0.01"
              step="0.01"
            />
          </label>
          <dl className="core-details">
            <dt>Recibes</dt>
            <dd>{quoteText}</dd>
            <dt>Tasa simulada</dt>
            <dd>
              {quote
                ? '1 ' +
                  from +
                  ' = ' +
                  quote.rate.toLocaleString('es-CO', { maximumSignificantDigits: 6 }) +
                  ' ' +
                  to
                : '—'}
            </dd>
            <dt>Comisión</dt>
            <dd>{quote ? money(quote.fee, from) + ' · ' + percent(exchangeFeeBps / 100) : '—'}</dd>
          </dl>
          <div>
            <Button type="submit" disabled={operation.busy}>
              Revisar intercambio
            </Button>
          </div>
        </form>
        <OperationFeedback operation={operation} />
      </section>
    </div>
  )
}
