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

export function Gauge({
  x,
  y,
  radius,
  duration,
}: {
  x: number
  y: number
  radius: number
  duration: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={radius + 6} fill="url(#mach-brass)" />
      <circle r={radius} fill="url(#mach-dial)" />
      <circle
        r={radius - 5}
        fill="none"
        stroke="#2a1c10"
        strokeWidth={4}
        pathLength={40}
        strokeDasharray=".25 1.75"
        transform="rotate(135)"
      />
      <path
        className="mach-needle"
        style={{ animationDuration: `${duration}s` }}
        d={`M0 0 L-2.5 -3 L0 ${5 - radius} L2.5 -3 Z`}
        fill="#b3261e"
      />
      <circle r={3} fill="#2a1c10" />
    </g>
  )
}

export function Valve({ x, y, radius }: { x: number; y: number; radius: number }) {
  const diagonal = radius * 0.7
  return (
    <g transform={`translate(${x} ${y})`}>
      <g stroke="#b3261e">
        <circle r={radius} fill="none" strokeWidth={radius * 0.2} />
        <path
          d={`M${-radius} 0 H${radius} M0 ${-radius} V${radius} M${-diagonal} ${-diagonal} L${diagonal} ${diagonal} M${-diagonal} ${diagonal} L${diagonal} ${-diagonal}`}
          strokeWidth={radius * 0.14}
        />
        <circle r={radius * 0.25} fill="url(#mach-brass)" stroke="none" />
      </g>
    </g>
  )
}

export function Steam({ x, y }: { x: number; y: number }) {
  return (
    <g fill="var(--paper)">
      <circle cx={x} cy={y} r={9} opacity={0.3} />
      <circle cx={x + 5} cy={y - 18} r={12} opacity={0.2} />
      <circle cx={x - 3} cy={y - 40} r={15} opacity={0.1} />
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
  for (let y = 80; y < height - 20; y += flangeStep) {
    flanges.push(
      <rect
        key={y}
        x={x - width / 2 - 5}
        y={y}
        width={width + 10}
        height={10}
        rx={2}
        fill="url(#mach-brass-h)"
      />,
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
      <rect x={x - width / 2} width={width} height={height} fill={`url(#mach-${tint}-v)`} />
      {flowLine}
      {flanges}
    </g>
  )
}
