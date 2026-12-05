import * as THREE from 'three'
import { PALETTE, BUNKER } from './config.js'

const COUNT = 5000

const BOUNDS = { x: 70, yMax: 14, zMin: -90, zMax: BUNKER.sectionZ - 0.5 }

function dotTexture() {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const group = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  group.addColorStop(0, 'rgba(255,255,255,1)')
  group.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = group
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

const randomHeight = () => Math.pow(Math.random(), 2.2) * BOUNDS.yMax

export function createSandWind() {
  const positions = new Float32Array(COUNT * 3)
  const speeds = new Float32Array(COUNT)
  const phases = new Float32Array(COUNT)

  for (let index = 0; index < COUNT; index++) {
    positions[index * 3] = (Math.random() * 2 - 1) * BOUNDS.x
    positions[index * 3 + 1] = randomHeight()
    positions[index * 3 + 2] = BOUNDS.zMin + Math.random() * (BOUNDS.zMax - BOUNDS.zMin)
    speeds[index] = 0.6 + Math.random() * 0.8
    phases[index] = Math.random() * Math.PI * 2
  }

  const geometry = new THREE.BufferGeometry()
  const attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position', attribute)

  const material = new THREE.PointsMaterial({
    color: PALETTE.sandDust,
    size: 0.14,
    map: dotTexture(),
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    sizeAttenuation: true,
  })

  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  function update(dt, elapsed) {
    const wind = 7 + Math.sin(elapsed * 0.5) * 2.5 + Math.sin(elapsed * 1.7)
    for (let index = 0; index < COUNT; index++) {
      const ix = index * 3
      positions[ix] += wind * speeds[index] * dt
      positions[ix + 1] += Math.sin(elapsed * 1.5 + phases[index]) * 0.4 * dt
      if (positions[ix] > BOUNDS.x || positions[ix + 1] < 0) {
        positions[ix] = -BOUNDS.x
        positions[ix + 1] = randomHeight()
      }
    }
    attribute.needsUpdate = true
  }

  return { object: points, update }
}
