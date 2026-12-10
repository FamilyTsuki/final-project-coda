import { useState } from 'react'
import { useLocation, useNavigate, Link, Navigate } from 'react-router'
import { login } from '../services/auth.ts'
import { useAuth } from '../context/AuthContext.tsx'
import { redirectTarget } from '../utils/redirect'
import '../assets/css/Login.css'

export function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, refreshUser } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    setMessage('')
    try {
      const result = await login(email, password)
      if (result.twoFactorRequired) {
        navigate('/verify', { state: location.state })
        return
      }
      await refreshUser() // met à jour l'utilisateur connecté (pour la Navbar)
      navigate(redirectTarget(location.state))
    } catch (error) {
      setMessage((error as Error).message)
      console.error('Erreur lors du login')
    }
  }

  if (user) {
    return <Navigate to={redirectTarget(location.state)} replace />
  }

  return (
    <div className="login">
      {/* ZONE DÉCOR : à remplir par la personne en charge des visuels */}
      <div className="login__decor" aria-hidden="true" />

      <section className="login__card">
        <h1 className="login__title">Connexion</h1>

        <form className="login__form" onSubmit={handleSubmit}>
          <div className="login__field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login__field">
            <label htmlFor="login-password">Mot de passe</label>
            <input
              id="login-password"
              type="password"
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login__submit">
            Se connecter
          </button>

          {message && (
            <p className="login__message login__message--error" role="alert">
              {message}
            </p>
          )}
        </form>

        <div className="login__divider">
          <span>ou</span>
        </div>

        <Link to="/" className="login__guest">
          ← Retour à l'accueil
        </Link>

        <p className="login__footer">
          Pas encore de compte ?{' '}
          <Link to="/register" state={location.state} className="login__link">
            Inscrivez-vous !
          </Link>
        </p>
      </section>
    </div>
  )
}