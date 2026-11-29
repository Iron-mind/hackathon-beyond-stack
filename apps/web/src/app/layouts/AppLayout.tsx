import { NavLink, Outlet } from 'react-router'

import './AppLayout.css'

export function AppLayout() {
  return (
    <div className="shell">
      <header className="shell__header">
        <div className="shell__bar">
          <NavLink to="/" className="shell__brand">
            <span className="shell__mark" aria-hidden="true">
              PSF
            </span>
            Plata sin fronteras
          </NavLink>

          <nav className="shell__nav" aria-label="Navegación principal">
            <NavLink to="/" end className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
              Inicio
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="shell__main">
        <Outlet />
      </main>

      <footer className="shell__footer">
        <p>Prototipo de demostración. Usa datos ficticios y no mueve dinero real.</p>
      </footer>
    </div>
  )
}
