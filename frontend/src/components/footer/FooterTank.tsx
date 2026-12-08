import type { CSSProperties, ReactNode } from 'react'
import type { Point } from './rigConfig'
import { FLANGE, PIPE_LAYERS, RIG_WIDTH, TANK, type PipeLayer } from './rigConfig'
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
  const flanges = spots.map((spot) => {
    const placement = placeFlange(points, spot)
    return (
      <rect
        key={`${spot.segment}-${spot.at}`}
        x={placement.x - FLANGE.thickness / 2}
        y={placement.y - layer.size / 2 - FLANGE.overhang}
        width={FLANGE.thickness}
        height={layer.size + FLANGE.overhang * 2}
        rx="1"
        transform={`rotate(${placement.angle} ${placement.x} ${placement.y})`}
      />
    )
  })

  let flowWidth = layer.size * 0.28
  if (flowWidth < 3) {
    flowWidth = 3
  }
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
      </defs>
      <g fill="none" strokeLinejoin="round" mask={`url(#${maskId})`}>
        <path d={path} stroke={layer.tint.shadow} strokeWidth={layer.size} />
        <g filter={`url(#${blurId})`}>
          <path d={path} stroke={layer.tint.body} strokeWidth={layer.size * 0.68} />
          <path d={path} stroke={layer.tint.shine} strokeWidth={layer.size * 0.24} />
        </g>
        <path
          className="footer__flow"
          d={path}
          stroke={layer.tint.flow}
          strokeWidth={flowWidth}
          strokeLinecap="round"
        />
      </g>
      <g fill="url(#footer-brass)" stroke="#2e1e13" strokeWidth="1">
        {flanges}
      </g>
    </g>
  )
}

function Tank() {
  return (
    <g>
      <rect
        x={TANK.x}
        y={TANK.y}
        width={TANK.width}
        height={TANK.height}
        rx="4"
        fill="url(#footer-brass)"
        stroke="#2e1e13"
        strokeWidth="2"
      />
    </g>
  )
}

function RigLayer({ zIndex, children }: { zIndex: number; children: ReactNode }) {
  return (
    <svg
      className="footer__layer"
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

  const rigStyle = {
    '--rig-width': RIG_WIDTH,
    '--rig-height': rigHeight(),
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
      {runs}
      <RigLayer zIndex={rigLayerIndex(PIPE_LAYERS.length)}>
        <Tank />
      </RigLayer>
    </div>
  )
}
