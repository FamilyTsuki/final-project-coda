import type { CatalogItem } from '../components/Comptoir'

type Props = {
  titleId: string
  item: CatalogItem
  index: number
  total: number
  onLike: (item: CatalogItem) => void
  onAddToCart: (item: CatalogItem) => void
}

function trendText(trend: number) {
  if (trend > 0) {
    return { icon: '▲', text: `hausse +${trend} %`, cls: 'up' }
  }
  if (trend < 0) {
    return { icon: '▼', text: `baisse ${trend} %`, cls: 'down' }
  }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

export function ProductDetailCard({ titleId, item, index, total, onLike, onAddToCart }: Props) {
  const trend = trendText(item.trend)
  let likeClass = 'detail__like'
  if (item.liked) {
    likeClass = 'detail__like is-liked'
  }

  return (
    <article className="detail" aria-labelledby={`${titleId}-nom`}>
      <p className="detail__rank">
        Objet {index + 1} <span aria-hidden="true">/</span>
        <span className="visually-hidden">sur</span> {total}
      </p>
      <h3 id={`${titleId}-nom`} className="detail__name">
        {item.name}
      </h3>
      {item.description && <p className="detail__desc">{item.description}</p>}
      <p className="detail__price">
        <data value={item.price}>{item.price.toLocaleString('fr-FR')} jetons</data>
        <span className={`detail__trend detail__trend--${trend.cls}`}>
          <span aria-hidden="true">{trend.icon}</span> {trend.text}
        </span>
      </p>
      <div className="detail__actions">
        <button
          type="button"
          className={likeClass}
          aria-pressed={Boolean(item.liked)}
          aria-label={`Liker ${item.name} (${item.likes} likes)`}
          onClick={() => onLike(item)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
          </svg>
          <span aria-hidden="true">{item.likes}</span>
        </button>
        <button
          type="button"
          className="detail__add"
          aria-label={`Ajouter ${item.name} au panier, ${item.price} jetons`}
          onClick={() => onAddToCart(item)}
        >
          + Panier
        </button>
      </div>
    </article>
  )
}
