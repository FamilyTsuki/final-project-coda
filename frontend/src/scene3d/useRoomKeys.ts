import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { hasPermission } from '../config/permissions'
import { prefersReducedMotion } from './prefs'

const ROUTE_ORDER = [
  '/login',
  '/',
  '/panier',
  '/profil',
  '/planning',
  '/contact',
  '/journal',
  '/mentions-legales',
  '/moniteur',
]
const HOME = ROUTE_ORDER.indexOf('/')

function indexOf(pathname: string): number {
  if (['/register', '/verify'].includes(pathname)) {
    return 0
  }
  if (/^\/(commande|factures)(\/|$)/.test(pathname)) {
    return ROUTE_ORDER.indexOf('/panier')
  }
  const itemIndex = ROUTE_ORDER.indexOf(pathname)
  if (itemIndex === -1) {
    return ROUTE_ORDER.indexOf('/mentions-legales')
  }
  return itemIndex
}

function navIndex(pathname: string, account: string): number {
  if (pathname === '/') {
    return 0
  }
  if (/^\/(panier|commande|factures)(\/|$)/.test(pathname)) {
    return 5
  }
  if (['/login', '/register', '/verify'].includes(pathname) || pathname === account) {
    return 6
  }
  return ['/', '/planning', '/journal', '/moniteur', '/contact'].indexOf(pathname)
}

function isBusy(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return true
  }
  const target = event.target as HTMLElement | null
  if (
    target?.closest(
      'input, textarea, select, [contenteditable="true"], [role="slider"], [role="tablist"]',
    )
  ) {
    return true
  }
  if (
    target?.closest('.bunker-level') &&
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
  ) {
    return true
  }
  return document.querySelector('dialog[open]') !== null
}

const EDGE = 2
const atTop = () => window.scrollY <= EDGE
const atBottom = () =>
  window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - EDGE
const scrollBehavior = (): ScrollBehavior => {
  if (prefersReducedMotion()) {
    return 'auto'
  }
  return 'smooth'
}

export function useRoomKeys(enabled: boolean) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const account = !user
    ? '/login'
    : hasPermission(user.role, 'dashboard:access')
      ? '/admin'
      : '/profil'

  useEffect(() => {
    if (!enabled) {
      return
    }
    const index = indexOf(pathname)

    const nav = ['/', '/planning', '/journal', '/moniteur', '/contact', '/panier', account]
    const current = navIndex(pathname, account)
    const goNav = (next: number) => {
      if (current === -1 || next < 0 || next >= nav.length) {
        return false
      }
      navigate(next === 0 ? { pathname: '/', hash: 'comptoir' } : nav[next])
      return true
    }

    const go = (next: number) => {
      if (next < 0 || next >= ROUTE_ORDER.length) {
        return false
      }
      navigate(next === HOME ? { pathname: '/', hash: 'comptoir' } : ROUTE_ORDER[next])
      return true
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key) ||
        isBusy(event)
      ) {
        return
      }
      let handled = false

      if (event.key === 'ArrowLeft') {
        handled = goNav(current - 1)
      }
      if (event.key === 'ArrowRight') {
        handled = goNav(current + 1)
      }

      if (event.key === 'ArrowDown') {
        let comptoir: HTMLElement | null = null
        if (pathname === '/') {
          comptoir = document.getElementById('comptoir')
        }
        if (comptoir && comptoir.getBoundingClientRect().top > window.innerHeight * 0.15) {
          comptoir.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
          handled = true
        } else if (comptoir || atBottom()) {
          handled = go(index + 1)
        }
      }

      if (event.key === 'ArrowUp') {
        if (pathname === '/') {
          if (!atTop()) {
            window.scrollTo({ top: 0, behavior: scrollBehavior() })
            handled = true
          }
        } else if (atTop()) {
          handled = go(index - 1)
        }
      }

      if (handled) {
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [enabled, pathname, navigate, account])
}
