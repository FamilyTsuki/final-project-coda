import * as THREE from 'three';
import { BUNKER } from '../config.js';
import { at, box, cyl, createPlaque } from './props.js';

const TILE = 0.5; // longueur d'un motif de la bande (m)

// Bande en caoutchouc à nervures (texture propre à chaque bande : défilement indépendant)
function beltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#211c18';
  ctx.fillRect(0, 0, 64, 32);
  ctx.fillStyle = '#3a322a';
  ctx.fillRect(0, 0, 10, 32);
  ctx.fillStyle = '#120f0d';
  ctx.fillRect(10, 0, 2, 32);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function band(length, depth, mats) {
  const texture = beltTexture();
  texture.repeat.set(length / TILE, 1);
  const mesh = box(length, 0.06, depth, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }));
  return { mesh, texture };
}

// Tapis roulant (coordonnées monde, posé au sol de l'étage) :
//   RÉSERVE (trappe à gauche, dans le mur) → portique d'inspection (3 objets exposés) →
//   carter RETOUR (à droite, les objets y repartent vers la réserve).
// setTravel(m) fait avancer la bande et tourner les rouleaux.
export function createConveyor(floorY, mats) {
  const { x0, x1, z, top, focusX } = BUNKER.belt;
  const length = x1 - x0;
  const cx = (x0 + x1) / 2;
  const conveyor = new THREE.Group();
  conveyor.position.set(cx, floorY, z);

  // Châssis, pieds, bande du haut
  conveyor.add(at(box(length, 0.2, 1.1, mats.iron), 0, top - 0.2, 0));
  for (let x = -length / 2 + 0.6; x < length / 2; x += 2.2) {
    for (const dz of [-0.48, 0.48]) conveyor.add(at(box(0.1, top - 0.3, 0.1, mats.iron), x, (top - 0.3) / 2, dz));
  }
  const upper = band(length, 0.9, mats);
  conveyor.add(at(upper.mesh, 0, top - 0.03, 0));
  for (const dz of [-0.5, 0.5]) conveyor.add(at(box(length, 0.1, 0.05, mats.brass), 0, top + 0.03, dz));

  const rollers = [-length / 2, length / 2].map((x) => {
    const roller = at(cyl(0.14, 0.14, 1.0, mats.copper, 10), x, top - 0.15, 0);
    roller.rotation.x = Math.PI / 2;
    conveyor.add(roller);
    return roller;
  });

  // RÉSERVE : trappe dans le mur gauche, lanières de caoutchouc, enseigne
  const hatchX = -length / 2;
  conveyor.add(at(box(0.25, 1.7, 1.4, mats.brass), hatchX + 0.05, top + 0.85, 0));
  conveyor.add(at(box(0.7, 0.25, 1.4, mats.brass), hatchX + 0.3, top + 1.6, 0));
  for (let i = 0; i < 6; i++) conveyor.add(at(box(0.03, 1.3, 0.2, mats.rubber), hatchX + 0.5, top + 0.8, -0.5 + i * 0.2));
  conveyor.add(at(createPlaque('RÉSERVE', 1.3, 0.32, mats), hatchX + 0.5, top + 2.0, 0.2));

  // Portique d'inspection : 3 emplacements exposés (l'objet choisi au centre), une lampe chacun
  const gantryX = focusX - cx;
  const span = BUNKER.belt.spacing * 2 + 1.4;
  for (const dx of [-span / 2, span / 2]) {
    for (const dz of [-0.62, 0.62]) conveyor.add(at(box(0.12, 2.0, 0.12, mats.brass), gantryX + dx, top + 1.0, dz));
  }
  conveyor.add(at(box(span + 0.12, 0.14, 1.36, mats.brass), gantryX, top + 2.0, 0));
  for (const k of [-1, 0, 1]) {
    const lx = gantryX + k * BUNKER.belt.spacing;
    conveyor.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 8, 1, true), mats.copper), lx, top + 1.82, 0));
    conveyor.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.bulb), lx, top + 1.72, 0));
  }
  const spot = new THREE.PointLight('#ffd9a0', 10, 6, 1.5);
  spot.position.set(gantryX, top + 1.5, 0.4);
  conveyor.add(spot);

  // Carter RETOUR à droite : les objets y entrent, une rampe les descend sur la bande du bas
  const housingX = length / 2 - 0.4;
  conveyor.add(at(box(0.9, 1.3, 1.25, mats.pipeDark), housingX, top + 0.6, 0));
  conveyor.add(at(box(0.95, 0.1, 1.3, mats.brass), housingX, top + 1.28, 0));
  conveyor.add(at(box(0.04, 0.9, 1.0, mats.coal), housingX - 0.46, top + 0.45, 0)); // bouche sombre
  conveyor.add(at(createPlaque('RETOUR', 0.8, 0.22, mats), housingX, top + 1.0, 0.64));

  return {
    object: conveyor,
    setTravel(meters) {
      upper.texture.offset.x = -meters / TILE;
      for (const roller of rollers) roller.rotation.y = meters / 0.14;
    },
  };
}

// Enseigne lumineuse « CATALOGUE » (texte vert phosphore sur fond sombre)
function signTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#071407';
  ctx.fillRect(0, 0, 512, 128);
  ctx.font = 'bold 72px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#7dff6a';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#c8ffb8';
  ctx.fillText(text.split('').join(' '), 256, 68, 480);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Terminal du catalogue : grande borne en laiton à écran cathodique vert.
// Une « coque » verte légèrement plus grande, vue de l'intérieur, dessine sa lueur ;
// setGlow(0-1) l'intensifie (survol / focus clavier du bouton HTML invisible posé dessus).
export function createTerminal(screenMat, mats) {
  const terminal = new THREE.Group();
  const body = new THREE.Group();
  body.add(at(box(1.1, 1.0, 0.8, mats.iron), 0, 0.5, 0));
  body.add(at(box(1.2, 0.08, 0.9, mats.brass), 0, 1.02, 0));
  const keyboard = at(box(0.9, 0.06, 0.35, mats.pipeDark), 0, 1.1, 0.2);
  keyboard.rotation.x = 0.25;
  body.add(keyboard);
  for (let i = 0; i < 12; i++) body.add(at(box(0.06, 0.03, 0.06, mats.brass), -0.33 + (i % 6) * 0.13, 1.15, 0.13 + Math.floor(i / 6) * 0.12));
  const head = new THREE.Group();
  head.position.set(0, 1.55, -0.12);
  head.rotation.x = -0.12;
  head.add(box(0.95, 0.75, 0.6, mats.brass));
  head.add(at(box(0.76, 0.56, 0.02, screenMat), 0, 0, 0.31));
  for (const [x, y] of [[-0.42, 0.32], [0.42, 0.32], [-0.42, -0.32], [0.42, -0.32]]) head.add(at(cyl(0.03, 0.03, 0.04, mats.copper, 6), x, y, 0.3).rotateX(Math.PI / 2));
  body.add(head);
  terminal.add(body);

  // Enseigne sur potence au-dessus de l'écran
  const signMaterial = new THREE.MeshBasicMaterial({ map: signTexture('CATALOGUE'), toneMapped: false });
  terminal.add(at(box(1.5, 0.42, 0.06, mats.brass), 0, 2.45, -0.15));
  terminal.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.34), signMaterial), 0, 2.45, -0.11));
  for (const x of [-0.5, 0.5]) terminal.add(at(cyl(0.025, 0.025, 0.4, mats.brass, 6), x, 2.05, -0.2));

  // Lueur : coque verte additive autour de chaque pièce du terminal
  const glowMaterial = new THREE.MeshBasicMaterial({
    color: '#7dff6a',
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const parts = [];
  body.traverse((child) => {
    if (child.isMesh) parts.push(child);
  });
  for (const part of parts) {
    const shell = new THREE.Mesh(part.geometry, glowMaterial);
    shell.scale.setScalar(1.08);
    part.add(shell);
  }
  const light = new THREE.PointLight('#7dff6a', 5, 4, 1.5);
  light.position.set(0, 1.6, 0.8);
  terminal.add(light);

  return {
    object: terminal,
    setGlow(level) {
      glowMaterial.opacity = 0.12 + 0.5 * level;
      light.intensity = 4 + 8 * level;
    },
  };
}
