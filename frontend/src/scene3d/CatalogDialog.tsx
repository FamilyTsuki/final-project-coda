import type { RefObject } from 'react'
import { Comptoir, type CatalogItem } from '../components/Comptoir'
import { setCatalogOpen } from './state/ui.js'

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>
  items: CatalogItem[]
  message: string
  onClose: () => void
  onLike: (item: CatalogItem) => void
  onAddToCart: (item: CatalogItem) => void
}

export function CatalogDialog({ dialogRef, items, message, onClose, onLike, onAddToCart }: Props) {
  return (
    <dialog
      ref={dialogRef}
      className="catalog-dialog"
      aria-label="Catalogue complet du Comptoir"
      onClose={() => setCatalogOpen(false)}
    >
      <div className="catalog-dialog__bar">
        <p className="catalog-dialog__hint">Triez, likez et ajoutez au panier.</p>
        <p className="catalog-dialog__message" role="status">
          {message}
        </p>
        <button
          type="button"
          className="catalog-dialog__close"
          onClick={onClose}
          aria-label="Fermer le catalogue"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true" /> Fermer
        </button>
      </div>
      <Comptoir items={items} onAddToCart={onAddToCart} onLike={onLike} />
    </dialog>
  )
}
