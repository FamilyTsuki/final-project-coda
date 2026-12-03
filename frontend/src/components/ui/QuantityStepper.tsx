import '../../assets/css/ui.css'

type QuantityStepperProps = {
  value: number
  min?: number
  max?: number
  label: string
  disabled?: boolean
  onChange: (value: number) => void
}

export function QuantityStepper({ value, min = 1, max, label, disabled = false, onChange }: QuantityStepperProps) {
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && (max === undefined || value < max)
  return (
    <div className="stepper" role="group" aria-label={`Quantité de ${label}`}>
      <button
        type="button"
        className="stepper__button"
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        aria-label={`Retirer une unité de ${label}`}
      >
        −
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="stepper__button"
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        aria-label={`Ajouter une unité de ${label}`}
      >
        +
      </button>
    </div>
  )
}
