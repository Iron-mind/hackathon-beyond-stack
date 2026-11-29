import { localCurrency } from '../access/accounts'
import { convert } from '../currencies'
import { walletTotal } from '../ledger'
import type { DemoState, User } from '../models'
import { useMoney } from '../privacy'
import { AmountsToggle } from './AmountsToggle'

export function BalanceSummary({ state, user }: { state: DemoState; user: User }) {
  const fmt = useMoney()
  const total = walletTotal(state, user.id)
  const local = localCurrency(user)
  return (
    <section className="core-balance">
      <div className="core-stack">
        <div className="core-inline">
          <h2>Saldo total equivalente</h2>
          <AmountsToggle />
        </div>
        <strong>{fmt(total)}</strong>
        <p>≈ {fmt(convert(total, 'USD', local), local)} en moneda local</p>
      </div>
      <div className="core-balance__mark" aria-hidden="true">
        ↗
      </div>
    </section>
  )
}
