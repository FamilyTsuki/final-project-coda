import { useSyncExternalStore } from 'react';
import { getSulfur, subscribeSulfur } from '../state/sulfur.js';

// Ne provoque un rendu que lorsque l'état d'alerte change
export const useSulfurAlert = () => useSyncExternalStore(subscribeSulfur, () => getSulfur().alert);

// Valeur arrondie : un rendu seulement quand le pourcentage entier change
export const useSulfurValue = () => useSyncExternalStore(subscribeSulfur, () => Math.round(getSulfur().value));
