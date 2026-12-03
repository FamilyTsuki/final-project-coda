import '../assets/css/Comptoir.css'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number
  stock: number
  trend: number
  image?: string
}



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

export function Comptoir({ items = [], onAddToCart }: ComptoirProps) {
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
                <button type="button" className="comptoir__like">
                  <span aria-hidden="true">👍</span>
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