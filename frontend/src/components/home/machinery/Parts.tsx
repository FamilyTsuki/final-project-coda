import type { ReactNode } from 'react'

interface GearProps {
  x: number
  y: number
  radius: number
  duration: number
  reverse?: boolean
  tint?: 'brass' | 'copper'
}

export function Gear({ x, y, radius, duration, reverse = false, tint = 'brass' }: GearProps) {
  let teeth = Math.floor(radius / 6)
  if (teeth < 8) {
    teeth = 8
  }
  let classes = 'mach-spin'
  if (reverse) {
    classes = 'mach-spin mach-reverse'
  }
  const material = `url(#mach-${tint})`
  const hub = radius * 0.66
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={classes} style={{ animationDuration: `${duration}s` }}>
        <circle
          r={radius}
          fill="none"
          stroke={material}
          strokeWidth={radius * 0.24}
          pathLength={teeth * 2}
          strokeDasharray="1 1"
        />
        <circle r={radius * 0.9} fill={material} />
        <circle r={hub} fill="#1c120b" />
        <path
          d={`M${-hub} 0 H${hub} M${-radius * 0.33} ${-radius * 0.57} L${radius * 0.33} ${radius * 0.57} M${-radius * 0.33} ${radius * 0.57} L${radius * 0.33} ${-radius * 0.57}`}
          fill="none"
          stroke={material}
          strokeWidth={radius * 0.13}
        />
        <circle r={radius * 0.22} fill={material} stroke="#2a1a0e" strokeWidth={2} />
        <circle r={radius * 0.07} fill="#1c120b" />
      </g>
    </g>
  )
}

export function Valve({
  x,
  y,
  radius,
  hubFill = 'url(#mach-brass)',
}: {
  x: number
  y: number
  radius: number
  hubFill?: string
}) {
  const diagonal = radius * 0.7
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke="#b3261e">
        <circle r={radius} fill="none" strokeWidth={radius * 0.2} />
        <path
          d={`M${-radius} 0 H${radius} M0 ${-radius} V${radius} M${-diagonal} ${-diagonal} L${diagonal} ${diagonal} M${-diagonal} ${diagonal} L${diagonal} ${-diagonal}`}
          strokeWidth={radius * 0.14}
        />
        <circle r={radius * 0.25} fill={hubFill} stroke="none" />
      </g>
    </g>
  )
}

interface PipeProps {
  x: number
  height: number
  width: number
  tint?: 'brass' | 'copper'
  flangeStep: number
  flow?: boolean
  upward?: boolean
}

export function Pipe({
  x,
  height,
  width,
  tint = 'copper',
  flangeStep,
  flow = true,
  upward = false,
}: PipeProps) {
  const flanges: ReactNode[] = []
  const pipeFill = `url(#mach-${tint}-v)`
  for (let y = 80; y < height - 20; y += flangeStep) {
    flanges.push(
      <g key={y}>
        <rect
          x={x - width / 2 - 5}
          y={y}
          width={width + 10}
          height={10}
          rx={2}
          fill={pipeFill}
          stroke="#2e1e13"
          strokeWidth={1}
        />
        <line
          x1={x - width / 2 - 2}
          y1={y + 5}
          x2={x + width / 2 + 2}
          y2={y + 5}
          stroke="#2e1e13"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeDasharray="1.5 3.5"
        />
      </g>,
    )
  }
  let flowClass = 'mach-flow'
  if (upward) {
    flowClass = 'mach-flow mach-reverse'
  }
  let flowWidth = width * 0.28
  if (flowWidth < 3) {
    flowWidth = 3
  }
  let flowLine = null
  if (flow) {
    flowLine = (
      <line
        className={flowClass}
        x1={x}
        x2={x}
        y2={height}
        stroke="#ffbf66"
        strokeOpacity={0.5}
        strokeWidth={flowWidth}
        strokeLinecap="round"
      />
    )
  }
  return (
    <g>
      <rect x={x - width / 2} width={width} height={height} fill={pipeFill} />
      {flowLine}
      {flanges}
    </g>
  )
}
