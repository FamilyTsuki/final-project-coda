import * as THREE from 'three'
import { gearGeometry } from '../../shapes.js'
import { plaqueTexture } from '../../textures.js'

export const box = (boxWidth, h, distance, mat) =>
  new THREE.Mesh(new THREE.BoxGeometry(boxWidth, h, distance), mat)
export const cyl = (rt, rb, h, mat, seg = 10) =>
  new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat)
export function at(object, x, y, z) {
  object.position.set(x, y, z)
  return object
}

export function createLamp(mats) {
  const lamp = new THREE.Group()
  lamp.add(at(cyl(0.02, 0.02, 1, mats.iron, 4), 0, -0.5, 0))
  lamp.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.35, 8), mats.brass), 0, -1.1, 0))
  lamp.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), mats.bulb), 0, -1.3, 0))
  return lamp
}

export function createPipeRun(x0, x1, mats, radius = 0.18) {
  const pipes = new THREE.Group()
  const length = x1 - x0
  const pipe = cyl(radius, radius, length, mats.copper, 8)
  pipe.rotation.z = Math.PI / 2
  pipe.position.x = (x0 + x1) / 2
  pipes.add(pipe)
  for (let x = x0 + 1; x < x1; x += 2.5) {
    const flange = cyl(radius * 1.5, radius * 1.5, 0.12, mats.brass, 8)
    flange.rotation.z = Math.PI / 2
    flange.position.x = x
    pipes.add(flange)
  }
  return pipes
}

export function createGear(radius, mat, options) {
  const gear = new THREE.Group()
  gear.add(new THREE.Mesh(gearGeometry(radius, options), mat))
  const hub = cyl(radius * 0.22, radius * 0.22, (options?.depth ?? 0.3) + 0.15, mat, 8)
  hub.rotation.x = Math.PI / 2
  gear.add(hub)
  return gear
}

export function createBeacon(mats) {
  const beacon = new THREE.Group()
  beacon.add(at(cyl(0.25, 0.3, 0.15, mats.iron, 10), 0, -0.075, 0))
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
    mats.beaconGlass,
  )
  beacon.add(at(dome, 0, -0.15, 0))

  const beams = new THREE.Group()
  beams.position.y = -0.3
  const LENGTH = 2.2
  for (const angle of [0, Math.PI]) {
    const geometry = new THREE.ConeGeometry(0.45, LENGTH, 12, 1, true)
    geometry.translate(0, -LENGTH / 2, 0)
    geometry.rotateZ(Math.PI / 2)
    const beam = new THREE.Mesh(geometry, mats.beam)
    beam.rotation.y = angle
    beams.add(beam)
  }
  beacon.add(beams)
  return { object: beacon, beams }
}

