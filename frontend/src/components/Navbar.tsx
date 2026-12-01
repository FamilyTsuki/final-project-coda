export type PageRoute = '/' | '/login' | '/register'

interface NavbarProps {
  onNavigate: (path: PageRoute) => void
}

export function Navbar({ onNavigate }: NavbarProps) {

  const handleLogout = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) onNavigate('/login')
    } catch (error) {
      console.error('Échec de la déconnexion', error)
    }
  }

  return (
    <nav>
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('/')
        }}
      >
        Home
      </a>
      <a
        href="/login"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('/login')
        }}
      >
        Login
      </a>
      <a
        href="/register"
        onClick={(e) => {
          e.preventDefault()
          onNavigate('/register')
        }}
      >
        Register
      </a>
      <button type="button" onClick={handleLogout}>
        Déconnexion
      </button>
    </nav>
  )
}
