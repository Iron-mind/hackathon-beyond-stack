import { countries, detectCountry } from '../currencies'
import type { Country } from '../currencies'
import { createUser, initializeAccount } from '../demoData'
import type { DemoState, User } from '../models'

const emailFormat = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*$/
export const normalizeEmail = (email: string) => email.trim().toLowerCase()
export const userByEmail = (state: DemoState, input: string) =>
  Object.values(state.users).find((user) => user.email === normalizeEmail(input))

export function validatedEmail(input: string) {
  const email = normalizeEmail(input)
  if (!emailFormat.test(email) || email.length > 254)
    throw new Error('Introduce un correo electrónico válido.')
  return email
}

export function requiredName(input: string) {
  const name = input.trim()
  if (!name || name.length > 100) throw new Error('Introduce un nombre de hasta 100 caracteres.')
  return name
}

export function login(
  state: DemoState,
  input: string,
  password: string,
  now: number,
  registration?: { name: string; confirmation: string },
) {
  const email = validatedEmail(input)
  if (!password.length) throw new Error('Introduce una contraseña ficticia.')
  let user = userByEmail(state, email)
  if (registration) {
    if (user) throw new Error('Ya existe una cuenta con ese correo.')
    if (password !== registration.confirmation) throw new Error('Las contraseñas deben coincidir.')
  }
  if (!user) {
    const country = detectCountry()
    user = createUser(
      state,
      email,
      registration ? requiredName(registration.name) : email.split('@')[0],
      country,
      now,
    )
    initializeAccount(state, user, now)
  } else if (!user.country) {
    user.country = detectCountry()
  }
  state.session = { userId: user.id, createdAt: now }
}

export function getRecipient(state: DemoState, input: string, now: number) {
  const id = input.trim()
  const existing = Object.hasOwn(state.users, id) ? state.users[id] : userByEmail(state, id)
  if (existing) return existing
  if (!id.includes('@'))
    throw new Error('No encontramos ese identificador. Compruébalo o introduce un correo válido.')
  const email = validatedEmail(id)
  return createUser(state, email, email.split('@')[0], null, now)
}

export function updateProfile(
  state: DemoState,
  user: User,
  input: { name: string; email: string; country: Country },
  now: number,
) {
  const name = requiredName(input.name)
  const email = validatedEmail(input.email)
  const match = userByEmail(state, email)
  if (match && match.id !== user.id) throw new Error('Ese correo pertenece a otra cuenta.')
  if (!Object.hasOwn(countries, input.country)) throw new Error('Selecciona un país.')
  Object.assign(user, { name, email, country: input.country, updatedAt: now })
}

export const localCurrency = (user: User) => countries[user.country ?? 'XX']?.[1] ?? 'USD'

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase()
}

export function switchAccount(state: DemoState, id: string, now: number) {
  if (!Object.hasOwn(state.users, id)) throw new Error('La cuenta ya no está disponible.')
  state.users[id].country ??= detectCountry()
  state.session = { userId: id, createdAt: now }
}
