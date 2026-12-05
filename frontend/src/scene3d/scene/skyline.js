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

