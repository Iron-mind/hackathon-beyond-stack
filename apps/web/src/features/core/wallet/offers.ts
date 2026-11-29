import { fiatCurrencies, rates } from '../currencies'
import type { Currency } from '../currencies'

export type Trade = 'buy' | 'sell'
export type Stablecoin = 'USDC' | 'USDT'
export interface Offer {
  id: string
  merchant: string
  type: Trade
  asset: Stablecoin
  fiat: Currency
  price: number
  min: number
  max: number
  stock: number
  completion: number
  method: string
}
export const offers: Offer[] = fiatCurrencies.flatMap((fiat) =>
  (['USDC', 'USDT'] as const).flatMap((asset) =>
    (['buy', 'sell'] as const).flatMap((type) =>
      ['Horizonte Demo', 'Puente Digital Demo'].map((merchant, index) => ({
        id: [fiat, asset, type, index].join('-'),
        merchant,
        type,
        asset,
        fiat,
        price: index === 0 ? rates[fiat] : Math.round(rates[fiat] * (type === 'buy' ? 1.02 : 0.98)),
        min: 500,
        max: 50_000,
        stock: index === 0 ? 150_000 : 80_000,
        completion: index === 0 ? 99 : 97,
        method: index === 0 ? 'Transferencia simulada' : 'Billetera simulada',
      })),
    ),
  ),
)
