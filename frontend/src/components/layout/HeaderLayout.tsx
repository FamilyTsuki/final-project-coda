import { Outlet } from 'react-router'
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
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
