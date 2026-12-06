import { useEffect, useRef, useState, type Ref } from 'react'
import { Atmosphere, ROOMS, type Room } from './decor2d/rooms'

type Scene = Room | 'accueil'

function sceneFor(pathname: string): Scene {
  if (pathname === '/') {
    return 'accueil'
  }
  if (['/login', '/register', '/verify'].includes(pathname)) {
    return 'sas'
  }
  if (/^\/(panier|commande|factures)(\/|$)/.test(pathname)) {
    return 'expeditions'
  }
  const rooms: Record<string, Room> = {
    '/profil': 'dortoirs',
    '/planning': 'commandement',
    '/contact': 'radio',
    '/journal': 'archives',
    '/moniteur': 'machines',
  }
  return rooms[pathname] ?? 'superviseur'
}

const GATE = { x: 820, y: 640 }

function useDescent(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!enabled || !el) {
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const vw = window.innerWidth
      const vh = window.innerHeight
      const comptoir = document.getElementById('comptoir')
      let top = vh
      if (comptoir) {
        top = comptoir.getBoundingClientRect().top
      }
      const ratio = Math.min(1, Math.max(0, (vh - top) / (vh * 0.8)))

      const size = Math.max(vw / 1600, vh / 900)
      el.style.setProperty('--descent', (ratio * ratio * (3 - 2 * ratio)).toFixed(3))
      el.style.setProperty('--gate-x', `${vw / 2 + (GATE.x - 800) * size}px`)
      el.style.setProperty('--gate-y', `${vh / 2 + (GATE.y - 450) * size}px`)
    }
    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [enabled])
  return ref
}

function Accueil({ descentRef }: { descentRef: Ref<HTMLDivElement> }) {
  const Surface = ROOMS.surface
  const Comptoir = ROOMS.comptoir
  return (
    <div ref={descentRef} className="decor2d__descent">
      <div className="decor2d__descent-comptoir">
        <Comptoir />
      </div>
      <div className="decor2d__descent-surface">
        <Surface />
      </div>
    </div>
  )
}

export function SceneBackdrop2D({ pathname }: { pathname: string }) {
  const shown = sceneFor(pathname)
  const descentRef = useDescent(shown === 'accueil')

  const [layers, setLayers] = useState<Scene[]>([shown])
  if (layers[layers.length - 1] !== shown) {
    setLayers([...layers.filter((radius) => radius !== shown).slice(-1), shown])
  }

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('has-scene-decor', 'has-scene2d')
    return () => root.classList.remove('has-scene-decor', 'has-scene2d')
  }, [])

  return (
    <div className="decor2d" aria-hidden="true">
      {layers.map((scene) => {
        let Drawing = null
        if (scene !== 'accueil') {
          Drawing = ROOMS[scene]
        }
        let layerClass = 'decor2d__layer'
        if (scene === shown) {
          layerClass = 'decor2d__layer is-shown'
        }
        let content
        if (Drawing) {
          content = <Drawing />
        } else {
          content = <Accueil descentRef={descentRef} />
        }
        return (
          <div key={scene} className={layerClass}>
            {content}
          </div>
        )
      })}
      <Atmosphere />
    </div>
  )
}
