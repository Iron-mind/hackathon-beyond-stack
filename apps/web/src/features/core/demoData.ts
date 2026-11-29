import type { Country } from './currencies'
import { adjustWallet, record } from './ledger'
import type { DemoState, Family, User } from './models'
import { newPlan } from './planner/planning'

const day = 86_400_000
export const demoEmails = ['carlos', 'laura', 'maria', 'daniel'].map(
  (name) => name + '@demo.irovak.app',
)

export function createUser(
  state: DemoState,
  email: string,
  name: string,
  country: Country | null,
  now: number,
  id = crypto.randomUUID(),
): User {
  const user = { id, name, email, country, createdAt: now, updatedAt: now }
  state.users[id] = user
  state.wallets[id] = { balances: {}, updatedAt: now }
  return user
}

function createFamilyScenario(
  state: DemoState,
  administrator: User,
  provider: User,
  member: User,
  now: number,
  name: string,
  extraMember?: User,
) {
  const family: Family = {
    id: crypto.randomUUID(),
    name,
    description: 'Fondo compartido de demostración.',
    administratorId: administrator.id,
    balance: 85_000,
    createdAt: now - 5 * day,
    updatedAt: now,
    members: { [administrator.id]: 'provider', [provider.id]: 'provider', [member.id]: 'member' },
  }
  if (extraMember) family.members[extraMember.id] = 'member'
  state.families[family.id] = family
  record(
    state,
    {
      ownerId: administrator.id,
      sourceId: administrator.id,
      familyId: family.id,
      type: 'contribution',
      amount: 60_000,
      currency: 'USD',
      note: 'Recarga directa simulada',
    },
    now - 4 * day,
  )
  record(
    state,
    {
      ownerId: provider.id,
      sourceId: provider.id,
      familyId: family.id,
      type: 'contribution',
      amount: 30_000,
      currency: 'USD',
      note: 'Recarga directa simulada',
    },
    now - 3 * day,
  )
  const withdrawalId = crypto.randomUUID()
  const completedAt = now - 2 * day
  state.withdrawals.push({
    id: withdrawalId,
    familyId: family.id,
    requestedBy: member.id,
    approvedBy: provider.id,
    amount: 5_000,
    reason: 'Gastos del hogar',
    status: 'completed',
    completedAt,
    createdAt: completedAt - 5000,
    scheduledAt: completedAt,
  })
  adjustWallet(state, member.id, 'USD', 5_000, completedAt)
  record(
    state,
    {
      ownerId: member.id,
      destinationId: member.id,
      familyId: family.id,
      type: 'familyWithdrawal',
      amount: 5_000,
      currency: 'USD',
      relatedId: withdrawalId,
    },
    completedAt,
  )
  const plan = newPlan(family.balance)
  plan.name = 'Presupuesto familiar'
  plan.categories[0].basisPoints = 4000
  plan.categories[1].basisPoints = 3500
  plan.categories[6].basisPoints = 2500
  plan.movements = [
    {
      id: 'remittances',
      name: 'Aportes familiares',
      type: 'income',
      amount: 45_000,
      frequency: 'monthly',
    },
    { id: 'home', name: 'Gastos del hogar', type: 'expense', amount: 55_000, frequency: 'monthly' },
  ]
  state.plans[family.id] = plan
  state.goals.push(
    {
      id: crypto.randomUUID(),
      familyId: family.id,
      name: 'Fondo de emergencia',
      description: '',
      category: 'emergency',
      target: 100_000,
      current: 40_000,
      date: new Date(now + 180 * day).toISOString().slice(0, 10),
    },
    {
      id: crypto.randomUUID(),
      familyId: family.id,
      name: 'Matrícula universitaria',
      description: '',
      category: 'education',
      target: 180_000,
      current: 25_000,
      date: '',
    },
  )
}

function fund(
  state: DemoState,
  user: User,
  currency: 'USD' | 'USDT' | 'USDC' | 'BRL' | 'COP',
  amount: number,
  now: number,
  note: string,
) {
  adjustWallet(state, user.id, currency, amount, now)
  record(
    state,
    { ownerId: user.id, destinationId: user.id, type: 'topup', amount, currency, note },
    now,
  )
}

export function initializeAccount(state: DemoState, user: User, now: number) {
  fund(state, user, 'USD', 50_000, now, 'Saldo inicial de demostración')
  const plan = newPlan(50_000)
  plan.categories[0].basisPoints = 4000
  plan.categories[1].basisPoints = 4000
  plan.categories[6].basisPoints = 2000
  state.plans[user.id] = plan
  const provider = createUser(
    state,
    'proveedor-' + user.id + '@demo.irovak.app',
    'Alex · Demo',
    user.country,
    now,
  )
  const member = createUser(
    state,
    'integrante-' + user.id + '@demo.irovak.app',
    'Sam · Demo',
    user.country,
    now,
  )
  createFamilyScenario(state, user, provider, member, now, 'Familia de ' + user.name)
}

export function createDemo(now = Date.now()): DemoState {
  const state: DemoState = {
    version: 1,
    session: null,
    users: {},
    wallets: {},
    transactions: [],
    families: {},
    withdrawals: [],
    plans: {},
    goals: [],
    offerUsage: {},
  }
  const createdAt = now - 7 * day
  const carlos = createUser(state, demoEmails[0], 'Carlos', 'US', createdAt)
  const laura = createUser(state, demoEmails[1], 'Laura', 'BR', createdAt)
  const maria = createUser(state, demoEmails[2], 'María', 'CO', createdAt)
  const daniel = createUser(state, demoEmails[3], 'Daniel', 'CO', createdAt)
  for (const user of [carlos, laura, maria, daniel])
    fund(state, user, 'USD', 50_000, createdAt, 'Saldo inicial de demostración')
  fund(state, carlos, 'USDT', 12_500, createdAt, 'Recarga ficticia')
  fund(state, laura, 'BRL', 75_000, createdAt, 'Recarga ficticia')
  fund(state, maria, 'COP', 20_000_000, createdAt, 'Recarga ficticia')
  fund(state, daniel, 'USDC', 6_000, createdAt, 'Recarga ficticia')
  createFamilyScenario(state, carlos, laura, maria, now, 'Familia Rodríguez', daniel)
  return state
}
