import { isRouteErrorResponse, useRouteError } from 'react-router'

import { Button, ButtonLink } from '@/shared/ui'

import './RouteErrorPage.css'

export function RouteErrorPage() {
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : 500
  const message = isRouteErrorResponse(error)
    ? error.statusText || 'La ruta solicitada no está disponible.'
    : 'Ocurrió un error inesperado.'

  return (
    <div className="route-error">
      <p className="route-error__code">{status}</p>
      <h1>No pudimos mostrar esta vista</h1>
      <p className="route-error__message">{message}</p>
      <div className="route-error__actions">
        <Button onClick={() => window.location.reload()}>Recargar</Button>
        <ButtonLink variant="secondary" href={import.meta.env.BASE_URL}>
          Volver al inicio
        </ButtonLink>
      </div>
    </div>
  )
}
