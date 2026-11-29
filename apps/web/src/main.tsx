import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import '@plata/design-tokens/tokens.css'
import '@/shared/styles/globals.css'

import { router } from '@/app/router'

const container = document.getElementById('root')

if (!container) {
  throw new Error('No se encontró el contenedor #root')
}

createRoot(container).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
