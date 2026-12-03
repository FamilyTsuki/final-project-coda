import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { GearSpinner } from '../ui/GearSpinner'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  return (
    <div className="site">
      <TopNav />
      <div className="site__content">
        <Suspense fallback={<GearSpinner label="Ouverture de la galerie…" />}>
          <Outlet />
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}
