import { useState } from 'react'
import '../assets/css/Comptoir.css'

export interface CatalogItem {
  id: number
  name: string
  description: string
  price: number // en jetons
  trend: number // variation du prix en % (>0 hausse, <0 baisse, 0 stable)
  likes: number
  image?: string // affichée sur la scène si renseignée
}

// Données de test : à remplacer par les 24 objets (ou par un appel API)
const ITEMS: CatalogItem[] = [
  {
    id: 1,
    name: 'Arbalète à poulies',
    description: 'Silencieuse, carreaux récupérables.',
    price: 120,
    trend: 4,
    likes: 150,
  },
  {
    id: 2,
    name: 'Masque filtrant',
    description: 'Filtre à charbon, tient la poussière à distance.',
    price: 45,
    trend: -2,
    likes: 87,
  },
  {
    id: 3,
    name: 'Boussole de dune',
    description: 'Aiguille aimantée, résiste au sable fin.',
    price: 80,
    trend: 0,
    likes: 64,
  },
]

interface ComptoirProps {
  items?: CatalogItem[]
  onAddToCart?: (item: CatalogItem) => void
  onOpenCatalog?: () => void
}

function trendLabel(trend: number) {
  if (trend > 0) return { icon: '▲', text: `hausse +${trend} %`, cls: 'up' }
  if (trend < 0) return { icon: '▼', text: `baisse ${trend} %`, cls: 'down' }
  return { icon: '■', text: 'stable', cls: 'flat' }
}

export function Comptoir({
  items = ITEMS,
  onAddToCart,
  onOpenCatalog,
}: ComptoirProps) {
  const [index, setIndex] = useState(0)
  const [likedIds, setLikedIds] = useState<Set<number>>(new Set())

  const item = items[index]
  const total = items.length
  const liked = likedIds.has(item.id)
  const trend = trendLabel(item.trend)

  const goPrev = () => setIndex((i) => (i - 1 + total) % total)
  const goNext = () => setIndex((i) => (i + 1) % total)

  const toggleLike = () => {
    setLikedIds((prev) => {
      const next = new Set(prev)
      if (next.has(item.id)) next.delete(item.id)
      else next.add(item.id)
      return next
    })
  }

  return (
    <div className="comptoir">
      {/* ===== SCÈNE ===== */}
      <div className="comptoir__scene">
        {/*
          ZONE DÉCOR : à remplir par la personne en charge des visuels
          (enseigne "LE COMPTOIR DES CENDRES", lampes, étagère, tapis roulant,
          borne "CATALOGUE", fenêtre...).
        */}
        <div className="comptoir__decor" aria-hidden="true" />

        {/* Objet présenté sur la scène (change avec le carrousel) */}
        <div className="comptoir__stage">
          {item.image && (
            <img
              className="comptoir__stage-image"
              src={item.image}
              alt={item.name}
            />
          )}
        </div>

        {/* PC uniquement : zone cliquable à positionner sur la borne "CATALOGUE" du décor */}
        <button
          type="button"
          className="comptoir__terminal"
          onClick={onOpenCatalog}
          aria-label="Ouvrir le catalogue complet"
        />
      </div>

      {/* ===== PANNEAU PRODUIT ===== */}
      <div className="comptoir__panel">
        <div className="comptoir__nav">
          <button
            type="button"
            className="comptoir__arrow comptoir__arrow--prev"
            onClick={goPrev}
            aria-label="Objet précédent"
          >
            ‹
          </button>
          <div className="comptoir__counter">
            <span className="comptoir__label">LE COMPTOIR</span>
            <span>
              {index + 1} / {total}
            </span>
          </div>
          <button
            type="button"
            className="comptoir__arrow comptoir__arrow--next comptoir__arrow--active"
            onClick={goNext}
            aria-label="Objet suivant"
          >
            ›
          </button>
        </div>

        <div className="comptoir__card">
          <div className="comptoir__info" aria-live="polite">
            <h2 className="comptoir__name">{item.name}</h2>
            <p className="comptoir__description">{item.description}</p>

            <div className="comptoir__price-row">
              <span className="comptoir__price">
                {item.price.toLocaleString('fr-FR')}{' '}
                <span className="comptoir__unit">jetons</span>
              </span>
              <span className={`comptoir__trend comptoir__trend--${trend.cls}`}>
                <span aria-hidden="true">{trend.icon}</span> {trend.text}
              </span>
            </div>
          </div>

          <div className="comptoir__actions">
            <button
              type="button"
              className={`comptoir__like${liked ? ' comptoir__like--on' : ''}`}
              onClick={toggleLike}
              aria-pressed={liked}
              aria-label="J'aime"
            >
              <span aria-hidden="true">👍</span> {item.likes + (liked ? 1 : 0)}
            </button>
            <button
              type="button"
              className="comptoir__cart"
              onClick={() => onAddToCart?.(item)}
            >
              + Panier
            </button>
          </div>

          <button
            type="button"
            className="comptoir__catalog"
            onClick={onOpenCatalog}
          >
            Voir le catalogue complet
          </button>
        </div>
      </div>
    </div>
  )
}