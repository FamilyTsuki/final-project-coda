import {
  PIPE_LAYERS,
  RIG_WIDTH,
  TANK,
  type FlangeSpot,
  type PipeLayer,
  type Point,
} from './rigConfig'

export type FlangePlacement = {
  x: number
  y: number
  angle: number
}

export function mirrorRoute(points: Point[]): Point[] {
  return points.map((point) => ({ x: RIG_WIDTH - point.x, y: point.y }))
}

export function toPath(points: Point[]): string {
  const commands: string[] = []
  for (const [index, point] of points.entries()) {
    let command = 'L'
    if (index === 0) {
      command = 'M'
    }
    commands.push(`${command}${point.x} ${point.y}`)
  }
  return commands.join(' ')
}

export function placeFlange(points: Point[], spot: FlangeSpot): FlangePlacement {
  const start = points[spot.segment]
  const end = points[spot.segment + 1]
  return {
    x: start.x + (end.x - start.x) * spot.at,
    y: start.y + (end.y - start.y) * spot.at,
    angle: (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI,
  }
}

export function sideLevel(layer: PipeLayer): number {
  return layer.route[0].y - layer.size / 2
}

export function sideInset(layer: PipeLayer): number {
  const start = layer.route[0].x
  if (start < 0) {
    return -start
  }
  return 0
}

export function sideHeight(): number {
  let height = 0
  for (const layer of PIPE_LAYERS) {
    const bottom = sideLevel(layer) + layer.size
    if (bottom > height) {
      height = bottom
    }
  }
  return height
}

export function rigHeight(): number {
  let height = TANK.y + TANK.height
  for (const layer of PIPE_LAYERS) {
    for (const point of layer.route) {
      const bottom = point.y + layer.size / 2
      if (bottom > height) {
        height = bottom
      }
    }
  }
  return height
}

export function sideLayerIndex(index: number): number {
  return index * 2 + 1
}

export function rigLayerIndex(index: number): number {
  return index * 2 + 2
}
