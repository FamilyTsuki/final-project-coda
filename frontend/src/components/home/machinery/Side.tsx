import type { ReactNode } from 'react'
import { Landing } from './Landing'
import { Gauge, Gear, Pipe, Steam, Valve } from './Parts'

const NARROW = {
  width: 34,
  moduleHeight: 560,
  pipes: [
    { x: 12, width: 14, flangeStep: 380 },
    { x: 26, width: 8, flangeStep: 520, tint: 'brass' as const, upward: true },
  ],
  gears: [
    { x: 0, y: 280, radius: 30, duration: 22, tint: 'copper' as const },
    { x: 0, y: 280, radius: 40, duration: 28, reverse: true },
  ],
  instrument: { x: 20, y: 120, radius: 10 },
  edgeWidth: 2,
}

const WIDE = {
  width: 200,
  moduleHeight: 900,
  pipes: [
    { x: 40, width: 22, flangeStep: 360 },
    { x: 164, width: 26, flangeStep: 420, upward: true },
  ],
  gears: [
    { x: 150, y: 760, radius: 70, duration: 34, reverse: true },
    { x: 50, y: 330, radius: 76, duration: 36 },
  ],
  instrument: { x: 60, y: 160, radius: 26 },
  edgeWidth: 4,
}

const LARGE_GEARS = [
  { x: 100, y: 250, radius: 130, duration: 80 },
  { x: 40, y: 560, radius: 110, duration: 70, reverse: true, tint: 'copper' as const },
]
const BACK_PIPES = [
  { x: 18, width: 10 },
  { x: 52, width: 14 },
  { x: 88, width: 8 },
  { x: 126, width: 12 },
  { x: 172, width: 10 },
]

export function Side({
  height,
  side,
  wide,
}: {
  height: number
  side: 'left' | 'right'
  wide: boolean
}) {
  let layout: typeof NARROW | typeof WIDE = NARROW
  if (wide) {
    layout = WIDE
  }

  let offset = 0
  if (side === 'right') {
    offset = 1
  }

  const pipes: ReactNode[] = []
  for (const pipe of layout.pipes) {
    pipes.push(<Pipe key={pipe.x} height={height} {...pipe} />)
  }

  const gears: ReactNode[] = []
  const instruments: ReactNode[] = []
  const largeGears: ReactNode[] = []
  const steam: ReactNode[] = []
  const mist: ReactNode[] = []
  const landings: ReactNode[] = []

  for (let index = 0; index * layout.moduleHeight < height; index += 1) {
    const top = index * layout.moduleHeight
    const rank = index + offset

    const gear = layout.gears[rank % 2]
    gears.push(<Gear key={index} {...gear} y={top + gear.y} />)

    const { x, radius } = layout.instrument
    const y = top + layout.instrument.y
    if (rank % 2 === 0) {
      instruments.push(<Gauge key={index} x={x} y={y} radius={radius} duration={3 + (rank % 4)} />)
    } else {
      const pipeX = layout.pipes[0].x
      instruments.push(<Valve key={index} x={pipeX} y={y} radius={radius * 0.8} />)
    }

    if (wide) {
      const largeGear = LARGE_GEARS[rank % 2]
      largeGears.push(<Gear key={index} {...largeGear} y={top + largeGear.y} />)
      if (rank % 3 === 2) {
        steam.push(<Steam key={index} x={164} y={top + 200} />)
      }
      mist.push(
        <rect
          key={index}
          x={-40}
          y={top + 260}
          width={280}
          height={240}
          fill="url(#mach-mist-fade)"
        />,
      )
      landings.push(<Landing key={index} y={top + 520} ladderLength={WIDE.moduleHeight} />)
    }
  }

  let back = null
  if (wide) {
    const backPipes: ReactNode[] = []
    for (const pipe of BACK_PIPES) {
      backPipes.push(
        <Pipe
          key={pipe.x}
          x={pipe.x}
          height={height}
          width={pipe.width}
          flangeStep={260}
          flow={false}
        />,
      )
    }
    back = (
      <g>
        <rect width={WIDE.width} height={height} fill="url(#mach-rivets)" opacity={0.5} />
        {backPipes}
        {largeGears}
        <rect width={WIDE.width} height={height} fill="#0d0805" opacity={0.62} />
      </g>
    )
  }

  return (
    <svg
      className={`machinery__side machinery__side--${side}`}
      width={layout.width}
      height={height}
      viewBox={`0 0 ${layout.width} ${height}`}
      focusable="false"
    >
      <rect width={layout.width} height={height} fill="#0d0805" />
      {back}
      {gears}
      {pipes}
      {instruments}
      {steam}
      {mist}
      {landings}
      <rect
        x={layout.width - layout.edgeWidth}
        width={layout.edgeWidth}
        height={height}
        fill="url(#mach-brass-v)"
        opacity={0.65}
      />
    </svg>
  )
}
