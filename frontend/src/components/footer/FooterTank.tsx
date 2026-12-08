import type { CSSProperties, ReactNode } from 'react'
import type { Point } from './rigConfig'
import {
  BODY_RATIO,
  FLANGE,
  PIPE_LAYERS,
  RIG_WIDTH,
  SHINE_RATIO,
  TANK,
  type PipeLayer,
} from './rigConfig'
import { mirrorRoute, placeFlange, rigHeight, rigLayerIndex, toPath } from './rigGeometry'

function PipeRun({ layer, points }: { layer: PipeLayer; points: Point[] }) {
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

  return (
    <g>
      <g fill="none" strokeLinejoin="round">
        <path d={path} stroke={layer.tint.shadow} strokeWidth={layer.size} />
        <path d={path} stroke={layer.tint.body} strokeWidth={layer.size * BODY_RATIO} />
        <path d={path} stroke={layer.tint.shine} strokeWidth={layer.size * SHINE_RATIO} />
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
        <PipeRun layer={layer} points={left} />
        <PipeRun layer={layer} points={mirrorRoute(left)} />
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
            <stop offset="0.45" stopColor="#c9a03a" />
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
