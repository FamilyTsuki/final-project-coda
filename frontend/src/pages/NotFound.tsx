import { ButtonLink } from '../components/ui/Button'
import { GearIcon } from '../components/ui/GearIcon'
import '../assets/css/colony.css'

export function NotFound() {
  return (
    <section className="error-page" aria-labelledby="not-found-title">
      <div className="error-page__visual error-page__visual--broken" aria-hidden="true">
        <GearIcon className="error-page__gear" />
      </div>
      <p className="error-page__code" aria-hidden="true">
        404
      </p>
      <h1 className="error-page__title" id="not-found-title">
        Cette galerie s’est effondrée.
      </h1>
      <p className="error-page__text">La page demandée n’existe plus ou a été ensevelie sous les cendres.</p>
      <div className="error-page__actions">
        <ButtonLink to="/">Retour au comptoir</ButtonLink>
        <ButtonLink to="/journal" variant="ghost">
          Voir le journal
        </ButtonLink>
      </div>
    </section>
  )
}
