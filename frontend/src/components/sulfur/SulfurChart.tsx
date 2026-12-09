import type { SulfurReading } from '../../types/colony'
import { SULFUR_THRESHOLD } from '../../utils/sulfur'
import '../../assets/css/colony.css'
import { Percent } from '../ui/Percent'

const WIDTH = 720
const HEIGHT = 260
const PADDING = { top: 12, right: 12, bottom: 28, left: 44 }
const Y_TICKS = [0, 25, 50, 75, 100] as const
const X_TICKS = [
  { minutes: 60, label: '-60 min' },
  { minutes: 45, label: '-45' },
  { minutes: 30, label: '-30' },
  { minutes: 15, label: '-15' },
  { minutes: 0, label: 'maintenant' },
] as const

type SulfurChartProps = {
  readings: readonly SulfurReading[]
  windowMinutes: number
  now: number
  summary: string
}

export function SulfurChart({ readings, windowMinutes, now, summary }: SulfurChartProps) {
  const innerWidth = WIDTH - PADDING.left - PADDING.right
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
  const windowMs = windowMinutes * 60000
  const x = (time: number) => PADDING.left + ((time - (now - windowMs)) / windowMs) * innerWidth
  const y = (value: number) => PADDING.top + (1 - Math.min(Math.max(value, 0), 100) / 100) * innerHeight

  const points = readings
    .map((reading) => ({ time: new Date(reading.date).getTime(), value: reading.taux }))
    .filter((point) => point.time >= now - windowMs)
    .sort((a, b) => a.time - b.time)

  const line = points.map((point) => `${x(point.time).toFixed(1)},${y(point.value).toFixed(1)}`).join(' ')
  const baseline = y(0)
  const area =
    points.length > 1
      ? `M${x(points[0].time).toFixed(1)},${baseline} L${line.replaceAll(' ', ' L')} L${x(points[points.length - 1].time).toFixed(1)},${baseline} Z`
      : ''

  return (
    <figure className="sulfur-chart">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary} preserveAspectRatio="none">
        <defs>
          <linearGradient id="sulfur-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--brass)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--brass)" stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {Y_TICKS.map((tick) => (
          <g key={tick}>
            <line x1={PADDING.left} x2={WIDTH - PADDING.right} y1={y(tick)} y2={y(tick)} className="sulfur-chart__grid" />
            <text x={PADDING.left - 8} y={y(tick) + 4} className="sulfur-chart__label percent" textAnchor="end">
              {tick} %
            </text>
          </g>
        ))}
        {X_TICKS.map((tick) => (
          <text
            key={tick.minutes}
            x={x(now - tick.minutes * 60000)}
            y={HEIGHT - 8}
            className="sulfur-chart__label"
            textAnchor={tick.minutes === 0 ? 'end' : tick.minutes === 60 ? 'start' : 'middle'}
          >
            {tick.label}
          </text>
        ))}
        {area && <path d={area} fill="url(#sulfur-area)" />}
        {points.length > 1 && <polyline points={line} className="sulfur-chart__line" />}
        <line
          x1={PADDING.left}
          x2={WIDTH - PADDING.right}
          y1={y(SULFUR_THRESHOLD)}
          y2={y(SULFUR_THRESHOLD)}
          className="sulfur-chart__threshold"
        />
      </svg>
      <figcaption className="sulfur-chart__caption">
        <span className="sulfur-chart__threshold-key" aria-hidden="true" /> Seuil d’alerte rouge · <Percent>{SULFUR_THRESHOLD} %</Percent>
      </figcaption>
    </figure>
  )
}
