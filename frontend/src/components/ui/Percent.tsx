import type { ReactNode } from 'react'
import '../../assets/css/ui.css'

const PERCENT_PATTERN = /([+−-]?\d+(?:[.,]\d+)?\s?%)/

export function Percent({ children }: { children: ReactNode }) {
  return <span className="percent">{children}</span>
}

export function TextWithPercents({ text }: { text: string }) {
  const parts = text.split(PERCENT_PATTERN)
  return parts.map((part, index) => {
    if (index % 2 === 1) {
      return <Percent key={index}>{part}</Percent>
    }
    return part
  })
}
