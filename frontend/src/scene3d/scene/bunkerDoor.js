import * as THREE from 'three'
import { PALETTE, DOOR } from './config.js'
import { groundHeight, sandColor } from './desert.js'
import { lerp, mulberry32, rand, smoothstep, valueNoise } from './math.js'
import { gearShape } from './shapes.js'

const RING_HEIGHT = 1.2
const RING_TOP = 0.35
const PANEL_TOP = 0.2
const ROOT_RADIUS = DOOR.radius * 0.88
const HOLE_RADIUS = DOOR.radius * 0.74

const COVER_START = DOOR.radius - (2 * DOOR.radius) / 7

function irisBladeShape(startAngle, sweep, innerRadius, outerRadius, twist, gap) {
  const shape = new THREE.Shape()
  const SAMPLES = 8
  const edge = (baseAngle, ratio) => {
    const radiusVal = lerp(innerRadius, outerRadius, ratio)
    const first = baseAngle + twist * ratio
    return [Math.cos(first) * radiusVal, Math.sin(first) * radiusVal]
  }
  const a0 = startAngle + gap / 2
  const a1 = startAngle + sweep - gap / 2

  for (let index = 0; index <= SAMPLES; index++) {
    const [x, y] = edge(a0, index / SAMPLES)
    if (index === 0) {
      shape.moveTo(x, y)
    } else {
      shape.lineTo(x, y)
    }
  }

  shape.absarc(0, 0, outerRadius, a0 + twist, a1 + twist, false)

  for (let index = SAMPLES; index >= 0; index--) shape.lineTo(...edge(a1, index / SAMPLES))
  shape.closePath()
  return shape
}

function createSandDrift(door, material) {
  const WIDTH = 16
  const DEPTH = 24
  const geometry = new THREE.PlaneGeometry(WIDTH, DEPTH, 48, 72)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(COVER_START - 1 + WIDTH / 2, 0, 0)

  door.updateMatrixWorld(true)
  const position = geometry.attributes.position
  const colors = new Float32Array(position.count * 3)
  const world = new THREE.Vector3()
  const color = new THREE.Color()

  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index)
    const z = position.getZ(index)

    const edge = COVER_START + Math.sin(z * 0.5) * 0.35 + (valueNoise(z * 0.8, 3.7) - 0.5) * 0.6
    const rise = smoothstep(edge - 0.4, edge + 2.2, x)
    const fadeX = 1 - smoothstep(9, 14, x)
    const fadeZ = 1 - smoothstep(6, 11, Math.abs(z))
    const ripple = (valueNoise(x * 0.9 + 11, z * 0.9) - 0.5) * 0.18

    const y = lerp(-0.3, 1.0 + ripple, rise * fadeX * fadeZ)
    position.setY(index, y)

    world.set(x, y, z).applyMatrix4(door.matrixWorld)
    sandColor(world.x, world.z, world.y, color).toArray(colors, index * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()

  const drift = new THREE.Mesh(geometry, material)
  drift.receiveShadow = true
  return drift
}

export function createBunkerDoor() {
  const rng = mulberry32(7)
  const door = new THREE.Group()
  door.position.set(DOOR.x, groundHeight(DOOR.x, DOOR.z), DOOR.z)
  door.rotation.x = DOOR.tilt

  const steel = new THREE.MeshStandardMaterial({
    color: PALETTE.steel,
    metalness: 0.6,
    roughness: 0.65,
    flatShading: true,
  })
  const paint = new THREE.MeshStandardMaterial({
    color: PALETTE.doorPaint,
    metalness: 0.4,
    roughness: 0.7,
    flatShading: true,
  })
  const dark = new THREE.MeshStandardMaterial({
    color: PALETTE.doorDark,
    metalness: 0.5,
    roughness: 0.8,
    flatShading: true,
  })
  const concrete = new THREE.MeshStandardMaterial({
    color: PALETTE.concrete,
    roughness: 1,
    flatShading: true,
  })
  const sand = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 1,
    flatShading: true,
  })

  const ringGeometry = new THREE.ExtrudeGeometry(
    gearShape(12, DOOR.radius, ROOT_RADIUS, HOLE_RADIUS),
    { depth: RING_HEIGHT, bevelEnabled: false, curveSegments: 24 },
  )
  ringGeometry.rotateX(-Math.PI / 2)
  const ring = new THREE.Mesh(ringGeometry, steel)
  ring.position.y = RING_TOP - RING_HEIGHT
  door.add(ring)

  const boltGeometry = new THREE.CylinderGeometry(0.15, 0.15, 0.15, 6)
  for (let index = 0; index < 16; index++) {
    const first = (index / 16) * Math.PI * 2
    const bolt = new THREE.Mesh(boltGeometry, dark)
    const radiusVal = (ROOT_RADIUS + HOLE_RADIUS) / 2
    bolt.position.set(Math.cos(first) * radiusVal, RING_TOP + 0.07, Math.sin(first) * radiusVal)
    door.add(bolt)
  }

  const base = new THREE.Mesh(new THREE.CylinderGeometry(HOLE_RADIUS, HOLE_RADIUS, 0.5, 32), dark)
  base.position.y = PANEL_TOP - 0.25
  door.add(base)

  const BLADES = 8
  const sweep = (Math.PI * 2) / BLADES
  for (let index = 0; index < BLADES; index++) {
    const shape = irisBladeShape(index * sweep, sweep, 0.6, HOLE_RADIUS - 0.08, 0.9, 0.05)
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: false,
      curveSegments: 6,
    })
    geometry.rotateX(-Math.PI / 2)
    const blade = new THREE.Mesh(geometry, paint)
    blade.position.y = PANEL_TOP
    door.add(blade)
  }

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.95, 0.4, 10), steel)
  hub.position.y = PANEL_TOP + 0.2
  door.add(hub)

  for (let index = 0; index < 18; index++) {
    const first = (index / 18) * Math.PI * 2 + rand(rng, -0.12, 0.12)
    if (Math.cos(first) > 0.4) {
      continue
    }
    const radiusVal = DOOR.radius + rand(rng, 0.4, 1.6)
    let blockGeo
    if (rng() < 0.6) {
      blockGeo = new THREE.BoxGeometry(1, 1, 1)
    } else {
      blockGeo = new THREE.DodecahedronGeometry(0.6, 0)
    }
    const block = new THREE.Mesh(blockGeo, concrete)
    block.scale.set(rand(rng, 0.8, 1.9), rand(rng, 0.4, 1.3), rand(rng, 0.8, 1.6))
    block.position.set(
      Math.cos(first) * radiusVal,
      rand(rng, -0.1, 0.25),
      Math.sin(first) * radiusVal,
    )
    block.rotation.set(rand(rng, -0.4, 0.4), rand(rng, 0, Math.PI), rand(rng, -0.4, 0.4))
    block.receiveShadow = true
    door.add(block)
  }

  door.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true
    }
  })

  door.add(createSandDrift(door, sand))
  return door
}
