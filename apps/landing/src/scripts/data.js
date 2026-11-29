export const COUNTRIES = {
  CO: { name: 'Colombia', currency: 'COP', rate: 1100, emergency: '123', match: /colombia/ },
  AR: { name: 'Argentina', currency: 'ARS', rate: 400, emergency: '107', match: /argentina/ },
  CL: { name: 'Chile', currency: 'CLP', rate: 260, emergency: '131', match: /chile/ },
  BR: { name: 'Brasil', currency: 'BRL', rate: 1.5, emergency: '192', match: /bras[il]|brazil/ },
  MX: { name: 'México', currency: 'MXN', rate: 5, emergency: '911', match: /m[eé]xico|mexico/ },
}

export const PROVIDERS = [
  { name: 'Sandbox Express', fee: 9.9, spread: 0.015, eta: 'minutos', minutes: 5 },
  { name: 'Sandbox Estándar', fee: 5.5, spread: 0.01, eta: 'hasta 4 horas', minutes: 240 },
  { name: 'Sandbox Bancario', fee: 3, spread: 0.007, eta: '1 a 2 días hábiles', minutes: 1440 },
]

export const LEVELS = ['PLANNED', 'MEDIUM', 'HIGH', 'CRITICAL']

export const RELATIONS = {
  mamá: /mam[aá]|madre/,
  papá: /pap[aá]|padre/,
  'hermano/a': /herman[oa]/,
  'abuelo/a': /abuel[oa]/,
  'hijo/a': /hij[oa]/,
  'tío/a': /t[ií][oa]\b/,
}

export const FALLBACK_PROMPTS = {
  askCountry: '¿A qué país quieres enviar? Tengo Colombia, Argentina, Chile, Brasil y México.',
  askAmount: '¿Qué monto aproximado quieres enviar, en soles?',
  askWhen: '¿Para cuándo lo necesita?',
}

export const DIALECTS = {
  neu: {
    name: 'Neutro',
    locale: 'es-419',
    greeting:
      'Hola{n}, soy {a} de IROVAK. Cuéntame a quién quieres ayudar y por qué; yo te acompaño.',
    confirm: 'Claro que sí',
    empathy: 'Lamento que tu familia pase por esto. Lo resolveremos paso a paso.',
    showOptions: 'Te muestro las opciones.',
  },
  pe: {
    name: 'Peruano',
    locale: 'es-PE',
    greeting:
      '¡Hola{n}! Qué gusto saludarte. Soy {a} de IROVAK. Cuéntame nomás a quién quieres apoyar, yo te ayudo.',
    confirm: 'Ya pues, con todo gusto',
    empathy:
      'Qué pena que tu familia esté pasando por esto. No te preocupes, lo vemos juntos paso a paso.',
    askCountry: '¿A qué país quieres enviar? Tengo Colombia, Argentina, Chile, Brasil y México.',
    askAmount: '¿Cuánto más o menos quieres enviar, en soles?',
    askWhen: '¿Para cuándo lo necesitan? ¿Es para hoy nomás o puede esperar unos días?',
    showOptions: 'Ya pues, mira estas opciones.',
  },
  co: {
    name: 'Colombiano',
    locale: 'es-CO',
    greeting:
      '¡Hola{n}! Con mucho gusto. Soy {a} de IROVAK. Cuéntame con confianza a quién quieres ayudar.',
    confirm: 'Listo, con mucho gusto',
    empathy: 'Qué pena por tu familia. Tranquilo, lo miramos juntos y paso a paso.',
    askAmount: '¿Cuánto más o menos quieres enviar, en soles?',
    showOptions: 'Listo, mira las opciones.',
  },
  ar: {
    name: 'Argentino',
    locale: 'es-AR',
    greeting:
      '¡Hola{n}! Soy {a} de IROVAK. Contame tranquilo a quién querés ayudar y yo te acompaño.',
    confirm: 'Dale, con gusto',
    empathy: 'Qué lástima lo de tu familia. Tranqui, lo vemos juntos paso a paso.',
    askCountry: '¿A qué país querés enviar? Tengo Colombia, Argentina, Chile, Brasil y México.',
    askAmount: '¿Cuánto más o menos querés enviar, en soles?',
    showOptions: 'Dale, mirá estas opciones.',
  },
  mx: {
    name: 'Mexicano',
    locale: 'es-MX',
    greeting:
      '¡Hola{n}! Mucho gusto, soy {a} de IROVAK. Cuéntame con confianza a quién quieres apoyar.',
    confirm: 'Claro que sí, con gusto',
    empathy: 'Lamento mucho lo de tu familia. Ahorita lo vemos juntos, paso a paso.',
    showOptions: 'Ahorita te muestro las opciones.',
  },
}

export const TRACKING_STEPS = [
  { label: 'Autorización recibida', seconds: 0 },
  { label: 'Revisión de cumplimiento (simulada)', seconds: 4 },
  { label: 'Enviada al proveedor sandbox', seconds: 9 },
  { label: 'Acreditada al destinatario (simulada)', seconds: 15 },
]

export function promptFor(dialectKey, key) {
  const dialect = DIALECTS[dialectKey] ?? DIALECTS.neu
  return dialect[key] ?? DIALECTS.neu[key] ?? FALLBACK_PROMPTS[key]
}

export function createDefaultState() {
  return {
    transactions: [],
    profile: { dialect: 'pe', tone: 'c', agent: 'Kira', user: '' },
    rates: Object.fromEntries(
      Object.entries(COUNTRIES).map(([code, country]) => [code, country.rate]),
    ),
  }
}
