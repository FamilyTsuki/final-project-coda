import * as THREE from 'three'
import { isCatalogOpen } from '../state/ui.js'
import { BUNKER, CAMERA, levelCameraY, levelCeilingY, levelFloorY } from './config.js'
import { smoothstep } from './math.js'

const LIFT = { item: 1.05, detail: 1.2, arrow: 0.45 }
const ARROW_GAP = 1.05
const UP = new THREE.Vector3(0, 1, 0)

export function createLabelProjector({ camera, bunker, options, stopY }) {
  let anchors = []
  const point = new THREE.Vector3()
  const corner = new THREE.Vector3()

  function anchorPoint(anchor) {
    const floor = levelFloorY(anchor.level)
    switch (anchor.kind) {
      case 'title':
        point.set(
          BUNKER.title.x,
          levelCeilingY(anchor.level) + BUNKER.title.dy,
          BUNKER.sectionZ - BUNKER.depth + 0.1,
        )
        return 1
      case 'console':
        return 1
      case 'readout':
        point.set(BUNKER.belt.focusX, floor + BUNKER.belt.top + 1.2, BUNKER.belt.z)
        return 1
      case 'detail':
        point.set(BUNKER.belt.focusX, floor + BUNKER.belt.top + LIFT.detail, BUNKER.belt.z)
        return 1
      case 'arrow':
        point.set(
          BUNKER.belt.focusX + Number(anchor.el.dataset.side) * ARROW_GAP,
          floor + BUNKER.belt.top + LIFT.arrow,
          BUNKER.belt.z,
        )
        return 1
      default:
        return bunker.itemAnchor(
          anchor.level,
          Number(anchor.el.dataset.slot ?? 0),
          LIFT[anchor.kind] ?? 1.05,
          point,
        )
    }
  }

  function computeLevelFade(level) {
    return (
      1 - smoothstep(1.5, 3.5, Math.abs(camera.position.y - (stopY[level] ?? levelCameraY(level))))
    )
  }

  function applyAnchorVisibility(element, fade) {
    element.style.opacity = fade.toFixed(3)
    if (fade > 0.5) {
      element.style.pointerEvents = 'auto'
    } else {
      element.style.pointerEvents = 'none'
    }
  }

  function placeConsole(anchor, viewWidth, viewHeight, catalogOpen) {
    const { x, z, scale } = BUNKER.terminal
    const floor = levelFloorY(anchor.level)
    const half = 0.65 * scale
    let left = Infinity
    let right = -Infinity
    let top = Infinity
    let bottom = -Infinity

    const angle = Math.atan2(CAMERA.level.x - x, CAMERA.level.z - z)
    for (const [offsetX, offsetY] of [
      [-half, 0],
      [half, 0],
      [-half, 2.7 * scale],
      [half, 2.7 * scale],
    ]) {
      corner.set(offsetX, 0, 0.4 * scale).applyAxisAngle(UP, angle)
      corner.set(x + corner.x, floor + offsetY, z + corner.z).project(camera)
      const screenX = (corner.x * 0.5 + 0.5) * viewWidth
      const screenY = (-corner.y * 0.5 + 0.5) * viewHeight
      left = Math.min(left, screenX)
      right = Math.max(right, screenX)
      top = Math.min(top, screenY)
      bottom = Math.max(bottom, screenY)
    }
    let fade = computeLevelFade(anchor.level)
    if (catalogOpen) {
      fade = 0
    }
    anchor.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`
    anchor.el.style.width = `${(right - left).toFixed(1)}px`
    anchor.el.style.height = `${(bottom - top).toFixed(1)}px`
    applyAnchorVisibility(anchor.el, fade)
  }

  function updateAnchors() {
    const viewWidth = window.innerWidth
    const viewHeight = window.innerHeight

    const distance = CAMERA.level.z - BUNKER.belt.z
    const halfWidth = distance * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
    const spacingPx = (BUNKER.belt.spacing / (2 * halfWidth)) * viewWidth
    let scale = Math.min(1, Math.max(0.6, spacingPx / 300))
    if (options.fixedLabelScale) {
      scale = 1
    }

    const catalogOpen = isCatalogOpen()
    for (const anchor of anchors) {
      if (anchor.kind === 'console') {
        placeConsole(anchor, viewWidth, viewHeight, catalogOpen)
        continue
      }
      const presence = anchorPoint(anchor)
      point.project(camera)
      const screenX = (point.x * 0.5 + 0.5) * viewWidth
      const screenY = (-point.y * 0.5 + 0.5) * viewHeight
      const levelFade = computeLevelFade(anchor.level)

      let fade = levelFade * smoothstep(0.3, 0.9, presence)
      if (catalogOpen && anchor.kind !== 'title') {
        fade = 0
      }
      const centered =
        anchor.kind === 'title' || anchor.kind === 'console' || anchor.kind === 'arrow'
      let yAnchor = '-100%'
      if (centered) {
        yAnchor = '-50%'
      }
      anchor.el.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, ${yAnchor}) scale(${scale.toFixed(3)})`
      applyAnchorVisibility(anchor.el, fade)
    }
  }

  function refreshAnchors() {
    anchors = [...document.querySelectorAll('[data-anchor]')].map((element) => ({
      el: element,
      kind: element.dataset.anchor,
      level: Number(element.dataset.level),
    }))
  }

  return { refreshAnchors, updateAnchors }
}
