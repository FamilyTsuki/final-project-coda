import type { Permission } from './permissions'

export type NavItem = {
  to: string
  label: string
  end?: boolean
  section?: string
}

export type AdminNavItem = NavItem & {
  icon: string
  permission: Permission
}

export const MAIN_NAV: readonly NavItem[] = [
  { to: '/#comptoir', label: 'Le Comptoir', section: 'comptoir' },
  { to: '/planning', label: 'Planning' },
  { to: '/journal', label: 'Journal' },
  { to: '/votes', label: 'Votes' },
  { to: '/moniteur', label: 'Moniteur' },
  { to: '/contact', label: 'Contact' },
]

export const ADMIN_NAV: readonly AdminNavItem[] = [
  { to: '/admin', label: 'Vue d’ensemble', end: true, icon: 'fa-gauge', permission: 'dashboard:access' },
  { to: '/admin/utilisateurs', label: 'Utilisateurs', icon: 'fa-users', permission: 'users:manage' },
  { to: '/admin/produits', label: 'Produits', icon: 'fa-box-open', permission: 'products:manage' },
  { to: '/admin/commandes', label: 'Commandes', icon: 'fa-scroll', permission: 'orders:readAll' },
  { to: '/admin/remises', label: 'Remises', icon: 'fa-ticket', permission: 'promos:manage' },
  { to: '/admin/evenements', label: 'Éphémérides', icon: 'fa-calendar-days', permission: 'calendar:manage' },
  { to: '/admin/telegraphe', label: 'Télégraphe', icon: 'fa-tower-broadcast', permission: 'chat:access' },
  { to: '/admin/reception', label: 'Boite de réception', icon: 'fa-envelope', permission: 'reception:read' },
  { to: '/admin/votes', label: 'Votes', icon: 'fa-check-to-slot', permission: 'votes:manage' },
]