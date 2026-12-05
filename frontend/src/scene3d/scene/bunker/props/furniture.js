import * as THREE from 'three'
import { at, box, cyl } from './primitives.js'

export function createShelf(width, mats) {
  const shelf = new THREE.Group()
  const depth = 0.8
  const height = 3
  for (const x of [-width / 2, width / 2]) {
    for (const z of [-depth / 2, depth / 2])
      shelf.add(at(box(0.08, height, 0.08, mats.iron), x, height / 2, z))
  }
  const levels = [0.3, 1.25, 2.2]
  for (const y of levels) shelf.add(at(box(width, 0.06, depth, mats.wood), 0, y, 0))
  return { object: shelf, levels }
}

export function createBarrel(mats) {
  const barrel = new THREE.Group()
  barrel.add(at(cyl(0.42, 0.42, 1.05, mats.iron, 10), 0, 0.525, 0))
  for (const y of [0.2, 0.85]) barrel.add(at(cyl(0.44, 0.44, 0.06, mats.brass, 10), 0, y, 0))
  return barrel
}

export function createCrate(size, mats) {
  const crate = new THREE.Group()
  crate.add(at(box(size, size, size, mats.wood), 0, size / 2, 0))
  const plank = at(box(size * 1.3, size * 0.14, 0.04, mats.woodDark), 0, size / 2, size / 2 + 0.02)
  plank.rotation.z = Math.PI / 4
  crate.add(plank)
  return crate
}

export const createCan = (mats) => at(cyl(0.09, 0.09, 0.2, mats.copper, 8), 0, 0.1, 0)

export function createBottle(mats) {
  const bottle = new THREE.Group()
  bottle.add(at(cyl(0.08, 0.08, 0.28, mats.bottle, 8), 0, 0.14, 0))
  bottle.add(at(cyl(0.03, 0.05, 0.12, mats.bottle, 6), 0, 0.34, 0))
  return bottle
}

export function createHelmet(mats) {
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.brass,
  )
  return helmet
}

export function createRifle(mats) {
  const rifle = new THREE.Group()
  rifle.add(at(box(1.6, 0.06, 0.06, mats.iron), 0.2, 0, 0))
  rifle.add(at(box(0.6, 0.16, 0.07, mats.wood), -0.75, -0.04, 0))
  return rifle
}

export function createWeaponRack(mats) {
  const rack = new THREE.Group()
  rack.add(at(box(2.6, 2.2, 0.1, mats.woodDark), 0, 0, 0))
  for (let index = 0; index < 4; index++) {
    const rifle = createRifle(mats)
    rifle.position.set(0, 0.75 - index * 0.5, 0.1)
    if (index % 2) {
      rifle.rotation.z = 0.05
    } else {
      rifle.rotation.z = -0.05
    }
    rack.add(rifle)
  }
  return rack
}

export function createTire(mats) {
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.18, 6, 12), mats.rubber)
  tire.rotation.x = Math.PI / 2
  return tire
}

export function createWaterTank(mats) {
  const tank = new THREE.Group()
  tank.add(at(cyl(1.8, 1.8, 5, mats.copper, 16), 0, 2.6, 0))
  for (const y of [0.8, 2.6, 4.4]) tank.add(at(cyl(1.85, 1.85, 0.12, mats.brass, 16), 0, y, 0))
  const wheel = at(
    new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 12), mats.brass),
    0,
    1,
    1.9,
  )
  tank.add(wheel, at(cyl(0.15, 0.15, 0.6, mats.iron, 8), 0, 0.3, 1.9))
  return tank
}

export function createCounter(width, mats) {
  const counter = new THREE.Group()
  counter.add(at(box(width, 1.02, 0.9, mats.wood), 0, 0.51, 0))
  counter.add(at(box(width + 0.2, 0.08, 1.0, mats.brass), 0, 1.06, 0))
  counter.add(at(box(width, 0.1, 0.04, mats.copper), 0, 0.2, 0.46))
  for (let x = -width / 2 + 0.6; x < width / 2; x += 1.2)
    counter.add(at(box(0.06, 0.8, 0.04, mats.woodDark), x, 0.55, 0.46))
  return counter
}

