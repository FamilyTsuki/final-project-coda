import { H, W, mix, ngon, pts, seeded, shade, type Pt } from '../geometry'
import { Frame } from './Frame'

const SQUASH = 0.42
const THICK = 24
const SUN = Math.PI * 1.15

function BunkerGate({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  const P = (radius: number, angle: number, dy = 0): Pt => [
    cx + Math.cos(angle) * radius,
    cy + Math.sin(angle) * radius * SQUASH + dy,
  ]
  const lit = (angle: number, base: string, factor = 0.22) =>
    shade(base, 1 + Math.cos(angle - SUN) * factor)

  const TEETH = 18
  const R_OUT = 230
  const R_BODY = 192
  const R_HOLE = 150
  const step = (Math.PI * 2) / TEETH

  const contour: { r: number; a: number }[] = []
  for (let index = 0; index < TEETH; index++) {
    const baseAngle = index * step
    contour.push(
      { r: R_BODY, a: baseAngle },
      { r: R_OUT, a: baseAngle + 0.2 * step },
      { r: R_OUT, a: baseAngle + 0.5 * step },
      { r: R_BODY, a: baseAngle + 0.7 * step },
    )
  }

  const LAYERS = 8
  const slices = Array.from({ length: LAYERS }, (_, index) => ({
    dy: THICK * (1 - index / LAYERS),
    fill: mix('#140a04', '#4a2e16', index / (LAYERS - 1)),
  }))

  const SEG = 36
  const ring = Array.from({ length: SEG }, (_, index) => {
    const a0 = (index / SEG) * Math.PI * 2
    const a1 = ((index + 1) / SEG) * Math.PI * 2
    return {
      poly: [P(R_HOLE, a0), P(R_BODY, a0), P(R_BODY, a1), P(R_HOLE, a1)],
      fill: lit((a0 + a1) / 2, '#6e4a28', 0.18),
    }
  })

  const DEPTH = 30
  const well = Array.from({ length: SEG / 2 }, (_, index) => {
    const a0 = Math.PI + (index / (SEG / 2)) * Math.PI
    const a1 = Math.PI + ((index + 1) / (SEG / 2)) * Math.PI
    return {
      poly: [P(R_HOLE, a0), P(R_HOLE, a1), P(R_HOLE - 6, a1, DEPTH), P(R_HOLE - 6, a0, DEPTH)],
      fill: lit((a0 + a1) / 2 + Math.PI, '#2a170b', 0.3),
    }
  })

  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <ellipse cx={cx + 50} cy={cy + 44} rx={270} ry={78} fill="#2a1206" opacity="0.35" />

      {slices.map(({ dy, fill }) => (
        <polygon
          key={dy}
          points={pts(contour.map(({ r: rad, a: ang }) => P(rad, ang, dy)))}
          fill={fill}
        />
      ))}

      {Array.from({ length: TEETH }, (_, index) => {
        const first = index * step
        return (
          <polygon
            key={index}
            points={pts([
              P(R_BODY - 2, first),
              P(R_OUT, first + 0.2 * step),
              P(R_OUT, first + 0.5 * step),
              P(R_BODY - 2, first + 0.7 * step),
            ])}
            fill={lit(first + 0.35 * step, '#7a5430', 0.25)}
          />
        )
      })}

      {ring.map((f, index) => (
        <polygon key={index} points={pts(f.poly)} fill={f.fill} stroke={f.fill} strokeWidth="0.5" />
      ))}

      <defs>
        <clipPath id="decor2d-gate-hole">
          <polygon
            points={pts(
              Array.from({ length: SEG }, (_, index) => P(R_HOLE, (index / SEG) * Math.PI * 2)),
            )}
          />
        </clipPath>
      </defs>
      <g clipPath="url(#decor2d-gate-hole)">
        <polygon
          points={pts(
            Array.from({ length: SEG }, (_, index) =>
              P(R_HOLE - 6, (index / SEG) * Math.PI * 2, DEPTH),
            ),
          )}
          fill="#1c1009"
        />
        {well.map((f, index) => (
          <polygon key={index} points={pts(f.poly)} fill={f.fill} />
        ))}

        {Array.from({ length: 6 }, (_, index) => {
          const a0 = (index / 6) * Math.PI * 2
          const a1 = a0 + Math.PI / 3
          const mid = P((R_HOLE - 8) * 0.92, a0 + Math.PI / 6, DEPTH)
          const colorVal = P(0, 0, DEPTH)
          const r0 = P(R_HOLE - 8, a0, DEPTH)
          const r1 = P(R_HOLE - 8, a1, DEPTH)
          return (
            <g key={index}>
              <polygon points={pts([colorVal, r0, mid])} fill={lit(a0 + 0.4, '#4a2e18', 0.3)} />
              <polygon points={pts([colorVal, mid, r1])} fill={lit(a0 + 0.4, '#3a2412', 0.3)} />
              <line
                x1={colorVal[0]}
                y1={colorVal[1]}
                x2={r0[0]}
                y2={r0[1]}
                stroke="#1a0e07"
                strokeWidth="2"
              />
            </g>
          )
        })}
      </g>

      {Array.from({ length: 18 }, (_, index) => {
        const [x, y] = P(171, (index / 18) * Math.PI * 2 + 0.17)
        return <ellipse key={index} cx={x} cy={y} rx="4" ry="2" fill="#a8783e" />
      })}
    </g>
  )
}

function Rock({ x, y, size: s }: { x: number; y: number; size: number }) {
  return (
    <g>
      <ellipse
        cx={x + s * 0.4}
        cy={y + 2}
        rx={s * 1.1}
        ry={s * 0.22}
        fill="#2a1206"
        opacity="0.35"
      />
      <polygon
        points={pts([
          [x - s, y - s * 0.5],
          [x, y - s * 0.9],
          [x + s, y - s * 0.6],
          [x + s * 0.1, y - s * 0.25],
        ])}
        fill="#8a5e3a"
      />
      <polygon
        points={pts([
          [x - s, y - s * 0.5],
          [x + s * 0.1, y - s * 0.25],
          [x + s * 0.2, y],
          [x - s * 0.8, y],
        ])}
        fill="#4e301a"
      />
      <polygon
        points={pts([
          [x + s * 0.1, y - s * 0.25],
          [x + s, y - s * 0.6],
          [x + s * 0.9, y - s * 0.05],
          [x + s * 0.2, y],
        ])}
        fill="#2e1c10"
      />
    </g>
  )
}

export function Surface() {
  const rand = seeded(7)
  const HORIZON = 470
  const sky = ['#6e5866', '#8a6670', '#a97c74', '#c4917a', '#d6a37f', '#e0b385']

  const duneLayer = (base: number, amp: number, step: number, color: string) => {
    const ridge: Pt[] = []
    for (let x = -200, index = 0; x < W + step; x += step * (0.75 + rand() * 0.5), index++) {
      const crest = index % 2 === 1
      let dy = amp * rand() * 0.15
      if (crest) {
        dy = amp * (0.7 + rand() * 0.5)
      }
      ridge.push([x, base - dy])
    }
    const out: { p: Pt[]; fill: string }[] = [
      { p: [...ridge, [ridge[ridge.length - 1][0], H + 40], [ridge[0][0], H + 40]], fill: color },
    ]

    for (let index = 1; index < ridge.length - 1; index += 2) {
      const [leftPt, centerPt, rightPt] = [ridge[index - 1], ridge[index], ridge[index + 1]]
      const foot: Pt = [centerPt[0] + (rightPt[0] - centerPt[0]) * 0.35, base + amp * 0.9]
      out.push({ p: [leftPt, centerPt, foot], fill: shade(color, 1.07) })
      out.push({ p: [centerPt, rightPt, foot], fill: shade(color, 0.86) })
    }
    return out
  }
  const dunes = [
    ...duneLayer(450, 60, 260, '#d9ad82'),
    ...duneLayer(570, 80, 340, '#c58a52'),
    ...duneLayer(730, 90, 460, '#98582a'),
  ]

  const towers = [
    [70, 330, 38],
    [116, 290, 44],
    [168, 360, 30],
    [1250, 250, 40],
    [1296, 190, 46],
    [1350, 280, 34],
    [1392, 220, 42],
    [1442, 300, 32],
    [1484, 260, 38],
  ] as const

  return (
    <Frame align="xMidYMax">
      {sky.map((colorVal, index) => (
        <rect
          key={colorVal}
          y={(index * HORIZON) / sky.length}
          width={W}
          height={HORIZON / sky.length + 1}
          fill={colorVal}
        />
      ))}

      {[110, 70, 38].map((radius, index) => (
        <polygon
          key={radius}
          points={ngon(330, 400, radius, 12)}
          fill="#ffe6b8"
          opacity={0.18 + index * 0.22}
        />
      ))}

      {towers.map(([x, top, w]) => (
        <g key={x} opacity="0.72">
          <polygon
            points={pts([
              [x, HORIZON],
              [x, top + 12],
              [x + w * 0.6, top],
              [x + w * 0.6, HORIZON],
            ])}
            fill="#c79a7c"
          />
          <polygon
            points={pts([
              [x + w * 0.6, HORIZON],
              [x + w * 0.6, top],
              [x + w, top + 18],
              [x + w, HORIZON],
            ])}
            fill="#a87c66"
          />
        </g>
      ))}
      {dunes.map((t, index) => (
        <polygon key={index} points={pts(t.p)} fill={t.fill} stroke={t.fill} strokeWidth="0.6" />
      ))}
      <BunkerGate cx={820} cy={640} scale={0.82} />
      {[
        [540, 660, 34],
        [600, 760, 22],
        [1100, 680, 30],
        [1120, 770, 24],
        [690, 800, 16],
      ].map(([x, y, size], index) => (
        <Rock key={index} x={x} y={y} size={size} />
      ))}
    </Frame>
  )
}
