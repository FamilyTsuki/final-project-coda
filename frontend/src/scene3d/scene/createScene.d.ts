// Types de la scène three.js de l'équipe (module JavaScript, maquette feat/templait).
export type SceneView = 'wide' | 'zoom'

export interface SceneOptions {
  /** Préférence système OU bouton « Animations » du site */
  reducedMotion?: boolean
  /** Caméra fixe sur un étage du bunker (pages internes) */
  fixedStop?: { level: number; view?: SceneView }
  /** false quand le titre est déjà en HTML */
  skyTitle?: boolean
  /** false si une section contient beaucoup d'éléments focalisables */
  scrollOnFocus?: boolean
  /** Plafond de densité de pixels */
  maxPixelRatio?: number
}

export interface SceneHandle {
  dispose(): void
}

export function createScene(container: HTMLElement, options?: SceneOptions): SceneHandle
