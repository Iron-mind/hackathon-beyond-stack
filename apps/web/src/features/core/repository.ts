import { countries, maxBalance, rates } from './currencies'
import { createDemo } from './demoData'
import { goalCategories, periods, statusLabels, transactionLabels } from './models'
import type { DemoState } from './models'

export const storageKey = 'irovak:core:v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function recordOf(value: unknown, check: (entry: Record<string, unknown>) => boolean) {
  return isRecord(value) && Object.values(value).every((entry) => isRecord(entry) && check(entry))
}
function listOf(value: unknown, check: (entry: Record<string, unknown>) => boolean) {
  return Array.isArray(value) && value.every((entry) => isRecord(entry) && check(entry))
}
const isAmount = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const isBalance = (value: unknown) => isAmount(value) && Number(value) <= maxBalance
const isText = (value: unknown) => typeof value === 'string'
const isDate = (value: unknown) => isAmount(value) && Number(value) <= 8.64e15
const hasKey = (object: object, value: unknown) =>
  isText(value) && Object.hasOwn(object, String(value))

function isState(value: unknown): value is DemoState {
  return (
    isRecord(value) &&
    value.version === 1 &&
    recordOf(
      value.users,
      (entry) =>
        isText(entry.id) &&
        isText(entry.name) &&
        isText(entry.email) &&
        isDate(entry.createdAt) &&
        isDate(entry.updatedAt) &&
        (entry.country === null || hasKey(countries, entry.country)),
    ) &&
    recordOf(
      value.wallets,
      (entry) =>
        isRecord(entry.balances) &&
        Object.entries(entry.balances).every(
          ([key, amount]) => hasKey(rates, key) && isBalance(amount),
        ),
    ) &&
    listOf(
      value.transactions,
      (entry) =>
        isText(entry.id) &&
        isText(entry.ownerId) &&
        hasKey(transactionLabels, entry.type) &&
        hasKey(statusLabels, entry.status) &&
        hasKey(rates, entry.currency) &&
        isBalance(entry.amount) &&
        isDate(entry.createdAt) &&
        (entry.completedAt === undefined || isDate(entry.completedAt)) &&
        (entry.destinationAmount === undefined ||
          (isBalance(entry.destinationAmount) && hasKey(rates, entry.destinationCurrency))),
    ) &&
    recordOf(
      value.families,
      (entry) =>
        isText(entry.id) &&
        isText(entry.name) &&
        isText(entry.administratorId) &&
        isText(entry.description) &&
        isRecord(entry.members) &&
        Object.values(entry.members).every((role) => role === 'provider' || role === 'member') &&
        isBalance(entry.balance),
    ) &&
    listOf(
      value.withdrawals,
      (entry) =>
        isText(entry.id) &&
        isText(entry.familyId) &&
        isText(entry.requestedBy) &&
        isBalance(entry.amount) &&
        isDate(entry.createdAt) &&
        isDate(entry.scheduledAt) &&
        hasKey(statusLabels, entry.status),
    ) &&
    recordOf(
      value.plans,
      (entry) =>
        isText(entry.name) &&
        isAmount(entry.budget) &&
        isAmount(entry.initial) &&
        isAmount(entry.horizon) &&
        Number(entry.horizon) >= 1 &&
        Number(entry.horizon) <= 60 &&
        hasKey(periods, entry.period) &&
        (entry.mode === 'percent' || entry.mode === 'amount') &&
        listOf(
          entry.categories,
          (category) =>
            isText(category.id) &&
            isText(category.name) &&
            isAmount(category.amount) &&
            isAmount(category.basisPoints),
        ) &&
        listOf(
          entry.movements,
          (movement) =>
            isText(movement.id) &&
            isText(movement.name) &&
            isBalance(movement.amount) &&
            (movement.type === 'income' || movement.type === 'expense') &&
            (hasKey(periods, movement.frequency) ||
              (movement.type === 'expense' && movement.frequency === 'once')),
        ),
    ) &&
    listOf(
      value.goals,
      (entry) =>
        isText(entry.id) &&
        isText(entry.name) &&
        isText(entry.familyId) &&
        isText(entry.date) &&
        hasKey(goalCategories, entry.category) &&
        isBalance(entry.current) &&
        isBalance(entry.target) &&
        Number(entry.target) > 0,
    ) &&
    isRecord(value.offerUsage) &&
    Object.values(value.offerUsage).every(isAmount) &&
    (value.session === null || (isRecord(value.session) && isText(value.session.userId)))
  )
}

function hasAccounts(state: DemoState) {
  return (
    Object.entries(state.users).every(
      ([id, user]) => id === user.id && Object.hasOwn(state.wallets, id),
    ) &&
    (!state.session || Object.hasOwn(state.users, state.session.userId)) &&
    Object.entries(state.families).every(
      ([id, family]) =>
        id === family.id &&
        family.members[family.administratorId] === 'provider' &&
        Object.keys(family.members).every((userId) => Object.hasOwn(state.users, userId)),
    )
  )
}

export function readState(): { state: DemoState; warning?: string } {
  let raw: string | null
  try {
    raw = localStorage.getItem(storageKey)
  } catch {
    return {
      state: createDemo(),
      warning: 'El almacenamiento local no está disponible. Habilítalo para guardar cambios.',
    }
  }
  if (raw === null) return { state: createDemo() }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (isState(parsed) && hasAccounts(parsed)) return { state: parsed }
  } catch {
    return {
      state: createDemo(),
      warning: 'Los datos guardados no se pudieron leer. Se cargó el escenario inicial.',
    }
  }
  return {
    state: createDemo(),
    warning: 'Los datos guardados están incompletos. Se cargó el escenario inicial.',
  }
}

export function persist(state: DemoState) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
  } catch {
    throw new Error('No se pudieron guardar los cambios en este navegador.')
  }
}
