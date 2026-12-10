const numberFormat = new Intl.NumberFormat('fr-FR')
const dateFormat = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const timeFormat = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' })
const shortDateTimeFormat = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
const longDateFormat = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })

export function formatNumber(value: number): string {
  return numberFormat.format(value)
}

export function formatTokens(value: number): string {
  return `${numberFormat.format(value)} jetons`
}

export function formatShortTokens(value: number): string {
  return `${numberFormat.format(value)} j.`
}

export function formatPercent(value: number): string {
  return `${numberFormat.format(Math.round(value))} %`
}

export function formatDate(value: string | Date): string {
  return dateFormat.format(new Date(value))
}

export function formatTime(value: string | Date): string {
  return timeFormat.format(new Date(value))
}

export function formatLongDate(value: Date): string {
  const text = longDateFormat.format(value)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatDateTime(value: string | Date): string {
  return `${formatDate(value)} ${formatTime(value)}`
}

export function orderNumber(id: number, date?: string): string {
  const year = date ? new Date(date).getFullYear() : new Date().getFullYear()
  return `CV-${year}-${String(id).padStart(4, '0')}`
}

export function invoiceNumber(id: number, date?: string): string {
  const year = date ? new Date(date).getFullYear() : new Date().getFullYear()
  return `F-${year}-${String(id).padStart(4, '0')}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const letters = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : name.slice(0, 2)
  return letters.toUpperCase()
}

export function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function formatShortDateTime(value: string | Date): string {
  return shortDateTimeFormat.format(new Date(value)).replace(',', '')
}
