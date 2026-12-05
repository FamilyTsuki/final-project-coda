import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { at, box, cyl, createPlaque } from './props.js'

const TILE = 0.5

function beltTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 32
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#211c18'
  ctx.fillRect(0, 0, 64, 32)
  ctx.fillStyle = '#3a322a'
  ctx.fillRect(0, 0, 10, 32)
  ctx.fillStyle = '#120f0d'
  ctx.fillRect(10, 0, 2, 32)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function band(length, depth, mats) {
  const texture = beltTexture()
  texture.repeat.set(length / TILE, 1)
  const mesh = box(
    length,
    0.06,
    depth,
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 }),
  )
  return { mesh, texture }
}

export function createConveyor(floorY, mats) {
  const { x0, x1, z, top, focusX } = BUNKER.belt
  const length = x1 - x0
  const cx = (x0 + x1) / 2
  const conveyor = new THREE.Group()
  conveyor.position.set(cx, floorY, z)

  conveyor.add(at(box(length, 0.2, 1.1, mats.iron), 0, top - 0.2, 0))
  for (let x = -length / 2 + 0.6; x < length / 2; x += 2.2) {
    for (const dz of [-0.48, 0.48])
      conveyor.add(at(box(0.1, top - 0.3, 0.1, mats.iron), x, (top - 0.3) / 2, dz))
  }
  const upper = band(length, 0.9, mats)
  conveyor.add(at(upper.mesh, 0, top - 0.03, 0))
  for (const dz of [-0.5, 0.5])
    conveyor.add(at(box(length, 0.1, 0.05, mats.brass), 0, top + 0.03, dz))

  const rollers = [-length / 2, length / 2].map((x) => {
    const roller = at(cyl(0.14, 0.14, 1.0, mats.copper, 10), x, top - 0.15, 0)
    roller.rotation.x = Math.PI / 2
    conveyor.add(roller)
    return roller
  })

  const hatchX = -length / 2
  conveyor.add(at(box(0.25, 1.7, 1.4, mats.brass), hatchX + 0.05, top + 0.85, 0))
  conveyor.add(at(box(0.7, 0.25, 1.4, mats.brass), hatchX + 0.3, top + 1.6, 0))
  for (let index = 0; index < 6; index++)
    conveyor.add(at(box(0.03, 1.3, 0.2, mats.rubber), hatchX + 0.5, top + 0.8, -0.5 + index * 0.2))
  conveyor.add(at(createPlaque('RÉSERVE', 1.3, 0.32, mats), hatchX + 0.5, top + 2.0, 0.2))

  const gantryX = focusX - cx
  const span = BUNKER.belt.spacing * 2 + 1.4
  for (const dx of [-span / 2, span / 2]) {
    for (const dz of [-0.62, 0.62])
      conveyor.add(at(box(0.12, 2.0, 0.12, mats.brass), gantryX + dx, top + 1.0, dz))
  }
  conveyor.add(at(box(span + 0.12, 0.14, 1.36, mats.brass), gantryX, top + 2.0, 0))
  for (const step of [-1, 0, 1]) {
    const lx = gantryX + step * BUNKER.belt.spacing
    conveyor.add(
      at(
        new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 8, 1, true), mats.copper),
        lx,
        top + 1.82,
        0,
      ),
    )
    conveyor.add(
      at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mats.bulb), lx, top + 1.72, 0),
    )
  }
  const spot = new THREE.PointLight('#ffd9a0', 10, 6, 1.5)
  spot.position.set(gantryX, top + 1.5, 0.4)
  conveyor.add(spot)

  const housingX = length / 2 - 0.4
  conveyor.add(at(box(0.9, 1.3, 1.25, mats.pipeDark), housingX, top + 0.6, 0))
  conveyor.add(at(box(0.95, 0.1, 1.3, mats.brass), housingX, top + 1.28, 0))
  conveyor.add(at(box(0.04, 0.9, 1.0, mats.coal), housingX - 0.46, top + 0.45, 0))
  conveyor.add(at(createPlaque('RETOUR', 0.8, 0.22, mats), housingX, top + 1.0, 0.64))

  return {
    object: conveyor,
    setTravel(meters) {
      upper.texture.offset.x = -meters / TILE
      for (const roller of rollers) roller.rotation.y = meters / 0.14
    },
  }
}

