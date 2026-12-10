import { isRole, type Role } from '../types/roles'

export const PERMISSIONS = {
  'products:read': ['invite', 'utilisateur', 'editeur', 'admin'],
  'products:like': ['utilisateur', 'editeur', 'admin'],
  'products:manage': ['editeur', 'admin'],
  'promos:manage': ['admin'],
  'cart:use': ['invite', 'utilisateur', 'editeur', 'admin'],
  'orders:create': ['utilisateur', 'editeur', 'admin'],
  'orders:readOwn': ['utilisateur', 'editeur', 'admin'],
  'orders:readAll': ['admin'],
  'toxicity:read': ['invite', 'utilisateur', 'editeur', 'admin'],
  'toxicity:simulate': ['admin'],
  'calendar:read': ['invite', 'utilisateur', 'editeur', 'admin'],
  'calendar:manage': ['admin'],
  'shifts:write': ['utilisateur', 'editeur', 'admin'],
  'chat:access': ['editeur', 'admin'],
  'contact:send': ['invite', 'utilisateur', 'editeur', 'admin'],
  'journal:read': ['invite', 'utilisateur', 'editeur', 'admin'],
  'dashboard:access': ['editeur', 'admin'],
  'users:manage': ['admin'],
  'logs:read': ['admin'],
  'reception:read': ['admin'],
  'votes:read': ['invite', 'utilisateur', 'editeur', 'admin'],
  'votes:cast': ['utilisateur', 'editeur', 'admin'],
  'votes:manage': ['admin'],
} as const satisfies Record<string, readonly Role[]>

export type Permission = keyof typeof PERMISSIONS

export const ROLE_LABELS: Record<Role, string> = {
  invite: 'Invité',
  utilisateur: 'Utilisateur',
  editeur: 'Éditeur',
  admin: 'Administrateur',
}

export const ROLE_SUMMARIES: Record<Role, string> = {
  invite: 'lecture seule',
  utilisateur: 'achat & vote',
  editeur: 'gestion du catalogue',
  admin: 'contrôle total',
}

export function toRole(value: string | undefined | null): Role {
  return isRole(value) ? value : 'invite'
}

export function hasPermission(role: string | undefined | null, permission: Permission): boolean {
  const allowed: readonly Role[] = PERMISSIONS[permission]
  return allowed.includes(toRole(role))
}

export function roleLabel(role: string | undefined | null): string {
  return ROLE_LABELS[toRole(role)]
}