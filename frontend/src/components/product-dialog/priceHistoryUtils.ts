import type { PriceHistoryEntry } from '../../types/shop'

export type HistoryState = {
  status: 'loading' | 'ready' | 'error'
  entries: PriceHistoryEntry[]
}

export function variationPercent(oldPrice: number, newPrice: number) {
  if (oldPrice === 0) {
    return 0
  }
  return ((newPrice - oldPrice) / oldPrice) * 100
}

export function chronologicalPrices(entries: PriceHistoryEntry[]) {
  const ordered = [...entries].reverse()
  if (ordered.length === 0) {
    return []
  }
  const prices = [ordered[0].ancien_prix]
  for (const entry of ordered) {
    prices.push(entry.nouveau_prix)
  }
  return prices
}
