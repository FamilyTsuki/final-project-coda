import '../assets/css/Comptoir.css'
import likeIcon from '../assets/images/like-steampunk.png'
import { useMemo, useState } from 'react'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number
  trend: number
  likes: number
  liked?: boolean
  image?: string
}

interface ComptoirProps {
  items?: CatalogItem[]
  onAddToCart?: (item: CatalogItem) => void
  onLike?: (item: CatalogItem) => void
}

function trendLabel(trend: number) {
  if (trend > 0) {
    return { icon: '▲', text: `hausse +${trend} %`, cls: 'up' }
  }
  if (trend < 0) {
    return { icon: '▼', text: `baisse ${trend} %`, cls: 'down' }
  }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

type SortOption = 'default' | 'likes' | 'price-asc' | 'price-desc'

export function Comptoir({ items = [], onAddToCart, onLike }: ComptoirProps) {
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [sortMessage, setSortMessage] = useState('')

  const sortedItems = useMemo(() => {
    const copy = [...items]

    if (sortBy === 'price-asc') {
      return copy.sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'price-desc') {
      return copy.sort((a, b) => b.price - a.price)
    }
    if (sortBy === 'likes') {
      return copy.sort((a, b) => b.likes - a.likes)
    }
    return copy
  }, [items, sortBy])
  return (
    <div className="comptoir">
      {/*
        ZONE DÉCOR
      */}
      <div className="comptoir__decor" aria-hidden="true" />

      <h2 className="comptoir__title">LE COMPTOIR</h2>

      <div className="comptoir_toolbar">
        <label htmlFor="comptoir-sort" className="comptoir_sort-label">
          Trier par
        </label>
        <select
          id="comptoir-sort"
          className="comptoir__sort-select"
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value as SortOption)
            setSortMessage(`Produits triés : ${e.target.selectedOptions[0].text.toLowerCase()}`)
          }}
        >
          <option value="default">Par défaut</option>
          <option value="likes">Les plus likés</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
        </select>
        <p className="visually-hidden" role="status">
          {sortMessage}
        </p>
      </div>

      {/* Une carte par produit */}
      <ul className="comptoir__grid">
        {sortedItems.map((item) => {
          const trend = trendLabel(item.trend)
          return (
            <li key={item.id} className="comptoir__card">
              {item.image && <img className="comptoir__image" src={item.image} alt="" />}

              <h3 className="comptoir__name">{item.name}</h3>
              {item.description && <p className="comptoir__description">{item.description}</p>}

              <div className="comptoir__price-row">
                <span className="comptoir__price">
                  {item.price.toLocaleString('fr-FR')}{' '}
                  <span className="comptoir__unit">jetons</span>
                </span>
                <span className={`comptoir__trend comptoir__trend--${trend.cls}`}>
                  <span aria-hidden="true">{trend.icon}</span> {trend.text}
                </span>
              </div>

              <div className="comptoir__actions">
                <button
                  type="button"
                  className={`comptoir__like ${item.liked ? 'comptoir__like--on' : ''}`}
                  onClick={() => onLike?.(item)}
                  aria-pressed={Boolean(item.liked)}
                  aria-label={`Liker ${item.name} (${item.likes} likes)`}
                >
                  <span aria-hidden="true">
                    <img src={likeIcon} alt="" aria-hidden="true" className="comptoir__like-icon" />
                  </span>
                  {''}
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
            </li>
          )
        })}
      </ul>
    </div>
  )
}
