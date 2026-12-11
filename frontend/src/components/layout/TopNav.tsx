import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import '../../assets/css/layout.css'
import '../../assets/css/ui.css'
import { MAIN_NAV } from '../../config/navigation'
import { hasPermission, roleLabel } from '../../config/permissions'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../hooks/useCart'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useSulfur } from '../../hooks/useSulfur'
import { sulfurZone } from '../../utils/sulfur'
import { GearIcon } from '../ui/GearIcon'
import { Percent } from '../ui/Percent'

function isSectionActive(section: string, pathname: string, hash: string): boolean {
  if (pathname !== '/') return false
  return hash === `#${section}` || (hash === '' && section === 'comptoir')
}

function SulfurPill() {
  const { level } = useSulfur()
  const zone = level === null ? 'unknown' : sulfurZone(level)
  const text = level === null ? '—' : `${Math.round(level)} %`
  let valueText = <Percent>{text}</Percent>
  if (level === null) {
    valueText = (
      <>
        <span aria-hidden="true">{text}</span>
        <span className="visually-hidden">indisponible</span>
      </>
    )
  }
  return (
    <span className={`sulfur-pill sulfur-pill--${zone}`}>
      <span className="sulfur-pill__dot" aria-hidden="true" />
      <span>
        <span className="visually-hidden">Taux de </span>Soufre {valueText}
      </span>
    </span>
  )
}

function CartLink({ count }: { count: number }) {
  return (
    <Link
      to="/panier"
      className="topnav__cart"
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
    <Link to={target} className="topnav__user">
      <span className="topnav__identity">
        <span className="visually-hidden">Mon compte : </span>
        <span className="topnav__name">{user.pseudo}</span>
        <span className="visually-hidden">, </span>
        <span className="topnav__role">{label}</span>
      </span>
    </Link>
  )
}

function MotionToggle({ reduced, onToggle }: { reduced: boolean; onToggle: () => void }) {
  let label = 'Mettre en pause les animations'
  let iconClass = 'fa-solid fa-pause'
  if (reduced) {
    label = 'Réactiver les animations'
    iconClass = 'fa-solid fa-play'
  }
  return (
    <button
      type="button"
      className="topnav__motion"
      aria-pressed={reduced}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      <i className={iconClass} aria-hidden="true" />
      <span className="topnav__motion-label" aria-hidden="true">
        {label}
      </span>
    </button>
  )
}

export function TopNav() {
  const { count } = useCart()
  const { reduced: reducedMotion, toggle: toggleReducedMotion } = useReducedMotion()
  const location = useLocation()
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const brandRef = useRef<HTMLAnchorElement>(null)
  const logoRef = useRef<HTMLSpanElement>(null)
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === location.pathname

  useEffect(() => {
    const brand = brandRef.current
    const logo = logoRef.current
    if (!brand || !logo || reducedMotion) {
      return
    }
    let angle = 0
    let speed = 0
    let active = false
    let raf = 0
    const controller = new AbortController()
    const tick = () => {
      speed += ((active ? 2 : 0) - speed) * 0.01
      if (!active && speed < 0.02) {
        raf = 0
        return
      }
      angle = (angle + speed) % 360
      logo.style.transform = `rotate(${angle.toFixed(1)}deg)`
      raf = requestAnimationFrame(tick)
    }
    const set = (on: boolean) => {
      active = on
      if (!raf) {
        raf = requestAnimationFrame(tick)
      }
    }
    brand.addEventListener('mouseenter', () => set(true), { signal: controller.signal })
    brand.addEventListener('mouseleave', () => set(false), { signal: controller.signal })
    brand.addEventListener('focusin', () => set(true), { signal: controller.signal })
    brand.addEventListener('focusout', () => set(false), { signal: controller.signal })
    return () => {
      controller.abort()
      cancelAnimationFrame(raf)
    }
  }, [reducedMotion])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }
      setOpenOn(null)
      if (headerRef.current?.contains(document.activeElement)) {
        toggleRef.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target))
        setOpenOn(null)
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
        ref={brandRef}
        to="/"
        className="topnav__brand"
        aria-label="Le Comptoir des Cendres, retour à la surface"
      >
        <span ref={logoRef} className="topnav__logo" aria-hidden="true">
          <GearIcon className="topnav__logo" />
        </span>
        <span className="topnav__brand-text" aria-hidden="true">
          LE COMPTOIR DES CENDRES
        </span>
      </Link>

      <div className="topnav__quick">
        <SulfurPill />
        <CartLink count={count} />
        <UserArea />
      </div>

      <button
        ref={toggleRef}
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
        <MotionToggle reduced={reducedMotion} onToggle={toggleReducedMotion} />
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
          <CartLink count={count} />
          <UserArea />
        </div>
      </div>
    </header>
  )
}
