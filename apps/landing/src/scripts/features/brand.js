import { $ } from '../lib/dom.js'

const SYMBOLS = [
  ['link', 'Conexión'],
  ['care', 'Cuidado'],
  ['shield', 'Confianza'],
  ['ai', 'IA'],
  ['live', 'En vivo'],
]

export function initBrandKit() {
  $('#sy').innerHTML = SYMBOLS.map(
    ([id, label]) =>
      `<div><svg viewBox="0 0 48 48"><use href="#i-${id}"/></svg><span>${label}</span></div>`,
  ).join('')
}
