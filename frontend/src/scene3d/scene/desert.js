import * as THREE from 'three'
import { PALETTE, DOOR, BUNKER } from './config.js'
import { fbm, lerp, smoothstep } from './math.js'

const DOOR_SLOPE = Math.tan(DOOR.tilt)

export function groundHeight(x, z) {
  const distance = Math.hypot(x, z)

  const far = smoothstep(40, 400, distance)

  let height = (fbm(x * 0.0035 + 11, z * 0.0035 - 7, 4) - 0.5) * 36 * far
  height += Math.sin((x * 0.6 + z) * 0.012 + fbm(x * 0.004, z * 0.004) * 5) * 6 * far
  height += (fbm(x * 0.03, z * 0.03, 3) - 0.5) * 2.2

  const doorDistance = Math.hypot(x - DOOR.x, z - DOOR.z)
  let plane = -(z - DOOR.z) * DOOR_SLOPE
  if (plane < 0) {
    plane *= lerp(1, 0.35, smoothstep(14, 28, doorDistance))
  }

  const weight = 1 - smoothstep(14, 30, doorDistance)
  return lerp(height, plane, weight)
}

const SAND_LIGHT = new THREE.Color(PALETTE.sandLight)
const SAND_DARK = new THREE.Color(PALETTE.sandDark)

export function sandColor(x, z, y, target = new THREE.Color()) {
  const shade = fbm(x * 0.05 + 3, z * 0.05, 2) * 0.6 + smoothstep(-10, 15, y) * 0.4
  return target.copy(SAND_DARK).lerp(SAND_LIGHT, shade)
}

export function createDesert() {
  const SIZE = 5000
  const SEGMENTS = 280
  const half = SIZE / 2

  const geometry = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
  geometry.rotateX(-Math.PI / 2)

  const position = geometry.attributes.position
  const colors = new Float32Array(position.count * 3)
  const color = new THREE.Color()

  for (let index = 0; index < position.count; index++) {
    const coordU = position.getX(index) / half
    const value = position.getZ(index) / half
    const x = Math.sign(coordU) * coordU * coordU * half
    const z = Math.sign(value) * value * value * half
    const y = groundHeight(x, z)
    position.setXYZ(index, x, y, z)

    sandColor(x, z, y, color).toArray(colors, index * 3)
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()

  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    flatShading: true,
    roughness: 1,
    metalness: 0,
    side: THREE.DoubleSide,

    clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 0, -1), BUNKER.sectionZ)],
  })

  const desert = new THREE.Mesh(geometry, material)
  desert.receiveShadow = true
  return desert
}
