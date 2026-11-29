import type { Country, Currency } from './currencies'

export interface User {
  id: string
  name: string
  email: string
  country: Country | null
  createdAt: number
  updatedAt: number
}
export interface Wallet {
  balances: Partial<Record<Currency, number>>
  updatedAt: number
}
export const transactionLabels = {
  topup: 'Recarga',
  send: 'Transferencia enviada',
  receive: 'Transferencia recibida',
  withdraw: 'Retiro individual',
  exchange: 'Conversión',
  buy: 'Compra P2P',
  sell: 'Venta P2P',
  contribution: 'Aporte familiar',
  familyWithdrawal: 'Retiro familiar',
}
export const statusLabels = {
  pending: 'Pendiente',
  processing: 'Procesando',
  completed: 'Completada',
  rejected: 'Rechazada',
  cancelled: 'Cancelada',
}
export type TransactionType = keyof typeof transactionLabels
export type Status = keyof typeof statusLabels
export interface Transaction {
  id: string
  ownerId: string
  type: TransactionType
  status: Status
  amount: number
  currency: Currency
  createdAt: number
  completedAt?: number
  sourceId?: string
  destinationId?: string
  familyId?: string
  destinationAmount?: number
  destinationCurrency?: Currency
  rate?: number
  fee?: number
  note?: string
  relatedId?: string
}

export type Role = 'provider' | 'member'
export interface Family {
  id: string
  name: string
  description: string
  administratorId: string
  balance: number
  members: Record<string, Role>
  createdAt: number
  updatedAt: number
}
export interface Withdrawal {
  id: string
  familyId: string
  requestedBy: string
  approvedBy?: string
  amount: number
  reason: string
  status: Status
  createdAt: number
  scheduledAt: number
  completedAt?: number
}

export const periods = { weekly: 'Semanal', monthly: 'Mensual', yearly: 'Anual' }
export type Period = keyof typeof periods
export interface Category {
  id: string
  name: string
  amount: number
  basisPoints: number
}
export interface Movement {
  id: string
  name: string
  amount: number
  frequency: Period | 'once'
  type: 'income' | 'expense'
}
export interface Plan {
  name: string
  budget: number
  period: Period
  mode: 'amount' | 'percent'
  categories: Category[]
  initial: number
  horizon: number
  movements: Movement[]
}
export const goalCategories = {
  emergency: ['Emergencia', '⚑'],
  education: ['Educación', '✎'],
  health: ['Salud', '✚'],
  reunion: ['Reunificación', '♡'],
  housing: ['Vivienda', '⌂'],
  travel: ['Viajes', '✈'],
  other: ['Otros', '◇'],
} as const
export interface Goal {
  id: string
  familyId: string
  name: string
  description: string
  category: keyof typeof goalCategories
  target: number
  current: number
  date: string
}
export interface DemoState {
  version: 1
  session: { userId: string; createdAt: number } | null
  users: Record<string, User>
  wallets: Record<string, Wallet>
  transactions: Transaction[]
  families: Record<string, Family>
  withdrawals: Withdrawal[]
  plans: Record<string, Plan>
  goals: Goal[]
  offerUsage: Record<string, number>
}
