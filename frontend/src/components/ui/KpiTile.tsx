import type { ReactNode } from 'react'
import '../../assets/css/ui.css'

type KpiTileProps = {
  label: string
  value: ReactNode
  hint?: ReactNode
}

export function KpiTile({ label, value, hint }: KpiTileProps) {
  return (
    <article className="panel kpi">
      <h2 className="kpi__label">{label}</h2>
      <p className="kpi__value">{value}</p>
      {hint && <p className="kpi__hint">{hint}</p>}
    </article>
  )
}
