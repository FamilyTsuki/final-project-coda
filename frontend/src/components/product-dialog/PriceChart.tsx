import type { PriceHistoryEntry } from '../../types/shop'
import { formatNumber } from '../../utils/format'
import { chronologicalPrices } from './priceHistoryUtils'

const CHART_WIDTH = 480
const CHART_HEIGHT = 160
const CHART_PADDING = 12

function chartPoints(prices: number[]) {
  let lowest = prices[0]
  let highest = prices[0]
  for (const price of prices) {
    if (price < lowest) {
      lowest = price
    }
    if (price > highest) {
      highest = price
    }
  }
  let range = highest - lowest
  if (range === 0) {
    range = 1
  }
  const innerWidth = CHART_WIDTH - CHART_PADDING * 2
  const innerHeight = CHART_HEIGHT - CHART_PADDING * 2
  const step = innerWidth / (prices.length - 1)
  return prices
    .map((price, index) => {
      const x = CHART_PADDING + index * step
      const y = CHART_PADDING + (1 - (price - lowest) / range) * innerHeight
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function PriceChart({ entries }: { entries: PriceHistoryEntry[] }) {
  const prices = chronologicalPrices(entries)
  if (prices.length < 2) {
    return null
  }
  const first = formatNumber(prices[0])
  const last = formatNumber(prices[prices.length - 1])
  const summary = `Courbe des prix : de ${first} à ${last} jetons sur ${entries.length} changements.`
  return (
    <svg
      className="product-dialog__chart"
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      role="img"
      aria-label={summary}
      preserveAspectRatio="none"
    >
      <polyline points={chartPoints(prices)} className="product-dialog__chart-line" />
    </svg>
  )
}
