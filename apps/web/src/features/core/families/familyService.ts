import { getRecipient, requiredName, validatedEmail } from '../access/accounts'
import { convert, countryName, maxBalance, rates, units } from '../currencies'
import type { Currency } from '../currencies'
import { adjustWallet, available, balance, record } from '../ledger'
import type { DemoState, Family, Role, Status, Withdrawal } from '../models'

export const approvalDelay = 5000
export const visualWait = 60_000

export function roleLabel(family: Family, userId: string) {
  return family.administratorId === userId
    ? 'Administrador · Proveedor'
    : family.members[userId] === 'provider'
      ? 'Proveedor'
      : 'Integrante'
}

export function memberCountries(state: DemoState, family: Family) {
  const names = Object.keys(family.members).flatMap((id) => {
    const name = countryName(state.users[id]?.country ?? null)
    return name ? [name] : []
  })
  return [...new Set(names)]
}

export function membership(state: DemoState, familyId: string, userId: string) {
  const family = state.families[familyId]
  if (!family || !Object.hasOwn(family.members, userId))
    throw new Error('Esta familia no está disponible para tu cuenta.')
  return family
}

export function administration(state: DemoState, familyId: string, userId: string) {
  const family = membership(state, familyId, userId)
  if (family.administratorId !== userId)
    throw new Error('Solo el administrador puede realizar esta acción.')
  return family
}

export function saveFamily(
  state: DemoState,
  userId: string,
  name: string,
  description: string,
  now: number,
  id?: string,
) {
  const details = { name: requiredName(name), description: description.trim(), updatedAt: now }
  if (id) {
    Object.assign(administration(state, id, userId), details)
    return id
  }
  const familyId = crypto.randomUUID()
  state.families[familyId] = {
    ...details,
    id: familyId,
    administratorId: userId,
    balance: 0,
    members: { [userId]: 'provider' },
    createdAt: now,
  }
  return familyId
}

export function addMember(
  state: DemoState,
  familyId: string,
  userId: string,
  email: string,
  role: Role,
  now: number,
) {
  const family = administration(state, familyId, userId)
  const member = getRecipient(state, validatedEmail(email), now)
  if (family.members[member.id]) throw new Error('La cuenta ya pertenece a esta familia.')
  family.members[member.id] = role
  family.updatedAt = now
}

function setRequestStatus(state: DemoState, request: Withdrawal, status: Status, now: number) {
  Object.assign(request, { status, completedAt: now })
  const entry = state.transactions.find((item) => item.id === request.id)
  if (entry) Object.assign(entry, { status, completedAt: now })
}

export function changeMember(
  state: DemoState,
  familyId: string,
  userId: string,
  memberId: string,
  role: Role | null,
  now: number,
) {
  const family = administration(state, familyId, userId)
  if (memberId === family.administratorId || !family.members[memberId]) {
    throw new Error('No se puede modificar ese miembro.')
  }
  for (const request of state.withdrawals) {
    if (
      request.familyId === familyId &&
      request.requestedBy === memberId &&
      request.status === 'pending' &&
      role !== 'member'
    ) {
      setRequestStatus(state, request, 'cancelled', now)
    }
  }
  if (role) family.members[memberId] = role
  else delete family.members[memberId]
  family.updatedAt = now
}

export function contribute(
  state: DemoState,
  familyId: string,
  userId: string,
  input: string,
  origin: Currency | 'direct',
  now: number,
  id: string,
) {
  const family = membership(state, familyId, userId)
  if (family.members[userId] !== 'provider')
    throw new Error('Solo los proveedores pueden aportar al fondo.')
  if (state.transactions.some((item) => item.id === id)) return
  const amount = units(input)
  const received = origin === 'direct' ? amount : convert(amount, origin, 'USD')
  if (received === 0) throw new Error('El aporte es demasiado pequeño para convertirlo a USD.')
  if (family.balance + received > maxBalance)
    throw new Error('Se alcanzó el límite de saldo de la demo.')
  if (origin !== 'direct') adjustWallet(state, userId, origin, -amount, now)
  family.balance += received
  family.updatedAt = now
  record(
    state,
    {
      ownerId: userId,
      type: 'contribution',
      amount,
      currency: origin === 'direct' ? 'USD' : origin,
      sourceId: userId,
      familyId,
      destinationAmount: received,
      destinationCurrency: 'USD',
      rate: origin === 'direct' ? undefined : rates.USD / rates[origin],
      note: origin === 'direct' ? 'Recarga directa simulada' : 'Desde billetera personal',
    },
    now,
    id,
  )
}

export function requestWithdrawal(
  state: DemoState,
  familyId: string,
  userId: string,
  input: string,
  reason: string,
  now: number,
  id: string,
) {
  const family = membership(state, familyId, userId)
  if (family.members[userId] !== 'member')
    throw new Error('Solo los integrantes pueden solicitar retiros.')
  if (state.withdrawals.some((item) => item.id === id)) return
  const amount = units(input)
  if (amount > available(state, family))
    throw new Error('El fondo disponible no alcanza. Los retiros pendientes están reservados.')
  state.withdrawals.unshift({
    id,
    familyId,
    requestedBy: userId,
    amount,
    reason: reason.trim(),
    status: 'pending',
    createdAt: now,
    scheduledAt: now + approvalDelay,
  })
  record(
    state,
    {
      ownerId: userId,
      destinationId: userId,
      familyId,
      amount,
      currency: 'USD',
      type: 'familyWithdrawal',
      note: reason.trim(),
    },
    now,
    id,
    'pending',
  )
}

export function cancelWithdrawal(
  state: DemoState,
  familyId: string,
  userId: string,
  id: string,
  now: number,
) {
  administration(state, familyId, userId)
  const request = state.withdrawals.find((item) => item.id === id && item.familyId === familyId)
  if (!request || request.status !== 'pending') throw new Error('La solicitud ya fue resuelta.')
  setRequestStatus(state, request, 'cancelled', now)
}

function approvalProvider(state: DemoState, family: Family) {
  return Object.keys(family.members).find(
    (id) => family.members[id] === 'provider' && state.users[id],
  )
}

export function processWithdrawals(state: DemoState, now: number) {
  let changed = false
  for (const request of state.withdrawals) {
    if (request.status !== 'pending' || request.scheduledAt > now) continue
    const family = state.families[request.familyId]
    const provider = family && approvalProvider(state, family)
    if (
      !family ||
      !provider ||
      family.members[request.requestedBy] !== 'member' ||
      family.balance < request.amount ||
      !state.wallets[request.requestedBy] ||
      balance(state, request.requestedBy, 'USD') + request.amount > maxBalance
    ) {
      setRequestStatus(state, request, 'rejected', now)
    } else {
      family.balance -= request.amount
      family.updatedAt = now
      adjustWallet(state, request.requestedBy, 'USD', request.amount, now)
      request.approvedBy = provider
      setRequestStatus(state, request, 'completed', now)
    }
    changed = true
  }
  return changed
}
