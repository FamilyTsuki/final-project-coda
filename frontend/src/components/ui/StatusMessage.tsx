import { useEffect, useRef, type ReactNode } from 'react'
import { announce } from '../../utils/announce'
import '../../assets/css/ui.css'

type StatusTone = 'info' | 'error' | 'success' | 'warning'

type StatusMessageProps = {
  tone?: StatusTone
  children: ReactNode
  action?: ReactNode
}

export function StatusMessage({ tone = 'info', children, action }: StatusMessageProps) {
  const messageRef = useRef<HTMLSpanElement>(null)
  const lastAnnouncedRef = useRef('')
  const isUrgent = tone === 'error'

  useEffect(() => {
    if (isUrgent) {
      return
    }
    const text = messageRef.current?.textContent ?? ''
    if (text === lastAnnouncedRef.current) {
      return
    }
    lastAnnouncedRef.current = text
    announce(text)
  })

  let role: 'alert' | undefined
  if (isUrgent) {
    role = 'alert'
  }

  return (
    <p className={`status status--${tone}`} role={role}>
      <span ref={messageRef}>{children}</span>
      {action}
    </p>
  )
}
