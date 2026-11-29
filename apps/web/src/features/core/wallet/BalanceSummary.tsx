import { localCurrency } from '../access/accounts'
import { convert, money } from '../currencies'
import { walletTotal } from '../ledger'
import type { DemoState, User } from '../models'

export function BalanceSummary({ state, user }: { state: DemoState; user: User }) {
  const total = walletTotal(state, user.id)
  const local = localCurrency(user)
  return (
    <section className="core-balance">
      <div className="core-stack">
        <h2>Saldo total equivalente</h2>
        <strong>{money(total)}</strong>
        <p>≈ {money(convert(total, 'USD', local), local)} en moneda local</p>
      </div>
      <div className="core-balance__mark" aria-hidden="true">
        ↗
      </div>
    </section>
  )
}
