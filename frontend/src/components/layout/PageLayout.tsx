import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import { SceneBackdrop } from '../../scene3d/SceneBackdrop'
import { useRouteAnnouncer } from '../../hooks/useRouteAnnouncer'
import '../../assets/css/layout.css'

export function PageLayout() {
  useRouteAnnouncer()
  return (
    <div className="page">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <TopNav />
      <SceneBackdrop />
      <main id="contenu" className="page__main" tabIndex={-1}>
        <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
