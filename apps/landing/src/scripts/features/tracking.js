import { TRACKING_STEPS } from '../data.js'
import { $, el, money, priorityTag } from '../lib/dom.js'
import { saveState, state } from '../lib/store.js'

let current = null

export const shipmentStage = (shipment) =>
  TRACKING_STEPS.filter((step) => Date.now() - shipment.createdAt >= step.seconds * 1000).length - 1

function renderHistory() {
  const container = $('#hs')
  container.textContent = ''

  state.transactions.slice(0, 5).forEach((shipment) => {
    const button = el('button', 'g btn-xs', shipment.code)
    button.type = 'button'
    button.addEventListener('click', () => {
      $('#ci').value = shipment.code
      track(shipment.code)
    })
    container.append(button)
  })
}

function renderMetrics() {
  const delivered = state.transactions.filter((shipment) => shipmentStage(shipment) === 3)

  $('#k1').textContent = new Set(delivered.map((shipment) => shipment.to)).size
  $('#k2').textContent = delivered.length
  $('#k3').textContent = delivered.length
    ? `${((delivered.reduce((total, shipment) => total + shipment.cost, 0) / delivered.length) * 100).toFixed(1)}%`
    : '—'
  $('#k4').textContent = delivered.length
    ? `${Math.round(delivered.reduce((total, shipment) => total + shipment.eta, 0) / delivered.length / 6) / 10} h`
    : '—'
}

function renderTracking() {
  const container = $('#tk')
  const shipment = state.transactions.find((item) => item.code === current)

  if (!shipment) {
    return
  }

  const stage = shipmentStage(shipment)
  container.textContent = ''

  const header = el('div', 'bar bar--between')
  header.append(el('span', 'code', shipment.code), priorityTag(shipment.level))

  container.append(
    header,
    el(
      'p',
      'mu',
      `Envío a ${shipment.to} · S/ ${money(shipment.amount)} → ~${money(shipment.received, 0)} ${shipment.currency} · ${shipment.provider} · SIMULADO`,
    ),
  )

  const progress = el('div', 'pb')
  const fill = el('div')
  fill.style.width = `${((stage + 1) / TRACKING_STEPS.length) * 100}%`
  progress.append(fill)
  container.append(progress)

  const list = el('ul', 'tl')
  TRACKING_STEPS.forEach((step, index) => {
    const reached = index <= stage
    const item = el('li', index < stage || stage === 3 ? 'd' : index === stage ? 'a' : '')
    const icon = el('i', null, reached && (index < stage || stage === 3) ? '✓' : '')
    const body = el('div')

    body.append(
      el('div', null, step.label),
      el(
        'small',
        'mu',
        reached
          ? new Date(shipment.createdAt + step.seconds * 1000).toLocaleTimeString()
          : 'pendiente',
      ),
    )
    item.append(icon, body)
    list.append(item)
  })

  container.append(list)

  if (stage === 3 && !shipment.ok) {
    shipment.ok = 1
    saveState()
    renderMetrics()
    window.dispatchEvent(new CustomEvent('irovak:delivered', { detail: shipment }))
  }
}

export function track(rawCode) {
  const code = rawCode.trim().toUpperCase()
  const shipment = state.transactions.find((item) => item.code === code)

  if (!shipment) {
    $('#cm').textContent = code
      ? 'No encontré ese código en esta demo. Revisa que esté completo.'
      : ''
    return null
  }

  current = shipment.code
  $('#cm').textContent = ''
  renderTracking()
  return shipment
}

export function renderAll(code) {
  if (code) {
    current = code
  }

  renderHistory()
  renderMetrics()
  renderTracking()
}

export function initTracking() {
  $('#cb').addEventListener('click', () => track($('#ci').value))

  $('#ci').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      track($('#ci').value)
    }
  })

  setInterval(() => {
    renderTracking()
    renderMetrics()
  }, 1000)

  renderAll()
}
