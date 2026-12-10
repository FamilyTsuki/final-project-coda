import { Link } from 'react-router'
import type { InventoryItem } from '../../types/shop'
import { formatTokens } from '../../utils/format'
import { QuantityStepper } from '../ui/QuantityStepper'
import { StatusMessage } from '../ui/StatusMessage'
import { TextWithPercents } from '../ui/Percent'
import { ProductThumb } from './ProductThumb'
import '../../assets/css/shop.css'

type TradeSelectorProps = {
  items: readonly InventoryItem[]
  quantities: Record<number, number>
  onQuantityChange: (productId: number, quantity: number) => void
}

type TradeSummaryProps = {
  total: number
  tradedValue: number
}

function remainingToPay(total: number, tradedValue: number): number {
  if (tradedValue >= total) {
    return 0
  }
  return total - tradedValue
}

export function TradeSummary({ total, tradedValue }: TradeSummaryProps) {
  const remaining = remainingToPay(total, tradedValue)
  let hint = 'Ajoutez des objets jusqu’à couvrir le total.'
  if (remaining === 0) {
    hint = 'Le dépôt couvre la commande. Le surplus n’est pas rendu.'
  }

  return (
    <div className="trade-summary" aria-live="polite">
      <p className="trade-summary__title">Dépôt</p>
      <dl className="order-summary__rows">
        <div className="order-summary__row">
          <dt>Valeur de vos objets</dt>
          <dd>{formatTokens(tradedValue)}</dd>
        </div>
        <div className="order-summary__row">
          <dt>Total de la commande</dt>
          <dd>{formatTokens(total)}</dd>
        </div>
        <div className="order-summary__row order-summary__row--total">
          <dt>Reste à payer</dt>
          <dd>{formatTokens(remaining)}</dd>
        </div>
      </dl>
      <p className="order-summary__note">{hint}</p>
    </div>
  )
}

export function TradeSelector({ items, quantities, onQuantityChange }: TradeSelectorProps) {
  if (items.length === 0) {
    return (
      <StatusMessage tone="info">
        Votre coffre est vide : achetez d’abord des objets au{' '}
        <Link to="/#comptoir" className="text-link">
          Comptoir
        </Link>{' '}
        pour pouvoir troquer.
      </StatusMessage>
    )
  }

  return (
    <section className="trade-selector" aria-labelledby="trade-selector-title">
      <h3 className="field__label" id="trade-selector-title">
        Objets de votre coffre à déposer
      </h3>
      <div
        className="scroll-panel"
        role="region"
        aria-labelledby="trade-selector-title"
        tabIndex={0}
      >
        <ul className="cart-lines">
          {items.map((item) => {
            const quantity = quantities[item.produit_id] ?? 0
            return (
              <li key={item.produit_id} className="cart-line">
                <ProductThumb productId={item.produit_id} className="cart-line__thumb" />
                <div className="cart-line__info">
                  <h4 className="cart-line__name">
                    <TextWithPercents text={item.produit.nom} />
                  </h4>
                  <p className="cart-line__unit">
                    <span>{formatTokens(item.produit.prix)} / unité</span>
                    <span>Vous en possédez {item.quantite}</span>
                  </p>
                  <div className="cart-line__controls">
                    <QuantityStepper
                      value={quantity}
                      min={0}
                      max={item.quantite}
                      label={item.produit.nom}
                      onChange={(next) => onQuantityChange(item.produit_id, next)}
                    />
                    {quantity > 0 && (
                      <button
                        type="button"
                        className="btn btn--link"
                        onClick={() => onQuantityChange(item.produit_id, 0)}
                        aria-label={`Ne plus déposer ${item.produit.nom}`}
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                </div>
                <p className="cart-line__total">
                  <span className="visually-hidden">Valeur déposée : </span>
                  {formatTokens(item.produit.prix * quantity)}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
