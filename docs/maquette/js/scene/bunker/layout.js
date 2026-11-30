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
    theme: 'vivres',
    shop: { radius: 0.5, wall: '#3e5550', panel: '#2a3b37', light: '#ffd9a0' },
    side: { radius: 0.5, wall: '#4a4636', panel: '#34301f', light: '#8fd8ff' },
  },
  {
    theme: 'armes',
    shop: { radius: 1.4, wall: '#5a3027', panel: '#3b1d16', light: '#ff8a55' },
    side: { radius: 0.4, wall: '#3c3a35', panel: '#2a2824', light: '#ffcf7a' },
  },
  {
    theme: 'pieces',
    shop: { radius: 0.4, wall: '#45503a', panel: '#2e3626', light: '#e8f0a0' },
    side: { radius: 1.6, wall: '#273526', panel: '#1a2419', light: '#7dff6a' },
  },
  {
    theme: 'machines',
    shop: { radius: 3.2, wall: '#4a3426', panel: '#2f2018', light: '#ff9a3c' },
    side: { radius: 0.4, wall: '#3a2a22', panel: '#241812', light: '#ff6a1a' },
  },
];
