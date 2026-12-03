import { http } from './http'
import type { AppliedDiscount, CartLine, GuestCartEntry, ServerCart } from '../types/shop'

// Contrat de backend/src/routes/cart.ts : chaque écriture renvoie le panier complet.
const toLines = (cart: ServerCart): CartLine[] => cart.items

export function fetchCart(): Promise<CartLine[]> {
  return http.get<ServerCart>('/cart').then(toLines)
}

export function addCartItem(productId: number, quantite: number): Promise<CartLine[]> {
  return http.post<ServerCart>('/cart/items', { produit_id: productId, quantite }).then(toLines)
}

export function updateCartItem(productId: number, quantite: number): Promise<CartLine[]> {
  return http.put<ServerCart>(`/cart/items/${productId}`, { quantite }).then(toLines)
}

export function removeCartItem(productId: number): Promise<CartLine[]> {
  return http.delete<ServerCart>(`/cart/items/${productId}`).then(toLines)
}

export function mergeCart(items: GuestCartEntry[]): Promise<CartLine[]> {
  return http.post<ServerCart>('/cart/merge', { items }).then(toLines)
}

export function applyDiscountCode(code: string): Promise<AppliedDiscount> {
  return http.get<AppliedDiscount>(`/cart/promo/${encodeURIComponent(code)}`)
}
