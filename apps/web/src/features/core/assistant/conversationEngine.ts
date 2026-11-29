import type { ConversationMessage, IrovakConversationState } from './conversation'

export type IrovaCkAction = { kind: 'navigate'; path: string }

export function getContextualReply(
  text: string,
  state: IrovakConversationState,
  profile: import('./voiceProfile').VoiceProfile,
) {
  const lower = text.toLower()
  let reply = ''

  if (/family|familia|mom|mother|dad|father|mamá|papá|madre|padre|herman/.test(lower)) {
    if (/mamá|mother|mom/.test(lower)) state.relation = 'mother'
    if (/papá|father|dad/.test(lower)) state.relation = 'father'
  }

  if (!state.destinationCountry) {
    const countries: Record<string, string> = {
      colombia: 'CO', argentina: 'AR', chile: 'CL', méxico: 'MX', mexico: 'MX',
      peru: 'PE', perú: 'PE', brasil: 'BR', bolivia: 'BO', venezuela: 'VE',
      uruguay: 'UY', paraguay: 'PY', costa rica: 'CR', panamá: 'PA', panama: 'PA',
    }
    for (const [name, code] of Object.entries(countries)) if (lower.includes(name)) state.destinationCountry = code
  }

  if (!state.reason) {
    if (/comida|food|grocer/.test(lower)) state.reason = 'food'
    else if (/médic|medic|health|salud|doctor|hospital/.test(lower)) state.reason = 'health'
    else if (/renta|alquiler|rent|vivienda|home/.test(lower)) state.reason = 'housing'
    else if (/colegio|school|education|universidad/.test(lower)) state.reason = 'education'
  }

  const amount = lower.match(/(?:\d+[.,]?\d*)/)
  if (amount) state.amount = Number(amount[0].replace(',', '.'))

  if (/urgente|urgent|hoy|today|ahora|asap/.test(lower)) state.urgent = true

  if (profile.language === 'en') {
    if (!state.destinationCountry) reply = 'What country would the support go to?'
    else if (!state.reason) reply = 'What is the support for: food, housing, health, education, or something else?'
    else if (!state.amount) reply = 'About how much would you like to send?'
    else reply = `I understand. You want to support ${state.relation ?? 'a family member'} in ${state.destinationCountry} for ${state.reason}, with an approximate amount of ${state.amount}. This is a simulation, so no money will move without your explicit confirmation.`
  } else {
    if (!state.destinationCountry) reply = '¿A qué país quieren enviar el apoyo?'
    else if (!state.reason) reply = '¿Para qué necesitan el apoyo: alimentación, vivienda, salud, educación u otra cosa?'
    else if (!state.amount) reply = '¿Qué monto aproximado quieren enviar?'
    else reply = `Entiendo. Quieren apoyar a ${state.relation === 'mother' ? 'su mamá' : state.relation === 'father' ? 'su papá' : 'su familiar'} en ${state.destinationCountry} para ${state.reason}, con un monto aproximado de ${state.amount}. Esto es una simulación: no se mueve dinero sin tu autorización explícita.`
  }

  return { reply, state }
}

export function toDisplayMessages(messages: ConversationMessage[]) {
  return messages
}
