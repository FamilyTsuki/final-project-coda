type GearIconProps = {
  className?: string
  teeth?: number
}

function gearPath(teeth: number): string {
  const outer = 48
  const inner = 38
  const step = (Math.PI * 2) / teeth
  const points: string[] = []
  for (let index = 0; index < teeth; index += 1) {
    const angle = index * step
    const corners = [
      [inner, angle - step * 0.32],
      [outer, angle - step * 0.18],
      [outer, angle + step * 0.18],
      [inner, angle + step * 0.32],
    ]
    for (const [radius, theta] of corners) {
      points.push(`${(50 + radius * Math.cos(theta)).toFixed(2)},${(50 + radius * Math.sin(theta)).toFixed(2)}`)
    }
  }
  return `M${points.join('L')}Z`
}

export function GearIcon({ className, teeth = 10 }: GearIconProps) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={gearPath(teeth)} fill="currentColor" />
      <circle cx="50" cy="50" r="15" fill="var(--bg)" />
    </svg>
  )
}
