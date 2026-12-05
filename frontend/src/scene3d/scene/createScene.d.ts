export type SceneView = 'wide' | 'zoom'

export interface SceneOptions {
  reducedMotion?: boolean
  fixedStop?: FixedStop
  skyTitle?: boolean
  scrollOnFocus?: boolean
  maxPixelRatio?: number
  fixedLabelScale?: boolean
  onTravel?: (traveling: boolean) => void
}

export type PageRoom =
  | 'airlock'
  | 'expeditions'
  | 'dortoirs'
  | 'commandement'
  | 'radio'
  | 'archives'
  | 'superviseur'
  | 'machines'
export type FixedStop = { room: PageRoom }

export interface SceneHandle {
  dispose(): void
  setFixedStop(stop: FixedStop | null): void
  setReducedMotion(value: boolean): void
}

export function createScene(container: HTMLElement, options?: SceneOptions): SceneHandle
