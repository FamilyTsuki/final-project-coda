import '../../assets/css/ui.css'
import { Percent } from './Percent'

export function PriceTrend({ value, verbose = false }: { value: number | undefined; verbose?: boolean }) {
  const trend = value ?? 0
  if (trend === 0) {
    return <span className="trend trend--flat">= stable</span>
  }
  const direction = trend > 0 ? 'up' : 'down'
  const word = trend > 0 ? 'hausse' : 'baisse'
  const sign = trend > 0 ? '+' : '−'
  return (
    <span className={`trend trend--${direction}`}>
      <span className="trend__arrow" aria-hidden="true" />
      <span className="visually-hidden">{word} de </span>
      {verbose && <span aria-hidden="true">{word} </span>}
      <Percent>
        {sign}
        {Math.abs(trend)} %
      </Percent>
    </span>
  )
}
