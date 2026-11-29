import { currencies } from '../currencies'
import type { Currency } from '../currencies'

export function CurrencySelect({
  label,
  value,
  onChange,
  options = currencies,
}: {
  label: string
  value: Currency
  onChange: (currency: Currency) => void
  options?: Currency[]
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value as Currency)}>
        {options.map((currency) => (
          <option key={currency}>{currency}</option>
        ))}
      </select>
    </label>
  )
}
