import * as THREE from 'three'
import { mulberry32 } from '../math.js'

export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d'), width, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function scaleUV(geometry, sx, sy) {
  const uv = geometry.attributes.uv
  for (let index = 0; index < uv.count; index++)
    uv.setXY(index, uv.getX(index) * sx, uv.getY(index) * sy)
  return geometry
}

