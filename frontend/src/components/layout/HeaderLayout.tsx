import { Outlet } from 'react-router'
import { TopNav } from './TopNav'
import { Footer } from '../Footer'
import '../../assets/css/layout.css'

export function HeaderLayout() {
  return (
    <div className="site">
      <TopNav />
      <div className="site__content">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
