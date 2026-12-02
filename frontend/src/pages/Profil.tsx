import { useNavigate } from 'react-router'
import { AUTH_URL } from '../services/auth'
import { useAuth } from '../context/AuthContext'

export function Profil() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      const response = await fetch(`${AUTH_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) {
        setUser(null)
        navigate('/login')
      }
    } catch (error) {
      console.error('Échec de la déconnexion', error)
    }
  }

  return (
    <div>
      <h1>Profil</h1>
      {user && <p>Bonjour {user.pseudo}</p>}
      <button type="button" onClick={handleLogout}>Déconnexion</button>
    </div>
  )
}