import type { ReactNode } from 'react'
import '../../../assets/css/heroClockwork.css'
import { SPOKE_ANGLES, buildOuterToothRingPath, buildRivetAngles } from './gearGeometry'
import { GearFace } from './Parts'

const OUTER_CENTER_X = 340
const OUTER_CENTER_Y = 348
const INNER_CENTER_X = 340
const INNER_CENTER_Y = 296

const INNER_GEAR_PATH = buildOuterToothRingPath(24, 190, 210, 168)
const PINION_PATH = buildOuterToothRingPath(12, 16, 25, 6)

const OUTER_SPOKE_ANGLES = SPOKE_ANGLES
const INNER_RIVET_ANGLES = buildRivetAngles(12, 15)
const DIAL_RIVET_ANGLES = buildRivetAngles(16, 11.25)

function IdlerPinion({ centerX, centerY }: { centerX: number; centerY: number }) {
  return (
    <g transform={`translate(${centerX} ${centerY})`}>
      <circle r={30} fill="#140d08" stroke="#6e3a18" strokeWidth={2} opacity={0.85} />

      <g className="hero-clockwork__pinion-rotor">
        <path
          d={PINION_PATH}
          fill="url(#mach-brass)"
          fillRule="evenodd"
          stroke="#3b250e"
          strokeWidth={1.5}
        />
        <circle r={12} fill="#1b120b" stroke="#c9a03a" strokeWidth={2} />
        {OUTER_SPOKE_ANGLES.map((angleDeg) => (
          <line
            key={angleDeg}
            x1={0}
            y1={-5}
            x2={0}
            y2={-11}
            stroke="#f6dc95"
            strokeWidth={2}
            transform={`rotate(${angleDeg})`}
          />
        ))}
      </g>

      <circle r={5} fill="url(#mach-copper)" stroke="#1a1006" strokeWidth={1.5} />
    </g>
  )
}

export function HeroClockwork({ children }: { children: ReactNode }) {
  return (
    <div className="hero-clockwork">
      <svg
        className="hero-clockwork__svg"
        viewBox="0 0 680 680"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx={OUTER_CENTER_X} cy={OUTER_CENTER_Y} r={328} fill="#0d0805" opacity={0.55} />

        <g transform={`translate(${OUTER_CENTER_X} ${OUTER_CENTER_Y})`}>
          <g className="hero-clockwork__outer-rotor">
            <GearFace />
          </g>
        </g>

        <path
          d="M112 214 L152 232 M568 214 L528 232"
          stroke="#6e3a18"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <IdlerPinion centerX={132} centerY={224.3} />
        <IdlerPinion centerX={548} centerY={224.3} />

        <g transform={`translate(${INNER_CENTER_X} ${INNER_CENTER_Y})`}>
          <circle r={216} fill="#0c0704" opacity={0.45} />

          <g className="hero-clockwork__inner-rotor">
            <path
              d={INNER_GEAR_PATH}
              fill="url(#mach-copper)"
              fillRule="evenodd"
              stroke="#2e180a"
              strokeWidth={2}
            />
            <circle r={180} fill="none" stroke="#f6dc95" strokeWidth={1.5} opacity={0.55} />
            {INNER_RIVET_ANGLES.map((angleRad) => (
              <circle
                key={angleRad}
                cx={Math.cos(angleRad) * 179}
                cy={Math.sin(angleRad) * 179}
                r={3.8}
                fill="#f6dc95"
                stroke="#2e180a"
                strokeWidth={1.2}
              />
            ))}
          </g>

          <g className="hero-clockwork__fixed-dial">
            <path
              d="M-212 0 L-162 -14 L-162 14 Z M212 0 L162 -14 L162 14 Z"
              fill="url(#mach-brass)"
              stroke="#2a1a0e"
              strokeWidth={2}
            />
            <circle r={168} fill="#140e09" stroke="url(#mach-brass)" strokeWidth={7} />
            <circle r={156} fill="none" stroke="#6e3a18" strokeWidth={2} />
            <circle r={148} fill="none" stroke="#c9a03a" strokeWidth={1} strokeDasharray="4 6" />
            {DIAL_RIVET_ANGLES.map((angleRad) => (
              <circle
                key={angleRad}
                cx={Math.cos(angleRad) * 160}
                cy={Math.sin(angleRad) * 160}
                r={2.8}
                fill="#f6dc95"
              />
            ))}
          </g>
        </g>
      </svg>

      <div className="hero-clockwork__plaque">{children}</div>
    </div>
  )
}
