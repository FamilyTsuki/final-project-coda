import { useState, type FormEvent } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { createColonyEvent, deleteColonyEvent, fetchAllEvents, type ColonyEventInput } from '../../services/colony'
import { errorMessage } from '../../services/http'
import type { ColonyEvent, EventType } from '../../types/colony'
import { EVENT_TYPES } from '../../components/planning/eventTypes'
import { formatDateTime } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { SelectField, TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'

type FormValues = {
  titre: string
  type_evenement: EventType
  date_debut: string
  date_fin: string
}

const INITIAL: FormValues = { titre: '', type_evenement: 'ravitaillement', date_debut: '', date_fin: '' }

type Errors = Partial<Record<'titre' | 'date_debut' | 'date_fin', string>>

function validate(values: FormValues): Errors {
  const errors: Errors = {}
  const titleLength = values.titre.trim().length
  if (titleLength < 2 || titleLength > 100) {
    errors.titre = 'Le titre doit contenir entre 2 et 100 caractères.'
  }
  if (values.date_debut === '') {
    errors.date_debut = 'La date de début est obligatoire.'
  }
  if (values.date_fin !== '' && values.date_debut !== '' && values.date_fin < values.date_debut) {
    errors.date_fin = 'La fin doit être après le début.'
  }
  return errors
}

function toInput(values: FormValues): ColonyEventInput {
  let endDate: string | null = null
  if (values.date_fin !== '') {
    endDate = new Date(values.date_fin).toISOString()
  }
  return {
    titre: values.titre.trim(),
    type_evenement: values.type_evenement,
    date_debut: new Date(values.date_debut).toISOString(),
    date_fin: endDate,
  }
}

function typeLabel(type: string): string {
  const known = EVENT_TYPES.find((entry) => entry.value === type)
  if (known) {
    return known.label
  }
  return type
}

function formatEnd(event: ColonyEvent): string {
  if (event.date_fin === null) {
    return '—'
  }
  return formatDateTime(event.date_fin)
}

function sortByStart(events: ColonyEvent[]): ColonyEvent[] {
  return [...events].sort((first, second) => first.date_debut.localeCompare(second.date_debut))
}

export function AdminEvents() {
  const events = useAsync((signal) => fetchAllEvents(signal), 'admin-events')
  const [values, setValues] = useState<FormValues>(INITIAL)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setPending(true)
    setFeedback(null)
    try {
      const created = await createColonyEvent(toInput(values))
      events.setData((previous) => sortByStart([...(previous ?? []), created]))
      setValues(INITIAL)
      setFeedback({ tone: 'success', text: `Événement « ${created.titre} » planifié.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  const removeEvent = async (colonyEvent: ColonyEvent) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer l’événement « ${colonyEvent.titre} » ?`)) {
      return
    }
    setPendingDeleteId(colonyEvent.id)
    setFeedback(null)
    try {
      await deleteColonyEvent(colonyEvent.id)
      events.setData((previous) => (previous ?? []).filter((entry) => entry.id !== colonyEvent.id))
      setFeedback({ tone: 'success', text: `Événement « ${colonyEvent.titre} » supprimé.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingDeleteId(null)
    }
  }

  const columns: readonly Column<ColonyEvent>[] = [
    { key: 'titre', header: 'Titre', render: (row) => <strong>{row.titre}</strong> },
    { key: 'type', header: 'Type', render: (row) => typeLabel(row.type_evenement) },
    { key: 'debut', header: 'Début', render: (row) => formatDateTime(row.date_debut) },
    { key: 'fin', header: 'Fin', render: (row) => formatEnd(row) },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          variant="danger"
          size="sm"
          disabled={pendingDeleteId === row.id}
          onClick={() => void removeEvent(row)}
          aria-label={`Supprimer l’événement ${row.titre}`}
        >
          Supprimer
        </Button>
      ),
    },
  ]

  return (
    <section aria-labelledby="admin-events-title">
      <PageHeader kicker="Dashboard d’administration" title="Éphémérides" titleId="admin-events-title" />
      {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
      <div className="admin-grid admin-grid--wide">
        <CopperPanel title="Événements planifiés">
          <AsyncContent data={events.data} loading={events.loading} error={events.error} onRetry={events.reload}>
            {(data) => (
              <DataTable
                caption="Événements du calendrier"
                columns={columns}
                rows={data}
                rowKey={(row) => row.id}
                empty="Aucun événement planifié."
              />
            )}
          </AsyncContent>
        </CopperPanel>

        <CopperPanel title="Planifier un événement">
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Titre"
              required
              maxLength={100}
              value={values.titre}
              error={errors.titre}
              autoComplete="off"
              onChange={(event) => update('titre', event.target.value)}
            />
            <SelectField
              label="Type"
              options={EVENT_TYPES}
              value={values.type_evenement}
              onChange={(event) => update('type_evenement', event.target.value as EventType)}
            />
            <TextField
              label="Début"
              type="datetime-local"
              required
              value={values.date_debut}
              error={errors.date_debut}
              onChange={(event) => update('date_debut', event.target.value)}
            />
            <TextField
              label="Fin"
              type="datetime-local"
              min={values.date_debut}
              hint="Facultatif"
              value={values.date_fin}
              error={errors.date_fin}
              onChange={(event) => update('date_fin', event.target.value)}
            />
            <Button type="submit" disabled={pending}>
              Planifier l’événement
            </Button>
            <p className="admin-note">L’événement apparaît aussitôt dans le Planning de la colonie.</p>
          </form>
        </CopperPanel>
      </div>
    </section>
  )
}
