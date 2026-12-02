import { Link, useNavigate } from 'react-router'
import { AUTH_URL } from '../services/auth'
import { useAuth } from '../context/AuthContext'
import '../assets/css/Profil.css'

// Nom affiché et description de chaque rôle (repris de backend/src/config/roles.ts)
const ROLES: Record<string, { label: string; description: string }> = {
  invite: {
    label: 'Invité',
    description: 'Lecture seule : consultation de la vitrine et des archives publiques.',
  },
  utilisateur: {
    label: 'Citoyen accrédité',
    description: 'Achat, vote, panier, factures et notes de quart.',
  },
  editeur: {
    label: 'Intendant',
    description: 'Gestion du catalogue, des stocks et des promotions.',
  },
  admin: {
    label: 'Grand Conseil',
    description: 'Contrôle total de la colonie.',
  },
}

// Petit bouton rond en haut à gauche pour revenir à l'accueil
function BackButton() {
  return (
    <Link to="/" className="profil__back" aria-label="Retour à l'accueil">
      <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
    </Link>
  )
}

export function Profil() {
  const { user, loading, setUser } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      const response = await fetch(`${AUTH_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) {
        setUser(null)
        navigate('/login')
      }
    } catch (error) {
      console.error('Échec de la déconnexion', error)
    }
  }

  // Pendant que le site demande au backend qui est connecté
  if (loading) {
    return (
      <main className="profil">
        <p className="profil__loading" role="status">
          Consultation des registres…
        </p>
      </main>
    )
  }

  // Pas connecté : on propose de se connecter
  if (!user) {
    return (
      <main className="profil">
        <BackButton />
        <section className="profil__card">
          <h1 className="profil__title">Accès refusé</h1>
          <p className="profil__text">
            Vous devez être connecté pour consulter vos papiers.
          </p>
          <div className="profil__actions">
            <Link to="/login" className="profil__button">
              Se connecter
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const role = ROLES[user.role] ?? { label: user.role, description: '' }
  // Numéro de citoyen sur 4 chiffres : 7 → 0007
  const matricule = String(user.id).padStart(4, '0')

  return (
    <main className="profil">
      {/* ZONE DÉCOR : à remplir par la personne en charge des visuels */}
      <div className="profil__decor" aria-hidden="true" />
      <BackButton />

      <section className="profil__card" aria-labelledby="profil-title">
        <p className="profil__eyebrow">PAPIERS D'IDENTITÉ</p>

        <div className="profil__header">
          <i className="fa-regular fa-circle-user profil__avatar" aria-hidden="true"></i>
          <div>
            <h1 className="profil__title" id="profil-title">
              {user.pseudo}
            </h1>
            <p className="profil__badge">{role.label}</p>
          </div>
        </div>

        <dl className="profil__infos">
          <div className="profil__row">
            <dt>Matricule</dt>
            <dd>N° {matricule}</dd>
          </div>
          <div className="profil__row">
            <dt>Pseudo</dt>
            <dd>{user.pseudo}</dd>
          </div>
          <div className="profil__row">
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div className="profil__row">
            <dt>Rang</dt>
            <dd>
              {role.label}
              {role.description && (
                <span className="profil__hint">{role.description}</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="profil__actions">
          <Link to="/panier" className="profil__button">
            <i className="fa-solid fa-basket-shopping" aria-hidden="true"></i> Mon panier
          </Link>
        </div>

        <button type="button" className="profil__logout" onClick={handleLogout}>
          <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Déconnexion
        </button>
      </section>
    </main>
  )
}
