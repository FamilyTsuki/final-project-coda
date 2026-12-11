import { useState } from 'react'
import { useLocation, useNavigate, Link, Navigate } from 'react-router'
import { register } from '../services/auth'
import { useAuth } from '../context/AuthContext'
import { redirectTarget } from '../utils/redirect'
import '../assets/css/Login.css' // carte, champs, boutons (partagés avec Login)
import '../assets/css/Register.css'

export function Register() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, setUser } = useAuth()
  const [pseudo, setPseudo] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (loading) return

    if (password !== confirmPassword) {
      setMessage('Les mots de passe ne correspondent pas')
      return
    }

    if (!consent) {
      setMessage('Vous devez accepter la charte et la politique de données pour créer un compte')
      return
    }

    setLoading(true)
    setMessage('')
    try {
      const result = await register({ pseudo, email, password })
      if (result.twoFactorRequired) {
        navigate('/verify', { state: location.state })
        return
      }
      if (result.user) setUser(result.user)
      navigate(redirectTarget(location.state), { replace: true })
    } catch (err) {
      setMessage((err as Error).message || "Erreur lors de l'inscription")
    } finally {
      setLoading(false)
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
        <h1 className="login__title">Inscription</h1>

        <form className="login__form" onSubmit={handleSubmit}>
          <div className="login__field">
            <label htmlFor="register-pseudo">Pseudo</label>
            <input
              id="register-pseudo"
              type="text"
              name="pseudo"
              autoComplete="username"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              required
            />
          </div>

          <div className="login__field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="login__field">
            <label htmlFor="register-password">Mot de passe</label>
            <input
              id="register-password"
              type="password"
              name="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="login__field">
            <label htmlFor="register-confirm-password">Confirmer le mot de passe</label>
            <input
              id="register-confirm-password"
              type="password"
              name="confirmPassword"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="register__consent">
            <input
              id="register-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              aria-describedby="register-consent-details"
              required
            />
            <div>
              <label htmlFor="register-consent">
                J&apos;accepte la charte de la colonie et l&apos;utilisation de mon pseudo et de mon
                email pour gérer mon compte.
              </label>
              <p id="register-consent-details" className="register__consent-details">
                Détails dans les{' '}
                <Link
                  to="/mentions-legales#donnees"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="login__link"
                >
                  mentions légales (nouvel onglet)
                </Link>
                .
              </p>
            </div>
          </div>

          <button type="submit" className="login__submit" disabled={loading}>
            {loading ? 'Envoi du code…' : "S'inscrire"}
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
          Déjà un compte ?{' '}
          <Link to="/login" state={location.state} className="login__link">
            Connectez-vous !
          </Link>
        </p>
      </section>
    </div>
  )
}
