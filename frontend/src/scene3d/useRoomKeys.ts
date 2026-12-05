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

