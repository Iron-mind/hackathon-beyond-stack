import { useEffect, useRef } from 'react'
import type { DemoState } from './models'
import { playDeposit, playTransferReceived, unlockSounds } from './sounds'

const freshness = 15_000

/** Reproduce un sonido cuando llega un depósito o una transferencia nueva a la cuenta activa. */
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
      if (item.type === 'topup') playDeposit()
      else if (item.type === 'receive') playTransferReceived()
    }
  }, [state, userId])
}
