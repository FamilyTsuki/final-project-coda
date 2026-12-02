import { useState } from 'react'
import '../assets/css/Comptoir.css'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number 
  trend: number 
  likes: number
  image?: string 
}

interface ComptoirProps {
  items?: CatalogItem[]
  onAddToCart?: (item: CatalogItem) => void
}

function trendLabel(trend: number) {
  if (trend > 0) return { icon: '▲', text: `hausse +${trend} %`, cls: 'up' }
  if (trend < 0) return { icon: '▼', text: `baisse ${trend} %`, cls: 'down' }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

export function Comptoir({ items = ITEMS, onAddToCart }: ComptoirProps) {
  // Likes gardés à l'écran seulement (pas encore enregistrés en BDD)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())

  const toggleLike = (id: number) => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="comptoir">
      {/*
        ZONE DÉCOR
      */}
      <div className="comptoir__decor" aria-hidden="true" />

      <h2 className="comptoir__title">LE COMPTOIR</h2>

      {/* Une carte par produit */}
      <ul className="comptoir__grid">
        {items.map((item) => {
          const liked = likedIds.has(item.id)
          const trend = trendLabel(item.trend)
          return (
            <li key={item.id} className="comptoir__card">
              {item.image && (
                <img className="comptoir__image" src={item.image} alt="" />
              )}

              <h3 className="comptoir__name">{item.name}</h3>
              {item.description && (
                <p className="comptoir__description">{item.description}</p>
              )}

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
                  className={`comptoir__like`}
                >
                  <span aria-hidden="true">👍</span>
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
