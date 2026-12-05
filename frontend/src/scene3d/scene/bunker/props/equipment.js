import * as THREE from 'three'
import { at, box, cyl } from './primitives.js'

export function createWorkbench(mats) {
  const bench = new THREE.Group()
  bench.add(at(box(3, 0.15, 1.2, mats.wood), 0, 1, 0))
  for (const x of [-1.4, 1.4])
    for (const z of [-0.5, 0.5]) bench.add(at(box(0.1, 1, 0.1, mats.iron), x, 0.5, z))
  bench.add(at(box(0.4, 0.3, 0.3, mats.iron), 1.1, 1.22, 0.3))
  for (let index = 0; index < 5; index++) {
    const tool = at(box(0.05, 0.6, 0.02, mats.iron), -1.2 + index * 0.4, 2.2, -0.55)
    if (index % 2) {
      tool.rotation.z = 0.15
    } else {
      tool.rotation.z = -0.15
    }
    bench.add(tool)
  }
  bench.add(at(box(3, 1.2, 0.06, mats.woodDark), 0, 2.2, -0.6))
  return bench
}

export function createBoiler(mats) {
  const boiler = new THREE.Group()
  boiler.add(at(cyl(1.6, 1.6, 0.4, mats.iron, 16), 0, 0.2, 0))
  boiler.add(at(cyl(1.4, 1.4, 4, mats.copper, 16), 0, 2.4, 0))
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.copper,
  )
  boiler.add(at(dome, 0, 4.4, 0))
  for (const y of [1.2, 2.4, 3.6]) boiler.add(at(cyl(1.45, 1.45, 0.12, mats.brass, 16), 0, y, 0))
  boiler.add(at(cyl(0.25, 0.25, 2, mats.iron, 8), 0, 6.2, 0))
  const fireDoor = at(box(0.8, 0.6, 0.1, mats.fire), 0, 0.9, 1.4)
  boiler.add(fireDoor)
  return boiler
}

export function createFurnace(mats) {
  const furnace = new THREE.Group()
  furnace.add(at(box(2.4, 2.2, 1.8, mats.iron), 0, 1.1, 0))
  furnace.add(at(box(1.2, 0.8, 0.05, mats.fire), 0, 0.9, 0.92))
  furnace.add(at(cyl(0.3, 0.3, 4, mats.iron, 8), 0.6, 4, -0.3))
  for (let index = 0; index < 9; index++) {
    const lump = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.25 + (index % 3) * 0.1, 0),
      mats.coal,
    )
    lump.position.set(
      -2 + (index % 4) * 0.35,
      0.15 + Math.floor(index / 4) * 0.25,
      0.8 - (index % 3) * 0.3,
    )
    furnace.add(lump)
  }
  return furnace
}

