import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { ColonyEvent } from '../../types/colony'
import { DayEventsModal } from './DayEventsModal'
import {
  WEEKDAY_LABELS,
  addDays,
  addMonths,
  dayLabel,
  isSameDay,
  startOfWeek,
} from '../../utils/calendar'
import { formatTime } from '../../utils/format'
import { BUSY_DAY_THRESHOLD, eventTone, eventsOn } from './eventTypes'
import '../../assets/css/colony.css'

type MonthCalendarProps = {
  days: readonly Date[]
  month: Date | null
  events: readonly ColonyEvent[]
  selected: Date
  today: Date
  expanded: boolean
  onSelect: (day: Date) => void
  onOpen?: (day: Date) => void
}

const PREVIEW_LIMIT = 2

function targetDay(key: string, day: Date): Date | null {
  switch (key) {
    case 'ArrowLeft':
      return addDays(day, -1)
    case 'ArrowRight':
      return addDays(day, 1)
    case 'ArrowUp':
      return addDays(day, -7)
    case 'ArrowDown':
      return addDays(day, 7)
    case 'Home':
      return startOfWeek(day)
    case 'End':
      return addDays(startOfWeek(day), 6)
    case 'PageUp':
      return addMonths(day, -1)
    case 'PageDown':
      return addMonths(day, 1)
    default:
      return null
  }
}

export function MonthCalendar({
  days,
  month,
  events,
  selected,
  today,
  expanded,
  onSelect,
  onOpen,
}: MonthCalendarProps) {
  const gridRef = useRef<HTMLUListElement>(null)
  const moveFocus = useRef(false)
  const [modalDay, setModalDay] = useState<Date | null>(null)

  let focusable = selected
  if (!days.some((day) => isSameDay(day, selected))) {
    focusable = days[0]
  }

  useEffect(() => {
    if (!moveFocus.current) {
      return
    }
    moveFocus.current = false
    gridRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus()
  }, [selected, days])

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const next = targetDay(event.key, day)
    if (!next) {
      return
    }
    event.preventDefault()
    moveFocus.current = true
    onSelect(next)
  }

  return (
    <>
      <div className={`calendar${expanded ? ' calendar--week' : ''}`}>
        <div className="calendar__weekdays" aria-hidden="true">
          {WEEKDAY_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <p id="calendar-help" className="visually-hidden">
          Flèches pour changer de jour, haut et bas pour changer de semaine, Page précédente et Page
          suivante pour changer de mois. Entrée ou Espace pour ouvrir la liste des événements du
          jour.
        </p>
        <ul ref={gridRef} className="calendar__grid" aria-label="Jours du calendrier">
          {days.map((day) => {
            const dayEvents = eventsOn(events, day)
            const busy = dayEvents.length >= BUSY_DAY_THRESHOLD
            const outside = month !== null && day.getMonth() !== month.getMonth()
            const shown = expanded ? dayEvents : dayEvents.slice(0, PREVIEW_LIMIT)
            const hidden = dayEvents.length - shown.length
            const classes = [
              'calendar__day',
              busy && 'calendar__day--busy',
              outside && 'calendar__day--outside',
              isSameDay(day, today) && 'calendar__day--today',
              isSameDay(day, selected) && 'calendar__day--selected',
            ]
              .filter(Boolean)
              .join(' ')
            let tabIndex = -1
            if (isSameDay(day, focusable)) {
              tabIndex = 0
            }
            let summary = `${dayLabel(day)}, aucun événement`
            if (dayEvents.length === 1) {
              summary = `${dayLabel(day)}, 1 événement : ${dayEvents[0].titre}`
            }
            if (dayEvents.length > 1) {
              const titles = dayEvents.map((event) => event.titre).join(', ')
              summary = `${dayLabel(day)}, ${dayEvents.length} événements : ${titles}`
            }
            if (busy) {
              summary = `${summary}, jour de haute pression`
            }
            return (
              <li key={day.toISOString()} className={classes}>
                <button
                  type="button"
                  className="calendar__day-button"
                  tabIndex={tabIndex}
                  aria-pressed={isSameDay(day, selected)}
                  aria-haspopup="dialog"
                  aria-describedby="calendar-help"
                  onClick={() => {
                    onSelect(day)
                    setModalDay(day)
                    onOpen?.(day)
                  }}
                  onKeyDown={(event) => onKeyDown(event, day)}
                >
                  <span className="visually-hidden">{summary}</span>
                  <span className="calendar__day-number" aria-hidden="true">
                    {day.getDate()}
                    {busy && <i className="fa-solid fa-gauge-high calendar__pressure" />}
                  </span>
                  <span className="calendar__events" aria-hidden="true">
                    {shown.map((event) => (
                      <span
                        key={event.id}
                        className={`calendar__event calendar__event--${eventTone(event)}`}
                      >
                        {expanded && (
                          <span className="calendar__event-time">
                            {formatTime(event.date_debut)}
                          </span>
                        )}
                        {event.titre}
                      </span>
                    ))}
                    {hidden > 0 && <span className="calendar__more">+{hidden}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <DayEventsModal day={modalDay} events={events} onClose={() => setModalDay(null)} />
    </>
  )
}
