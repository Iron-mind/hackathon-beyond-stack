import { Link } from 'react-router'
import { BalanceSummary } from './BalanceSummary'
import { currencies } from '../currencies'
import { available, balance, transactionsFor } from '../ledger'
import { project } from '../planner/planning'
import { useMoney } from '../privacy'
import { activeUser, useDemo } from '../store'
import { TransactionList } from './TransactionList'

export function DashboardPage() {
  const { state } = useDemo()
  const fmt = useMoney()
  const user = activeUser(state)!
  const families = Object.values(state.families).filter((family) => family.members[user.id])
  const pending = state.withdrawals.filter(
    (item) =>
      item.status === 'pending' &&
      (item.requestedBy === user.id ||
        state.families[item.familyId]?.members[user.id] === 'provider'),
  )
  const plan = state.plans[user.id]
  const projection = plan ? project(plan) : null
  const heldCurrencies = currencies.filter(
    (currency) => currency === 'USD' || balance(state, user.id, currency) > 0,
  )
  return (
    <div className="core-stack">
      <header className="core-heading">
        <p className="core-kicker">Resumen de cuenta</p>
        <h1>Hola, {user.name}</h1>
      </header>
      <BalanceSummary state={state} user={user} />
      <nav className="core-actions" aria-label="Acciones rápidas">
        <Link className="btn btn--primary" to="/transferencias">
          Enviar dinero
        </Link>
        <Link className="btn btn--secondary" to="/billetera/recargar">
          Recargar
        </Link>
        <Link className="btn btn--secondary" to="/recibir">
          Recibir
        </Link>
        <Link className="btn btn--secondary" to="/intercambio">
          Intercambiar
        </Link>
      </nav>
      <div className="core-grid core-grid--split">
        <section className="core-panel core-stack">
          <div className="core-row">
            <h2>Tus monedas</h2>
            <Link className="core-link" to="/billetera">
              Ver billetera
            </Link>
          </div>
          <ul className="core-list">
            {heldCurrencies.slice(0, 5).map((currency) => (
              <li className="core-row" key={currency}>
                <span>{currency}</span>
                <strong>{fmt(balance(state, user.id, currency), currency)}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className="core-panel core-stack">
          <div className="core-row">
            <h2>Círculos familiares</h2>
            <Link className="core-link" to="/familias">
              Ver familias
            </Link>
          </div>
          {families.length ? (
            <ul className="core-list">
              {families.slice(0, 4).map((family) => (
                <li key={family.id}>
                  <Link className="core-row" to={'/familias/' + family.id}>
                    <strong>{family.name}</strong>
                    <span>{fmt(available(state, family))}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="core-empty">Aún no perteneces a una familia.</p>
          )}
        </section>
      </div>
      <div className="core-grid core-grid--split">
        <section className="core-panel core-stack">
          <div className="core-row">
            <h2>Movimientos recientes</h2>
            <Link className="core-link" to="/historial">
              Ver historial
            </Link>
          </div>
          <TransactionList
            transactions={transactionsFor(state, user.id).slice(0, 4)}
            state={state}
          />
        </section>
        <section className="core-panel core-stack">
          <div className="core-row">
            <h2>Estado financiero</h2>
            <Link className="core-link" to="/planificador">
              Ver plan
            </Link>
          </div>
          {projection && plan ? (
            <>
              <p>{plan.name}</p>
              <strong className="core-figure">{fmt(projection.final)}</strong>
              <p>
                Saldo proyectado en {plan.horizon} períodos ·{' '}
                {projection.net < 0 ? 'Déficit' : projection.net > 0 ? 'Superávit' : 'Equilibrio'}
              </p>
            </>
          ) : (
            <p className="core-empty">Aún no tienes un plan financiero.</p>
          )}
          {pending.length > 0 && (
            <div className="core-stack">
              <h3>Retiros pendientes</h3>
              <ul>
                {pending.map((item) => (
                  <li key={item.id}>
                    <Link className="core-link" to={'/familias/' + item.familyId}>
                      {state.families[item.familyId]?.name} · {fmt(item.amount)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
