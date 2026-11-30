import * as THREE from 'three';
import { PALETTE, DOOR } from './config.js';
import { groundHeight, sandColor } from './desert.js';
import { lerp, mulberry32, rand, smoothstep, valueNoise } from './math.js';

const RING_HEIGHT = 1.2;
const RING_TOP = 0.35; // hauteur du cadre au-dessus du sol
const PANEL_TOP = 0.2; // dessus du fond du battant
const ROOT_RADIUS = DOOR.radius * 0.88;
const HOLE_RADIUS = DOOR.radius * 0.74;
// Bord gauche du sable : il recouvre le 1/7 droit du diamètre de la porte
const COVER_START = DOOR.radius - (2 * DOOR.radius) / 7;

// Contour d'engrenage avec un trou central
function gearShape(teeth, outerRadius, rootRadius, holeRadius) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const points = [
      [rootRadius, a],
      [outerRadius, a + step * 0.15],
      [outerRadius, a + step * 0.45],
      [rootRadius, a + step * 0.6],
    ];
    points.forEach(([r, angle], j) => {
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0 && j === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

// Une lame de diaphragme : secteur dont les deux bords sont des spirales.
// Les N lames se juxtaposent et ferment exactement le cercle.
function irisBladeShape(startAngle, sweep, innerRadius, outerRadius, twist, gap) {
  const shape = new THREE.Shape();
  const SAMPLES = 8;
  const edge = (baseAngle, t) => {
    const r = lerp(innerRadius, outerRadius, t);
    const a = baseAngle + twist * t;
    return [Math.cos(a) * r, Math.sin(a) * r];
  };
  const a0 = startAngle + gap / 2;
  const a1 = startAngle + sweep - gap / 2;

  // Bord spiralé n°1, du centre vers l'extérieur
  for (let i = 0; i <= SAMPLES; i++) {
    const [x, y] = edge(a0, i / SAMPLES);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  // Arc extérieur
  shape.absarc(0, 0, outerRadius, a0 + twist, a1 + twist, false);
  // Bord spiralé n°2, de l'extérieur vers le centre
  for (let i = SAMPLES; i >= 0; i--) shape.lineTo(...edge(a1, i / SAMPLES));
  shape.closePath();
  return shape;
}

// Congère qui recouvre la droite de la porte et se raccorde au sol.
// Repère local de la porte : y = 0 correspond exactement au sol incliné.
function createSandDrift(door, material) {
  const WIDTH = 16;
  const DEPTH = 24;
  const geometry = new THREE.PlaneGeometry(WIDTH, DEPTH, 48, 72);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(COVER_START - 1 + WIDTH / 2, 0, 0);

  door.updateMatrixWorld(true);
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const world = new THREE.Vector3();
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    // Lisière ondulée, comme du sable poussé par le vent
    const edge = COVER_START + Math.sin(z * 0.5) * 0.35 + (valueNoise(z * 0.8, 3.7) - 0.5) * 0.6;
    const rise = smoothstep(edge - 0.4, edge + 2.2, x);
    const fadeX = 1 - smoothstep(9, 14, x);
    const fadeZ = 1 - smoothstep(6, 11, Math.abs(z));
    const ripple = (valueNoise(x * 0.9 + 11, z * 0.9) - 0.5) * 0.18;
    // Hors congère, la surface passe sous le sol / sous le battant (invisible)
    const y = lerp(-0.3, 1.0 + ripple, rise * fadeX * fadeZ);
    position.setY(i, y);

    world.set(x, y, z).applyMatrix4(door.matrixWorld);
    sandColor(world.x, world.z, world.y, color).toArray(colors, i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();

  const drift = new THREE.Mesh(geometry, material);
  drift.receiveShadow = true;
  return drift;
}

export function createBunkerDoor() {
  const rng = mulberry32(7);
  const door = new THREE.Group();
  door.position.set(DOOR.x, groundHeight(DOOR.x, DOOR.z), DOOR.z);
  door.rotation.x = DOOR.tilt;

  const steel = new THREE.MeshStandardMaterial({
    color: PALETTE.steel,
    metalness: 0.6,
    roughness: 0.65,
    flatShading: true,
  });
  const paint = new THREE.MeshStandardMaterial({
    color: PALETTE.doorPaint,
    metalness: 0.4,
    roughness: 0.7,
    flatShading: true,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: PALETTE.doorDark,
    metalness: 0.5,
    roughness: 0.8,
    flatShading: true,
  });
  const concrete = new THREE.MeshStandardMaterial({
    color: PALETTE.concrete,
    roughness: 1,
    flatShading: true,
  });
  const sand = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  });

  // Cadre en engrenage
  const ringGeometry = new THREE.ExtrudeGeometry(
    gearShape(12, DOOR.radius, ROOT_RADIUS, HOLE_RADIUS),
    { depth: RING_HEIGHT, bevelEnabled: false, curveSegments: 24 },
  );
  ringGeometry.rotateX(-Math.PI / 2); // l'extrusion pointe vers +Y
  const ring = new THREE.Mesh(ringGeometry, steel);
  ring.position.y = RING_TOP - RING_HEIGHT;
  door.add(ring);

  // Boulons sur le cadre
  const boltGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.15, 6);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bolt = new THREE.Mesh(boltGeometry, dark);
    const r = (ROOT_RADIUS + HOLE_RADIUS) / 2;
    bolt.position.set(Math.cos(a) * r, RING_TOP + 0.07, Math.sin(a) * r);
    door.add(bolt);
  }

  // Fond sombre : il apparaît dans les joints entre les lames
  const base = new THREE.Mesh(new THREE.CylinderGeometry(HOLE_RADIUS, HOLE_RADIUS, 0.5, 32), dark);
  base.position.y = PANEL_TOP - 0.25;
  door.add(base);

  // Diaphragme fermé : 8 lames jointives en spirale
  const BLADES = 8;
  const sweep = (Math.PI * 2) / BLADES;
  for (let i = 0; i < BLADES; i++) {
    const shape = irisBladeShape(i * sweep, sweep, 0.6, HOLE_RADIUS - 0.08, 0.9, 0.05);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 6,
    });
    geometry.rotateX(-Math.PI / 2);
    const blade = new THREE.Mesh(geometry, paint);
    blade.position.y = PANEL_TOP;
    door.add(blade);
  }

  // Moyeu central
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.4, 10), steel);
  hub.position.y = PANEL_TOP + 0.2;
  door.add(hub);

  // Blocs de béton cassés autour (sauf à droite, recouverte de sable)
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rand(rng, -0.12, 0.12);
    if (Math.cos(a) > 0.4) continue;
    const r = DOOR.radius + rand(rng, 0.4, 1.6);
    const block = new THREE.Mesh(
      rng() < 0.6 ? new THREE.BoxGeometry(1, 1, 1) : new THREE.DodecahedronGeometry(0.6, 0),
      concrete,
    );
    block.scale.set(rand(rng, 0.8, 1.9), rand(rng, 0.4, 1.3), rand(rng, 0.8, 1.6));
    block.position.set(Math.cos(a) * r, rand(rng, -0.1, 0.25), Math.sin(a) * r);
    block.rotation.set(rand(rng, -0.4, 0.4), rand(rng, 0, Math.PI), rand(rng, -0.4, 0.4));
    block.receiveShadow = true;
    door.add(block);
  }

  door.traverse((child) => {
    if (child.isMesh) child.castShadow = true;
  });

  // Ajoutée après le traverse : la congère reçoit les ombres sans en projeter
  door.add(createSandDrift(door, sand));
  return door;
}
