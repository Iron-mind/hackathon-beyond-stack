import { Link } from 'react-router'
import { BalanceSummary } from './BalanceSummary'
import { currencies } from '../currencies'
import { balance, transactionsFor } from '../ledger'
import { useMoney } from '../privacy'
import { activeUser, useDemo } from '../store'
import { TransactionList } from './TransactionList'

export function WalletPage() {
  const { state } = useDemo()
  const fmt = useMoney()
  const user = activeUser(state)!
  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>Billetera</h1>
        <p>Administra tus saldos y operaciones simuladas.</p>
      </header>
      <BalanceSummary state={state} user={user} />
      <nav className="core-actions" aria-label="Acciones de billetera">
        <Link className="btn btn--primary" to="/billetera/recargar">
          Agregar dinero
        </Link>
        <Link className="btn btn--secondary" to="/transferencias">
          Enviar dinero
        </Link>
        <Link className="btn btn--secondary" to="/recibir">
          Recibir dinero
        </Link>
        <Link className="btn btn--secondary" to="/billetera/retirar">
          Retirar
        </Link>
        <Link className="btn btn--secondary" to="/intercambio">
          Convertir monedas
        </Link>
        <Link className="btn btn--secondary" to="/p2p?operacion=buy">
          Comprar stablecoins
        </Link>
        <Link className="btn btn--secondary" to="/p2p?operacion=sell">
          Vender stablecoins
        </Link>
      </nav>
      <section className="core-panel core-stack">
        <h2>Saldos por moneda</h2>
        <ul className="core-grid">
          {currencies.map((currency) => (
            <li className="core-mini" key={currency}>
              <span>
                {currency}
                {currency === 'USDC' || currency === 'USDT' ? ' · Stablecoin' : ''}
              </span>
              <strong>{fmt(balance(state, user.id, currency), currency)}</strong>
            </li>
          ))}
        </ul>
      </section>
      <section className="core-panel core-stack">
        <div className="core-row">
          <h2>Últimos movimientos</h2>
          <Link className="core-link" to="/historial">
            Ver historial
          </Link>
        </div>
        <TransactionList state={state} transactions={transactionsFor(state, user.id).slice(0, 5)} />
      </section>
    </div>
  )
}
