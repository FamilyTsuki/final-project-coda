import * as THREE from 'three'
import { PALETTE, BUNKER } from './config.js'

const COUNT = 5000

const BOUNDS = { x: 70, yMax: 14, zMin: -90, zMax: BUNKER.sectionZ - 0.5 }

function dotTexture() {
  const size = 32
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const group = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  group.addColorStop(0, 'rgba(255,255,255,1)')
  group.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = group
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}

