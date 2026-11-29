import { useId } from 'react'
import { money } from '../currencies'

export function ProjectionChart({ balances }: { balances: number[] }) {
  const title = useId()
  const min = Math.min(0, ...balances)
  const max = Math.max(1, ...balances)
  const y = (amount: number) => 13 + ((max - amount) / (max - min)) * 118
  const x = (index: number) => 12 + (index * 576) / Math.max(1, balances.length - 1)
  const exhaustion = balances.findIndex(
    (amount, index) => amount <= 0 && index > 0 && balances[index - 1] > 0,
  )
  return (
    <figure className="core-stack">
      <svg className="core-chart" viewBox="0 0 600 150" role="img" aria-labelledby={title}>
        <title id={title}>
          Evolución del saldo de {money(balances[0])} a {money(balances.at(-1) ?? 0)}
        </title>
        <line className="core-chart__axis" x1="12" x2="588" y1={y(0)} y2={y(0)} />
        <polyline
          className="core-chart__line"
          points={balances.map((amount, index) => x(index) + ',' + y(amount)).join(' ')}
        />
        {exhaustion >= 0 && (
          <circle
            className="core-chart__marker"
            cx={
              x(exhaustion - 1) +
              ((x(exhaustion) - x(exhaustion - 1)) * balances[exhaustion - 1]) /
                (balances[exhaustion - 1] - balances[exhaustion])
            }
            cy={y(0)}
            r="5"
          />
        )}
      </svg>
      <figcaption className="core-row">
        <span>Actual · {money(balances[0])}</span>
        <span>
          Período {balances.length - 1} · {money(balances.at(-1) ?? 0)}
        </span>
      </figcaption>
      <details>
        <summary>Consultar saldo por período</summary>
        <ol className="core-grid">
          {balances.map((amount, index) => (
            <li key={index} className="core-mini">
              <span>{index ? 'Período ' + index : 'Actual'}</span>
              <strong className={amount < 0 ? 'core-negative' : undefined}>{money(amount)}</strong>
            </li>
          ))}
        </ol>
      </details>
    </figure>
  )
}
