import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { hasPermission, type Permission } from '../../config/permissions'
import { GearSpinner } from '../ui/GearSpinner'

export type AccessDeniedState = {
  from: string
  reason: 'anonymous' | 'forbidden'
}

type RequireAuthProps = {
  permission: Permission
  children: ReactNode
}

export function RequireAuth({ permission, children }: RequireAuthProps) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="page page--centered">
        <GearSpinner label="Vérification de vos papiers…" />
      </div>
    )
  }

  if (!user || !hasPermission(user.role, permission)) {
    const state: AccessDeniedState = { from: location.pathname, reason: user ? 'forbidden' : 'anonymous' }
    return <Navigate to="/401" replace state={state} />
  }

  return <>{children}</>
}
