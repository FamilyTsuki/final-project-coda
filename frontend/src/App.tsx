import { useEffect, useState } from 'react'
import { Navbar, type PageRoute } from './components/Navbar'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Verify2FA } from './pages/Verify2FA'

function normalizePath(pathname: string): PageRoute {
  if (pathname === '/login') return '/login'
  if (pathname === '/register') return '/register'
  if (pathname === '/verify') return '/verify'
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
    }
  }

  return (
      <div>
        <Navbar onNavigate={navigate} />
        {currentPath === '/' && <Home />}
        {currentPath === '/login' && <Login onNavigate={navigate} />}
        {currentPath === '/register' && <Register onNavigate={navigate} />}
        {currentPath === '/verify' && <Verify2FA onNavigate={navigate} />}
      </div>
  )
}

export default App