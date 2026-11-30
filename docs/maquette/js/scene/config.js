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
  steel: '#6c6259',
  doorPaint: '#b38a3f',
  doorDark: '#4f4031',
};

export const DOOR = {
  x: 7,
  z: -26,
  tilt: (10 * Math.PI) / 180, // inclinaison de la porte (et de la pente du sol autour)
  radius: 6, // rayon extérieur des dents de l'engrenage
};

export const CAMERA = {
  fov: 55,
  startY: 9, // hauteur sans scroll
  endY: 2.2, // hauteur en bas de page
  pitch: -0.1, // légère plongée (radians)
  smoothing: 4, // vitesse de rattrapage du scroll
};
