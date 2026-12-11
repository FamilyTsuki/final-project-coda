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
    return { cls: 'out', label: 'Rupture de stock', hiddenPrefix: '' }
  }
  const formatted = `${formatNumber(stock)} en stock`
  if (stock <= 5) {
    return { cls: 'low', label: formatted, hiddenPrefix: 'Stock faible : ' }
  }
  return { cls: 'ok', label: formatted, hiddenPrefix: '' }
}

export function ProductActions({ item, onAddToCart, onLike }: ProductActionsProps) {
  let likeClass = 'comptoir__like'
  if (item.liked) {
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
      >
        <img src={likeIcon} alt="" className="comptoir__like-icon" />
        <span className="visually-hidden">Liker {item.name}, </span>
        <span className="comptoir__like-count">{item.likes}</span>
        <span className="visually-hidden"> likes</span>
      </button>
      <span className={`product-dialog__stock product-dialog__stock--${stockInfo.cls}`}>
        <span className="product-dialog__stock-dot" aria-hidden="true" />
        {stockInfo.hiddenPrefix && (
          <span className="visually-hidden">{stockInfo.hiddenPrefix}</span>
        )}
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
