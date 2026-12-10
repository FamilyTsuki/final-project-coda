import { http } from './http'
import type {
  ColonyEvent,
  ContactInput,
  EventType,
  JournalCategory,
  JournalEntry,
  JournalStats,
  ShiftNote,
  ShiftNoteInput,
  SulfurReading,
} from '../types/colony'

export function fetchEvents(month: string, signal?: AbortSignal): Promise<ColonyEvent[]> {
  return http.get<ColonyEvent[]>('/events', { month }, signal)
}

export function fetchShiftNotes(date: string, signal?: AbortSignal): Promise<ShiftNote[]> {
  return http.get<ShiftNote[]>('/shift-notes', { date }, signal)
}

export function saveShiftNote(input: ShiftNoteInput): Promise<ShiftNote> {
  return http.post<ShiftNote>('/shift-notes', input)
}

export function fetchJournal(categorie: JournalCategory | undefined, signal?: AbortSignal): Promise<JournalEntry[]> {
  return http.get<JournalEntry[]>('/journal', { categorie }, signal)
}

export function fetchJournalStats(signal?: AbortSignal): Promise<JournalStats> {
  return http.get<JournalStats>('/journal/stats', undefined, signal)
}

export function fetchCurrentSulfur(signal?: AbortSignal): Promise<SulfurReading> {
  return http.get<SulfurReading>('/sulfur/current', undefined, signal)
}

export function fetchSulfurHistory(minutes: number, signal?: AbortSignal): Promise<SulfurReading[]> {
  return http.get<SulfurReading[]>('/sulfur/history', { minutes }, signal)
}

export function sendContactMessage(input: ContactInput): Promise<{ message: string }> {
  return http.post<{ message: string }>('/contact', input)
}

export type ColonyEventInput = {
  titre: string
  type_evenement: EventType
  date_debut: string
  date_fin: string | null
}

export function fetchAllEvents(signal?: AbortSignal): Promise<ColonyEvent[]> {
  return http.get<ColonyEvent[]>('/events', undefined, signal)
}

export function createColonyEvent(input: ColonyEventInput): Promise<ColonyEvent> {
  return http.post<ColonyEvent>('/events', input)
}

export function deleteColonyEvent(eventId: number): Promise<void> {
  return http.delete<void>(`/events/${eventId}`)
}
