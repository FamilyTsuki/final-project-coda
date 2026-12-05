export const PALETTE = {
  skyTop: '#3a3760',
  skyHorizon: '#df9862',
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
  lamp: '#ffb35c',
  holo: '#ffb347',
  alarm: '#ff2a1a',
}

export const DOOR = {
  x: 7,
  z: -26,
  tilt: (10 * Math.PI) / 180,
  radius: 6,
}

export const CAMERA = {
  fovSurface: 55,
  fovBunker: 40,
  startY: 9,
  pitch: -0.1,
  smoothing: 4,
  clipY: 0.5,

  level: { x: -3.4, dy: 2.5, z: -9.2 },

  catalog: { x: 0.2, z: -9.2 },

  wide: { x: 1.5, dy: 3.75, z: 2 },
}

export const BUNKER = {
  sectionZ: -16,
  depth: 8,
  firstTop: -9.5,
  levelHeight: 9,
  slab: 1.5,
  shop: [-11, 4],
  column: [4.5, 8.5],
  columnTop: -10.25,
  airlock: { x: [2, 12], height: 5.5, radius: 1.4 },
  side: [9, 19],

  belt: { x0: -10.9, x1: 0.6, z: -19.2, top: 1.0, focusX: -3.6, spacing: 2.3 },

  terminal: { x: 1.45, z: -18.9, scale: 1.1 },

  title: { x: -7.5, dy: -1.3 },
}

export const levelFloorY = (index) => BUNKER.firstTop - BUNKER.levelHeight * (index + 1)
export const levelCeilingY = (index) => levelFloorY(index) + BUNKER.levelHeight - BUNKER.slab

export const LEVEL_CAMERA_OFFSET = CAMERA.level.dy
export const levelCameraY = (index) => levelFloorY(index) + LEVEL_CAMERA_OFFSET

export const PAGE_ROOMS = {
  expeditions: { level: 1, side: 'shop' },
  dortoirs: { level: 2, side: 'shop' },
  commandement: { level: 3, side: 'shop' },
  radio: { level: 3, side: 'side' },
  archives: { level: 4, side: 'shop' },
  superviseur: { level: 4, side: 'side', terminal: true },
  machines: { level: 5, side: 'shop' },
}

export const OVERSEER_SCREEN = { dy: 3.6, width: 3.6, height: 2.4 }
