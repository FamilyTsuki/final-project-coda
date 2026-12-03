import { http } from './http'
import type { AppliedDiscount, Cart } from '../types/shop'

export function fetchCart(signal?: AbortSignal): Promise<Cart> {
  return http.get<Cart>('/cart', undefined, signal)
}

export function addCartItem(productId: number, quantite: number): Promise<Cart> {
  return http.post<Cart>('/cart/items', { produit_id: productId, quantite })
}

export function updateCartItem(productId: number, quantite: number): Promise<Cart> {
  return http.patch<Cart>(`/cart/items/${productId}`, { quantite })
}

export function removeCartItem(productId: number): Promise<Cart> {
  return http.delete<Cart>(`/cart/items/${productId}`)
}

export function applyDiscountCode(code: string): Promise<AppliedDiscount> {
  return http.post<AppliedDiscount>('/cart/discount', { code })
}
