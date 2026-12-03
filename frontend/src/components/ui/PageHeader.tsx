import type { ReactNode } from 'react'
import '../../assets/css/ui.css'

type PageHeaderProps = {
  kicker: string
  title: string
  titleId?: string
  children?: ReactNode
}

export function PageHeader({ kicker, title, titleId, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div>
        <p className="page-header__kicker">{kicker}</p>
        <h1 className="page-header__title" id={titleId}>
          {title}
        </h1>
      </div>
      {children}
    </header>
  )
}
