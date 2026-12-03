import { useEffect, useRef } from 'react'

export function useInterval(callback: () => void, delay: number | null): void {
  const saved = useRef(callback)

  useEffect(() => {
    saved.current = callback
  })

  useEffect(() => {
    if (delay === null) return
    const timer = window.setInterval(() => saved.current(), delay)
    return () => window.clearInterval(timer)
  }, [delay])
}
