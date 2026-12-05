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

function titleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  function draw(family) {
    ctx.clearRect(0, 0, 2048, 512)
    ctx.fillStyle = COLOR
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.font = `700 210px ${family}`
    spacedText(ctx, 'COMPTOIR', 1024, 230, 70)
    ctx.font = `400 64px ${family}`
    spacedText(ctx, 'DES CENDRES', 1024, 420, 46)
    texture.needsUpdate = true
  }

  draw('Arial, sans-serif')
  document.fonts?.load(`700 210px "${FONT}"`).then(() => draw(`"${FONT}", Arial, sans-serif`))
  return texture
}

export function createSkyTitle() {
  const material = new THREE.MeshBasicMaterial({
    map: titleTexture(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    fog: false,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(560, 140), material)
  mesh.position.set(0, 118, -500)
  mesh.rotation.x = 0.1
  mesh.renderOrder = 1

  return {
    object: mesh,

    setVisibility(surface) {
      material.opacity = 0.85 * surface
      mesh.visible = surface > 0.01
    },
  }
}
