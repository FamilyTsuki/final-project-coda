import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SulfurContext, type SulfurContextValue } from './sulfurContext'
import { fetchCurrentSulfur } from '../services/colony'
import { errorMessage, isAbortError } from '../services/http'
import type { SulfurReading } from '../types/colony'
import { SULFUR_HISTORY_MINUTES, SULFUR_POLL_MS, SULFUR_THRESHOLD } from '../utils/sulfur'

type SulfurState = {
  recent: SulfurReading[]
  error: string | null
}

function appendReading(readings: SulfurReading[], reading: SulfurReading): SulfurReading[] {
  if (readings.some((entry) => entry.date === reading.date)) return readings
  const cutoff = new Date(reading.date).getTime() - SULFUR_HISTORY_MINUTES * 60000
  return [...readings, reading].filter((entry) => new Date(entry.date).getTime() >= cutoff)
}

export function SulfurProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SulfurState>({ recent: [], error: null })

  const pushReading = useCallback((reading: SulfurReading) => {
    setState((previous) => {
      const recent = appendReading(previous.recent, reading)
      return recent === previous.recent && previous.error === null ? previous : { recent, error: null }
    })
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const poll = () => {
      fetchCurrentSulfur(controller.signal)
        .then(pushReading)
        .catch((caught: unknown) => {
          if (!isAbortError(caught)) setState((previous) => ({ ...previous, error: errorMessage(caught) }))
        })
    }
    poll()
    const timer = window.setInterval(poll, SULFUR_POLL_MS)
    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [pushReading])

  const latest = state.recent.at(-1) ?? null
  const level = latest?.taux ?? null
  const isAlert = level !== null && level > SULFUR_THRESHOLD

  useEffect(() => {
    document.body.classList.toggle('alert-red', isAlert)
    return () => document.body.classList.remove('alert-red')
  }, [isAlert])

  const value = useMemo<SulfurContextValue>(
    () => ({
      level,
      updatedAt: latest?.date ?? null,
      recent: state.recent,
      error: state.error,
      isAlert,
      pushReading,
    }),
    [level, latest, state.recent, state.error, isAlert, pushReading],
  )

  let alertMessage = ''
  if (isAlert) {
    alertMessage = 'Alerte rouge : le taux de soufre dépasse le seuil de sécurité.'
  }

  return (
    <SulfurContext.Provider value={value}>
      {children}
      <div role="alert" className="visually-hidden">
        {alertMessage}
      </div>
    </SulfurContext.Provider>
  )
}
