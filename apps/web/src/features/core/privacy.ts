import { useSyncExternalStore } from 'react'
import { money } from './currencies'
import type { Currency } from './currencies'

const storageKey = 'irovak:hide-amounts'
const mask = '••••'
const listeners = new Set<() => void>()

function readPreference() {
  try {
    return localStorage.getItem(storageKey) === '1'
  } catch {
    return false
  }
}

let hidden = readPreference()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function toggleAmounts() {
  hidden = !hidden
  try {
    localStorage.setItem(storageKey, hidden ? '1' : '0')
  } catch {
    // La preferencia sigue activa durante la sesión aunque no se pueda guardar.
  }
  for (const listener of listeners) listener()
}

export function useAmountsHidden() {
  return useSyncExternalStore(subscribe, () => hidden)
}

/** Igual que `money`, pero oculta el monto cuando la persona eligió ocultar sus saldos. */
export function useMoney() {
  const concealed = useAmountsHidden()
  return (amount: number, currency: Currency = 'USD') =>
    concealed ? mask + ' ' + currency : money(amount, currency)
}
