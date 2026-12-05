import { setPref, supportsWebGL, useScenePrefs } from './prefs'

// Interrupteurs de confort (menu principal) : décor 3D et animations.
// Boutons bascule : l'état est annoncé par aria-pressed ; le libellé visible
// est contenu dans le nom accessible (WCAG 2.5.3).
export function SceneToggles() {
  const { scene, motion } = useScenePrefs()

  return (
    <div className="scene-toggles" role="group" aria-label="Confort d'affichage">
      {supportsWebGL() && (
        <button
          type="button"
          className="scene-toggle"
          aria-pressed={scene}
          aria-label="Décor 3D"
          onClick={() => setPref('scene', !scene)}
        >
          <i className={`fa-solid ${scene ? 'fa-cube' : 'fa-image'}`} aria-hidden="true" />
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
        <i className={`fa-solid ${motion ? 'fa-pause' : 'fa-play'}`} aria-hidden="true" />
        <span aria-hidden="true">Animations</span>
      </button>
    </div>
  )
}
