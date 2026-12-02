import { useState } from 'react'
import type { PageRoute } from '../components/Navbar'
import { login } from '../services/auth'
import '../assets/css/Login.css'

interface LoginProps {
  onNavigate?: (path: PageRoute) => void
}

export function Login({ onNavigate }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true) // pas encore envoyé au back
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    setLoading(true)
    setIsError(false)
    setMessage('')
    try {
      await login(email, password)
      setMessage('Connexion réussie')
      onNavigate?.('/')
    } catch (error) {
      setIsError(true)
      setMessage((error as Error).message || 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  const go = (e: React.MouseEvent, path: PageRoute) => {
    e.preventDefault()
    onNavigate?.(path)
  }

  return (
    <main className="login">
      {/*
        ZONE DÉCOR 
      */}
      <div className="login__decor" aria-hidden="true" />

      <section className="login__card">
        <p className="login__eyebrow">PREUVE DE CITOYENNETÉ</p>
        <h1 className="login__title">Connexion</h1>
        <p className="login__subtitle">
          Accédez à vos commandes, votes et notes de quart.
        </p>

        <form className="login__form" onSubmit={handleSubmit}>
          <div className="login__field">
            <label htmlFor="login-email">Adresse de télégraphe (email)</label>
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
            <div className="login__password">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="login__toggle"
                onClick={() => setShowPassword((s) => !s)}
                aria-pressed={showPassword}
              >
                {showPassword ? 'Masquer' : 'Afficher'}
              </button>
            </div>
          </div>

          <div className="login__options">
            <label className="login__remember">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              Se souvenir de cet abri
            </label>
            {/* TODO mot de passe oublié */}
            <button type="button" className="login__link">
              Mot de passe oublié ?
            </button>
          </div>

          <button type="submit" className="login__submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </button>

          {message && (
            <p
              className={`login__message${isError ? ' login__message--error' : ''}`}
              role="status"
            >
              {message}
            </p>
          )}
        </form>

        <div className="login__divider">
          <span>ou</span>
        </div>

        <a
          href="/"
          className="login__guest"
          onClick={(e) => go(e, '/')}
        >
          Continuer en invité (lecture seule)
        </a>

        <p className="login__footer">
          Pas encore citoyen ?{' '}
          <a
            href="/register"
            className="login__link"
            onClick={(e) => go(e, '/register')}
          >
            Créer un compte
          </a>
        </p>
      </section>
    </main>
  )
}