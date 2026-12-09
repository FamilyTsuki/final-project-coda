import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useCart } from '../../hooks/useCart'
import { createOrder } from '../../services/orders'
import { errorMessage } from '../../services/http'
import type { DeliveryInfo, DeliverySlot } from '../../types/shop'
import { computeTotals } from '../../utils/cart'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { Button } from '../../components/ui/Button'
import { ChoiceCard, SelectField, TextAreaField, TextField } from '../../components/ui/FormFields'
import { ConsentNotice } from '../../components/ui/ConsentNotice'
import { StatusMessage } from '../../components/ui/StatusMessage'
import { GearSpinner } from '../../components/ui/GearSpinner'
import { CheckoutSteps } from '../../components/shop/CheckoutSteps'
import { OrderSummary } from '../../components/shop/OrderSummary'
import '../../assets/css/shop.css'
import { Percent } from '../../components/ui/Percent'

const SECTORS = [
  { value: '', label: 'Choisir un secteur…' },
  { value: 'Secteur Cobalt', label: 'Secteur Cobalt' },
  { value: 'Secteur Rouille', label: 'Secteur Rouille' },
  { value: 'Secteur Pourpre', label: 'Secteur Pourpre' },
  { value: 'Zone franche', label: 'Zone franche' },
] as const

const SLOTS: readonly { value: DeliverySlot; title: string; hint: string }[] = [
  { value: 'matin', title: 'Quart du matin', hint: '06:00 – 14:00 · coursier à vapeur' },
  { value: 'soir', title: 'Quart du soir', hint: '14:00 – 22:00 · avant le couvre-feu' },
]

const INITIAL: DeliveryInfo = {
  destinataire: '',
  secteur: '',
  adresse: '',
  creneau: 'matin',
  instructions: '',
}

type FieldErrors = Partial<Record<keyof DeliveryInfo, string>>

function validate(values: DeliveryInfo): FieldErrors {
  const errors: FieldErrors = {}
  if (values.destinataire.trim().length < 2) errors.destinataire = 'Indiquez le nom du destinataire.'
  if (!values.secteur) errors.secteur = 'Choisissez un secteur de livraison.'
  if (values.adresse.trim().length < 4) errors.adresse = 'Précisez l’abri ou l’adresse.'
  return errors
}

export function Livraison() {
  const navigate = useNavigate()
  const { lines, loading, discount } = useCart()
  const [values, setValues] = useState<DeliveryInfo>(INITIAL)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  if (loading && lines.length === 0) return <GearSpinner label="Inventaire du panier…" />
  if (lines.length === 0) return <Navigate to="/panier" replace />

  const totals = computeTotals(lines, discount?.pourcentage ?? null)

  const update = <K extends keyof DeliveryInfo>(key: K, value: DeliveryInfo[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setPending(true)
    setSubmitError(null)
    try {
      const order = await createOrder({
        livraison: {
          ...values,
          destinataire: values.destinataire.trim(),
          adresse: values.adresse.trim(),
          instructions: values.instructions.trim(),
        },
        code_promo: discount?.code ?? null,
      })
      navigate(`/commande/${order.id}/paiement`)
    } catch (caught) {
      setSubmitError(errorMessage(caught))
      setPending(false)
    }
  }

  return (
    <section className="checkout" aria-labelledby="livraison-title">
      <PageHeader kicker="Tunnel d’achat" title="Livraison & validation" titleId="livraison-title">
        <CheckoutSteps current={2} />
      </PageHeader>

      <div className="checkout__layout">
        <CopperPanel className="checkout__main" title="Où livrer ?">
          <form id="delivery-form" className="form-grid" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Nom du destinataire"
              name="destinataire"
              autoComplete="name"
              required
              value={values.destinataire}
              error={errors.destinataire}
              onChange={(event) => update('destinataire', event.target.value)}
            />
            <div className="form-grid form-grid--2">
              <SelectField
                label="Secteur"
                name="secteur"
                required
                options={SECTORS}
                value={values.secteur}
                error={errors.secteur}
                onChange={(event) => update('secteur', event.target.value)}
              />
              <TextField
                label="Abri / adresse"
                name="adresse"
                autoComplete="street-address"
                required
                value={values.adresse}
                error={errors.adresse}
                onChange={(event) => update('adresse', event.target.value)}
              />
            </div>
            <fieldset className="choice-group">
              <legend className="field__label">Créneau de livraison</legend>
              <div className="form-grid form-grid--2">
                {SLOTS.map((slot) => (
                  <ChoiceCard
                    key={slot.value}
                    name="creneau"
                    value={slot.value}
                    title={slot.title}
                    hint={slot.hint}
                    checked={values.creneau === slot.value}
                    onChange={() => update('creneau', slot.value)}
                  />
                ))}
              </div>
            </fieldset>
            <TextAreaField
              label="Instructions pour le coursier (optionnel)"
              name="instructions"
              maxLength={255}
              value={values.instructions}
              onChange={(event) => update('instructions', event.target.value)}
            />
            <ConsentNotice purpose="préparer et livrer votre commande" />
            {submitError && <StatusMessage tone="error">{submitError}</StatusMessage>}
          </form>
          <p className="checkout__back">
            <Link to="/panier" className="text-link">
              ‹ Retour au panier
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
            <Button type="submit" form="delivery-form" size="lg" block disabled={pending}>
              {pending ? 'Scellement en cours…' : 'Continuer vers le paiement'}
            </Button>
          }
        />
      </div>
    </section>
  )
}
