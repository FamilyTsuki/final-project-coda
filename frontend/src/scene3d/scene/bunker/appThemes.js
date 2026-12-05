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

