// La visite commence toujours à la surface : pas de restauration du scroll au rechargement,
// et pas de saut vers une ancre (#niveau-1…) restée dans l'URL.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);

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
  window.scrollTo({ top: 0, behavior: 'instant' }); // au cas où la mise en page aurait bougé
  loader.classList.add('is-done');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => loader.remove(), reduced ? 50 : FADE);
});
