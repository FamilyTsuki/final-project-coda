import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ApiRequestError, resend2FA, verify2FA } from '../services/auth'
import { useAuth } from '../context/AuthContext.tsx'
import { redirectTarget } from '../utils/redirect'
import '../assets/css/Login.css'
import '../assets/css/Verify2FA.css'

const RESEND_DELAY = 60

export function Verify2FA() {
  const navigate = useNavigate()
  const location = useLocation()
  const { refreshUser } = useAuth()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(RESEND_DELAY)
  const [locked, setLocked] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (secondsLeft <= 0) return
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [secondsLeft])

  useEffect(() => {
    if (!locked) return
    const timer = setTimeout(() => navigate('/login'), 3000)
    return () => clearTimeout(timer)
  }, [locked, navigate])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
  }

  const showError = (err: unknown) => {
    setIsError(true)
    setMessage(err instanceof Error ? err.message : 'Une erreur est survenue.')
  }

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (code.length !== 6 || loading || locked) return

    setLoading(true)
    setMessage('')
    try {
      await verify2FA(code)
      await refreshUser() // met à jour l'utilisateur connecté (pour la Navbar)
      navigate(redirectTarget(location.state))
    } catch (err) {
      showError(err)
      setCode('')
      if (err instanceof ApiRequestError && err.status === 429) setLocked(true)
      inputRef.current?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (secondsLeft > 0 || loading || locked) return

    setLoading(true)
    setMessage('')
    try {
      await resend2FA()
      setIsError(false)
      setMessage('Un nouveau code vous a été envoyé.')
      setCode('')
      setSecondsLeft(RESEND_DELAY)
      inputRef.current?.focus()
    } catch (err) {
      showError(err)
      if (err instanceof ApiRequestError && err.status === 429) setSecondsLeft(RESEND_DELAY)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login verify2fa">
      <section className="login__card">
        <h1 className="login__title">Vérification</h1>
        <p className="verify2fa__intro">
          Un code à 6 chiffres vient de vous être envoyé par email. Il est valable 10 minutes.
        </p>

        <form onSubmit={handleSubmit} className="login__form">
          <div className="login__field">
            <label htmlFor="verify-code">Code reçu par email</label>
            <input
              id="verify-code"
              ref={inputRef}
              className="verify2fa__input"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={handleChange}
              disabled={locked}
              aria-describedby="verify-message"
            />
          </div>
          <button
            type="submit"
            className="login__submit"
            disabled={code.length !== 6 || loading || locked}
          >
            {loading ? 'Vérification…' : 'Valider'}
          </button>
        </form>

        <div id="verify-message" className="verify2fa__messages">
          <p role="alert" className="verify2fa__message verify2fa__message--error">
            {isError && message}
          </p>
          <p role="status" className="verify2fa__message">
            {!isError && message}
          </p>
        </div>

        <div className="login__divider">
          <span>ou</span>
        </div>

        <button
          type="button"
          className="login__guest verify2fa__resend"
          onClick={handleResend}
          disabled={secondsLeft > 0 || loading || locked}
        >
          {secondsLeft > 0 ? `Renvoyer dans ${secondsLeft} s` : 'Renvoyer le code'}
        </button>

        <p className="login__footer">
          <Link to="/login" className="login__link">
            ← Retour à la connexion
          </Link>
        </p>
      </section>
    </div>
  )
}
