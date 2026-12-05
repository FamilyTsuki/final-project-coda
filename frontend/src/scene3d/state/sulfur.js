export { SULFUR_THRESHOLD } from '../../utils/sulfur'

const listeners = new Set()
let snapshot = { value: null, alert: false }

export function feedSulfur(level, isAlert) {
  if (level === snapshot.value && isAlert === snapshot.alert) {
    return
  }
  snapshot = { value: level, alert: isAlert }
  listeners.forEach((fn) => fn())
}

export function subscribeSulfur(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const getSulfur = () => snapshot
