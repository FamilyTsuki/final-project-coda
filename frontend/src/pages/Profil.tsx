import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AUTH_URL, deleteAccount } from '../services/auth'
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

export function Profil() {
  const { user, loading, setUser } = useAuth()
  const navigate = useNavigate()
  const [deletingAccount, setDeletingAccount] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const handleLogout = async () => {
    try {
      const response = await fetch(`${AUTH_URL}/logout`, {
        method: 'POST',
        credentials: 'include',
      })
      if (response.ok) {
        await navigate('/', { replace: true })
        setUser(null)
      }
    } catch (error) {
      console.error('Échec de la déconnexion', error)
    }
  }

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Supprimer définitivement votre compte ? Cette action supprimera aussi vos commandes et factures et ne peut pas être annulée.',
    )
    if (!confirmed) return

    setDeletingAccount(true)
    setDeleteError(null)
    try {
      await deleteAccount()
      setUser(null)
      await navigate('/', { replace: true })
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : 'La suppression du compte a échoué.')
    } finally {
      setDeletingAccount(false)
    }
  }

  // Pendant que le site demande au backend qui est connecté
  if (loading) {
    return (
      <div className="profil">
        <p className="profil__loading" role="status">
          Consultation des registres…
        </p>
      </div>
    )
  }

  // Pas connecté : on propose de se connecter
  if (!user) {
    return (
      <div className="profil">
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
      </div>
    )
  }

  const role = ROLES[user.role] ?? { label: user.role, description: '' }
  // Numéro de citoyen sur 4 chiffres : 7 → 0007
  const matricule = String(user.id).padStart(4, '0')

  return (
    <div className="profil">
      {/* ZONE DÉCOR : à remplir par la personne en charge des visuels */}
      <div className="profil__decor" aria-hidden="true" />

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
          <Link to="/inventaire" className="profil__button">
            <i className="fa-solid fa-box-archive" aria-hidden="true"></i> Mon coffre
          </Link>
        </div>

        <button type="button" className="profil__logout" onClick={handleLogout}>
          <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i> Déconnexion
        </button>
        {deleteError && (
          <p className="profil__delete-error" role="alert">
            {deleteError}
          </p>
        )}
        <button
          type="button"
          className="profil__logout"
          onClick={handleDeleteAccount}
          disabled={deletingAccount}
          aria-busy={deletingAccount}
        >
          <i className="fa-solid fa-trash-can" aria-hidden="true"></i>{' '}
          {deletingAccount ? 'Suppression…' : 'Supprimer mon compte'}
        </button>
      </section>
    </div>
  )
}
