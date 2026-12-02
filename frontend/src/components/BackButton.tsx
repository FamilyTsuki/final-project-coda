import { Link } from 'react-router'
import '../assets/css/BackButton.css'

// Petit bouton rond en haut à gauche pour revenir à l'accueil
export function BackButton() {
  return (
    <Link to="/" className="back-button" aria-label="Retour à l'accueil">
      <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
    </Link>
  )
}
