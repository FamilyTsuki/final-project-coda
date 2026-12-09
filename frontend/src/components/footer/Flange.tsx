export function Flange({
  x,
  y,
  width,
  height,
  fill,
}: {
  x: number
  y: number
  width: number
  height: number
  fill: string
}) {
  const middle = x + width / 2
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx="1"
        fill={fill}
        stroke="#2e1e13"
        strokeWidth="1"
      />
      <line
        x1={middle}
        y1={y + 2}
        x2={middle}
        y2={y + height - 2}
        stroke="#2e1e13"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="1.5 3.5"
      />
    </g>
  )
}
