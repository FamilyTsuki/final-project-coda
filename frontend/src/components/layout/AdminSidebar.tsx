import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { hasPermission, roleLabel } from '../../config/permissions'
import { ADMIN_NAV } from '../../config/navigation'
import { logout } from '../../services/session'
import { errorMessage } from '../../services/http'
import { StatusMessage } from '../ui/StatusMessage'

export function AdminSidebar() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleLogout = async () => {
    setPending(true)
    setError(null)
    try {
      await logout()
      await navigate('/login', { replace: true, flushSync: true })
      setUser(null)
    } catch (caught) {
      setError(errorMessage(caught))
      setPending(false)
    }
  }

  const items = ADMIN_NAV.filter((item) => hasPermission(user?.role, item.permission))

  return (
    <aside className="admin-sidebar" aria-label="Menu du tableau de bord">
      <p className="admin-sidebar__kicker">DASHBOARD</p>
      <nav aria-label="Sections d’administration">
        <ul className="admin-sidebar__links">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink to={item.to} end={item.end} className="admin-sidebar__link">
                <i className={`fa-solid ${item.icon}`} aria-hidden="true" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="admin-sidebar__footer">
        <p className="admin-sidebar__role">Rôle : {roleLabel(user?.role)}</p>
        <Link to="/" className="text-link">
          ‹ Retour au site
        </Link>
        <button type="button" className="btn btn--link" onClick={handleLogout} disabled={pending}>
          Se déconnecter
        </button>
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
      </div>
    </aside>
  )
}
