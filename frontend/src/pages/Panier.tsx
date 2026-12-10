import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../hooks/useCart'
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
import { Percent } from '../components/ui/Percent'

export function Panier() {
  const { user } = useAuth()
  const { lines, loading, error, discount, refresh } = useCart()
  const totals = computeTotals(lines, discount?.pourcentage ?? null)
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
          {!loading && !error && isEmpty && (
            <p className="empty-state">Votre panier est vide. Le comptoir regorge pourtant de trouvailles.</p>
          )}
          {!isEmpty && (
            <ul className="cart-lines">
              {lines.map((line) => (
                <CartLineItem key={line.produit_id} line={line} />
              ))}
            </ul>
          )}
          <p className="checkout__back">
            <Link to="/catalogue" className="text-link">
              ‹ Continuer mes achats
            </Link>
          </p>
        </CopperPanel>

        <OrderSummary
          totals={totals}
          discountLabel={discount && (
            <>
              {discount.code} (<Percent>{discount.pourcentage} %</Percent>)
            </>
          )}
          footer={
            user ? (
              <ButtonLink
                to="/commande/livraison"
                size="lg"
                block
                aria-disabled={isEmpty}
                tabIndex={isEmpty ? -1 : undefined}
                onClick={(event) => {
                  if (isEmpty) event.preventDefault()
                }}
              >
                Valider la commande
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to="/login" state={{ from: '/panier' }} size="lg" block>
                  Se connecter pour commander
                </ButtonLink>
                <p className="order-summary__note">
                  Votre panier est gardé sur cet appareil et rejoindra votre compte à la connexion.
                </p>
              </>
            )
          }
        >
          <DiscountForm />
        </OrderSummary>
      </div>
    </section>
  )
}
