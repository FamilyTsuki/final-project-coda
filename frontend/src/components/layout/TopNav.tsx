import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../hooks/useCart'
import { useSulfur } from '../../hooks/useSulfur'
import { hasPermission, roleLabel } from '../../config/permissions'
import { MAIN_NAV } from '../../config/navigation'
import { initials } from '../../utils/format'
import { sulfurZone } from '../../utils/sulfur'
import { GearIcon } from '../ui/GearIcon'
import '../../assets/css/layout.css'

function SulfurPill() {
  const { level } = useSulfur()
  const zone = level === null ? 'unknown' : sulfurZone(level)
  const text = level === null ? '—' : `${Math.round(level)} %`
  return (
    <Link
      to="/moniteur"
      className={`sulfur-pill sulfur-pill--${zone}`}
      aria-label={level === null ? 'Taux de soufre indisponible, ouvrir le moniteur' : `Taux de soufre ${text}, ouvrir le moniteur`}
    >
      <span className="sulfur-pill__dot" aria-hidden="true" />
      <span aria-hidden="true">Soufre {text}</span>
    </Link>
  )
}

function UserArea() {
  const { user } = useAuth()
  if (!user) {
    return (
      <Link to="/login" className="btn btn--ghost btn--sm topnav__login">
        Connexion
      </Link>
    )
  }
  const target = hasPermission(user.role, 'dashboard:access') ? '/admin' : '/profil'
  const label = roleLabel(user.role)
  return (
    <Link to={target} className="topnav__user" aria-label={`Mon compte : ${user.pseudo}, ${label}`}>
      <span className="topnav__avatar" aria-hidden="true">
        {initials(user.pseudo)}
      </span>
      <span className="topnav__identity" aria-hidden="true">
        <span className="topnav__name">{user.pseudo}</span>
        <span className="topnav__role">{label}</span>
      </span>
    </Link>
  )
}

export function TopNav() {
  const { count } = useCart()
  const location = useLocation()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname
  const setOpen = (value: boolean) => setOpenOn(value ? location.pathname : null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenOn(null)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="topnav">
      <Link to="/" className="topnav__brand" aria-label="Le Comptoir des Cendres, retour à la surface">
        <GearIcon className="topnav__logo" />
        <span className="topnav__brand-text" aria-hidden="true">
          LE COMPTOIR DES CENDRES
        </span>
      </Link>

      <button
        type="button"
        className="topnav__toggle"
        aria-expanded={open}
        aria-controls="topnav-links"
        aria-label={open ? 'Fermer la navigation' : 'Ouvrir la navigation'}
        onClick={() => setOpen(!open)}
      >
        <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} aria-hidden="true" />
      </button>

      <nav className={`topnav__nav${open ? ' topnav__nav--open' : ''}`} id="topnav-links" aria-label="Navigation principale">
        <ul className="topnav__links">
          {MAIN_NAV.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className="topnav__link">
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="topnav__tools">
        <SulfurPill />
        <Link to="/panier" className="topnav__cart" aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
          <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
          {count > 0 && (
            <span className="topnav__cart-count" aria-hidden="true">
              {count}
            </span>
          )}
        </Link>
        <UserArea />
      </div>
    </header>
  )
}
