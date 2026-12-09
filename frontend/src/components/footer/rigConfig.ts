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
  copper: { shadow: '#4a2410', body: '#b8733a', shine: '#e9a66a' },
  darkCopper: {
    shadow: '#2e160a',
    body: '#7a4220',
    shine: '#a8683c',
  },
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
  y: 33,
  width: 168,
  height: 56,
  capWidth: 8,
}

export const FLANGE = {
  thickness: 7,
  overhang: 3,
}

export const PIPE_LAYERS: PipeLayer[] = [
  {
    id: 'feed',
    tint: TINTS.darkCopper,
    size: 25,
    route: [
      { x: -44, y: 3 },
      { x: -10, y: 3 },
      { x: 54.5, y: 48 },
      { x: RIG_WIDTH / 2, y: 48 },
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
      { x: 28, y: 60 },
      { x: 92, y: 60 },
    ],
    flanges: [
      { segment: 1, at: 0.5 },
      { segment: 2, at: 0.55 },
      { segment: 2, at: 0.85 },
    ],
    sideFlanges: [60],
  },
]
