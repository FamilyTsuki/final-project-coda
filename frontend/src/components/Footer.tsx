import { Link } from 'react-router'
import '../assets/css/Footer.css'
import { FooterTank } from './footer/FooterTank'
import { SidePipes } from './footer/SidePipes'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__side footer__side--left">
          <SidePipes side="left" />
          <nav aria-label="Liens du pied de page">
            <ul className="footer__links">
              <li>
                <Link to="/mentions-legales" className="footer__link">
                  Mentions légales
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <FooterTank />

        <div className="footer__side footer__side--right">
          <SidePipes side="right" />
          <p className="footer__copy">© {YEAR} Comptoir des Cendres</p>
        </div>
      </div>
    </footer>
  )
}
