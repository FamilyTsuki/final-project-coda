import { useSyncExternalStore } from 'react';
import { getShop, subscribeShop } from '../state/shop.js';
import { getPrices, subscribePrices } from '../state/prices.js';
import { getLiked, subscribeLikes } from '../state/likes.js';
import { getThumbnails, subscribeThumbnails } from '../state/thumbnails.js';

// État du tapis : { order (ids), selected (index dans order) }
export const useShop = () => useSyncExternalStore(subscribeShop, getShop);

// Cours de tous les produits : { [id]: { price, change } }
export const usePrices = () => useSyncExternalStore(subscribePrices, getPrices);

// Ensemble des ids likés par le visiteur
export const useLiked = () => useSyncExternalStore(subscribeLikes, getLiked);

// Vignettes générées : { [id]: dataURL }
export const useThumbnails = () => useSyncExternalStore(subscribeThumbnails, getThumbnails);
