import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import '../assets/css/Navbar.css'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../config/permissions'

const LINKS: { path: string; label: string; show: 'always' | 'guest' }[] = [
  { path: '/catalogue', label: 'Catalogue', show: 'always' },
  { path: '/planning', label: 'Planning', show: 'always' },
  { path: '/journal', label: 'Journal des survivants', show: 'always' },
  { path: '/moniteur', label: 'Moniteur de toxicité', show: 'always' },
  { path: '/contact', label: 'Bureau de poste', show: 'always' },
  { path: '/login', label: 'Connexion', show: 'guest' },
]

export function Navbar() {
  const { user } = useAuth()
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

  return (
    <nav className="navbar" ref={navRef}>
      {/* Panier : bouton à part, en dehors du menu */}
      <Link to="/panier" className="navbar__cart" aria-label="Panier">
        <i className="fa-solid fa-basket-shopping" aria-hidden="true"></i>
      </Link>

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
        {/* !user = pas connecté : on affiche aussi les liens 'guest' */}
        {LINKS.filter((link) => link.show === 'always' || !user).map(({ path, label }) => (
          <li key={path}>
            <Link
              to={path}
              onClick={() => setOpen(false)}
              className={path === '/login' ? 'navbar__login' : undefined}
            >
              {path === '/login' && (
                <i className="fa-solid fa-right-to-bracket" aria-hidden="true"></i>
              )}
              {label}
            </Link>
          </li>
        ))}
        {/* Connecté : lien vers la page profil (la déconnexion y sera) */}
        {user && hasPermission(user.role, 'dashboard:access') && (
          <li>
            <Link to="/admin" onClick={() => setOpen(false)}>
              Dashboard admin
            </Link>
          </li>
        )}
        {user && (
          <li>
            <Link
              to="/profil"
              className="navbar__profile"
              onClick={() => setOpen(false)}
              aria-label="Profil"
            >
              <i className="fa-regular fa-circle-user" aria-hidden="true"></i>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  )
}