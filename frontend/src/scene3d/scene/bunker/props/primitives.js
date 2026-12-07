import * as THREE from 'three'
import { lerp } from '../../math.js'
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

export function createDoor(mats) {
  const door = new THREE.Group()
  const W = 2.1
  const H = 3.1
  for (const x of [-(W / 2 + 0.12), W / 2 + 0.12])
    door.add(at(box(0.24, H + 0.3, 0.25, mats.brass), x, (H + 0.3) / 2, 0))
  door.add(at(box(W + 0.48, 0.3, 0.25, mats.brass), 0, H + 0.15, 0))
  door.add(at(box(W, H, 0.12, mats.iron), 0, H / 2, 0))
  for (const y of [0.5, H - 0.5]) door.add(at(box(W, 0.14, 0.16, mats.copper), 0, y, 0.02))
  const porthole = at(
    new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 6, 16), mats.brass),
    0,
    H * 0.7,
    0.08,
  )
  const glass = at(cyl(0.28, 0.28, 0.04, mats.porthole, 16), 0, H * 0.7, 0.07)
  glass.rotation.x = Math.PI / 2
  const wheel = at(
    new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 12), mats.brass),
    0.55,
    H * 0.42,
    0.1,
  )
  door.add(porthole, glass, wheel)
  return door
}

export function createPlaque(text, width, height, mats) {
  const material = new THREE.MeshStandardMaterial({
    map: plaqueTexture(text, width / height),
    metalness: 0.5,
    roughness: 0.5,
  })
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material)
}

export function createSulfurGauge(mats, threshold) {
  const H = 4
  const gauge = new THREE.Group()
  gauge.add(at(cyl(1.0, 1.1, 0.5, mats.brass, 14), 0, 0.25, 0))

  const fluidGeometry = new THREE.CylinderGeometry(0.55, 0.55, 1, 16)
  fluidGeometry.translate(0, 0.5, 0)
  const fluid = at(new THREE.Mesh(fluidGeometry, mats.sulfur), 0, 0.5, 0)
  gauge.add(fluid)
  gauge.add(at(cyl(0.65, 0.65, H, mats.glass, 16), 0, 0.5 + H / 2, 0))

  const mark = at(
    new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 6, 20), mats.danger),
    0,
    0.5 + H * threshold,
    0,
  )
  mark.rotation.x = Math.PI / 2
  gauge.add(mark)
  gauge.add(at(cyl(0.8, 0.75, 0.3, mats.brass, 14), 0, 0.65 + H, 0))
  gauge.add(at(cyl(0.12, 0.12, 2, mats.copper, 8), 0, 1.8 + H, 0))

  const dial = new THREE.Group()
  dial.position.set(1.4, 2.4, 0.2)
  const face = cyl(0.55, 0.55, 0.1, mats.dialFace, 20)
  face.rotation.x = Math.PI / 2
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 20), mats.brass)
  const needleGeometry = new THREE.BoxGeometry(0.05, 0.42, 0.03)
  needleGeometry.translate(0, 0.2, 0)
  const needle = at(new THREE.Mesh(needleGeometry, mats.danger), 0, 0, 0.08)
  dial.add(face, rim, needle, at(cyl(0.05, 0.05, 2.4, mats.iron, 6), 0, -1.2, -0.1))
  gauge.add(dial)

  const plaque = createPlaque('SOUFRE', 1.6, 0.4, mats)
  gauge.add(at(plaque, 0, 0.25, 1.12))

  return {
    object: gauge,
    update(level) {
      fluid.scale.y = Math.max(0.01, level * H)
      needle.rotation.z = lerp(2.3, -2.3, level)
    },
  }
}
