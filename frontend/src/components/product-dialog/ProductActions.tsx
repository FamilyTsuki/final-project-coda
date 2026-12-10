import likeIcon from '../../assets/images/like-steampunk.png'
import { formatNumber } from '../../utils/format'
import type { CatalogItem } from '../Comptoir'

interface ProductActionsProps {
  item: CatalogItem
  onAddToCart?: (item: CatalogItem) => void
  onLike?: (item: CatalogItem) => void
}

function getStockDisplay(stock: number) {
  if (stock <= 0) {
    return { cls: 'out', label: 'Rupture de stock', ariaLabel: 'Rupture de stock' }
  }
  const formatted = `${formatNumber(stock)} en stock`
  if (stock <= 5) {
    return { cls: 'low', label: formatted, ariaLabel: `Stock faible : ${formatted}` }
  }
  return { cls: 'ok', label: formatted, ariaLabel: formatted }
}

export function ProductActions({ item, onAddToCart, onLike }: ProductActionsProps) {
  let likeLabel = `Liker ${item.name} (${item.likes} likes)`
  let likeClass = 'comptoir__like'
  if (item.liked) {
    likeLabel = `Retirer votre like de ${item.name} (${item.likes} likes)`
    likeClass = 'comptoir__like comptoir__like--on'
  }
  const stockInfo = getStockDisplay(item.stock)

  return (
    <div className="comptoir__actions product-dialog__actions">
      <button
        type="button"
        className={likeClass}
        onClick={() => onLike?.(item)}
        aria-pressed={Boolean(item.liked)}
        aria-label={likeLabel}
      >
        <img src={likeIcon} alt="" aria-hidden="true" className="comptoir__like-icon" />
        <span className="comptoir__like-count">{item.likes}</span>
      </button>
      <span
        className={`product-dialog__stock product-dialog__stock--${stockInfo.cls}`}
        aria-label={stockInfo.ariaLabel}
      >
        <span className="product-dialog__stock-dot" aria-hidden="true" />
        <span>{stockInfo.label}</span>
      </span>
      <button
        type="button"
        className="comptoir__cart"
        onClick={() => onAddToCart?.(item)}
        aria-label={`Ajouter ${item.name} au panier`}
      >
        + Panier
      </button>
    </div>
  )
}
