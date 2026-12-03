import type { ReactNode } from 'react'
import '../../assets/css/ui.css'

export type BadgeTone = 'brass' | 'ok' | 'warn' | 'danger' | 'info' | 'copper' | 'muted'

export function Badge({ tone = 'brass', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={tone === 'brass' ? 'badge' : `badge badge--${tone}`}>{children}</span>
}
