import { SULFUR_THRESHOLD, SULFUR_WARNING, sulfurVerdict, sulfurZone } from '../../utils/sulfur'
import '../../assets/css/colony.css'
import { useEffect, useRef } from 'react'
import { sendLogBeacon } from '../../services/beaconLogger'

const RADIUS = 80
const CENTER = { x: 100, y: 100 }

function polar(percent: number, radius = RADIUS): { x: number; y: number } {
  const angle = Math.PI * (1 - percent / 100)
  return { x: CENTER.x + radius * Math.cos(angle), y: CENTER.y - radius * Math.sin(angle) }
}

function arc(from: number, to: number): string {
  const start = polar(from)
  const end = polar(to)
  return `M${start.x.toFixed(2)},${start.y.toFixed(2)} A${RADIUS},${RADIUS} 0 0 1 ${end.x.toFixed(2)},${end.y.toFixed(2)}`
}

export function SulfurGauge({ level }: { level: number | null }) {
  const value = level === null ? 0 : Math.min(Math.max(level, 0), 100)
  const needle = polar(value, RADIUS - 14)
  const zone = level === null ? 'unknown' : sulfurZone(level)
  let a11y: Record<string, string | number> = {
    role: 'img',
    'aria-label': 'Relevé actuel du taux de soufre : indisponible',
  }
  if (level !== null) {
    a11y = {
      role: 'meter',
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-valuenow': Math.round(value),
      'aria-valuetext': `${Math.round(value)} %, ${sulfurVerdict(value)}`,
      'aria-label': 'Relevé actuel du taux de soufre',
    }
  }
  const wasDangerRef = useRef(false)

  useEffect(() => {
    if (zone === 'danger' && !wasDangerRef.current) {
      wasDangerRef.current = true
      sendLogBeacon('journal', {
        message: `Alerte Rouge : pic de soufre à ${Math.round(value)} % détecté sur le moniteur !`,
      })
    } else if (zone !== 'danger') {
      wasDangerRef.current = false
    }
  }, [zone, value])
  return (
    <div className={`sulfur-gauge sulfur-gauge--${zone}`} {...a11y}>
      <svg viewBox="0 0 200 120" aria-hidden="true">
        <path d={arc(0, SULFUR_WARNING)} className="sulfur-gauge__zone sulfur-gauge__zone--ok" />
        <path
          d={arc(SULFUR_WARNING, SULFUR_THRESHOLD)}
          className="sulfur-gauge__zone sulfur-gauge__zone--warn"
        />
        <path
          d={arc(SULFUR_THRESHOLD, 100)}
          className="sulfur-gauge__zone sulfur-gauge__zone--danger"
        />
        <line
          x1={CENTER.x}
          y1={CENTER.y}
          x2={needle.x}
          y2={needle.y}
          className="sulfur-gauge__needle"
        />
        <circle cx={CENTER.x} cy={CENTER.y} r="7" className="sulfur-gauge__hub" />
      </svg>
      <p className="sulfur-gauge__value percent">{level === null ? '— %' : `${Math.round(value)} %`}</p>
      <p className="sulfur-gauge__verdict">
        {level === null ? 'Relevé indisponible' : sulfurVerdict(value)}
      </p>
    </div>
  )
}
