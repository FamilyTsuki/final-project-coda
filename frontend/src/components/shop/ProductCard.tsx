import { Link } from 'react-router'
import type { CatalogProduct } from '../../types/shop'
import { formatTokens } from '../../utils/format'
import { Button } from '../ui/Button'
import { LikeButton } from '../ui/LikeButton'
import { PriceTrend } from '../ui/PriceTrend'
import '../../assets/css/shop.css'

type ProductCardProps = {
  product: CatalogProduct
  categoryName: string | null
  note?: string
  canLike: boolean
  canBuy: boolean
  pending: boolean
  onLike: (product: CatalogProduct) => void
  onAdd: (product: CatalogProduct) => void
}

export function ProductCard({ product, categoryName, note, canLike, canBuy, pending, onLike, onAdd }: ProductCardProps) {
  const outOfStock = product.stock <= 0
  return (
    <article className="product-card" aria-labelledby={`product-${product.id}`}>
      {note && (
        <p className="product-card__note" aria-hidden="true">
          {note}
        </p>
      )}
      <div className="product-card__preview" data-product-id={product.id} aria-hidden="true">
        <span>Aperçu 3D</span>
      </div>
      <div className="product-card__body">
        {categoryName && <p className="product-card__category">{categoryName}</p>}
        <h3 className="product-card__name" id={`product-${product.id}`}>
          {product.nom}
        </h3>
        {product.description && <p className="product-card__description">{product.description}</p>}
        <p className="product-card__price">
          <span>{formatTokens(product.prix)}</span>
          <PriceTrend value={product.tendance} verbose />
        </p>
        <p className={`product-card__stock${outOfStock ? ' product-card__stock--out' : ''}`}>
          {outOfStock ? 'Rupture de stock' : `${product.stock} en stock`}
        </p>
        <div className="product-card__actions">
          <LikeButton
            productName={product.nom}
            count={product.likes}
            liked={product.liked ?? false}
            disabled={!canLike}
            onToggle={() => onLike(product)}
          />
          {canBuy ? (
            <Button
              size="sm"
              onClick={() => onAdd(product)}
              disabled={outOfStock || pending}
              aria-label={`Ajouter ${product.nom} au panier`}
            >
              Ajouter
            </Button>
          ) : (
            <Link to="/login" className="btn btn--ghost btn--sm" aria-label={`Se connecter pour acheter ${product.nom}`}>
              Se connecter
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}
