import { useState, type FormEvent } from 'react'
import { useCart } from '../../hooks/useCart'
import { errorMessage } from '../../services/http'
import { Button } from '../ui/Button'
import '../../assets/css/shop.css'

export function DiscountForm() {
  const { discount, applyDiscount, clearDiscount } = useCart()
  const [code, setCode] = useState(discount?.code ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = code.trim().toUpperCase()
    if (!value) return
    setPending(true)
    setError(null)
    try {
      await applyDiscount(value)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="discount-form" onSubmit={handleSubmit} noValidate>
      <label className="field__label" htmlFor="discount-code">
        Code de remise
      </label>
      <div className="discount-form__row">
        <input
          id="discount-code"
          className="field__control"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'discount-error' : discount ? 'discount-applied' : undefined}
        />
        <Button type="submit" variant="ghost" disabled={pending || code.trim() === ''}>
          Appliquer
        </Button>
      </div>
      {error && (
        <p className="field__error" id="discount-error" role="alert">
          {error}
        </p>
      )}
      {discount && !error && (
        <p className="discount-form__applied" id="discount-applied" role="status">
          {discount.code} — {discount.pourcentage} % sur le total{' '}
          <button
            type="button"
            className="btn btn--link"
            onClick={() => {
              clearDiscount()
              setCode('')
            }}
          >
            Retirer le code
          </button>
        </p>
      )}
    </form>
  )
}
