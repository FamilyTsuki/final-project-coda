import { Outlet, useLocation } from 'react-router'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import { PageDecor } from './PageDecor'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  useDocumentTitle()
  const { pathname } = useLocation()
  let decor = null
  if (pathname !== '/') {
    decor = <PageDecor />
  }

  return (
    <div className="site">
      {decor}
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <TopNav />
      <main id="contenu" className="site__content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
