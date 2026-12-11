import { Link } from 'react-router'
import { useAsync } from '../hooks/useAsync'
import { fetchInventory } from '../services/inventory'
import type { InventoryItem } from '../types/shop'
import { formatTokens } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { AsyncContent } from '../components/ui/AsyncContent'
import { TextWithPercents } from '../components/ui/Percent'
import { ProductThumb } from '../components/shop/ProductThumb'
import '../assets/css/shop.css'

function inventoryValue(items: readonly InventoryItem[]): number {
  return items.reduce((sum, item) => sum + item.produit.prix * item.quantite, 0)
}

function InventoryCards({ items }: { items: readonly InventoryItem[] }) {
  if (items.length === 0) {
    return (
      <p className="empty-state">
        Votre coffre est vide. Vos achats au{' '}
        <Link to="/#comptoir" className="text-link">
          Comptoir
        </Link>{' '}
        viendront le remplir.
      </p>
    )
  }

  return (
    <>
      <p className="inventory-total">Valeur du coffre : {formatTokens(inventoryValue(items))}</p>
      <div
        className="scroll-panel"
        role="region"
        aria-label="Objets de votre inventaire"
        tabIndex={0}
      >
        <ul className="inventory-grid">
          {items.map((item) => (
            <li key={item.produit_id} className="inventory-card">
              <ProductThumb productId={item.produit_id} className="inventory-card__thumb" />
              <div>
                <h3 className="inventory-card__name">
                  <TextWithPercents text={item.produit.nom} />
                </h3>
                <p className="inventory-card__quantity">
                  <span className="visually-hidden">Quantité : </span>
                  {item.quantite}
                </p>
                <p className="inventory-card__details">
                  {formatTokens(item.produit.prix)} / unité ·{' '}
                  {formatTokens(item.produit.prix * item.quantite)} au total
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="order-summary__note">
        Vous pouvez déposer ces objets au moment du paiement : ils sont repris au prix actuel du
        Comptoir.
      </p>
    </>
  )
}

export function Inventaire() {
  const inventory = useAsync((signal) => fetchInventory(signal), 'inventory')

  return (
    <section className="checkout" aria-labelledby="inventaire-title">
      <PageHeader kicker="Vos possessions" title="Inventaire" titleId="inventaire-title" />
      <CopperPanel title="Inventaire personnel">
        <AsyncContent
          data={inventory.data}
          loading={inventory.loading}
          error={inventory.error}
          onRetry={inventory.reload}
        >
          {(items) => <InventoryCards items={items} />}
        </AsyncContent>
      </CopperPanel>
    </section>
  )
}
