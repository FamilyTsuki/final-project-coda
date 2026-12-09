import { useState, useEffect, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useCart } from '../../hooks/useCart'
import { useAsync } from '../../hooks/useAsync'
import { MISSING_ORDER, useOrderId } from '../../hooks/useOrderId'
import { fetchOrder, payOrder } from '../../services/orders'
import { errorMessage } from '../../services/http'
import type { Order, PaymentMethod } from '../../types/shop'
import { orderTotals } from '../../utils/cart'
import { formatTokens } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { Button } from '../../components/ui/Button'
import { CheckboxField, ChoiceCard, TextField } from '../../components/ui/FormFields'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { CheckoutSteps } from '../../components/shop/CheckoutSteps'
import { OrderSummary } from '../../components/shop/OrderSummary'
import '../../assets/css/shop.css'
import { sendLogBeacon } from '../../services/beaconLogger'
import { Percent } from '../../components/ui/Percent'

const METHODS: readonly { value: PaymentMethod; title: string; hint: string }[] = [
  { value: 'carte', title: 'Carte bancaire', hint: 'Paiement par carte de test' },
  { value: 'troc', title: 'Troc', hint: 'Échange à valider au guichet' },
]

const TEST_CARD = /^4242(\s?4242){3}$/

type CardErrors = {
  numero?: string
  expiration?: string
  cryptogramme?: string
}

function validateCard(numero: string, expiration: string, cryptogramme: string): CardErrors {
  const errors: CardErrors = {}
  if (!TEST_CARD.test(numero.trim())) errors.numero = 'Utilisez la carte de test 4242 4242 4242 4242.'
  if (!/^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/.test(expiration.trim())) errors.expiration = 'Format attendu : MM / AA.'
  if (!/^\d{3}$/.test(cryptogramme.trim())) errors.cryptogramme = 'Trois chiffres attendus.'
  return errors
}

function PaymentForm({ order }: { order: Order }) {
  const navigate = useNavigate()
  const { refresh, clearDiscount } = useCart()
  const [method, setMethod] = useState<PaymentMethod>('carte')
  const [numero, setNumero] = useState('')
  const [expiration, setExpiration] = useState('')
  const [cryptogramme, setCryptogramme] = useState('')
  const [autoInvoice, setAutoInvoice] = useState(true)
  const [cardErrors, setCardErrors] = useState<CardErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const totals = orderTotals(order)
  useEffect(() => {
    sendLogBeacon('commande', {
      commandeId: order.id,
      ancienStatut: order.statut,
      nouveauStatut: 'paiement_ouvert',
    })
  }, [order.id, order.statut])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (method === 'carte') {
      const found = validateCard(numero, expiration, cryptogramme)
      setCardErrors(found)
      if (Object.keys(found).length > 0) return
    }
    setPending(true)
    setError(null)
    try {
      await payOrder(order.id, { methode: method, facture_auto: autoInvoice })
      setNumero('')
      setExpiration('')
      setCryptogramme('')
      clearDiscount()
      await refresh()
      sendLogBeacon('commande', {
        commandeId: order.id,
        ancienStatut: 'paiement_ouvert',
        nouveauStatut: 'paiement_soumis',
      })
      navigate(`/commande/${order.id}/confirmation`, { replace: true })
    } catch (caught) {
      setError(errorMessage(caught))
      setPending(false)
    }
  }

  return (
    <div className="checkout__layout">
      <CopperPanel className="checkout__main" title="Banque de la Guilde">
        <StatusMessage tone="warning">
          Attention : module de paiement simulé — aucun débit réel n’est effectué.
        </StatusMessage>
        <form id="payment-form" className="form-grid payment-form" onSubmit={handleSubmit} noValidate>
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
                  onChange={() => setMethod(entry.value)}
                />
              ))}
            </div>
          </fieldset>

          {method === 'carte' && (
            <fieldset className="choice-group">
              <legend className="field__label">Carte de test (aucune donnée n’est transmise)</legend>
              <div className="form-grid">
                <TextField
                  label="Numéro de carte"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="4242 4242 4242 4242"
                  value={numero}
                  error={cardErrors.numero}
                  onChange={(event) => setNumero(event.target.value)}
                />
                <div className="form-grid form-grid--2">
                  <TextField
                    label="Expiration"
                    autoComplete="off"
                    placeholder="12 / 28"
                    value={expiration}
                    error={cardErrors.expiration}
                    onChange={(event) => setExpiration(event.target.value)}
                  />
                  <TextField
                    label="Cryptogramme"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={3}
                    value={cryptogramme}
                    error={cardErrors.cryptogramme}
                    onChange={(event) => setCryptogramme(event.target.value)}
                  />
                </div>
              </div>
            </fieldset>
          )}

          <CheckboxField checked={autoInvoice} onChange={(event) => setAutoInvoice(event.target.checked)}>
            Éditer automatiquement la facture après paiement
          </CheckboxField>
          {error && <StatusMessage tone="error">{error}</StatusMessage>}
        </form>
        <p className="checkout__back">
          <Link to="/commande/livraison" className="text-link">
            ‹ Modifier la livraison
          </Link>
        </p>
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
            <Button type="submit" form="payment-form" size="lg" block disabled={pending}>
              {pending ? 'Transaction en cours…' : `Payer ${formatTokens(totals.total)}`}
            </Button>
            <p className="order-summary__note">Transaction simulée : aucune donnée bancaire n’est conservée.</p>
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
