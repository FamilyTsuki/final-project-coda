import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CartContext, type CartContextValue, type CartProductSnapshot } from './cartContext'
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
const GUEST_CART_KEY = 'cendres_guest_cart'
const GUEST_OWNER = 'guest'

function readGuestLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is CartLine =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartLine).produit_id === 'number' &&
        typeof (item as CartLine).nom === 'string' &&
        typeof (item as CartLine).prix === 'number' &&
        typeof (item as CartLine).quantite === 'number' &&
        (item as CartLine).quantite > 0,
    )
  } catch {
    return []
  }
}

function writeGuestLines(lines: CartLine[]): void {
  try {
    if (lines.length === 0) {
      localStorage.removeItem(GUEST_CART_KEY)
    } else {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(lines))
    }
  } catch {
    // ignore storage quota or privacy mode errors
  }
}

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
  const owner = user ? (canUseCart ? `user-${user.id}` : null) : GUEST_OWNER
  const isGuest = owner === GUEST_OWNER
  const [state, setState] = useState<CartState>(() => ({
    owner: GUEST_OWNER,
    lines: readGuestLines(),
    error: null,
  }))
  const [discountState, setDiscountState] = useState<DiscountState | null>(null)

  const applyCart = useCallback(
    (cart: Cart) => setState({ owner, lines: cart.lignes, error: null }),
    [owner],
  )

  const updateGuestCart = useCallback((updater: (current: CartLine[]) => CartLine[]) => {
    setState((previous) => {
      const base = previous.owner === GUEST_OWNER ? previous.lines : readGuestLines()
      const next = updater(base)
      writeGuestLines(next)
      return { owner: GUEST_OWNER, lines: next, error: null }
    })
  }, [])

  const refresh = useCallback(async () => {
    if (!owner) return
    if (isGuest) {
      setState({ owner: GUEST_OWNER, lines: readGuestLines(), error: null })
      return
    }
    try {
      applyCart(await fetchCart())
    } catch (caught) {
      setState((previous) => ({ ...previous, owner, error: errorMessage(caught) }))
    }
  }, [applyCart, isGuest, owner])

  useEffect(() => {
    if (!owner) return
    if (isGuest) {
      setState({ owner: GUEST_OWNER, lines: readGuestLines(), error: null })
      return
    }
    const controller = new AbortController()
    const syncAndLoad = async () => {
      const guestLines = readGuestLines()
      if (guestLines.length > 0) {
        try {
          for (const line of guestLines) {
            await addCartItem(line.produit_id, line.quantite)
          }
          writeGuestLines([])
        } catch {
          // ignore sync errors if cart endpoint is unavailable
        }
      }
      const cart = await fetchCart(controller.signal)
      applyCart(cart)
    }
    syncAndLoad().catch((caught: unknown) => {
      if (!isAbortError(caught)) setState({ owner, lines: [], error: errorMessage(caught) })
    })
    return () => controller.abort()
  }, [applyCart, isGuest, owner])

  const addItem = useCallback(
    async (productId: number, quantity = 1, product?: CartProductSnapshot) => {
      if (isGuest) {
        updateGuestCart((current) => {
          const existing = current.find((line) => line.produit_id === productId)
          if (existing) {
            return current.map((line) =>
              line.produit_id === productId
                ? { ...line, quantite: line.quantite + quantity }
                : line,
            )
          }
          return [
            ...current,
            {
              produit_id: productId,
              nom: product?.nom ?? `Produit #${productId}`,
              prix: product?.prix ?? 0,
              quantite: quantity,
              stock: product?.stock,
              tendance: product?.tendance,
            },
          ]
        })
        return
      }
      applyCart(await addCartItem(productId, quantity))
    },
    [applyCart, isGuest, updateGuestCart],
  )

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      if (isGuest) {
        updateGuestCart((current) =>
          quantity <= 0
            ? current.filter((line) => line.produit_id !== productId)
            : current.map((line) =>
                line.produit_id === productId ? { ...line, quantite: quantity } : line,
              ),
        )
        return
      }
      applyCart(await updateCartItem(productId, quantity))
    },
    [applyCart, isGuest, updateGuestCart],
  )

  const removeItem = useCallback(
    async (productId: number) => {
      if (isGuest) {
        updateGuestCart((current) => current.filter((line) => line.produit_id !== productId))
        return
      }
      applyCart(await removeCartItem(productId))
    },
    [applyCart, isGuest, updateGuestCart],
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
  const loading = owner !== null && !isGuest && !isCurrent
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
