import { links } from '@/shared/config/links'
import { ButtonLink } from '@/shared/ui'

import './HomePage.css'

const capabilities = [
  {
    title: 'Cotización',
    description: 'Comparar costo, tiempo y condiciones antes de confirmar una operación.',
  },
  {
    title: 'Confirmación',
    description: 'Revisar un resumen claro y aceptar las condiciones del envío.',
  },
  {
    title: 'Seguimiento',
    description: 'Ver el estado de cada paso y las evidencias asociadas.',
  },
  {
    title: 'Trazabilidad',
    description: 'Registrar eventos verificables sin exponer datos sensibles.',
  },
]

export function HomePage() {
  return (
    <div className="home">
      <section className="home__hero">
        <p className="home__eyebrow">Scaffold · Hackathon Beyond Stack</p>
        <h1>La base está lista para construir el flujo principal</h1>
        <p className="home__lead">
          Esta plataforma reemplazará el panel de ejemplo. Antes de agregar pantallas, define en el
          README el caso de uso, el usuario y el alcance del prototipo.
        </p>
        <div className="home__actions">
          <ButtonLink href={links.challenge} target="_blank" rel="noreferrer">
            Ver el reto
          </ButtonLink>
          <ButtonLink href={links.landing} variant="secondary">
            Ir a la landing
          </ButtonLink>
        </div>
      </section>

      <section className="home__section" aria-labelledby="capacidades">
        <h2 id="capacidades">Capacidades por definir</h2>
        <p className="home__section-lead">
          Cada tarjeta se convierte en una feature dentro de <code>src/features</code> cuando el
          equipo priorice el alcance.
        </p>
        <ul className="home__grid">
          {capabilities.map((capability) => (
            <li className="panel" key={capability.title}>
              <span className="panel__badge">Exploración</span>
              <h3>{capability.title}</h3>
              <p>{capability.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel home__next" aria-labelledby="siguiente-paso">
        <h2 id="siguiente-paso">Siguiente paso</h2>
        <ol className="home__steps">
          <li>Definir el problema, el usuario y el resultado esperado.</li>
          <li>Elegir un único caso de uso demostrable de extremo a extremo.</li>
          <li>Implementar el flujo dentro de una nueva feature y registrar la ruta.</li>
        </ol>
      </section>
    </div>
  )
}
