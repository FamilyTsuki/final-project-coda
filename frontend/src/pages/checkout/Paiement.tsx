import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { loadStripe, type Appearance } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { useCart } from '../../hooks/useCart'
import { useAsync } from '../../hooks/useAsync'
import { MISSING_ORDER, useOrderId } from '../../hooks/useOrderId'
import { cancelOrder, createPaymentIntent, fetchOrder, payOrder } from '../../services/orders'
import { fetchInventory } from '../../services/inventory'
import { errorMessage } from '../../services/http'
import type { InventoryItem, Order, PaymentMethod, TradeLine } from '../../types/shop'
import { orderTotals } from '../../utils/cart'
import { formatTokens } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { Button, ButtonLink } from '../../components/ui/Button'
import { CheckboxField, ChoiceCard } from '../../components/ui/FormFields'
import { GearSpinner } from '../../components/ui/GearSpinner'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { CheckoutSteps } from '../../components/shop/CheckoutSteps'
import { OrderSummary } from '../../components/shop/OrderSummary'
import { TradeSelector, TradeSummary } from '../../components/shop/TradeSelector'
import '../../assets/css/shop.css'
import { sendLogBeacon } from '../../services/beaconLogger'
import { Percent } from '../../components/ui/Percent'

const stripePublishableKey: string | undefined = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null

const STRIPE_APPEARANCE: Appearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#c9a03a',
    colorBackground: '#0f0a07',
    colorText: '#f4e6c8',
    colorTextSecondary: '#d9c4a0',
    colorTextPlaceholder: '#9b8970',
    colorDanger: '#e0553f',
    colorSuccess: '#7fc06a',
    fontFamily: "'Special Elite', 'Courier New', monospace",
    borderRadius: '3px',
  },
  rules: {
    '.Input': {
      border: '1px solid #9a5e2e',
      backgroundColor: '#0f0a07',
    },
    '.Input:focus': {
      border: '1px solid #c9a03a',
      boxShadow: '0 0 0 1px #c9a03a',
    },
    '.Label': {
      color: '#d9c4a0',
    },
    '.Tab': {
      backgroundColor: '#1d1510',
      border: '1px solid #9a5e2e',
      color: '#d9c4a0',
    },
    '.Tab--selected': {
      backgroundColor: '#140e09',
      borderColor: '#c9a03a',
      color: '#f4e6c8',
    },
  },
}

const METHODS: readonly { value: PaymentMethod; title: string; hint: string }[] = [
  { value: 'carte', title: 'Carte bancaire', hint: 'Paiement sécurisé via Stripe' },
  { value: 'troc', title: 'Troc', hint: 'Payez avec les objets de votre coffre' },
]

function tradeLinesFrom(quantities: Record<number, number>): TradeLine[] {
  return Object.entries(quantities)
    .filter(([, quantity]) => quantity > 0)
    .map(([productId, quantity]) => ({ produit_id: Number(productId), quantite: quantity }))
}

function tradeValue(items: readonly InventoryItem[], quantities: Record<number, number>): number {
  return items.reduce((sum, item) => sum + item.produit.prix * (quantities[item.produit_id] ?? 0), 0)
}

function MethodSelector({
  method,
  onChange,
}: {
  method: PaymentMethod
  onChange: (method: PaymentMethod) => void
}) {
  return (
    <fieldset className="choice-group">
      <legend className="field__label">Moyen de paiement</legend>
      <div className="payment-form__methods">
        {METHODS.map((entry) => (
          <ChoiceCard
            key={entry.value}
            name="methode"
            value={entry.value}
            title={entry.title}
            hint={entry.hint}
            checked={method === entry.value}
            onChange={() => onChange(entry.value)}
          />
        ))}
      </div>
    </fieldset>
  )
}

function StripePaymentForm({
  orderId,
  method,
  onMethodChange,
  autoInvoice,
  onAutoInvoiceChange,
  setPending,
  error,
  setError,
  onReadyChange,
  onPaymentSucceeded,
}: {
  orderId: number
  method: PaymentMethod
  onMethodChange: (method: PaymentMethod) => void
  autoInvoice: boolean
  onAutoInvoiceChange: (checked: boolean) => void
  setPending: (pending: boolean) => void
  error: string | null
  setError: (error: string | null) => void
  onReadyChange: (ready: boolean) => void
  onPaymentSucceeded: () => Promise<void>
}) {
  const stripe = useStripe()
  const elements = useElements()

  useEffect(() => {
    onReadyChange(Boolean(stripe && elements))
    return () => onReadyChange(false)
  }, [stripe, elements, onReadyChange])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!stripe || !elements) return

    setPending(true)
    setError(null)
    try {
      const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/commande/${orderId}/confirmation`,
        },
        redirect: 'if_required',
      })

      if (stripeError) {
        setError(stripeError.message ?? 'Le paiement par carte a échoué.')
        setPending(false)
        return
      }

      if (paymentIntent?.status === 'succeeded') {
        await onPaymentSucceeded()
        return
      }

      setError('Le paiement n’a pas pu être confirmé. Veuillez réessayer.')
      setPending(false)
    } catch (caught) {
      setError(errorMessage(caught))
      setPending(false)
    }
  }

  return (
    <form id="payment-form" className="form-grid payment-form" onSubmit={handleSubmit} noValidate>
      <MethodSelector method={method} onChange={onMethodChange} />

      <fieldset className="choice-group">
        <legend className="field__label">Coordonnées bancaires</legend>
        <PaymentElement />
      </fieldset>

      <CheckboxField checked={autoInvoice} onChange={(event) => onAutoInvoiceChange(event.target.checked)}>
        Éditer automatiquement la facture après paiement
      </CheckboxField>
      {error && <StatusMessage tone="error">{error}</StatusMessage>}
    </form>
  )
}

function PaymentForm({ order }: { order: Order }) {
  const navigate = useNavigate()
  const { refresh, clearDiscount } = useCart()
  const [method, setMethod] = useState<PaymentMethod>('carte')
  const [autoInvoice, setAutoInvoice] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [stripeReady, setStripeReady] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [tradeQuantities, setTradeQuantities] = useState<Record<number, number>>({})
  const totals = orderTotals(order)

  const inventory = useAsync((signal) => {
    if (method !== 'troc') {
      return Promise.resolve<InventoryItem[]>([])
    }
    return fetchInventory(signal)
  }, `inventory-${method}`)
  const inventoryItems = inventory.data ?? []
  const tradedValue = tradeValue(inventoryItems, tradeQuantities)

  const updateTradeQuantity = (productId: number, quantity: number) =>
    setTradeQuantities((previous) => ({ ...previous, [productId]: quantity }))

  const paymentIntent = useAsync(
    () => createPaymentIntent(order.id),
    `payment-intent-${order.id}`,
  )
  const clientSecret = paymentIntent.data?.clientSecret ?? null
  const elementsOptions = useMemo(
    () => (clientSecret ? { clientSecret, appearance: STRIPE_APPEARANCE } : null),
    [clientSecret],
  )

  useEffect(() => {
    sendLogBeacon('commande', {
      commandeId: order.id,
      ancienStatut: order.statut,
      nouveauStatut: 'paiement_ouvert',
    })
  }, [order.id, order.statut])

  const handleMethodChange = (next: PaymentMethod) => {
    setMethod(next)
    setError(null)
  }

  const finalizeOrder = useCallback(
    async (methode: PaymentMethod, troc?: TradeLine[]) => {
      await payOrder(order.id, { methode, facture_auto: autoInvoice, troc })
      clearDiscount()
      await refresh()
      sendLogBeacon('commande', {
        commandeId: order.id,
        ancienStatut: 'paiement_ouvert',
        nouveauStatut: 'paiement_soumis',
      })
      navigate(`/commande/${order.id}/confirmation`, { replace: true })
    },
    [order.id, autoInvoice, clearDiscount, refresh, navigate],
  )

  const handleTrocSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await finalizeOrder('troc', tradeLinesFrom(tradeQuantities))
    } catch (caught) {
      setError(errorMessage(caught))
      setPending(false)
    }
  }

  const handleCancel = async () => {
    if (!window.confirm('Annuler définitivement cette commande ? Votre panier sera conservé.')) return
    setCancelling(true)
    setCancelError(null)
    try {
      await cancelOrder(order.id)
      navigate('/panier', { replace: true })
    } catch (caught) {
      setCancelError(errorMessage(caught))
      setCancelling(false)
    }
  }

  let submitDisabled = pending || cancelling
  if (method === 'carte' && (!stripeReady || !elementsOptions || !stripePromise)) {
    submitDisabled = true
  }
  if (method === 'troc' && tradedValue < totals.total) {
    submitDisabled = true
  }

  return (
    <div className="checkout__layout">
      <CopperPanel className="checkout__main" title="Banque de la Guilde">
        {method === 'troc' ? (
          <form id="payment-form" className="form-grid payment-form" onSubmit={handleTrocSubmit} noValidate>
            <MethodSelector method={method} onChange={handleMethodChange} />
            <AsyncContent data={inventory.data} loading={inventory.loading} error={inventory.error} onRetry={inventory.reload}>
              {(items) => (
                <TradeSelector items={items} quantities={tradeQuantities} onQuantityChange={updateTradeQuantity} />
              )}
            </AsyncContent>
            <CheckboxField checked={autoInvoice} onChange={(event) => setAutoInvoice(event.target.checked)}>
              Éditer automatiquement la facture après paiement
            </CheckboxField>
            {error && <StatusMessage tone="error">{error}</StatusMessage>}
          </form>
        ) : elementsOptions && stripePromise ? (
          <Elements stripe={stripePromise} options={elementsOptions}>
            <StripePaymentForm
              orderId={order.id}
              method={method}
              onMethodChange={handleMethodChange}
              autoInvoice={autoInvoice}
              onAutoInvoiceChange={setAutoInvoice}
              setPending={setPending}
              error={error}
              setError={setError}
              onReadyChange={setStripeReady}
              onPaymentSucceeded={() => finalizeOrder('carte')}
            />
          </Elements>
        ) : (
          <form
            id="payment-form"
            className="form-grid payment-form"
            onSubmit={(event) => event.preventDefault()}
            noValidate
          >
            <MethodSelector method={method} onChange={handleMethodChange} />
            {!stripePromise ? (
              <StatusMessage tone="error">
                Configuration Stripe manquante : vérifiez VITE_STRIPE_PUBLISHABLE_KEY.
              </StatusMessage>
            ) : paymentIntent.error ? (
              <StatusMessage
                tone="error"
                action={
                  <Button variant="ghost" size="sm" onClick={paymentIntent.reload}>
                    Réessayer
                  </Button>
                }
              >
                {paymentIntent.error}
              </StatusMessage>
            ) : (
              <GearSpinner label="Initialisation du paiement sécurisé…" />
            )}
            <CheckboxField checked={autoInvoice} onChange={(event) => setAutoInvoice(event.target.checked)}>
              Éditer automatiquement la facture après paiement
            </CheckboxField>
          </form>
        )}
        <p className="checkout__back">
          <Link to="/commande/livraison" className="text-link">
            ‹ Modifier la livraison
          </Link>
        </p>
        <p className="checkout__back">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            disabled={cancelling || pending}
          >
            {cancelling ? 'Annulation en cours…' : 'Annuler la commande'}
          </Button>
        </p>
        {cancelError && <StatusMessage tone="error">{cancelError}</StatusMessage>}
      </CopperPanel>

      <OrderSummary
        totals={totals}
        discountLabel={
          order.code_promo
            ? order.pourcentage_remise
              ? (
                  <>
                    {order.code_promo} (<Percent>{order.pourcentage_remise} %</Percent>)
                  </>
                )
              : order.code_promo
            : null
        }
        footer={
          <>
            {method === 'troc' && <TradeSummary total={totals.total} tradedValue={tradedValue} />}
            <Button type="submit" form="payment-form" size="lg" block disabled={submitDisabled}>
              {pending ? 'Transaction en cours…' : `Payer ${formatTokens(totals.total)}`}
            </Button>
            <ButtonLink to="/commande/livraison" variant="ghost" block>
              ‹ Retour à la livraison
            </ButtonLink>
            <p className="order-summary__note">
              {method === 'carte'
                ? 'Paiement sécurisé par Stripe — aucune donnée bancaire n’est conservée par la Guilde.'
                : 'Les objets troqués sont repris au prix actuel du Comptoir.'}
            </p>
          </>
        }
      />
    </div>
  )
}

export function Paiement() {
  const orderId = useOrderId()
  const order = useAsync((signal) => (orderId === null ? Promise.reject(new Error(MISSING_ORDER)) : fetchOrder(orderId, signal)), `order-${orderId}`)

  if (orderId === null) return <Navigate to="/panier" replace />

  return (
    <section className="checkout" aria-labelledby="paiement-title">
      <PageHeader kicker="Tunnel d’achat" title="Paiement" titleId="paiement-title">
        <CheckoutSteps current={3} />
      </PageHeader>
      <AsyncContent data={order.data} loading={order.loading} error={order.error} onRetry={order.reload}>
        {(data) =>
          data.statut === 'en_attente' ? (
            <PaymentForm order={data} />
          ) : (
            <Navigate to={`/commande/${data.id}/confirmation`} replace />
          )
        }
      </AsyncContent>
    </section>
  )
}
