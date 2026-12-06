import { ngon, pts, shade } from './geometry'

const BACK_BOTTOM = 700

export function Door({
  x,
  width = 150,
  height = 240,
}: {
  x: number
  width?: number
  height?: number
}) {
  const top = BACK_BOTTOM - height
  return (
    <g>
      <rect x={x} y={top} width={width} height={height} fill="#8a4a1c" />
      <rect x={x} y={top} width={10} height={height} fill="#b8733a" />
      <rect x={x + 16} y={top + 16} width={width - 32} height={height - 16} fill="#1a0b04" />
      <polygon points={ngon(x + width / 2, top + 70, 26, 10)} fill="#c98a3a" />
      <polygon points={ngon(x + width / 2, top + 70, 19, 10)} fill="#e8c890" />
      <polygon
        points={ngon(x + width / 2, top + 140, 18, 10)}
        fill="none"
        stroke="#a8641e"
        strokeWidth="5"
      />
    </g>
  )
}

export function Crate({ x, y, size = 70 }: { x: number; y: number; size?: number }) {
  const depth = size * 0.25
  return (
    <g>
      <polygon
        points={pts([
          [x, y - size],
          [x + depth, y - size - depth],
          [x + size + depth, y - size - depth],
          [x + size, y - size],
        ])}
        fill="#a0632c"
      />
      <polygon
        points={pts([
          [x + size, y - size],
          [x + size + depth, y - size - depth],
          [x + size + depth, y - depth],
          [x + size, y],
        ])}
        fill="#5a3214"
      />
      <rect x={x} y={y - size} width={size} height={size} fill="#7a4a1e" />
      <line x1={x} y1={y - size} x2={x + size} y2={y} stroke="#4a2a10" strokeWidth="3" />
      <rect
        x={x}
        y={y - size}
        width={size}
        height={size}
        fill="none"
        stroke="#4a2a10"
        strokeWidth="3"
      />
    </g>
  )
}

export function Screens({
  x,
  y,
  count = 3,
  color = '#9ee6e0',
  width = 44,
}: {
  x: number
  y: number
  count?: number
  color?: string
  width?: number
}) {
  return (
    <g>
      {Array.from({ length: count }, (_, screenIndex) => (
        <g key={screenIndex}>
          <rect
            x={x + screenIndex * (width + 10)}
            y={y}
            width={width}
            height={width * 0.7}
            fill="#120a05"
          />
          <rect
            x={x + screenIndex * (width + 10) + 4}
            y={y + 4}
            width={width - 8}
            height={width * 0.7 - 8}
            fill={color}
            className="decor2d__screen"
          />
        </g>
      ))}
    </g>
  )
}

export function Block({
  x,
  y,
  width,
  height,
  color,
  depth = 14,
}: {
  x: number
  y: number
  width: number
  height: number
  color: string
  depth?: number
}) {
  return (
    <g>
      <polygon
        points={pts([
          [x, y],
          [x + depth, y - depth],
          [x + width + depth, y - depth],
          [x + width, y],
        ])}
        fill={shade(color, 1.35)}
      />
      <rect x={x} y={y} width={width} height={height} fill={color} />
      <rect x={x} y={y} width={width * 0.35} height={height} fill={shade(color, 1.12)} />
    </g>
  )
}
