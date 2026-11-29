import { useRef, useState } from 'react'

interface Confirmation {
  title: string
  description: string
  work: () => Promise<unknown>
  success: string
}

export function useOperation() {
  const lock = useRef(false)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState<{ error: boolean; message: string }>()
  const [confirmation, setConfirmation] = useState<Confirmation>()

  function fail(error: unknown) {
    setFeedback({
      error: true,
      message: error instanceof Error ? error.message : 'La operación no se pudo completar.',
    })
  }

  async function run(work: () => Promise<unknown>, success: string) {
    if (lock.current) return
    lock.current = true
    setBusy(true)
    setFeedback(undefined)
    try {
      await work()
      setFeedback({ error: false, message: success })
    } catch (error) {
      fail(error)
    } finally {
      setBusy(false)
      lock.current = false
      setConfirmation(undefined)
    }
  }

  function confirm(
    title: string,
    description: string,
    work: () => Promise<unknown>,
    success: string,
  ) {
    if (lock.current) return
    setFeedback(undefined)
    setConfirmation({ title, description, work, success })
  }

  return {
    busy,
    feedback,
    confirmation,
    fail,
    run,
    confirm,
    close: () => setConfirmation(undefined),
  }
}
