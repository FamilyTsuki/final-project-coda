import { Link } from 'react-router'
import '../assets/css/Footer.css'

// Année calculée une seule fois, au chargement du site
const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <p className="footer__brand">Comptoir des Cendres</p>

        <nav aria-label="Liens du pied de page">
          <ul className="footer__links">
            <li>
              <Link to="/mentions-legales" className="footer__link">
                Mentions légales
              </Link>
            </li>
          </ul>
        </nav>

        <p className="footer__copy">© {YEAR} Comptoir des Cendres</p>
      </div>
    </footer>
  )
}
