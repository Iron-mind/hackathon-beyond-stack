import { countries } from '../currencies'
import type { Country } from '../currencies'

export function CountrySelect({
  value,
  onChange,
}: {
  value: Country | ''
  onChange: (country: Country | '') => void
}) {
  return (
    <label>
      País de residencia
      <select
        value={value}
        required
        onChange={(event) => onChange(event.target.value as Country | '')}
      >
        <option value="" disabled>
          Selecciona un país
        </option>
        {Object.entries(countries).map(([code, [name, currency]]) => (
          <option key={code} value={code}>
            {name} ({currency})
          </option>
        ))}
      </select>
    </label>
  )
}
