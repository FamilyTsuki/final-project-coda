export const SULFUR_THRESHOLD = 75
export const SULFUR_WARNING = 50
export const SULFUR_POLL_MS = 5000
export const SULFUR_HISTORY_MINUTES = 60

export type SulfurZone = 'ok' | 'warn' | 'danger'

export function sulfurZone(level: number): SulfurZone {
  if (level > SULFUR_THRESHOLD) return 'danger'
  if (level >= SULFUR_WARNING) return 'warn'
  return 'ok'
}

export function sulfurVerdict(level: number): string {
  const zone = sulfurZone(level)
  if (zone === 'danger') return 'ALERTE — masques obligatoires'
  if (zone === 'warn') return 'Air chargé — sous surveillance'
  return 'Air respirable'
}
