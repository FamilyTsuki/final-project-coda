import * as THREE from 'three';
import { PALETTE, DOOR } from './config.js';
import { groundHeight } from './desert.js';
import { mulberry32, rand, valueNoise } from './math.js';

const RING_HEIGHT = 1.2;
const RING_TOP = 0.35; // hauteur du cadre au-dessus du sol
const ROOT_RADIUS = DOOR.radius * 0.88;
const HOLE_RADIUS = DOOR.radius * 0.74;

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

// Monticule de sable low-poly, aplati à la base
function sandMound(material) {
  const geometry = new THREE.IcosahedronGeometry(1, 2);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    let x = position.getX(i);
    let y = position.getY(i);
    let z = position.getZ(i);
    // Bruit basé sur la position : les sommets partagés bougent ensemble
    const k = 1 + (valueNoise(x * 2.3 + z * 1.7 + 5, y * 2.1) - 0.5) * 0.35;
    x *= k;
    z *= k;
    y = y < 0 ? y * 0.1 : y * k;
    position.setXYZ(i, x, y, z);
  }
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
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
    color: PALETTE.sandLight,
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

  // Battant circulaire, légèrement en retrait du cadre
  const panel = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLE_RADIUS, HOLE_RADIUS, 0.5, 28),
    paint,
  );
  panel.position.y = -0.05;
  door.add(panel);

  const innerRing = new THREE.Mesh(
    new THREE.CylinderGeometry(HOLE_RADIUS * 0.72, HOLE_RADIUS * 0.72, 0.08, 28),
    dark,
  );
  innerRing.position.y = 0.24;
  door.add(innerRing);

  // Lames en diaphragme (comme sur le croquis)
  const bladeGeometry = new THREE.BoxGeometry(0.28, 0.12, HOLE_RADIUS * 0.85);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const blade = new THREE.Mesh(bladeGeometry, paint);
    const r = HOLE_RADIUS * 0.42;
    blade.position.set(Math.cos(a) * r, 0.32, Math.sin(a) * r);
    blade.rotation.y = -a + 0.35;
    door.add(blade);
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.35, 10), steel);
  hub.position.y = 0.38;
  door.add(hub);

  // Blocs de béton cassés autour (sauf à droite, recouverte de sable)
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + rand(rng, -0.12, 0.12);
    if (Math.cos(a) > 0.55) continue;
    const r = DOOR.radius + rand(rng, 0.4, 1.6);
    const block = new THREE.Mesh(
      rng() < 0.6 ? new THREE.BoxGeometry(1, 1, 1) : new THREE.DodecahedronGeometry(0.6, 0),
      concrete,
    );
    block.scale.set(rand(rng, 0.8, 1.9), rand(rng, 0.4, 1.3), rand(rng, 0.8, 1.6));
    block.position.set(Math.cos(a) * r, rand(rng, -0.1, 0.25), Math.sin(a) * r);
    block.rotation.set(rand(rng, -0.4, 0.4), rand(rng, 0, Math.PI), rand(rng, -0.4, 0.4));
    block.castShadow = true;
    block.receiveShadow = true;
    door.add(block);
  }

  // Sable qui recouvre la partie droite de la porte (~1/7 du diamètre)
  const coverStart = DOOR.radius - (2 * DOOR.radius) / 7;
  const mainMound = sandMound(sand);
  mainMound.scale.set(2.8, 1.1, 6.5);
  mainMound.position.set(coverStart + 2.4, 0, 0.3);
  door.add(mainMound);

  const sideMound = sandMound(sand);
  sideMound.scale.set(3.2, 0.7, 4);
  sideMound.position.set(coverStart + 4.6, 0, -3.2);
  sideMound.rotation.y = 0.6;
  door.add(sideMound);

  door.traverse((child) => {
    if (child.isMesh) child.castShadow = true;
  });
  return door;
}
