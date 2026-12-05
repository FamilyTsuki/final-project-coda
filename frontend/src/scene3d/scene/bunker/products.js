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
