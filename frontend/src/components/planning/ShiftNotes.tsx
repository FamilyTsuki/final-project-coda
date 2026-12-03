import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { hasPermission } from '../../config/permissions'
import { fetchShiftNotes, saveShiftNote } from '../../services/colony'
import { errorMessage } from '../../services/http'
import type { ShiftKind, ShiftNote } from '../../types/colony'
import { formatTime, toIsoDate } from '../../utils/format'
import { Button } from '../ui/Button'
import { TextAreaField } from '../ui/FormFields'
import { StatusMessage } from '../ui/StatusMessage'
import { GearSpinner } from '../ui/GearSpinner'
import '../../assets/css/colony.css'

const SHIFTS: readonly { value: ShiftKind; label: string }[] = [
  { value: 'matin', label: 'Quart du matin · 06:00 – 14:00' },
  { value: 'soir', label: 'Quart du soir · 14:00 – 22:00' },
]

function ShiftEditor({ date, shift, note, onSaved }: { date: string; shift: (typeof SHIFTS)[number]; note: ShiftNote | undefined; onSaved: (note: ShiftNote) => void }) {
  const [content, setContent] = useState(note?.contenu ?? '')
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = content.trim()
    if (!value) return
    setPending(true)
    setFeedback(null)
    try {
      const saved = await saveShiftNote({ jour: date, quart: shift.value, contenu: value })
      onSaved(saved)
      setFeedback({ tone: 'success', text: 'Note consignée.' })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="shift" onSubmit={handleSubmit}>
      <TextAreaField
        label={shift.label}
        value={content}
        placeholder="Consignez vos observations…"
        maxLength={2000}
        onChange={(event) => setContent(event.target.value)}
        hint={note?.date_modification ? `Consigné${note.auteur ? ` par ${note.auteur}` : ''} · ${formatTime(note.date_modification)}` : undefined}
      />
      <Button type="submit" variant="ghost" size="sm" disabled={pending || content.trim() === ''}>
        Consigner la note
      </Button>
      {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
    </form>
  )
}

export function ShiftNotes({ date }: { date: Date }) {
  const { user } = useAuth()
  const canWrite = hasPermission(user?.role, 'shifts:write')
  const isoDate = toIsoDate(date)
  const notes = useAsync(
    (signal) => (canWrite ? fetchShiftNotes(isoDate, signal) : Promise.resolve<ShiftNote[]>([])),
    `notes-${isoDate}-${canWrite}`,
  )

  if (!canWrite) {
    return (
      <p className="empty-state">
        <Link to="/login" className="text-link">
          Connectez-vous
        </Link>{' '}
        pour consigner vos notes de quart.
      </p>
    )
  }

  if (notes.loading && notes.data === null) return <GearSpinner label="Lecture du registre…" />
  if (notes.error) return <StatusMessage tone="error">{notes.error}</StatusMessage>

  const replaceNote = (saved: ShiftNote) =>
    notes.setData((previous) => [...(previous ?? []).filter((entry) => entry.quart !== saved.quart), saved])

  return (
    <div className="shifts">
      {SHIFTS.map((shift) => (
        <ShiftEditor
          key={`${isoDate}-${shift.value}`}
          date={isoDate}
          shift={shift}
          note={notes.data?.find((entry) => entry.quart === shift.value)}
          onSaved={replaceNote}
        />
      ))}
      <p className="shifts__notice">Enregistré via l’API — lié à votre identifiant, visible par vous seul.</p>
    </div>
  )
}
