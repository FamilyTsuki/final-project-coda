import { Link } from 'react-router'
import '../../assets/css/shop.css'

const STEPS = [
  { label: 'Panier', to: '/panier' },
  { label: 'Livraison', to: '/commande/livraison' },
  { label: 'Paiement', to: null },
  { label: 'Facture', to: null },
] as const

type StepState = 'done' | 'current' | 'todo'

function stepState(step: number, current: number): StepState {
  if (step < current) {
    return 'done'
  }
  if (step === current) {
    return 'current'
  }
  return 'todo'
}

function StepContent({ step, label }: { step: number; label: string }) {
  return (
    <>
      <span className="checkout-steps__number">{step}</span>
      <span className="visually-hidden"> : </span>
      <span className="checkout-steps__label">{label}</span>
    </>
  )
}

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  const orderPaid = current === 4

  return (
    <ol
      className="checkout-steps"
      aria-label={`Étape ${current} sur ${STEPS.length} du tunnel d’achat`}
    >
      {STEPS.map((entry, index) => {
        const step = index + 1
        const state = stepState(step, current)
        let ariaCurrent: 'step' | undefined
        if (state === 'current') {
          ariaCurrent = 'step'
        }
        const canGoBack = state === 'done' && entry.to !== null && !orderPaid

        return (
          <li
            key={entry.label}
            className={`checkout-steps__item checkout-steps__item--${state}`}
            aria-current={ariaCurrent}
          >
            {canGoBack ? (
              <Link to={entry.to} className="checkout-steps__link">
                <span className="visually-hidden">Revenir à l’étape </span>
                <StepContent step={step} label={entry.label} />
              </Link>
            ) : (
              <StepContent step={step} label={entry.label} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
