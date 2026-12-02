import { useState } from 'react'
import type { PageRoute } from '../components/Navbar'
import '../assets/css/Login.css' // styles communs (carte, champs, boutons)
import '../assets/css/Register.css' // styles propres à l'inscription

// Exemple : 'http://localhost:5000/api/auth/register'
const REGISTER_URL = ''

interface RegisterProps {
  onNavigate?: (path: PageRoute) => void
}

const LEVEL_LABELS = ['Trop court', 'Faible', 'Moyenne', 'Robuste', 'Très robuste']

function getStrength(password: string) {
  const hasDigit = /\d/.test(password)
  const hasSymbol = /[^A-Za-z0-9]/.test(password)
  const level = [
    password.length >= 8,
    password.length >= 12,
    hasDigit,
    hasSymbol,
  ].filter(Boolean).length

  const parts = [`${password.length} caractères`]
  if (hasDigit) parts.push('chiffres')
  if (hasSymbol) parts.push('symboles')

  return { level, label: LEVEL_LABELS[level], detail: parts.join(', ') }
}

export function Register({ onNavigate }: RegisterProps) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptCharter, setAcceptCharter] = useState(false)
  const [newsletter, setNewsletter] = useState(false) // pas encore envoyé au back
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(false)

  const strength = getStrength(password)

  const showMessage = (text: string, error: boolean) => {
    setMessage(text)
    setIsError(error)
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      showMessage('Les mots de passe ne correspondent pas', true)
      return
    }

    if (!REGISTER_URL) return

    setLoading(true)
    try {
      const response = await fetch(REGISTER_URL, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        // À adapter aux noms de champs attendus par le back
        body: JSON.stringify({ firstName, lastName, email, password }),
      })

      if (!response.ok) {
        showMessage("Erreur lors de l'inscription", true)
        return
      }

      showMessage('Compte créé', false)
    } catch {
      showMessage("Erreur lors de l'inscription", true)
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
      {/* ZONE DÉCOR : à remplir par la personne en charge des visuels */}
      <div className="login__decor" aria-hidden="true" />

      <section className="login__card">
        <p className="login__eyebrow">REJOINDRE LA COLONIE</p>
        <h1 className="login__title">Créer un compte</h1>

        <form className="login__form" onSubmit={handleSubmit}>
          <div className="register__row">
            <div className="login__field">
              <label htmlFor="register-firstname">Prénom</label>
              <input
                id="register-firstname"
                type="text"
                name="firstName"
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="login__field">
              <label htmlFor="register-lastname">Nom</label>
              <input
                id="register-lastname"
                type="text"
                name="lastName"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="login__field">
            <label htmlFor="register-email">Adresse de télégraphe (email)</label>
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
            {password && (
              <div
                className={`register__strength register__strength--l${strength.level}`}
              >
                <div className="register__meter" aria-hidden="true">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`register__bar${
                        bar <= strength.level ? ' register__bar--on' : ''
                      }`}
                    />
                  ))}
                </div>
                <p className="register__strength-text" aria-live="polite">
                  {strength.label} — {strength.detail}
                </p>
              </div>
            )}
          </div>

          <div className="login__field">
            <label htmlFor="register-confirm-password">
              Confirmer le mot de passe
            </label>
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

          <div className="register__checks">
            <label className="login__remember">
              <input
                type="checkbox"
                checked={acceptCharter}
                onChange={(e) => setAcceptCharter(e.target.checked)}
                required
              />
              J&apos;accepte la charte de la zone franche
            </label>
            <label className="login__remember">
              <input
                type="checkbox"
                checked={newsletter}
                onChange={(e) => setNewsletter(e.target.checked)}
              />
              Recevoir le bulletin du ravitaillement
            </label>
          </div>

          <button type="submit" className="login__submit" disabled={loading}>
            {loading ? 'Création…' : 'Créer mon compte'}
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

        <p className="login__footer">
          Déjà citoyen ?{' '}
          <a
            href="/login"
            className="login__link"
            onClick={(e) => go(e, '/login')}
          >
            Se connecter
          </a>
        </p>
      </section>
    </main>
  )
}