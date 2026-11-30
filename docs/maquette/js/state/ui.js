// État d'interface lu par la scène 3D :
//  - catalogOpen   : la caméra recule et se décale pour garder le tapis à gauche du panneau
//  - terminalFocus : survol / focus clavier du terminal → sa lueur 3D s'intensifie
const listeners = new Set();
let state = { catalogOpen: false, terminalFocus: false };

function set(key, value) {
  if (state[key] === value) return;
  state = { ...state, [key]: value };
  listeners.forEach((fn) => fn());
}

export const setCatalogOpen = (open) => set('catalogOpen', open);
export const setTerminalFocus = (focus) => set('terminalFocus', focus);

export function subscribeUi(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const isCatalogOpen = () => state.catalogOpen;
export const isTerminalFocused = () => state.terminalFocus;
