import '../../assets/css/shop.css'

const STEPS = ['Panier', 'Livraison', 'Paiement', 'Facture'] as const

export function CheckoutSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <ol className="checkout-steps" aria-label={`Étape ${current} sur ${STEPS.length} du tunnel d’achat`}>
      {STEPS.map((label, index) => {
        const step = index + 1
        const state = step < current ? 'done' : step === current ? 'current' : 'todo'
        return (
          <li key={label} className={`checkout-steps__item checkout-steps__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="checkout-steps__number" aria-hidden="true">
              {step}
            </span>
            <span className="checkout-steps__label">{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
