import { NavLink } from 'react-router'
import { SceneToggles } from '../scene3d/SceneToggles'
import '../assets/css/Footer.css'

// Année calculée une seule fois, au chargement du site
const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <nav aria-label="Liens du pied de page">
          <ul className="footer__links">
            <li>
              <NavLink to="/mentions-legales" className="footer__link">
                Mentions légales
              </NavLink>
            </li>
          </ul>
        </nav>

        <SceneToggles place="footer" />

        <p className="footer__copy">© {YEAR} Comptoir des Cendres</p>
      </div>
    </footer>
  )
}
