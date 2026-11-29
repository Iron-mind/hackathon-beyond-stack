import { Link } from 'react-router'

import './NotFoundPage.css'

export function NotFoundPage() {
  return (
    <div className="not-found">
      <p className="not-found__code">404</p>
      <h1>Esta página no existe</h1>
      <p className="not-found__message">Revisa la dirección o vuelve al inicio de la plataforma.</p>
      <Link className="not-found__link" to="/">
        Volver al inicio
      </Link>
    </div>
  )
}
