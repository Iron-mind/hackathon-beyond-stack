const header = document.querySelector('.site-header')
const toggle = document.querySelector('.nav-toggle')
const nav = document.querySelector('#site-nav')

if (header && toggle && nav) {
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true'

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú')
    header.classList.toggle('nav-open', open)
  }

  toggle.addEventListener('click', () => {
    setOpen(!isOpen())
  })

  nav.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      setOpen(false)
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false)
      toggle.focus()
    }
  })
}

const year = document.querySelector('[data-current-year]')

if (year) {
  year.textContent = String(new Date().getFullYear())
}
