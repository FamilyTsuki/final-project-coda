import { useState } from 'react'
import { login } from '../services/auth.ts'
import type { PageRoute } from '../components/Navbar.tsx'

// Rajouter ici le chemin d'envoi (ex: 'http://localhost:5000/api/login')

export function Login({ onNavigate }: { onNavigate: (path: PageRoute) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      await login(email, password)
      onNavigate("/")
    } catch (error){
      setMessage((error as Error).message)
      console.error("Erreur lors du login")
    }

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
      </form>
      {message && <p>{message}</p>}
    </div>
  )
}
