// Page à rouvrir après connexion, transmise dans le state de react-router.
export function redirectTarget(state: unknown): string {
  if (state && typeof state === 'object' && 'from' in state) {
    const { from } = state
    if (typeof from === 'string' && from.startsWith('/')) return from
  }
  return '/'
}
