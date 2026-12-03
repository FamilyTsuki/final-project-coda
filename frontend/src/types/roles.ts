export type Role = 'invite' | 'utilisateur' | 'editeur' | 'admin'

export const ROLE_VALUES: readonly Role[] = ['invite', 'utilisateur', 'editeur', 'admin']

export function isRole(value: string | undefined | null): value is Role {
  return typeof value === 'string' && (ROLE_VALUES as readonly string[]).includes(value)
}
