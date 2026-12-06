import type { ReactNode } from 'react'
import { CopperPanel } from '../ui/CopperPanel'
import { formatTokens } from '../../utils/format'
import type { Totals } from '../../utils/cart'
import '../../assets/css/shop.css'

type OrderSummaryProps = {
  totals: Totals
  discountLabel?: string | null
  children?: ReactNode
  footer?: ReactNode
}

export function OrderSummary({ totals, discountLabel, children, footer }: OrderSummaryProps) {
  return (
    <CopperPanel title="Récapitulatif" as="section" className="order-summary">
      <dl className="order-summary__rows">
        <div className="order-summary__row">
          <dt>Sous-total</dt>
          <dd>{formatTokens(totals.sousTotal)}</dd>
        </div>
      </dl>
      {children}
      <dl className="order-summary__rows">
        {totals.remise > 0 && (
          <div className="order-summary__row order-summary__row--discount">
            <dt>Remise{discountLabel ? ` ${discountLabel}` : ''}</dt>
            <dd>− {formatTokens(totals.remise)}</dd>
          </div>
        )}
        <div className="order-summary__row">
          <dt>Coursier à vapeur</dt>
          <dd>{formatTokens(totals.frais)}</dd>
        </div>
        <div className="order-summary__row order-summary__row--total">
          <dt>Total</dt>
          <dd>{formatTokens(totals.total)}</dd>
        </div>
      </dl>
      {footer}
    </CopperPanel>
  )
}
