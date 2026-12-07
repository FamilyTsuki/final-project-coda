import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { groundHeight } from '../desert.js'
import { mulberry32, rand } from '../math.js'
import { mergeStatic } from '../perf.js'

const FRAME = 0.25
const FRAME_HALF_DEPTH = 0.3

export function roomOutline({ x0, y0, x1, y1, radius = 0 }, target = new THREE.Shape()) {
  const radiusVal = Math.min(radius, (x1 - x0) / 2, (y1 - y0) / 2)
  target.moveTo(x0, y0)
  target.lineTo(x1, y0)
  if (radiusVal > 0) {
    target.absarc(x1 - radiusVal, y1 - radiusVal, radiusVal,0, Math.PI / 2, false)
    target.absarc(x0 + radiusVal, y1 - radiusVal, radiusVal,Math.PI / 2, Math.PI, false)
  } else {
    target.lineTo(x1, y1)
    target.lineTo(x0, y1)
  }
  target.closePath()
  return target
}

export function createRoomShell(rect, wallMaterial, floorMaterial) {
  const room = new THREE.Group()
  const z0 = BUNKER.sectionZ - FRAME_HALF_DEPTH - 0.01
  const z1 = BUNKER.sectionZ - BUNKER.depth
  const geometry = new THREE.ExtrudeGeometry(roomOutline(rect), {
    depth: z0 - z1,
    bevelEnabled: false,
    curveSegments: 4,
  })
  geometry.translate(0, 0, z1)
  room.add(new THREE.Mesh(geometry, wallMaterial))

  const width = rect.x1 - rect.x0
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(width, z0 - z1), floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.set((rect.x0 + rect.x1) / 2, rect.y0 + 0.01, (z0 + z1) / 2)
  room.add(floor)
  return room
}

export function createSoilFace(rects, mats) {
  const z = BUNKER.sectionZ
  const W = 220
  const BOTTOM = -95
  const group = new THREE.Group()

  const shape = new THREE.Shape()
  shape.moveTo(-W, BOTTOM)
  shape.lineTo(W, BOTTOM)
  const xs = []
  for (let x = W; x > 40; x -= 10) xs.push(x)
  for (let x = 40; x > -40; x -= 1) xs.push(x)
  for (let x = -40; x >= -W; x -= 10) xs.push(x)
  xs.forEach((x) => shape.lineTo(x, groundHeight(x, z)))
  shape.closePath()
  for (const rect of rects) shape.holes.push(roomOutline(rect, new THREE.Path()))

  const geometry = new THREE.ShapeGeometry(shape, 4)
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let index = 0; index < pos.count; index++)
    uv.setXY(index, pos.getX(index) / 24, (pos.getY(index) - BOTTOM) / 100)
  const face = new THREE.Mesh(geometry, mats.soil)
  face.position.z = z
  group.add(face)

  for (const rect of rects) {
    let outerRadius = 0
    if (rect.radius) {
      outerRadius = rect.radius + FRAME
    }
    const outer = roomOutline(
      {
        x0: rect.x0 - FRAME,
        y0: rect.y0 - FRAME,
        x1: rect.x1 + FRAME,
        y1: rect.y1 + FRAME,
        radius: outerRadius,
      },
      new THREE.Shape(),
    )
    outer.holes.push(roomOutline(rect, new THREE.Path()))
    const frameGeometry = new THREE.ExtrudeGeometry(outer, {
      depth: FRAME_HALF_DEPTH * 2,
      bevelEnabled: false,
      curveSegments: 4,
    })
    frameGeometry.translate(0, 0, z - FRAME_HALF_DEPTH)
    group.add(new THREE.Mesh(frameGeometry, mats.frame))
  }

  group.add(createEarthDetails(rects, mats))
  return group
}

function createEarthDetails(rects, mats) {
  const rng = mulberry32(404)
  const group = new THREE.Group()
  const z = BUNKER.sectionZ + 0.05
  const margin = 0.8
  const isFree = (x, y, radiusVal) =>
    rects.every(
      (obj) =>
        x + radiusVal < obj.x0 - margin ||
        x - radiusVal > obj.x1 + margin ||
        y + radiusVal < obj.y0 - margin ||
        y - radiusVal > obj.y1 + margin,
    )

  const rockMats = [mats.rock, mats.rockDark, mats.rockLight]
  for (let index = 0, placed = 0; index < 600 && placed < 90; index++) {
    const x = rand(rng, -24, 24)
    const y = rand(rng, -60, -1.5)
    const radiusVal = rand(rng, 0.25, 0.6) + (-y / 60) * rand(rng, 0, 0.9)
    if (y + radiusVal > groundHeight(x, BUNKER.sectionZ) - 0.6 || !isFree(x, y, radiusVal)) {
      continue
    }
    const rock = new THREE.Mesh(
      new THREE.DodecahedronGeometry(radiusVal, 0),
      rockMats[Math.floor(rng() * 3)],
    )
    rock.position.set(x, y, z)
    rock.scale.z = 0.35
    rock.rotation.set(rng() * 3, rng() * 3, rng() * 3)
    group.add(rock)
    placed += 1
  }

  for (let index = 0; index < 14; index++) {
    const x = rand(rng, -20, 20)
    const top = groundHeight(x, BUNKER.sectionZ) - 0.1
    const points = []
    let px = x
    for (let step = 0; step < 5; step++) {
      points.push(new THREE.Vector3(px, top - step * rand(rng, 0.5, 0.9), z))
      px += rand(rng, -0.5, 0.5)
    }
    if (!points.every((point) => isFree(point.x, point.y, 0.1))) {
      continue
    }
    const curve = new THREE.CatmullRomCurve3(points)
    group.add(
      new THREE.Mesh(new THREE.TubeGeometry(curve, 12, rand(rng, 0.03, 0.08), 4), mats.root),
    )
  }

  const slabs = []
  for (let index = 0; index < rects.length; index++) {
    for (let innerIndex = 0; innerIndex < rects.length; innerIndex++) {
      const gap = rects[innerIndex].y0 - rects[index].y1
      if (gap > 1 && gap < 2) {
        slabs.push(rects[index].y1 + gap / 2)
      }
    }
  }
  ;[...new Set(slabs.map((y) => y.toFixed(2)))].forEach((ys, step) => {
    const y = Number(ys)
    let pipeMat = mats.pipeDark
    let yOff = -0.15
    if (step % 2) {
      pipeMat = mats.pipe
      yOff = 0.2
    }
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 48, 8), pipeMat)
    pipe.rotation.z = Math.PI / 2
    pipe.position.set(0, y + yOff, z + 0.1)
    group.add(pipe)

    const x0 = rand(rng, -10, -2)
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, y + 0.4, z + 0.12),
      new THREE.Vector3(x0 + 2, y - 0.3, z + 0.12),
      new THREE.Vector3(x0 + 4, y + 0.4, z + 0.12),
    )
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.04, 4), mats.cable))
  })

  return mergeStatic(group)
}
