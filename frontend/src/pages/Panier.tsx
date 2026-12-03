import { useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../hooks/useCart'
import { errorMessage } from '../services/http'
import type { CartLine } from '../types/shop'
import { computeTotals } from '../utils/cart'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { ButtonLink, Button } from '../components/ui/Button'
import { GearSpinner } from '../components/ui/GearSpinner'
import { StatusMessage } from '../components/ui/StatusMessage'
import { CheckoutSteps } from '../components/shop/CheckoutSteps'
import { CartLineItem } from '../components/shop/CartLineItem'
import { OrderSummary } from '../components/shop/OrderSummary'
import { DiscountForm } from '../components/shop/DiscountForm'
import '../assets/css/shop.css'

export function Panier() {
  const { lines, loading, error, discount, isGuest, refresh, updateQuantity, removeItem } = useCart()
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const totals = computeTotals(lines, discount?.pourcentage ?? null)

  const runAction = async (line: CartLine, action: () => Promise<void>) => {
    setPendingId(line.produit_id)
    setActionError(null)
    try {
      await action()
    } catch (caught) {
      setActionError(errorMessage(caught))
    } finally {
      setPendingId(null)
    }
  }

  const isEmpty = lines.length === 0

  return (
    <section className="checkout" aria-labelledby="panier-title">
      <PageHeader kicker="Tunnel d’achat" title="Votre panier" titleId="panier-title">
        <CheckoutSteps current={1} />
      </PageHeader>

      <div className="checkout__layout">
        <CopperPanel className="checkout__main" title="Articles sélectionnés">
          {loading && isEmpty && <GearSpinner label="Inventaire du panier…" />}
          {error && (
            <StatusMessage
              tone="error"
              action={
                <Button variant="ghost" size="sm" onClick={() => void refresh()}>
                  Réessayer
                </Button>
              }
            >
              {error}
            </StatusMessage>
          )}
          {actionError && <StatusMessage tone="error">{actionError}</StatusMessage>}
          {!loading && !error && isEmpty && (
            <p className="empty-state">Votre panier est vide. Le comptoir regorge pourtant de trouvailles.</p>
          )}
          {!isEmpty && (
            <ul className="cart-lines">
              {lines.map((line) => (
                <CartLineItem
                  key={line.produit_id}
                  line={line}
                  pending={pendingId === line.produit_id}
                  onQuantityChange={(target, quantity) =>
                    void runAction(target, () => updateQuantity(target.produit_id, quantity))
                  }
                  onRemove={(target) => void runAction(target, () => removeItem(target.produit_id))}
                />
              ))}
            </ul>
          )}
          <p className="checkout__back">
            <Link to="/#comptoir" className="text-link">
              ‹ Continuer mes achats
            </Link>
          </p>
        </CopperPanel>

        <OrderSummary
          totals={totals}
          discountLabel={discount ? `${discount.code} (${discount.pourcentage} %)` : null}
          footer={
            <>
              <ButtonLink
                to={isGuest ? '/login' : '/commande/livraison'}
                size="lg"
                block
                aria-disabled={isEmpty}
                tabIndex={isEmpty ? -1 : undefined}
                onClick={(event) => {
                  if (isEmpty) event.preventDefault()
                }}
              >
                {isGuest ? 'Se connecter pour commander' : 'Valider la commande'}
              </ButtonLink>
              {isGuest && (
                <p className="order-summary__note">
                  Votre panier est conservé dans ce navigateur et rejoindra votre compte à la connexion.
                </p>
              )}
            </>
          }
        >
          {isGuest ? (
            <p className="order-summary__note">Connectez-vous pour utiliser un code de remise.</p>
          ) : (
            <DiscountForm />
          )}
        </OrderSummary>
      </div>
    </section>
  )
}
