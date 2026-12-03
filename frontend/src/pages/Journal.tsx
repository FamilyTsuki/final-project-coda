import { useState } from 'react'
import { Link } from 'react-router'
import { useAsync } from '../hooks/useAsync'
import { useInterval } from '../hooks/useInterval'
import { fetchJournal, fetchJournalStats } from '../services/colony'
import type { JournalCategory, JournalEntry } from '../types/colony'
import { formatNumber, formatTime } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { FilterChips } from '../components/ui/FilterChips'
import { AsyncContent } from '../components/ui/AsyncContent'
import { Badge, type BadgeTone } from '../components/ui/Badge'
import '../assets/css/colony.css'

type Filter = 'all' | JournalCategory

const REFRESH_MS = 10000

const FILTERS = [
  { value: 'all', label: 'Tout' },
  { value: 'commerce', label: 'Commerce' },
  { value: 'bourse', label: 'Bourse' },
  { value: 'chaudiere', label: 'Chaudière' },
  { value: 'alerte', label: 'Alertes' },
  { value: 'colonie', label: 'Colonie' },
] as const satisfies readonly { value: Filter; label: string }[]

const CATEGORY_STYLE: Record<JournalCategory, { label: string; tone: BadgeTone }> = {
  commerce: { label: 'Commerce', tone: 'ok' },
  bourse: { label: 'Bourse', tone: 'brass' },
  chaudiere: { label: 'Chaudière', tone: 'copper' },
  alerte: { label: 'Alerte', tone: 'danger' },
  colonie: { label: 'Colonie', tone: 'info' },
}

function JournalTimeline({ entries }: { entries: JournalEntry[] }) {
  return (
    <ol className="timeline">
      {entries.map((entry) => {
        const style = entry.categorie ? CATEGORY_STYLE[entry.categorie] : null
        return (
          <li key={entry.id} className={`timeline__item timeline__item--${entry.categorie ?? 'colonie'}`}>
            <time className="timeline__time" dateTime={entry.date_action}>
              {formatTime(entry.date_action)}
            </time>
            <span className="timeline__dot" aria-hidden="true" />
            <div className="timeline__content">
              {style && <Badge tone={style.tone}>{style.label}</Badge>}
              <p className="timeline__message">{entry.message}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function LiveStats() {
  const stats = useAsync((signal) => fetchJournalStats(signal), 'journal-stats')
  useInterval(stats.reload, REFRESH_MS)

  if (stats.error && stats.data === null) {
    return <p className="empty-state">Statistiques en direct indisponibles.</p>
  }
  if (stats.data === null) return null
  const rows = [
    { label: 'Citoyens connectés', value: stats.data.citoyens_connectes },
    { label: 'Transactions du jour', value: stats.data.transactions_jour },
    { label: 'Alertes (24 h)', value: stats.data.alertes_24h },
    { label: 'Notes de quart', value: stats.data.notes_quart },
  ]
  return (
    <dl className="live-stats">
      {rows.map((row) => (
        <div key={row.label} className="live-stats__row">
          <dt>{row.label}</dt>
          <dd>{formatNumber(row.value)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function Journal() {
  const [filter, setFilter] = useState<Filter>('all')
  const journal = useAsync(
    (signal) => fetchJournal(filter === 'all' ? undefined : filter, signal),
    `journal-${filter}`,
  )
  useInterval(journal.reload, REFRESH_MS)

  return (
    <section className="journal" aria-labelledby="journal-title">
      <PageHeader kicker="Flux public de la colonie" title="Journal des survivants" titleId="journal-title" />

      <div className="journal__layout">
        <CopperPanel className="journal__feed">
          <FilterChips label="Filtrer le journal" options={FILTERS} value={filter} onChange={setFilter} />
          <div aria-live="polite" aria-busy={journal.loading}>
            <AsyncContent
              data={journal.data}
              loading={journal.loading}
              error={journal.error}
              onRetry={journal.reload}
              loadingLabel="Déchiffrage du journal…"
              isEmpty={(entries) => entries.length === 0}
              empty="Aucune entrée pour ce filtre."
            >
              {(entries) => <JournalTimeline entries={entries} />}
            </AsyncContent>
          </div>
          <p className="journal__privacy">Le journal ne contient aucune donnée personnelle.</p>
        </CopperPanel>

        <div className="journal__aside">
          <CopperPanel as="aside" title="En direct">
            <p className="journal__live">
              <span className={`live-dot${journal.error ? ' live-dot--off' : ''}`} aria-hidden="true" />
              {journal.error ? 'Flux interrompu' : `Actualisation toutes les ${REFRESH_MS / 1000} s`}
            </p>
            <LiveStats />
          </CopperPanel>
          <CopperPanel as="nav" title="Raccourcis">
            <ul className="shortcuts">
              <li>
                <Link to="/moniteur" className="text-link">Ouvrir le moniteur de soufre</Link>
              </li>
              <li>
                <Link to="/planning" className="text-link">Voir le planning</Link>
              </li>
              <li>
                <Link to="/" className="text-link">Retour au comptoir</Link>
              </li>
              <li>
                <Link to="/contact" className="text-link">Écrire au bureau de poste</Link>
              </li>
            </ul>
          </CopperPanel>
        </div>
      </div>
    </section>
  )
}
