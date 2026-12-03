export const WEEKDAY_LABELS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'] as const

const monthFormat = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })
const dayLabelFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1)
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount)
}

export function startOfWeek(date: Date): Date {
  const offset = (date.getDay() + 6) % 7
  return addDays(date, -offset)
}

export function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(date: Date): string {
  const text = monthFormat.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function dayLabel(date: Date): string {
  const text = dayLabelFormat.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function buildMonthGrid(month: Date): Date[] {
  const first = startOfWeek(startOfMonth(month))
  const last = addDays(new Date(month.getFullYear(), month.getMonth() + 1, 1), -1)
  const days: Date[] = []
  for (let cursor = first; cursor <= last || days.length % 7 !== 0; cursor = addDays(cursor, 1)) {
    days.push(cursor)
  }
  return days
}

export function buildWeek(date: Date): Date[] {
  const first = startOfWeek(date)
  return Array.from({ length: 7 }, (_, index) => addDays(first, index))
}
