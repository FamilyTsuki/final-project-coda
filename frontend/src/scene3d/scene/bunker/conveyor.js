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

