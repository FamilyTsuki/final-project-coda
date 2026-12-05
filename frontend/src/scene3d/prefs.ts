import { useSyncExternalStore } from 'react'

// Préférences de confort du visiteur, mémorisées dans le navigateur :
//  - scene  : décor 3D affiché (sinon fond illustré en CSS, même contenu HTML)
//  - motion : animations actives (en plus, prefers-reduced-motion est toujours respecté)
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
  document.documentElement.dataset.motion = prefs.motion ? 'on' : 'off'
}
applyMotion()

export function setPref(key: keyof ScenePrefs, value: boolean) {
  prefs = { ...prefs, [key]: value }
  try {
    localStorage.setItem(KEYS[key], value ? 'on' : 'off')
  } catch {
    // stockage indisponible : le réglage vaut pour la session
  }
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

/** Vrai si le système OU le visiteur demande moins de mouvement */
export function useReducedMotion(): boolean {
  const system = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches)
  const { motion } = useScenePrefs()
  return system || !motion
}

export function prefersReducedMotion(): boolean {
  return document.documentElement.dataset.motion === 'off' || window.matchMedia(REDUCED_QUERY).matches
}

let webgl: boolean | null = null
/** WebGL disponible ? (sinon le décor 3D n'est pas proposé) */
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
