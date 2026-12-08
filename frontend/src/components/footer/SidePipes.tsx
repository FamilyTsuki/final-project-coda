import type { CSSProperties } from 'react'
import { FLANGE, PIPE_LAYERS } from './rigConfig'
import { sideHeight, sideInset, sideLayerIndex, sideLevel } from './rigGeometry'

export function SidePipes({ side }: { side: 'left' | 'right' }) {
  const containerStyle = {
    '--side-height': sideHeight(),
    '--flange-thickness': FLANGE.thickness,
    '--flange-overhang': FLANGE.overhang,
  } as CSSProperties

  const pipes = PIPE_LAYERS.map((layer, index) => {
    const pipeStyle = {
      '--layer': sideLayerIndex(index),
      '--pipe-level': sideLevel(layer),
      '--pipe-inset': sideInset(layer),
      '--pipe-size': layer.size,
    } as CSSProperties

    const blurId = `footer-side-blur-${side}-${layer.id}`
    const flangeGradId = `footer-side-flange-${side}-${layer.id}`
    const flangeHeight = layer.size + FLANGE.overhang * 2

    const flanges = layer.sideFlanges.map((position) => {
      let left = position
      if (side === 'right') {
        left = 100 - position
      }
      return (
        <svg
          key={position}
          className="footer__flange"
          style={{ left: `${left}%` }}
          viewBox={`-0.5 -0.5 ${FLANGE.thickness + 1} ${flangeHeight + 1}`}
          focusable="false"
        >
          <rect
            width={FLANGE.thickness}
            height={flangeHeight}
            rx="1"
            fill={`url(#${flangeGradId})`}
            stroke="#2e1e13"
            strokeWidth="1"
          />
          <line
            x1={FLANGE.thickness / 2}
            y1={2}
            x2={FLANGE.thickness / 2}
            y2={flangeHeight - 2}
            stroke="#2e1e13"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="1.5 3.5"
          />
        </svg>
      )
    })

    return (
      <span key={layer.id} className="footer__pipe" style={pipeStyle}>
        <svg
          className="footer__pipe-svg"
          viewBox={`0 0 100 ${layer.size}`}
          preserveAspectRatio="none"
          focusable="false"
        >
          <defs>
            <filter id={blurId} x="0" y="-50%" width="100%" height="200%">
              <feGaussianBlur stdDeviation={`0 ${layer.size * 0.14}`} />
            </filter>
            <linearGradient id={flangeGradId} x2="0" y2="1">
              <stop offset="0%" stopColor={layer.tint.shadow} />
              <stop offset="28%" stopColor={layer.tint.body} />
              <stop offset="50%" stopColor={layer.tint.shine} />
              <stop offset="72%" stopColor={layer.tint.body} />
              <stop offset="100%" stopColor={layer.tint.shadow} />
            </linearGradient>
          </defs>
          <rect width="100" height={layer.size} fill={layer.tint.shadow} />
          <g filter={`url(#${blurId})`}>
            <rect
              y={layer.size * 0.16}
              width="100"
              height={layer.size * 0.68}
              fill={layer.tint.body}
            />
            <rect
              y={layer.size * 0.38}
              width="100"
              height={layer.size * 0.24}
              fill={layer.tint.shine}
            />
          </g>
        </svg>
        {flanges}
      </span>
    )
  })

  return (
    <span className="footer__pipes" style={containerStyle} aria-hidden="true">
      {pipes}
    </span>
  )
}
