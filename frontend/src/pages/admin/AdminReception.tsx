import { useAsync } from '../../hooks/useAsync'
import { fetchContactMessages } from '../../services/admin'
import { formatDate } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import '../../assets/css/admin.css'

const SUJETS: Record<string, string> = {
  commande: 'Commande',
  produit: 'Produit',
  compte: 'Compte',
  autre: 'Autre',
}

export function AdminReception() {
  const messages = useAsync((signal) => fetchContactMessages(signal), 'admin-reception')

  return (
    <section aria-labelledby="admin-reception-title">
      <PageHeader kicker="Dashboard d’administration" title="Boîte de réception" titleId="admin-reception-title" />

      <CopperPanel className="admin-block">
        <AsyncContent data={messages.data} loading={messages.loading} error={messages.error} onRetry={messages.reload}>
          {(data) =>
            data.length === 0 ? (
              <p>Aucune missive reçue.</p>
            ) : (
              <ul className="reception__list">
                {data.map((msg) => (
                  <li key={msg.id} className="reception__item">
                    <header className="reception__head">
                      <strong>{msg.nom}</strong>
                      <a href={`mailto:${msg.email}`} className="text-link">{msg.email}</a>
                      <span className="reception__sujet">{SUJETS[msg.sujet] ?? msg.sujet}</span>
                      <time dateTime={msg.date_envoi}>{formatDate(msg.date_envoi)}</time>
                    </header>
                    <p className="reception__contenu">{msg.contenu}</p>
                  </li>
                ))}
              </ul>
            )
          }
        </AsyncContent>
      </CopperPanel>
    </section>
  )
}