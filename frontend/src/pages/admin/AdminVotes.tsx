import { useState, type FormEvent } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { errorMessage } from '../../services/http'
import { cloturerVote, creerVote, fetchVotes, supprimerVote } from '../../services/votes'
import type { VoteSujet, VoteSujetInput } from '../../types/votes'
import '../../assets/css/admin.css' // à garder tel quel
// ⚠️ À vérifier : chemins/props des composants UI (copiez ceux d'AdminDiscounts.tsx)
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { TextField, TextAreaField } from '../../components/ui/FormFields'

type FormValues = {
  titre: string
  description: string
  dateCloture: string
  options: string[]
}

type Errors = {
  titre?: string
  description?: string
  dateCloture?: string
  options?: string
}

type Feedback = { tone: 'success' | 'error'; text: string }

const EMPTY_FORM: FormValues = { titre: '', description: '', dateCloture: '', options: ['', ''] }

// Mêmes règles que le backend
function validate(values: FormValues): Errors {
  const errors: Errors = {}

  const titre = values.titre.trim()
  if (titre.length < 3 || titre.length > 100) errors.titre = 'Le titre fait entre 3 et 100 caractères.'

  if (values.description.trim().length > 1000) errors.description = 'La description fait 1000 caractères maximum.'

  if (values.dateCloture) {
    const date = new Date(values.dateCloture)
    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
      errors.dateCloture = 'La date de clôture doit être dans le futur.'
    }
  }

  const propres = values.options.map((o) => o.trim())
  if (propres.length < 2 || propres.length > 6) errors.options = 'Entre 2 et 6 options.'
  else if (propres.some((o) => o.length === 0 || o.length > 100)) errors.options = 'Chaque option fait de 1 à 100 caractères.'
  else if (new Set(propres).size !== propres.length) errors.options = 'Deux options sont identiques.'

  return errors
}

export function AdminVotes() {
  const votes = useAsync((signal) => fetchVotes(signal), 'admin-votes')

  const [values, setValues] = useState<FormValues>(EMPTY_FORM)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [pendingActionId, setPendingActionId] = useState<number | null>(null)
  const [actionFeedback, setActionFeedback] = useState<Feedback | null>(null)

  // Remplace un sujet existant, ou l'ajoute en tête s'il est nouveau
  const remplacer = (sujet: VoteSujet) =>
    votes.setData((precedents) => {
      const liste = precedents ?? []
      return liste.some((s) => s.id === sujet.id)
        ? liste.map((s) => (s.id === sujet.id ? sujet : s))
        : [sujet, ...liste]
    })

  // --- Options : on crée toujours une nouvelle liste ---
  const ajouterOption = () => setValues((v) => ({ ...v, options: [...v.options, ''] }))
  const retirerOption = (index: number) =>
    setValues((v) => ({ ...v, options: v.options.filter((_, i) => i !== index) }))
  const modifierOption = (index: number, texte: string) =>
    setValues((v) => ({ ...v, options: v.options.map((o, i) => (i === index ? texte : o)) }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setFeedback(null)
    if (Object.keys(found).length > 0) return

    const input: VoteSujetInput = {
      titre: values.titre.trim(),
      options: values.options.map((o) => o.trim()),
    }
    if (values.description.trim()) input.description = values.description.trim()
    if (values.dateCloture) input.date_cloture = new Date(values.dateCloture).toISOString()

    setPending(true)
    try {
      const cree = await creerVote(input)
      remplacer(cree)
      setValues(EMPTY_FORM)
      setFeedback({ tone: 'success', text: 'Le sujet a été créé.' })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  const cloturer = async (sujet: VoteSujet) => {
    setPendingActionId(sujet.id)
    setActionFeedback(null)
    try {
      remplacer(await cloturerVote(sujet.id))
      setActionFeedback({ tone: 'success', text: `« ${sujet.titre} » est clôturé.` })
    } catch (caught) {
      setActionFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingActionId(null)
    }
  }

  const supprimer = async (sujet: VoteSujet) => {
    const ok = window.confirm(`Supprimer « ${sujet.titre} » ? Tous les votes seront effacés.`)
    if (!ok) return
    setPendingActionId(sujet.id)
    setActionFeedback(null)
    try {
      await supprimerVote(sujet.id)
      votes.setData((precedents) => (precedents ?? []).filter((s) => s.id !== sujet.id))
      setActionFeedback({ tone: 'success', text: `« ${sujet.titre} » est supprimé.` })
    } catch (caught) {
      setActionFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingActionId(null)
    }
  }

  const columns: Column<VoteSujet>[] = [
    { key: 'titre', header: 'Titre', render: (s) => s.titre },
    {
      key: 'statut',
      header: 'Statut',
      render: (s) => (s.ouvert ? <Badge tone="ok">Ouvert</Badge> : <Badge tone="muted">Clos</Badge>),
    },
    { key: 'votes', header: 'Votes', numeric: true, render: (s) => s.totalVotes },
    {
      key: 'actions',
      header: 'Actions',
      render: (s) => (
        <>
          {s.ouvert && (
            <Button size="sm" onClick={() => cloturer(s)} disabled={pendingActionId === s.id}>
              Clôturer {s.titre}
            </Button>
          )}{' '}
          <Button size="sm" variant="danger" onClick={() => supprimer(s)} disabled={pendingActionId === s.id}>
            Supprimer {s.titre}
          </Button>
        </>
      ),
    },
  ]

  return (
    <>
      <PageHeader kicker="Administration" title="Votes" />

      <CopperPanel title="Nouveau sujet">
        <form onSubmit={handleSubmit} noValidate>
          <TextField
            label="Titre"
            value={values.titre}
            onChange={(event) => setValues((v) => ({ ...v, titre: event.target.value }))}
            error={errors.titre}
          />
          <TextAreaField
            label="Description (facultative)"
            value={values.description}
            onChange={(event) => setValues((v) => ({ ...v, description: event.target.value }))}
            error={errors.description}
          />
          <TextField
            label="Date de clôture (facultative)"
            type="datetime-local"
            value={values.dateCloture}
            onChange={(event) => setValues((v) => ({ ...v, dateCloture: event.target.value }))}
            error={errors.dateCloture}
          />

          <fieldset>
            <legend>Options (2 à 6)</legend>
            {values.options.map((option, i) => (
              <div key={i}>
                <TextField
                  label={`Option ${i + 1}`}
                  value={option}
                  onChange={(event) => modifierOption(i, event.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => retirerOption(i)}
                  disabled={values.options.length <= 2}
                >
                  Retirer l'option {i + 1}
                </Button>
              </div>
            ))}
            {errors.options && <StatusMessage tone="error">{errors.options}</StatusMessage>}
            <Button type="button" variant="ghost" onClick={ajouterOption} disabled={values.options.length >= 6}>
              Ajouter une option
            </Button>
          </fieldset>

          <Button type="submit" disabled={pending}>
            Créer le sujet
          </Button>
          {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
        </form>
      </CopperPanel>

      {actionFeedback && <StatusMessage tone={actionFeedback.tone}>{actionFeedback.text}</StatusMessage>}

      <AsyncContent
        data={votes.data}
        loading={votes.loading}
        error={votes.error}
        onRetry={votes.reload}
        isEmpty={(liste) => liste.length === 0}
        empty="Aucun sujet."
      >
        {(liste) => (
          <DataTable caption="Sujets de vote" columns={columns} rows={liste} rowKey={(s) => s.id} empty="Aucun sujet." />
        )}
      </AsyncContent>
    </>
  )
}
