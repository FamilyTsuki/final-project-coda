import * as THREE from 'three'
import { dotTexture } from '../../textures.js'
import { at, box, cyl } from './primitives.js'

export function createWorkbench(mats) {
  const bench = new THREE.Group()
  bench.add(at(box(3, 0.15, 1.2, mats.wood), 0, 1, 0))
  for (const x of [-1.4, 1.4])
    for (const z of [-0.5, 0.5]) bench.add(at(box(0.1, 1, 0.1, mats.iron), x, 0.5, z))
  bench.add(at(box(0.4, 0.3, 0.3, mats.iron), 1.1, 1.22, 0.3))
  for (let index = 0; index < 5; index++) {
    const tool = at(box(0.05, 0.6, 0.02, mats.iron), -1.2 + index * 0.4, 2.2, -0.55)
    if (index % 2) {
      tool.rotation.z = 0.15
    } else {
      tool.rotation.z = -0.15
    }
    bench.add(tool)
  }
  bench.add(at(box(3, 1.2, 0.06, mats.woodDark), 0, 2.2, -0.6))
  return bench
}

export function createBoiler(mats) {
  const boiler = new THREE.Group()
  boiler.add(at(cyl(1.6, 1.6, 0.4, mats.iron, 16), 0, 0.2, 0))
  boiler.add(at(cyl(1.4, 1.4, 4, mats.copper, 16), 0, 2.4, 0))
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    mats.copper,
  )
  boiler.add(at(dome, 0, 4.4, 0))
  for (const y of [1.2, 2.4, 3.6]) boiler.add(at(cyl(1.45, 1.45, 0.12, mats.brass, 16), 0, y, 0))
  boiler.add(at(cyl(0.25, 0.25, 2, mats.iron, 8), 0, 6.2, 0))
  const fireDoor = at(box(0.8, 0.6, 0.1, mats.fire), 0, 0.9, 1.4)
  boiler.add(fireDoor)
  return boiler
}

export function createFurnace(mats) {
  const furnace = new THREE.Group()
  furnace.add(at(box(2.4, 2.2, 1.8, mats.iron), 0, 1.1, 0))
  furnace.add(at(box(1.2, 0.8, 0.05, mats.fire), 0, 0.9, 0.92))
  furnace.add(at(cyl(0.3, 0.3, 4, mats.iron, 8), 0.6, 4, -0.3))
  for (let index = 0; index < 9; index++) {
    const lump = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.25 + (index % 3) * 0.1, 0),
      mats.coal,
    )
    lump.position.set(
      -2 + (index % 4) * 0.35,
      0.15 + Math.floor(index / 4) * 0.25,
      0.8 - (index % 3) * 0.3,
    )
    furnace.add(lump)
  }
  return furnace
}

export function createSteam(count = 160, height = 3) {
  const positions = new Float32Array(count * 3)
  const ages = new Float32Array(count)
  for (let index = 0; index < count; index++) ages[index] = Math.random() * height
  const geometry = new THREE.BufferGeometry()
  const attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position', attribute)
  const material = new THREE.PointsMaterial({
    color: '#e8dccb',
    size: 0.6,
    map: dotTexture(),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  })
  const points = new THREE.Points(geometry, material)
  points.frustumCulled = false

  const seeds = Array.from({ length: count }, () => [
    Math.random() * 6.28,
    0.6 + Math.random() * 0.6,
  ])
  function update(dt, t, reducedMotion) {
    if (reducedMotion) {
      return
    }
    for (let index = 0; index < count; index++) {
      ages[index] += dt * seeds[index][1]
      if (ages[index] > height) {
        ages[index] = 0
      }
      const first = ages[index]
      positions[index * 3] = Math.sin(seeds[index][0] + t * 0.7) * first * 0.35
      positions[index * 3 + 1] = first
      positions[index * 3 + 2] = Math.cos(seeds[index][0]) * first * 0.3
    }
    attribute.needsUpdate = true
  }
  update(0, 0, false)
  return { object: points, update }
}

export function createConsole(screenMat, mats) {
  const desk = new THREE.Group()
  desk.add(at(box(2.2, 0.9, 0.8, mats.iron), 0, 0.45, 0))
  const slope = at(box(2.2, 0.08, 0.6, mats.pipeDark), 0, 0.95, 0.05)
  slope.rotation.x = 0.35
  desk.add(slope)
  for (const x of [-0.7, 0, 0.7]) {
    desk.add(at(box(0.6, 0.45, 0.12, mats.iron), x, 1.45, -0.25))
    desk.add(at(box(0.5, 0.35, 0.02, screenMat), x, 1.45, -0.18))
  }
  for (let index = 0; index < 6; index++) {
    let keyMat = mats.brass
    if (index % 2) {
      keyMat = mats.danger
    }
    desk.add(at(cyl(0.03, 0.03, 0.05, keyMat, 6), -0.8 + index * 0.3, 1.0, 0.25))
  }
  return desk
}

export function createSandbags(count, mats) {
  const bags = new THREE.Group()
  for (let index = 0; index < count; index++) {
    const row = Math.floor(index / 4)
    const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.45, 2, 6), mats.sandbag)
    bag.rotation.z = Math.PI / 2
    bag.position.set((index % 4) * 0.62 - 0.93 + (row % 2) * 0.31, 0.18 + row * 0.33, 0)
    bags.add(bag)
  }
  return bags
}

export function createTarget(mats) {
  const target = new THREE.Group()
  target.add(at(box(0.08, 1.4, 0.08, mats.woodDark), 0, 0.7, 0))
  const board = at(cyl(0.45, 0.45, 0.06, mats.paper, 14), 0, 1.6, 0)
  board.rotation.x = Math.PI / 2
  target.add(board)
  for (const [radius, mat] of [
    [0.32, mats.danger],
    [0.16, mats.coal],
  ]) {
    const ring = at(cyl(radius, radius, 0.07, mat, 14), 0, 1.6, 0.005)
    ring.rotation.x = Math.PI / 2
    target.add(ring)
  }
  return target
}

export function createGenerator(glowMat, mats) {
  const gen = new THREE.Group()
  gen.add(at(box(2.6, 0.4, 1.4, mats.iron), 0, 0.2, 0))
  const drum = at(cyl(0.8, 0.8, 2.2, mats.copper, 12), 0, 1.25, 0)
  drum.rotation.z = Math.PI / 2
  gen.add(drum)
  const coils = []
  for (const x of [-0.7, 0, 0.7]) {
    const coil = at(new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 6, 16), glowMat), x, 1.25, 0)
    coil.rotation.y = Math.PI / 2
    gen.add(coil)
    coils.push(coil)
  }
  gen.add(at(cyl(0.1, 0.1, 2.5, mats.iron, 6), 1.1, 2.6, 0))
  return gen
}
