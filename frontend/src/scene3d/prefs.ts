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

