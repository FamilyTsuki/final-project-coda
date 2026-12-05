// Taux de soufre simulé (0-100), partagé par la scène 3D et l'interface React.
// Ajouter ?alerte à l'URL force un taux critique (pratique pour tester l'alerte rouge).

export const SULFUR_THRESHOLD = 75; // passage en alerte rouge
const RECOVERY = 70; // sortie d'alerte (hystérésis : évite de clignoter autour du seuil)
const TICK_MS = 500;
const BASELINE = 38;
const SPIKE_LEVEL = 88;
const SPIKE_CHANCE = 1 / 150; // par tick : un pic toutes les ~75 s en moyenne
const SPIKE_TICKS = 40; // durée d'un pic : ~20 s

const forced = new URLSearchParams(window.location.search).has('alerte');
const listeners = new Set();
let value = BASELINE;
let alert = false;
let spike = 0;
let timer = null;
let snapshot = { value, alert };
// [app] Vrai taux fourni par l'application (SulfurProvider) : la simulation s'arrête
let fed = false;

export function feedSulfur(level, isAlert) {
  fed = true;
  value = level;
  alert = isAlert;
  snapshot = { value, alert };
  listeners.forEach((fn) => fn());
}

function tick() {
  if (fed) return;
  if (spike > 0) spike -= 1;
  else if (Math.random() < SPIKE_CHANCE) spike = SPIKE_TICKS;

  const target = forced || spike > 0 ? SPIKE_LEVEL : BASELINE;
  value += (target - value) * 0.06 + (Math.random() - 0.5) * 2.5;
  value = Math.min(100, Math.max(0, value));

  if (!alert && value >= SULFUR_THRESHOLD) alert = true;
  else if (alert && value < RECOVERY) alert = false;

  snapshot = { value, alert };
  listeners.forEach((fn) => fn());
}

export function subscribeSulfur(listener) {
  listeners.add(listener);
  if (!timer) timer = setInterval(tick, TICK_MS);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

export const getSulfur = () => snapshot;
