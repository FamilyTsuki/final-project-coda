import { useState, type FormEvent } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { createDiscount, fetchDiscounts, setDiscountActive } from '../../services/admin'
import { errorMessage } from '../../services/http'
import type { DiscountCode, DiscountInput, DiscountScope, DiscountType } from '../../types/admin'
import { formatDate } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { ChoiceCard, SelectField, TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'

const SCOPES = [
  { value: 'tous', label: 'Tous les produits' },
  { value: 'vivres', label: 'Vivres' },
  { value: 'equipement', label: 'Équipement' },
  { value: 'armes', label: 'Armes & protections' },
  { value: 'editeurs', label: 'Éditeurs uniquement' },
] as const satisfies readonly { value: DiscountScope; label: string }[]

const CODE_PATTERN = /^[A-Z0-9-]{3,50}$/

type FormValues = {
  code: string
  type: DiscountType
  valeur: string
  max: string
  portee: DiscountScope
  expiration: string
}

const INITIAL: FormValues = { code: '', type: 'pourcentage', valeur: '', max: '', portee: 'tous', expiration: '' }

type Errors = Partial<Record<'code' | 'valeur' | 'max', string>>

function isScope(value: string): value is DiscountScope {
  return SCOPES.some((scope) => scope.value === value)
}

function scopeLabel(value: string): string {
  return SCOPES.find((scope) => scope.value === value)?.label ?? value
}

function validate(values: FormValues): Errors {
  const errors: Errors = {}
  const valeur = Number(values.valeur)
  if (!CODE_PATTERN.test(values.code.trim().toUpperCase())) errors.code = 'Lettres, chiffres et tirets (3 à 50).'
  if (!Number.isInteger(valeur) || valeur <= 0) errors.valeur = 'Valeur entière positive attendue.'
  else if (values.type === 'pourcentage' && valeur > 100) errors.valeur = 'Un pourcentage ne dépasse pas 100.'
  if (values.max && (!Number.isInteger(Number(values.max)) || Number(values.max) <= 0)) errors.max = 'Nombre entier positif.'
  return errors
}

function toInput(values: FormValues): DiscountInput {
  return {
    code: values.code.trim().toUpperCase(),
    type: values.type,
    valeur: Number(values.valeur),
    utilisations_max: values.max ? Number(values.max) : null,
    portee: values.portee,
    expiration: values.expiration || null,
  }
}

function discountStatus(discount: DiscountCode): { label: string; tone: 'ok' | 'danger' | 'muted' } {
  if (discount.utilisations_max !== null && discount.utilisations >= discount.utilisations_max) return { label: 'Épuisé', tone: 'danger' }
  if (discount.expiration && new Date(discount.expiration).getTime() < Date.now()) return { label: 'Expiré', tone: 'danger' }
  return discount.actif ? { label: 'Actif', tone: 'ok' } : { label: 'Suspendu', tone: 'muted' }
}

export function AdminDiscounts() {
  const discounts = useAsync((signal) => fetchDiscounts(signal), 'admin-discounts')
  const [values, setValues] = useState<FormValues>(INITIAL)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const replace = (saved: DiscountCode) =>
    discounts.setData((previous) => {
      const list = previous ?? []
      return list.some((entry) => entry.id === saved.id)
        ? list.map((entry) => (entry.id === saved.id ? saved : entry))
        : [...list, saved]
    })

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setPending(true)
    setFeedback(null)
    try {
      const saved = await createDiscount(toInput(values))
      replace(saved)
      setValues(INITIAL)
      setFeedback({ tone: 'success', text: `Code ${saved.code} créé.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  const toggle = async (discount: DiscountCode) => {
    setFeedback(null)
    try {
      replace(await setDiscountActive(discount.id, !discount.actif))
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    }
  }

  const columns: readonly Column<DiscountCode>[] = [
    { key: 'code', header: 'Code', render: (row) => <strong>{row.code}</strong> },
    { key: 'valeur', header: 'Valeur', render: (row) => (row.type === 'pourcentage' ? `${row.valeur} %` : `${row.valeur} jetons`) },
    { key: 'portee', header: 'Portée', render: (row) => scopeLabel(row.portee) },
    { key: 'usage', header: 'Utilisés', render: (row) => `${row.utilisations} / ${row.utilisations_max ?? 'illimité'}` },
    { key: 'expiration', header: 'Expire', render: (row) => (row.expiration ? formatDate(row.expiration) : '—') },
    {
      key: 'statut',
      header: 'Statut',
      render: (row) => {
        const status = discountStatus(row)
        return <Badge tone={status.tone}>{status.label}</Badge>
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button variant="link" onClick={() => void toggle(row)} aria-label={`${row.actif ? 'Suspendre' : 'Réactiver'} le code ${row.code}`}>
          {row.actif ? 'Suspendre' : 'Réactiver'}
        </Button>
      ),
    },
  ]

  return (
    <section aria-labelledby="admin-discounts-title">
      <PageHeader kicker="Dashboard d’administration" title="Remises & codes promo" titleId="admin-discounts-title" />
      {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
      <div className="admin-grid admin-grid--wide">
        <CopperPanel title="Codes actifs">
          <AsyncContent data={discounts.data} loading={discounts.loading} error={discounts.error} onRetry={discounts.reload}>
            {(data) => (
              <DataTable caption="Codes de remise" columns={columns} rows={data} rowKey={(row) => row.id} empty="Aucun code pour le moment." />
            )}
          </AsyncContent>
        </CopperPanel>

        <CopperPanel title="Créer un code">
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Code"
              required
              value={values.code}
              error={errors.code}
              autoComplete="off"
              onChange={(event) => update('code', event.target.value.toUpperCase())}
            />
            <fieldset className="choice-group">
              <legend className="field__label">Type de remise</legend>
              <div className="form-grid form-grid--2">
                <ChoiceCard name="type" value="pourcentage" title="Pourcentage" checked={values.type === 'pourcentage'} onChange={() => update('type', 'pourcentage')} />
                <ChoiceCard name="type" value="montant" title="Montant fixe" checked={values.type === 'montant'} onChange={() => update('type', 'montant')} />
              </div>
            </fieldset>
            <div className="form-grid form-grid--2">
              <TextField
                label={values.type === 'pourcentage' ? 'Valeur (%)' : 'Valeur (jetons)'}
                type="number"
                min={1}
                required
                value={values.valeur}
                error={errors.valeur}
                onChange={(event) => update('valeur', event.target.value)}
              />
              <TextField
                label="Utilisations max"
                type="number"
                min={1}
                hint="Vide = illimité"
                value={values.max}
                error={errors.max}
                onChange={(event) => update('max', event.target.value)}
              />
            </div>
            <SelectField
              label="Portée"
              options={SCOPES}
              value={values.portee}
              onChange={(event) => {
                if (isScope(event.target.value)) update('portee', event.target.value)
              }}
            />
            <TextField
              label="Date d’expiration"
              type="date"
              value={values.expiration}
              onChange={(event) => update('expiration', event.target.value)}
            />
            <Button type="submit" disabled={pending}>
              Créer le code
            </Button>
            <p className="admin-note">Le code est appliqué au total final, avant les frais de coursier.</p>
          </form>
        </CopperPanel>
      </div>
    </section>
  )
}
