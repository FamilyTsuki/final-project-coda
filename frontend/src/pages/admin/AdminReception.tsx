import { useState } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { fetchContactMessages, setMessageOuvert } from '../../services/admin'
import { errorMessage } from '../../services/http'
import type { ContactMessage } from '../../types/admin'
import { formatDate } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'
import '../../assets/css/AdminReception.css'

const SUJETS: Record<string, string> = {
  commande: 'Commande',
  produit: 'Produit',
  compte: 'Compte',
  autre: 'Autre',
}

export function AdminReception() {
  const messages = useAsync((signal) => fetchContactMessages(signal), 'admin-reception')
  const [pending, setPending] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const toggleOuvert = async (msg: ContactMessage) => {
    setError(null)
    setPending(msg.id)
    try {
      const updated = await setMessageOuvert(msg.id, !msg.ouvert)
      messages.setData((previous) => previous && previous.map((entry) => (entry.id === msg.id ? updated : entry)))
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(null)
    }
  }

  const aTraiter = messages.data?.filter((msg) => !msg.ouvert).length ?? 0

  return (
    <section aria-labelledby="admin-reception-title">
      <PageHeader kicker="Dashboard d’administration" title="Boîte de réception" titleId="admin-reception-title" />

      <CopperPanel className="admin-block">
        {error && <StatusMessage tone="error">{error}</StatusMessage>}
        <AsyncContent data={messages.data} loading={messages.loading} error={messages.error} onRetry={messages.reload}>
          {(data) =>
            data.length === 0 ? (
              <p className="reception__empty">
                <i className="fa-solid fa-envelope-open" aria-hidden="true" />
                Aucune missive reçue.
              </p>
            ) : (
              <>
                <p className="reception__compteur">
                  {aTraiter === 0
                    ? 'Toutes les missives ont été traitées.'
                    : `${aTraiter} missive${aTraiter > 1 ? 's' : ''} à traiter sur ${data.length}.`}
                </p>
                <ul className="reception__list">
                  {data.map((msg) => (
                    <li
                      key={msg.id}
                      className={`reception__item reception__item--${msg.sujet}${msg.ouvert ? ' reception__item--traite' : ''}`}
                    >
                      <header className="reception__head">
                        <strong className="reception__nom">{msg.nom}</strong>
                        <a href={`mailto:${msg.email}`} className="text-link reception__email">{msg.email}</a>
                        <span className="reception__sujet">{SUJETS[msg.sujet] ?? msg.sujet}</span>
                        <time className="reception__date" dateTime={msg.date_envoi}>{formatDate(msg.date_envoi)}</time>
                      </header>

                      <p className="reception__contenu">{msg.contenu}</p>

                      {msg.ouvert && (
                        <span className="reception__tampon">Traité</span>
                      )}

                      <footer className="reception__actions">
                        <button
                          type="button"
                          className="reception__toggle"
                          onClick={() => void toggleOuvert(msg)}
                          disabled={pending === msg.id}
                          aria-label={
                            msg.ouvert ? `Rouvrir le message de ${msg.nom}` : `Marquer le message de ${msg.nom} comme traité`
                          }
                        >
                          <i className={`fa-solid ${msg.ouvert ? 'fa-rotate-left' : 'fa-stamp'}`} aria-hidden="true" />
                          {msg.ouvert ? 'Rouvrir' : 'Marquer comme traité'}
                        </button>
                      </footer>
                    </li>
                  ))}
                </ul>
              </>
            )
          }
        </AsyncContent>
      </CopperPanel>
    </section>
  )
}
