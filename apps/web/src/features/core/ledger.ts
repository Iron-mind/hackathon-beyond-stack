import { convert, currencies, maxBalance } from './currencies'
import type { Currency } from './currencies'
import type { DemoState, Family, Transaction } from './models'

export const balance = (state: DemoState, userId: string, currency: Currency) =>
  state.wallets[userId]?.balances[currency] ?? 0

export function walletTotal(state: DemoState, userId: string) {
  return currencies.reduce(
    (sum, currency) => sum + convert(balance(state, userId, currency), currency, 'USD'),
    0,
  )
}

export function adjustWallet(
  state: DemoState,
  userId: string,
  currency: Currency,
  change: number,
  now: number,
) {
  const wallet = state.wallets[userId]
  if (!wallet) throw new Error('No encontramos la billetera.')
  const next = balance(state, userId, currency) + change
  if (next < 0) throw new Error('El saldo disponible es insuficiente.')
  if (!Number.isSafeInteger(next) || next > maxBalance)
    throw new Error('Se alcanzó el límite de saldo de la demo.')
  wallet.balances[currency] = next
  wallet.updatedAt = now
}

export function record(
  state: DemoState,
  entry: Omit<Transaction, 'id' | 'createdAt' | 'status'>,
  now: number,
  id: string = crypto.randomUUID(),
  status: Transaction['status'] = 'completed',
) {
  state.transactions.unshift({
    ...entry,
    id,
    status,
    createdAt: now,
    completedAt: status === 'completed' ? now : undefined,
  })
  return id
}

export function reserved(state: DemoState, familyId: string) {
  return state.withdrawals.reduce(
    (total, item) =>
      total + (item.familyId === familyId && item.status === 'pending' ? item.amount : 0),
    0,
  )
}

export const available = (state: DemoState, family: Family) =>
  family.balance - reserved(state, family.id)

export function transactionsFor(state: DemoState, ownerId: string, familyId?: string) {
  return state.transactions
    .filter((item) => (familyId ? item.familyId === familyId : item.ownerId === ownerId))
    .sort((first, second) => second.createdAt - first.createdAt)
}
