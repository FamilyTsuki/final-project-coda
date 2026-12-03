import { Navigate } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { MISSING_ORDER, useOrderId } from '../../hooks/useOrderId'
import { fetchOrder } from '../../services/orders'
import { countArticles } from '../../utils/cart'
import { formatTokens, orderNumber } from '../../utils/format'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { ButtonLink } from '../../components/ui/Button'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { CheckoutSteps } from '../../components/shop/CheckoutSteps'
import '../../assets/css/shop.css'

const SLOT_LABELS = {
  matin: 'quart du matin (06:00 – 14:00)',
  soir: 'quart du soir (14:00 – 22:00)',
} as const

export function Confirmation() {
  const orderId = useOrderId()
  const order = useAsync((signal) => (orderId === null ? Promise.reject(new Error(MISSING_ORDER)) : fetchOrder(orderId, signal)), `confirmation-${orderId}`)

  if (orderId === null) return <Navigate to="/panier" replace />

  return (
    <section className="checkout" aria-labelledby="confirmation-title">
      <div className="checkout__steps-only">
        <CheckoutSteps current={4} />
      </div>
      <AsyncContent data={order.data} loading={order.loading} error={order.error} onRetry={order.reload}>
        {(data) => {
          const articles = countArticles(data)
          return (
            <CopperPanel className="confirmation">
              <p className="confirmation__stamp" aria-hidden="true">
                COMMANDE SCELLÉE
              </p>
              <h1 className="confirmation__title" id="confirmation-title">
                Merci, citoyen. Votre ravitaillement est en route.
              </h1>
              <p className="confirmation__meta">
                Commande n° {orderNumber(data.id, data.date_commande)} · {articles} article{articles > 1 ? 's' : ''} ·{' '}
                {formatTokens(data.total)}
              </p>
              {data.livraison && (
                <p>Livraison prévue au prochain {SLOT_LABELS[data.livraison.creneau]}.</p>
              )}
              <p>Un reçu a été télégraphié à l’adresse de votre compte.</p>
              <div className="confirmation__actions">
                <ButtonLink to={`/factures/${data.id}`}>Voir la facture</ButtonLink>
                <ButtonLink to="/" variant="ghost">
                  Retour au comptoir
                </ButtonLink>
              </div>
              <ButtonLink to="/journal" variant="link">
                Suivre ma commande dans le journal
              </ButtonLink>
            </CopperPanel>
          )
        }}
      </AsyncContent>
    </section>
  )
}
