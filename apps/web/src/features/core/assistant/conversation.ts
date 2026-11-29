import type { VoiceProfile } from './voiceProfile'

export interface ConversationMessage {
  role: 'assistant' | 'user'
  text: string
}

export interface IrovakConversationState {
  relation?: string
  destinationCountry?: string
  reason?: string
  amount?: number
  urgent?: boolean
}

export function classifyNeed(text: string) {
  const lower = text.toLower()
  if (/emergency|ambulance|heart attack|can't breathe|unconscious|emergencia|ambulancia|infarto|no respira|inconsciente|desmayo/.test(lower)) {
    return { category: 'Emergency', urgent: true, level: 3 }
  }
  if (/medical|doctor|hospital|medic|médic|hospital|cita|urgencia|health|salud/.test(lower)) {
    return { category: 'Health', urgent: /urgent|urgente|today|hoy|ahora/.test(lower), level: 2 }
  }
  if (/food|alimento|comida|groceries|mercado/.test(lower)) return { category: 'Food', urgent: false, level: 2 }
  if (/rent|alquiler|renta|home|vivienda|services|servicios/.test(lower)) return { category: 'Housing', urgent: false, level: 1 }
  if (/school|education|colegio|universidad|matrícula/.test(lower)) return { category: 'Education', urgent: false, level: 0 }
  return { category: null, urgent: false, level: null }
}

export function emergencyMessage(profile: VoiceProfile, countryName?: string, emergencyNumber?: string) {
  if (profile.language === 'en') {
    return `If someone is in immediate danger, call local emergency services now${emergencyNumber ? ` in ${countryName} (${emergencyNumber})` : ''}. Do not wait for a money transfer. I cannot assess medical severity; a support person can help escalate this if available.`
  }
  return `Si hay peligro inmediato, llama ahora a los servicios de emergencia${emergencyNumber ? ` de ${countryName} (${emergencyNumber})` : ' locales'}. No esperes una transferencia para recibir atención. No puedo evaluar la gravedad médica; una persona de soporte puede acompañarte si está disponible.`
}

export function greeting(profile: VoiceProfile) {
  if (profile.language === 'en') {
    return "Hi, I'm IROVAK, your Family Care assistant. Who would you like to support, and what do they need?"
  }
  const greetings: Record<string, string> = {
    peruano: '¡Hola! Qué gusto saludarte. Soy IROVAK. Cuéntame nomás a quién quieres apoyar y para qué.',
    colombiano: '¡Hola! Con mucho gusto. Soy IROVAK. Cuéntame con confianza a quién quieres ayudar y qué necesita.',
    argentino: '¡Hola! Soy IROVAK. Contame tranquilo a quién querés ayudar y cómo puedo acompañarte.',
    mexicano: '¡Hola! Mucho gusto. Soy IROVAK. Cuéntame con confianza a quién quieres apoyar y qué necesitan.',
    chileno: '¡Hola! Soy IROVAK. Cuéntame a quién quieres ayudar y para qué lo necesitan.',
    neutro: 'Hola, soy IROVAK. Cuéntame a quién quieres apoyar y qué necesita tu familia.',
  }
  return greetings[profile.dialect] ?? greetings.neutro
}
