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

