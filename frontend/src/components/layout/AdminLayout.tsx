import { Outlet } from 'react-router'
import { TopNav } from './TopNav'
import { AdminSidebar } from './AdminSidebar'
import { RequireAuth } from '../guards/RequireAuth'
import { Footer } from '../Footer'
import '../../assets/css/layout.css'

export function AdminLayout() {
  return (
    <RequireAuth permission="dashboard:access">
      <div className="page page--admin">
        <a href="#contenu-admin" className="skip-link">
          Aller au contenu
        </a>
        <TopNav />
        <div className="admin-shell">
          <AdminSidebar />
          <main id="contenu-admin" className="admin-shell__main" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
        <Footer />
      </div>
    </RequireAuth>
  )
}
