import type { ColonyEvent, EventType } from '../../types/colony'
import { isSameDay } from '../../utils/calendar'

export const BUSY_DAY_THRESHOLD = 3

export const EVENT_TYPES: readonly { value: EventType; label: string }[] = [
  { value: 'ravitaillement', label: 'Ravitaillement' },
  { value: 'maintenance', label: 'Maintenance chaudière' },
  { value: 'couvre_feu', label: 'Couvre-feu' },
  { value: 'conseil', label: 'Conseil de la Guilde' },
]

export function eventTone(event: ColonyEvent): string {
  const known = EVENT_TYPES.some((type) => type.value === event.type_evenement)
  return known ? event.type_evenement : 'autre'
}

export function eventsOn(events: readonly ColonyEvent[], day: Date): ColonyEvent[] {
  return events
    .filter((event) => isSameDay(new Date(event.date_debut), day))
    .sort((a, b) => a.date_debut.localeCompare(b.date_debut))
}
