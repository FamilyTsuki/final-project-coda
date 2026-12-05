import { useEffect, useRef, useState } from 'react'
import { useSulfur } from '../hooks/useSulfur'
import { GearSpinner } from '../components/ui/GearSpinner'
import { feedSulfur } from './state/sulfur.js'
import { supportsWebGL, useReducedMotion, useScenePrefs } from './prefs'
import type { SceneHandle } from './scene/createScene.js'
import './scene3d.css'

// Décor 3D de la maquette d'équipe (feat/templait), en fond de page.
// - Purement décoratif : aria-hidden, aucun texte dans le canvas (tout reste en HTML).
// - three.js est chargé à la demande : rien n'est téléchargé si le décor est coupé.
// - mode « surface » (accueil) : la caméra descend au scroll de la surface au Comptoir.
// - mode « bunker » (pages internes) : caméra fixe sur la salle des machines.
type Mode = 'surface' | 'bunker'

const CALM_LEVEL = 38 // taux affiché par la scène tant que l'API ne répond pas

export function SceneBackdrop({ mode }: { mode: Mode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scene: wanted } = useScenePrefs()
  const reducedMotion = useReducedMotion()
  const { level, isAlert } = useSulfur()
  const [ready, setReady] = useState(false)
  const active = wanted && supportsWebGL()

  // La scène suit le vrai taux de soufre de l'application
  useEffect(() => {
    feedSulfur(level ?? CALM_LEVEL, isAlert)
  }, [level, isAlert])

  useEffect(() => {
    const container = containerRef.current
    if (!active || !container) return
    let handle: SceneHandle | null = null
    let cancelled = false
    const onReady = () => {
      setReady(true)
      document.documentElement.classList.add('has-scene3d')
    }
    window.addEventListener('scene:ready', onReady)
    ;(window as unknown as { sceneReady?: boolean }).sceneReady = false

    import('./scene/createScene.js').then(({ createScene }) => {
      if (cancelled) return
      handle = createScene(container, {
        reducedMotion,
        maxPixelRatio: 1.5,
        ...(mode === 'surface'
          ? { skyTitle: false, scrollOnFocus: false }
          : { fixedStop: { level: 1, view: 'wide' as const } }),
      })
    })

    return () => {
      cancelled = true
      window.removeEventListener('scene:ready', onReady)
      handle?.dispose()
      document.documentElement.classList.remove('has-scene3d')
      setReady(false)
    }
  }, [active, mode, reducedMotion])

  if (!active) return null

  return (
    <>
      <div className="scene3d" ref={containerRef} aria-hidden="true" />
      {!ready && (
        <div className="scene3d__loading">
          <GearSpinner label="Le brouillard se lève…" />
        </div>
      )}
    </>
  )
}
