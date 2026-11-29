let context: AudioContext | undefined

function audio() {
  if (!window.AudioContext) return undefined
  context ??= new window.AudioContext()
  if (context.state === 'suspended') void context.resume().catch(() => undefined)
  return context
}

/** Los navegadores solo permiten audio después de un gesto; este se encarga de habilitarlo. */
export function unlockSounds() {
  audio()
}

function tone(
  ctx: AudioContext,
  frequency: number,
  start: number,
  duration: number,
  peak: number,
  type: OscillatorType = 'sine',
) {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  const at = ctx.currentTime + start
  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, at)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(gain).connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.05)
}

function click(ctx: AudioContext, start: number, duration: number, peak: number) {
  const length = Math.ceil(ctx.sampleRate * duration)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let index = 0; index < length; index++) {
    data[index] = (Math.random() * 2 - 1) * (1 - index / length)
  }
  const source = ctx.createBufferSource()
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  source.buffer = buffer
  filter.type = 'highpass'
  filter.frequency.value = 1800
  gain.gain.value = peak
  source.connect(filter).connect(gain).connect(ctx.destination)
  source.start(ctx.currentTime + start)
}

/** Caja registradora: «ka-ching» con monedas. Suena al depositar dinero. */
export function playDeposit() {
  const ctx = audio()
  if (!ctx) return
  click(ctx, 0, 0.05, 0.5)
  click(ctx, 0.09, 0.04, 0.35)
  tone(ctx, 1568, 0.1, 0.9, 0.22)
  tone(ctx, 1568 * 2.76, 0.1, 0.5, 0.08)
  for (let coin = 0; coin < 5; coin++) {
    tone(ctx, 3000 + Math.random() * 2500, 0.34 + coin * 0.07, 0.12, 0.06, 'triangle')
  }
}

/** Campanilla suave de tres notas ascendentes. Suena al recibir una transferencia. */
export function playTransferReceived() {
  const ctx = audio()
  if (!ctx) return
  tone(ctx, 659.25, 0, 0.35, 0.22)
  tone(ctx, 880, 0.12, 0.4, 0.22)
  tone(ctx, 1318.5, 0.24, 0.7, 0.2)
}

/** Dos notas suaves descendentes. Suena al enviar dinero. */
export function playTransferSent() {
  const ctx = audio()
  if (!ctx) return
  tone(ctx, 988, 0, 0.25, 0.18)
  tone(ctx, 784, 0.1, 0.4, 0.18)
}
