import * as THREE from 'three'
import { BUNKER, CAMERA, OVERSEER_SCREEN, PAGE_ROOMS, levelFloorY } from './config.js'

const REF_ASPECT = 16 / 10
const MAX_BACK_OFF = 3.2
const ROOM_FIT_HEIGHT = 7.2

export function createCameraStops({ camera, options, target }) {
  let stops = []
  const stopY = {}
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(CAMERA.fovBunker / 2))

  function stopPosition(key, view) {
    if (key === 'surface') {
      return new THREE.Vector3(0, CAMERA.startY, 0)
    }
    const level = Number(key)
    let frame = CAMERA.level
    let aimZ = BUNKER.belt.z
    if (view === 'wide') {
      frame = CAMERA.wide
      aimZ = BUNKER.sectionZ - BUNKER.depth
    }
    const backOff = Math.min(Math.max(REF_ASPECT / camera.aspect, 1), MAX_BACK_OFF)
    const z = aimZ + (frame.z - aimZ) * backOff
    const position = new THREE.Vector3(frame.x, levelFloorY(level) + frame.dy, z)
    stopY[level] = position.y
    return position
  }

  function roomPosition(id) {
    if (id === 'airlock') {
      const { x, height } = BUNKER.airlock
      const distance = (height - 0.3) / 2 / tanHalfFov
      return new THREE.Vector3(
        (x[0] + x[1]) / 2,
        BUNKER.firstTop + height / 2,
        BUNKER.sectionZ + distance,
      )
    }
    const room = PAGE_ROOMS[id]
    let [xStart, xEnd] = BUNKER.shop
    if (room.side === 'side') {
      ;[xStart, xEnd] = BUNKER.side
    }
    const floorY = levelFloorY(room.level)
    if (room.terminal) {
      const { dy, height } = OVERSEER_SCREEN
      const distance = (height + 0.8) / 2 / tanHalfFov
      return new THREE.Vector3(
        (xStart + xEnd) / 2,
        floorY + dy,
        BUNKER.sectionZ - BUNKER.depth + 0.46 + distance,
      )
    }
    const distance = ROOM_FIT_HEIGHT / 2 / tanHalfFov
    return new THREE.Vector3(
      (xStart + xEnd) / 2,
      floorY + (BUNKER.levelHeight - BUNKER.slab) / 2,
      BUNKER.sectionZ + distance,
    )
  }

  function onScroll() {
    if (!stops.length) {
      return
    }
    const scrollTop = window.scrollY
    if (scrollTop <= stops[0].scroll) {
      target.copy(stops[0].position)
      return
    }
    for (let index = 0; index < stops.length - 1; index++) {
      const firstStop = stops[index]
      const secondStop = stops[index + 1]
      if (scrollTop <= secondStop.scroll) {
        let ratio = 1
        if (secondStop.scroll > firstStop.scroll) {
          ratio = (scrollTop - firstStop.scroll) / (secondStop.scroll - firstStop.scroll)
        }
        target.lerpVectors(firstStop.position, secondStop.position, ratio)
        return
      }
    }
    target.copy(stops[stops.length - 1].position)
  }

  function computeStops() {
    if (options.fixedStop) {
      stops = [{ scroll: 0, position: roomPosition(options.fixedStop.room) }]
      onScroll()
      return
    }
    let maxScroll = document.documentElement.scrollHeight - window.innerHeight
    if (maxScroll < 0) {
      maxScroll = 0
    }
    stops = [...document.querySelectorAll('[data-camera-stop]')]
      .map((element) => {
        const key = element.dataset.cameraStop
        const rect = element.getBoundingClientRect()
        let scroll = rect.top + window.scrollY + rect.height / 2 - window.innerHeight / 2
        if (scroll > maxScroll) {
          scroll = maxScroll
        }
        if (key === 'surface') {
          scroll = 0
        }
        return { scroll, position: stopPosition(key, element.dataset.cameraView) }
      })
      .sort((first, second) => first.scroll - second.scroll)
    onScroll()
  }

  return { stopY, roomPosition, computeStops, onScroll }
}
