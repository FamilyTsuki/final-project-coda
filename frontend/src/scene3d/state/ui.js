const listeners = new Set()
let state = { catalogOpen: false, terminalFocus: false }

function set(key, value) {
  if (state[key] === value) {
    return
  }
  state = { ...state, [key]: value }
  listeners.forEach((fn) => fn())
}

export const setCatalogOpen = (open) => set('catalogOpen', open)
export const setTerminalFocus = (focus) => set('terminalFocus', focus)

export function subscribeUi(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const isCatalogOpen = () => state.catalogOpen
export const isTerminalFocused = () => state.terminalFocus
