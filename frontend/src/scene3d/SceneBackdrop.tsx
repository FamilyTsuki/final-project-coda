import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { useSulfur } from '../hooks/useSulfur'
import { GearSpinner } from '../components/ui/GearSpinner'
import { feedSulfur } from './state/sulfur.js'
import { supportsWebGL, useReducedMotion, useSceneReady, useScenePrefs } from './prefs'
import type { FixedStop } from './scene/createScene.js'
import { acquireScene, getSharedScene, releaseScene, roomFor } from './sceneLifecycle'
import { useRoomKeys } from './useRoomKeys'
import { SceneBackdrop2D } from './SceneBackdrop2D'
import './scene3d.css'

export function SceneBackdrop() {
  const { pathname } = useLocation()
  const stop = roomFor(pathname)
  const stopKey = JSON.stringify(stop)
  const { scene: wanted } = useScenePrefs()
  const reducedMotion = useReducedMotion()
  const { level, isAlert } = useSulfur()
  const ready = useSceneReady()
  const active = wanted && supportsWebGL()

  useEffect(() => {
    feedSulfur(level, isAlert)
  }, [level, isAlert])

  useEffect(() => {
    if (!active) {
      return
    }
    const scene = acquireScene(reducedMotion, stop)
    return () => releaseScene(scene)
  }, [active])

  useEffect(() => {
    const shared = getSharedScene()
    if (!active || !shared) {
      return
    }
    shared.reducedMotion = reducedMotion
    shared.handle?.setReducedMotion(reducedMotion)
  }, [active, reducedMotion])

  useLayoutEffect(() => {
    const shared = getSharedScene()
    if (!active || !shared) {
      return
    }
    const next: FixedStop | null = JSON.parse(stopKey)
    shared.stop = next
    shared.handle?.setFixedStop(next)
  }, [active, stopKey])

  useRoomKeys(active)

  useEffect(() => {
    const header = document.querySelector<HTMLElement>('.topnav')
    const footer = document.querySelector<HTMLElement>('.footer')
    if ((active && !ready) || !header || !footer) {
      return
    }
    const root = document.documentElement
    const measure = () => {
      root.style.setProperty('--header-h', `${header.offsetHeight}px`)
      root.style.setProperty('--footer-h', `${footer.offsetHeight}px`)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(footer)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--header-h')
      root.style.removeProperty('--footer-h')
    }
  }, [active, ready, pathname])

  useEffect(() => {
    const root = document.documentElement
    if (!active || pathname !== '/') {
      return
    }
    const update = () => {
      const comptoir = document.getElementById('comptoir')
      let arrived = true
      if (comptoir) {
        arrived = comptoir.getBoundingClientRect().top < window.innerHeight * 0.15
      }
      root.classList.toggle('scene3d-surface', !arrived)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      root.classList.remove('scene3d-surface')
    }
  }, [active, pathname])

  if (!active) {
    return <SceneBackdrop2D pathname={pathname} />
  }
  if (ready) {
    return null
  }
  return (
    <div className="scene3d__loading">
      <GearSpinner label="Le brouillard se lève…" />
    </div>
  )
}
