import * as THREE from 'three'
import { gearGeometry } from '../shapes.js'
import { at, box, cyl } from './props.js'

const sphere = (radius, mat, width = 8, height = 6) =>
  new THREE.Mesh(new THREE.SphereGeometry(radius, width, height), mat)
const torus = (radius, t, mat, seg = 12) =>
  new THREE.Mesh(new THREE.TorusGeometry(radius, t, 6, seg), mat)
const scaled = (mesh, x, y, z) => {
  mesh.scale.set(x, y, z)
  return mesh
}
const lay = (mesh, rx = 0, ry = 0, rz = 0) => {
  mesh.rotation.set(rx, ry, rz)
  return mesh
}

const MODELS = {
  'masque-gaz': (materials) => [
    at(scaled(sphere(0.2, materials.canvas), 1, 1.15, 0.75), 0, 0.24, 0),
    at(lay(torus(0.06, 0.02, materials.brass), 0), -0.08, 0.3, 0.14),
    at(lay(torus(0.06, 0.02, materials.brass), 0), 0.08, 0.3, 0.14),
    at(lay(cyl(0.08, 0.08, 0.16, materials.iron, 8), Math.PI / 2.4), 0, 0.12, 0.17),
  ],
  'lampe-dynamo': (materials) => [
    at(cyl(0.12, 0.14, 0.08, materials.brass, 8), 0, 0.04, 0),
    at(cyl(0.09, 0.09, 0.2, materials.glass, 8), 0, 0.18, 0),
    at(sphere(0.05, materials.bulb), 0, 0.18, 0),
    at(cyl(0.11, 0.08, 0.06, materials.brass, 8), 0, 0.31, 0),
    at(lay(torus(0.08, 0.012, materials.iron), 0, Math.PI / 2), 0, 0.4, 0),
  ],
  'carte-zone': (materials) => [
    at(lay(box(0.5, 0.01, 0.34, materials.paper), 0, 0.2), 0, 0.01, 0),
    at(lay(cyl(0.05, 0.05, 0.42, materials.paper, 8), 0, 0.2, Math.PI / 2), 0.05, 0.06, -0.12),
  ],
  'bidon-eau': (materials) => [
    at(box(0.3, 0.42, 0.18, materials.pipeDark), 0, 0.21, 0),
    at(lay(torus(0.07, 0.02, materials.iron), 0, 0, 0), 0, 0.47, 0),
    at(cyl(0.035, 0.035, 0.08, materials.brass, 6), 0.1, 0.45, 0),
  ],
  conserves: (materials) =>
    [
      [-0.1, 0],
      [0.1, 0],
      [0, 0.2],
    ].map(([x, y]) => at(cyl(0.08, 0.08, 0.18, materials.copper, 8), x, 0.09 + y, 0)),
  pastilles: (materials) => [
    at(cyl(0.07, 0.07, 0.18, materials.bottle, 8), -0.08, 0.09, 0),
    at(cyl(0.075, 0.075, 0.04, materials.brass, 8), -0.08, 0.2, 0),
    at(box(0.14, 0.08, 0.1, materials.paper), 0.1, 0.04, 0.02),
  ],
  champignons: (materials) =>
    [
      [-0.1, 0.14],
      [0.05, 0.2],
      [0.14, 0.11],
    ].flatMap(([x, height]) => [
      at(cyl(0.025, 0.03, height,materials.paper, 5), x, height / 2, 0),
      at(
        new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.06, 6), materials.woodDark),
        x,
        height + 0.02,
        0,
      ),
    ]),
  arbalete: (materials) => [
    at(box(0.55, 0.06, 0.08, materials.wood), 0, 0.06, 0),
    at(
      lay(
        new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 4, 10, Math.PI), materials.iron),
        Math.PI / 2,
        0,
        Math.PI / 2,
      ),
      0.2,
      0.08,
      0,
    ),
    at(box(0.01, 0.01, 0.44, materials.cable), 0.2, 0.08, 0),
  ],
  plastron: (materials) => [
    at(
      scaled(
        new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6, 0, Math.PI), materials.iron),
        1,
        1.2,
        0.6,
      ),
      0,
      0.32,
      0,
    ),
    ...[0.2, 0.32, 0.44].map((y) => at(box(0.04, 0.04, 0.04, materials.brass), 0, y, 0.25)),
  ],
  casque: (materials) => [
    at(sphere(0.24, materials.brass), 0, 0.26, 0),
    at(cyl(0.12, 0.12, 0.04, materials.glass, 10), 0, 0.28, 0.22).rotateX(Math.PI / 2),
    at(torus(0.12, 0.025, materials.copper), 0, 0.28, 0.22),
    at(cyl(0.26, 0.26, 0.06, materials.copper, 10), 0, 0.03, 0),
  ],
  carreaux: (materials) =>
    Array.from({ length: 6 }, (_, index) =>
      at(
        lay(cyl(0.012, 0.012, 0.42, materials.wood, 4), 0, 0, Math.PI / 2),
        0,
        0.03 + (index % 3) * 0.03,
        -0.04 + Math.floor(index / 3) * 0.06,
      ),
    ),
  engrenage: (materials) => [
    at(new THREE.Mesh(gearGeometry(0.2, { teeth: 12, depth: 0.05 }), materials.brass), 0, 0.21, 0),
  ],
  manometre: (materials) => [
    at(cyl(0.16, 0.16, 0.05, materials.brass, 12), 0, 0.22, 0).rotateX(Math.PI / 2),
    at(cyl(0.13, 0.13, 0.02, materials.dialFace, 12), 0, 0.22, 0.03).rotateX(Math.PI / 2),
    at(cyl(0.03, 0.03, 0.1, materials.brass, 6), 0, 0.05, 0),
  ],
  soupape: (materials) => [
    at(cyl(0.08, 0.1, 0.22, materials.iron, 8), 0, 0.11, 0),
    at(lay(torus(0.12, 0.02, materials.copper), Math.PI / 2), 0, 0.26, 0),
    at(cyl(0.012, 0.012, 0.06, materials.iron, 4), 0, 0.24, 0),
  ],
  cable: (materials) =>
    [0, 1, 2].map((index) =>
      at(
        lay(torus(0.16 - index * 0.01, 0.03, materials.copper, 14), Math.PI / 2),
        0,
        0.03 + index * 0.05,
        0,
      ),
    ),
  'sac-a-dos': (materials) => [
    at(box(0.36, 0.42, 0.2, materials.canvas), 0, 0.21, 0),
    at(box(0.38, 0.14, 0.22, materials.clothGreen), 0, 0.38, 0.01),
    at(box(0.24, 0.16, 0.06, materials.canvas), 0, 0.14, 0.12),
    ...[-0.1, 0.1].map((x) => at(box(0.04, 0.4, 0.03, materials.woodDark), x, 0.22, -0.11)),
  ],
  boussole: (materials) => [
    at(cyl(0.16, 0.16, 0.06, materials.brass, 12), 0, 0.03, 0),
    at(cyl(0.13, 0.13, 0.01, materials.dialFace, 12), 0, 0.065, 0),
    at(lay(box(0.02, 0.01, 0.2, materials.danger), 0, 0.6), 0, 0.075, 0),
    at(lay(torus(0.04, 0.012, materials.brass), 0), 0, 0.03, -0.18),
  ],
  gourde: (materials) => [
    at(scaled(sphere(0.16, materials.pipe), 1, 1.1, 0.55), 0, 0.18, 0),
    at(cyl(0.04, 0.05, 0.08, materials.iron, 6), 0, 0.37, 0),
  ],
  'viande-sechee': (materials) =>
    [0, 1, 2].map((index) =>
      at(
        lay(box(0.32, 0.03, 0.1, materials.rockDark), 0, 0.3 * index - 0.3),
        0,
        0.02 + index * 0.03,
        0,
      ),
    ),
  sel: (materials) => [
    at(cyl(0.11, 0.11, 0.24, materials.glass, 10), 0, 0.12, 0),
    at(cyl(0.1, 0.1, 0.16, materials.paper, 10), 0, 0.08, 0),
    at(cyl(0.12, 0.12, 0.04, materials.copper, 10), 0, 0.26, 0),
  ],
  machette: (materials) => [
    at(lay(box(0.55, 0.012, 0.09, materials.iron), 0, 0.15), 0.08, 0.02, 0),
    at(lay(cyl(0.025, 0.025, 0.2, materials.woodDark, 6), 0, 0, Math.PI / 2), -0.28, 0.025, -0.04),
  ],
  bouclier: (materials) => [
    at(lay(cyl(0.3, 0.3, 0.04, materials.iron, 14), 1.1), 0, 0.3, 0),
    at(lay(sphere(0.08, materials.brass), 1.1), 0, 0.31, 0.04),
  ],
  'cle-molette': (materials) => [
    at(lay(box(0.42, 0.03, 0.06, materials.iron), 0, 0.3), 0, 0.02, 0),
    at(lay(box(0.1, 0.03, 0.12, materials.iron), 0, 0.3), 0.2, 0.02, -0.06),
  ],
  ampoule: (materials) => [
    at(sphere(0.1, materials.bulb), 0, 0.2, 0),
    at(cyl(0.05, 0.05, 0.1, materials.brass, 8), 0, 0.06, 0),
  ],
}

const FLAT = new Set([
  'carte-zone',
  'machette',
  'viande-sechee',
  'cle-molette',
  'boussole',
  'carreaux',
])

export function createProductModel(id, mats) {
  const group = new THREE.Group()
  const parts = new THREE.Group()
  const make = MODELS[id]
  if (make) {
    make(mats).forEach((part) => parts.add(part))
  } else {
    parts.add(at(box(0.3, 0.3, 0.3, mats.wood), 0, 0.15, 0))
  }
  if (FLAT.has(id)) {
    parts.rotation.x = 1.0
    parts.position.set(0, 0.18, -0.05)
    group.add(at(box(0.36, 0.3, 0.04, mats.woodDark), 0, 0.15, -0.12).rotateX(-0.35))
  }
  group.add(parts)
  return group
}
