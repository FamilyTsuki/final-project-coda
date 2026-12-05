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
    ctx.fillRect(0, 0, s, size)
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
    ctx.fillRect(0, 0, s, 2)
    ctx.fillRect(0, 0, 2, size)
  })
}

function drawGrime(ctx, s, rng, amount = 1) {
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

