import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { AdminSidebar } from './AdminSidebar'
import { RequireAuth } from '../guards/RequireAuth'
import { Footer } from '../Footer'
import { PageDecor } from './PageDecor'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import '../../assets/css/layout.css'

export function AdminLayout() {
  useDocumentTitle()
  return (
    <RequireAuth permission="dashboard:access">
      <div className="page page--admin">
        <PageDecor />
        <a href="#contenu-admin" className="skip-link">
          Aller au contenu
        </a>
        <TopNav />
        <div className="admin-shell">
          <AdminSidebar />
          <main id="contenu-admin" className="admin-shell__main" tabIndex={-1}>
            <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
        <Footer />
      </div>
    </RequireAuth>
  )
}
