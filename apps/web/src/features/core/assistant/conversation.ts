import type { VoiceProfile } from './voiceProfile'

export interface ConversationState {
  relation?: string
  destinationCountry?: string
  reason?: string
  amount?: number
  urgent?: boolean
}

const countryNames: Record<string, string> = {
  CO: 'Colombia', AR: 'Argentina', CL: 'Chile', MX: 'México', PE: 'Perú', BR: 'Brasil',
  BO: 'Bolivia', VE: 'Venezuela', UY: 'Uruguay', PY: 'Paraguay', CR: 'Costa Rica',
  PA: 'Panamá', DO: 'República Dominicana', EC: 'Ecuador', US: 'Estados Unidos',
}

export function greeting(profile: VoiceProfile) {
  if (profile.language === 'en') return "Hi, I'm IROVAK. Who would you like to support, and what do they need?"
  const greetings: Record<string, string> = {
    peruano: '¡Hola! Qué gusto saludarte. Soy IROVAK. Cuéntame nomás a quién quieres apoyar y para qué.',
    colombiano: '¡Hola! Con mucho gusto. Soy IROVAK. Cuéntame con confianza a quién quieres ayudar y qué necesita.',
    argentino: '¡Hola! Soy IROVAK. Contame tranquilo a quién querés ayudar y cómo puedo acompañarte.',
    mexicano: '¡Hola! Mucho gusto. Soy IROVAK. Cuéntame con confianza a quién quieres apoyar.',
    chileno: '¡Hola! Soy IROVAK. Cuéntame a quién quieres ayudar y qué necesita.',
    neutro: 'Hola, soy IROVAK. Cuéntame a quién quieres apoyar y qué necesita tu familia.',
  }
  return greetings[profile.dialect] ?? greetings.neutro
}

export function emergencyMessage(profile: VoiceProfile) {
  return profile.language === 'en'
    ? 'If someone is in immediate danger, call local emergency services now. Do not wait for a money transfer. I cannot assess medical severity.'
    : 'Si hay peligro inmediato, llama ahora a los servicios de emergencia locales. No esperes una transferencia para recibir atención. No puedo evaluar la gravedad médica.'
}

export function contextualReply(text: string, state: ConversationState, profile: VoiceProfile) {
  const lower = text.toLocaleLowerCase()
  if (/\b(mamá|madre|mom|mother)\b/.test(lower)) state.relation = 'mother'
  else if (/\b(papá|padre|dad|father)\b/.test(lower)) state.relation = 'father'
  else if (/\b(hermano|hermana|brother|sister)\b/.test(lower)) state.relation = 'sibling'

  const countryPatterns: [RegExp, string][] = [
    [/\bcolombia|colombian[oa]s?\b/, 'CO'], [/\bargentina|argentinos?\b/, 'AR'],
    [/\bchile|chilen[oa]s?\b/, 'CL'], [/\bm[eé]xico|mexican[oa]s?\b/, 'MX'],
    [/\bper[uú]|peruan[oa]s?\b/, 'PE'], [/\bbrasil|brazil\b/, 'BR'],
    [/\bbolivia\b/, 'BO'], [/\bvenezuela\b/, 'VE'], [/\buruguay\b/, 'UY'],
    [/\bparaguay\b/, 'PY'], [/\bcosta rica\b/, 'CR'], [/\bpanam[aá]\b/, 'PA'],
  ]
  for (const [pattern, code] of countryPatterns) if (pattern.test(lower)) state.destinationCountry = code

  if (/comida|alimento|food|grocer|mercado/.test(lower)) state.reason = 'food'
  else if (/m[eé]dic|doctor|hospital|health|salud|cita/.test(lower)) state.reason = 'health'
  else if (/renta|alquiler|rent|vivienda|housing|casa/.test(lower)) state.reason = 'housing'
  else if (/colegio|school|education|universidad|estudio/.test(lower)) state.reason = 'education'

  const amount = lower.match(/\b(\d[\d.,]*)\s*(?:soles?|pesos?|d[oó]lares?|usd)?\b/)
  if (amount) {
    const normalized = amount[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.')
    const parsed = Number(normalized)
    if (Number.isFinite(parsed) && parsed > 0) state.amount = parsed
  }
  if (/urgente|urgent|hoy|today|ahora|asap|immediately/.test(lower)) state.urgent = true

  if (profile.language === 'en') {
    if (!state.destinationCountry) return 'Which country would the support go to?'
    if (!state.reason) return 'What is the support for: food, housing, health, education, or something else?'
    if (!state.amount) return 'About how much do you need?'
    return `I understand. You want to support your ${state.relation ?? 'family member'} in ${countryNames[state.destinationCountry] ?? state.destinationCountry} for ${state.reason}, with about ${state.amount}. This is a demo; no money moves without your explicit confirmation.`
  }
  if (!state.destinationCountry) return '¿A qué país quieren enviar el apoyo?'
  if (!state.reason) return '¿Para qué necesitan el apoyo: alimentación, vivienda, salud, educación u otra cosa?'
  if (!state.amount) return '¿Qué monto aproximado necesitan?'
  const relation = state.relation === 'mother' ? 'mamá' : state.relation === 'father' ? 'papá' : state.relation === 'sibling' ? 'hermano o hermana' : 'familiar'
  const country = countryNames[state.destinationCountry] ?? state.destinationCountry
  if (profile.dialect === 'argentino') return `Entiendo. Querés apoyar a tu ${relation} en ${country} para ${state.reason}, con unos ${state.amount}. Es una simulación: no se mueve dinero sin tu autorización.`
  if (profile.dialect === 'peruano') return `Entiendo, quieres apoyar a tu ${relation} en ${country} para ${state.reason}, con unos ${state.amount}. Es una simulación; no se mueve dinero sin tu autorización.`
  if (profile.dialect === 'mexicano') return `Entiendo. Quieres apoyar a tu ${relation} en ${country} para ${state.reason}, con aproximadamente ${state.amount}. Es una simulación; no se mueve dinero sin tu autorización.`
  return `Entiendo. Quieres apoyar a tu ${relation} en ${country} para ${state.reason}, con un monto aproximado de ${state.amount}. Esto es una simulación: no se mueve dinero sin tu autorización explícita.`
}

export function isEmergency(text: string) {
  return /emergency|ambulance|heart attack|can't breathe|unconscious|emergencia|ambulancia|infarto|no respira|inconsciente|desmay|accidente grave|convuls/.test(text.toLocaleLowerCase())
}
