import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAsync } from '../../hooks/useAsync'
import { useCart } from '../../hooks/useCart'
import { MISSING_ORDER, useOrderId } from '../../hooks/useOrderId'
import { errorMessage } from '../../services/http'
import { fetchOrder, payOrder } from '../../services/orders'
import { countArticles } from '../../utils/cart'
import { formatTokens, orderNumber } from '../../utils/format'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { ButtonLink } from '../../components/ui/Button'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { GearSpinner } from '../../components/ui/GearSpinner'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { CheckoutSteps } from '../../components/shop/CheckoutSteps'
import '../../assets/css/shop.css'

const SLOT_LABELS = {
  matin: 'quart du matin (06:00 – 14:00)',
  soir: 'quart du soir (14:00 – 22:00)',
} as const

export function Confirmation() {
  const orderId = useOrderId()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { refresh, clearDiscount } = useCart()
  const order = useAsync((signal) => (orderId === null ? Promise.reject(new Error(MISSING_ORDER)) : fetchOrder(orderId, signal)), `confirmation-${orderId}`)
  const [finalizationError, setFinalizationError] = useState<string | null>(null)
  const finalizedRef = useRef(false)

  const redirectStatus = searchParams.get('redirect_status')
  const paymentIntentParam = searchParams.get('payment_intent')
  const hasStripeReturn =
    redirectStatus === 'succeeded' || (Boolean(paymentIntentParam) && redirectStatus !== 'failed')

  const pendingOrderId = order.data?.statut === 'en_attente' ? order.data.id : null
  const reloadOrder = order.reload

  useEffect(() => {
    if (pendingOrderId === null || !hasStripeReturn || finalizedRef.current) return
    finalizedRef.current = true

    let active = true
    payOrder(pendingOrderId, { methode: 'carte', facture_auto: true })
      .then(async () => {
        clearDiscount()
        await refresh()
        if (!active) return
        navigate(`/commande/${pendingOrderId}/confirmation`, { replace: true })
        reloadOrder()
      })
      .catch((caught: unknown) => {
        if (!active) return
        setFinalizationError(errorMessage(caught))
      })

    return () => {
      active = false
    }
  }, [pendingOrderId, hasStripeReturn, clearDiscount, refresh, navigate, reloadOrder])

  if (orderId === null) return <Navigate to="/panier" replace />

  return (
    <section className="checkout" aria-labelledby="confirmation-title">
      <div className="checkout__steps-only">
        <CheckoutSteps current={4} />
      </div>
      <AsyncContent data={order.data} loading={order.loading} error={order.error} onRetry={order.reload}>
        {(data) => {
          if (data.statut === 'en_attente') {
            if (redirectStatus === 'failed') {
              return (
                <CopperPanel className="confirmation">
                  <StatusMessage tone="error">
                    Le paiement par carte a échoué ou a été annulé.
                  </StatusMessage>
                  <div className="confirmation__actions">
                    <ButtonLink to={`/commande/${data.id}/paiement`}>
                      Retour au paiement
                    </ButtonLink>
                  </div>
                </CopperPanel>
              )
            }

            if (hasStripeReturn) {
              return (
                <CopperPanel className="confirmation">
                  {finalizationError ? (
                    <>
                      <StatusMessage tone="error">{finalizationError}</StatusMessage>
                      <div className="confirmation__actions">
                        <ButtonLink to={`/commande/${data.id}/paiement`}>
                          Retour au paiement
                        </ButtonLink>
                      </div>
                    </>
                  ) : (
                    <GearSpinner label="Finalisation de votre paiement…" />
                  )}
                </CopperPanel>
              )
            }

            return <Navigate to={`/commande/${data.id}/paiement`} replace />
          }

          if (data.statut === 'annulee') {
            return (
              <CopperPanel className="confirmation">
                <h1 className="confirmation__title" id="confirmation-title">
                  Commande n° {orderNumber(data.id, data.date_commande)} annulée
                </h1>
                <StatusMessage tone="error">
                  Cette commande a été annulée. Si votre carte a été débitée, le montant vous est
                  intégralement remboursé.
                </StatusMessage>
                <div className="confirmation__actions">
                  <ButtonLink to="/panier">Retour au panier</ButtonLink>
                  <ButtonLink to="/" variant="ghost">
                    Retour au comptoir
                  </ButtonLink>
                </div>
              </CopperPanel>
            )
          }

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
