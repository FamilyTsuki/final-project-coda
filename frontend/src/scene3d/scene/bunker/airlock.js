import * as THREE from 'three'
import { BUNKER } from '../config.js'
import { createRoomMaterials } from './materials.js'
import { createRoomShell } from './rooms.js'
import { mergeStatic } from '../perf.js'
import {
  at,
  box,
  cyl,
  createBeacon,
  createConsole,
  createDoor,
  createLamp,
  createLocker,
  createPipeRun,
  createSandbags,
} from './props.js'

const Z1 = BUNKER.sectionZ - BUNKER.depth

export function createAirlock(mats) {
  const {
    x: [x0, x1],
    height,
    radius,
  } = BUNKER.airlock
  const y0 = BUNKER.firstTop
  const y1 = y0 + height
  const cx = (x0 + x1) / 2
  const group = new THREE.Group()

  const rect = { x0, x1, y0, y1, radius }
  const roomMats = createRoomMaterials({ wall: '#46423a', panel: '#2a2721' })
  group.add(createRoomShell(rect, roomMats.wall, mats.floor))
  group.add(at(box(x1 - x0, 1.1, 0.06, roomMats.panel), cx, y0 + 0.55, Z1 + 0.03))

  const yellow = new THREE.MeshStandardMaterial({ color: '#d4a83a', roughness: 0.7 })
  for (let x = x0, step = 0; x < x1 - 0.01; x += 0.5, step++) {
    let stripeMat = yellow
    if (step % 2) {
      stripeMat = mats.coal
    }
    group.add(at(box(0.5, 0.2, 0.04, stripeMat), x + 0.25, y0 + 1.2, Z1 + 0.07))
  }
  for (let step = 0; step < 6; step++) {
    let floorMat = yellow
    if (step % 2) {
      floorMat = mats.coal
    }
    group.add(at(box(0.4, 0.02, 1.2, floorMat), x0 + 0.5 + step * 0.4, y0 + 0.02, Z1 + 1.4))
  }

  const doorX = x0 + 1.5
  group.add(at(createDoor(mats), doorX, y0, Z1 + 0.07))

  group.add(at(createSandbags(8, mats), doorX + 2, y0, BUNKER.sectionZ - 2.2))
  group.add(at(createConsole(mats.screenGreen, mats), doorX + 2.2, y0, Z1 + 0.9))

  for (const dx of [-0.35, 0.35])
    group.add(at(box(0.07, height, 0.07, mats.iron), cx + dx, y0 + height / 2, Z1 + 0.25))
  for (let y = y0 + 0.35; y < y1; y += 0.4)
    group.add(at(box(0.7, 0.05, 0.05, mats.iron), cx, y, Z1 + 0.25))
  group.add(at(cyl(1.1, 1.1, 0.2, mats.iron, 16), cx, y1 - 0.1, Z1 + 1.2))
  const wheel = at(
    new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 6, 14), mats.brass),
    cx,
    y1 - 0.25,
    Z1 + 1.2,
  )
  wheel.rotation.x = Math.PI / 2
  group.add(wheel)

  const showerX = cx + 2.4
  const rail = createPipeRun(showerX - 1, showerX + 1, mats, 0.08)
  rail.position.set(0, y1 - 0.9, -19.5)
  group.add(rail)
  for (const dx of [-0.8, 0, 0.8]) {
    const nozzle = at(
      new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 8), mats.brass),
      showerX + dx,
      y1 - 1.1,
      -19.5,
    )
    group.add(nozzle)
  }
  group.add(at(box(2.2, 0.03, 1.4, mats.pipeDark), showerX, y0 + 0.02, -19.5))

  for (const dx of [0, 0.65]) group.add(at(createLocker(mats), x1 - 1.1 + dx, y0, Z1 + 0.3))

  const pipe = createPipeRun(x0, x1, mats, 0.12)
  pipe.position.set(0, y1 - 0.45, Z1 + 0.35)
  group.add(pipe)
  for (const x of [x0 + 2.4, x1 - 2.4]) group.add(at(createLamp(mats), x, y1, -20.5))

  const light = new THREE.PointLight('#ffc27a', 30, 14, 1.6)
  light.position.set(cx, y1 - 1.3, -17.5)
  group.add(light)

  const object = mergeStatic(group)
  const beacon = createBeacon(mats)
  beacon.object.position.set(doorX, y1, Z1 + 1)
  object.add(beacon.object)
  return { object, rect, light, beacon }
}
