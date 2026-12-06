import { Suspense, type MouseEvent } from 'react'
import { Outlet, useLocation } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import { SceneBackdrop } from '../../scene3d/SceneBackdrop'
import { useRouteAnnouncer } from '../../hooks/useRouteAnnouncer'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  useRouteAnnouncer()
  const { pathname } = useLocation()
  const openCatalog = (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== '/') {
      return
    }
    const request = new Event('catalog:open', { cancelable: true })
    window.dispatchEvent(request)
    if (request.defaultPrevented) {
      event.preventDefault()
    }
  }
  return (
    <div className="site">
      <a
        href={pathname === '/' ? '#comptoir' : '#contenu'}
        className="skip-link"
        onClick={openCatalog}
      >
        Aller au contenu
      </a>
      <TopNav />
      <SceneBackdrop />
      <main id="contenu" className="site__content" tabIndex={-1}>
        <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
