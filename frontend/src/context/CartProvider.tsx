import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CartContext, type CartContextValue } from './cartContext'
import { useAuth } from './AuthContext'
import { hasPermission } from '../config/permissions'
import {
  addCartItem,
  applyDiscountCode,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from '../services/cart'
import { errorMessage, isAbortError } from '../services/http'
import type { AppliedDiscount, Cart, CartLine } from '../types/shop'

const NO_LINES: CartLine[] = []

type CartState = {
  owner: string | null
  lines: CartLine[]
  error: string | null
}

type DiscountState = {
  owner: string
  discount: AppliedDiscount
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const canUseCart = hasPermission(user?.role, 'cart:use')
  const owner = canUseCart && user ? `user-${user.id}` : null
  const [state, setState] = useState<CartState>({ owner: null, lines: [], error: null })
  const [discountState, setDiscountState] = useState<DiscountState | null>(null)

  const applyCart = useCallback(
    (cart: Cart) => setState({ owner, lines: cart.lignes, error: null }),
    [owner],
  )

  const refresh = useCallback(async () => {
    if (!owner) return
    try {
      applyCart(await fetchCart())
    } catch (caught) {
      setState((previous) => ({ ...previous, owner, error: errorMessage(caught) }))
    }
  }, [applyCart, owner])

  useEffect(() => {
    if (!owner) return
    const controller = new AbortController()
    fetchCart(controller.signal)
      .then(applyCart)
      .catch((caught: unknown) => {
        if (!isAbortError(caught)) setState({ owner, lines: [], error: errorMessage(caught) })
      })
    return () => controller.abort()
  }, [applyCart, owner])

  const addItem = useCallback(
    async (productId: number, quantity = 1) => applyCart(await addCartItem(productId, quantity)),
    [applyCart],
  )

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => applyCart(await updateCartItem(productId, quantity)),
    [applyCart],
  )

  const removeItem = useCallback(
    async (productId: number) => applyCart(await removeCartItem(productId)),
    [applyCart],
  )

  const applyDiscount = useCallback(
    async (code: string) => {
      const applied = await applyDiscountCode(code)
      if (owner) setDiscountState({ owner, discount: applied })
      return applied
    },
    [owner],
  )

  const clearDiscount = useCallback(() => setDiscountState(null), [])

  const isCurrent = owner !== null && state.owner === owner
  const lines = isCurrent ? state.lines : NO_LINES
  const error = isCurrent ? state.error : null
  const loading = owner !== null && !isCurrent
  const discount = owner !== null && discountState?.owner === owner ? discountState.discount : null

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((total, line) => total + line.quantite, 0),
      loading,
      error,
      canUseCart,
      discount,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      applyDiscount,
      clearDiscount,
    }),
    [lines, loading, error, canUseCart, discount, refresh, addItem, updateQuantity, removeItem, applyDiscount, clearDiscount],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
