export const countries = {
  CO: ['Colombia', 'COP'],
  AR: ['Argentina', 'ARS'],
  BR: ['Brasil', 'BRL'],
  CL: ['Chile', 'CLP'],
  MX: ['México', 'MXN'],
  PE: ['Perú', 'PEN'],
  BO: ['Bolivia', 'BOB'],
  VE: ['Venezuela', 'VES'],
  UY: ['Uruguay', 'UYU'],
  PY: ['Paraguay', 'PYG'],
  EC: ['Ecuador', 'USD'],
  PA: ['Panamá', 'USD'],
  CR: ['Costa Rica', 'CRC'],
  DO: ['República Dominicana', 'DOP'],
  GT: ['Guatemala', 'GTQ'],
  HN: ['Honduras', 'HNL'],
  NI: ['Nicaragua', 'NIO'],
  SV: ['El Salvador', 'USD'],
  US: ['Estados Unidos', 'USD'],
  XX: ['Otro', 'USD'],
} as const
export type Country = keyof typeof countries
export const countryName = (country: Country | null) =>
  country && country !== 'XX' ? countries[country][0] : null

// Unidades de cada activo por USD multiplicadas por 100.
export const rates = {
  USD: 100,
  USDC: 100,
  USDT: 100,
  COP: 400000,
  ARS: 150000,
  BRL: 550,
  CLP: 95000,
  MXN: 1800,
  PEN: 370,
  BOB: 696,
  VES: 10000,
  UYU: 4100,
  PYG: 750000,
  CRC: 51000,
  DOP: 5900,
  GTQ: 770,
  HNL: 2500,
  NIO: 3670,
}
export type Currency = keyof typeof rates
export const currencies = Object.keys(rates) as Currency[]
export const fiatCurrencies = currencies.filter(
  (currency) => currency !== 'USDC' && currency !== 'USDT',
)
export const exchangeFeeBps = 0
export const maxBalance = 1_000_000_000_000

export function detectCountry(): Country | null {
  const zones: Record<string, Country> = {
    Bogota: 'CO',
    Buenos_Aires: 'AR',
    Sao_Paulo: 'BR',
    Santiago: 'CL',
    Mexico_City: 'MX',
    Lima: 'PE',
    La_Paz: 'BO',
    Caracas: 'VE',
    Montevideo: 'UY',
    Asuncion: 'PY',
    Guayaquil: 'EC',
    Panama: 'PA',
    Costa_Rica: 'CR',
    Santo_Domingo: 'DO',
    Guatemala: 'GT',
    Tegucigalpa: 'HN',
    Managua: 'NI',
    El_Salvador: 'SV',
    New_York: 'US',
    Chicago: 'US',
    Denver: 'US',
    Los_Angeles: 'US',
  }
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone?.split('/').at(-1)
  if (zone && zones[zone]) return zones[zone]
  for (const language of navigator.languages) {
    try {
      const region = new Intl.Locale(language).region
      if (region && region in countries) return region as Country
    } catch {
      continue
    }
  }
  return null
}

export function units(value: string | number, allowZero = false) {
  const input = String(value)
  if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(input))
    throw new Error('Introduce un monto con hasta dos decimales.')
  const [whole, fraction = ''] = input.split('.')
  const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  if (!Number.isSafeInteger(amount) || amount > maxBalance || (!allowZero && amount === 0)) {
    throw new Error('Introduce un monto válido.')
  }
  return amount
}

export function ratio(amount: number, numerator: number, denominator: number) {
  const divisor = BigInt(denominator)
  const value = Number((BigInt(amount) * BigInt(numerator) + divisor / 2n) / divisor)
  if (!Number.isSafeInteger(value)) throw new Error('El monto excede el límite de la simulación.')
  return value
}

export function convert(amount: number, from: Currency, to: Currency) {
  return ratio(amount, rates[to], rates[from])
}

export function quoteExchange(amount: number, from: Currency, to: Currency) {
  const fee = ratio(amount, exchangeFeeBps, 10_000)
  return { fee, received: convert(amount - fee, from, to), rate: rates[to] / rates[from] }
}

export function money(amount: number, currency: Currency = 'USD') {
  return (
    new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(amount / 100) +
    ' ' +
    currency
  )
}
export const formatDate = (date: number) => new Date(date).toLocaleString('es-CO')
export const percent = (value: number) =>
  new Intl.NumberFormat('es-CO', { maximumFractionDigits: 2 }).format(value) + ' %'
