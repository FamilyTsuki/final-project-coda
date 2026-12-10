import { PriceChart } from './PriceChart'
import { PriceHistoryTable } from './PriceHistoryTable'
import { TotalVariation } from './PriceVariation'
import type { HistoryState } from './priceHistoryUtils'

function PriceHistoryPlaceholder() {
  return (
    <div aria-busy="true">
      <p className="comptoir__sr">Chargement de l’historique…</p>
      <div className="product-dialog__chart" />
      <p className="product-dialog__total">&nbsp;</p>
      <div className="product-dialog__table-scroll product-dialog__table-scroll--placeholder" />
    </div>
  )
}

function PriceHistoryContent({ history }: { history: HistoryState }) {
  if (history.status === 'loading') {
    return <PriceHistoryPlaceholder />
  }
  if (history.status === 'error') {
    return <p role="alert">Historique indisponible pour le moment.</p>
  }
  if (history.entries.length === 0) {
    return <p className="product-dialog__muted">Aucun changement de prix enregistré.</p>
  }
  return (
    <>
      <PriceChart entries={history.entries} />
      <TotalVariation entries={history.entries} />
      <PriceHistoryTable entries={history.entries} />
    </>
  )
}

export function PriceHistory({ history }: { history: HistoryState }) {
  return (
    <section className="product-dialog__history" aria-labelledby="product-dialog-history">
      <h3 id="product-dialog-history" className="product-dialog__history-title">
        Historique des prix
      </h3>
      <PriceHistoryContent history={history} />
    </section>
  )
}
