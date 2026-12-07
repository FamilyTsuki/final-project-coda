import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  useDocumentTitle()
  return (
    <div className="site">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <TopNav />
      <main id="contenu" className="site__content" tabIndex={-1}>
        <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
