import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../config/permissions'
import { useAsync } from '../hooks/useAsync'
import { errorMessage } from '../services/http'
import { fetchVotes, voter } from '../services/votes'
import { formatDateTime } from '../utils/format'
import type { VoteSujet } from '../types/votes'
// ⚠️ À vérifier : chemins des composants UI (voir components/ui/)
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { Button } from '../components/ui/Button'
import { ButtonLink } from '../components/ui/ButtonLink'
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
      <p>
        {sujet.ouvert ? <Badge tone="ok">Ouvert</Badge> : <Badge tone="muted">Clos</Badge>}
        {sujet.date_cloture && <> Clôture : {formatDateTime(sujet.date_cloture)}</>}
      </p>
      {sujet.description && <p>{sujet.description}</p>}

      {afficherFormulaire ? (
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>{sujet.titre}</legend>
            {sujet.options.map((option) => (
              <label key={option.id}>
                <input
                  type="radio"
                  name={`vote-${sujet.id}`}
                  value={option.id}
                  checked={choix === option.id}
                  onChange={() => setChoix(option.id)}
                />{' '}
                {option.libelle}
              </label>
            ))}
          </fieldset>
          <Button type="submit" disabled={choix === null || pending}>
            Voter
          </Button>
        </form>
      ) : (
        <>
          <ul>
            {sujet.options.map((option) => {
              const labelId = `vote-${sujet.id}-option-${option.id}`
              const estMonChoix = sujet.monVote === option.id
              return (
                <li key={option.id}>
                  <span id={labelId}>{option.libelle}</span>{' '}
                  <meter aria-labelledby={labelId} min={0} max={100} value={option.pourcentage} />{' '}
                  <span>
                    {option.pourcentage} % ({option.votes} voix)
                  </span>{' '}
                  {estMonChoix && <Badge tone="brass">Votre choix</Badge>}
                </li>
              )
            })}
          </ul>
          <p>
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
          <ul>
            {liste.map((sujet) => (
              <li key={sujet.id}>
                <SujetCard sujet={sujet} onVoted={remplacerSujet} />
              </li>
            ))}
          </ul>
        )}
      </AsyncContent>
    </>
  )
}
