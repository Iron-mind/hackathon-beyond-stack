import { ratio } from '../currencies'
import type { Category, Period, Plan } from '../models'

const names = [
  'Alimentación',
  'Vivienda',
  'Servicios públicos',
  'Transporte',
  'Educación',
  'Salud',
  'Ahorro',
  'Fondo de emergencia',
  'Recreación',
  'Otros',
]

export function newPlan(balance: number): Plan {
  return {
    name: 'Mi plan mensual',
    budget: balance,
    period: 'monthly',
    mode: 'percent',
    categories: names.map((name, index) => ({
      id: 'category-' + index,
      name,
      amount: 0,
      basisPoints: 0,
    })),
    initial: balance,
    horizon: 6,
    movements: [],
  }
}

export function allocation(plan: Plan, category: Category) {
  if (plan.mode === 'percent') {
    const other = plan.categories
      .slice(0, plan.categories.indexOf(category))
      .reduce((sum, item) => sum + item.basisPoints, 0)
    const amount =
      ratio(plan.budget, other + category.basisPoints, 10_000) - ratio(plan.budget, other, 10_000)
    return { amount, basisPoints: category.basisPoints }
  }
  const other = plan.categories
    .slice(0, plan.categories.indexOf(category))
    .reduce((sum, item) => sum + item.amount, 0)
  // Las asignaciones que exceden el presupuesto solo se muestran mientras se corrige el borrador.
  const calculateShare = (amount: number) =>
    amount > plan.budget
      ? Math.round((amount / plan.budget) * 10_000)
      : ratio(amount, 10_000, plan.budget)
  const basisPoints = plan.budget
    ? calculateShare(other + category.amount) - calculateShare(other)
    : 0
  return { amount: category.amount, basisPoints }
}

export function switchMode(plan: Plan, mode: Plan['mode']): Plan {
  if (mode === plan.mode) return plan
  const previous = { ...plan, mode }
  if (
    plan.categories.every((category) => {
      const value = allocation(previous, category)
      return plan.mode === 'amount'
        ? value.amount === category.amount
        : value.basisPoints === category.basisPoints
    })
  )
    return previous
  return {
    ...plan,
    mode,
    categories: plan.categories.map((category) => ({ ...category, ...allocation(plan, category) })),
  }
}

export function totals(plan: Plan) {
  return plan.categories.reduce(
    (total, category) => {
      const value = allocation(plan, category)
      return {
        amount: total.amount + value.amount,
        basisPoints: total.basisPoints + value.basisPoints,
      }
    },
    { amount: 0, basisPoints: 0 },
  )
}

export function planIssue(plan: Plan) {
  const assigned = totals(plan)
  if (plan.mode === 'percent' && assigned.basisPoints > 10_000)
    return 'La distribución supera el 100 %.'
  if (assigned.amount > plan.budget && plan.mode === 'amount')
    return 'Las asignaciones exceden el presupuesto disponible.'
  if (
    !plan.name.trim() ||
    plan.categories.some((category) => !category.name.trim()) ||
    plan.movements.some((movement) => !movement.name.trim())
  )
    return 'Completa el nombre del plan, las categorías y los movimientos.'
  if (!Number.isInteger(plan.horizon) || plan.horizon < 1 || plan.horizon > 60)
    return 'El horizonte debe estar entre 1 y 60 períodos.'
  return ''
}

const perYear: Record<Period, number> = { weekly: 52, monthly: 12, yearly: 1 }
const periodFloor = { weekly: 'semana', monthly: 'mes', yearly: 'año' }

export function project(plan: Plan) {
  let income = 0
  let expenses = 0
  let extraordinary = 0
  for (const movement of plan.movements) {
    if (movement.frequency === 'once') {
      extraordinary += movement.amount
      continue
    }
    const amount = ratio(movement.amount, perYear[movement.frequency], perYear[plan.period])
    if (movement.type === 'income') income += amount
    else expenses += amount
  }
  const net = income - expenses
  const balances = Array.from(
    { length: Math.min(60, Math.max(0, plan.horizon)) + 1 },
    (_, period) => plan.initial + period * net - (period ? extraordinary : 0),
  )
  const firstPeriod = plan.initial + net - extraordinary
  const exhaustion =
    plan.initial === 0 && firstPeriod <= 0
      ? 0
      : firstPeriod <= 0
        ? 1
        : net < 0
          ? Math.ceil((plan.initial - extraordinary) / -net)
          : null
  return {
    income,
    expenses,
    net,
    balances,
    final: balances.at(-1) ?? plan.initial,
    exhaustion,
    extraordinary,
    additional: Math.max(0, -net),
    immediateAdditional: Math.max(0, -firstPeriod),
    periodName: periodFloor[plan.period],
  }
}
