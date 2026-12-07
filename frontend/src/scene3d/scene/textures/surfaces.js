import { mulberry32 } from '../math.js'
import { canvasTexture } from './canvas.js'

function rivet(ctx, x, y) {
  ctx.fillStyle = 'rgba(30,20,12,0.55)'
  ctx.beginPath()
  ctx.arc(x + 1, y + 1, 3.5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,250,240,0.6)'
  ctx.beginPath()
  ctx.arc(x, y, 2.5, 0, Math.PI * 2)
  ctx.fill()
}

export function grateTexture() {
  return canvasTexture(128, 128, (ctx, size) => {
    ctx.fillStyle = '#2b231c'
    ctx.fillRect(0, 0, size, size)
    ctx.fillStyle = '#463a2e'
    for (let y = 4; y < size; y += 12) {
      let startX = 10
      let rotDir = -1
      if ((y / 12) % 2) {
        startX = 4
        rotDir = 1
      }
      for (let x = startX; x < size; x += 12) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(rotDir * 0.7)
        ctx.fillRect(-4, -1, 8, 2)
        ctx.restore()
      }
    }
    ctx.fillStyle = '#17120d'
    ctx.fillRect(0, 0, size, 2)
    ctx.fillRect(0, 0, 2, size)
  })
}

export function drawGrime(ctx, size, rng, amount = 1) {
  for (let index = 0; index < 40 * amount; index++) {
    const x = rng() * size
    const y = rng() * size
    const radius = 8 + rng() * 40
    const group = ctx.createRadialGradient(x, y, 0, x, y, radius)
    group.addColorStop(0, `rgba(40,28,18,${0.08 + rng() * 0.12})`)
    group.addColorStop(1, 'rgba(40,28,18,0)')
    ctx.fillStyle = group
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  for (let index = 0; index < 14 * amount; index++) {
    const x = rng() * size
    const y = rng() * size
    const len = 20 + rng() * 80
    const group = ctx.createLinearGradient(x, y, x, y + len)
    group.addColorStop(0, 'rgba(60,35,15,0.25)')
    group.addColorStop(1, 'rgba(60,35,15,0)')
    ctx.fillStyle = group
    ctx.fillRect(x, y, 1 + rng() * 3, len)
  }
  ctx.strokeStyle = 'rgba(255,245,225,0.18)'
  ctx.lineWidth = 1
  for (let index = 0; index < 30 * amount; index++) {
    const x = rng() * size
    const y = rng() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + (rng() - 0.5) * 30, y + (rng() - 0.5) * 8)
    ctx.stroke()
  }
}

export function grimeTexture() {
  return canvasTexture(256, 256, (ctx, size) => {
    ctx.fillStyle = '#e8e2d8'
    ctx.fillRect(0, 0, size, size)
    drawGrime(ctx, size, mulberry32(77))
  })
}

export function wallPlateTexture() {
  const texture = canvasTexture(512, 512, (ctx, size) => {
    const rng = mulberry32(31)
    ctx.fillStyle = '#ece6dc'
    ctx.fillRect(0, 0, size, size)

    for (const [px, py] of [
      [0, 0],
      [256, 0],
      [0, 256],
      [256, 256],
    ]) {
      ctx.fillStyle = `rgba(0,0,0,${rng() * 0.08})`
      ctx.fillRect(px, py, 256, 256)
    }

    for (let index = 0; index < 26; index++) {
      ctx.fillStyle = 'rgba(110,70,40,0.35)'
      ctx.beginPath()
      const x = rng() * size
      const y = rng() * size
      for (let step = 0; step < 6; step++)
        ctx.lineTo(x + (rng() - 0.5) * 22, y + (rng() - 0.5) * 14)
      ctx.fill()
    }
    drawGrime(ctx, size, rng, 2)

    ctx.fillStyle = 'rgba(30,20,12,0.6)'
    for (const point of [0, 255]) {
      ctx.fillRect(0, point, size, 3)
      ctx.fillRect(point, 0, 3, size)
    }
    for (let index = 10; index < size; index += 24) {
      for (const line of [10, 245, 266, 501]) {
        rivet(ctx, index, line)
        rivet(ctx, line, index)
      }
    }
  })
  texture.repeat.set(1 / 4, 1 / 4)
  return texture
}
