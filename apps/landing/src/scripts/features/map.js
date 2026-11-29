import { $ } from '../lib/dom.js'

const CORRIDOR_LABELS = [
  'Lima → Bogotá',
  'Lima → Buenos Aires',
  'Lima → Santiago',
  'Lima → São Paulo',
  'Lima → Ciudad de México',
]

const SOUTH_AMERICA = [
  -77.4, 8.6, -76, 9.4, -75.5, 10.8, -72.5, 11.8, -71.3, 12.4, -70, 11.5, -68, 10.6, -64, 10.6,
  -61.5, 10.7, -60, 8.5, -57, 6, -54, 5.8, -51.5, 4.2, -50, 1.5, -50.5, 0, -48, -1, -44, -2.5, -40,
  -2.8, -37, -5, -35, -6.5, -34.9, -8, -36, -10.5, -38.5, -13, -39, -17, -40, -20.5, -42, -23, -45,
  -23.8, -48.5, -26, -48.7, -28.5, -51, -31, -53.5, -34, -55, -35, -57, -36.5, -58, -38.5, -62, -39,
  -63.5, -41, -65, -42, -65, -45, -67.5, -46.5, -66, -48, -68.5, -50.5, -69, -52.5, -68, -54, -72,
  -53.5, -74.5, -51, -75.5, -47, -73.7, -43, -73.6, -37, -71.6, -32, -71.5, -28, -70.3, -23, -70.2,
  -18.4, -71.5, -17.3, -75, -15.5, -76.3, -13.5, -77.8, -10, -79.5, -7.5, -81.2, -5.8, -81, -4, -80,
  -2.5, -80.9, -1, -80, 0.5, -78.8, 1.8, -77.4, 4, -77.3, 6.5,
]

const CENTRAL_AMERICA = [
  -77.4, 8.6, -79.5, 9.5, -82, 9, -83.5, 10.5, -83.7, 11, -83.3, 15, -85, 16, -88, 15.8, -88.3, 18,
  -87, 21.2, -90.4, 21, -90.5, 19.5, -92, 18.5, -94.5, 18.2, -96.5, 19, -97.5, 22, -97.4, 25.5,
  -99.5, 27.5, -101.5, 29.8, -104.5, 29.7, -106.5, 31.7, -108.2, 31.3, -111, 31.3, -114.8, 31.7,
  -113, 31, -112.2, 29.3, -110.6, 27.8, -109.5, 26, -108.5, 25, -107, 23.5, -105.5, 21.5, -105.3,
  20, -103.5, 18.5, -101, 17.2, -98, 16, -95, 16, -93.5, 15.8, -92.2, 14.5, -90, 13.8, -88, 13.2,
  -87.5, 13, -86, 11.2, -85.7, 10, -84.6, 9.5, -83.2, 8.5, -82.2, 8.2, -80.5, 7.4, -79, 8.4, -78,
  8.2,
]

const BAJA_CALIFORNIA = [
  -114.8, 32.4, -114.7, 31.5, -113.2, 29.6, -112.2, 27.5, -111, 25.5, -109.6, 23, -110.4, 23.2,
  -112.2, 24.8, -114, 27, -115.5, 29.5, -116.7, 31.7, -117.1, 32.5,
]

const CITIES = [
  ['Lima', -77, -12, 'end'],
  ['Bogotá', -74.1, 4.7],
  ['Ciudad de México', -99.1, 19.4],
  ['Santiago', -70.7, -33.4, 'end'],
  ['Buenos Aires', -58.4, -34.6],
  ['São Paulo', -46.6, -23.5],
]

const projectX = (longitude) => (longitude + 118) * 6.3
const projectY = (latitude) => (33 - latitude) * 6.3

function toPath(coordinates) {
  let path = ''

  for (let index = 0; index < coordinates.length; index += 2) {
    path += `${index ? 'L' : 'M'}${projectX(coordinates[index]).toFixed(1)} ${projectY(coordinates[index + 1]).toFixed(1)}`
  }

  return `${path}Z`
}

function renderMarquee() {
  const container = $('#mq')
  const items = CORRIDOR_LABELS.map((label) => `<span>${label} · sandbox</span>`).join('')
  const duplicate = CORRIDOR_LABELS.map(
    (label) => `<span aria-hidden="true">${label} · sandbox</span>`,
  ).join('')

  container.innerHTML = items + duplicate
}

function renderMap() {
  const landPath = [SOUTH_AMERICA, CENTRAL_AMERICA, BAJA_CALIFORNIA].map(toPath).join('')

  let markup = `<defs><pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.5" fill="#22BCA8"/></pattern><clipPath id="land"><path d="${landPath}"/></clipPath></defs>`

  ;[-105, -90, -75, -60, -45].forEach((longitude) => {
    markup += `<path class="gr" d="M${projectX(longitude)} 0V580"/>`
  })

  ;[15, 0, -15, -30, -45].forEach((latitude) => {
    markup += `<path class="gr" d="M0 ${projectY(latitude)}H540"${latitude ? '' : ' stroke-dasharray="5 5"'}/>`
  })

  markup += `<text class="mt" x="8" y="${projectY(0) - 6}">0° ECUADOR</text><rect width="540" height="580" fill="url(#dots)" clip-path="url(#land)" opacity=".85"/><path class="ol" d="${landPath}"/><text class="mt" x="14" y="562">CORREDORES EN SANDBOX</text>`

  const cities = CITIES.map(([name, longitude, latitude, anchor]) => [
    name,
    projectX(longitude),
    projectY(latitude),
    anchor || 'start',
  ])
  const origin = cities[0]

  cities.slice(1).forEach((city, index) => {
    const dx = city[1] - origin[1]
    const dy = city[2] - origin[2]
    const distance = Math.hypot(dx, dy)
    const path = `M${origin[1].toFixed(1)} ${origin[2].toFixed(1)}Q${((origin[1] + city[1]) / 2).toFixed(1)} ${((origin[2] + city[2]) / 2 - distance * 0.3).toFixed(1)} ${city[1].toFixed(1)} ${city[2].toFixed(1)}`

    markup += `<path d="${path}" fill="none" stroke="#8A68FF" stroke-width="2" stroke-dasharray="5 7" opacity=".8"><animate attributeName="stroke-dashoffset" from="0" to="-48" dur="2.4s" repeatCount="indefinite"/></path><circle r="4.5" fill="#16D8C1"><animateMotion dur="${3 + index * 0.6}s" begin="${index * 0.5}s" repeatCount="indefinite" path="${path}"/></circle>`
  })

  cities.forEach((city, index) => {
    const radius = index ? 6 : 10
    const anchor = city[3]

    markup += `<circle cx="${city[1]}" cy="${city[2]}" r="${radius}" fill="${index ? '#22BCA8' : '#16D8C1'}"/><circle cx="${city[1]}" cy="${city[2]}" r="${radius}" fill="none" stroke="#16D8C1"><animate attributeName="r" from="${radius}" to="${radius * 3}" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" dur="2.6s" repeatCount="indefinite"/></circle><text class="ct" x="${anchor === 'end' ? city[1] - 14 : city[1] + 14}" y="${city[2] + 5}" text-anchor="${anchor}">${city[0]}</text>`
  })

  $('#mp').innerHTML = markup
}

export function initMap() {
  renderMarquee()
  renderMap()
}
