import '../../assets/css/ProductDialog.css'
import { formatNumber } from '../../utils/format'
import type { CatalogItem } from '../Comptoir'
import { PriceHistory } from './PriceHistory'
import { ProductActions } from './ProductActions'
import { useProductDialog } from './useProductDialog'
import { TextWithPercents } from '../ui/Percent'

interface ProductDialogProps {
  item: CatalogItem | null
  onClose: () => void
  onPriceChange?: (itemId: number, price: number) => void
  onAddToCart?: (item: CatalogItem) => void
  onLike?: (item: CatalogItem) => void
}

export function ProductDialog({ item, onClose, onPriceChange, onAddToCart, onLike }: ProductDialogProps) {
  const { dialogRef, history } = useProductDialog(item?.id, onPriceChange)

  const closeOnBackdrop = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-labelledby="product-dialog-title"
      onClose={onClose}
      onClick={closeOnBackdrop}
    >
      {item && (
        <div className="product-dialog__body">
          <button type="button" className="product-dialog__close" onClick={onClose} aria-label="Fermer la fiche">
            <span aria-hidden="true">×</span>
          </button>

          <div className="product-dialog__header">
            {item.image && <img className="product-dialog__image" src={item.image} alt="" />}
            <div>
              <h2 id="product-dialog-title" className="product-dialog__title">
                <TextWithPercents text={item.name} />
              </h2>
              <p className="product-dialog__price">
                {formatNumber(item.price)} <span className="comptoir__unit">jetons</span>
              </p>
            </div>
          </div>

          {item.description && (
            <p className="product-dialog__description">
              <TextWithPercents text={item.description} />
            </p>
          )}

          <PriceHistory history={history} />

          <ProductActions item={item} onAddToCart={onAddToCart} onLike={onLike} />
        </div>
      )}
    </dialog>
  )
}
