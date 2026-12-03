import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { fetchMe, type User } from '../services/auth'

type AuthValue = {
  user: User | null
  loading: boolean // true tant que /me n'a pas répondu
  refreshUser: () => Promise<void>
  setUser: (u: User | null) => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    try { setUser(await fetchMe()) } catch { setUser(null) }
  }

  useEffect(() => {
    fetchMe()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth doit être dans <AuthProvider>')
  return ctx
}