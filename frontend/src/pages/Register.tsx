import { useState } from 'react'
import { useNavigate, Link } from 'react-router'
import { register } from '../services/auth'

export function Register() {
  const navigate = useNavigate()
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
//test
    try {
      await register({ pseudo, email, password })
      navigate('/login')
      console.log('Utilisateur enregistré avec succès')

    } catch (err) {
      setMessage((err as Error).message)
      console.error('Erreur lors de l\'enregistrement de l\'utilisateur', err)
    }
  }

  return (
    <div>
      <h1>Inscription</h1>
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
      </form>
      {message && <p role="alert">{message}</p>}
      <Link to="/login">Déjà un compte ? Connectez-vous !</Link>
      <Link to="/">← Retour à l'accueil</Link>
    </div>
  )
}