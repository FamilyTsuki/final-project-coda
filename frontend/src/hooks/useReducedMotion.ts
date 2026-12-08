import { useEffect, useState } from 'react'

const STORAGE_KEY = 'reduce-motion'

function readInitialPreference(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'true') {
      return true
    }
    if (stored === 'false') {
      return false
    }
  } catch {}
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useReducedMotion(): { reduced: boolean; toggle: () => void } {
  const [reduced, setReduced] = useState<boolean>(readInitialPreference)

  useEffect(() => {
    if (reduced) {
      document.documentElement.dataset.reduceMotion = 'true'
    } else {
      delete document.documentElement.dataset.reduceMotion
    }
  }, [reduced])

  const toggle = () => {
    setReduced((previous) => {
      const next = !previous
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next))
      } catch {}
      return next
    })
  }

  return { reduced, toggle }
}
