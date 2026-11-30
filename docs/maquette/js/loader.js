// Dissipe l'écran de chargement (index.html) quand la scène 3D a affiché sa première image
// et que les polices sont prêtes. Sécurité : il disparaît de toute façon après 12 s.
const MAX_WAIT = 12000;
const FADE = 1900; // durée de la dissipation (voir .loader.is-done dans style.css)

const sceneReady = new Promise((resolve) => {
  if (window.sceneReady) resolve();
  else window.addEventListener('scene:ready', resolve, { once: true });
});
const fontsReady = document.fonts?.ready ?? Promise.resolve();
const timeout = new Promise((resolve) => setTimeout(resolve, MAX_WAIT));

Promise.race([Promise.all([sceneReady, fontsReady]), timeout]).then(() => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  loader.querySelector('.loader__text').textContent = 'Boutique chargée';
  loader.classList.add('is-done');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => loader.remove(), reduced ? 50 : FADE);
});
