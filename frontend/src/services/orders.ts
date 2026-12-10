import { http } from './http'
import type { CreateOrderInput, Order, PaymentInput } from '../types/shop'

export function createOrder(input: CreateOrderInput): Promise<Order> {
  return http.post<Order>('/orders', input)
}

export function fetchOrder(orderId: number, signal?: AbortSignal): Promise<Order> {
  return http.get<Order>(`/orders/${orderId}`, undefined, signal)
}

export function payOrder(orderId: number, input: PaymentInput): Promise<Order> {
  return http.post<Order>(`/orders/${orderId}/pay`, input)
}

export function cancelOrder(orderId: number): Promise<Order> {
  return http.post<Order>(`/orders/${orderId}/cancel`)
}

export function fetchInvoice(orderId: number, signal?: AbortSignal): Promise<Order> {
  return http.get<Order>(`/orders/${orderId}/invoice`, undefined, signal)
}

export function createPaymentIntent(orderId: number): Promise<{ clientSecret: string }> {
  return http.post(`/orders/${orderId}/payment-intent`)
}
