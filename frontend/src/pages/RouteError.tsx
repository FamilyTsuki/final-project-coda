import { useEffect, useRef } from 'react'
import { useRouteError } from 'react-router'
import { Button, ButtonLink } from '../components/ui/Button'
import { GearIcon } from '../components/ui/GearIcon'
import '../assets/css/layout.css'
import '../assets/css/colony.css'

const CHUNK_ERROR =
  /dynamically imported module|Importing a module script failed|error loading dynamically/i

function isOutdatedVersion(error: unknown): boolean {
  if (error instanceof Error) {
    return CHUNK_ERROR.test(error.message)
  }
  return false
}

export function RouteError() {
  const error = useRouteError()
  const titleRef = useRef<HTMLHeadingElement>(null)
  const outdated = isOutdatedVersion(error)

  useEffect(() => {
    document.title = 'Erreur · Le Comptoir des Cendres'
    titleRef.current?.focus()
  }, [])

  let title = 'Une conduite a cédé.'
  let text = 'Le Comptoir a rencontré un problème. Rechargez la page ou revenez à l’accueil.'
  if (outdated) {
    title = 'Une nouvelle version du Comptoir est disponible.'
    text = 'Le site a été mis à jour pendant votre visite. Rechargez la page pour continuer.'
  }

  return (
    <div className="page">
      <main id="contenu" className="page__main">
        <section className="error-page" aria-labelledby="route-error-title">
          <div className="error-page__visual error-page__visual--broken" aria-hidden="true">
            <GearIcon className="error-page__gear" />
          </div>
          <h1 className="error-page__title" id="route-error-title" tabIndex={-1} ref={titleRef}>
            {title}
          </h1>
          <p className="error-page__text">{text}</p>
          <div className="error-page__actions">
            <Button onClick={() => window.location.reload()}>Recharger</Button>
            <ButtonLink to="/" variant="ghost" reloadDocument>
              Retour à l’accueil
            </ButtonLink>
          </div>
        </section>
      </main>
    </div>
  )
}
