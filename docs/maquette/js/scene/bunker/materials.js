import * as THREE from 'three';
import { PALETTE } from '../config.js';
import { brushedTexture, grateTexture, grimeTexture, strataTexture, wallPlateTexture, woodTexture } from '../textures.js';

const standard = (params) => new THREE.MeshStandardMaterial({ flatShading: true, ...params });

// Matériaux partagés par tout le bunker (certains changent en alerte rouge).
// Textures de matière claires (crasse, bois, laiton brossé), teintées par la couleur du matériau.
export function createBunkerMaterials() {
  // Textures de matière partagées (teintées par la couleur de chaque matériau)
  const grime = grimeTexture();
  const wood = woodTexture();
  const brushed = brushedTexture();
  return {
    floor: new THREE.MeshStandardMaterial({ map: grateTexture(), metalness: 0.5, roughness: 0.7 }),
    soil: new THREE.MeshStandardMaterial({ map: strataTexture(), roughness: 1 }),
    frame: standard({ color: '#5c554c', map: grime, roughness: 0.8, metalness: 0.3 }),
    rock: standard({ color: '#5a4a3c', roughness: 1 }),
    rockDark: standard({ color: '#3a322b', roughness: 1 }),
    rockLight: standard({ color: '#6e6256', roughness: 1 }),
    root: standard({ color: '#2a1c12', roughness: 1 }),
    pipe: standard({ color: PALETTE.copper, metalness: 0.7, roughness: 0.45 }),
    pipeDark: standard({ color: '#3e3a35', map: grime, metalness: 0.6, roughness: 0.65 }),
    cable: standard({ color: '#141210', roughness: 0.8 }),
    concrete: standard({ color: PALETTE.concrete, map: grime, roughness: 1 }),
    copper: standard({ color: PALETTE.copper, map: brushed, metalness: 0.85, roughness: 0.4 }),
    brass: standard({ color: PALETTE.brass, map: brushed, metalness: 0.85, roughness: 0.45 }),
    iron: standard({ color: PALETTE.iron, map: grime, metalness: 0.7, roughness: 0.65 }),
    wood: standard({ color: '#8a6440', map: wood, roughness: 0.9 }),
    woodDark: standard({ color: '#5a3f28', map: wood, roughness: 0.9 }),
    canvas: standard({ color: '#5d5a3c', roughness: 1 }),
    cloth: standard({ color: '#7a6a4a', roughness: 1, side: THREE.DoubleSide }),
    clothGreen: standard({ color: '#4a5a3a', roughness: 1 }),
    paper: standard({ color: '#d8c7a0', roughness: 1 }),
    rubber: standard({ color: '#1f1b18', roughness: 0.9 }),
    coal: standard({ color: '#1a1714', roughness: 1 }),
    sandbag: standard({ color: '#8a7a55', roughness: 1 }),
    dialFace: standard({ color: '#e8dcc0', roughness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({
      color: '#cfe3d8',
      transparent: true,
      opacity: 0.25,
      roughness: 0.05,
      depthWrite: false,
    }),
    bottle: new THREE.MeshStandardMaterial({ color: '#6f8f5a', transparent: true, opacity: 0.75, roughness: 0.2 }),
    sulfur: standard({ color: '#d9cf2c', emissive: '#b5a812', emissiveIntensity: 1.2 }),
    danger: standard({ color: '#7a1010', emissive: PALETTE.alarm, emissiveIntensity: 0.8 }),
    fire: standard({ color: '#ff9a3c', emissive: '#ff6a1a', emissiveIntensity: 3 }),
    bulb: new THREE.MeshStandardMaterial({ color: '#ffe0a8', emissive: PALETTE.lamp, emissiveIntensity: 2.2 }),
    screenTeal: standard({ color: '#0d2a2a', emissive: '#3fe0c8', emissiveIntensity: 1.4 }),
    screenGreen: standard({ color: '#0d2a10', emissive: '#7dff6a', emissiveIntensity: 1.6 }),
    screenAmber: standard({ color: '#2a1a08', emissive: '#ffb347', emissiveIntensity: 1.3 }),
    porthole: standard({ color: '#3d2a12', emissive: PALETTE.lamp, emissiveIntensity: 0.35 }),
    beaconGlass: standard({ color: '#5a1410', emissive: PALETTE.alarm, emissiveIntensity: 0 }),
    beam: new THREE.MeshBasicMaterial({
      color: PALETTE.alarm,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
  };
}

// Matériaux propres à une salle (couleur des murs de l'étage)
const WALL_TEXTURE = wallPlateTexture();
const PANEL_TEXTURE = grimeTexture();

export function createRoomMaterials({ wall, panel }) {
  return {
    wall: new THREE.MeshStandardMaterial({ color: wall, map: WALL_TEXTURE, roughness: 0.85, metalness: 0.2, side: THREE.BackSide }),
    panel: standard({ color: panel, map: PANEL_TEXTURE, roughness: 0.8 }),
  };
}
