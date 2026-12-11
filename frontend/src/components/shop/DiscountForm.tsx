import { useEffect, useRef, useState } from 'react'
import { announce } from '../../utils/announce'
import { Link, useFetcher } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../hooks/useCart'
import type { PanierActionResult } from '../../routes/panierAction'
import { Button } from '../ui/Button'
import '../../assets/css/shop.css'
import { Percent } from '../ui/Percent'

export function DiscountForm() {
  const { user } = useAuth()
  const { discount } = useCart()
  const fetcher = useFetcher<PanierActionResult>()
  const [code, setCode] = useState(discount?.code ?? '')
  const pending = fetcher.state !== 'idle'
  const error = fetcher.data?.error ?? null
  const appliedCode = discount?.code
  const appliedPercent = discount?.pourcentage

  const previousCodeRef = useRef(appliedCode)

  useEffect(() => {
    if (appliedCode === previousCodeRef.current) {
      return
    }
    previousCodeRef.current = appliedCode
    if (!appliedCode) {
      return
    }
    announce(`Code ${appliedCode} appliqué : ${appliedPercent} % sur le total`)
  }, [appliedCode, appliedPercent])

  if (!user) {
    return (
      <p className="order-summary__note">
        <Link to="/login" state={{ from: '/panier' }} className="text-link">
          Connectez-vous
        </Link>{' '}
        pour utiliser un code de remise.
      </p>
    )
  }

  return (
    <fetcher.Form className="discount-form" method="post" noValidate>
      <input type="hidden" name="intent" value="discount" />
      <label className="field__label" htmlFor="discount-code">
        Code de remise
      </label>
      <div className="discount-form__row">
        <input
          id="discount-code"
          name="code"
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
        <p className="discount-form__applied" id="discount-applied">
          {discount.code} — <Percent>{discount.pourcentage} %</Percent> sur le total{' '}
          <button
            type="button"
            className="btn btn--link"
            onClick={() => {
              void fetcher.submit({ intent: 'discount-clear' }, { method: 'post' })
              setCode('')
            }}
          >
            Retirer le code
          </button>
        </p>
      )}
    </fetcher.Form>
  )
}
