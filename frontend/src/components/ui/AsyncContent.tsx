import type { ReactNode } from 'react'
import { GearSpinner } from './GearSpinner'
import { StatusMessage } from './StatusMessage'
import { Button } from './Button'

type AsyncContentProps<T> = {
  data: T | null
  loading: boolean
  error: string | null
  onRetry?: () => void
  loadingLabel?: string
  isEmpty?: (data: T) => boolean
  empty?: ReactNode
  className?: string
  children: (data: T) => ReactNode
}

function AsyncBody<T>({
  data,
  loading,
  error,
  onRetry,
  loadingLabel,
  isEmpty,
  empty,
  children,
}: AsyncContentProps<T>) {
  if (error) {
    return (
      <StatusMessage
        tone="error"
        action={
          onRetry && (
            <Button variant="ghost" size="sm" onClick={onRetry}>
              Réessayer
            </Button>
          )
        }
      >
        {error}
      </StatusMessage>
    )
  }
  if (loading && data === null) {
    return <GearSpinner label={loadingLabel} />
  }
  if (data === null) {
    return null
  }
  if (isEmpty?.(data)) {
    return <p className="empty-state">{empty ?? 'Aucun élément à afficher.'}</p>
  }
  return <>{children(data)}</>
}

export function AsyncContent<T>(props: AsyncContentProps<T>) {
  let className = 'async-content'
  if (props.className) {
    className = `async-content ${props.className}`
  }
  return (
    <div className={className} aria-busy={props.loading}>
      <AsyncBody {...props} />
    </div>
  )
}
