// Types de l'état « soufre » partagé avec la scène 3D (module JavaScript de l'équipe).
export const SULFUR_THRESHOLD: number
export function feedSulfur(level: number, isAlert: boolean): void
export function subscribeSulfur(listener: () => void): () => void
export function getSulfur(): { value: number; alert: boolean }
