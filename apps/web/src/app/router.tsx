import { createBrowserRouter } from 'react-router'

import {
  AuthPage,
  DashboardPage,
  ExchangePage,
  FamiliesPage,
  FamilyPage,
  GoalsPage,
  HistoryPage,
  MoneyPage,
  P2PPage,
  PlannerPage,
  ProfilePage,
  ReceivePage,
  WalletPage,
} from '@/features/core'
import { NotFoundPage } from '@/features/not-found'

import { AppLayout } from './layouts/AppLayout'
import { RouteErrorPage } from './layouts/RouteErrorPage'

export const router = createBrowserRouter(
  [
    { path: '/login', element: <AuthPage key="login" />, errorElement: <RouteErrorPage /> },
    {
      path: '/registro',
      element: <AuthPage key="register" register />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: '/',
      element: <AppLayout />,
      errorElement: <RouteErrorPage />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'billetera', element: <WalletPage /> },
        { path: 'billetera/recargar', element: <MoneyPage key="topup" kind="topup" /> },
        { path: 'billetera/retirar', element: <MoneyPage key="withdraw" kind="withdraw" /> },
        { path: 'transferencias', element: <MoneyPage key="send" kind="send" /> },
        { path: 'recibir', element: <ReceivePage /> },
        { path: 'intercambio', element: <ExchangePage /> },
        { path: 'p2p', element: <P2PPage /> },
        { path: 'familias', element: <FamiliesPage /> },
        { path: 'familias/:familyId', element: <FamilyPage /> },
        { path: 'familias/:familyId/planificador', element: <PlannerPage /> },
        { path: 'familias/:familyId/objetivos', element: <GoalsPage /> },
        { path: 'planificador', element: <PlannerPage /> },
        { path: 'historial', element: <HistoryPage /> },
        { path: 'perfil', element: <ProfilePage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ],
  // En dev Vite usa "/"; en el build de Firebase la app vive en "/home/".
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)
