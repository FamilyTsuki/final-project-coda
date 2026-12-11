import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../config/permissions'
import { useAsync } from '../hooks/useAsync'
import { errorMessage } from '../services/http'
import { fetchVotes, voter } from '../services/votes'
import { formatDateTime } from '../utils/format'
import type { VoteSujet } from '../types/votes'
import '../assets/css/Votes.css'
// ⚠️ À vérifier : chemins des composants UI (voir components/ui/)
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { StatusMessage } from '../components/ui/StatusMessage'
import { AsyncContent } from '../components/ui/AsyncContent'

type Feedback = { tone: 'success' | 'error'; text: string }

type SujetCardProps = {
  sujet: VoteSujet
  onVoted: (sujet: VoteSujet) => void
}

function SujetCard({ sujet, onVoted }: SujetCardProps) {
  const { user } = useAuth()
  const [choix, setChoix] = useState<number | null>(null)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)

  const peutVoter = hasPermission(user?.role, 'votes:cast')
  const afficherFormulaire = peutVoter && sujet.ouvert && sujet.monVote === null
  const inviterAuLogin = !user && sujet.ouvert

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (choix === null) return
    setPending(true)
    setFeedback(null)
    try {
      const sujetAJour = await voter(sujet.id, choix)
      onVoted(sujetAJour)
      setFeedback({ tone: 'success', text: 'Votre vote a bien été enregistré.' })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  return (
    <CopperPanel title={sujet.titre}>
      <p className="votes__meta">
        {sujet.ouvert ? <Badge tone="ok">Ouvert</Badge> : <Badge tone="muted">Clos</Badge>}
        {sujet.date_cloture && <> Clôture : {formatDateTime(sujet.date_cloture)}</>}
      </p>
      {sujet.description && <p className="votes__description">{sujet.description}</p>}

      {afficherFormulaire ? (
        <form className="votes__form" onSubmit={handleSubmit}>
          <fieldset className="votes__fieldset">
            <legend className="votes__sr">{sujet.titre}</legend>
            {sujet.options.map((option) => (
              <label
                key={option.id}
                className={`votes__option${choix === option.id ? ' votes__option--on' : ''}`}
              >
                <input
                  type="radio"
                  name={`vote-${sujet.id}`}
                  value={option.id}
                  checked={choix === option.id}
                  onChange={() => setChoix(option.id)}
                />
                <span>{option.libelle}</span>
              </label>
            ))}
          </fieldset>
          <Button type="submit" disabled={choix === null || pending}>
            Voter
          </Button>
        </form>
      ) : (
        <>
          <ul className="votes__results">
            {sujet.options.map((option) => {
              const labelId = `vote-${sujet.id}-option-${option.id}`
              const estMonChoix = sujet.monVote === option.id
              return (
                <li key={option.id} className={`votes__result${estMonChoix ? ' votes__result--mine' : ''}`}>
                  <span id={labelId} className="votes__result-label">
                    {option.libelle}
                  </span>
                  {estMonChoix && <Badge tone="brass">Votre choix</Badge>}
                  <meter
                    className="votes__meter"
                    aria-labelledby={labelId}
                    min={0}
                    max={100}
                    value={option.pourcentage}
                  />
                  <span className="votes__result-score">
                    {option.pourcentage} % ({option.votes} voix)
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="votes__total">
            {sujet.totalVotes} {sujet.totalVotes > 1 ? 'votes' : 'vote'} au total
          </p>
        </>
      )}

      {inviterAuLogin && <ButtonLink to="/login">Connectez-vous pour voter</ButtonLink>}
      {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
    </CopperPanel>
  )
}

export function Votes() {
  const votes = useAsync((signal) => fetchVotes(signal), 'votes')

  const remplacerSujet = (sujetAJour: VoteSujet) =>
    votes.setData((precedents) =>
      (precedents ?? []).map((s) => (s.id === sujetAJour.id ? sujetAJour : s)),
    )

  return (
    <>
      <div className="votes">
      <PageHeader kicker="Conseil de la colonie" title="Votes" />
      <AsyncContent
        data={votes.data}
        loading={votes.loading}
        error={votes.error}
        onRetry={votes.reload}
        isEmpty={(liste) => liste.length === 0}
        empty="Aucun sujet soumis au vote pour le moment."
      >
        {(liste) => (
          <ul className="votes__list">
            {liste.map((sujet) => (
              <li key={sujet.id}>
                <SujetCard sujet={sujet} onVoted={remplacerSujet} />
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
      </div>
    </>
  )
}