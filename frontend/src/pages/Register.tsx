import { useState } from 'react'
import type { PageRoute } from '../components/Navbar'

const REGISTER_URL = ''

interface RegisterProps {
  onNavigate: (path: PageRoute) => void
}

export function Register({ onNavigate }: RegisterProps) {
  const [pseudo, setPseudo] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas')
      return
    }

    if (!REGISTER_URL) return

    const response = await fetch(REGISTER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pseudo, email, password }),
    })

    setMessage(response.ok ? 'Compte créé' : "Erreur lors de l'inscription")
  }

  return (
    <div>
      <h1>Register</h1>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="register-pseudo">Pseudo : </label>
          <input
            id="register-pseudo"
            type="text"
            name="pseudo"
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="register-email">Email : </label>
          <input
            id="register-email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="register-password">Mot de passe : </label>
          <input
            id="register-password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="register-confirm-password">Confirmer le mot de passe : </label>
          <input
            id="register-confirm-password"
            type="password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit">S&apos;inscrire</button>
        <button type="button" onClick={() => onNavigate('/login')}>
          Login
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  )
}