import * as THREE from 'three';
import { BUNKER } from '../config.js';
import { groundHeight } from '../desert.js';
import { mulberry32, rand } from '../math.js';

// Épaisseur et profondeur des cadres autour des ouvertures de la coupe
const FRAME = 0.25;
const FRAME_HALF_DEPTH = 0.3;

// Contour d'une salle : bas carré, coins du haut arrondis (voûte si le rayon est grand).
// Peu de segments par arc : rendu facetté low-poly.
export function roomOutline({ x0, y0, x1, y1, radius = 0 }, target = new THREE.Shape()) {
  const r = Math.min(radius, (x1 - x0) / 2, (y1 - y0) / 2);
  target.moveTo(x0, y0);
  target.lineTo(x1, y0);
  if (r > 0) {
    target.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
    target.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  } else {
    target.lineTo(x1, y1);
    target.lineTo(x0, y1);
  }
  target.closePath();
  return target;
}

// Intérieur d'une salle : le contour extrudé vers le fond.
// Rendu en BackSide : on voit les parois depuis l'intérieur et le fond, la face avant est invisible.
// La coque s'arrête derrière les cadres pour éviter que leurs faces se superposent.
export function createRoomShell(rect, wallMaterial, floorMaterial) {
  const room = new THREE.Group();
  const z0 = BUNKER.sectionZ - FRAME_HALF_DEPTH - 0.01;
  const z1 = BUNKER.sectionZ - BUNKER.depth;
  const geometry = new THREE.ExtrudeGeometry(roomOutline(rect), {
    depth: z0 - z1,
    bevelEnabled: false,
    curveSegments: 4,
  });
  geometry.translate(0, 0, z1);
  room.add(new THREE.Mesh(geometry, wallMaterial));

  const w = rect.x1 - rect.x0;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, z0 - z1), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set((rect.x0 + rect.x1) / 2, rect.y0 + 0.01, (z0 + z1) / 2);
  room.add(floor);
  return room;
}

// Plan de coupe en terre : strates, ouvertures arrondies avec cadres, cailloux, racines,
// tuyaux et câbles. Son bord haut suit le relief du désert.
export function createSoilFace(rects, mats) {
  const z = BUNKER.sectionZ;
  const W = 220;
  const BOTTOM = -95;
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(-W, BOTTOM);
  shape.lineTo(W, BOTTOM);
  const xs = [];
  for (let x = W; x > 40; x -= 10) xs.push(x);
  for (let x = 40; x > -40; x -= 1) xs.push(x);
  for (let x = -40; x >= -W; x -= 10) xs.push(x);
  xs.forEach((x) => shape.lineTo(x, groundHeight(x, z)));
  shape.closePath();
  for (const rect of rects) shape.holes.push(roomOutline(rect, new THREE.Path()));

  // UV : u répété horizontalement, v = profondeur (strates de la surface à la roche)
  const geometry = new THREE.ShapeGeometry(shape, 4);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 24, (pos.getY(i) - BOTTOM) / 100);
  const face = new THREE.Mesh(geometry, mats.soil);
  face.position.z = z;
  group.add(face);

  // Cadres : le contour de l'ouverture, épaissi vers l'extérieur
  for (const rect of rects) {
    const outer = roomOutline(
      { x0: rect.x0 - FRAME, y0: rect.y0 - FRAME, x1: rect.x1 + FRAME, y1: rect.y1 + FRAME, radius: rect.radius ? rect.radius + FRAME : 0 },
      new THREE.Shape(),
    );
    outer.holes.push(roomOutline(rect, new THREE.Path()));
    const frameGeometry = new THREE.ExtrudeGeometry(outer, {
      depth: FRAME_HALF_DEPTH * 2,
      bevelEnabled: false,
      curveSegments: 4,
    });
    frameGeometry.translate(0, 0, z - FRAME_HALF_DEPTH);
    group.add(new THREE.Mesh(frameGeometry, mats.frame));
  }

  group.add(createEarthDetails(rects, mats));
  return group;
}

// Décor dans la terre, hors des ouvertures
function createEarthDetails(rects, mats) {
  const rng = mulberry32(404);
  const group = new THREE.Group();
  const z = BUNKER.sectionZ + 0.05;
  const margin = 0.8;
  const isFree = (x, y, r) =>
    rects.every((o) => x + r < o.x0 - margin || x - r > o.x1 + margin || y + r < o.y0 - margin || y - r > o.y1 + margin);

  // Cailloux aplatis, plus gros et plus gris en profondeur
  const rockMats = [mats.rock, mats.rockDark, mats.rockLight];
  for (let i = 0, placed = 0; i < 600 && placed < 90; i++) {
    const x = rand(rng, -24, 24);
    const y = rand(rng, -60, -1.5);
    const r = rand(rng, 0.25, 0.6) + (-y / 60) * rand(rng, 0, 0.9);
    if (y + r > groundHeight(x, BUNKER.sectionZ) - 0.6 || !isFree(x, y, r)) continue;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), rockMats[Math.floor(rng() * 3)]);
    rock.position.set(x, y, z);
    rock.scale.z = 0.35;
    rock.rotation.set(rng() * 3, rng() * 3, rng() * 3);
    group.add(rock);
    placed += 1;
  }

  // Racines qui descendent depuis la surface
  for (let i = 0; i < 14; i++) {
    const x = rand(rng, -20, 20);
    const top = groundHeight(x, BUNKER.sectionZ) - 0.1;
    const points = [];
    let px = x;
    for (let k = 0; k < 5; k++) {
      points.push(new THREE.Vector3(px, top - k * rand(rng, 0.5, 0.9), z));
      px += rand(rng, -0.5, 0.5);
    }
    if (!points.every((p) => isFree(p.x, p.y, 0.1))) continue;
    const curve = new THREE.CatmullRomCurve3(points);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, rand(rng, 0.03, 0.08), 4), mats.root));
  }

  // Tuyaux et câbles dans les dalles entre les étages
  const slabs = [];
  for (let i = 0; i < rects.length; i++) {
    for (let j = 0; j < rects.length; j++) {
      const gap = rects[j].y0 - rects[i].y1;
      if (gap > 1 && gap < 2) slabs.push(rects[i].y1 + gap / 2);
    }
  }
  [...new Set(slabs.map((y) => y.toFixed(2)))].forEach((ys, k) => {
    const y = Number(ys);
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 48, 8), k % 2 ? mats.pipe : mats.pipeDark);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, y + (k % 2 ? 0.2 : -0.15), z + 0.1);
    group.add(pipe);
    // Câble qui pend entre deux attaches
    const x0 = rand(rng, -10, -2);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, y + 0.4, z + 0.12),
      new THREE.Vector3(x0 + 2, y - 0.3, z + 0.12),
      new THREE.Vector3(x0 + 4, y + 0.4, z + 0.12),
    );
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.04, 4), mats.cable));
  });

  return group;
}
