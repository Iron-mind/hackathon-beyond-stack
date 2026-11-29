import { useEffect, useRef } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router'

import { AccountMenu, activeUser, CountryPrompt, useDemo, useMoneySounds } from '@/features/core'

import './AppLayout.css'

const navigation = [
  { path: '/', label: 'Inicio', icon: '⌂', mobile: 'Inicio' },
  { path: '/billetera', label: 'Billetera', icon: '▤', mobile: 'Billetera' },
  { path: '/transferencias', label: 'Transferencias', icon: '↗' },
  { path: '/intercambio', label: 'Intercambio', icon: '⇄' },
  { path: '/p2p', label: 'P2P', icon: '↔' },
  { path: '/familias', label: 'Familias', icon: '♧', mobile: 'Familias' },
  { path: '/planificador', label: 'Planificador financiero', icon: '▥', mobile: 'Planificador' },
  { path: '/historial', label: 'Historial', icon: '◷' },
  { path: '/perfil', label: 'Perfil', icon: '◎' },
]

export function AppLayout() {
  const { state, warning, loading } = useDemo()
  const user = activeUser(state)
  useMoneySounds(state, user?.id)
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const more = useRef<HTMLDetailsElement>(null)
  const lastPath = useRef(pathname)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    if (more.current) more.current.open = false
    if (!document.querySelector('dialog[open]')) main.current?.focus()
    window.scrollTo(0, 0)
  }, [pathname])

  if (loading)
    return (
      <p className="core-loading" role="status">
        Cargando Irovak…
      </p>
    )
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="shell core">
      <a className="shell__skip core-link" href="#contenido">
        Saltar al contenido
      </a>
      <aside className="shell__sidebar">
        <NavLink to="/" end className="core-brand">
          IROVAK<span>Family Care AI</span>
        </NavLink>
        <nav className="shell__nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}>
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="core-demo">
          <span></span> Dinero ficticio
        </p>
      </aside>
      <div className="shell__body">
        <header className="shell__header">
          <div className="shell__bar">
            <NavLink className="core-brand shell__mobile-brand" to="/" end>
              IROVAK<span>Family Care AI</span>
            </NavLink>
            <p className="core-demo">
              <span></span> Demostración · Dinero ficticio
            </p>
            <AccountMenu state={state} user={user} />
          </div>
        </header>
        <main id="contenido" className="shell__main core-stack" ref={main} tabIndex={-1}>
          {warning && (
            <p className="core-toast core-toast--error" role="alert">
              {warning}
            </p>
          )}
          <Outlet key={user.id} />
        </main>
      </div>
      <nav className="shell__bottom" aria-label="Navegación móvil">
        {navigation
          .filter((item) => item.mobile)
          .map((item) => (
            <NavLink key={item.path} to={item.path} end={item.path === '/'}>
              <span aria-hidden="true">{item.icon}</span>
              {item.mobile}
            </NavLink>
          ))}
        <details ref={more} className="shell__more">
          <summary aria-label="Más">
            <span aria-hidden="true">···</span>Más
          </summary>
          <div className="shell__more-menu">
            {navigation
              .filter((item) => !item.mobile)
              .map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    if (more.current) more.current.open = false
                  }}
                >
                  {item.label}
                </NavLink>
              ))}
          </div>
        </details>
      </nav>
      {!user.country && <CountryPrompt key={user.id} user={user} />}
    </div>
  )
}
