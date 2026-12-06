import { setSceneReady } from './prefs'
import type { FixedStop, SceneHandle } from './scene/createScene.js'

export type SharedScene = {
  container: HTMLDivElement
  handle: SceneHandle | null
  reducedMotion: boolean
  stop: FixedStop | null
  users: number
  disposed: boolean
  leaving: number | null
}

let shared: SharedScene | null = null
const FADE_MS = 500

export function roomFor(pathname: string): FixedStop | null {
  if (pathname === '/') {
    return null
  }
  if (['/login', '/register', '/verify'].includes(pathname)) {
    return { room: 'airlock' }
  }
  if (/^\/(panier|commande|factures)(\/|$)/.test(pathname)) {
    return { room: 'expeditions' }
  }
  const rooms: Record<string, FixedStop['room']> = {
    '/profil': 'dortoirs',
    '/planning': 'commandement',
    '/contact': 'radio',
    '/journal': 'archives',
    '/moniteur': 'machines',
  }
  return { room: rooms[pathname] ?? 'superviseur' }
}

export function getSharedScene(): SharedScene | null {
  return shared
}

function onSceneReady() {
  setSceneReady(true)
  document.documentElement.classList.add('has-scene3d', 'has-scene-decor')
  requestAnimationFrame(() => shared?.container.classList.add('scene3d--visible'))
}

function disposeNow(scene: SharedScene) {
  scene.disposed = true
  scene.handle?.dispose()
  scene.container.remove()
  if (shared === scene) {
    shared = null
  }
  window.removeEventListener('scene:ready', onSceneReady)
  const root = document.documentElement
  root.classList.remove('has-scene3d', 'scene3d-travel', 'scene3d-surface')
  if (!root.classList.contains('has-scene2d')) {
    root.classList.remove('has-scene-decor')
  }
  setSceneReady(false)
}

function disposeShared() {
  const scene = shared
  if (!scene || scene.leaving !== null) {
    return
  }
  if (scene.reducedMotion || !scene.handle) {
    return disposeNow(scene)
  }
  scene.container.classList.remove('scene3d--visible')
  scene.leaving = window.setTimeout(() => disposeNow(scene), FADE_MS)
}

export function acquireScene(reducedMotion: boolean, stop: FixedStop | null): SharedScene {
  if (shared && shared.leaving !== null) {
    clearTimeout(shared.leaving)
    shared.leaving = null
    shared.container.classList.add('scene3d--visible')
  }
  if (!shared) {
    const container = document.createElement('div')
    container.className = 'scene3d'
    container.setAttribute('aria-hidden', 'true')
    document.body.prepend(container)
    const current: SharedScene = {
      container,
      handle: null,
      reducedMotion,
      stop,
      users: 0,
      disposed: false,
      leaving: null,
    }
    shared = current
    window.addEventListener('scene:ready', onSceneReady)
    ;(window as unknown as { sceneReady?: boolean }).sceneReady = false
    import('./scene/createScene.js').then(({ createScene }) => {
      if (current.disposed) {
        return
      }
      const options: Parameters<typeof createScene>[1] = {
        reducedMotion: current.reducedMotion,
        maxPixelRatio: 1.25,
        fixedLabelScale: true,
        skyTitle: false,
        onTravel: (traveling) =>
          document.documentElement.classList.toggle('scene3d-travel', traveling),
      }
      if (current.stop) {
        options.fixedStop = current.stop
      }
      current.handle = createScene(container, options)
    })
  }
  shared.users += 1
  return shared
}

export function releaseScene(scene: SharedScene) {
  scene.users -= 1
  setTimeout(() => {
    if (shared === scene && scene.users === 0) {
      disposeShared()
    }
  }, 0)
}
