import { $ } from './lib/dom.js'
import { initAssistant } from './features/assistant.js'
import { initBrandKit } from './features/brand.js'
import { initMap } from './features/map.js'
import { initPhoneDemo } from './features/phone.js'
import { initTracking } from './features/tracking.js'

if (import.meta.env.DEV) {
  const loginUrl = new URL('/login', window.location.href)
  loginUrl.port = '5173'
  $('#landing-login').href = loginUrl.href
}

function initThemeToggle() {
  $('#th').addEventListener('click', () => {
    const root = document.documentElement
    const isDark = root.dataset.theme
      ? root.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches

    root.dataset.theme = isDark ? 'light' : 'dark'
  })
}

function initScrollButtons() {
  document.querySelectorAll('[data-scroll-to]').forEach((button) => {
    button.addEventListener('click', () => {
      window.location.hash = button.dataset.scrollTo
    })
  })
}

function initReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in')
        }
      })
    },
    { threshold: 0.15 },
  )

  document.querySelectorAll('.rv').forEach((element) => observer.observe(element))
}

initThemeToggle()
initScrollButtons()
initReveal()
initMap()
initBrandKit()
void initPhoneDemo()
initAssistant()
initTracking()

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document
    .querySelectorAll('animateMotion, animate, animateTransform')
    .forEach((node) => node.remove())
}
