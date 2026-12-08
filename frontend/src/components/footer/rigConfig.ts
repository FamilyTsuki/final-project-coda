export type Point = {
  x: number
  y: number
}

export type PipeTint = {
  shadow: string
  body: string
  shine: string
}

export const TINTS = {
  copper: { shadow: '#4a2410', body: '#b8733a', shine: '#d29256' },
  darkCopper: { shadow: '#24120a', body: '#6e3a18', shine: '#8a5230' },
} satisfies Record<string, PipeTint>

export type FlangeSpot = {
  segment: number
  at: number
}

export type PipeLayer = {
  id: string
  tint: PipeTint
  size: number
  route: Point[]
  flanges: FlangeSpot[]
  sideFlanges: number[]
}

export const RIG_WIDTH = 340

export const TANK = {
  x: 86,
  y: 53,
  width: 168,
  height: 46,
  capWidth: 8,
  wheel: {
    visible: true,
    offsetX: -6,
    offsetY: -5,
    radius: 13,
  },
}

export const FLANGE = {
  thickness: 7,
  overhang: 3,
}

export const BODY_RATIO = 0.727
export const SHINE_RATIO = 0.182

export const PIPE_LAYERS: PipeLayer[] = [
  {
    id: 'feed',
    tint: TINTS.darkCopper,
    size: 25,
    route: [
      { x: -44, y: -7 },
      { x: -10, y: -7 },
      { x: 34.5, y: 57.5 },
      { x: RIG_WIDTH / 2, y: 57.5 },
    ],
    flanges: [
      { segment: 1, at: 0.75 },
      { segment: 2, at: 0.36 },
    ],
    sideFlanges: [35],
  },
  {
    id: 'main',
    tint: TINTS.copper,
    size: 30,
    route: [
      { x: 0, y: 13 },
      { x: 20, y: 13 },
      { x: 28, y: 76 },
      { x: 92, y: 76 },
    ],
    flanges: [
      { segment: 1, at: 0.5 },
      { segment: 2, at: 0.55 },
      { segment: 2, at: 0.85 },
    ],
    sideFlanges: [60],
  },
]
