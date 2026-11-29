import { COUNTRIES, DIALECTS, LEVELS, PROVIDERS, RELATIONS, promptFor } from '../data.js'
import { $, el, money, priorityTag } from '../lib/dom.js'
import { saveState, state } from '../lib/store.js'
import { renderAll, track } from './tracking.js'

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

const panel = $('#pn')
const messages = $('#ms')
const hint = $('#hint')
const fab = $('#fab')

let session = {}

const profile = () => state.profile
const prompt = (key) => promptFor(profile().dialect, key)
const nameSuffix = () => (profile().tone === 'c' && profile().user ? `, ${profile().user}` : '')
const format = (template) => template.replace('{n}', nameSuffix()).replace('{a}', profile().agent)

function setOpen(open) {
  panel.classList.toggle('o', open)
  panel.setAttribute('aria-hidden', String(!open))
  fab.setAttribute('aria-expanded', String(open))
  hint.style.display = open ? 'none' : ''

  if (open) {
    if (!messages.children.length) {
      greet()
    }

    setTimeout(() => $('#inp').focus(), 300)
  } else {
    fab.focus()
  }
}

function say(text, className) {
  const node = el('div', `m ${className}`, text)
  messages.append(node)
  messages.scrollTop = messages.scrollHeight
  return node
}

function bot(text) {
  say(text, 'b')

  if ($('#tts').checked && 'speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = DIALECTS[profile().dialect].locale
    speechSynthesis.cancel()
    speechSynthesis.speak(utterance)
  }
}

function wide(node) {
  const wrapper = el('div', 'w')
  wrapper.append(node)
  messages.append(wrapper)
  messages.scrollTop = messages.scrollHeight
  return wrapper
}

function greet() {
  bot(`${format(prompt('greeting'))} No hago diagnósticos ni envío dinero sin tu autorización.`)
}

function classify(text) {
  if (
    /emergencia|ambulancia|infarto|no respira|inconsciente|desmay|sangr|accidente grave|convuls|cuidados intensivos/.test(
      text,
    )
  ) {
    return { category: 'Emergencia', level: 3 }
  }

  if (
    /m[eé]dic|cita|medicin|hospital|cl[ií]nica|operaci|tratamiento|urgencia|doctor|salud|pastilla|remedio/.test(
      text,
    )
  ) {
    return { category: 'Médico / salud', level: 2 }
  }

  if (/comida|alimento|mercado|v[ií]veres/.test(text)) {
    return { category: 'Alimentación', level: 2 }
  }

  if (/renta|alquiler|luz|agua|recibo|deuda|casa/.test(text)) {
    return { category: 'Vivienda', level: 1 }
  }

  if (/colegio|universidad|matr[ií]cula|estudio/.test(text)) {
    return { category: 'Educación', level: 0 }
  }

  if (/mensual|ahorro|cada mes|recurrente/.test(text)) {
    return { category: 'Apoyo programado', level: 0 }
  }

  return { category: null, level: null }
}

const calc = (provider, amount, rate) => {
  const ivakFee = Math.round(amount * 0.01 * 100) / 100

  return {
    ivakFee,
    total: amount + provider.fee + ivakFee,
    received: amount * rate * (1 - provider.spread),
    cost: (provider.fee + ivakFee + amount * provider.spread) / amount,
  }
}

function reply(text) {
  const lower = text.toLowerCase()

  for (const [code, country] of Object.entries(COUNTRIES)) {
    if (country.match.test(lower)) {
      session.country = code
    }
  }

  for (const [relation, pattern] of Object.entries(RELATIONS)) {
    if (pattern.test(lower)) {
      session.relation = relation
    }
  }

  const amount = lower.match(/(\d[\d.,]*)/)
  if (amount) {
    const rest = lower.slice(amount.index + amount[0].length, amount.index + amount[0].length + 9)
    if (!/d[ií]as|horas|a[nñ]os|semanas/.test(rest)) {
      const value = parseFloat(amount[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'))
      if (value > 0) {
        session.amount = value
      }
    }
  }

  if (/ahora|ya mismo|lo antes|cuanto antes|asap|hoy|urgente/.test(lower)) {
    session.when = 'lo antes posible'
    session.asap = 1
  } else {
    const when = lower.match(
      /ma[nñ]ana|esta semana|pr[oó]xima semana|fin de mes|el mes|\d+ d[ií]as/,
    )
    if (when) {
      session.when = when[0]
    }
  }

  const priority = classify(lower)
  if (priority.category && priority.level >= (session.level ?? -1)) {
    session.level = priority.level
    session.category = priority.category
  }

  if (priority.level === 3 && !session.escalated) {
    session.escalated = 1
    const hotline = session.country
      ? `En ${COUNTRIES[session.country].name} puedes llamar al ${COUNTRIES[session.country].emergency}.`
      : 'Llama a los servicios de emergencia locales.'

    wide(
      el(
        'div',
        'alert',
        `Si hay peligro inmediato, busca atención de emergencia ahora. ${hotline} No esperes un envío de dinero para recibir atención. No puedo evaluar la gravedad médica; si quieres, una persona del equipo puede acompañarte.`,
      ),
    )
  }

  if (session.category === 'Médico / salud' && session.asap && session.level < 3) {
    session.level = 2
  }

  if (!session.empathized && session.category && !session.escalated) {
    session.empathized = 1
    bot(format(prompt('empathy')))
  }

  if (!session.country) return bot(prompt('askCountry'))
  if (!session.amount) return bot(prompt('askAmount'))
  if (!session.when) return bot(prompt('askWhen'))
  return showOptions()
}

function showOptions() {
  const country = COUNTRIES[session.country]
  const rate = state.rates[session.country] ?? country.rate
  const wrapper = el('div', 'w')
  const header = el('div', 'mu')

  header.append(
    'Prioridad de gestión: ',
    priorityTag(LEVELS[session.level ?? 1]),
    ` · ${session.category || 'Apoyo familiar'}. Solo organiza el soporte; no es evaluación médica.`,
  )
  wrapper.append(header)

  PROVIDERS.forEach((provider) => {
    const quote = calc(provider, session.amount, rate)
    const option = el('div', 'opt')
    const info = el('div')
    const choose = el('button', 'btn-xs', 'Elegir')

    info.append(
      el('b', null, provider.name),
      el(
        'small',
        null,
        `Proveedor S/ ${money(provider.fee)} · IROVAK S/ ${money(quote.ivakFee)} · margen ${(provider.spread * 100).toFixed(1)}%`,
      ),
      el(
        'small',
        null,
        `Recibe ~${money(quote.received, 0)} ${country.currency} · llegada simulada: ${provider.eta}`,
      ),
      el('small', null, `Total S/ ${money(quote.total)}`),
    )

    choose.type = 'button'
    choose.addEventListener('click', () => confirmShipment(provider, quote))
    option.append(info, choose)
    wrapper.append(option)
  })

  messages.append(wrapper)
  messages.scrollTop = messages.scrollHeight
  bot(
    `${format(prompt('showOptions'))} Para S/ ${money(session.amount)} a ${country.name} (tasa de ejemplo: 1 PEN = ${rate} ${country.currency}). ¿Cuál prefieres?`,
  )
}

function confirmShipment(provider, quote) {
  const country = COUNTRIES[session.country]
  const box = el('div', 'opt opt--block')

  box.append(
    el('b', null, 'Confirma antes de enviar'),
    el(
      'p',
      null,
      `Envías S/ ${money(session.amount)} a tu ${session.relation || 'familiar'} en ${country.name} con ${provider.name}. Total S/ ${money(quote.total)}; recibe ~${money(quote.received, 0)} ${country.currency}. Simulación: no se cobra ni se envía dinero real.`,
    ),
  )

  const authorize = el('button', 'btn-xs', 'Autorizo (simulado)')
  const cancel = el('button', 'g btn-xs', 'Cancelar')
  const actions = el('div', 'bar')

  authorize.type = 'button'
  cancel.type = 'button'
  actions.append(authorize, cancel)

  authorize.addEventListener('click', () => {
    authorize.disabled = true
    cancel.disabled = true
    finishShipment(provider, quote)
  })

  cancel.addEventListener('click', () => {
    box.remove()
    bot(`Sin problema${nameSuffix()}, no se hizo ningún envío.`)
  })

  box.append(actions)
  wide(box)
}

function createCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const code = [...bytes].map((byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join('')
  return `IRV-${code.slice(0, 4)}-${code.slice(4)}`
}

function finishShipment(provider, quote) {
  const country = COUNTRIES[session.country]
  const code = createCode()

  state.transactions.unshift({
    code,
    to: `${session.relation || 'familiar'} en ${country.name}`,
    country: session.country,
    amount: session.amount,
    provider: provider.name,
    total: quote.total,
    received: quote.received,
    currency: country.currency,
    cost: quote.cost,
    eta: provider.minutes,
    level: LEVELS[session.level ?? 1],
    createdAt: Date.now(),
  })
  saveState()
  session = {}

  bot(
    `${format(prompt('confirm'))}${nameSuffix()}. Tu autorización quedó registrada. Este es tu código de seguimiento:`,
  )

  const box = el('div', 'opt')
  const copy = el('button', 'btn-xs', 'Copiar')
  const view = el('button', 'g btn-xs', 'Ver en vivo')
  const actions = el('div', 'bar')

  copy.type = 'button'
  view.type = 'button'

  copy.addEventListener('click', () => {
    navigator.clipboard
      ?.writeText(code)
      .then(() => {
        copy.textContent = 'Copiado ✓'
      })
      .catch(() => {
        copy.textContent = code
      })
  })

  view.addEventListener('click', () => {
    setOpen(false)
    $('#ci').value = code
    track(code)
    location.hash = 'seguimiento'
  })

  actions.append(copy, view)
  box.append(el('span', 'code', code), actions)
  wide(box)
  renderAll(code)
}

function submit() {
  const value = $('#inp').value.trim()
  if (!value) return

  $('#inp').value = ''
  say(value, 'u')
  reply(value)
}

function initSettings() {
  $('#sd').value = profile().dialect
  $('#st').value = profile().tone
  $('#sa').value = profile().agent
  $('#su').value = profile().user
  $('#an').textContent = profile().agent

  ;[
    ['sd', 'dialect'],
    ['st', 'tone'],
    ['sa', 'agent'],
    ['su', 'user'],
  ].forEach(([id, key]) => {
    const input = $(`#${id}`)

    input.addEventListener('change', () => {
      state.profile[key] = input.value.trim() || (key === 'agent' ? 'Kira' : '')

      if (key === 'agent') {
        $('#an').textContent = profile().agent
      }

      saveState()

      if (key === 'dialect' || key === 'tone') {
        const tone = profile().tone === 'c' ? ', cercano.' : ', formal y cortés.'
        bot(
          `${format(prompt('confirm'))}${nameSuffix()}. Ahora te hablo en estilo ${DIALECTS[profile().dialect].name.toLowerCase()}${tone}`,
        )
      }
    })
  })

  const rates = $('#sr')
  rates.append('Tasas de ejemplo (no reales): ')

  Object.entries(COUNTRIES).forEach(([code, country]) => {
    const input = el('input', 'rate-input')
    input.type = 'number'
    input.step = 'any'
    input.min = '0'
    input.value = state.rates[code]
    input.title = `1 PEN en ${country.currency}`
    input.setAttribute('aria-label', `Tasa de ejemplo: 1 PEN en ${country.currency}`)

    input.addEventListener('change', () => {
      const value = parseFloat(input.value)

      if (value > 0) {
        state.rates[code] = value
        saveState()
      } else {
        input.value = state.rates[code]
      }
    })

    rates.append(`${country.currency} `, input)
  })
}

function initVoice() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const mic = $('#mic')

  if (!Recognition) {
    mic.disabled = true
    mic.title = 'Tu navegador no soporta voz'
    return
  }

  const recognition = new Recognition()
  recognition.interimResults = false

  recognition.addEventListener('result', (event) => {
    $('#inp').value = event.results[0][0].transcript
    submit()
  })

  recognition.addEventListener('end', () => mic.classList.remove('on'))

  recognition.addEventListener('error', () => {
    mic.classList.remove('on')
    bot('No pude captar el audio. Revisa el permiso del micrófono o escríbeme.')
  })

  mic.addEventListener('click', () => {
    try {
      speechSynthesis.cancel()
      recognition.lang = DIALECTS[profile().dialect].locale
      recognition.start()
      mic.classList.add('on')
    } catch {
      /* el reconocimiento ya estaba activo */
    }
  })
}

export function initAssistant() {
  initSettings()
  initVoice()

  $('#snd').addEventListener('click', submit)

  $('#inp').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      submit()
    }
  })

  $('#cx').addEventListener('click', () => setOpen(false))
  $('#gb').addEventListener('click', () => $('#set').classList.toggle('o'))
  fab.addEventListener('click', () => setOpen(!panel.classList.contains('o')))

  document.querySelectorAll('.op').forEach((button) => {
    button.addEventListener('click', () => setOpen(true))
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel.classList.contains('o')) {
      setOpen(false)
    }
  })

  $('#hu').addEventListener('click', () => {
    bot(
      `Anotado${nameSuffix()}. En producción, una persona del equipo de soporte te contactaría. En este prototipo no hay agente humano conectado.`,
    )
  })

  $('#rs').addEventListener('click', () => {
    session = {}
    messages.textContent = ''
    greet()
  })

  window.addEventListener('irovak:delivered', (event) => {
    if (!panel.classList.contains('o')) return

    bot(
      `¡Buenas noticias${nameSuffix()}! El envío ${event.detail.code} figura como acreditado en la simulación. ¿Te ayudo con algo más?`,
    )
  })
}
