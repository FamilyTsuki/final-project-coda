import type { ReactNode } from 'react'
import {
  SPOKE_ANGLES,
  buildInternalRackPath,
  buildOuterToothRingPath,
  buildRivetAngles,
} from './gearGeometry'

const GEAR_RADIUS = 322
const GEAR_RING_PATH = buildOuterToothRingPath(36, 294, 322, 266)
const GEAR_RACK_PATH = buildInternalRackPath(36, 270, 266, 254)
const GEAR_RIVET_ANGLES = buildRivetAngles(18, 10)

type Tint = 'brass' | 'copper'

export function GearFace({ tint = 'brass' }: { tint?: Tint }) {
  const ringMaterial = `url(#mach-${tint})`
  let detailMaterial = 'url(#mach-copper)'
  if (tint === 'copper') {
    detailMaterial = 'url(#mach-brass)'
  }

  return (
    <g>
      {SPOKE_ANGLES.map((angleDeg) => (
        <g key={angleDeg} transform={`rotate(${angleDeg})`}>
          <path
            d="M-18 -64 L-27 -270 L27 -270 L18 -64 Z"
            fill={detailMaterial}
            stroke="#2e180a"
            strokeWidth={2}
          />
          <path
            d="M-8 -88 L-13 -242 L13 -242 L8 -88 Z"
            fill="#150d08"
            stroke="#7a4520"
            strokeWidth={1.5}
          />
          <circle cx={0} cy={-249} r={4} fill="#f6dc95" />
        </g>
      ))}

      <circle r={72} fill={detailMaterial} stroke="#2e180a" strokeWidth={3} />
      <circle r={50} fill="#140d08" stroke="#c9a03a" strokeWidth={2.5} />
      <circle r={24} fill={ringMaterial} stroke="#2a1a0e" strokeWidth={2} />

      <path d={GEAR_RING_PATH} fill={ringMaterial} fillRule="evenodd" stroke="#3b250e" strokeWidth={2} />
      <path
        d={GEAR_RACK_PATH}
        fill={detailMaterial}
        fillRule="evenodd"
        stroke="#2e180a"
        strokeWidth={1.5}
      />

      <circle r={280} fill="none" stroke="#3b250e" strokeWidth={2} strokeDasharray="10 8" />
      {GEAR_RIVET_ANGLES.map((angleRad) => (
        <circle
          key={angleRad}
          cx={Math.cos(angleRad) * 280}
          cy={Math.sin(angleRad) * 280}
          r={4.2}
          fill="#f6dc95"
          stroke="#3b250e"
          strokeWidth={1.2}
        />
      ))}
    </g>
  )
}

interface GearProps {
  x: number
  y: number
  radius: number
  duration: number
  reverse?: boolean
  tint?: Tint
}

export function Gear({ x, y, radius, duration, reverse = false, tint = 'brass' }: GearProps) {
  let classes = 'mach-spin'
  if (reverse) {
    classes = 'mach-spin mach-reverse'
  }

  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={classes} style={{ animationDuration: `${duration}s` }}>
        <g transform={`scale(${radius / GEAR_RADIUS})`}>
          <GearFace tint={tint} />
        </g>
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
