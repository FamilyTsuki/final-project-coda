import * as THREE from 'three'
import { createCameraStops } from './cameraStops.js'
import { createLabelProjector } from './labelProjection.js'
import { PALETTE, DOOR, CAMERA, BUNKER, levelFloorY } from './config.js'
import { lerp, smoothstep } from './math.js'
import { createLightPool } from './perf.js'
import { createSky, SUN_DIRECTION } from './sky.js'
import { createDesert } from './desert.js'
import { createBunkerDoor } from './bunkerDoor.js'
import { createSkyline } from './skyline.js'
import { createFogBands } from './fogBands.js'
import { createSandWind } from './sandWind.js'
import { createBunker } from './bunker/index.js'
import { createSkyTitle } from './skyTitle.js'
import { getSulfur, subscribeSulfur } from '../state/sulfur.js'
import { isCatalogOpen } from '../state/ui.js'
import { SHOP_FLOOR } from '../data/catalog.js'

export function createScene(container, options = {}) {
  let reducedMotion =
    options.reducedMotion ?? window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.maxPixelRatio ?? 2))
  renderer.setSize(container.clientWidth, container.clientHeight)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  renderer.localClippingEnabled = true
  container.appendChild(renderer.domElement)

  const scene = new THREE.Scene()

  scene.fog = new THREE.Fog(PALETTE.fog, 30, 2100)

  const camera = new THREE.PerspectiveCamera(
    CAMERA.fovSurface,
    container.clientWidth / container.clientHeight,
    0.3,
    5000,
  )
  camera.rotation.set(CAMERA.pitch, 0, 0)

  const hemi = new THREE.HemisphereLight('#f6c28b', '#6b4a2f', 0.8)
  scene.add(hemi)
  const sun = new THREE.DirectionalLight('#ffb46b', 2.4)
  sun.target.position.set(DOOR.x, 0, DOOR.z)
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIRECTION, 120)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -25,
    right: 25,
    top: 25,
    bottom: -25,
    near: 1,
    far: 300,
  })
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.02
  scene.add(sun, sun.target)

  const desert = createDesert()
  const desertClip = desert.material.clippingPlanes[0]
  const fogBands = createFogBands()
  const sand = createSandWind()
  const bunkerOptions = { reducedMotion }
  const bunker = createBunker(bunkerOptions)
  const skyTitle = createSkyTitle()
  scene.add(
    createSky(),
    desert,
    createBunkerDoor(),
    createSkyline(),
    fogBands.object,
    sand.object,
    bunker.object,
    skyTitle.object,
  )

  const lightPool = createLightPool(scene, bunker.object, 4)
  const lightFocus = new THREE.Vector3()

  let sulfur = getSulfur()
  const unsubscribe = subscribeSulfur(() => {
    sulfur = getSulfur()
  })

  const target = new THREE.Vector3(0, CAMERA.startY, 0)
  const { stopY, computeStops, onScroll } = createCameraStops({
    camera,
    options,
    target,
  })
  const { refreshAnchors, updateAnchors } = createLabelProjector({
    camera,
    bunker,
    options,
    stopY,
  })

  function onFocusIn(event) {
    if (options.scrollOnFocus === false) {
      return
    }
    const section = event.target.closest?.('[data-camera-stop]')
    if (!section) {
      return
    }
    const top = section.getBoundingClientRect().top + window.scrollY
    if (Math.abs(window.scrollY - top) > 2) {
      let behavior = 'smooth'
      if (reducedMotion) {
        behavior = 'auto'
      }
      window.scrollTo({ top, behavior })
    }
  }

  function refreshLayout() {
    refreshAnchors()
    computeStops()
  }

  const mutationObserver = new MutationObserver(refreshAnchors)
  mutationObserver.observe(document.body, { childList: true, subtree: true })

  function onResize() {
    const { clientWidth: width, clientHeight: height } = container
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
    refreshLayout()
  }

  const resizeObserver = new ResizeObserver(refreshLayout)
  resizeObserver.observe(document.body)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  document.addEventListener('focusin', onFocusIn)
  refreshLayout()
  camera.position.copy(target)

  const catalogTarget = new THREE.Vector3()
  const clock = new THREE.Clock()
  let travel = null
  const bezier = new THREE.CubicBezierCurve3(
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  )
  const easeInOut = (ratio) => (1 - Math.cos(Math.PI * ratio)) / 2
  let frame = 0
  function canSkipFrame() {
    frame += 1
    if (!reducedMotion || !options.fixedStop || camera.position.distanceToSquared(target) > 1e-4) {
      return false
    }
    return frame % 6 !== 0
  }
  ;(function warmUp() {
    const restore = []
    scene.traverse((object) => {
      restore.push([object, object.frustumCulled, object.visible])
      object.frustumCulled = false
      object.visible = true
    })
    renderer.compile(scene, camera)
    renderer.render(scene, camera)
    for (const [object, culled, visible] of restore) {
      object.frustumCulled = culled
      object.visible = visible
    }
  })()

  renderer.setAnimationLoop(() => {
    if (canSkipFrame()) {
      return
    }
    const dt = Math.min(clock.getDelta(), 0.1)
    const elapsed = clock.elapsedTime

    let follow = 1 - Math.exp(-dt * CAMERA.smoothing)
    if (reducedMotion) {
      follow = 1
    }
    if (travel) {
      travel.t = Math.min(1, travel.t + dt / travel.duration)
      bezier.v3.copy(target)
      bezier.v2.copy(target).z += travel.back
      bezier.getPoint(easeInOut(travel.t), camera.position)
      if (!travel.arrived && travel.t >= 0.85) {
        travel.arrived = true
        options.onTravel?.(false)
      }
      if (travel.t >= 1) {
        travel = null
      }
    } else if (isCatalogOpen()) {
      catalogTarget.set(
        CAMERA.catalog.x,
        levelFloorY(SHOP_FLOOR) + CAMERA.level.dy,
        CAMERA.catalog.z,
      )
      camera.position.lerp(catalogTarget, follow)
    } else {
      camera.position.lerp(target, follow)
    }
    const y = camera.position.y

    const surface = smoothstep(-4, 0, y)
    camera.rotation.x = CAMERA.pitch * smoothstep(-6, CAMERA.startY, y)

    const fov = lerp(CAMERA.fovBunker, CAMERA.fovSurface, surface)
    const near = lerp(0.5, 2, surface)
    if (Math.abs(camera.fov - fov) > 0.01 || Math.abs(camera.near - near) > 0.01) {
      camera.fov = fov
      camera.near = near
      camera.updateProjectionMatrix()
    }

    const reveal = smoothstep(-2, 5, y)
    desertClip.constant = lerp(BUNKER.sectionZ, camera.position.z + 3, reveal)
    scene.fog.near = lerp(400, 30, surface)
    scene.fog.far = lerp(3000, 2100, surface)
    hemi.intensity = lerp(0.45, 0.8, surface)
    let titleVis = surface
    if (options.skyTitle === false) {
      titleVis = 0
    }
    skyTitle.setVisibility(titleVis)

    if (surface > 0) {
      fogBands.update(dt)
      sand.update(dt, elapsed)
    }
    bunker.update(dt, elapsed, {
      cameraY: y,
      sulfur: (sulfur.value ?? 0) / 100,
      alert: sulfur.alert,
    })

    camera.updateMatrixWorld()
    updateAnchors()
    lightPool.update(
      lightFocus.set(camera.position.x, camera.position.y, BUNKER.sectionZ - 4),
      dt,
      reducedMotion,
    )
    renderer.render(scene, camera)

    if (!window.sceneReady) {
      window.sceneReady = true
      window.dispatchEvent(new Event('scene:ready'))
    }
  })

  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('debug3d')) {
    window.__scene3d = { renderer, scene, camera }
  }

  function dispose() {
    renderer.setAnimationLoop(null)
    if (travel && !travel.arrived) {
      options.onTravel?.(false)
    }
    unsubscribe()
    resizeObserver.disconnect()
    mutationObserver.disconnect()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
    document.removeEventListener('focusin', onFocusIn)
    scene.traverse((object) => {
      object.geometry?.dispose()
      let materials = [object.material]
      if (Array.isArray(object.material)) {
        materials = object.material
      }
      materials.forEach((material) => {
        material?.map?.dispose()
        material?.dispose()
      })
    })
    renderer.dispose()
    renderer.domElement.remove()
  }

  function setFixedStop(stop) {
    const key = JSON.stringify(stop ?? null)
    if (key === JSON.stringify(options.fixedStop ?? null)) {
      return
    }
    options = { ...options, fixedStop: stop ?? undefined }
    refreshLayout()
    if (reducedMotion) {
      return
    }
    const distance = camera.position.distanceTo(target)
    if (distance < 0.5) {
      return
    }
    bezier.v0.copy(camera.position)
    const back = 6 + distance * 0.45
    bezier.v1.copy(camera.position).z += back
    travel = { t: 0, back, duration: Math.min(3.2, Math.max(1.8, 1.4 + distance * 0.03)) }
    options.onTravel?.(true)
  }

  function setReducedMotion(value) {
    reducedMotion = value
    bunkerOptions.reducedMotion = value
    if (value && travel) {
      travel = null
      options.onTravel?.(false)
    }
  }

  return { dispose, setFixedStop, setReducedMotion }
}
