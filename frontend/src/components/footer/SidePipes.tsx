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
      '--pipe-shadow': layer.tint.shadow,
      '--pipe-body': layer.tint.body,
      '--pipe-shine': layer.tint.shine,
      '--pipe-flow': layer.tint.flow,
    } as CSSProperties

    const flanges = layer.sideFlanges.map((position) => {
      let left = position
      if (side === 'right') {
        left = 100 - position
      }
      return <span key={position} className="footer__flange" style={{ left: `${left}%` }} />
    })

    return (
      <span key={layer.id} className="footer__pipe" style={pipeStyle}>
        <span className="footer__pipe-flow" />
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
