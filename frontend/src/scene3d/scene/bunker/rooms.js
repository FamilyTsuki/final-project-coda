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
    target.absarc(x1 - radiusVal, y1 - radiusVal, r, 0, Math.PI / 2, false)
    target.absarc(x0 + radiusVal, y1 - radiusVal, r, Math.PI / 2, Math.PI, false)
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

