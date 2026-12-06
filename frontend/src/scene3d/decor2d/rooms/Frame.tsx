import type { ReactNode } from 'react'
import { H, W } from '../geometry'

export function Frame({ children, align = 'xMidYMid' }: { children: ReactNode; align?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio={`${align} slice`}>
      {children}
    </svg>
  )
}
