export type AssistantDialect = 'neutro' | 'peruano' | 'colombiano' | 'argentino' | 'mexicano' | 'chileno' | 'brasileno' | 'ingles'

export type AssistantLanguage = 'es' | 'en'

export interface VoiceProfile {
  language: AssistantLanguage
  dialect: AssistantDialect
  locale: string
}

export const dialectLocales: Record<AssistantDialect, string> = {
  neutro: 'es-419',
  peruano: 'es-PE',
  colombiano: 'es-CO',
  argentino: 'es-AR',
  mexicano: 'es-MX',
  chileno: 'es-CL',
  brasileno: 'pt-BR',
  ingles: 'en-US',
}

export function detectVoiceProfile(preferredCountry?: string | null): VoiceProfile {
  const browserLocales = navigator.languages?.length ? navigator.languages : [navigator.language]
  const textLocales = browserLocales.join(',').toLower()
  const country = preferredCountry?.toLowerCase()

  let dialect: AssistantDialect = 'neutro'
  let language: AssistantLanguage = 'es'

  if (textLocales.startsWith('en') || country === 'us') {
    language = 'en'
    dialect = 'ingles'
  } else if (country === 'pe' || textLocales.includes('-pe')) dialect = 'peruano'
  else if (country === 'co' || textLocales.includes('-co')) dialect = 'colombiano'
  else if (country === 'ar' || textLocales.includes('-ar')) dialect = 'argentino'
  else if (country === 'mx' || textLocales.includes('-mx')) dialect = 'mexicano'
  else if (country === 'cl' || textLocales.includes('-cl')) dialect = 'chileno'

  return { language, dialect, locale: dialectLocales[dialect] }
}

export function detectLanguageFromText(text: string, browserProfile: VoiceProfile): VoiceProfile {
  const lower = text.trim().toLower()
  if (/\b(hello|hi|help|family|money|please|urgent|today)\b/.test(lower)) {
    return { language: 'en', dialect: 'ingles', locale: 'en-US' }
  }

  if (/\b(che|vos|querés|plata|laburo|dale)\b/.test(lower)) {
    return { language: 'es', dialect: 'argentino', locale: 'es-AR' }
  }
  if (/\b(parce|bacano|chimba|muchas gracias)\b/.test(lower)) {
    return { language: 'es', dialect: 'colombiano', locale: 'es-CO' }
  }
  if (/\b(pue[ds]?|ahorita|ching|mande|güey)\b/.test(lower)) {
    return { language: 'es', dialect: 'mexicano', locale: 'es-MX' }
  }
  if (/\b(poh|weón|bacán|cachai)\b/.test(lower)) {
    return { language: 'es', dialect: 'chileno', locale: 'es-CL' }
  }
  if (/\b(nomás|pues|chicos|polvito|causa)\b/.test(lower) && !lower.includes('pues bien')) {
    return { language: 'es', dialect: 'peruano', locale: 'es-PE' }
  }

  return browserProfile
}

export function selectVoice(profile: VoiceProfile): SpeechSynthesisVoice | undefined {
  if (!('speechSynthesis' in window)) return undefined
  const voices = speechSynthesis.getVoices()
  return (
    voices.find((voice) => voice.lang.toLowerCase() === profile.locale.toLowerCase()) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(profile.language === 'en' ? 'en' : 'es'))
  )
}

export function speakText(text: string, profile: VoiceProfile) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = profile.locale
  utterance.rate = 1
  utterance.pitch = 1
  const voice = selectVoice(profile)
  if (voice) utterance.voice = voice
  speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
