import { getRecipient } from '../access/accounts'
import { quoteExchange, ratio, units } from '../currencies'
import type { Currency } from '../currencies'
import { adjustWallet, record } from '../ledger'
import type { DemoState } from '../models'
import { offers } from './offers'

export type WalletCommand =
  | { kind: 'topup' | 'withdraw'; currency: Currency; input: string }
  | { kind: 'send'; currency: Currency; input: string; recipient: string }
  | { kind: 'exchange'; currency: Currency; input: string; destination: Currency }
  | { kind: 'p2p'; offerId: string; input: string }

export function executeWallet(
  state: DemoState,
  userId: string,
  command: WalletCommand,
  now: number,
  id: string,
) {
  const amount = units(command.input)
  if (state.transactions.some((item) => item.id === id)) return

  switch (command.kind) {
    case 'topup':
    case 'withdraw': {
      const isTopup = command.kind === 'topup'
      adjustWallet(state, userId, command.currency, isTopup ? amount : -amount, now)
      record(
        state,
        {
          ownerId: userId,
          type: command.kind,
          amount,
          currency: command.currency,
          ...(isTopup ? { destinationId: userId } : { sourceId: userId }),
        },
        now,
        id,
      )
      break
    }
    case 'send': {
      const recipient = getRecipient(state, command.recipient, now)
      if (recipient.id === userId) throw new Error('Selecciona una cuenta distinta a la tuya.')
      adjustWallet(state, userId, command.currency, -amount, now)
      adjustWallet(state, recipient.id, command.currency, amount, now)
      const receiveId = crypto.randomUUID()
      const details = {
        amount,
        currency: command.currency,
        sourceId: userId,
        destinationId: recipient.id,
      }
      record(state, { ...details, ownerId: userId, type: 'send', relatedId: receiveId }, now, id)
      record(
        state,
        { ...details, ownerId: recipient.id, type: 'receive', relatedId: id },
        now,
        receiveId,
      )
      break
    }
    case 'exchange': {
      if (command.currency === command.destination)
        throw new Error('Selecciona dos monedas diferentes.')
      const quote = quoteExchange(amount, command.currency, command.destination)
      if (!quote.received) throw new Error('El monto es demasiado pequeño para convertirlo.')
      adjustWallet(state, userId, command.currency, -amount, now)
      adjustWallet(state, userId, command.destination, quote.received, now)
      record(
        state,
        {
          ownerId: userId,
          sourceId: userId,
          destinationId: userId,
          type: 'exchange',
          amount,
          currency: command.currency,
          destinationAmount: quote.received,
          destinationCurrency: command.destination,
          rate: quote.rate,
          fee: quote.fee,
        },
        now,
        id,
      )
      break
    }
    case 'p2p': {
      const offer = offers.find((item) => item.id === command.offerId)
      if (!offer) throw new Error('La oferta ya no está disponible.')
      const used = state.offerUsage[offer.id] ?? 0
      if (amount < offer.min || amount > offer.max || used + amount > offer.stock) {
        throw new Error('La cantidad debe respetar los límites y la disponibilidad de la oferta.')
      }
      const buying = offer.type === 'buy'
      const cost = ratio(amount, offer.price, 100)
      const debit = buying ? cost : amount
      const credit = buying ? amount : cost
      const from = buying ? offer.fiat : offer.asset
      const to = buying ? offer.asset : offer.fiat
      adjustWallet(state, userId, from, -debit, now)
      adjustWallet(state, userId, to, credit, now)
      state.offerUsage[offer.id] = used + amount
      record(
        state,
        {
          ownerId: userId,
          sourceId: userId,
          destinationId: userId,
          type: offer.type,
          amount: debit,
          currency: from,
          destinationAmount: credit,
          destinationCurrency: to,
          rate: buying ? 100 / offer.price : offer.price / 100,
          fee: 0,
          note: offer.merchant,
        },
        now,
        id,
      )
      break
    }
  }
}
