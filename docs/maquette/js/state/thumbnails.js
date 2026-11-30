import { PRODUCTS } from '../data/catalog.js';

// Vignettes des cartes du catalogue : photo des modèles 3D du tapis, générée une seule fois
// à la première ouverture du catalogue (module 3D chargé à la demande).
const listeners = new Set();
let snapshot = {};
let started = false;

export function requestThumbnails() {
  if (started) return;
  started = true;
  import('../scene/thumbnails.js').then(({ renderThumbnails }) => {
    // Une vignette par frame : l'interface reste fluide pendant la génération
    renderThumbnails(PRODUCTS, (id, url) => {
      snapshot = { ...snapshot, [id]: url };
      listeners.forEach((fn) => fn());
    });
  });
}

export function subscribeThumbnails(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getThumbnails = () => snapshot;
