import * as THREE from 'three'
import { BUNKER, OVERSEER_SCREEN } from '../config.js'
import { mergeStatic } from '../perf.js'
import {
  at,
  box,
  cyl,
  createBottle,
  createBunkBed,
  createCan,
  createChair,
  createConsole,
  createCounter,
  createCrate,
  createCurtain,
  createFurnace,
  createGear,
  createHelmet,
  createLocker,
  createShelf,
  createTable,
  createTire,
} from './props.js'

const Z1 = BUNKER.sectionZ - BUNKER.depth
const BACK = Z1 + 0.6
const LEFT_X = (BUNKER.shop[0] + BUNKER.shop[1]) / 2
const RIGHT_X = (BUNKER.side[0] + BUNKER.side[1]) / 2

function crtMaterial() {
  const canvas = document.createElement('canvas')
  canvas.width = 4
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  for (let y = 0; y < 256; y++) {
    if (y % 4 < 2) {
      ctx.fillStyle = '#2f8a4a'
    } else {
      ctx.fillStyle = '#123a20'
    }
    ctx.fillRect(0, y, 4, 1)
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.MeshStandardMaterial({
    color: '#04100a',
    emissive: '#ffffff',
    emissiveMap: map,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  })
}

function longTable(length, depth, mats, top = mats.wood) {
  const table = new THREE.Group()
  table.add(at(box(length, 0.08, depth, top), 0, 0.9, 0))
  for (const x of [-length / 2 + 0.15, length / 2 - 0.15]) {
    for (const z of [-depth / 2 + 0.12, depth / 2 - 0.12])
      table.add(at(box(0.07, 0.9, 0.07, mats.iron), x, 0.45, z))
  }
  return table
}

function bench(length, mats) {
  const group = new THREE.Group()
  group.add(at(box(length, 0.07, 0.35, mats.wood), 0, 0.46, 0))
  for (const x of [-length / 2 + 0.2, length / 2 - 0.2])
    group.add(at(box(0.07, 0.45, 0.3, mats.iron), x, 0.22, 0))
  return group
}

function filledShelf(width, x, floorY, make, spacing, mats) {
  const shelf = createShelf(width, mats)
  const group = new THREE.Group()
  group.add(at(shelf.object, x, floorY, BACK))
  for (const y of shelf.levels) {
    for (let px = -width / 2 + 0.25; px <= width / 2 - 0.2; px += spacing)
      group.add(at(make(), x + px, floorY + y + 0.03, BACK))
  }
  return group
}

export const APP_THEMES = {
  expeditions({ mats, floorY }) {
    const gradient = new THREE.Group()
    gradient.add(at(createCounter(5, mats), LEFT_X, floorY, -19))
    gradient.add(at(box(0.55, 0.32, 0.4, mats.brass), LEFT_X + 1.3, floorY + 1.26, -19))
    gradient.add(at(box(0.7, 0.05, 0.45, mats.paper), LEFT_X - 0.9, floorY + 1.13, -19))
    gradient.add(at(cyl(0.3, 0.3, 0.05, mats.copper, 12), LEFT_X - 2, floorY + 1.4, -19))
    gradient.add(at(cyl(0.04, 0.04, 0.3, mats.iron, 6), LEFT_X - 2, floorY + 1.25, -19))
    for (const [x, z, size, y] of [
      [-10, -22.6, 1.2, 0],
      [-8.7, -22.9, 1, 0],
      [-10, -22.6, 0.9, 1.2],
      [-9.2, -20.6, 0.8, 0],
    ]) {
      gradient.add(at(createCrate(size, mats), x, floorY + y, z))
    }
    gradient.add(filledShelf(2.8, 1.6, floorY, () => createCrate(0.45, mats), 0.6, mats))
    gradient.add(at(cyl(0.18, 0.18, 6, mats.copper, 10), 3.4, floorY + 4, -21))
    gradient.add(at(cyl(0.24, 0.24, 0.5, mats.brass, 10), 3.4, floorY + 1.2, -21))

    for (const z of [-19.2, -21.6]) {
      gradient.add(at(longTable(4.4, 1, mats), RIGHT_X - 0.4, floorY, z))
      for (const dz of [-0.75, 0.75])
        gradient.add(at(bench(4.2, mats), RIGHT_X - 0.4, floorY, z + dz))
      for (let step = 0; step < 4; step++)
        gradient.add(at(createCan(mats), RIGHT_X - 1.9 + step * 1, floorY + 0.94, z))
    }
    gradient.add(at(createFurnace(mats), RIGHT_X + 3.4, floorY, -22.8))
    gradient.add(at(createBottle(mats), RIGHT_X + 0.6, floorY + 0.94, -19.2))
    return { object: mergeStatic(gradient) }
  },

  quartiers({ mats, floorY }) {
    const gradient = new THREE.Group()
    for (const x of [-9.6, -7.2, -4.8]) {
      gradient.add(at(createBunkBed(mats), x, floorY, BACK))
      gradient.add(at(createCrate(0.55, mats), x + 0.5, floorY, -21.9))
    }
    for (const x of [-2.9, -2.25, -1.6]) gradient.add(at(createLocker(mats), x, floorY, Z1 + 0.3))
    gradient.add(at(createTable(mats), 2.4, floorY, -18.6))
    gradient.add(at(createChair(mats), 1.4, floorY, -18.6))
    gradient.add(at(createHelmet(mats), 2.6, floorY + 0.88, -18.6))

    const sheet = mats.paper
    for (const x of [11.8, 14.6]) {
      gradient.add(at(box(1.1, 0.1, 2.1, mats.iron), x, floorY + 0.6, -22.6))
      gradient.add(at(box(1, 0.14, 2, sheet), x, floorY + 0.72, -22.6))
      gradient.add(at(box(0.7, 0.12, 0.35, sheet), x, floorY + 0.85, -23.35))
      for (const dx of [-0.5, 0.5])
        for (const dz of [-1, 1])
          gradient.add(at(box(0.05, 0.6, 0.05, mats.iron), x + dx, floorY + 0.3, -22.6 + dz))
    }
    const curtain = createCurtain(2.2, 2.3, mats)
    curtain.rotation.y = Math.PI / 2
    gradient.add(at(curtain, 13.2, floorY, -22.4))
    gradient.add(at(box(0.9, 0.28, 0.04, mats.danger), 13.2, floorY + 4.3, Z1 + 0.06))
    gradient.add(at(box(0.28, 0.9, 0.04, mats.danger), 13.2, floorY + 4.3, Z1 + 0.06))
    gradient.add(filledShelf(2, 17.6, floorY, () => createBottle(mats), 0.3, mats))
    return { object: mergeStatic(gradient) }
  },

  operations({ mats, floorY }) {
    const gradient = new THREE.Group()
    gradient.add(at(longTable(5, 2.6, mats), LEFT_X, floorY, -20))
    gradient.add(at(box(4.6, 0.02, 2.2, mats.paper), LEFT_X, floorY + 0.95, -20))
    for (const [dx, dz, mat] of [
      [-1.2, -0.5, 'danger'],
      [0.4, 0.3, 'brass'],
      [1.5, -0.6, 'danger'],
      [-0.3, 0.7, 'copper'],
    ]) {
      gradient.add(at(cyl(0.08, 0.08, 0.18, mats[mat], 8), LEFT_X + dx, floorY + 1.05, -20 + dz))
    }
    for (const dx of [-1.8, 0, 1.8]) {
      gradient.add(at(createChair(mats), LEFT_X + dx, floorY, -21.7))
      const front = createChair(mats)
      front.rotation.y = Math.PI
      gradient.add(at(front, LEFT_X + dx, floorY, -18.3))
    }
    gradient.add(at(box(6, 2.4, 0.08, mats.woodDark), LEFT_X, floorY + 3.5, Z1 + 0.06))
    for (let step = 0; step < 7; step++) {
      let yOffset = -0.3
      if (step % 2) {
        yOffset = 0.4
      }
      gradient.add(
        at(
          box(0.6, 0.8, 0.02, mats.paper),
          LEFT_X - 2.4 + step * 0.8,
          floorY + 3.5 + yOffset,
          Z1 + 0.12,
        ),
      )
    }
    gradient.add(at(createConsole(mats.screenTeal, mats), -9.2, floorY, Z1 + 0.8))

    for (const x of [11.6, 14.6]) {
      gradient.add(at(createConsole(mats.screenAmber, mats), x, floorY, Z1 + 0.8))
      gradient.add(at(createChair(mats), x, floorY, -21.9))
    }
    gradient.add(at(createTable(mats), 17.2, floorY, -19.6))
    gradient.add(at(box(1.1, 0.7, 0.5, mats.iron), 17.2, floorY + 1.23, -19.6))
    for (const dx of [-0.3, 0, 0.3])
      gradient.add(at(cyl(0.06, 0.06, 0.05, mats.brass, 8), 17.2 + dx, floorY + 1.3, -19.33))
    gradient.add(at(cyl(0.06, 0.06, 6.5, mats.iron, 6), 9.7, floorY + 3.25, -22.5))
    for (const y of [2.5, 4, 5.5])
      gradient.add(
        at(
          new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 6, 12), mats.brass),
          9.7,
          floorY + y,
          -22.5,
        ),
      )
    const reel = createTire(mats)
    reel.rotation.set(0, 0, 0)
    gradient.add(at(reel, 12.8, floorY + 0.68, -18.4))
    return { object: mergeStatic(gradient) }
  },

  direction({ mats, floorY }) {
    const gradient = new THREE.Group()
    const binderMats = [mats.paper, mats.woodDark, mats.clothGreen]
    let step = 0
    for (const x of [-9.4, -6.2, -3]) {
      gradient.add(
        filledShelf(2.8, x, floorY, () => box(0.14, 0.42, 0.32, binderMats[step++ % 3]), 0.2, mats),
      )
    }
    gradient.add(at(createTable(mats), 2, floorY, -18.8))
    gradient.add(at(createChair(mats), 2, floorY, -19.6))
    gradient.add(at(box(0.5, 0.06, 0.35, mats.paper), 2.2, floorY + 0.9, -18.8))
    gradient.add(at(createCrate(0.7, mats), 3, floorY, -22.6))
    gradient.add(at(createCrate(0.6, mats), 3, floorY + 0.7, -22.6))

    const { dy, width, height } = OVERSEER_SCREEN
    const sy = floorY + dy
    gradient.add(at(box(width + 0.7, height + 0.7, 0.4, mats.iron), RIGHT_X, sy, Z1 + 0.2))
    gradient.add(at(box(width + 0.3, height + 0.3, 0.05, mats.pipeDark), RIGHT_X, sy, Z1 + 0.42))
    gradient.add(at(box(width, height, 0.02, crtMaterial()), RIGHT_X, sy, Z1 + 0.46))
    for (const dx of [-1, 1])
      gradient.add(
        at(
          box(0.12, height + 0.7, 0.08, mats.brass),
          RIGHT_X + dx * (width / 2 + 0.35),
          sy,
          Z1 + 0.44,
        ),
      )
    for (let index = 0; index < 5; index++) {
      let dotMat = mats.brass
      if (index % 2) {
        dotMat = mats.danger
      }
      gradient.add(
        at(
          cyl(0.05, 0.05, 0.05, dotMat, 8),
          RIGHT_X - 1 + index * 0.5,
          sy - height / 2 - 0.2,
          Z1 + 0.43,
        ),
      )
    }
    const emblem = createGear(0.6, mats.brass)
    gradient.add(at(emblem, RIGHT_X, sy + height / 2 + 0.95, Z1 + 0.25))
    gradient.add(at(longTable(3.6, 1.1, mats, mats.woodDark), RIGHT_X, floorY, -21.4))
    const seat = createChair(mats)
    seat.scale.set(1.3, 1.4, 1.3)
    gradient.add(at(seat, RIGHT_X, floorY, -20.3))
    const banner = createCurtain(1, 3, mats)
    gradient.add(at(banner, 10.4, floorY + 1.5, Z1 + 0.12))
    return { object: mergeStatic(gradient) }
  },
}
