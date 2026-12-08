import { useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { ButtonLink } from '../components/ui/Button'
import type { AccessDeniedState } from '../components/guards/RequireAuth'
import '../assets/css/colony.css'
import { useEffect } from 'react'
import { sendLogBeacon } from '../services/beaconLogger'

function isAccessDeniedState(value: unknown): value is AccessDeniedState {
  return typeof value === 'object' && value !== null && 'reason' in value && 'from' in value
}

export function Unauthorized() {
  const { user } = useAuth()
  const location = useLocation()
  const state: unknown = location.state
  const forbidden = isAccessDeniedState(state) ? state.reason === 'forbidden' : user !== null
  const fromPath = isAccessDeniedState(state) ? state.from : location.pathname

  useEffect(() => {
    sendLogBeacon('securite', {
      type: forbidden ? 'ACCES_REFUSE' : 'NON_AUTHENTIFIE',
      details: `Accès refusé sur la route front ${fromPath}`,
    })
  }, [forbidden, fromPath])

  return (
    <section className="error-page" aria-labelledby="unauthorized-title">
      <div className="error-page__visual" aria-hidden="true">
        <i className="fa-solid fa-lock error-page__lock" />
      </div>
      <p className="error-page__code" aria-hidden="true">
        {forbidden ? '403' : '401'}
      </p>
      <h1 className="error-page__title" id="unauthorized-title">
        Accès scellé.
      </h1>
      <p className="error-page__text">
        {forbidden
          ? 'Votre rang dans la colonie ne permet pas d’ouvrir cette galerie.'
          : 'Cette galerie exige une preuve de citoyenneté (connexion et double vérification).'}
      </p>
      <div className="error-page__actions">
        {forbidden ? (
          <ButtonLink to="/">Retour au comptoir</ButtonLink>
        ) : (
          <ButtonLink to="/login">Prouver ma citoyenneté</ButtonLink>
        )}
      </div>
    </section>
  )
}
