// Unités : 1 = 1 mètre. La caméra regarde vers -Z depuis l'origine.

export const PALETTE = {
  skyTop: '#3a3760',
  skyHorizon: '#df9862', // = couleur du brouillard pour que l'horizon se fonde
  sun: '#ffd08a',
  fog: '#df9862',
  sandLight: '#e8b97c',
  sandDark: '#b47a4a',
  sandDust: '#f0c992',
  buildings: ['#5a4440', '#6a5048', '#7a5c50'],
  concrete: '#7d6e60',
  concreteDark: '#4a4037',
  steel: '#6c6259',
  iron: '#3a332d',
  copper: '#b8733a',
  brass: '#c9a03a',
  doorPaint: '#b38a3f',
  doorDark: '#4f4031',
  lamp: '#ffb35c', // lumière chaude du bunker
  holo: '#ffb347', // faisceaux holographiques
  alarm: '#ff2a1a', // alerte rouge
};

export const DOOR = {
  x: 7,
  z: -26,
  tilt: (10 * Math.PI) / 180, // inclinaison de la porte (et de la pente du sol autour)
  radius: 6, // rayon extérieur des dents de l'engrenage
};

export const CAMERA = {
  fovSurface: 55, // grand angle dans le désert
  fovBunker: 40, // plus serré sous terre : coupe peu déformée (effet maison de poupée)
  startY: 9, // hauteur à la surface (haut de page)
  pitch: -0.1, // légère plongée en surface, caméra droite sous terre (radians)
  smoothing: 4, // vitesse de rattrapage du scroll
  clipY: 0.5, // sous cette hauteur, le sol devant la coupe est retiré
  // Cadrage serré sur le tapis roulant de chaque étage (x, z fixes ; y = sol + dy)
  level: { x: -1.9, dy: 2.4, z: -12.2 },
  // Catalogue ouvert : la caméra se décale pour garder le tapis visible à gauche du panneau
  catalog: { x: 0.2, z: -9.2 },
  // Vue large des étages de décor (toute la salle et la salle latérale)
  wide: { x: 1.5, dy: 3.75, z: 2 },
};

// Bunker en coupe : un plan de terre en z = sectionZ, salles ouvertes face caméra.
// Le détail de chaque étage (formes, couleurs, décor) est dans bunker/layout.js.
export const BUNKER = {
  sectionZ: -16,
  depth: 8, // profondeur des salles (vers -Z) : peu profondes, comme une maison de poupée
  firstTop: -5, // dessus de la dalle du premier niveau
  levelHeight: 9, // salle (7,5 m) + dalle (1,5 m)
  slab: 1.5,
  shop: [-11, 4], // salle boutique (x gauche / droite)
  column: [4.5, 8.5], // cage d'ascenseur, sous la porte
  columnTop: -4,
  side: [9, 15], // salle latérale
  // Tapis roulant : l'objet sélectionné s'arrête en focusX, les autres suivent tous les `spacing` m.
  // Les objets n'apparaissent qu'entre x0 et x1 (ils sortent par la trappe à gauche).
  belt: { x0: -10.9, x1: 0.6, z: -19.2, top: 1.0, focusX: -3.6, spacing: 2.3 },
  // Terminal du catalogue, au bout du tapis
  terminal: { x: 1.45, z: -18.9, scale: 1.1 },
  // Plaque de titre HTML, en haut à gauche du mur du fond (dy = sous le plafond)
  title: { x: -7.5, dy: -1.3 },
};

export const levelFloorY = (i) => BUNKER.firstTop - BUNKER.levelHeight * (i + 1);
export const levelCeilingY = (i) => levelFloorY(i) + BUNKER.levelHeight - BUNKER.slab;
// Hauteur de caméra quand le niveau i est cadré (à hauteur du tapis)
export const LEVEL_CAMERA_OFFSET = CAMERA.level.dy;
export const levelCameraY = (i) => levelFloorY(i) + LEVEL_CAMERA_OFFSET;
