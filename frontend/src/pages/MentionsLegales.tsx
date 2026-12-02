import type { ReactNode } from 'react'
import { BackButton } from '../components/BackButton'
import { Footer } from '../components/Footer'
import '../assets/css/MentionsLegales.css'

// Repère visible pour les informations que l'équipe doit encore renseigner
function ToFill({ children }: { children: ReactNode }) {
  return <span className="legal__todo">{children}</span>
}

// Sommaire : id de la section (pour l'ancre) + titre
const SECTIONS = [
  { id: 'editeur', title: 'Éditeur du site' },
  { id: 'hebergement', title: 'Hébergement' },
  { id: 'propriete', title: 'Propriété intellectuelle' },
  { id: 'donnees', title: 'Données personnelles' },
  { id: 'cookies', title: 'Cookies' },
  { id: 'responsabilite', title: 'Responsabilité' },
  { id: 'droit', title: 'Droit applicable' },
]

export function MentionsLegales() {
  return (
    <div className="legal">
      <BackButton />

      <main className="legal__main">
        <article className="legal__card" aria-labelledby="legal-title">
          <header className="legal__header">
            <p className="legal__eyebrow">REGISTRE OFFICIEL DE LA COLONIE</p>
            <h1 className="legal__title" id="legal-title">
              Mentions légales
            </h1>
            <p className="legal__updated">
              Dernière mise à jour : <ToFill>JJ/MM/AAAA</ToFill>
            </p>
          </header>

          <nav className="legal__toc" aria-label="Sommaire">
            <p className="legal__toc-title">Sommaire</p>
            <ol>
              {SECTIONS.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`}>{title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <section className="legal__section" id="editeur">
            <h2>Éditeur du site</h2>
            <p>
              Le site <strong>Comptoir des Cendres</strong>, accessible à l'adresse{' '}
              <a href="https://sandre-pourpre.tsuki-dev.fr">sandre-pourpre.tsuki-dev.fr</a>, est
              édité dans le cadre d'un projet de formation.
            </p>
            <dl className="legal__list">
              <div>
                <dt>Responsable</dt>
                <dd>
                  <ToFill>Nom de l'équipe ou des membres</ToFill>
                </dd>
              </div>
              <div>
                <dt>Établissement</dt>
                <dd>
                  <ToFill>Nom et adresse de l'école</ToFill>
                </dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>
                  <ToFill>Adresse email de contact</ToFill>
                </dd>
              </div>
              <div>
                <dt>Directeur de la publication</dt>
                <dd>
                  <ToFill>Nom du responsable de la publication</ToFill>
                </dd>
              </div>
            </dl>
          </section>

          <section className="legal__section" id="hebergement">
            <h2>Hébergement</h2>
            <dl className="legal__list">
              <div>
                <dt>Hébergeur</dt>
                <dd>
                  <ToFill>Nom de l'hébergeur</ToFill>
                </dd>
              </div>
              <div>
                <dt>Adresse</dt>
                <dd>
                  <ToFill>Adresse postale de l'hébergeur</ToFill>
                </dd>
              </div>
              <div>
                <dt>Téléphone</dt>
                <dd>
                  <ToFill>Numéro de téléphone de l'hébergeur</ToFill>
                </dd>
              </div>
            </dl>
          </section>

          <section className="legal__section" id="propriete">
            <h2>Propriété intellectuelle</h2>
            <p>
              L'ensemble des contenus du site (textes, visuels, logos, univers « Comptoir des
              Cendres ») est la propriété de leurs auteurs. Toute reproduction, totale ou
              partielle, sans autorisation préalable est interdite.
            </p>
            <p>
              Les icônes proviennent de <strong>Font Awesome Free</strong>, sous licence CC BY 4.0
              (icônes) et SIL OFL 1.1 (polices).
            </p>
          </section>

          <section className="legal__section" id="donnees">
            <h2>Données personnelles</h2>
            <p>Lors de la création d'un compte, nous collectons :</p>
            <ul>
              <li>votre pseudo ;</li>
              <li>votre adresse email ;</li>
              <li>
                votre mot de passe, enregistré uniquement sous forme <strong>chiffrée</strong>{' '}
                (jamais en clair).
              </li>
            </ul>
            <p>
              Pour la sécurité du site, les connexions sont enregistrées dans un journal
              (adresse IP, navigateur utilisé, date et heure).
            </p>
            <p>
              Ces données servent uniquement à faire fonctionner votre compte et à protéger le
              site. Elles ne sont ni vendues ni transmises à des tiers. Durée de conservation :{' '}
              <ToFill>durée à définir</ToFill>.
            </p>
            <p>
              Conformément au RGPD, vous disposez d'un droit d'accès, de rectification,
              d'effacement et d'opposition sur vos données. Pour l'exercer, écrivez à{' '}
              <ToFill>adresse email de contact</ToFill>. Vous pouvez aussi adresser une
              réclamation à la{' '}
              <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">
                CNIL
              </a>
              .
            </p>
          </section>

          <section className="legal__section" id="cookies">
            <h2>Cookies</h2>
            <p>
              Le site utilise un seul cookie, <code>token</code>, déposé lorsque vous vous
              connectez. Il sert uniquement à vous garder connecté et expire au bout d'une heure.
            </p>
            <p>
              Ce cookie est <strong>strictement nécessaire</strong> au fonctionnement du site :
              il n'est pas utilisé pour de la publicité ni pour des statistiques, et ne demande
              donc pas votre consentement.
            </p>
          </section>

          <section className="legal__section" id="responsabilite">
            <h2>Responsabilité</h2>
            <p>
              Comptoir des Cendres est un projet pédagogique : les produits présentés et la
              monnaie utilisée (les jetons) sont fictifs. Aucune vente réelle n'est effectuée.
            </p>
            <p>
              L'éditeur s'efforce de fournir des informations exactes, mais ne peut garantir
              l'absence d'erreurs ni la disponibilité permanente du site.
            </p>
          </section>

          <section className="legal__section" id="droit">
            <h2>Droit applicable</h2>
            <p>
              Les présentes mentions légales sont soumises au droit français. En cas de litige,
              les tribunaux français sont seuls compétents.
            </p>
          </section>
        </article>
      </main>

      <Footer />
    </div>
  )
}
