import { useMemo, useState } from 'react'
import { useAsync } from '../hooks/useAsync'
import { fetchEvents } from '../services/colony'
import type { ColonyEvent } from '../types/colony'
import {
  addDays,
  addMonths,
  buildMonthGrid,
  buildWeek,
  dayLabel,
  monthKey,
  monthLabel,
  startOfMonth,
} from '../utils/calendar'
import { formatTime } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { Button } from '../components/ui/Button'
import { FilterChips } from '../components/ui/FilterChips'
import { GearSpinner } from '../components/ui/GearSpinner'
import { StatusMessage } from '../components/ui/StatusMessage'
import { MonthCalendar } from '../components/planning/MonthCalendar'
import { ShiftNotes } from '../components/planning/ShiftNotes'
import { EVENT_TYPES, eventTone, eventsOn } from '../components/planning/eventTypes'
import '../assets/css/colony.css'

type View = 'mois' | 'semaine'

const VIEW_OPTIONS = [
  { value: 'mois', label: 'Mois' },
  { value: 'semaine', label: 'Semaine' },
] as const

export function Planning() {
  const [today] = useState(() => new Date())
  const [view, setView] = useState<View>('mois')
  const [selected, setSelected] = useState<Date>(today)
  const [month, setMonth] = useState<Date>(() => startOfMonth(today))

  const days = useMemo(
    () => (view === 'mois' ? buildMonthGrid(month) : buildWeek(selected)),
    [view, month, selected],
  )
  const months = useMemo(() => [...new Set(days.map(monthKey))], [days])

  const events = useAsync<ColonyEvent[]>(
    async (signal) => (await Promise.all(months.map((key) => fetchEvents(key, signal)))).flat(),
    months.join(','),
  )

  const navigate = (direction: 1 | -1) => {
    if (view === 'mois') {
      setMonth((current) => addMonths(current, direction))
      return
    }
    const next = addDays(selected, direction * 7)
    setSelected(next)
    setMonth(startOfMonth(next))
  }

  const goToday = () => {
    setSelected(today)
    setMonth(startOfMonth(today))
  }

  const selectDay = (day: Date) => {
    setSelected(day)
    setMonth(startOfMonth(day))
  }

  const dayEvents = eventsOn(events.data ?? [], selected)
  const periodLabel = view === 'mois' ? monthLabel(month) : `Semaine du ${dayLabel(days[0])}`

  return (
    <section className="planning" aria-labelledby="planning-title">
      <PageHeader
        kicker="Éphémérides & notes de quart"
        title="Chronomètre de la colonie"
        titleId="planning-title"
      />

      <div className="planning__layout">
        <CopperPanel className="planning__calendar">
          <div className="planning__toolbar">
            <div className="planning__period">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(-1)}
                aria-label={view === 'mois' ? 'Mois précédent' : 'Semaine précédente'}
              >
                ‹
              </Button>
              <h2 className="planning__month" aria-live="polite">
                {periodLabel}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate(1)}
                aria-label={view === 'mois' ? 'Mois suivant' : 'Semaine suivante'}
              >
                ›
              </Button>
              <Button variant="ghost" size="sm" onClick={goToday}>
                Aujourd’hui
              </Button>
            </div>
            <FilterChips
              label="Choisir la vue"
              options={VIEW_OPTIONS}
              value={view}
              onChange={setView}
            />
          </div>

          {events.error && (
            <StatusMessage
              tone="error"
              action={
                <Button variant="ghost" size="sm" onClick={events.reload}>
                  Réessayer
                </Button>
              }
            >
              {events.error}
            </StatusMessage>
          )}
          {events.loading && events.data === null ? (
            <GearSpinner label="Lecture des éphémérides…" />
          ) : (
            <MonthCalendar
              days={days}
              month={view === 'mois' ? month : null}
              events={events.data ?? []}
              selected={selected}
              today={today}
              expanded={view === 'semaine'}
              onSelect={selectDay}
            />
          )}

          <ul className="planning__legend" aria-label="Légende">
            {EVENT_TYPES.map((type) => (
              <li key={type.value}>
                <span className={`legend-dot legend-dot--${type.value}`} aria-hidden="true" />
                {type.label}
              </li>
            ))}
            <li>
              <i className="fa-solid fa-gauge-high legend-pressure" aria-hidden="true" /> Jour de
              haute pression
            </li>
          </ul>
        </CopperPanel>

        <CopperPanel as="section" title="Notes de quart" className="planning__notes">
          <p className="planning__date">{dayLabel(selected)}</p>
          <ShiftNotes date={selected} />
          <h3 className="planning__subtitle">Événements du jour</h3>
          {dayEvents.length === 0 ? (
            <p className="empty-state">Aucun événement prévu.</p>
          ) : (
            <ul className="day-events">
              {dayEvents.map((event) => (
                <li
                  key={event.id}
                  className={`day-events__item day-events__item--${eventTone(event)}`}
                >
                  <time dateTime={event.date_debut}>{formatTime(event.date_debut)}</time>
                  <span>{event.titre}</span>
                </li>
              ))}
            </ul>
          )}
        </CopperPanel>
      </div>
    </section>
  )
}
