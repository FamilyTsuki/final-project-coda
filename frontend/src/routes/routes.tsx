import { Navigate, createBrowserRouter } from 'react-router'
import { Home } from '../pages/Home.tsx'
import { PageLayout } from '../components/layout/PageLayout.tsx'
import { HeaderLayout } from '../components/layout/HeaderLayout.tsx'
import { AdminLayout } from '../components/layout/AdminLayout.tsx'
import { RequireAuth } from '../components/guards/RequireAuth.tsx'
import { RouteError } from '../pages/RouteError.tsx'
import { panierAction } from './panierAction.ts'
import {
  Login,
  Register,
  Verify2FA,
  Profil,
  MentionsLegales,
  Panier,
  Livraison,
  Paiement,
  Confirmation,
  Facture,
  Planning,
  Journal,
  Moniteur,
  Contact,
  NotFound,
  Unauthorized,
  AdminOverview,
  AdminUsers,
  AdminProducts,
  AdminOrders,
  AdminDiscounts,
  AdminTelegraphe,
  AdminReception,
} from './lazyPages.ts'

export const router = createBrowserRouter([
  {
    element: <HeaderLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/verify', element: <Verify2FA /> },
      { path: '/profil', element: <Profil /> },
      { path: '/mentions-legales', element: <MentionsLegales /> },
    ],
  },
  {
    element: <PageLayout />,
    errorElement: <RouteError />,
    children: [
      {
        path: '/catalogue',
        element: <Navigate to={{ pathname: '/', hash: 'comptoir' }} replace />,
      },
      { path: '/panier', element: <Panier />, action: panierAction },
      {
        path: '/commande/livraison',
        element: (
          <RequireAuth permission="orders:create">
            <Livraison />
          </RequireAuth>
        ),
      },
      {
        path: '/commande/:orderId/paiement',
        element: (
          <RequireAuth permission="orders:create">
            <Paiement />
          </RequireAuth>
        ),
      },
      {
        path: '/commande/:orderId/confirmation',
        element: (
          <RequireAuth permission="orders:readOwn">
            <Confirmation />
          </RequireAuth>
        ),
      },
      {
        path: '/factures/:orderId',
        element: (
          <RequireAuth permission="orders:readOwn">
            <Facture />
          </RequireAuth>
        ),
      },
      { path: '/planning', element: <Planning /> },
      { path: '/journal', element: <Journal /> },
      { path: '/moniteur', element: <Moniteur /> },
      { path: '/contact', element: <Contact /> },
      { path: '/401', element: <Unauthorized /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <AdminOverview /> },
      {
        path: 'utilisateurs',
        element: (
          <RequireAuth permission="users:manage">
            <AdminUsers />
          </RequireAuth>
        ),
      },
      {
        path: 'produits',
        element: (
          <RequireAuth permission="products:manage">
            <AdminProducts />
          </RequireAuth>
        ),
      },
      {
        path: 'commandes',
        element: (
          <RequireAuth permission="orders:readAll">
            <AdminOrders />
          </RequireAuth>
        ),
      },
      {
        path: 'remises',
        element: (
          <RequireAuth permission="promos:manage">
            <AdminDiscounts />
          </RequireAuth>
        ),
      },
      {
        path: 'telegraphe',
        element: (
          <RequireAuth permission="chat:access">
            <AdminTelegraphe />
          </RequireAuth>
        ),
      },
      {
        path: 'reception',
        element: (
          <RequireAuth permission="reception:read">
            <AdminReception />
          </RequireAuth>
        ),
      },
    ],
  },
])
