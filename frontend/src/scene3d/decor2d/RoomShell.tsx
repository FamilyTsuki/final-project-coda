import type { ReactNode } from 'react'
import { H, W, mix, ngon, pts, shade, type Pt } from './geometry'
export { TONES, type RoomTone } from './tones'
export { Block, Crate, Door, Screens } from './RoomFurniture'
import type { RoomTone } from './tones'

const BACK = { x0: 300, x1: 1300, bottom: 700 }
const INNER = { cx: 800, cy: 470, rx: 500, ry: 260 }
const OUTER = { cx: 800, cy: 640, rx: 920, ry: 760 }
const SEGMENTS = 12

const arc = (ellipse: typeof INNER, angle: number): Pt => [
  ellipse.cx + ellipse.rx * Math.cos(angle),
  ellipse.cy - ellipse.ry * Math.sin(angle),
]
const lerp = (first: Pt, second: Pt, ratio: number): Pt => [
  first[0] + (second[0] - first[0]) * ratio,
  first[1] + (second[1] - first[1]) * ratio,
]

export function RoomShell({
  id,
  tone,
  children,
}: {
  id: string
  tone: RoomTone
  children?: ReactNode
}) {
  const angles = Array.from({ length: SEGMENTS + 1 }, (_, index) => (index / SEGMENTS) * Math.PI)
  const outer = angles.map((first) => arc(OUTER, first))
  const inner = angles.map((first) => arc(INNER, first))

  const strips = angles.slice(0, -1).map((first, index) => {
    const mid = first + Math.PI / SEGMENTS / 2
    const lit = Math.sin(mid) ** 2
    let shadeFactor = 1
    if (index % 2) {
      shadeFactor = 0.93
    }
    const fill = shade(mix(tone.wall, tone.light, lit * 0.55), shadeFactor)
    return { poly: [outer[index], outer[index + 1], inner[index + 1], inner[index]] as Pt[], fill }
  })
  const backWall: Pt[] = [...inner, [BACK.x0, BACK.bottom], [BACK.x1, BACK.bottom]]
  const rings = [0.33, 0.66].map((ratio) =>
    angles.map((_, index) => lerp(outer[index], inner[index], ratio)),
  )

  const seam = shade(tone.wall, 0.55)
  const clip = `decor2d-back-${id}`
  const glow = `decor2d-glow-${id}`
  const lamp = `decor2d-lamp-${id}`

  return (
    <>
      <defs>
        <clipPath id={clip}>
          <polygon points={pts(backWall)} />
        </clipPath>
        <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={tone.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={tone.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={lamp} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width={W} height={H} fill={shade(tone.wall, 0.5)} />

      {strips.map((s, index) => (
        <polygon key={index} points={pts(s.poly)} fill={s.fill} />
      ))}
      {outer.map((p, index) => (
        <line
          key={index}
          x1={p[0]}
          y1={p[1]}
          x2={inner[index][0]}
          y2={inner[index][1]}
          stroke={seam}
          strokeWidth="2"
        />
      ))}
      {rings.map((ring, radius) => (
        <g key={radius}>
          <polyline points={pts(ring)} fill="none" stroke={seam} strokeWidth="1.5" />
          {ring.map(([x, y], index) => (
            <circle key={index} cx={x} cy={y} r="2.2" fill={shade(tone.light, 0.8)} opacity="0.6" />
          ))}
        </g>
      ))}

      <polygon
        points={pts([outer[SEGMENTS], inner[SEGMENTS], [300, 585], [-150, 830]])}
        fill={shade(tone.wall, 0.95)}
      />
      <polygon
        points={pts([
          [-150, 830],
          [300, 585],
          [BACK.x0, BACK.bottom],
          [-260, 1000],
        ])}
        fill={shade(tone.wall, 0.78)}
      />
      <polygon
        points={pts([outer[0], inner[0], [1300, 585], [1750, 830]])}
        fill={shade(tone.wall, 1.05)}
      />
      <polygon
        points={pts([
          [1750, 830],
          [1300, 585],
          [BACK.x1, BACK.bottom],
          [1860, 1000],
        ])}
        fill={shade(tone.wall, 0.85)}
      />

      <polygon points={pts(backWall)} fill={tone.back} />
      <g clipPath={`url(#${clip})`}>
        <polygon
          points={pts([
            [300, 200],
            [800, 200],
            [760, 700],
            [300, 700],
          ])}
          fill={shade(tone.back, 1.12)}
        />
        {[425, 550, 675, 800, 925, 1050, 1175].map((x) => (
          <line
            key={x}
            x1={x}
            y1="200"
            x2={x}
            y2="700"
            stroke={shade(tone.back, 0.6)}
            strokeWidth="2"
          />
        ))}
        {[340, 460, 580].map((y) => (
          <line
            key={y}
            x1="300"
            y1={y}
            x2="1300"
            y2={y}
            stroke={shade(tone.back, 0.6)}
            strokeWidth="2"
          />
        ))}
        <rect x="300" y="612" width="1000" height="8" fill={shade(tone.back, 0.5)} />
      </g>

      <polygon
        points={pts([
          [BACK.x0, BACK.bottom],
          [BACK.x1, BACK.bottom],
          [1860, 1000],
          [-260, 1000],
        ])}
        fill={tone.floor}
      />
      <polygon
        points={pts([
          [BACK.x0, BACK.bottom],
          [700, BACK.bottom],
          [420, 1000],
          [-260, 1000],
        ])}
        fill={mix(tone.floor, tone.light, 0.28)}
      />
      <polygon
        points={pts([
          [1100, BACK.bottom],
          [BACK.x1, BACK.bottom],
          [1860, 1000],
          [1500, 1000],
        ])}
        fill={shade(tone.floor, 0.8)}
      />
      {[-0.6, -0.2, 0.2, 0.6].map((step) => (
        <line
          key={step}
          x1={800 + step * 500}
          y1={BACK.bottom}
          x2={800 + step * 1500}
          y2="1000"
          stroke={shade(tone.floor, 0.7)}
          strokeWidth="1.5"
          opacity="0.6"
        />
      ))}

      <rect x="380" y="214" width="840" height="14" fill="#7a3410" />
      <rect x="380" y="214" width="840" height="4" fill="#d27a3a" />
      {[515, 690, 870, 1040].map((x) => (
        <rect key={x} x={x} y="208" width="12" height="26" fill="#c98a3a" />
      ))}

      <polygon points={ngon(550, 150, 18, 8)} fill="#5a0d06" />
      <polygon
        points={pts([
          [534, 150],
          [550, 134],
          [566, 150],
        ])}
        fill="#b81e10"
      />

      <ellipse
        cx="800"
        cy="160"
        rx="620"
        ry="240"
        fill={`url(#${glow})`}
        className="decor2d__glow"
      />
      {[370, 1140].map((x) => (
        <g key={x}>
          <line x1={x} y1="120" x2={x} y2="226" stroke="#1a0d05" strokeWidth="2" />
          <polygon
            points={pts([
              [x - 32, 244],
              [x + 32, 244],
              [x + 8, 224],
              [x - 8, 224],
            ])}
            fill="#8a4a1c"
          />
          <polygon
            points={pts([
              [x - 32, 244],
              [x, 244],
              [x, 224],
              [x - 8, 224],
            ])}
            fill="#b8733a"
          />
          <circle cx={x} cy="248" r="9" fill="#ffe8b0" />
          <circle cx={x} cy="270" r="150" fill={`url(#${lamp})`} className="decor2d__flicker" />
        </g>
      ))}

      {children}
    </>
  )
}
