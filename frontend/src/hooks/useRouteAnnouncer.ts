import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

const SITE = 'Le Comptoir des Cendres'

export function useRouteAnnouncer() {
  const { pathname } = useLocation()
  const first = useRef(true)

  useEffect(() => {
    const main = document.getElementById('contenu')
    if (!main) {
      return
    }
    const moveFocus = !first.current
    first.current = false

    const apply = () => {
      const h1 = main.querySelector('h1')
      if (!h1) {
        return false
      }
      const name = h1.textContent?.replace(/\s+/g, ' ').trim()
      document.title = !name || pathname === '/' ? SITE : `${name} · ${SITE}`
      if (moveFocus) {
        main.focus({ preventScroll: true })
      }
      return true
    }
    if (apply()) {
      return
    }
    const observer = new MutationObserver(() => apply() && observer.disconnect())
    observer.observe(main, { childList: true, subtree: true })
    const timer = setTimeout(() => observer.disconnect(), 5000)
    return () => {
      observer.disconnect()
      clearTimeout(timer)
    }
  }, [pathname])
}
