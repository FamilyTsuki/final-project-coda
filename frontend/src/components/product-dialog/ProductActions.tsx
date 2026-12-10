import likeIcon from '../../assets/images/like-steampunk.png'
import type { CatalogItem } from '../Comptoir'

interface ProductActionsProps {
  item: CatalogItem
  onAddToCart?: (item: CatalogItem) => void
  onLike?: (item: CatalogItem) => void
}

export function ProductActions({ item, onAddToCart, onLike }: ProductActionsProps) {
  let likeLabel = `Liker ${item.name} (${item.likes} likes)`
  let likeClass = 'comptoir__like'
  if (item.liked) {
    likeLabel = `Retirer votre like de ${item.name} (${item.likes} likes)`
    likeClass = 'comptoir__like comptoir__like--on'
  }

  return (
    <div className="comptoir__actions">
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
