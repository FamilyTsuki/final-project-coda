import { setPref, supportsWebGL, useScenePrefs } from './prefs'

export function SceneToggles({ place = 'menu' }: { place?: 'menu' | 'footer' }) {
  const { scene, motion } = useScenePrefs()

  let sceneIcon = 'fa-image'
  if (scene) {
    sceneIcon = 'fa-cube'
  }
  let motionIcon = 'fa-play'
  if (motion) {
    motionIcon = 'fa-pause'
  }

  return (
    <div
      className={`scene-toggles scene-toggles--${place}`}
      role="group"
      aria-label="Confort d'affichage"
    >
      {supportsWebGL() && (
        <button
          type="button"
          className="scene-toggle"
          aria-pressed={scene}
          aria-label="Décor 3D"
          onClick={() => setPref('scene', !scene)}
        >
          <i className={`fa-solid ${sceneIcon}`} aria-hidden="true" />
          <span aria-hidden="true">3D</span>
        </button>
      )}
      <button
        type="button"
        className="scene-toggle"
        aria-pressed={motion}
        aria-label="Animations"
        onClick={() => setPref('motion', !motion)}
      >
        <i className={`fa-solid ${motionIcon}`} aria-hidden="true" />
        <span aria-hidden="true">Animations</span>
      </button>
    </div>
  )
}
