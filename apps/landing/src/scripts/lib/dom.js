export const $ = (selector) => document.querySelector(selector)

export function el(tag, className, text) {
  const node = document.createElement(tag)

  if (className) {
    node.className = className
  }

  if (text != null) {
    node.textContent = text
  }

  return node
}

export const money = (value, digits = 2) =>
  value.toLocaleString('es-PE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

export const priorityTag = (level) => el('span', `tag ${level}`, level)
