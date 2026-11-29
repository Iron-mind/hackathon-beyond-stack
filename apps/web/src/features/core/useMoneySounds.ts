import { useEffect, useRef } from 'react'
import type { DemoState, TransactionType } from './models'
import { playDeposit, playTransferReceived, playTransferSent, unlockSounds } from './sounds'

const freshness = 15_000
const deposits: TransactionType[] = ['topup', 'exchange', 'buy', 'sell']

/** Reproduce un sonido cuando la cuenta activa tiene un movimiento nuevo: depósito, cambio, P2P, envío o recepción. */
export function useMoneySounds(state: DemoState, userId: string | undefined) {
  const seen = useRef<{ userId?: string; ids: Set<string> }>({ ids: new Set() })

  useEffect(() => {
    window.addEventListener('pointerdown', unlockSounds, { once: true })
    window.addEventListener('keydown', unlockSounds, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlockSounds)
      window.removeEventListener('keydown', unlockSounds)
    }
  }, [])

  useEffect(() => {
    if (!userId) return
    const mine = state.transactions.filter((item) => item.ownerId === userId)
    if (seen.current.userId !== userId) {
      seen.current = { userId, ids: new Set(mine.map((item) => item.id)) }
      return
    }
    for (const item of mine) {
      if (seen.current.ids.has(item.id)) continue
      seen.current.ids.add(item.id)
      if (item.status !== 'completed' || Date.now() - item.createdAt > freshness) continue
      if (deposits.includes(item.type)) playDeposit()
      else if (item.type === 'receive') playTransferReceived()
      else if (item.type === 'send') playTransferSent()
    }
  }, [state, userId])
}
