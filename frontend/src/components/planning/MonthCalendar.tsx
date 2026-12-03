import type { ColonyEvent } from '../../types/colony'
import { WEEKDAY_LABELS, dayLabel, isSameDay } from '../../utils/calendar'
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
}

const PREVIEW_LIMIT = 2

export function MonthCalendar({ days, month, events, selected, today, expanded, onSelect }: MonthCalendarProps) {
  return (
    <div className={`calendar${expanded ? ' calendar--week' : ''}`}>
      <div className="calendar__weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <ul className="calendar__grid" aria-label="Jours du calendrier">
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
          const summary = `${dayLabel(day)}, ${dayEvents.length} événement${dayEvents.length > 1 ? 's' : ''}${busy ? ', jour de haute pression' : ''}`
          return (
            <li key={day.toISOString()} className={classes}>
              <button
                type="button"
                className="calendar__day-button"
                aria-pressed={isSameDay(day, selected)}
                aria-label={summary}
                onClick={() => onSelect(day)}
              >
                <span className="calendar__day-number" aria-hidden="true">
                  {day.getDate()}
                  {busy && <i className="fa-solid fa-gauge-high calendar__pressure" />}
                </span>
                <span className="calendar__events" aria-hidden="true">
                  {shown.map((event) => (
                    <span key={event.id} className={`calendar__event calendar__event--${eventTone(event)}`}>
                      {expanded && <span className="calendar__event-time">{formatTime(event.date_debut)}</span>}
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
  )
}
