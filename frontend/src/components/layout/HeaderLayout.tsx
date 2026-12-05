import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import { SceneBackdrop } from '../../scene3d/SceneBackdrop'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  const { pathname } = useLocation()
  return (
    <div className="site">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <TopNav />
      <SceneBackdrop mode={pathname === '/' ? 'surface' : 'bunker'} />
      <main id="contenu" className="site__content" tabIndex={-1}>
        <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
