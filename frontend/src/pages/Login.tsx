import { useState } from 'react'
import type { PageRoute } from '../components/Navbar'

// Rajouter ici le chemin d'envoi (ex: 'http://localhost:5000/api/login')
const LOGIN_URL = ''

interface LoginProps {
  onNavigate: (path: PageRoute) => void
}

export function Login({ onNavigate }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!LOGIN_URL) return

    const response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })

    setMessage(response.ok ? 'Connecté' : 'Erreur de connexion')
  }

  return (
    <div>
      <h1>Login</h1>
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
        <button type="button" onClick={() => onNavigate('/register')}>
          Register
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  )
}
