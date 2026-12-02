import { useEffect, useState } from 'react'
import { Navbar, type PageRoute } from './components/Navbar'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'

function normalizePath(pathname: string): PageRoute {
  if (pathname === '/login') return '/login'
  if (pathname === '/register') return '/register'
  return '/'
}

function App() {
  const [currentPath, setCurrentPath] = useState<PageRoute>(() =>
    normalizePath(window.location.pathname),
  )

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path: PageRoute) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path)
      setCurrentPath(path)
      window.scrollTo(0, 0) // la nouvelle page s'affiche en haut
    }
  }

  return (
    <div>
      <Navbar onNavigate={navigate} />
      {currentPath === '/' && <Home />}
      {currentPath === '/login' && <Login onNavigate={navigate} />}
      {currentPath === '/register' && <Register onNavigate={navigate} />}
    </div>
  )
}

export default App