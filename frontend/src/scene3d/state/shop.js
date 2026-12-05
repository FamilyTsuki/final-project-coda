import { BELT_PRODUCTS } from '../data/catalog.js';

// État du tapis roulant, partagé entre React (fiche, catalogue) et la scène 3D :
//  - order    : ids des objets sur le tapis, dans l'ordre (celui du catalogue : filtre + tri)
//  - selected : index (dans order) de l'objet au centre du portique d'inspection
const listeners = new Set();
let state = { order: BELT_PRODUCTS.map((p) => p.id), selected: 0 };

function commit(next) {
  state = next;
  listeners.forEach((fn) => fn());
}

export function selectItem(index) {
  const selected = Math.min(state.order.length - 1, Math.max(0, index));
  if (selected !== state.selected) commit({ ...state, selected });
}

export function selectProduct(id) {
  const index = state.order.indexOf(id);
  if (index >= 0) selectItem(index);
}

// Nouvel ordre (le catalogue a changé de filtre ou de tri) : l'objet sélectionné reste choisi
export function setOrder(ids) {
  if (ids.length === state.order.length && ids.every((id, i) => id === state.order[i])) return;
  const current = state.order[state.selected];
  const index = ids.indexOf(current);
  commit({ order: ids, selected: index >= 0 ? index : 0 });
}

export function subscribeShop(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getShop = () => state;
