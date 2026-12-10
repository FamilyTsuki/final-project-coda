import { productImageUrl } from '../../services/catalog'
import { GearIcon } from '../ui/GearIcon'
import '../../assets/css/shop.css'

type ProductThumbProps = {
  productId?: number
  className?: string
}

export function ProductThumb({ productId, className }: ProductThumbProps) {
  const classes = ['product-thumb', className].filter(Boolean).join(' ')

  if (productId !== undefined) {
    return (
      <div className={classes} aria-hidden="true">
        <img className="product-thumb__image" src={productImageUrl(productId)} alt="" loading="lazy" />
      </div>
    )
  }

  return (
    <div className={classes} aria-hidden="true">
      <GearIcon className="product-thumb__gear product-thumb__gear--big" />
      <GearIcon className="product-thumb__gear product-thumb__gear--small" teeth={8} />
    </div>
  )
}
