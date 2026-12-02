import { useEffect, useRef, useState } from 'react'
import '../assets/css/Navbar.css'
import { AUTH_URL } from '../services/auth'

export type PageRoute = '/' | '/login' | '/register' | '/verify'

interface NavbarProps {
  onNavigate: (path: PageRoute) => void
}

const LINKS: { path: PageRoute; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/login', label: 'Login' },
  { path: '/register', label: 'Register' },
]

export function Navbar({ onNavigate }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  // Ferme le menu au clic en dehors ou avec la touche Échap
  useEffect(() => {
    if (!open) return

    const handlePointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleLogout = async () => {
    try {
      const response = await fetch(`${AUTH_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) onNavigate('/login')
    } catch (error) {
      console.error('Échec de la déconnexion', error)
    }
  }

  return (
    <nav className="navbar" ref={navRef}>
      <button
        type="button"
        className={`navbar__toggle${open ? ' navbar__toggle--open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="navbar-menu"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
      >
        {/* Engrenage simple : à remplacer par celui du décor si besoin */}
        <svg
          viewBox="0 0 24 24"
          width="28"
          height="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="3" />
          <circle cx="12" cy="12" r="7" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
        </svg>
      </button>

      <ul
        id="navbar-menu"
        className={`navbar__menu${open ? ' navbar__menu--open' : ''}`}
      >
        {LINKS.map(({ path, label }) => (
          <li key={path}>
            <a
              href={path}
              onClick={(e) => {
                e.preventDefault()
                onNavigate(path)
                setOpen(false)
              }}
            >
              {label}
            </a>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => {
              handleLogout()
              setOpen(false)
            }}
          >
            Déconnexion
          </button>
        </li>
      </ul>
    </nav>
  )
}