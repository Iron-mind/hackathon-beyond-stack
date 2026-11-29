export type AssistantDialect = 'neutro' | 'peruano' | 'colombiano' | 'argentino' | 'mexicano' | 'chileno' | 'ingles'

export interface VoiceProfile {
  language: 'es' | 'en'
  dialect: AssistantDialect
  locale: string
}

const locales: Record<AssistantDialect, string> = {
  neutro: 'es-419', peruano: 'es-PE', colombiano: 'es-CO', argentino: 'es-AR',
  mexicano: 'es-MX', chileno: 'es-CL', ingles: 'en-US',
}

export function detectVoiceProfile(country?: string | null): VoiceProfile {
  const browserLocales = navigator.languages?.length ? navigator.languages : [navigator.language]
  const region = country?.toLower() ?? browserLocales.join(',').toLower()
  let dialect: AssistantDialect = 'neutro'

  if (region === 'us' || browserLocales.some((locale) => locale.toLower().startsWith('en'))) {
    return { language: 'en', dialect: 'ingles', locale: locales.ingles }
  }
  if (region === 'pe' || browserLocales.some((locale) => locale.toLower().includes('-pe'))) dialect = 'peruano'
  else if (region === 'co' || browserLocales.some((locale) => locale.toLower().includes('-co'))) dialect = 'colombiano'
  else if (region === 'ar' || browserLocales.some((locale) => locale.toLower().includes('-ar'))) dialect = 'argentino'
  else if (region === 'mx' || browserLocales.some((locale) => locale.toLower().includes('-mx'))) dialect = 'mexicano'
  else if (region === 'cl' || browserLocales.some((locale) => locale.toLower().includes('-cl'))) dialect = 'chileno'

  return { language: 'es', dialect, locale: locales[dialect] }
}

export function detectLanguageFromText(text: string, fallback: VoiceProfile): VoiceProfile {
  const lower = text.toLower()
  if (/\b(hello|hi|help|family|money|please|urgent|today)\b/.test(lower)) {
    return { language: 'en', dialect: 'ingles', locale: 'en-US' }
  }
  if (/\b(che|vos|querés|dale|plata)\b/.test(lower)) return { language: 'es', dialect: 'argentino', locale: 'es-AR' }
  if (/\b(parce|bacano|chimba|güevón)\b/.test(lower)) return { language: 'es', dialect: 'colombiano', locale: 'es-CO' }
  if (/\b(ahorita|mande|güey)\b/.test(lower)) return { language: 'es', dialect: 'mexicano', locale: 'es-MX' }
  if (/\b(poh|weón|bacán|cachai)\b/.test(lower)) return { language: 'es', dialect: 'chileno', locale: 'es-CL' }
  if (/\b(nomás|causa|jato|palta)\b/.test(lower)) return { language: 'es', dialect: 'peruano', locale: 'es-PE' }
  return fallback
}

export function speakText(text: string, profile: VoiceProfile) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = profile.locale
  utterance.rate = 1
  const voices = speechSynthesis.getVoices()
  utterance.voice = voices.find((voice) => voice.lang.toLowerCase() === profile.locale) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(profile.language === 'en' ? 'en' : 'es'))
  speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
