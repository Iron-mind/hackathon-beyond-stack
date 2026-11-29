import { useState } from 'react'
import { currencies } from '../currencies'
import { transactionsFor } from '../ledger'
import { statusLabels, transactionLabels } from '../models'
import { activeUser, useDemo } from '../store'
import { TransactionList } from './TransactionList'

export function HistoryPage() {
  const { state } = useDemo()
  const user = activeUser(state)!
  const [type, setType] = useState('')
  const [currency, setCurrency] = useState('')
  const [status, setStatus] = useState('')
  const [date, setDate] = useState('')
  const transactions = transactionsFor(state, user.id).filter(
    (item) =>
      (!type || item.type === type) &&
      (!currency || item.currency === currency || item.destinationCurrency === currency) &&
      (!status || item.status === status) &&
      (!date || new Date(item.createdAt).toLocaleDateString('sv-SE') === date),
  )

  return (
    <div className="core-stack">
      <header className="core-heading">
        <h1>Historial</h1>
        <p>Consulta y filtra los movimientos de tu cuenta.</p>
      </header>
      <section className="core-panel core-stack">
        <div className="core-fields">
          <label>
            Tipo
            <select value={type} onChange={(event) => setType(event.target.value)}>
              <option value="">Todos</option>
              {Object.entries(transactionLabels).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Moneda
            <select value={currency} onChange={(event) => setCurrency(event.target.value)}>
              <option value="">Todas</option>
              {currencies.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option value="">Todos</option>
              {Object.entries(statusLabels).map(([key, name]) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Fecha
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
        </div>
        <TransactionList transactions={transactions} state={state} />
      </section>
    </div>
  )
}
