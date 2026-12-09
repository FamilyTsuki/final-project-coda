import { useState, type FormEvent } from 'react'
import { useAsync } from '../../hooks/useAsync'
import { createDiscount, deleteDiscount, fetchDiscounts, setDiscountActive } from '../../services/admin'
import { errorMessage } from '../../services/http'
import type { DiscountCode, DiscountInput } from '../../types/admin'
import { formatDate, toIsoDate } from '../../utils/format'
import { PageHeader } from '../../components/ui/PageHeader'
import { CopperPanel } from '../../components/ui/CopperPanel'
import { AsyncContent } from '../../components/ui/AsyncContent'
import { DataTable, type Column } from '../../components/ui/DataTable'
import { TextField } from '../../components/ui/FormFields'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { StatusMessage } from '../../components/ui/StatusMessage'
import '../../assets/css/admin.css'
import { Percent } from '../../components/ui/Percent'

const CODE_PATTERN = /^[A-Z0-9-]{3,50}$/

type FormValues = {
  code: string
  pourcentage: string
  date_expiration: string
}

const INITIAL: FormValues = { code: '', pourcentage: '', date_expiration: '' }

type Errors = Partial<Record<'code' | 'pourcentage' | 'date_expiration', string>>

function validate(values: FormValues): Errors {
  const errors: Errors = {}
  const pourcentage = Number(values.pourcentage)
  if (!CODE_PATTERN.test(values.code.trim().toUpperCase())) {
    errors.code = 'Lettres, chiffres et tirets (3 à 50).'
  }
  if (!Number.isInteger(pourcentage) || pourcentage < 1 || pourcentage > 100) {
    errors.pourcentage = 'Pourcentage entier entre 1 et 100.'
  }
  if (values.date_expiration && values.date_expiration < toIsoDate(new Date())) {
    errors.date_expiration = 'La date d’expiration ne peut pas être dans le passé.'
  }
  return errors
}

function toInput(values: FormValues): DiscountInput {
  return {
    code: values.code.trim().toUpperCase(),
    pourcentage: Number(values.pourcentage),
    date_expiration: values.date_expiration || null,
  }
}

function discountStatus(discount: DiscountCode, today: string): { label: string; tone: 'ok' | 'danger' | 'muted' } {
  if (discount.date_expiration && discount.date_expiration < today) {
    return { label: 'Expiré', tone: 'danger' }
  }
  return discount.actif ? { label: 'Actif', tone: 'ok' } : { label: 'Suspendu', tone: 'muted' }
}

export function AdminDiscounts() {
  const discounts = useAsync((signal) => fetchDiscounts(signal), 'admin-discounts')
  const [values, setValues] = useState<FormValues>(INITIAL)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)
  const [pendingActionId, setPendingActionId] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [today] = useState(() => toIsoDate(new Date()))

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const replace = (saved: DiscountCode) =>
    discounts.setData((previous) => {
      const list = previous ?? []
      return list.some((entry) => entry.id === saved.id)
        ? list.map((entry) => (entry.id === saved.id ? saved : entry))
        : [saved, ...list]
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
    setPendingActionId(discount.id)
    setFeedback(null)
    try {
      replace(await setDiscountActive(discount.id, !discount.actif))
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingActionId(null)
    }
  }

  const removeDiscount = async (discount: DiscountCode) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer le code promo « ${discount.code} » ?`)) {
      return
    }
    setPendingActionId(discount.id)
    setFeedback(null)
    try {
      await deleteDiscount(discount.id)
      discounts.setData((previous) => (previous ?? []).filter((entry) => entry.id !== discount.id))
      setFeedback({ tone: 'success', text: `Code ${discount.code} supprimé.` })
    } catch (caught) {
      setFeedback({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPendingActionId(null)
    }
  }

  const columns: readonly Column<DiscountCode>[] = [
    { key: 'code', header: 'Code', render: (row) => <strong>{row.code}</strong> },
    { key: 'pourcentage', header: 'Valeur', render: (row) => <Percent>{row.pourcentage} %</Percent> },
    {
      key: 'date_expiration',
      header: 'Date d’expiration',
      render: (row) => (row.date_expiration ? formatDate(`${row.date_expiration}T00:00:00`) : '—'),
    },
    {
      key: 'statut',
      header: 'Statut',
      render: (row) => {
        const status = discountStatus(row, today)
        return <Badge tone={status.tone}>{status.label}</Badge>
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="user-actions">
          <Button
            variant="link"
            disabled={pendingActionId === row.id}
            onClick={() => void toggle(row)}
            aria-label={`${row.actif ? 'Suspendre' : 'Réactiver'} le code ${row.code}`}
          >
            {row.actif ? 'Suspendre' : 'Réactiver'}
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={pendingActionId === row.id}
            onClick={() => void removeDiscount(row)}
            aria-label={`Supprimer le code ${row.code}`}
          >
            Supprimer
          </Button>
        </div>
      ),
    },
  ]

  return (
    <section aria-labelledby="admin-discounts-title">
      <PageHeader kicker="Dashboard d’administration" title="Remises & codes promo" titleId="admin-discounts-title" />
      {feedback && <StatusMessage tone={feedback.tone}>{feedback.text}</StatusMessage>}
      <div className="admin-grid admin-grid--wide">
        <CopperPanel title="Codes promo">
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
            <TextField
              label="Valeur (%)"
              type="number"
              min={1}
              max={100}
              required
              value={values.pourcentage}
              error={errors.pourcentage}
              onChange={(event) => update('pourcentage', event.target.value)}
            />
            <TextField
              label="Date d’expiration"
              type="date"
              min={today}
              hint="Vide = sans date d’expiration"
              value={values.date_expiration}
              error={errors.date_expiration}
              onChange={(event) => update('date_expiration', event.target.value)}
            />
            <Button type="submit" disabled={pending}>
              Créer le code
            </Button>
            <p className="admin-note">Le code est appliqué au sous-total du panier, avant les frais de coursier.</p>
          </form>
        </CopperPanel>
      </div>
    </section>
  )
}
