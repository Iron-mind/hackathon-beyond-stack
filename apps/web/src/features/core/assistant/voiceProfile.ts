export type AssistantDialect = 'neutro' | 'peruano' | 'colombiano' | 'argentino' | 'mexicano' | 'chileno' | 'ingles'

export interface VoiceProfile {
  language: 'es' | 'en'
  dialect: AssistantDialect
  locale: string
}

const locales: Record<AssistantDialect, string> = {
  neutro: 'es-419',
  peruano: 'es-PE',
  colombiano: 'es-CO',
  argentino: 'es-AR',
  mexicano: 'es-MX',
  chileno: 'es-CL',
  ingles: 'en-US',
}

const regionDialects: Record<string, AssistantDialect> = {
  PE: 'peruano', CO: 'colombiano', AR: 'argentino', MX: 'mexicano', CL: 'chileno',
}

export function detectVoiceProfile(country?: string | null): VoiceProfile {
  const localesFromBrowser = navigator.languages?.length ? navigator.languages : [navigator.language]
  const region = country?.toUpperCase()
  if (region === 'US') return { language: 'en', dialect: 'ingles', locale: locales.ingles }
  if (region && regionDialects[region]) {
    const dialect = regionDialects[region]
    return { language: 'es', dialect, locale: locales[dialect] }
  }
  const english = localesFromBrowser.find((locale) => locale.toLowerCase().startsWith('en'))
  if (english) return { language: 'en', dialect: 'ingles', locale: 'en-US' }
  for (const locale of localesFromBrowser) {
    const match = locale.match(/-(PE|CO|AR|MX|CL)(?:-|$)/i)
    if (match) {
      const dialect = regionDialects[match[1].toUpperCase()]
      return { language: 'es', dialect, locale: locales[dialect] }
    }
  }
  return { language: 'es', dialect: 'neutro', locale: locales.neutro }
}

export function detectLanguageFromText(text: string, fallback: VoiceProfile): VoiceProfile {
  const lower = text.toLocaleLowerCase()
  if (/\b(hello|hi|help|family|money|please|urgent|today|my mother|my father)\b/.test(lower)) {
    return { language: 'en', dialect: 'ingles', locale: locales.ingles }
  }
  const dialects: [RegExp, AssistantDialect][] = [
    [/\b(che|vos|querés|dale|laburo)\b/, 'argentino'],
    [/\b(parce|bacano|chimba|sumercé)\b/, 'colombiano'],
    [/\b(ahorita|mande|güey|órale)\b/, 'mexicano'],
    [/\b(poh|weón|bacán|cachai)\b/, 'chileno'],
    [/\b(nomás|causa|jato|palta)\b/, 'peruano'],
  ]
  for (const [pattern, dialect] of dialects) {
    if (pattern.test(lower)) return { language: 'es', dialect, locale: locales[dialect] }
  }
  return fallback
}

export function speakText(text: string, profile: VoiceProfile) {
  if (!('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = profile.locale
  utterance.rate = 1
  utterance.pitch = 1
  const voices = speechSynthesis.getVoices()
  const voice = voices.find((item) => item.lang.toLowerCase() === profile.locale.toLowerCase()) ??
    voices.find((item) => item.lang.toLowerCase().startsWith(profile.language))
  if (voice) utterance.voice = voice
  speechSynthesis.speak(utterance)
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}
