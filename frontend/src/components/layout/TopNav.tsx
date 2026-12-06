import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../hooks/useCart'
import { useSulfur } from '../../hooks/useSulfur'
import { hasPermission, roleLabel } from '../../config/permissions'
import { MAIN_NAV } from '../../config/navigation'
import { initials } from '../../utils/format'
import { sulfurZone } from '../../utils/sulfur'
import { GearIcon } from '../ui/GearIcon'
import { SceneToggles } from '../../scene3d/SceneToggles'
import '../../assets/css/ui.css'
import '../../assets/css/layout.css'

function isSectionActive(section: string, pathname: string, hash: string): boolean {
  if (pathname !== '/') {
    return false
  }
  return hash === `#${section}` || (hash === '' && section === 'comptoir')
}

function SulfurPill() {
  const { level } = useSulfur()
  const zone = level === null ? 'unknown' : sulfurZone(level)
  const text = level === null ? '—' : `${Math.round(level)} %`
  return (
    <p className={`sulfur-pill sulfur-pill--${zone}`}>
      <span className="sulfur-pill__dot" aria-hidden="true" />
      <span className="visually-hidden">
        Taux de soufre : {level === null ? 'indisponible' : text}
      </span>
      <span aria-hidden="true">Soufre {text}</span>
    </p>
  )
}

function currentProps(active: boolean) {
  return active ? { 'aria-current': 'page' as const } : {}
}

function CartLink({ count }: { count: number }) {
  const active = /^\/(panier|commande|factures)(\/|$)/.test(useLocation().pathname)
  return (
    <Link
      to="/panier"
      className={`topnav__cart${active ? ' active' : ''}`}
      {...currentProps(active)}
      aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}
    >
      <i className="fa-solid fa-cart-shopping" aria-hidden="true" />
      <span className="topnav__cart-label" aria-hidden="true">
        Panier
      </span>
      {count > 0 && (
        <span className="topnav__count" aria-hidden="true">
          {count}
        </span>
      )}
    </Link>
  )
}

function UserArea() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  if (!user) {
    const active = ['/login', '/register', '/verify'].includes(pathname)
    return (
      <Link
        to="/login"
        className={`btn btn--ghost btn--sm topnav__login${active ? ' active' : ''}`}
        {...currentProps(active)}
      >
        Connexion
      </Link>
    )
  }
  const target = hasPermission(user.role, 'dashboard:access') ? '/admin' : '/profil'
  const label = roleLabel(user.role)
  const active = pathname === target || pathname.startsWith(`${target}/`)
  return (
    <Link
      to={target}
      className={`topnav__user${active ? ' active' : ''}`}
      {...currentProps(active)}
      aria-label={`Mon compte : ${user.pseudo}, ${label}`}
    >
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
  const headerRef = useRef<HTMLElement>(null)
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname

  useEffect(() => {
    if (!open) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenOn(null)
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpenOn(null)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  const toggleLabel = `${open ? 'Fermer' : 'Ouvrir'} le menu${count > 0 ? `, ${count} article${count > 1 ? 's' : ''} au panier` : ''}`

  return (
    <header className="topnav" ref={headerRef}>
      <Link
        to="/"
        className="topnav__brand"
        aria-label="Le Comptoir des Cendres, retour à la surface"
      >
        <GearIcon className="topnav__logo" />
        <span className="topnav__brand-text" aria-hidden="true">
          LE COMPTOIR DES CENDRES
        </span>
      </Link>

      <button
        type="button"
        className="topnav__toggle"
        aria-expanded={open}
        aria-controls="topnav-menu"
        aria-label={toggleLabel}
        onClick={() => setOpenOn(open ? null : location.pathname)}
      >
        <i className={open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'} aria-hidden="true" />
        {!open && count > 0 && (
          <span className="topnav__count topnav__count--toggle" aria-hidden="true">
            {count}
          </span>
        )}
      </button>

      <div className={`topnav__menu${open ? ' topnav__menu--open' : ''}`} id="topnav-menu">
        <nav className="topnav__nav" aria-label="Navigation principale">
          <ul className="topnav__links">
            {MAIN_NAV.map((item) => {
              if (!item.section) {
                return (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.end} className="topnav__link">
                      {item.label}
                    </NavLink>
                  </li>
                )
              }
              const active = isSectionActive(item.section, location.pathname, location.hash)
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className={`topnav__link${active ? ' active' : ''}`}
                    aria-current={active ? 'location' : undefined}
                    onClick={() => setOpenOn(null)}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="topnav__tools">
          <SulfurPill />
          <SceneToggles />
          <CartLink count={count} />
          <UserArea />
        </div>
      </div>
    </header>
  )
}
