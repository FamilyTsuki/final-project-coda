import { useSyncExternalStore } from 'react'

export type ScenePrefs = { scene: boolean; motion: boolean }

const KEYS = { scene: 'cendres:decor3d', motion: 'cendres:animations' } as const
const listeners = new Set<() => void>()

function read(key: string): boolean {
  try {
    return localStorage.getItem(key) !== 'off'
  } catch {
    return true
  }
}

let prefs: ScenePrefs = { scene: read(KEYS.scene), motion: read(KEYS.motion) }

function applyMotion() {
  if (prefs.motion) {
    document.documentElement.dataset.motion = 'on'
  } else {
    document.documentElement.dataset.motion = 'off'
  }
}
applyMotion()

export function setPref(key: keyof ScenePrefs, value: boolean) {
  prefs = { ...prefs, [key]: value }
  try {
    if (value) {
      localStorage.setItem(KEYS[key], 'on')
    } else {
      localStorage.setItem(KEYS[key], 'off')
    }
  } catch {}
  applyMotion()
  listeners.forEach((fn) => fn())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useScenePrefs(): ScenePrefs {
  return useSyncExternalStore(subscribe, () => prefs)
}

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeReduced(listener: () => void) {
  const query = window.matchMedia(REDUCED_QUERY)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}

export function useReducedMotion(): boolean {
  const system = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
  )
  const { motion } = useScenePrefs()
  return system || !motion
}

export function prefersReducedMotion(): boolean {
  return (
    document.documentElement.dataset.motion === 'off' || window.matchMedia(REDUCED_QUERY).matches
  )
}

let sceneReady = false

export function setSceneReady(value: boolean) {
  if (sceneReady === value) {
    return
  }
  sceneReady = value
  listeners.forEach((fn) => fn())
}

export function useSceneReady(): boolean {
  return useSyncExternalStore(subscribe, () => sceneReady)
}

let webgl: boolean | null = null
export function supportsWebGL(): boolean {
  if (webgl === null) {
    try {
      const canvas = document.createElement('canvas')
      webgl = Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'))
    } catch {
      webgl = false
    }
  }
  return webgl
}
