import type { CSSProperties, ReactNode } from 'react'
import { Valve } from '../home/machinery/Parts'
import { Flange } from './Flange'
import type { Point } from './rigConfig'
import { FLANGE, PIPE_LAYERS, RIG_WIDTH, TANK, TINTS, type PipeLayer } from './rigConfig'
import { mirrorRoute, placeFlange, rigHeight, rigLayerIndex, toPath } from './rigGeometry'

function PipeRun({
  layer,
  points,
  side,
}: {
  layer: PipeLayer
  points: Point[]
  side: 'left' | 'right'
}) {
  const path = toPath(points)
  const spots = [{ segment: 0, at: 0 }, ...layer.flanges]
  const pipeFillId = `footer-pipe-${layer.id}`
  const flangeHeight = layer.size + FLANGE.overhang * 2
  const flanges = spots.map((spot) => {
    const placement = placeFlange(points, spot)
    const flangeTop = placement.y - layer.size / 2 - FLANGE.overhang
    return (
      <g
        key={`${spot.segment}-${spot.at}`}
        transform={`rotate(${placement.angle} ${placement.x} ${placement.y})`}
      >
        <Flange
          x={placement.x - FLANGE.thickness / 2}
          y={flangeTop}
          width={FLANGE.thickness}
          height={flangeHeight}
          fill={`url(#${pipeFillId})`}
        />
      </g>
    )
  })

  const maskId = `footer-mask-${layer.id}-${side}`
  const blurId = `footer-blur-${layer.id}-${side}`
  const height = rigHeight()
  const region = { x: -RIG_WIDTH, y: -height, width: RIG_WIDTH * 3, height: height * 3 }

  return (
    <g>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" {...region}>
          <path
            d={path}
            fill="none"
            stroke="#fff"
            strokeWidth={layer.size}
            strokeLinejoin="round"
          />
        </mask>
        <filter id={blurId} filterUnits="userSpaceOnUse" {...region}>
          <feGaussianBlur stdDeviation={layer.size * 0.14} />
        </filter>
        <linearGradient id={pipeFillId} x2="0" y2="1">
          <stop offset="0%" stopColor={layer.tint.shadow} />
          <stop offset="28%" stopColor={layer.tint.body} />
          <stop offset="50%" stopColor={layer.tint.shine} />
          <stop offset="72%" stopColor={layer.tint.body} />
          <stop offset="100%" stopColor={layer.tint.shadow} />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinejoin="round" mask={`url(#${maskId})`}>
        <path d={path} stroke={layer.tint.shadow} strokeWidth={layer.size} />
        <g filter={`url(#${blurId})`}>
          <path d={path} stroke={layer.tint.body} strokeWidth={layer.size * 0.68} />
          <path d={path} stroke={layer.tint.shine} strokeWidth={layer.size * 0.24} />
        </g>
      </g>
      <g>{flanges}</g>
    </g>
  )
}

function Tank() {
  const tint = TINTS.copper
  const capTop = TANK.y - FLANGE.overhang
  const capHeight = TANK.height + FLANGE.overhang * 2
  const leftCapX = TANK.x + 16
  const rightCapX = TANK.x + TANK.width - 16 - TANK.capWidth

  const caps = [leftCapX, rightCapX].map((capX) => (
    <Flange
      key={capX}
      x={capX}
      y={capTop}
      width={TANK.capWidth}
      height={capHeight}
      fill="url(#footer-tank-fill)"
    />
  ))

  return (
    <g>
      <defs>
        <linearGradient id="footer-tank-fill" x2="0" y2="1">
          <stop offset="0%" stopColor={tint.shadow} />
          <stop offset="28%" stopColor={tint.body} />
          <stop offset="50%" stopColor={tint.shine} />
          <stop offset="72%" stopColor={tint.body} />
          <stop offset="100%" stopColor={tint.shadow} />
        </linearGradient>
      </defs>
      <rect
        x={TANK.x}
        y={TANK.y}
        width={TANK.width}
        height={TANK.height}
        rx="16"
        ry={TANK.height / 2}
        fill="url(#footer-tank-fill)"
        stroke="#2e1e13"
        strokeWidth="1.5"
      />
      {caps}
      <Valve
        x={TANK.x + TANK.width / 2}
        y={TANK.y + TANK.height / 2}
        radius={12}
        hubFill="url(#footer-brass)"
      />
    </g>
  )
}

function CornerMasks() {
  const mainRoute = PIPE_LAYERS[PIPE_LAYERS.length - 1].route
  const [start, elbow, drop] = mainRoute
  const bottom = rigHeight()
  const rightStart = RIG_WIDTH - start.x
  const rightElbow = RIG_WIDTH - elbow.x
  const rightDrop = RIG_WIDTH - drop.x

  const leftPath = `M -2 ${start.y} L ${start.x} ${start.y} L ${elbow.x} ${elbow.y} L ${drop.x} ${drop.y} L ${drop.x} ${bottom} L -2 ${bottom} Z`
  const rightPath = `M ${RIG_WIDTH + 2} ${start.y} L ${rightStart} ${start.y} L ${rightElbow} ${elbow.y} L ${rightDrop} ${drop.y} L ${rightDrop} ${bottom} L ${RIG_WIDTH + 2} ${bottom} Z`

  return (
    <g fill="#0e0906">
      <path d={leftPath} />
      <path d={rightPath} />
    </g>
  )
}

function RigLayer({
  zIndex,
  className = 'footer__layer',
  children,
}: {
  zIndex: number
  className?: string
  children: ReactNode
}) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${RIG_WIDTH} ${rigHeight()}`}
      style={{ '--layer': zIndex } as CSSProperties}
      focusable="false"
    >
      {children}
    </svg>
  )
}

export function FooterTank() {
  const runs = PIPE_LAYERS.map((layer, index) => {
    const left = layer.route
    return (
      <RigLayer key={layer.id} zIndex={rigLayerIndex(index)}>
        <PipeRun layer={layer} points={left} side="left" />
        <PipeRun layer={layer} points={mirrorRoute(left)} side="right" />
      </RigLayer>
    )
  })

  const mainY = PIPE_LAYERS[PIPE_LAYERS.length - 1].route[0].y
  const rigStyle = {
    '--rig-width': RIG_WIDTH,
    '--rig-height': rigHeight(),
    '--main-pipe-y': mainY,
  } as CSSProperties

  return (
    <div className="footer__rig" style={rigStyle} aria-hidden="true">
      <svg className="footer__defs" width="0" height="0" focusable="false">
        <defs>
          <linearGradient id="footer-brass" x2="0" y2="1">
            <stop offset="0" stopColor="#f6d98b" />
            <stop offset="0.5" stopColor="#c9a03a" />
            <stop offset="1" stopColor="#5a4214" />
          </linearGradient>
        </defs>
      </svg>
      <RigLayer zIndex={3} className="footer__layer footer__corners">
        <CornerMasks />
      </RigLayer>
      {runs}
      <RigLayer zIndex={rigLayerIndex(PIPE_LAYERS.length)}>
        <Tank />
      </RigLayer>
    </div>
  )
}
