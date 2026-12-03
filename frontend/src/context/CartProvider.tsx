import { useEffect, type ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { setCartOwner } from './cartStore'
import { hasPermission } from '../config/permissions'

// Indique au store à qui appartient le panier à chaque changement de session.
export function CartProvider({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const accountId = user && hasPermission(user.role, 'cart:use') ? user.id : null

  useEffect(() => {
    if (!loading) setCartOwner(accountId)
  }, [accountId, loading])

  return <>{children}</>
}
