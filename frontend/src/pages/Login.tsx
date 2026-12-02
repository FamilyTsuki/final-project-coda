import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { login } from '../services/auth.ts'
import { useAuth } from '../context/AuthContext.tsx'

export function Login() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    setMessage('')
    try {
      await login(email, password)
      await refreshUser() // met à jour l'utilisateur connecté (pour la Navbar)
      navigate('/')
    } catch (error) {
      setMessage((error as Error).message)
      console.error('Erreur lors du login')
    }
  }

  return (
    <div>
      <h1>Connexion</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email">Email : </label>
          <input
            id="login-email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="login-password">Mot de passe : </label>
          <input
            id="login-password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit">Se connecter</button>
      </form>
      {message && <p role="alert">{message}</p>}
      <Link to="/register">Pas encore de compte ? Inscrivez-vous !</Link>
      <Link to="/">← Retour à l'accueil</Link>
    </div>
  )
}