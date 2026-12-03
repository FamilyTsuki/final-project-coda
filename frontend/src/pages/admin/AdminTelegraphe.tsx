import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useChat } from '../../hooks/useChat'
import { roleLabel } from '../../config/permissions'
import { CHAT_MAX_LENGTH } from '../../services/chat'
import { errorMessage } from '../../services/http'
import type { ChatConnectionState, ChatMessage } from '../../types/chat'
import { formatTime, initials } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { Button } from '../../components/ui/Button'
import { GearSpinner } from '../../components/ui/GearSpinner'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'

const CONNECTION_LABELS: Record<ChatConnectionState, string> = {
  connecting: 'Connexion au télégraphe…',
  connected: 'WebSocket connecté',
  disconnected: 'Déconnecté — envoi par relais HTTP',
  error: 'Liaison WebSocket impossible — envoi par relais HTTP',
}

function MessageBubble({ message, mine }: { message: ChatMessage; mine: boolean }) {
  const author = message.comptes__users
  const name = author?.pseudo ?? 'Citoyen disparu'
  return (
    <li className={`chat-message${mine ? ' chat-message--mine' : ''}`}>
      {!mine && (
        <span className="chat-message__avatar" aria-hidden="true">
          {initials(name)}
        </span>
      )}
      <div className="chat-message__bubble">
        <p className="chat-message__meta">
          <span className="chat-message__author">{mine ? 'Vous' : name}</span>
          {author && <span className="chat-message__role">{roleLabel(author.role)}</span>}
          <time dateTime={message.date_envoie}>{formatTime(message.date_envoie)}</time>
        </p>
        <p className="chat-message__text">{message.contenu}</p>
      </div>
    </li>
  )
}

export function AdminTelegraphe() {
  const { user } = useAuth()
  const { messages, loading, error, connection, send } = useChat()
  const [draft, setDraft] = useState('')
  const [sendError, setSendError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages.length])

  const submit = async () => {
    const value = draft.trim()
    if (!value || value.length > CHAT_MAX_LENGTH) return
    setPending(true)
    setSendError(null)
    try {
      await send(value)
      setDraft('')
    } catch (caught) {
      setSendError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      void submit()
    }
  }

  return (
    <section className="telegraph" aria-labelledby="telegraph-title">
      <PageHeader kicker="Chat interne · admins & éditeurs" title="Télégraphe de l’ombre" titleId="telegraph-title" />

      <CopperPanel className="telegraph__panel">
        <div className="telegraph__header">
          <h2 className="telegraph__channel"># atelier</h2>
          <p className={`telegraph__status telegraph__status--${connection}`} role="status">
            <span className="telegraph__status-dot" aria-hidden="true" />
            {CONNECTION_LABELS[connection]}
          </p>
        </div>

        {error && <StatusMessage tone="error">{error}</StatusMessage>}

        {loading && messages.length === 0 ? (
          <GearSpinner label="Réception des dépêches…" />
        ) : (
          <ol className="telegraph__messages" ref={listRef} aria-live="polite" aria-label="Messages du canal atelier" tabIndex={0}>
            {messages.length === 0 && <li className="empty-state">Aucun message pour l’instant.</li>}
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} mine={message.auteur_id === user?.id} />
            ))}
          </ol>
        )}

        <form className="telegraph__form" onSubmit={handleSubmit}>
          <label htmlFor="telegraph-input" className="visually-hidden">
            Écrire un message sur # atelier
          </label>
          <textarea
            id="telegraph-input"
            className="field__control telegraph__input"
            placeholder="Écrire un message sur # atelier…"
            rows={2}
            maxLength={CHAT_MAX_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-describedby="telegraph-count"
          />
          <span id="telegraph-count" className="telegraph__count">
            {draft.length} / {CHAT_MAX_LENGTH}
          </span>
          <Button type="submit" disabled={pending || draft.trim() === ''}>
            Envoyer
          </Button>
        </form>
        {sendError && <StatusMessage tone="error">{sendError}</StatusMessage>}
      </CopperPanel>
    </section>
  )
}
