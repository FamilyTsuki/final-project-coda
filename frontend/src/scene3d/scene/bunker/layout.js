// Plan du bunker, étage par étage (même ordre que FLOORS dans js/data/catalog.js).
// radius = arrondi des coins du plafond (0 = carré, grand = voûte).
// light = couleur d'éclairage : chaque étage a son ambiance.
export const LAYOUTS = [
  {
    theme: 'accueil',
    shop: { radius: 2.6, wall: '#5b4632', panel: '#3e2f22', light: '#ffb35c' },
    side: { radius: 0.4, wall: '#2c4547', panel: '#1d3032', light: '#4fd1c5' },
  },
  {
    theme: 'machines',
    shop: { radius: 3.2, wall: '#4a3426', panel: '#2f2018', light: '#ff9a3c' },
    side: { radius: 0.4, wall: '#3a2a22', panel: '#241812', light: '#ff6a1a' },
  },
];
