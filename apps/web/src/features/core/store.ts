import { useSyncExternalStore } from 'react'
import { createDemo } from './demoData'
import { processWithdrawals } from './families/familyService'
import type { DemoState, User } from './models'
import { persist, readState, storageKey } from './repository'

type Snapshot = ReturnType<typeof readState> & { loading?: boolean }
let snapshot: Snapshot | undefined
let approvalTimer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function getSnapshot() {
  return (snapshot ??= { ...readState(), loading: true })
}

function publish(value: Snapshot) {
  snapshot = value
  for (const listener of listeners) listener()
  scheduleApprovals()
}

async function exclusive<T>(work: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request(storageKey, work)
  return work()
}

function scheduleApprovals(retry = 0) {
  clearTimeout(approvalTimer)
  const next = getSnapshot()
    .state.withdrawals.filter((item) => item.status === 'pending')
    .reduce((earliest, item) => Math.min(earliest, item.scheduledAt), Infinity)
  if (Number.isFinite(next)) {
    approvalTimer = setTimeout(
      () => {
        void refresh().catch((error) => {
          snapshot = {
            state: getSnapshot().state,
            warning: error instanceof Error ? error.message : 'No se pudo actualizar la demo.',
          }
          for (const listener of listeners) listener()
          scheduleApprovals(3000)
        })
      },
      Math.min(60_000, Math.max(retry, next - Date.now())),
    )
  }
}

async function refresh() {
  return exclusive(() => {
    const latest = readState()
    if (!latest.warning && processWithdrawals(latest.state, Date.now())) persist(latest.state)
    publish(latest)
  })
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) void refresh().catch(reportError)
}

function reportError(error: unknown) {
  publish({
    state: getSnapshot().state,
    warning: error instanceof Error ? error.message : 'No se pudo actualizar la demo.',
  })
}

function subscribe(listener: () => void) {
  if (!listeners.size) {
    window.addEventListener('storage', onStorage)
    void exclusive(() => {
      const latest = readState()
      // El escenario se escribe una vez para que sus identificadores sean estables.
      if (
        !latest.warning &&
        (localStorage.getItem(storageKey) === null || processWithdrawals(latest.state, Date.now()))
      ) {
        persist(latest.state)
      }
      publish(latest)
    }).catch(reportError)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('storage', onStorage)
  }
}

export function useDemo() {
  return useSyncExternalStore(subscribe, getSnapshot)
}

export function activeUser(state: DemoState) {
  return state.session ? state.users[state.session.userId] : undefined
}

export async function mutate<T>(work: (state: DemoState, now: number) => T) {
  return exclusive(() => {
    const { state } = readState()
    const now = Date.now()
    if (processWithdrawals(state, now)) {
      persist(state)
      publish({ state: structuredClone(state) })
    }
    const result = work(state, now)
    persist(state)
    publish({ state })
    return result
  })
}

export function act<T>(expectedId: string, work: (state: DemoState, user: User, now: number) => T) {
  return mutate((state, now) => {
    const user = activeUser(state)
    if (user?.id !== expectedId)
      throw new Error('La cuenta activa cambió. Vuelve a intentarlo desde tu cuenta.')
    return work(state, user, now)
  })
}

export function resetDemo(expectedId: string) {
  return exclusive(() => {
    if (activeUser(readState().state)?.id !== expectedId)
      throw new Error('La cuenta activa cambió.')
    const state = createDemo()
    persist(state)
    publish({ state })
  })
}
