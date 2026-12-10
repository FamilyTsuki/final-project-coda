import type { PriceHistoryEntry } from '../../types/shop'
import { formatNumber, formatShortDateTime } from '../../utils/format'
import { PriceVariation } from './PriceVariation'

export function PriceHistoryTable({ entries }: { entries: PriceHistoryEntry[] }) {
  return (
    <div
      className="product-dialog__table-scroll"
      tabIndex={0}
      role="region"
      aria-label="Historique détaillé des prix"
    >
      <table className="product-dialog__table">
        <caption className="comptoir__sr">Derniers changements de prix</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Ancien prix</th>
            <th scope="col">Nouveau prix</th>
            <th scope="col">Variation</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td>{formatShortDateTime(entry.date_changement)}</td>
              <td>{formatNumber(entry.ancien_prix)}</td>
              <td>{formatNumber(entry.nouveau_prix)}</td>
              <td>
                <PriceVariation oldPrice={entry.ancien_prix} newPrice={entry.nouveau_prix} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
