import { useFetcher } from 'react-router'
import type { PanierActionResult } from '../../routes/panierAction'
import type { CartLine } from '../../types/shop'
import { formatTokens } from '../../utils/format'
import { PriceTrend } from '../ui/PriceTrend'
import { QuantityStepper } from '../ui/QuantityStepper'
import { ProductThumb } from './ProductThumb'
import '../../assets/css/shop.css'
import { TextWithPercents } from '../ui/Percent'

export function CartLineItem({ line }: { line: CartLine }) {
  // Un fetcher par ligne : chaque article a son propre état d'attente et d'erreur
  const fetcher = useFetcher<PanierActionResult>()
  const pending = fetcher.state !== 'idle'
  const { stock } = line
  const shortage = stock !== undefined && line.quantite > stock

  const submit = (fields: Record<string, string | number>) =>
    void fetcher.submit({ produit_id: line.produit_id, ...fields }, { method: 'post' })

  return (
    <li className="cart-line">
      <ProductThumb productId={line.produit_id} className="cart-line__thumb" />
      <div className="cart-line__info">
        <h3 className="cart-line__name">
          <TextWithPercents text={line.nom} />
        </h3>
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
            onChange={(quantity) =>
              // Si le stock a baissé, on redescend directement à ce qui est disponible
              submit({ intent: 'quantity', quantite: stock ? Math.min(quantity, stock) : quantity })
            }
          />
          <button
            type="button"
            className="btn btn--link"
            onClick={() => submit({ intent: 'remove' })}
            disabled={pending}
            aria-label={`Retirer ${line.nom} du panier`}
          >
            Retirer
          </button>
        </div>
        {shortage && (
          <p className="field__error">
            {stock > 0 ? `Plus que ${stock} en stock.` : 'Rupture de stock.'}
          </p>
        )}
        {fetcher.data?.error && (
          <p className="field__error" role="alert">
            {fetcher.data.error}
          </p>
        )}
      </div>
      <p className="cart-line__total">
        <span className="visually-hidden">Total de la ligne : </span>
        {formatTokens(line.prix * line.quantite)}
      </p>
    </li>
  )
}
