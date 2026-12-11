import '../assets/css/Comptoir.css'
import likeIcon from '../assets/images/like-steampunk.png'
import { useMemo, useState } from 'react'
import { PlateSelect, type PlateOption } from './ui/PlateSelect'
import { ProductDialog } from './product-dialog/ProductDialog'
import { Percent, TextWithPercents } from './ui/Percent'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number
  stock: number
  trend: 'up' | 'down' | 'stable'
  change: number
  likes: number
  liked?: boolean
  image?: string
}

interface ComptoirProps {
  items?: CatalogItem[]
  onAddToCart?: (item: CatalogItem) => void
  onLike?: (item: CatalogItem) => void
  onPriceChange?: (itemId: number, price: number) => void
}

function trendLabel(trend: CatalogItem['trend'], change: number) {
  const percent = Math.abs(change).toLocaleString('fr-FR', { maximumFractionDigits: 1 })
  if (trend === 'up') {
    return { icon: '▲', text: `+${percent} %`, cls: 'up' }
  }
  if (trend === 'down') {
    return { icon: '▼', text: `−${percent} %`, cls: 'down' }
  }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

const LOW_STOCK_THRESHOLD = 5

function stockInfo(stock: number) {
  if (stock <= 0) {
    return { text: 'Rupture de stock', cls: 'out' }
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return { text: `Plus que ${stock} en stock`, cls: 'low' }
  }
  return { text: `${stock} en stock`, cls: 'ok' }
}

type SortOption = 'default' | 'likes' | 'price-asc' | 'price-desc'

const SORT_OPTIONS: PlateOption[] = [
  { value: 'default', label: 'Par défaut' },
  { value: 'likes', label: 'Les plus likés' },
  { value: 'price-asc', label: 'Prix croissant' },
  { value: 'price-desc', label: 'Prix décroissant' },
]

// Minuscules + sans accents : "Gravé" et "grave" deviennent identiques
function normalize(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export function Comptoir({ items = [], onAddToCart, onLike, onPriceChange }: ComptoirProps) {
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null)
  const [search, setSearch] = useState('')

  const sortedItems = useMemo(() => {
    // 1. on filtre selon la recherche (nom + description)...
    const query = normalize(search)
    const copy = query
      ? items.filter((item) => normalize(`${item.name} ${item.description}`).includes(query))
      : [...items]

    // 2. ...puis on trie les résultats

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
  }, [items, sortBy, search])

  const hasSearch = search.trim() !== ''
  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null
  return (
    <div className="comptoir">
      {/*
        ZONE DÉCOR
      */}
      <div className="comptoir__decor" aria-hidden="true" />

      <h2 className="comptoir__title">Le Comptoir</h2>

      <div className="comptoir_toolbar">
        <div className="comptoir__search" role="search">
          <label htmlFor="comptoir-search" className="comptoir__sr">
            Rechercher un produit
          </label>
          <i className="fa-solid fa-magnifying-glass comptoir__search-icon" aria-hidden="true" />
          <input
            id="comptoir-search"
            type="search"
            className="comptoir__search-input"
            placeholder="Rechercher un produit…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            autoComplete="off"
          />
        </div>

        <PlateSelect
          label="Trier par"
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={(choice) => setSortBy(choice as SortOption)}
          labelClassName="comptoir_sort-label"
          buttonClassName="comptoir__sort-select"
        />
      </div>

      {/* Annonce le nombre de résultats aux lecteurs d'écran */}
      <p className="comptoir__sr" role="status" aria-live="polite">
        {hasSearch &&
          `${sortedItems.length} produit${sortedItems.length > 1 ? 's' : ''} trouvé${sortedItems.length > 1 ? 's' : ''}`}
      </p>

      {hasSearch && sortedItems.length === 0 && (
        <div className="comptoir__no-result">
          <i className="fa-solid fa-box-open" aria-hidden="true" />
          <p>Aucun produit ne correspond à « {search.trim()} ».</p>
          <button type="button" className="comptoir__no-result-reset" onClick={() => setSearch('')}>
            Effacer la recherche
          </button>
        </div>
      )}

      {/* Une carte par produit */}
      <ul className="comptoir__grid">
        {sortedItems.map((item) => {
          const trend = trendLabel(item.trend, item.change)
          const stock = stockInfo(item.stock)
          const soldOut = item.stock <= 0
          let descriptionId: string | undefined
          if (item.description) {
            descriptionId = `comptoir-description-${item.id}`
          }
          let cartLabel = `Ajouter ${item.name} au panier`
          let cartText = '+ Panier'
          if (soldOut) {
            cartLabel = `${item.name} : épuisé`
            cartText = 'Épuisé'
          }
          return (
            <li key={item.id} className="comptoir__card">
              <button
                type="button"
                className="comptoir__card-trigger"
                aria-haspopup="dialog"
                aria-describedby={descriptionId}
                onClick={() => setSelectedItemId(item.id)}
              >
                {item.image && (
                  <img className="comptoir__image" src={item.image} alt="" loading="lazy" />
                )}

                <span className="comptoir__name">
                  <TextWithPercents text={item.name} />
                </span>
                {item.description && (
                  <span id={descriptionId} className="comptoir__description" aria-hidden="true">
                    <TextWithPercents text={item.description} />
                  </span>
                )}

                <span className="comptoir__price-row">
                  <span className="visually-hidden">, </span>
                  <span className="comptoir__price">
                    {item.price.toLocaleString('fr-FR')}{' '}
                    <span className="comptoir__unit">jetons</span>
                  </span>
                  <span className={`comptoir__trend comptoir__trend--${trend.cls}`}>
                    <span className="visually-hidden">, dernière variation de prix </span>
                    <span aria-hidden="true">{trend.icon}</span> <Percent>{trend.text}</Percent>
                  </span>
                </span>
                <span className="visually-hidden">, </span>
                <span className={`comptoir__stock comptoir__stock--${stock.cls}`}>
                  {stock.text}
                </span>
              </button>

              <div className="comptoir__actions">
                <button
                  type="button"
                  className={`comptoir__like ${item.liked ? 'comptoir__like--on' : ''}`}
                  onClick={() => onLike?.(item)}
                  aria-pressed={Boolean(item.liked)}
                >
                  <img src={likeIcon} alt="" className="comptoir__like-icon" />
                  <span className="visually-hidden">Liker {item.name}, </span>
                  <span className="comptoir__like-count">{item.likes}</span>
                  <span className="visually-hidden"> likes</span>
                </button>
                <button
                  type="button"
                  className="comptoir__cart"
                  onClick={() => onAddToCart?.(item)}
                  disabled={soldOut}
                  aria-label={cartLabel}
                >
                  {cartText}
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      <ProductDialog
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onPriceChange={onPriceChange}
        onAddToCart={onAddToCart}
        onLike={onLike}
      />
    </div>
  )
}
