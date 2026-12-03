import { useId, type ReactNode } from 'react'
import '../../assets/css/ui.css'

type CopperPanelProps = {
  title?: string
  as?: 'section' | 'aside' | 'div' | 'article' | 'nav'
  className?: string
  actions?: ReactNode
  children: ReactNode
}

export function CopperPanel({ title, as: Tag = 'section', className, actions, children }: CopperPanelProps) {
  const titleId = useId()
  return (
    <Tag className={['panel', className].filter(Boolean).join(' ')} aria-labelledby={title ? titleId : undefined}>
      {title && (
        <div className="panel__heading">
          <h2 className="panel__title" id={titleId}>
            {title}
          </h2>
          {actions}
        </div>
      )}
      {children}
    </Tag>
  )
}
