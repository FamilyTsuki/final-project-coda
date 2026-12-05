import * as THREE from 'three';
import { gearGeometry } from '../shapes.js';
import { at, box, cyl } from './props.js';

// Un petit modèle low-poly par article du catalogue (clé = id produit).
// Origine : posé sur le comptoir, centré. Hauteur ~0,3 à 0,6 m.
const sphere = (r, mat, w = 8, h = 6) => new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat);
const torus = (r, t, mat, seg = 12) => new THREE.Mesh(new THREE.TorusGeometry(r, t, 6, seg), mat);
const scaled = (mesh, x, y, z) => {
  mesh.scale.set(x, y, z);
  return mesh;
};
const lay = (mesh, rx = 0, ry = 0, rz = 0) => {
  mesh.rotation.set(rx, ry, rz);
  return mesh;
};

const MODELS = {
  'masque-gaz': (m) => [
    at(scaled(sphere(0.2, m.canvas), 1, 1.15, 0.75), 0, 0.24, 0),
    at(lay(torus(0.06, 0.02, m.brass), 0), -0.08, 0.3, 0.14),
    at(lay(torus(0.06, 0.02, m.brass), 0), 0.08, 0.3, 0.14),
    at(lay(cyl(0.08, 0.08, 0.16, m.iron, 8), Math.PI / 2.4), 0, 0.12, 0.17),
  ],
  'lampe-dynamo': (m) => [
    at(cyl(0.12, 0.14, 0.08, m.brass, 8), 0, 0.04, 0),
    at(cyl(0.09, 0.09, 0.2, m.glass, 8), 0, 0.18, 0),
    at(sphere(0.05, m.bulb), 0, 0.18, 0),
    at(cyl(0.11, 0.08, 0.06, m.brass, 8), 0, 0.31, 0),
    at(lay(torus(0.08, 0.012, m.iron), 0, Math.PI / 2), 0, 0.4, 0),
  ],
  'carte-zone': (m) => [
    at(lay(box(0.5, 0.01, 0.34, m.paper), 0, 0.2), 0, 0.01, 0),
    at(lay(cyl(0.05, 0.05, 0.42, m.paper, 8), 0, 0.2, Math.PI / 2), 0.05, 0.06, -0.12),
  ],
  'bidon-eau': (m) => [
    at(box(0.3, 0.42, 0.18, m.pipeDark), 0, 0.21, 0),
    at(lay(torus(0.07, 0.02, m.iron), 0, 0, 0), 0, 0.47, 0),
    at(cyl(0.035, 0.035, 0.08, m.brass, 6), 0.1, 0.45, 0),
  ],
  conserves: (m) =>
    [[-0.1, 0], [0.1, 0], [0, 0.2]].map(([x, y]) => at(cyl(0.08, 0.08, 0.18, m.copper, 8), x, 0.09 + y, 0)),
  pastilles: (m) => [
    at(cyl(0.07, 0.07, 0.18, m.bottle, 8), -0.08, 0.09, 0),
    at(cyl(0.075, 0.075, 0.04, m.brass, 8), -0.08, 0.2, 0),
    at(box(0.14, 0.08, 0.1, m.paper), 0.1, 0.04, 0.02),
  ],
  champignons: (m) =>
    [[-0.1, 0.14], [0.05, 0.2], [0.14, 0.11]].flatMap(([x, h]) => [
      at(cyl(0.025, 0.03, h, m.paper, 5), x, h / 2, 0),
      at(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 6), m.woodDark), x, h + 0.02, 0),
    ]),
  arbalete: (m) => [
    at(box(0.55, 0.06, 0.08, m.wood), 0, 0.06, 0),
    at(lay(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 4, 10, Math.PI), m.iron), Math.PI / 2, 0, Math.PI / 2), 0.2, 0.08, 0),
    at(box(0.01, 0.01, 0.44, m.cable), 0.2, 0.08, 0),
  ],
  plastron: (m) => [
    at(scaled(new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6, 0, Math.PI), m.iron), 1, 1.2, 0.6), 0, 0.32, 0),
    ...[0.2, 0.32, 0.44].map((y) => at(box(0.04, 0.04, 0.04, m.brass), 0, y, 0.25)),
  ],
  casque: (m) => [
    at(sphere(0.24, m.brass), 0, 0.26, 0),
    at(cyl(0.12, 0.12, 0.04, m.glass, 10), 0, 0.28, 0.22).rotateX(Math.PI / 2),
    at(torus(0.12, 0.025, m.copper), 0, 0.28, 0.22),
    at(cyl(0.26, 0.26, 0.06, m.copper, 10), 0, 0.03, 0),
  ],
  carreaux: (m) =>
    Array.from({ length: 6 }, (_, i) => at(lay(cyl(0.012, 0.012, 0.42, m.wood, 4), 0, 0, Math.PI / 2), 0, 0.03 + (i % 3) * 0.03, -0.04 + Math.floor(i / 3) * 0.06)),
  engrenage: (m) => [at(new THREE.Mesh(gearGeometry(0.2, { teeth: 12, depth: 0.05 }), m.brass), 0, 0.21, 0)],
  manometre: (m) => [
    at(cyl(0.16, 0.16, 0.05, m.brass, 12), 0, 0.22, 0).rotateX(Math.PI / 2),
    at(cyl(0.13, 0.13, 0.02, m.dialFace, 12), 0, 0.22, 0.03).rotateX(Math.PI / 2),
    at(cyl(0.03, 0.03, 0.1, m.brass, 6), 0, 0.05, 0),
  ],
  soupape: (m) => [
    at(cyl(0.08, 0.1, 0.22, m.iron, 8), 0, 0.11, 0),
    at(lay(torus(0.12, 0.02, m.copper), Math.PI / 2), 0, 0.26, 0),
    at(cyl(0.012, 0.012, 0.06, m.iron, 4), 0, 0.24, 0),
  ],
  cable: (m) => [0, 1, 2].map((i) => at(lay(torus(0.16 - i * 0.01, 0.03, m.copper, 14), Math.PI / 2), 0, 0.03 + i * 0.05, 0)),
  'sac-a-dos': (m) => [
    at(box(0.36, 0.42, 0.2, m.canvas), 0, 0.21, 0),
    at(box(0.38, 0.14, 0.22, m.clothGreen), 0, 0.38, 0.01),
    at(box(0.24, 0.16, 0.06, m.canvas), 0, 0.14, 0.12),
    ...[-0.1, 0.1].map((x) => at(box(0.04, 0.4, 0.03, m.woodDark), x, 0.22, -0.11)),
  ],
  boussole: (m) => [
    at(cyl(0.16, 0.16, 0.06, m.brass, 12), 0, 0.03, 0),
    at(cyl(0.13, 0.13, 0.01, m.dialFace, 12), 0, 0.065, 0),
    at(lay(box(0.02, 0.01, 0.2, m.danger), 0, 0.6), 0, 0.075, 0),
    at(lay(torus(0.04, 0.012, m.brass), 0), 0, 0.03, -0.18),
  ],
  gourde: (m) => [
    at(scaled(sphere(0.16, m.pipe), 1, 1.1, 0.55), 0, 0.18, 0),
    at(cyl(0.04, 0.05, 0.08, m.iron, 6), 0, 0.37, 0),
  ],
  'viande-sechee': (m) =>
    [0, 1, 2].map((i) => at(lay(box(0.32, 0.03, 0.1, m.rockDark), 0, 0.3 * i - 0.3), 0, 0.02 + i * 0.03, 0)),
  sel: (m) => [
    at(cyl(0.11, 0.11, 0.24, m.glass, 10), 0, 0.12, 0),
    at(cyl(0.1, 0.1, 0.16, m.paper, 10), 0, 0.08, 0),
    at(cyl(0.12, 0.12, 0.04, m.copper, 10), 0, 0.26, 0),
  ],
  machette: (m) => [
    at(lay(box(0.55, 0.012, 0.09, m.iron), 0, 0.15), 0.08, 0.02, 0),
    at(lay(cyl(0.025, 0.025, 0.2, m.woodDark, 6), 0, 0, Math.PI / 2), -0.28, 0.025, -0.04),
  ],
  bouclier: (m) => [
    at(lay(cyl(0.3, 0.3, 0.04, m.iron, 14), 1.1), 0, 0.3, 0),
    at(lay(sphere(0.08, m.brass), 1.1), 0, 0.31, 0.04),
  ],
  'cle-molette': (m) => [
    at(lay(box(0.42, 0.03, 0.06, m.iron), 0, 0.3), 0, 0.02, 0),
    at(lay(box(0.1, 0.03, 0.12, m.iron), 0, 0.3), 0.2, 0.02, -0.06),
  ],
  ampoule: (m) => [
    at(sphere(0.1, m.bulb), 0, 0.2, 0),
    at(cyl(0.05, 0.05, 0.1, m.brass, 8), 0, 0.06, 0),
  ],
};

// Objets plats : présentés inclinés vers la caméra sur un petit chevalet, sinon illisibles
const FLAT = new Set(['carte-zone', 'machette', 'viande-sechee', 'cle-molette', 'boussole', 'carreaux']);

export function createProductModel(id, mats) {
  const group = new THREE.Group();
  const parts = new THREE.Group();
  const make = MODELS[id];
  if (make) make(mats).forEach((part) => parts.add(part));
  else parts.add(at(box(0.3, 0.3, 0.3, mats.wood), 0, 0.15, 0));
  if (FLAT.has(id)) {
    parts.rotation.x = 1.0;
    parts.position.set(0, 0.18, -0.05);
    group.add(at(box(0.36, 0.3, 0.04, mats.woodDark), 0, 0.15, -0.12).rotateX(-0.35));
  }
  group.add(parts);
  return group;
}
