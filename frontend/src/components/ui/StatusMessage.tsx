import type { ReactNode } from 'react'
import '../../assets/css/ui.css'

type StatusTone = 'info' | 'error' | 'success' | 'warning'

type StatusMessageProps = {
  tone?: StatusTone
  children: ReactNode
  action?: ReactNode
}

export function StatusMessage({ tone = 'info', children, action }: StatusMessageProps) {
  const isUrgent = tone === 'error'
  return (
    <p className={`status status--${tone}`} role={isUrgent ? 'alert' : 'status'}>
      <span>{children}</span>
      {action}
    </p>
  )
}
