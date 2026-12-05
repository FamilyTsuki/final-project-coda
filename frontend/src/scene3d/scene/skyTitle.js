import * as THREE from 'three'

const FONT = 'Syncopate'
const COLOR = '#5e2c18'

function spacedText(ctx, text, cx, y, spacing) {
  const widths = [...text].map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((first, second) => first + second, 0) + spacing * (text.length - 1)
  let x = cx - total / 2
  ;[...text].forEach((ch, index) => {
    ctx.fillText(ch, x, y)
    x += widths[index] + spacing
  })
}

