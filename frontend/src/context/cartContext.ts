import { createContext } from 'react'
import type { AppliedDiscount, CartLine } from '../types/shop'

export type CartContextValue = {
  lines: CartLine[]
  count: number
  loading: boolean
  error: string | null
  canUseCart: boolean
  discount: AppliedDiscount | null
  refresh: () => Promise<void>
  addItem: (productId: number, quantity?: number) => Promise<void>
  updateQuantity: (productId: number, quantity: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
  applyDiscount: (code: string) => Promise<AppliedDiscount>
  clearDiscount: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)
