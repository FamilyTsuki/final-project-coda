import { Walkway } from './Walkway'

export function Landing({ y, ladderLength }: { y: number; ladderLength: number }) {
  return (
    <g>
      <Walkway y={y - 46} />
      <path
        d={`M118 ${y + 20} V${y + ladderLength} M150 ${y + 20} V${y + ladderLength}`}
        stroke="#9a5e2e"
        strokeWidth={4}
      />
      <line
        x1={134}
        y1={y + 30}
        x2={134}
        y2={y + ladderLength}
        stroke="#9a5e2e"
        strokeWidth={32}
        strokeDasharray="3 22"
      />
    </g>
  )
}
