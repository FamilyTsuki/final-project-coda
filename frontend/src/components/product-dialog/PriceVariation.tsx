import type { PriceHistoryEntry } from '../../types/shop'
import { variationPercent } from './priceHistoryUtils'

export function PriceVariation({ oldPrice, newPrice }: { oldPrice: number; newPrice: number }) {
  const percent = variationPercent(oldPrice, newPrice)
  const formatted = Math.abs(percent).toLocaleString('fr-FR', { maximumFractionDigits: 1 })
  if (percent > 0) {
    return <span className="comptoir__trend--up percent">+{formatted} %</span>
  }
  if (percent < 0) {
    return <span className="comptoir__trend--down percent">−{formatted} %</span>
  }
  return <span className="comptoir__trend--flat percent">0 %</span>
}

export function TotalVariation({ entries }: { entries: PriceHistoryEntry[] }) {
  const oldest = entries[entries.length - 1]
  const newest = entries[0]
  return (
    <p className="product-dialog__total">
      Variation sur la période :{' '}
      <PriceVariation oldPrice={oldest.ancien_prix} newPrice={newest.nouveau_prix} />
    </p>
  )
}
