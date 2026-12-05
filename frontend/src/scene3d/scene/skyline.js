import * as THREE from 'three'
import { PALETTE } from './config.js'
import { groundHeight } from './desert.js'
import { mulberry32, rand, valueNoise } from './math.js'

const LAYERS = [
  { distance: 1300, count: 10, color: PALETTE.buildings[0], heightScale: 1.5 },
  { distance: 1550, count: 9, color: PALETTE.buildings[1], heightScale: 1.75 },
  { distance: 1800, count: 8, color: PALETTE.buildings[2], heightScale: 2 },
]

const SCREEN_RANGE = [0.06, 0.85]
const SINK = 10

export function createSkyline() {
  const rng = mulberry32(1337)
  const skyline = new THREE.Group()
  LAYERS.forEach((layer) => skyline.add(createLayer(layer, rng)))
  return skyline
}

function createLayer({ distance, count, color, heightScale }, rng) {
  const layer = new THREE.Group()
  const material = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.95 })

  const xMin = distance * SCREEN_RANGE[0]
  const xMax = distance * SCREEN_RANGE[1]
  const slot = (xMax - xMin) / count
  let previous = null

  for (let index = 0; index < count; index++) {
    const width = slot * rand(rng, 0.45, 0.75)
    const depth = rand(rng, 25, 50)
    let height = rand(rng, 90, 250) * heightScale
    let x = xMin + slot * (index + 0.5) + rand(rng, -0.15, 0.15) * slot
    let z = -distance + rand(rng, -40, 40)

    const roll = rng()
    let kind = 'leaning'
    if (roll < 0.2) {
      kind = 'standing'
    } else if (roll < 0.6) {
      kind = 'broken'
    } else if (roll < 0.8) {
      kind = 'collapsed'
    }
    if (kind === 'leaning' && !previous) {
      kind = 'broken'
    }

    const pivot = new THREE.Group()

    if (kind === 'leaning') {
      const angle = rand(rng, 0.25, 0.5)
      height = Math.min(
        previous.height * rand(rng, 0.85, 1.1),
        (previous.height * 0.95) / Math.cos(angle),
      )
      z = previous.z + rand(rng, -5, 5)
      x =
        previous.x +
        previous.width / 2 +
        (width / 2) * Math.cos(angle) +
        height * Math.sin(angle) -
        2
      pivot.rotation.z = angle
      pivot.add(buildTower(rng, { width, depth, height, breakAmount: 0.1, slant: 0 }, material))
      previous = null
    } else {
      const params =
        kind === 'standing'
          ? { breakAmount: 0.06, slant: 0, antenna: rng() < 0.6 }
          : kind === 'broken'
            ? { breakAmount: rand(rng, 0.15, 0.25), slant: rand(rng, 0, 0.15) }
            : { breakAmount: 0.3, slant: 0.1 }
      if (kind === 'collapsed') {
        height *= 0.45
      }

      pivot.add(buildTower(rng, { width, depth, height, ...params }, material))
      if (kind === 'collapsed') {
        addRubble(pivot, rng, width, depth, material)
      }
      pivot.rotation.z = rand(rng, -0.03, 0.03)
      previous = { x, z, width, height }
    }

    pivot.position.set(x, groundHeight(x, z) - SINK, z)
    pivot.rotation.y = rand(rng, -0.25, 0.25)
    layer.add(pivot)
  }
  return layer
}

function buildTower(rng, { width, depth, height, breakAmount, slant, antenna }, material) {
  const tower = new THREE.Group()
  const geometry = new THREE.BoxGeometry(width, height, depth, 2, 8, 2)
  geometry.translate(0, height / 2, 0)

  const seed = rng() * 1000
  const position = geometry.attributes.position
  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index)
    const y = position.getY(index)
    const z = position.getZ(index)
    const ratio = y / height
    if (ratio <= 0.55) {
      continue
    }
    const step = (ratio - 0.55) / 0.45
    const noise = valueNoise(x * 0.08 + seed, z * 0.08 - seed)
    const cut = step * height * (breakAmount * noise + slant * (x / width + 0.5))
    position.setY(index, y - cut)
  }
  geometry.computeVertexNormals()
  tower.add(new THREE.Mesh(geometry, material))

  if (breakAmount > 0.12) {
    const beams = 2 + Math.floor(rng() * 3)
    for (let index = 0; index < beams; index++) {
      const length = rand(rng, 8, 25)
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.9, length, 0.9), material)
      beam.position.set(
        rand(rng, -width / 2, width / 2) * 0.8,
        height * (1 - breakAmount * 0.6) + length / 2 - 4,
        rand(rng, -depth / 2, depth / 2) * 0.8,
      )
      beam.rotation.set(rand(rng, -0.5, 0.5), 0, rand(rng, -0.5, 0.5))
      tower.add(beam)
    }
  }

  if (antenna) {
    const antennaHeight = rand(rng, 25, 50)
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.8, antennaHeight, 5), material)
    mast.position.set(0, height + antennaHeight / 2 - 2, 0)
    tower.add(mast)
  }
  return tower
}

function addRubble(group, rng, width, depth, material) {
  for (let index = 0; index < 6; index++) {
    const size = rand(rng, 6, 15)
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), material)
    rock.position.set(rand(rng, -width, width) * 0.9, size * 0.3, rand(rng, -depth, depth) * 0.6)
    rock.rotation.set(rng() * Math.PI, rng() * Math.PI, 0)
    rock.scale.y = rand(rng, 0.5, 0.9)
    group.add(rock)
  }
}
