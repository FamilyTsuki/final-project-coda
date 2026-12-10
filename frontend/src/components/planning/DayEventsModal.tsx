import { useEffect, useRef } from 'react'
import type { ColonyEvent } from '../../types/colony'
import { dayLabel } from '../../utils/calendar'
import { formatTime } from '../../utils/format'
import { eventTone, eventsOn } from './eventTypes'
import '../../assets/css/colony.css'
import '../../assets/css/day-modal.css'

type DayEventsModalProps = {
  day: Date | null
  events: readonly ColonyEvent[]
  onClose: () => void
}

export function DayEventsModal({ day, events, onClose }: DayEventsModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (day && !dialog.open) dialog.showModal()
    if (!day && dialog.open) dialog.close()
  }, [day])

  const dayEvents = day ? eventsOn(events, day) : []

  return (
    <dialog
      ref={ref}
      className="day-modal"
      aria-labelledby="day-modal-title"
      onClose={onClose}
      onClick={(event) => {
        // clic sur le fond sombre = fermeture
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="day-modal__content">
        <header className="day-modal__header">
          <h2 id="day-modal-title" className="day-modal__title">
            {day ? dayLabel(day) : ''}
          </h2>
          <button type="button" className="day-modal__close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </header>

        {dayEvents.length === 0 ? (
          <p className="empty-state">Aucun événement ce jour-là.</p>
        ) : (
          <ul className="day-modal__list">
            {dayEvents.map((event) => (
              <li key={event.id} className={`day-modal__item day-modal__item--${eventTone(event)}`}>
                <span className="day-modal__time">{formatTime(event.date_debut)}</span>
                <span>{event.titre}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  )
}
