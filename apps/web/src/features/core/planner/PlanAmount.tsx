import { useState } from 'react'
import { maxBalance, units } from '../currencies'

export function PlanAmount({
  label,
  value,
  onChange,
  max = maxBalance / 100,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  max?: number
}) {
  const [editing, setEditing] = useState<string>()
  return (
    <label>
      {label}
      <input
        type="number"
        inputMode="decimal"
        min="0"
        max={max}
        step="0.01"
        required
        value={editing ?? String(value / 100)}
        onBlur={(event) => {
          if (event.currentTarget.validity.valid) setEditing(undefined)
        }}
        onChange={(event) => {
          const field = event.currentTarget
          setEditing(field.value)
          field.setCustomValidity('')
          if (field.validity.valid) {
            try {
              onChange(units(field.value, true))
            } catch {
              field.setCustomValidity('Introduce un monto con hasta dos decimales.')
            }
          }
        }}
      />
    </label>
  )
}
