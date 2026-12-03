import type { CartLine } from '../../types/shop'
import { formatTokens } from '../../utils/format'
import { PriceTrend } from '../ui/PriceTrend'
import { QuantityStepper } from '../ui/QuantityStepper'
import { ProductThumb } from './ProductThumb'
import '../../assets/css/shop.css'

type CartLineItemProps = {
  line: CartLine
  pending: boolean
  onQuantityChange: (line: CartLine, quantity: number) => void
  onRemove: (line: CartLine) => void
}

export function CartLineItem({ line, pending, onQuantityChange, onRemove }: CartLineItemProps) {
  return (
    <li className="cart-line">
      <ProductThumb className="cart-line__thumb" />
      <div className="cart-line__info">
        <h3 className="cart-line__name">{line.nom}</h3>
        <p className="cart-line__unit">
          <span>{formatTokens(line.prix)} / unité</span>
          <PriceTrend value={line.tendance} />
        </p>
        <div className="cart-line__controls">
          <QuantityStepper
            value={line.quantite}
            max={line.stock}
            label={line.nom}
            disabled={pending}
            onChange={(quantity) => onQuantityChange(line, quantity)}
          />
          <button
            type="button"
            className="btn btn--link"
            onClick={() => onRemove(line)}
            disabled={pending}
            aria-label={`Retirer ${line.nom} du panier`}
          >
            Retirer
          </button>
        </div>
      </div>
      <p className="cart-line__total">
        <span className="visually-hidden">Total de la ligne : </span>
        {formatTokens(line.prix * line.quantite)}
      </p>
    </li>
  )
}
