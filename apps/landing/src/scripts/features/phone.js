import { $, el } from '../lib/dom.js'

const MAX_BUBBLES = 5

function bubble(container, text, className) {
  const node = el('div', className ? `pb2 ${className}` : 'pb2', text)
  container.append(node)

  while (container.children.length > MAX_BUBBLES) {
    container.firstChild.remove()
  }

  return node
}

export async function initPhoneDemo() {
  const container = $('#pm')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms) =>
    reduced ? Promise.resolve() : new Promise((resolve) => setTimeout(resolve, ms))

  do {
    container.textContent = ''
    await wait(900)
    bubble(container, 'Mi mamá en Colombia necesita dinero para una cita médica', 'u')
    await wait(1500)
    bubble(
      container,
      'Qué pena, no te preocupes, lo vemos juntos. ¿Cuánto más o menos quieres enviar?',
    )
    await wait(1700)
    bubble(container, '300 soles, es para hoy', 'u')
    await wait(1500)

    const card = el('div', 'pc')
    const button = el('div', 'pbtn', 'Autorizo (simulado)')
    card.append(
      el('b', null, 'Prioridad de soporte: HIGH'),
      el('div', null, 'Total S/ 308,50 · recibe ~326.700 COP'),
      el('small', null, 'Tasa de ejemplo · llegada simulada: hasta 4 horas'),
      button,
    )
    container.append(card)

    await wait(1800)
    button.textContent = 'Autorizado ✓'

    const shipment = bubble(container, 'Tu código de seguimiento está listo. Estado: en proceso')
    const progress = el('div', 'pp')
    progress.append(el('div'))
    shipment.append(progress)

    await wait(80)
    progress.firstChild.style.width = '100%'
    await wait(2600)
    shipment.firstChild.textContent =
      'Tu código de seguimiento está listo. Estado: acreditada (simulada) ✓'
    await wait(5000)
  } while (!reduced)
}
