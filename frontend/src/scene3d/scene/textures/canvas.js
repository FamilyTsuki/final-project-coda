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

export function dotTexture() {
  return canvasTexture(32, 32, (ctx, boxWidth) => {
    const group = ctx.createRadialGradient(
      boxWidth / 2,
      boxWidth / 2,
      0,
      boxWidth / 2,
      boxWidth / 2,
      boxWidth / 2,
    )
    group.addColorStop(0, 'rgba(255,255,255,1)')
    group.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = group
    ctx.fillRect(0, 0, boxWidth, boxWidth)
  })
}

export function strataTexture() {
  const texture = canvasTexture(256, 512, (ctx, boxWidth, boxHeight) => {
    const rng = mulberry32(21)
    const bands = [
      ['#5a3f27', 0],
      ['#4a3220', 0.03],
      ['#563a24', 0.07],
      ['#3e2a1b', 0.12],
      ['#4b3524', 0.18],
      ['#352519', 0.25],
      ['#40301f', 0.32],
      ['#2e2219', 0.4],
      ['#3a2e24', 0.47],
      ['#2b2420', 0.53],
      ['#34302c', 0.58],
      ['#2a2725', 0.66],
      ['#302d2b', 0.76],
      ['#242120', 0.86],
    ]
    for (const [color, start] of bands) {
      const step = 1 + Math.floor(rng() * 3)
      const phase = rng() * Math.PI * 2
      const amp = 2 + rng() * 5
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(0, boxHeight)
      for (let x = 0; x <= boxWidth; x += 8) {
        ctx.lineTo(
          x,
          start * boxHeight + Math.sin((x / boxWidth) * Math.PI * 2 * step + phase) * amp,
        )
      }
      ctx.lineTo(boxWidth, boxHeight)
      ctx.closePath()
      ctx.fill()
    }

    for (let index = 0; index < 160; index++) {
      const radius = 1 + rng() * 2.5
      const cx = rng() * boxWidth
      const cy = rng() * boxHeight
      let pebbleColor = '120,100,80'
      if (rng() < 0.5) {
        pebbleColor = '20,14,10'
      }
      ctx.fillStyle = `rgba(${pebbleColor},0.35)`
      ctx.beginPath()
      for (let first = 0; first < 5; first++) {
        const ang = (first / 5) * Math.PI * 2 + rng() * 0.6
        ctx.lineTo(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius * 0.7)
      }
      ctx.closePath()
      ctx.fill()
    }
  })
  texture.wrapT = THREE.ClampToEdgeWrapping
  return texture
}
