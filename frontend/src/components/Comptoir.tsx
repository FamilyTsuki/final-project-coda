import { useState } from 'react'
import '../assets/css/Comptoir.css'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number // en jetons
  stock: number
  trend: number // variation du prix en % (>0 hausse, <0 baisse, 0 stable)
  likes: number
  image?: string // affichée en haut de la carte si renseignée
}

// Données de test : utilisées seulement si aucune liste n'est passée en props
const ITEMS: CatalogItem[] = [
  {
    id: 1,
    name: 'Arbalète à poulies',
    description: 'Silencieuse, carreaux récupérables.',
    price: 120,
    stock: 5,
    trend: 4,
    likes: 150,
  },
  {
    id: 2,
    name: 'Masque filtrant',
    description: 'Filtre à charbon, tient la poussière à distance.',
    price: 45,
    stock: 8,
    trend: -2,
    likes: 87,
  },
  {
    id: 3,
    name: 'Boussole de dune',
    description: 'Aiguille aimantée, résiste au sable fin.',
    price: 80,
    stock: 3,
    trend: 0,
    likes: 64,
  },
]

interface ComptoirProps {
  items?: CatalogItem[]
  onAddToCart?: (item: CatalogItem) => Promise<void> | void
  getQuantityInCart?: (productId: number) => number
  busyProductId?: number | null
}

function trendLabel(trend: number) {
  if (trend > 0) return { icon: '▲', text: `hausse +${trend} %`, cls: 'up' }
  if (trend < 0) return { icon: '▼', text: `baisse ${trend} %`, cls: 'down' }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

export function Comptoir({
  items = ITEMS,
  onAddToCart,
  getQuantityInCart,
  busyProductId = null,
}: ComptoirProps) {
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
        ZONE DÉCOR : à remplir par la personne en charge des visuels
        (enseigne "LE COMPTOIR DES CENDRES", lampes, étagère...).
        Calque placé derrière la grille.
      */}
      <div className="comptoir__decor" aria-hidden="true" />

      <h2 className="comptoir__title">LE COMPTOIR</h2>

      {/* Une carte par produit */}
      <ul className="comptoir__grid">
        {items.map((item) => {
          const liked = likedIds.has(item.id)
          const trend = trendLabel(item.trend)
          const inCart = getQuantityInCart ? getQuantityInCart(item.id) : 0
          const outOfStock = item.stock <= 0
          const maxReached = !outOfStock && inCart >= item.stock
          const isCartBusy = busyProductId === item.id

          const stockText = outOfStock
            ? 'Rupture de stock'
            : inCart > 0
              ? `Stock : ${item.stock} (${inCart} dans le panier)`
              : `Stock : ${item.stock}`

          const cartLabel = outOfStock
            ? 'Rupture'
            : maxReached
              ? 'Stock max'
              : isCartBusy
                ? 'Ajout…'
                : '+ Panier'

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

              <p className="comptoir__stock">{stockText}</p>

              <div className="comptoir__actions">
                <button
                  type="button"
                  className={`comptoir__like${liked ? ' comptoir__like--on' : ''}`}
                  onClick={() => toggleLike(item.id)}
                  aria-pressed={liked}
                  aria-label={`J'aime ${item.name}`}
                >
                  <span aria-hidden="true">👍</span> {item.likes + (liked ? 1 : 0)}
                </button>
                <button
                  type="button"
                  className="comptoir__cart"
                  onClick={() => onAddToCart?.(item)}
                  disabled={outOfStock || maxReached || isCartBusy}
                  aria-label={
                    outOfStock
                      ? `${item.name} en rupture de stock`
                      : maxReached
                        ? `Stock maximum atteint pour ${item.name}`
                        : `Ajouter ${item.name} au panier`
                  }
                >
                  {cartLabel}
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
