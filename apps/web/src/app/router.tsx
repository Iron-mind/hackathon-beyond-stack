import { createBrowserRouter } from 'react-router'

import { HomePage } from '@/features/home'
import { NotFoundPage } from '@/features/not-found'

import { AppLayout } from './layouts/AppLayout'
import { RouteErrorPage } from './layouts/RouteErrorPage'

export const router = createBrowserRouter(
  [
    {
      path: '/',
      element: <AppLayout />,
      errorElement: <RouteErrorPage />,
      children: [
        { index: true, element: <HomePage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  // En dev Vite usa "/"; en el build de Firebase la app vive en "/home/".
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)
