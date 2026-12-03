import { createContext } from 'react'
import type { SulfurReading } from '../types/colony'

export type SulfurContextValue = {
  level: number | null
  updatedAt: string | null
  recent: readonly SulfurReading[]
  error: string | null
  isAlert: boolean
  pushReading: (reading: SulfurReading) => void
}

export const SulfurContext = createContext<SulfurContextValue | null>(null)
