// Objets que le visiteur a likés, mémorisés dans le navigateur (localStorage).
// Le compteur affiché = likes du catalogue + 1 si le visiteur a liké.
const KEY = 'comptoir-likes';
const listeners = new Set();

function load() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

let liked = load();

export function toggleLike(id) {
  liked = new Set(liked);
  if (liked.has(id)) liked.delete(id);
  else liked.add(id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...liked]));
  } catch {
    // Stockage indisponible (navigation privée…) : le like reste valable pour la session
  }
  listeners.forEach((fn) => fn());
}

export function subscribeLikes(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const getLiked = () => liked;
