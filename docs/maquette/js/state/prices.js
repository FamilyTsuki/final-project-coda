import { PRODUCTS } from '../data/catalog.js';

// Cours simulé : régulièrement, un produit monte ou baisse de 2 à 9 %.
// Un seul cours pour toute l'interface (tapis et catalogue affichent le même prix).
// snapshot[id] = { price, change } ; change = variation en % depuis le prix précédent.
const listeners = new Set();
let snapshot = Object.fromEntries(PRODUCTS.map((p) => [p.id, { price: p.price, change: 0 }]));
let timer = null;

function tick() {
  const product = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
  const current = snapshot[product.id];
  const percent = (Math.random() < 0.5 ? -1 : 1) * (2 + Math.floor(Math.random() * 8));
  const price = Math.max(1, Math.round(current.price * (1 + percent / 100)));
  const change = Math.round(((price - current.price) / current.price) * 100);
  snapshot = { ...snapshot, [product.id]: { price, change } };
  listeners.forEach((fn) => fn());
}

export function subscribePrices(listener) {
  listeners.add(listener);
  if (!timer) timer = setInterval(tick, 2500);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export const getPrices = () => snapshot;
