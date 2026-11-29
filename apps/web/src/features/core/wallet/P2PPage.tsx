import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '@/shared/ui'
import { localCurrency } from '../access/accounts'
import { CurrencySelect } from '../ui/CurrencySelect'
import { fiatCurrencies, money, ratio, units } from '../currencies'
import type { Currency } from '../currencies'
import { offers } from './offers'
import type { Offer, Stablecoin } from './offers'
import { OperationFeedback } from '../ui/OperationFeedback'
import { activeUser, act, useDemo } from '../store'
import { useOperation } from '../ui/useOperation'
import { executeWallet } from './walletService'

export function P2PPage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [search, setSearch] = useSearchParams()
  const trade = search.get('operacion') === 'sell' ? 'sell' : 'buy'
  const [asset, setAsset] = useState<Stablecoin>('USDT')
  const [fiat, setFiat] = useState<Currency>(localCurrency(user))
  const [selected, setSelected] = useState<Offer>()
  const [quantity, setQuantity] = useState('')
  const operation = useOperation()
  const matching = offers.filter(
    (item) =>
      item.asset === asset &&
      item.fiat === fiat &&
      item.type === trade &&
      item.stock - (state.offerUsage[item.id] ?? 0) >= item.min,
  )
  let quote = '—'
  try {
    if (selected) quote = money(ratio(units(quantity, true), selected.price, 100), selected.fiat)
  } catch {
    /* Se valida al enviar. */
  }

  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>P2P</h1>
        <p>Compra o vende stablecoins con ofertas de comerciantes ficticios.</p>
      </header>
      <section className="core-panel core-stack">
        <div className="core-actions" aria-label="Tipo de operación">
          {(['buy', 'sell'] as const).map((item) => (
            <Button
              key={item}
              variant={trade === item ? 'primary' : 'secondary'}
              aria-pressed={trade === item}
              onClick={() => {
                setSelected(undefined)
                setSearch({ operacion: item })
              }}
            >
              {item === 'buy' ? 'Comprar' : 'Vender'}
            </Button>
          ))}
        </div>
        <div className="core-fields">
          <CurrencySelect
            label="Stablecoin"
            value={asset}
            options={['USDC', 'USDT']}
            onChange={(value) => {
              setSelected(undefined)
              setAsset(value as Stablecoin)
            }}
          />
          <CurrencySelect
            label="Moneda local"
            value={fiat}
            options={fiatCurrencies}
            onChange={(value) => {
              setSelected(undefined)
              setFiat(value)
            }}
          />
        </div>
      </section>
      <section className="core-grid core-grid--split" aria-label="Ofertas simuladas">
        {matching.map((offer) => (
          <article className="core-panel core-stack" key={offer.id}>
            <h2>{offer.merchant}</h2>
            <p>
              {offer.completion} % completadas · {offer.method}
            </p>
            <strong>
              {money(offer.price, offer.fiat)} por {offer.asset}
            </strong>
            <p>
              Límites · {money(offer.min, offer.asset)} a {money(offer.max, offer.asset)}
            </p>
            <p>
              Disponible · {money(offer.stock - (state.offerUsage[offer.id] ?? 0), offer.asset)}
            </p>
            <div>
              <Button
                variant="secondary"
                aria-pressed={selected?.id === offer.id}
                onClick={() => {
                  setSelected(offer)
                  setQuantity('')
                }}
              >
                Elegir oferta
              </Button>
            </div>
          </article>
        ))}
      </section>
      {!matching.length && (
        <p className="core-empty">No hay ofertas disponibles para estas monedas.</p>
      )}
      {selected && (
        <section className="core-panel core-stack core-form">
          <h2>
            {trade === 'buy' ? 'Comprar' : 'Vender'} con {selected.merchant}
          </h2>
          <form
            className="core-stack"
            onSubmit={(event) => {
              event.preventDefault()
              const offer = selected
              try {
                const amount = units(quantity)
                if (
                  amount < offer.min ||
                  amount > offer.max ||
                  amount > offer.stock - (state.offerUsage[offer.id] ?? 0)
                ) {
                  throw new Error(
                    'La cantidad debe respetar los límites y la disponibilidad de la oferta.',
                  )
                }
                const id = crypto.randomUUID()
                operation.confirm(
                  trade === 'buy' ? 'Confirmar compra P2P' : 'Confirmar venta P2P',
                  money(amount, offer.asset) + ' por ' + quote + ' · ' + offer.merchant + '.',
                  async () => {
                    await new Promise((resolve) => setTimeout(resolve, 250))
                    await act(user.id, (draft, actor, now) =>
                      executeWallet(
                        draft,
                        actor.id,
                        { kind: 'p2p', offerId: offer.id, input: quantity },
                        now,
                        id,
                      ),
                    )
                  },
                  'Operación P2P completada.',
                )
              } catch (error) {
                operation.fail(error)
              }
            }}
          >
            <label>
              Cantidad en {selected.asset}
              <input
                type="number"
                inputMode="decimal"
                required
                min="0.01"
                step="0.01"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <p>
              {trade === 'buy' ? 'Pagas' : 'Recibes'} · <strong>{quote}</strong>
            </p>
            <div>
              <Button type="submit" disabled={operation.busy}>
                Revisar cotización
              </Button>
            </div>
          </form>
        </section>
      )}
      <OperationFeedback operation={operation} />
    </div>
  )
}
