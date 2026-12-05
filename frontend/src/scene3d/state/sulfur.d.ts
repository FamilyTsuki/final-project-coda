export { SULFUR_THRESHOLD } from '../../utils/sulfur'
export function feedSulfur(level: number | null, isAlert: boolean): void
export function subscribeSulfur(listener: () => void): () => void
export function getSulfur(): { value: number | null; alert: boolean }
