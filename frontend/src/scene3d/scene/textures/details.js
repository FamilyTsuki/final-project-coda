import { mulberry32 } from '../math.js'
import { canvasTexture } from './canvas.js'
import { drawGrime } from './surfaces.js'

export function plaqueTexture(text, aspect) {
  const width = 1024
  const height = Math.round(width / aspect)
  return canvasTexture(width, height, (ctx, boxWidth, boxHeight) => {
    const gradient = ctx.createLinearGradient(0, 0, boxWidth, boxHeight)
    gradient.addColorStop(0, '#6e3a18')
    gradient.addColorStop(0.4, '#c98a4e')
    gradient.addColorStop(0.6, '#a9672f')
    gradient.addColorStop(1, '#5c2f12')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, boxWidth, boxHeight)
    ctx.fillStyle = 'rgba(255,235,210,0.06)'
    for (let x = 0; x < boxWidth; x += 3) {
      ctx.fillRect(x, 0, 1, boxHeight)
    }
    ctx.strokeStyle = '#3a1d0a'
    ctx.lineWidth = boxHeight * 0.06
    ctx.strokeRect(
      boxHeight * 0.08,
      boxHeight * 0.08,
      boxWidth - boxHeight * 0.16,
      boxHeight - boxHeight * 0.16,
    )
    const radius = boxHeight * 0.05
    for (const [x, y] of [
      [boxHeight * 0.2, boxHeight * 0.5],
      [boxWidth - boxHeight * 0.2, boxHeight * 0.5],
    ]) {
      ctx.fillStyle = '#e6c27a'
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.fillStyle = '#2a1607'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `bold ${Math.round(boxHeight * 0.42)}px "Courier New", monospace`
    ctx.fillText(text, boxWidth / 2, boxHeight / 2, boxWidth - boxHeight * 0.7)
  })
}

export function woodTexture() {
  return canvasTexture(256, 256, (ctx, size) => {
    const rng = mulberry32(12)
    const plank = size / 4
    for (let point = 0; point < 4; point++) {
      const tone = 200 + rng() * 40
      ctx.fillStyle = `rgb(${tone},${tone * 0.86},${tone * 0.72})`
      ctx.fillRect(0, point * plank, size, plank)
      ctx.strokeStyle = 'rgba(80,50,25,0.3)'
      for (let step = 0; step < 9; step++) {
        const y = point * plank + rng() * plank
        ctx.lineWidth = 0.5 + rng()
        ctx.beginPath()
        ctx.moveTo(0, y)
        for (let x = 0; x <= size; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.03 + step) * 2)
        ctx.stroke()
      }
      ctx.fillStyle = 'rgba(70,40,20,0.5)'
      ctx.beginPath()
      ctx.ellipse(rng() * size, point * plank + plank / 2, 5, 3, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(30,18,8,0.7)'
      ctx.fillRect(0, point * plank, size, 2)
    }
    drawGrime(ctx, size, rng, 0.6)
  })
}

export function brushedTexture() {
  return canvasTexture(256, 256, (ctx, size) => {
    const rng = mulberry32(55)
    ctx.fillStyle = '#eee8dc'
    ctx.fillRect(0, 0, size, size)
    for (let y = 0; y < size; y++) {
      let streakColor = '90,70,40'
      if (rng() < 0.5) {
        streakColor = '255,255,255'
      }
      ctx.fillStyle = `rgba(${streakColor},${rng() * 0.12})`
      ctx.fillRect(0, y, size, 1)
    }
    for (let index = 0; index < 10; index++) {
      const x = rng() * size
      const y = rng() * size
      const radius = 6 + rng() * 18
      const group = ctx.createRadialGradient(x, y, 0, x, y, radius)
      group.addColorStop(0, 'rgba(60,110,80,0.25)')
      group.addColorStop(1, 'rgba(60,110,80,0)')
      ctx.fillStyle = group
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
    }
  })
}
